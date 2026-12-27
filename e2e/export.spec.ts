import { expect, test, type Page } from "@playwright/test";
import { isJpeg, isPng, isWebp, jpegSize, pngSize, readFile, zipEntries } from "./helpers/bytes";
import { samplePhoto } from "./helpers/images";

const WIDTHS = [375, 390, 430, 768, 1024, 1280, 1440];

/** Creates a memory by importing `count` local photos through the real picker. */
async function createMemoryWithPhotos(page: Page, title: string, count: number, firstSeed = 0) {
  await page.goto("/memories");
  await page.getByRole("button", { name: "New memory" }).first().click();
  await page.getByLabel("Title").fill(title);
  await page.getByRole("button", { name: "Add photos" }).click();
  await page
    .getByTestId("photo-import-input")
    .setInputFiles(Array.from({ length: count }, (_, i) => samplePhoto(firstSeed + i)));
  await expect(page.getByTestId("picker-photo")).toHaveCount(count);
  await page.getByRole("button", { name: "Use selected photos" }).click();
  await page.getByRole("button", { name: "Create", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Recent memories" })).toBeVisible();
}

/** Selects an item card the way a person does: by pressing the card, not the hidden checkbox. */
async function pickCard(page: Page, index: number) {
  await page.getByTestId("export-select").nth(index).locator("xpath=ancestor::label").click();
}

async function approvedCap(page: Page): Promise<number> {
  // Mirrors APP_CONFIG.exportBounds: 1920 below 768px, otherwise 2400.
  return page.evaluate(() => (window.matchMedia("(max-width: 767px)").matches ? 1920 : 2400));
}

async function runExport(page: Page) {
  await page.getByTestId("export-start").click();
  await expect(page.getByTestId("export-results")).toBeVisible();
  await expect(page.getByTestId("export-entry").first()).toBeVisible();
}

async function waitAllSettled(page: Page) {
  await expect(page.getByRole("button", { name: "Start a new export" })).toBeVisible({
    timeout: 30_000,
  });
}

async function downloadNamed(page: Page, buttonName: string | RegExp) {
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: buttonName }).first().click(),
  ]);
  const path = await download.path();
  return { name: download.suggestedFilename(), bytes: readFile(path!) };
}

