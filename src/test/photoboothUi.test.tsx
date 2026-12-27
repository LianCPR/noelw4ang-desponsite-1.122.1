import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { initI18n } from "@/i18n";
import type { CapturedPhoto } from "@/features/photobooth/domain/photobooth.types";
import { getCameraErrorInfo } from "@/features/photobooth/utils/cameraErrors";
import { CameraControls } from "@/features/photobooth/components/CameraControls";
import { CameraPermissionScreen } from "@/features/photobooth/components/CameraPermissionScreen";
import { CameraPreview } from "@/features/photobooth/components/CameraPreview";
import { CaptureProgress } from "@/features/photobooth/components/CaptureProgress";
import { ConfirmDialog } from "@/features/photobooth/components/ConfirmDialog";
import { CountdownOverlay } from "@/features/photobooth/components/CountdownOverlay";
import { LayoutSelector } from "@/features/photobooth/components/LayoutSelector";
import { PhotoReview } from "@/features/photobooth/components/PhotoReview";
import { SessionCompleteView } from "@/features/photobooth/components/SessionCompleteView";

function makePhoto(index = 0): CapturedPhoto {
  return {
    id: `photo-${index}`,
    blob: new Blob(["image"], { type: "image/jpeg" }),
    thumbnail: new Blob(["thumb"], { type: "image/jpeg" }),
    width: 800,
    height: 600,
    mimeType: "image/jpeg",
    fileSize: 5,
    createdAt: 1000 + index,
    sessionId: "session-1",
  };
}

beforeAll(async () => {
  await initI18n();
});

