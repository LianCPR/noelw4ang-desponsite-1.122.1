import { expect, test, type Page } from "@playwright/test";

const ORIGIN = "http://127.0.0.1:4173";

async function openPhotobooth(page: Page) {
  await page.goto("/photobooth");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Vintage Photobooth");
}

async function enableCamera(page: Page) {
  await page.getByRole("button", { name: "Enable Camera" }).click();
  await expect(page.getByText("Camera ready")).toBeVisible({ timeout: 15_000 });
}

async function selectLayout(page: Page, label: RegExp) {
  await page.getByRole("button", { name: label }).click();
}

async function selectTimer(page: Page, label: string) {
  await page.getByRole("button", { name: label, exact: true }).click();
}

async function expectNoOverflow(page: Page, label: string) {
  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(hasOverflow, `Horizontal overflow detected: ${label}`).toBe(false);
}

test.describe("Phase 05 Photobooth (mocked/fake camera)", () => {
  test("loads Photobooth and does not request the camera automatically", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["camera"], { origin: ORIGIN });
    await page.addInitScript(() => {
      const state = window as Window & { __cameraRequests?: number };
      state.__cameraRequests = 0;
      const mediaDevices = navigator.mediaDevices;
      if (mediaDevices && typeof mediaDevices.getUserMedia === "function") {
        const original = mediaDevices.getUserMedia.bind(mediaDevices);
        mediaDevices.getUserMedia = (constraints?: MediaStreamConstraints) => {
          state.__cameraRequests = (state.__cameraRequests ?? 0) + 1;
          return original(constraints);
        };
      }
    });

    await openPhotobooth(page);
    await expect(page.getByRole("button", { name: "Enable Camera" })).toBeVisible();
    expect(
      await page.evaluate(
        () => (window as Window & { __cameraRequests?: number }).__cameraRequests,
      ),
    ).toBe(0);

    await enableCamera(page);
    expect(
      await page.evaluate(
        () => (window as Window & { __cameraRequests?: number }).__cameraRequests,
      ),
    ).toBe(1);
  });

  test("handles permission denial with recovery actions", async ({ page }) => {
    await page.addInitScript(() => {
      const mediaDevices = navigator.mediaDevices;
      if (mediaDevices) {
        mediaDevices.getUserMedia = () =>
          Promise.reject(new DOMException("Permission denied", "NotAllowedError"));
      }
    });

    await openPhotobooth(page);
    await page.getByRole("button", { name: "Enable Camera" }).click();

    const alert = page.getByRole("alert");
    await expect(alert).toBeVisible();
    await expect(alert).toContainText("Camera unavailable");
    await expect(page.getByRole("button", { name: "Try Again" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Upload Photos Instead" })).toBeVisible();
  });

  test("handles an unsupported browser without a camera API", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "mediaDevices", {
        configurable: true,
        value: undefined,
      });
    });

    await openPhotobooth(page);
    const alert = page.getByRole("alert");
    await expect(alert).toBeVisible();
    await expect(alert).toContainText("Camera unavailable");
    await expect(page.getByRole("button", { name: "Upload Photos Instead" })).toBeVisible();
  });

  test("selects layouts and updates the capture target", async ({ page, context }) => {
    await context.grantPermissions(["camera"], { origin: ORIGIN });
    await openPhotobooth(page);
    await enableCamera(page);

    await selectLayout(page, /^2-Strip/);
    await expect(page.getByRole("button", { name: /Capture Photo 1 of 2/ })).toBeVisible();

    await selectLayout(page, /^Single/);
    await expect(page.getByRole("button", { name: /Capture Photo 1 of 1/ })).toBeVisible();
  });

  test("runs a real countdown before capture", async ({ page, context }) => {
    await context.grantPermissions(["camera"], { origin: ORIGIN });
    await openPhotobooth(page);
    await enableCamera(page);
    await selectLayout(page, /^Single/);
    await selectTimer(page, "3s");

    await page.getByRole("button", { name: /Capture Photo 1 of 1/ }).click();
    await expect(page.getByRole("timer")).toContainText("3");
    await expect(page.getByRole("heading", { name: "Review Your Photo Strip" })).toBeVisible({
      timeout: 15_000,
    });
  });

  test("captures, reviews, retakes, and saves a single photo strip", async ({ page, context }) => {
    await context.grantPermissions(["camera"], { origin: ORIGIN });
    await openPhotobooth(page);
    await enableCamera(page);
    await selectLayout(page, /^Single/);
    await selectTimer(page, "Off");

    await page.getByRole("button", { name: /Capture Photo 1 of 1/ }).click();
    await expect(page.getByRole("heading", { name: "Review Your Photo Strip" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("Photo 1 of 1")).toBeVisible();

    await page.getByRole("button", { name: "Retake This Photo" }).click();
    await expect(page.getByRole("button", { name: /Retake Photo 1/ })).toBeVisible();
    await page.getByRole("button", { name: /Retake Photo 1/ }).click();
    await expect(page.getByRole("heading", { name: "Review Your Photo Strip" })).toBeVisible({
      timeout: 15_000,
    });

    await page.getByRole("button", { name: "Render Strip Preview" }).click();
    await expect(page.getByAltText("Composed photo strip preview")).toBeVisible({
      timeout: 15_000,
    });

    await page.getByRole("button", { name: "Save to Christmas Memories" }).click();
    await expect(page.getByRole("heading", { name: "Saved to Christmas Memories" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByRole("button", { name: "Open Memories" })).toBeVisible();
  });

  test("navigates between photos in a multi-photo review", async ({ page, context }) => {
    await context.grantPermissions(["camera"], { origin: ORIGIN });
    await openPhotobooth(page);
    await enableCamera(page);
    await selectLayout(page, /^2-Strip/);
    await selectTimer(page, "Off");

    await page.getByRole("button", { name: /Capture Photo 1 of 2/ }).click();
    await expect(page.getByRole("button", { name: /Capture Photo 2 of 2/ })).toBeVisible({
      timeout: 15_000,
    });
    await page.getByRole("button", { name: /Capture Photo 2 of 2/ }).click();
    await expect(page.getByRole("heading", { name: "Review Your Photo Strip" })).toBeVisible({
      timeout: 15_000,
    });

    await expect(page.getByText("Photo 1 of 2")).toBeVisible();
    await page.getByRole("button", { name: "Next photo" }).click();
    await expect(page.getByText("Photo 2 of 2")).toBeVisible();
    await page.getByRole("button", { name: "Previous photo" }).click();
    await expect(page.getByText("Photo 1 of 2")).toBeVisible();
  });

  test("keeps the mobile layout usable without horizontal overflow", async ({ page, context }) => {
    await context.grantPermissions(["camera"], { origin: ORIGIN });
    await page.setViewportSize({ width: 390, height: 844 });
    await openPhotobooth(page);
    await expectNoOverflow(page, "permission screen at 390px");

    await enableCamera(page);
    await expect(page.getByTestId("camera-preview")).toBeVisible();
    await expect(page.getByRole("button", { name: /Capture Photo 1 of 4/ })).toBeVisible();
    await expectNoOverflow(page, "capture stage at 390px");
  });

  test("has no horizontal overflow across required viewports", async ({ page, context }) => {
    await context.grantPermissions(["camera"], { origin: ORIGIN });
    await openPhotobooth(page);
    const widths = [375, 390, 430, 768, 1024, 1280, 1440];

    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await expectNoOverflow(page, `permission screen at ${width}px`);
    }

    await enableCamera(page);
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await expectNoOverflow(page, `capture stage at ${width}px`);
    }
  });
});
