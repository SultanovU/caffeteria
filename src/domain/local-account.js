/* Device-local account flow for the agreed preview. Not a production identity provider. */
"use strict";
function normalizePhone(value) {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.length === 9) digits = "998" + digits;
  if (!/^[1-9]\d{9,14}$/.test(digits)) throw new Error("phone");
  return "+" + digits;
}
function create(storage, key = "coffeeteria-accounts-v1") {
  let data = { profiles: {}, session: null };
  function refresh() {
    try {
      const old = JSON.parse(storage.getItem(key));
      data =
        old && old.profiles && typeof old.profiles === "object"
          ? old
          : { profiles: {}, session: null };
    } catch {
      data = { profiles: {}, session: null };
    }
  }
  refresh();
  let challenge = null;
  const clone = (value) => JSON.parse(JSON.stringify(value));
  function persist() {
    storage.setItem(key, JSON.stringify(data));
  }
  function current() {
    refresh();
    return data.session && data.profiles[data.session]
      ? clone(data.profiles[data.session])
      : null;
  }
  function migrate(account, orders, bookings) {
    refresh();
    if (storage.getItem(key) !== null || !account) return;
    let phone;
    try {
      phone = normalizePhone(account.phone);
    } catch {
      return;
    }
    data.profiles[phone] = {
      name: account.name,
      phone,
      year: account.year,
      orders: orders || [],
      bookings: bookings || [],
    };
    data.session = phone;
    persist();
  }
  function request(mode, phone) {
    refresh();
    phone = normalizePhone(phone);
    if (mode === "signin" && !data.profiles[phone]) throw new Error("notFound");
    if (mode === "register" && data.profiles[phone]) throw new Error("exists");
    challenge = { phone, mode, expires: Date.now() + 300000 };
    return { phone, code: "1234" };
  }
  function verify(mode, phone, code, name) {
    refresh();
    phone = normalizePhone(phone);
    if (!challenge || challenge.phone !== phone || challenge.mode !== mode)
      throw new Error("requestFirst");
    if (Date.now() > challenge.expires) {
      challenge = null;
      throw new Error("expired");
    }
    if (String(code) !== "1234") throw new Error("code");
    if (mode === "register") {
      if (data.profiles[phone]) throw new Error("exists");
      name = String(name || "").trim();
      if (name.length < 2) throw new Error("name");
      data.profiles[phone] = {
        name: name.slice(0, 60),
        phone,
        year: new Date().getFullYear(),
        orders: [],
        bookings: [],
      };
    }
    if (!data.profiles[phone]) throw new Error("notFound");
    data.session = phone;
    persist();
    challenge = null;
    return current();
  }
  function update(orders, bookings, expectedPhone = data.session) {
    refresh();
    if (
      !data.session ||
      data.session !== expectedPhone ||
      !data.profiles[data.session]
    )
      return false;
    data.profiles[data.session].orders = clone(orders);
    data.profiles[data.session].bookings = clone(bookings);
    persist();
    return true;
  }
  function logout() {
    refresh();
    data.session = null;
    challenge = null;
    persist();
  }
  function details(patch, expectedPhone) {
    refresh();
    if (!data.session || data.session !== expectedPhone) return false;
    const p = data.profiles[data.session];
    if (typeof patch.name === "string" && patch.name.trim().length >= 2)
      p.name = patch.name.trim().slice(0, 60);
    if (Array.isArray(patch.favorites))
      p.favorites = [
        ...new Set(patch.favorites.filter((x) => typeof x === "string")),
      ];
    if (typeof patch.preferences === "object")
      p.preferences = clone(patch.preferences);
    persist();
    return true;
  }
  return { current, migrate, request, verify, update, logout, details };
}
const CafeAccounts = { create, normalizePhone };

export { normalizePhone, create, CafeAccounts };