test.describe("Phase 07 Export Center (real Chromium, fake camera)", () => {
  test("exports a Photobooth composition from the saved screen and downloads a valid PNG", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["camera"]);
    await page.goto("/photobooth");
    await page.getByRole("button", { name: "Enable Camera" }).click();
    await expect(page.getByText("Camera ready")).toBeVisible({ timeout: 20_000 });
    await page.getByRole("button", { name: /^Single/ }).click();
    await page.getByRole("button", { name: "Off", exact: true }).click();
    await page.getByTestId("shutter-button").click();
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

    await page.getByRole("button", { name: "Export or share" }).click();
    await expect(page).toHaveURL(/\/export\?kind=composition/);
    await expect(page.getByRole("tab", { name: /Photo strips/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(page.getByTestId("export-select")).toBeChecked();
    await expect(page.getByTestId("export-preview").locator("img")).toBeVisible({
      timeout: 15_000,
    });

    await runExport(page);
    await expect(page.getByTestId("export-entry")).toHaveAttribute("data-status", "done", {
      timeout: 20_000,
    });
    const cap = await approvedCap(page);
    const file = await downloadNamed(page, /^Download christmas-photobooth-single-001\.png/);
    expect(file.name).toBe("christmas-photobooth-single-001.png");
    expect(isPng(file.bytes)).toBe(true);
    const size = pngSize(file.bytes);
    // The stored single-photo composition is 2400x2104. On desktop it fits the approved bound and
    // is delivered unchanged; on a phone (1920) it is scaled down, never beyond the bound.
    if (cap >= 2400) {
      await expect(page.getByText("Original quality, not re-encoded")).toBeVisible();
      expect(size).toEqual({ width: 2400, height: 2104 });
    } else {
      await expect(page.getByText("Original quality, not re-encoded")).toHaveCount(0);
      expect(size).toEqual({ width: 1920, height: 1683 });
    }

    // "Return to the original project".
    await page.getByRole("link", { name: "Back to your project" }).click();
    await expect(page).toHaveURL(/\/photobooth/);
  });

  test("exports a scrapbook page with a Vietnamese caption as PNG, JPEG and WebP at the approved size", async ({
    page,
  }) => {
    await page.goto("/memories");
    await page.getByRole("button", { name: "New scrapbook" }).first().click();
    await page.getByRole("button", { name: "Choose photo" }).first().click();
    await page.getByTestId("photo-import-input").setInputFiles(samplePhoto(1));
    await expect(page.getByTestId("picker-photo")).toHaveCount(1);
    await page.getByRole("button", { name: "Use selected photos" }).click();
    await page.getByLabel("Caption for photo 1").fill("Giáng sinh ấm áp");
    await expect(page.getByTestId("scrapbook-status")).toHaveText(/Saved on this device/, {
      timeout: 10_000,
    });

    await page.getByRole("link", { name: "Export", exact: true }).click();
    await expect(page).toHaveURL(/\/export\?kind=scrapbook/);
    await expect(page.getByTestId("export-select")).toBeChecked();
    const cap = await approvedCap(page);

    for (const [format, check] of [
      ["PNG", isPng],
      ["JPEG", isJpeg],
      ["WebP", isWebp],
    ] as const) {
      await page.getByRole("radio", { name: new RegExp(format) }).check();
      await runExport(page);
      await expect(page.getByTestId("export-entry")).toHaveAttribute("data-status", "done", {
        timeout: 20_000,
      });
      const ext = format === "JPEG" ? "jpg" : format.toLowerCase();
      const file = await downloadNamed(
        page,
        new RegExp(`^Download christmas-scrapbook-page-001\\.${ext}`),
      );
      expect(check(file.bytes)).toBe(true);
      if (format === "PNG") expect(pngSize(file.bytes)).toEqual({ width: cap, height: cap });
      if (format === "JPEG") expect(jpegSize(file.bytes)).toEqual({ width: cap, height: cap });
      await page.getByRole("button", { name: "Start a new export" }).click();
    }
  });

  test("batch exports several photos, offers a ZIP and keeps finished files when one fails", async ({
    page,
  }) => {
    await createMemoryWithPhotos(page, "Batch source", 3);
    await page.goto("/export");
    await pickCard(page, 0);
    await pickCard(page, 1);
    await pickCard(page, 2);
    await expect(page.getByText("3 selected", { exact: true })).toBeVisible();
    await page.getByRole("radio", { name: /JPEG/ }).check();
    await page.getByLabel("Compression quality").fill("70");

    // Make one original disappear before exporting to force a partial failure.
    await page.evaluate(async () => {
      const open = indexedDB.open("noelw4ang_db");
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        open.onsuccess = () => resolve(open.result);
        open.onerror = () => reject(open.error);
      });
      const keys = await new Promise<IDBValidKey[]>((resolve) => {
        const request = db.transaction("photos").objectStore("photos").getAllKeys();
        request.onsuccess = () => resolve(request.result);
      });
      await new Promise<void>((resolve) => {
        const tx = db.transaction("photos", "readwrite");
        tx.objectStore("photos").delete(keys[1]!);
        tx.oncomplete = () => resolve();
      });
      db.close();
    });

    await runExport(page);
    await waitAllSettled(page);
    const statuses = await page
      .getByTestId("export-entry")
      .evaluateAll((nodes) => nodes.map((n) => n.getAttribute("data-status")));
    expect(statuses.filter((s) => s === "done")).toHaveLength(2);
    expect(statuses.filter((s) => s === "failed")).toHaveLength(1);
    await expect(page.getByText("The original is no longer available.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Retry failed" })).toBeVisible();

    // The two finished files are still deliverable as a ZIP.
    const zip = await downloadNamed(page, "Download all as ZIP");
    expect(zip.name).toMatch(/^christmas-.*\.zip$/);
    const entries = zipEntries(zip.bytes);
    expect(entries).toHaveLength(2);
    expect(new Set(entries.map((e) => e.name)).size).toBe(2);
    for (const entry of entries) {
      expect(entry.name).toMatch(/^christmas-photo-00[123]\.jpg$/);
      expect(entry.size).toBeGreaterThan(1000);
    }

    // Single-file download of a finished entry honours the chosen format and the approved size cap.
    const single = await downloadNamed(page, /^Download christmas-photo-00\d\.jpg/);
    expect(isJpeg(single.bytes)).toBe(true);
    const cap = await approvedCap(page);
    const size = jpegSize(single.bytes);
    expect(Math.max(size.width, size.height)).toBeLessThanOrEqual(cap);
    expect(size).toEqual({ width: 800, height: 600 }); // source was 800x600: never enlarged
  });

  test("records exports in a lightweight history that can be cleared without touching projects", async ({
    page,
  }) => {
    await createMemoryWithPhotos(page, "History source", 1);
    await page.goto("/export");
    await pickCard(page, 0);
    await runExport(page);
    await waitAllSettled(page);
    await expect(page.getByTestId("export-history")).toContainText("christmas-photo-001.png");
    await page.reload();
    await expect(page.getByTestId("export-history")).toContainText("christmas-photo-001.png"); // persisted

    await page.getByRole("button", { name: "Clear list" }).click();
    await page.getByRole("button", { name: "Clear list" }).last().click();
    await expect(page.getByText("Nothing exported yet.")).toBeVisible();
    // Photos and memories are untouched.
    await page.goto("/memories");
    await expect(page.getByTestId("memory-card").first()).toBeVisible();
  });

  test("shows a clear message and the Download fallback when file sharing is unavailable", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "share", { value: undefined, configurable: true });
      Object.defineProperty(navigator, "canShare", { value: undefined, configurable: true });
    });
    await createMemoryWithPhotos(page, "Share source", 1);
    await page.goto("/export");
    await pickCard(page, 0);
    await runExport(page);
    await waitAllSettled(page);
    await expect(page.getByRole("button", { name: /^Share/ })).toHaveCount(0);
    await expect(
      page.getByText("Sharing files is not available on this device. Use Download instead."),
    ).toBeVisible();
    const file = await downloadNamed(page, /^Download christmas-photo-001\.png/);
    expect(isPng(file.bytes)).toBe(true);
  });

  test("hands files to a SIMULATED native share sheet and handles dismissal (not a real device test)", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const calls: { names: string[]; types: string[] }[] = [];
      (window as unknown as { __shareCalls: typeof calls }).__shareCalls = calls;
      let dismissNext = false;
      (window as unknown as { __dismissNext: () => void }).__dismissNext = () => {
        dismissNext = true;
      };
      Object.defineProperty(navigator, "canShare", { value: () => true, configurable: true });
      Object.defineProperty(navigator, "share", {
        configurable: true,
        value: async (data: { files: File[] }) => {
          calls.push({
            names: data.files.map((f) => f.name),
            types: data.files.map((f) => f.type),
          });
          if (dismissNext) {
            dismissNext = false;
            throw new DOMException("dismissed", "AbortError");
          }
        },
      });
    });
    await createMemoryWithPhotos(page, "Native share source", 1);
    await page.goto("/export");
    await pickCard(page, 0);
    await runExport(page);
    await waitAllSettled(page);

    await page.getByRole("button", { name: /^Share christmas-photo-001\.png/ }).click();
    await expect(page.getByText("Shared.")).toBeVisible();
    await page.evaluate(() => (window as unknown as { __dismissNext: () => void }).__dismissNext());
    await page.getByRole("button", { name: /^Share christmas-photo-001\.png/ }).click();
    await expect(page.getByText("Sharing was cancelled.")).toBeVisible();

    const calls = await page.evaluate(
      () => (window as unknown as { __shareCalls: unknown }).__shareCalls,
    );
    expect(calls).toEqual([
      { names: ["christmas-photo-001.png"], types: ["image/png"] },
      { names: ["christmas-photo-001.png"], types: ["image/png"] },
    ]);
  });

  test("never offers a format the browser cannot really encode", async ({ page }) => {
    await page.addInitScript(() => {
      // Emulates a browser (e.g. older Safari) that silently answers WebP requests with PNG.
      const original = HTMLCanvasElement.prototype.toBlob;
      HTMLCanvasElement.prototype.toBlob = function (cb, type, quality) {
        return original.call(this, cb, type === "image/webp" ? "image/png" : type, quality);
      };
    });
    await createMemoryWithPhotos(page, "Format source", 1);
    await page.goto("/export");
    const webp = page.getByRole("radio", { name: /WebP/ });
    await expect(webp).toBeDisabled();
    await expect(page.getByText("Not supported by this browser")).toBeVisible();
    await expect(page.getByRole("radio", { name: /PNG/ })).toBeEnabled();
    await expect(page.getByRole("radio", { name: /JPEG/ })).toBeEnabled();
  });

  test("shows an empty state with a way forward when nothing exists yet", async ({ page }) => {
    await page.goto("/export");
    await expect(page.getByRole("heading", { name: "Nothing to export yet" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Open the Photobooth" })).toBeVisible();
  });

  test("keeps the Export Center free of horizontal overflow at every required width", async ({
    page,
  }) => {
    await createMemoryWithPhotos(page, "Responsive source", 3);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/export");
      await pickCard(page, 0);
      await expect(page.getByTestId("export-preview").locator("img")).toBeVisible({
        timeout: 15_000,
      });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(0);
    }
  });
});
