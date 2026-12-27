import { expect, test, type Page } from "@playwright/test";
import { isJpeg, isPng, jpegSize, pngSize, readFile, zipEntries } from "./helpers/bytes";
import { samplePhoto } from "./helpers/images";

async function count(page: Page, store: string): Promise<number> {
  return page.evaluate(async (name) => {
    const open = indexedDB.open("noelw4ang_db");
    const db = await new Promise<IDBDatabase>(
      (resolve) => (open.onsuccess = () => resolve(open.result)),
    );
    const total = await new Promise<number>((resolve) => {
      const request = db.transaction(name).objectStore(name).count();
      request.onsuccess = () => resolve(request.result);
    });
    db.close();
    return total;
  }, store);
}

async function importPhoto(page: Page, seed: number) {
  await page.getByRole("button", { name: /^(Choose|Replace) photo$/ }).click();
  await page.getByTestId("photo-import-input").setInputFiles(samplePhoto(seed));
  await expect(page.getByTestId("picker-photo").first()).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Use selected photos" }).click();
}

async function saved(page: Page) {
  await expect(page.getByTestId("editor-status")).toHaveAttribute("data-status", "saved", {
    timeout: 10_000,
  });
}

/** Mean per-channel difference between the live editor canvas and a downloaded image. */
async function differenceFromPreview(
  page: Page,
  previewPng: string,
  file: Buffer,
): Promise<number> {
  return page.evaluate(
    async ([preview, exported]) => {
      const sample = async (url: string) => {
        const bitmap = await createImageBitmap(await (await fetch(url)).blob());
        const canvas = document.createElement("canvas");
        canvas.width = 60;
        canvas.height = 90;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(bitmap, 0, 0, 60, 90);
        return ctx.getImageData(0, 0, 60, 90).data;
      };
      const [a, b] = await Promise.all([sample(preview!), sample(exported!)]);
      let total = 0;
      for (let i = 0; i < a.length; i += 4)
        total +=
          Math.abs(a[i]! - b[i]!) +
          Math.abs(a[i + 1]! - b[i + 1]!) +
          Math.abs(a[i + 2]! - b[i + 2]!);
      return total / ((a.length / 4) * 3);
    },
    [previewPng, `data:image/png;base64,${file.toString("base64")}`],
  );
}

async function exportSelected(page: Page, filename: RegExp) {
  await page.getByTestId("export-start").click();
  await expect(page.getByTestId("export-entry").first()).toHaveAttribute("data-status", "done", {
    timeout: 30_000,
  });
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: filename }).first().click(),
  ]);
  return { name: download.suggestedFilename(), bytes: readFile((await download.path())!) };
}

const approvedCap = (page: Page) =>
  page.evaluate(() => (window.matchMedia("(max-width: 767px)").matches ? 1920 : 2400));

