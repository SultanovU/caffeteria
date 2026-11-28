const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const theme of ["light", "dark"])
        for (const lang of ["ru", "en", "uz"]) {
          await page.goto("http://127.0.0.1:4174");
          await page.evaluate(
            ({ theme, lang }) =>
              localStorage.setItem(
                "coffeeteria-react-v1",
                JSON.stringify({ theme, lang, cart: [] }),
              ),
            { theme, lang },
          );
          for (const route of ["/", "/menu", "/order", "/profile"]) {
            await page.goto("http://127.0.0.1:4174" + route);
            await page.locator("h1").waitFor();
            assert(
              await page.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth + 1,
              ),
              [width, theme, lang, route].join(" "),
            );
          }
        }
      await page.goto("http://127.0.0.1:4174/menu");
      const card = page.locator(".classic-card").first();
      const photo = await card.locator(".product-photo").boundingBox();
      const fav = await card.locator(".favorite-button").boundingBox();
      assert(
        fav.x >= photo.x && fav.x + fav.width <= photo.x + photo.width,
        "Favorite outside photo",
      );
      await card.locator(".add-button").click();
      const detail = await page.locator(".detail-photo").boundingBox();
      assert(
        Math.abs(detail.width - detail.height) < 2,
        "Detail photo stretched",
      );
      if (width === 390)
        assert.equal(
          await page
            .locator(".form-grid")
            .evaluate(
              (e) => getComputedStyle(e).gridTemplateColumns.split(" ").length,
            ),
          1,
        );
      await page.screenshot({
        path: "../../../outputs/polish-detail-" + width + ".png",
      });
      await page.keyboard.press("Escape");
    }
    await page.goto("http://127.0.0.1:4174");
    await page.locator("#coffee-stage").scrollIntoViewIfNeeded();
    await page.waitForFunction(
      () =>
        document.querySelector("#coffee-stage").dataset.engine ===
        "three-webgl2",
    );
    for (const [lang, expected] of [
      ["en", "Your moment."],
      ["uz", "Sizning on."],
      ["ru", "Ваш момент."],
    ]) {
      await page
        .getByRole("button", { name: lang.toUpperCase(), exact: true })
        .click();
      await page.waitForFunction(
        (expected) =>
          document.querySelector(".ritual-heading").textContent === expected,
        expected,
      );
    }
    await page.locator("#coffee-stage").scrollIntoViewIfNeeded();
    await page.screenshot({ path: "../../../outputs/polish-scene-final.png" });
    assert.deepEqual(errors, []);
    console.log(
      "PASS: 48 route/theme/language/viewport combinations, media controls, modal proportions, 3D languages",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
