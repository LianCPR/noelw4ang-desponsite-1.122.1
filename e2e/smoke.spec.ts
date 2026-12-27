import { expect, test } from "@playwright/test";

test.describe("Phase 04 Core Application & Navigation", () => {
  test("loads Home, switches language, and navigates between modules", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Make Your Christmas Memories.",
    );
    await expect(page.getByText("Classic Christmas")).toBeVisible();
    await expect(page.getByText("Midnight Christmas")).toBeVisible();

    // Switch to Vietnamese
    await page
      .getByRole("button", { name: /Tiếng Việt/i })
      .first()
      .click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Lưu Giữ Kỷ Niệm Giáng Sinh Của Bạn.",
    );

    // Navigate to Photobooth via Hero CTA
    await page.getByRole("link", { name: "Bắt Đầu Chụp Ảnh" }).click();
    await expect(page).toHaveURL(/\/photobooth/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Photobooth");
  });

  test("renders without horizontal overflow across Desktop, Tablet, and Mobile viewports", async ({
    page,
  }) => {
    const widths = [375, 390, 430, 768, 1024, 1280, 1440];

    await page.goto("/");
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 });
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(hasOverflow, `Horizontal overflow detected at ${width}px`).toBe(false);
    }
  });

  test("supports mobile bottom navigation and More drawer", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const moreBtn = page.getByRole("button", { name: "More" });
    await expect(moreBtn).toBeVisible();
    await moreBtn.click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await dialog.getByRole("link", { name: "Memories" }).click();
    await expect(page).toHaveURL(/\/memories/);
  });
});
