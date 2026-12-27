import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ShutterButton } from "@/features/photobooth/components/ShutterButton";

function setup(overrides: Partial<React.ComponentProps<typeof ShutterButton>> = {}) {
  const onCapture = vi.fn();
  const onCancel = vi.fn();
  render(
    <ShutterButton
      label="Capture Photo 1 of 4"
      cancelLabel="Cancel"
      disabled={false}
      isCountingDown={false}
      isCapturing={false}
      onCapture={onCapture}
      onCancel={onCancel}
      {...overrides}
    />,
  );
  return { onCapture, onCancel };
}

describe("ShutterButton", () => {
  it("captures when pressed and exposes the capture label as its accessible name", async () => {
    const user = userEvent.setup();
    const { onCapture, onCancel } = setup();
    await user.click(screen.getByRole("button", { name: "Capture Photo 1 of 4" }));
    expect(onCapture).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
  });

  it("becomes a cancel control while the countdown runs", async () => {
    const user = userEvent.setup();
    const { onCapture, onCancel } = setup({ isCountingDown: true, disabled: true });
    const button = screen.getByRole("button", { name: "Cancel" });
    expect(button).toBeEnabled();
    await user.click(button);
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onCapture).not.toHaveBeenCalled();
  });

  it("is disabled when capture is not allowed and while a photo is being taken", async () => {
    const user = userEvent.setup();
    const { onCapture } = setup({ disabled: true });
    const button = screen.getByRole("button", { name: "Capture Photo 1 of 4" });
    expect(button).toBeDisabled();
    await user.click(button);
    expect(onCapture).not.toHaveBeenCalled();
  });

  it("blocks duplicate presses while capturing", () => {
    setup({ isCapturing: true });
    expect(screen.getByRole("button", { name: "Capture Photo 1 of 4" })).toBeDisabled();
  });
});
