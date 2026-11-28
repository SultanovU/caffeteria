import test from "node:test";
import assert from "node:assert/strict";
import {
  formatPhone,
  canonicalPhone,
  validPhone,
} from "../src/domain/phone.js";
import { CafeCart } from "../src/domain/cart.js";
import { CafeAccounts } from "../src/domain/local-account.js";

test("phone: local input, paste, empty state and canonical value", () => {
  assert.equal(formatPhone(""), "");
  assert.equal(formatPhone("9"), "+998 9");
  assert.equal(formatPhone("931234567"), "+998 93 123 45 67");
  assert.equal(formatPhone("+998 93 123 45 67"), "+998 93 123 45 67");
  assert.equal(canonicalPhone("93 123 45 67"), "+998931234567");
  assert.equal(validPhone("93"), false);
  assert.equal(validPhone("931234567"), true);
});

test("cart rejects unknown products and normalizes invalid options", () => {
  const catalog = [{ id: "latte", cat: "coffee", price: 30000 }];
  assert.equal(CafeCart.normalize({ id: "unknown" }, catalog), null);
  assert.deepEqual(
    CafeCart.normalize({ id: "latte", milk: "invalid" }, catalog),
    { id: "latte", size: "regular", milk: "standard", extra: "none" },
  );
  assert.equal(
    CafeCart.unit(
      { id: "latte", size: "large", milk: "oat", extra: "shot" },
      catalog,
    ),
    46000,
  );
});

test("local accounts: a new account cannot inherit another account's orders", () => {
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
  const accounts = CafeAccounts.create(storage);
  accounts.request("register", "+998931111111");
  accounts.verify("register", "+998931111111", "1234", "First Guest");
  accounts.update([{ id: "first-order" }], [], "+998931111111");
  accounts.logout();
  accounts.request("register", "+998932222222");
  const second = accounts.verify(
    "register",
    "+998932222222",
    "1234",
    "Second Guest",
  );
  assert.deepEqual(second.orders, []);
  assert.equal(accounts.update([], [], "+998931111111"), false);
});
