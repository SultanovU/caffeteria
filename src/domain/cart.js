"use strict";
function normalize(value, catalog) {
  const x = typeof value === "string" ? { id: value } : value;
  const p = catalog.find((p) => p.id === x?.id);
  if (!p) return null;
  const custom = p.cat !== "food" && p.id !== "tea" && p.id !== "tonic";
  return {
    id: p.id,
    size: custom && x.size === "large" ? "large" : "regular",
    milk:
      custom && ["oat", "lactosefree"].includes(x.milk) ? x.milk : "standard",
    extra: custom && ["vanilla", "shot"].includes(x.extra) ? x.extra : "none",
  };
}
function unit(line, catalog) {
  const x = normalize(line, catalog);
  if (!x) return 0;
  return (
    catalog.find((p) => p.id === x.id).price +
    (x.size === "large" ? 6000 : 0) +
    (x.milk !== "standard" ? 5000 : 0) +
    (x.extra === "vanilla" ? 3000 : x.extra === "shot" ? 5000 : 0)
  );
}
function key(line) {
  return JSON.stringify(line);
}
function groups(cart, catalog) {
  const map = new Map();
  for (const raw of cart) {
    const line = normalize(raw, catalog);
    if (!line) continue;
    const k = key(line);
    if (!map.has(k))
      map.set(k, { line, key: k, qty: 0, price: unit(line, catalog) });
    map.get(k).qty++;
  }
  return [...map.values()];
}
// Input is the cafe's wall-clock time, not the visitor's device timezone.
function validSlot(value, now = Date.now()) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value || "")) return false;
  const hour = Number(value.slice(11, 13));
  const instant = Date.parse(value + ":00+05:00");
  return Number.isFinite(instant) && instant > now && hour >= 8 && hour < 22;
}
const CafeCart = {
  normalize,
  unit,
  key,
  groups,
  validSlot,
  total: (cart, catalog) =>
    cart.reduce((sum, line) => sum + unit(line, catalog), 0),
};

export { normalize, unit, key, groups, validSlot, CafeCart };