test.describe("Postcard Studio and Frames (real Chromium)", () => {
  test("postcard: design, photo, words, save, reopen, duplicate, delete and export", async ({
    page,
  }) => {
    await page.goto("/postcards");
    await expect(page.getByTestId("template-card")).toHaveCount(6);
    await page.getByRole("button", { name: "Use Classic Christmas" }).click();
    await expect(page).toHaveURL(/\/postcards\/[\w-]+$/);

    await page.getByLabel("Name of this piece").fill("Thiệp cho Mẹ");
    await importPhoto(page, 1);
    await page.getByLabel("Greeting").fill("Giáng sinh an lành");
    await page.getByLabel("To", { exact: true }).fill("Mẹ yêu quý");
    await page.getByLabel("Ready-made wishes").selectOption("warm");
    await expect(page.getByLabel("Message")).toHaveValue(
      "Wishing you a warm and peaceful Christmas.",
    );
    await page.getByRole("button", { name: "Add Star" }).click();
    await page.getByLabel("Message").fill("Chúc cả nhà một mùa đông thật ấm áp.");
    await page.getByLabel("From", { exact: true }).fill("Con");
    await page.getByRole("button", { name: "Left", exact: true }).click();
    await page.getByRole("button", { name: "Forest green" }).click();
    await page.getByLabel("Zoom").fill("140");
    await page.getByRole("button", { name: "Hidden" }).click();
    await saved(page);
    await expect(page.getByRole("alert")).toHaveCount(0);

    await page.getByRole("link", { name: "Back to gallery" }).click();
    await expect(page.getByTestId("saved-work")).toContainText("Thiệp cho Mẹ");
    await page.reload();
    await page.getByRole("link", { name: "Open Thiệp cho Mẹ" }).click();
    await expect(page.getByLabel("Greeting")).toHaveValue("Giáng sinh an lành");
    await expect(page.getByLabel("To", { exact: true })).toHaveValue("Mẹ yêu quý");
    await expect(page.getByLabel("Message")).toHaveValue("Chúc cả nhà một mùa đông thật ấm áp.");
    await expect(page.getByLabel("From", { exact: true })).toHaveValue("Con");
    await expect(page.getByLabel("Zoom")).toHaveValue("140");
    await expect(page.getByRole("button", { name: "Remove Star" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Left", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.getByRole("button", { name: "Forest green" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.getByRole("button", { name: "Hidden" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await page.getByRole("link", { name: "Back to gallery" }).click();
    await page.getByRole("button", { name: "Duplicate — Thiệp cho Mẹ" }).click();
    await expect(page.getByTestId("saved-work")).toHaveCount(2);
    await page.getByRole("button", { name: "Delete — Copy of Thiệp cho Mẹ" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
    await expect(page.getByTestId("saved-work")).toHaveCount(1);
    expect(await count(page, "postcards")).toBe(1);
    expect(await count(page, "photos")).toBe(1);

    // Rename from the gallery.
    await page.getByRole("button", { name: "Rename — Thiệp cho Mẹ" }).click();
    await page.getByLabel("Name", { exact: true }).fill("Gửi Mẹ");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByTestId("saved-work")).toContainText("Gửi Mẹ");

    await page.getByRole("link", { name: "Open Gửi Mẹ" }).click();
    await expect(page.getByTestId("work-canvas")).toBeVisible();
    await page.waitForTimeout(400); // allow the preview to redraw once fonts settle
    const preview = await page
      .getByTestId("work-canvas")
      .evaluate((c) => (c as HTMLCanvasElement).toDataURL("image/png"));
    await page.getByRole("button", { name: "Export", exact: true }).click();
    await expect(page).toHaveURL(/\/export\?kind=postcard/);
    await expect(page.getByRole("tab", { name: /Postcards/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(page.getByTestId("export-preview").locator("img")).toBeVisible({
      timeout: 15_000,
    });
    const file = await exportSelected(page, /^Download christmas-postcard-gui-me-001\.png/);
    expect(isPng(file.bytes)).toBe(true);
    const cap = await approvedCap(page);
    expect(pngSize(file.bytes)).toEqual({ width: (cap * 2) / 3, height: cap });
    expect(await differenceFromPreview(page, preview, file.bytes)).toBeLessThan(6);
  });

  test("frames: browse, filter, frame a photo, adjust, reopen and export", async ({ page }) => {
    await page.goto("/frames");
    await expect(page.getByTestId("frame-card")).toHaveCount(6);
    await page.getByRole("button", { name: "Winter", exact: true }).click();
    await expect(page.getByTestId("frame-card")).toHaveCount(2);
    await page.getByRole("button", { name: "All", exact: true }).click();
    await page.getByRole("searchbox").fill("midnight");
    await expect(page.getByTestId("frame-card")).toHaveCount(1);
    await page.getByRole("searchbox").fill("zzz");
    await expect(page.getByText("No frames match your search.")).toBeVisible();
    await page.getByRole("searchbox").fill("");
    await page.getByRole("button", { name: "Select Cozy Winter" }).click();
    await expect(page.getByText("Selected: Cozy Winter")).toBeVisible();
    await page.getByRole("button", { name: "Use this frame" }).click();
    await expect(page).toHaveURL(/\/frames\/[\w-]+$/);

    await page.getByLabel("Name of this piece").fill("Bếp ấm");
    await importPhoto(page, 2);
    await page.getByLabel("Caption").fill("Đêm đông ấm áp");
    await page.getByRole("button", { name: "Landscape" }).click();
    await page.getByLabel("Zoom").fill("160");
    await page.getByLabel("Move left or right").fill("40");
    await saved(page);

    await page.reload();
    await expect(page.getByLabel("Caption")).toHaveValue("Đêm đông ấm áp");
    await expect(page.getByLabel("Zoom")).toHaveValue("160");
    await expect(page.getByLabel("Move left or right")).toHaveValue("40");
    await expect(page.getByRole("button", { name: "Landscape" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await page.getByRole("button", { name: "Export", exact: true }).click();
    await expect(page).toHaveURL(/\/export\?kind=frame/);
    await page.getByRole("radio", { name: /JPEG/ }).check();
    const file = await exportSelected(page, /^Download christmas-frame-bep-am-001\.jpg/);
    expect(isJpeg(file.bytes)).toBe(true);
    const cap = await approvedCap(page);
    expect(jpegSize(file.bytes)).toEqual({ width: cap, height: Math.round(cap * 0.8) });
    // The source photo is never modified or duplicated.
    expect(await count(page, "photos")).toBe(1);
  });

  test("mixed batch: postcard and framed photo together as a ZIP; a design without a photo fails alone", async ({
    page,
  }) => {
    await page.goto("/postcards");
    await page.getByRole("button", { name: "Use Midnight Christmas" }).click();
    await importPhoto(page, 0);
    await saved(page);
    await page.goto("/frames");
    await page.getByRole("button", { name: "Use this frame" }).click();
    await importPhoto(page, 3);
    await saved(page);
    await page.goto("/frames");
    await page.getByRole("button", { name: "Use this frame" }).click();
    await saved(page);

    await page.goto("/export");
    await page.getByRole("tab", { name: /Postcards/ }).click();
    await page.getByRole("button", { name: "Select all shown" }).click();
    await page.getByRole("tab", { name: /Framed photos/ }).click();
    await page.getByRole("button", { name: "Select all shown" }).click();
    await page.getByTestId("export-start").click();
    await expect(page.getByRole("button", { name: "Start a new export" })).toBeVisible({
      timeout: 40_000,
    });
    const statuses = await page
      .getByTestId("export-entry")
      .evaluateAll((n) => n.map((e) => e.getAttribute("data-status")));
    expect(statuses.sort()).toEqual(["done", "done", "failed"]);
    await expect(page.getByText("Add a photo to this design before exporting it.")).toBeVisible();
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Download all as ZIP" }).click(),
    ]);
    expect(zipEntries(readFile((await download.path())!))).toHaveLength(2);
  });

  test("a chosen photo travels from a memory link into a new postcard", async ({ page }) => {
    await page.goto("/frames");
    await page.getByRole("button", { name: "Use this frame" }).click();
    await importPhoto(page, 4);
    await saved(page);
    const photoId = await page.evaluate(async () => {
      const open = indexedDB.open("noelw4ang_db");
      const db = await new Promise<IDBDatabase>(
        (resolve) => (open.onsuccess = () => resolve(open.result)),
      );
      return new Promise<string>((resolve) => {
        const request = db.transaction("photos").objectStore("photos").getAllKeys();
        request.onsuccess = () => resolve(String(request.result[0]));
      });
    });
    await page.goto(`/postcards?photoId=${photoId}`);
    await expect(page.getByText("Your chosen photo will be added.")).toBeVisible();
    await page.getByRole("button", { name: "Use Pink Christmas" }).click();
    await expect(page.getByRole("button", { name: "Replace photo" })).toBeVisible();
    await expect(page.getByLabel("Zoom")).toBeVisible();
  });

  test("Vietnamese interface and no horizontal overflow on every new screen", async ({ page }) => {
    await page.goto("/postcards");
    await page.getByRole("button", { name: "Use Snowy Dream" }).click();
    await saved(page);
    const postcardUrl = page.url();
    await page.goto("/frames");
    await page.getByRole("button", { name: "Use this frame" }).click();
    await saved(page);
    const frameUrl = page.url();
    await page.goto("/postcards");
    await page
      .getByRole("button", { name: /Vietnamese|Tiếng Việt/ })
      .first()
      .click();
    await expect(page.getByRole("heading", { name: "Gửi một chút Giáng sinh" })).toBeVisible();
    for (const width of [375, 390, 430, 768, 1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const url of ["/postcards", "/frames", postcardUrl, frameUrl, "/export"]) {
        await page.goto(url);
        await expect(page.locator("h1")).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, `${url} at ${width}px`).toBeLessThanOrEqual(0);
      }
    }
  });
});
