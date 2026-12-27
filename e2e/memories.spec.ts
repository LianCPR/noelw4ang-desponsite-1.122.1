import { expect, test, type Page } from "@playwright/test";
import { samplePhoto } from "./helpers/images";

async function readStore<T = Record<string, unknown>>(page: Page, store: string): Promise<T[]> {
  return page.evaluate(async (name) => {
    const open = indexedDB.open("noelw4ang_db");
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    const rows = await new Promise<unknown[]>((resolve) => {
      const request = db.transaction(name).objectStore(name).getAll();
      request.onsuccess = () => resolve(request.result);
    });
    db.close();
    return rows;
  }, store) as Promise<T[]>;
}

async function createMemory(page: Page, title: string, photos: number) {
  await page.goto("/memories");
  await page.getByRole("button", { name: "New memory" }).first().click();
  await page.getByLabel("Title").fill(title);
  await page.getByRole("button", { name: "Add photos" }).click();
  await page
    .getByTestId("photo-import-input")
    .setInputFiles(Array.from({ length: photos }, (_, i) => samplePhoto(i)));
  await expect(page.getByTestId("picker-photo")).toHaveCount(photos);
  await page.getByRole("button", { name: "Use selected photos" }).click();
  await page.getByRole("button", { name: "Create", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Recent memories" })).toBeVisible();
}

test.describe("Phase 06 Memories, Albums and Scrapbook (real Chromium)", () => {
  test("creates, edits, searches, favorites and deletes a memory, and keeps changes after a reload", async ({
    page,
  }) => {
    await createMemory(page, "Cây thông Noel", 2);
    await expect(page.getByTestId("memory-card").first()).toContainText("Cây thông Noel");

    await page
      .getByRole("button", { name: /Open memory Cây thông Noel/ })
      .first()
      .click();
    await page.getByLabel("Title").fill("Bữa tối đêm Giáng sinh");
    await page.getByLabel("Caption").fill("Nến và súp nóng");
    await page.getByRole("button", { name: /^Make cover — Photo 2/ }).click();
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);

    await page.reload();
    const card = page.getByTestId("memory-card").first();
    await expect(card).toContainText("Bữa tối đêm Giáng sinh");
    await expect(card).toContainText("Nến và súp nóng");
    const [stored] = await readStore<{ coverPhotoId: string; photoIds: string[] }>(
      page,
      "memories",
    );
    expect(stored!.coverPhotoId).toBe(stored!.photoIds[1]);

    // Search ignores case and Vietnamese diacritics, and works on captions too.
    await page.getByRole("searchbox", { name: "Search" }).fill("BUA TOI");
    await expect(page.getByTestId("memory-card")).toHaveCount(1);
    await page.getByRole("searchbox", { name: "Search" }).fill("nen va sup");
    await expect(page.getByTestId("memory-card")).toHaveCount(1);
    await page.getByRole("searchbox", { name: "Search" }).fill("zzz");
    await expect(
      page.getByRole("heading", { name: "No memories match your search" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Clear filters" }).first().click();
    await expect(page.getByTestId("memory-card").first()).toBeVisible();

    // Favorite persists across a reload and can be filtered.
    await page
      .getByTestId("memory-card")
      .first()
      .getByRole("button", { name: "Add to favorites" })
      .click();
    await page.reload();
    await expect(
      page
        .getByTestId("memory-card")
        .first()
        .getByRole("button", { name: "Remove from favorites" }),
    ).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Favorites only" }).click();
    await expect(page.getByTestId("memory-card")).toHaveCount(1);

    // Deleting asks for confirmation, says what else goes, and can be cancelled.
    await page
      .getByRole("button", { name: /Open memory/ })
      .first()
      .click();
    await page.getByRole("button", { name: "Delete", exact: true }).click();
    await expect(page.getByRole("alertdialog")).toContainText(
      "2 photos used only by this memory will be deleted as well.",
    );
    await page.getByRole("button", { name: "Cancel" }).last().click();
    expect(await readStore(page, "memories")).toHaveLength(1);

    await page.getByRole("button", { name: "Delete", exact: true }).click();
    await page.getByRole("button", { name: "Delete memory" }).click();
    await expect(
      page.getByRole("heading", { name: "Your archive is waiting for its first memory" }),
    ).toBeVisible();
    expect(await readStore(page, "memories")).toHaveLength(0);
    expect(await readStore(page, "photos")).toHaveLength(0);
  });

  test("manages an album: create, add photos, reorder, change the cover, rename and delete without losing photos", async ({
    page,
  }) => {
    await page.goto("/memories");
    await page.getByRole("button", { name: "New album" }).first().click();
    await page.getByLabel("Album name").fill("Winter holidays");
    await page.getByLabel("Description").fill("Snow and lights");
    await page.getByRole("button", { name: "Create", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Winter holidays" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "This album is empty" })).toBeVisible();

    await page.getByRole("button", { name: "Add photos" }).first().click();
    await page
      .getByTestId("photo-import-input")
      .setInputFiles([0, 1, 2].map((i) => samplePhoto(i)));
    await expect(page.getByTestId("picker-photo")).toHaveCount(3);
    await page.getByRole("button", { name: "Use selected photos" }).click();
    await expect(page.getByTestId("album-photo")).toHaveCount(3);

    const albumPhotoIds = async () =>
      (await readStore<{ photoIds: string[]; coverPhotoId?: string }>(page, "albums"))[0]!;
    const before = await albumPhotoIds();
    expect(before.photoIds).toHaveLength(3);

    await page.getByRole("button", { name: /^Move later — Photo 1 of 3/ }).click();
    await expect.poll(async () => (await albumPhotoIds()).photoIds[1]).toBe(before.photoIds[0]);
    const reordered = await albumPhotoIds();
    expect(reordered.photoIds).toEqual([
      before.photoIds[1],
      before.photoIds[0],
      before.photoIds[2],
    ]);

    await page.getByRole("button", { name: /^Make cover — Photo 3 of 3/ }).click();
    await expect.poll(async () => (await albumPhotoIds()).coverPhotoId).toBe(before.photoIds[2]);

    await page.reload();
    await expect(page.getByTestId("album-photo")).toHaveCount(3); // persisted

    await page.getByRole("button", { name: "Rename" }).click();
    await page.getByLabel("Album name").fill("Mùa đông ấm");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByRole("heading", { name: "Mùa đông ấm" })).toBeVisible();

    await page.getByRole("button", { name: "Delete", exact: true }).click();
    await expect(page.getByRole("alertdialog")).toContainText("Your photos and memories are kept.");
    await page.getByRole("button", { name: "Delete album" }).click();
    await expect(page).toHaveURL(/\/memories$/);
    expect(await readStore(page, "albums")).toHaveLength(0);
    expect(await readStore(page, "photos")).toHaveLength(3); // photos survive album deletion
  });

  test("builds a scrapbook, reopens it after a reload and deletes it with confirmation", async ({
    page,
  }) => {
    await page.goto("/memories");
    await page.getByRole("button", { name: "New scrapbook" }).first().click();
    await page.getByLabel("Scrapbook title").fill("Trang mùa đông");
    await page.getByRole("button", { name: "Choose photo" }).first().click();
    await page.getByTestId("photo-import-input").setInputFiles(samplePhoto(2));
    await expect(page.getByTestId("picker-photo")).toHaveCount(1);
    await page.getByRole("button", { name: "Use selected photos" }).click();
    await page.getByLabel("Caption for photo 1").fill("Giáng sinh ấm áp");
    await page.getByTestId("layout-hero-trio").click();
    await page.getByRole("button", { name: "Forest green" }).click();
    await page.getByRole("button", { name: "Add Star" }).click();
    await expect(page.getByTestId("scrapbook-status")).toHaveText(/Saved on this device/, {
      timeout: 10_000,
    });

    await page.reload();
    await expect(page.getByLabel("Scrapbook title")).toHaveValue("Trang mùa đông");
    await expect(page.getByTestId("layout-hero-trio")).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("button", { name: "Forest green" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.getByLabel("Caption for photo 1")).toHaveValue("Giáng sinh ấm áp");
    await expect(page.getByRole("button", { name: "Remove Star" })).toBeVisible();
    await expect(page.getByTestId("scrapbook-slot").first().getByRole("img")).toBeVisible();
    await expect(page.getByTestId("scrapbook-canvas")).toBeVisible();

    // Switching layouts never discards photos or captions that the new layout does not use.
    await page.getByTestId("layout-film-row").click();
    await page.getByTestId("layout-hero-trio").click();
    await expect(page.getByLabel("Caption for photo 1")).toHaveValue("Giáng sinh ấm áp");

    await page.getByTestId("scrapbook-status").waitFor();
    await page.goto("/memories");
    await expect(page.getByTestId("scrapbook-card")).toContainText("Trang mùa đông");

    await page.getByTestId("scrapbook-card").click();
    await page.getByRole("button", { name: "Delete scrapbook" }).click();
    await expect(page.getByRole("alertdialog")).toContainText("The photos stay in your library.");
    await page.getByRole("button", { name: "Delete scrapbook" }).last().click();
    await expect(page).toHaveURL(/\/memories$/);
    expect(await readStore(page, "scrapbooks")).toHaveLength(0);
    expect(await readStore(page, "photos")).toHaveLength(1);
  });

  test("keeps the Memories dashboard free of horizontal overflow at every required width", async ({
    page,
  }) => {
    await createMemory(page, "Responsive", 2);
    for (const width of [375, 390, 430, 768, 1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/memories");
      await expect(page.getByTestId("memory-card").first()).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(0);
    }
  });
});
