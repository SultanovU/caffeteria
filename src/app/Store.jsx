import React, { createContext, useContext, useEffect, useState } from "react";
import { copy, products } from "../data/catalog.js";
import { CafeCart } from "../domain/cart.js";
import { CafeAccounts } from "../domain/local-account.js";

const Context = createContext(null);
const KEY = "coffeeteria-react-v1";
const memory = new Map();
const fallback = {
  getItem: (key) => memory.get(key) ?? null,
  setItem: (key, value) => memory.set(key, value),
};
let storage;
try {
  storage = window.localStorage;
  storage.getItem(KEY);
} catch {
  storage = fallback;
}
const accounts = CafeAccounts.create(storage);
function initial() {
  try {
    const saved = JSON.parse(storage.getItem(KEY));
    return {
      lang: ["ru", "en", "uz"].includes(saved?.lang) ? saved.lang : "ru",
      theme: saved?.theme === "dark" ? "dark" : "light",
      cart:
        saved?.owner === accounts.current()?.phone && Array.isArray(saved?.cart)
          ? saved.cart
              .map((line) => CafeCart.normalize(line, products))
              .filter(Boolean)
              .slice(0, 100)
          : [],
    };
  } catch {
    return { lang: "ru", theme: "light", cart: [] };
  }
}

export function Store({ children }) {
  const [prefs, setPrefs] = useState(initial);
  const [account, setAccount] = useState(() => accounts.current());
  const [notice, setNotice] = useState("");
  const [auth, setAuth] = useState(null);
  const [selected, setSelected] = useState(null);
  const [photo, setPhoto] = useState(null);
  const index = ["ru", "en", "uz"].indexOf(prefs.lang);
  const t = (key) => copy[key]?.[index] || key;
  const say = (ru, en, uz) => [ru, en, uz][index];
  const price = (value) =>
    `${Number(value).toLocaleString(prefs.lang === "en" ? "en-US" : "ru-RU")} ${t("currency")}`;
  useEffect(() => {
    document.documentElement.lang = prefs.lang;
    document.documentElement.dataset.theme = prefs.theme;
    try {
      storage.setItem(KEY, JSON.stringify({ ...prefs, owner: account?.phone }));
    } catch {
      setNotice(
        say(
          "Не удалось сохранить данные в браузере.",
          "Browser storage is unavailable.",
          "Brauzer xotirasi mavjud emas.",
        ),
      );
    }
  }, [prefs, account?.phone]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 4500);
    return () => clearTimeout(timer);
  }, [notice]);
  useEffect(() => {
    const sync = (event) => {
      if (event.key !== "coffeeteria-accounts-v1") return;
      const current = accounts.current();
      setAccount(current);
      setPrefs((previous) => ({ ...previous, cart: [] }));
      setAuth(null);
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const guard = () => {
    const current = accounts.current();
    if (!account || current?.phone !== account.phone) {
      setAccount(current);
      setAuth("signin");
      throw Error("session");
    }
    return current;
  };
  const saveAccount = (orders, bookings) => {
    const current = guard();
    if (!accounts.update(orders, bookings, current.phone))
      throw Error("session");
    setAccount(accounts.current());
  };
  const actions = {
    setLang: (lang) => setPrefs((previous) => ({ ...previous, lang })),
    toggleTheme: () =>
      setPrefs((previous) => ({
        ...previous,
        theme: previous.theme === "dark" ? "light" : "dark",
      })),
    add(line, quantity = 1) {
      const normalized = CafeCart.normalize(line, products);
      if (!normalized) return;
      setPrefs((previous) => ({
        ...previous,
        cart: [
          ...previous.cart,
          ...Array.from({ length: Math.min(20, quantity) }, () => normalized),
        ].slice(0, 100),
      }));
      setNotice(t("added"));
    },
    quantity(key, delta) {
      setPrefs((previous) => {
        const cart = [...previous.cart],
          position = cart.findIndex((line) => CafeCart.key(line) === key);
        if (position < 0) return previous;
        if (
          delta > 0 &&
          cart.filter((line) => CafeCart.key(line) === key).length < 20
        )
          cart.push(cart[position]);
        else if (delta < 0) cart.splice(position, 1);
        return { ...previous, cart };
      });
    },
    remove: (key) =>
      setPrefs((previous) => ({
        ...previous,
        cart: previous.cart.filter((line) => CafeCart.key(line) !== key),
      })),
    requestCode: (mode, phone) => accounts.request(mode, phone),
    verify(mode, phone, code, name) {
      const current = accounts.verify(mode, phone, code, name);
      setAccount(current);
      setPrefs((previous) => ({
        ...previous,
        cart: account && account.phone !== current.phone ? [] : previous.cart,
      }));
      setAuth(null);
    },
    logout() {
      accounts.logout();
      setAccount(null);
      setPrefs((previous) => ({ ...previous, cart: [] }));
    },
    favorite(id) {
      if (!account) {
        setAuth("signin");
        return;
      }
      const current = guard(),
        favorites = current.favorites || [];
      if (
        !accounts.details(
          {
            favorites: favorites.includes(id)
              ? favorites.filter((item) => item !== id)
              : [...favorites, id],
          },
          current.phone,
        )
      )
        throw Error("session");
      setAccount(accounts.current());
    },
    checkout(draft = {}) {
      const current = guard();
      if (!prefs.cart.length) return;
      const order = {
        id: crypto.randomUUID(),
        created: new Date().toISOString(),
        status: "processing",
        lines: CafeCart.groups(prefs.cart, products),
        total: CafeCart.total(prefs.cart, products) + 4000,
        ...draft,
      };
      saveAccount([order, ...current.orders], current.bookings);
      setPrefs((previous) => ({ ...previous, cart: [] }));
      setNotice(
        say(
          "Заказ сохранён на этом устройстве.",
          "Order saved on this device.",
          "Buyurtma shu qurilmada saqlandi.",
        ),
      );
    },
    cancel(id) {
      const current = guard();
      saveAccount(
        current.orders.map((order) =>
          order.id === id && order.status === "processing"
            ? { ...order, status: "cancelled" }
            : order,
        ),
        current.bookings,
      );
    },
    book(data) {
      const current = guard();
      if (!CafeCart.validSlot(data.time)) throw Error("time");
      saveAccount(current.orders, [
        ...current.bookings,
        { ...data, id: crypto.randomUUID() },
      ]);
    },
    rename(name) {
      const current = guard();
      if (name.trim().length < 2) throw Error("name");
      if (!accounts.details({ name }, current.phone)) throw Error("session");
      setAccount(accounts.current());
    },
  };
  return (
    <Context.Provider
      value={{
        ...prefs,
        account,
        index,
        t,
        say,
        price,
        actions,
        notice,
        setNotice,
        auth,
        setAuth,
        selected,
        setSelected,
        photo,
        setPhoto,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useStore() {
  const value = useContext(Context);
  if (!value) throw Error("Store is missing");
  return value;
}