describe("Photobooth UI components", () => {
  it("renders the permission screen and requests camera only on click", async () => {
    const user = userEvent.setup();
    const onEnable = vi.fn();
    const onRetry = vi.fn();
    const onUploadFallback = vi.fn();
    const { rerender } = render(
      <CameraPermissionScreen
        onEnable={onEnable}
        isRequesting={false}
        isSupported
        error={null}
        onRetry={onRetry}
        onUploadFallback={onUploadFallback}
      />,
    );

    expect(
      screen.getByRole("heading", { name: /Ready for your holiday close-up/i }),
    ).toBeInTheDocument();
    expect(onEnable).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: /Enable Camera/i }));
    expect(onEnable).toHaveBeenCalledTimes(1);

    rerender(
      <CameraPermissionScreen
        onEnable={onEnable}
        isRequesting={false}
        isSupported
        error={getCameraErrorInfo("NOT_ALLOWED")}
        onRetry={onRetry}
        onUploadFallback={onUploadFallback}
      />,
    );

    expect(screen.getByRole("alert")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Try Again/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: /Upload Photos Instead/i }));
    expect(onUploadFallback).toHaveBeenCalledTimes(1);
  });

  it("renders the live preview, countdown overlay, flash, and error recovery", async () => {
    const user = userEvent.setup();
    const videoRef = vi.fn();
    const onCancelCountdown = vi.fn();
    const onRetry = vi.fn();
    const onUploadFallback = vi.fn();
    const { rerender } = render(
      <CameraPreview
        videoRef={videoRef}
        status="ready"
        mirror
        secondsLeft={null}
        flash={false}
        reducedMotion={false}
        error={null}
        onRetry={onRetry}
        onUploadFallback={onUploadFallback}
        onCancelCountdown={onCancelCountdown}
      />,
    );

    const video = screen.getByLabelText("Live camera preview");
    expect(video).toHaveAttribute("playsinline");
    expect(video).toHaveAttribute("autoplay");
    expect(video).toHaveProperty("muted", true);
    expect(video).toHaveClass("-scale-x-100");

    rerender(
      <CameraPreview
        videoRef={videoRef}
        status="ready"
        mirror={false}
        secondsLeft={3}
        flash={false}
        reducedMotion={false}
        error={null}
        onRetry={onRetry}
        onUploadFallback={onUploadFallback}
        onCancelCountdown={onCancelCountdown}
      />,
    );
    expect(screen.getByRole("timer")).toHaveTextContent("3");
    await user.click(screen.getByRole("button", { name: /Cancel/i }));
    expect(onCancelCountdown).toHaveBeenCalledTimes(1);

    rerender(
      <CameraPreview
        videoRef={videoRef}
        status="ready"
        mirror={false}
        secondsLeft={null}
        flash
        reducedMotion={false}
        error={null}
        onRetry={onRetry}
        onUploadFallback={onUploadFallback}
        onCancelCountdown={onCancelCountdown}
      />,
    );
    expect(screen.getByTestId("capture-flash")).toBeInTheDocument();

    rerender(
      <CameraPreview
        videoRef={videoRef}
        status="error"
        mirror={false}
        secondsLeft={null}
        flash={false}
        reducedMotion={false}
        error={getCameraErrorInfo("DISCONNECTED")}
        onRetry={onRetry}
        onUploadFallback={onUploadFallback}
        onCancelCountdown={onCancelCountdown}
      />,
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Try Again/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("exposes working camera controls and timer options", async () => {
    const user = userEvent.setup();
    const handlers = {
      onStopCamera: vi.fn(),
      onSwitchCamera: vi.fn(),
      onSelectDevice: vi.fn(),
      onToggleMirror: vi.fn(),
      onCountdownChange: vi.fn(),
      onCapture: vi.fn(),
      onCancelCountdown: vi.fn(),
      onRestart: vi.fn(),
    };
    const { rerender } = render(
      <CameraControls
        status="ready"
        devices={[
          { deviceId: "cam-1", label: "Front Camera", facing: "user" },
          { deviceId: "cam-2", label: "Back Camera", facing: "environment" },
        ]}
        activeDeviceId="cam-1"
        activeFacing="user"
        mirrorPreview
        countdownSeconds={3}
        isCapturing={false}
        isCountingDown={false}
        canCapture
        captureLabel="Capture Photo 1 of 4"
        hasPhotos={false}
        {...handlers}
      />,
    );

    expect(screen.getByRole("combobox", { name: /Camera device/i })).toHaveValue("cam-1");
    await user.selectOptions(screen.getByRole("combobox"), "cam-2");
    expect(handlers.onSelectDevice).toHaveBeenCalledWith("cam-2");

    await user.click(screen.getByRole("button", { name: /Switch Camera/i }));
    expect(handlers.onSwitchCamera).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: /Mirror: On/i }));
    expect(handlers.onToggleMirror).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: /Turn Off Camera/i }));
    expect(handlers.onStopCamera).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: "5s" }));
    expect(handlers.onCountdownChange).toHaveBeenCalledWith(5);
    await user.click(screen.getByRole("button", { name: /Capture Photo 1 of 4/i }));
    expect(handlers.onCapture).toHaveBeenCalledTimes(1);

    rerender(
      <CameraControls
        status="ready"
        devices={[{ deviceId: "cam-1", label: "Front Camera", facing: "user" }]}
        activeDeviceId="cam-1"
        activeFacing="user"
        mirrorPreview
        countdownSeconds={3}
        isCapturing={false}
        isCountingDown
        canCapture={false}
        captureLabel="Capture Photo 1 of 4"
        hasPhotos
        {...handlers}
      />,
    );
    expect(screen.getByText(/One camera is available/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Cancel/i }));
    expect(handlers.onCancelCountdown).toHaveBeenCalledTimes(1);

    rerender(
      <CameraControls
        status="ready"
        devices={[{ deviceId: "cam-1", label: "Front Camera", facing: "user" }]}
        activeDeviceId="cam-1"
        activeFacing="user"
        mirrorPreview
        countdownSeconds={3}
        isCapturing={false}
        isCountingDown={false}
        canCapture
        captureLabel="Capture Photo 1 of 4"
        hasPhotos
        {...handlers}
      />,
    );
    await user.click(screen.getByRole("button", { name: /Start New Session/i }));
    expect(handlers.onRestart).toHaveBeenCalledTimes(1);
  });

  it("renders all five layouts and locks selection when disabled", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const { rerender } = render(<LayoutSelector selected="4" onSelect={onSelect} />);

    expect(screen.getByRole("button", { name: /Single/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /2-Strip/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /3-Strip/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /4-Strip/i })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: /6-Strip/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /2-Strip/i }));
    expect(onSelect).toHaveBeenCalledWith("2");

    rerender(
      <LayoutSelector
        selected="4"
        onSelect={onSelect}
        disabled
        disabledReason="Restart the session to change the layout."
      />,
    );
    expect(screen.getByRole("button", { name: /Single/i })).toBeDisabled();
    expect(screen.getByText(/Restart the session to change the layout/i)).toBeInTheDocument();
  });

  it("announces countdown ticks and supports cancellation", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    render(<CountdownOverlay secondsLeft={3} onCancel={onCancel} />);

    const timer = screen.getByRole("timer");
    expect(timer).toHaveAttribute("aria-live", "assertive");
    expect(timer).toHaveAccessibleName("3 seconds remaining");
    await user.click(screen.getByRole("button", { name: /Cancel/i }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("shows capture progress and supports retake and removal", async () => {
    const user = userEvent.setup();
    const onRetake = vi.fn();
    const onRemove = vi.fn();
    render(
      <CaptureProgress
        photos={[makePhoto(0), null]}
        currentIndex={1}
        onRetake={onRetake}
        onRemove={onRemove}
      />,
    );

    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("Empty")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Retake/i }));
    expect(onRetake).toHaveBeenCalledWith(0);
    await user.click(screen.getByRole("button", { name: /Remove/i }));
    expect(onRemove).toHaveBeenCalledWith(0);
  });

  it("renders review navigation, actions, errors, and memory fallback warning", async () => {
    const user = userEvent.setup();
    const handlers = {
      onSelectIndex: vi.fn(),
      onRetake: vi.fn(),
      onRemove: vi.fn(),
      onRestart: vi.fn(),
      onBackToCamera: vi.fn(),
      onCompose: vi.fn(),
      onSave: vi.fn(),
      onDismissError: vi.fn(),
    };
    const { rerender } = render(
      <PhotoReview
        photos={[makePhoto(0), makePhoto(1)]}
        selectedIndex={0}
        composedStripBlob={null}
        isComposing={false}
        isSaving={false}
        errorKey={null}
        storageMode="indexeddb"
        {...handlers}
      />,
    );

    expect(screen.getByRole("heading", { name: /Review Your Photo Strip/i })).toBeInTheDocument();
    expect(screen.getByText("Photo 1 of 2")).toBeInTheDocument();
    expect(screen.getByText(/Render the strip to preview/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Next photo/i }));
    expect(handlers.onSelectIndex).toHaveBeenCalledWith(1);
    await user.click(screen.getByRole("button", { name: /Retake This Photo/i }));
    expect(handlers.onRetake).toHaveBeenCalledWith(0);
    await user.click(screen.getByRole("button", { name: /Remove Photo/i }));
    expect(handlers.onRemove).toHaveBeenCalledWith(0);
    await user.click(screen.getByRole("button", { name: /Back to Camera/i }));
    expect(handlers.onBackToCamera).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: /Start New Session/i }));
    expect(handlers.onRestart).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: /Render Strip Preview/i }));
    expect(handlers.onCompose).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: /Save to Christmas Memories/i }));
    expect(handlers.onSave).toHaveBeenCalledTimes(1);

    rerender(
      <PhotoReview
        photos={[makePhoto(0), makePhoto(1)]}
        selectedIndex={0}
        composedStripBlob={null}
        isComposing={false}
        isSaving={false}
        errorKey="errors:storage.quotaExceeded"
        storageMode="memory-fallback"
        {...handlers}
      />,
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(/Browser storage is unavailable/i);
    await user.click(screen.getByRole("button", { name: /Dismiss/i }));
    expect(handlers.onDismissError).toHaveBeenCalledTimes(1);
  });

  it("renders save confirmation and session actions", async () => {
    const user = userEvent.setup();
    const onStartNew = vi.fn();
    const onOpenMemories = vi.fn();
    const onBackHome = vi.fn();
    const { rerender } = render(
      <SessionCompleteView
        composedStripBlob={new Blob(["strip"], { type: "image/png" })}
        memoryId="memory-123"
        onStartNew={onStartNew}
        onOpenMemories={onOpenMemories}
        onBackHome={onBackHome}
        storageMode="indexeddb"
      />,
    );

    expect(
      screen.getByRole("heading", { name: /Saved to Christmas Memories/i }),
    ).toBeInTheDocument();
    expect(screen.getByText("memory-123")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Open Memories/i }));
    expect(onOpenMemories).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: /Start New Session/i }));
    expect(onStartNew).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: /Back to Home/i }));
    expect(onBackHome).toHaveBeenCalledTimes(1);

    rerender(
      <SessionCompleteView
        composedStripBlob={null}
        memoryId="memory-123"
        onStartNew={onStartNew}
        onOpenMemories={onOpenMemories}
        onBackHome={onBackHome}
        storageMode="memory-fallback"
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent(/Browser storage is unavailable/i);
  });

  it("confirms destructive and restart actions through the dialog", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <ConfirmDialog
        open
        title="Start a new session?"
        description="Current captured photos will be cleared."
        confirmLabel="Start New Session"
        cancelLabel="Cancel"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText(/Current captured photos will be cleared/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Start New Session/i }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: /Cancel/i }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
