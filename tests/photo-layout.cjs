const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    for (const width of [390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("http://127.0.0.1:4174/menu");
      const photo = page.locator(".menu-list .product-photo").first();
      await photo.waitFor();
      const box = await photo.boundingBox();
      assert(Math.abs(box.width - box.height) < 2, "Tile must stay square");
      assert(box.height < 360, "Tile must be compact");
      await photo.click();
      const modal = await page.locator("dialog").boundingBox();
      assert(
        modal.width <= width && modal.y >= 0 && modal.y + modal.height <= 900,
      );
      const enlarged = await page.locator(".photo-large").boundingBox();
      assert(
        Math.abs(enlarged.width - enlarged.height) < 2,
        "Zoom must stay square",
      );
      await page.screenshot({
        path: "../../../outputs/photo-zoom-" + width + ".png",
      });
      await page.keyboard.press("Escape");
      await page.screenshot({
        path: "../../../outputs/photo-menu-" + width + ".png",
      });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    await page.goto("http://127.0.0.1:4174/");
    await page.locator(".guest-stories").scrollIntoViewIfNeeded();
    const colors = await page
      .locator(".review-card blockquote")
      .evaluate((el) => ({
        color: getComputedStyle(el).color,
        ink: getComputedStyle(el).getPropertyValue("--ink"),
      }));
    console.log("Review colors:", colors);
    await page.screenshot({ path: "../../../outputs/photo-reviews.png" });
    console.log("PASS: responsive photo sizing, square zoom, viewport bounds");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
