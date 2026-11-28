// Optional browser suite: set PLAYWRIGHT_PATH to an installed playwright package.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 1000 },
      reducedMotion: "reduce",
    });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const route of ["/", "/menu", "/order", "/profile"]) {
        await page.goto("http://127.0.0.1:4174" + route);
        await page.locator("h1").waitFor();
        assert(await page.locator("h1").innerText());
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          "overflow " + route + " " + width,
        );
      }
    }
    await page
      .getByRole("button", { name: "Регистрация", exact: true })
      .click();
    await page
      .locator('dialog input[autocomplete="given-name"]')
      .fill("Test Guest");
    const phone = page.locator('dialog input[type="tel"]');
    await phone.pressSequentially("931234567");
    assert.equal(await phone.inputValue(), "+998 93 123 45 67");
    await page
      .locator('dialog button[type="button"]')
      .filter({ hasText: "код" })
      .click();
    await page
      .locator('dialog input[autocomplete="one-time-code"]')
      .fill("1234");
    await page.locator("dialog form button:not([type])").click();
    await page.locator("dialog").waitFor({ state: "detached" });
    await page.goto("http://127.0.0.1:4174/menu");
    await page.locator(".product-card .add-button").first().click();
    await page.locator("dialog form button").click();
    await page.goto("http://127.0.0.1:4174/order");
    await page
      .getByRole("button", { name: "Оформить заказ", exact: true })
      .click();
    await page
      .locator("dialog")
      .getByRole("button", { name: "Оформить заказ", exact: true })
      .click();
    await page.locator(".order-history-card").waitFor();
    assert.equal(await page.locator(".order-history-card").count(), 1);
    await page.getByRole("button", { name: "Отменить", exact: true }).click();
    await page
      .getByRole("button", { name: "Да, отменить", exact: true })
      .click();
    assert.equal(
      await page.locator(".order-history-card .status-pill").textContent(),
      "Отменён",
    );
    await page.goto("http://127.0.0.1:4174/profile");
    await page.getByRole("button", { name: "Выйти", exact: true }).click();
    await page
      .getByRole("button", { name: "Регистрация", exact: true })
      .click();
    await page
      .locator('dialog input[autocomplete="given-name"]')
      .fill("Second Guest");
    await page.locator('dialog input[type="tel"]').fill("939876543");
    await page
      .locator('dialog button[type="button"]')
      .filter({ hasText: "код" })
      .click();
    await page
      .locator('dialog input[autocomplete="one-time-code"]')
      .fill("1234");
    await page.locator("dialog form button:not([type])").click();
    await page.locator("dialog").waitFor({ state: "detached" });
    await page.goto("http://127.0.0.1:4174/order");
    await page.getByRole("button", { name: "Мои заказы", exact: true }).click();
    assert.equal(await page.locator(".order-history-card").count(), 0);
    assert.deepEqual(errors, []);
    console.log(
      "PASS: four routes, mobile/desktop, phone, registration, cart, checkout, cancellation, account isolation",
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
