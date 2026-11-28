import React, { useState } from "react";
import { products } from "../data/catalog.js";
import { useStore } from "../app/Store.jsx";
import { CafeCart } from "../domain/cart.js";
import Icon from "./Icon.jsx";
import Modal from "./Modal.jsx";
export function ProductImage({ product }) {
  const { index } = useStore();
  const i = products.findIndex((p) => p.id === product.id);
  return (
    <span
      className="catalog-image"
      style={{
        "--photo-x": ((i % 4) * 100) / 3 + "%",
        "--photo-y": Math.floor(i / 4) * 50 + "%",
      }}
      role="img"
      aria-label={product.names[index]}
    />
  );
}
export default function Product({ product: p, immersive = false }) {
  const {
    index,
    t,
    price,
    account,
    actions,
    setSelected,
    setPhoto,
    setNotice,
  } = useStore();
  const title = (
    <button className="product-title-button" onClick={() => setSelected(p)}>
      {p.names[index]}
    </button>
  );
  const add = (
    <button
      className="add-button"
      disabled={p.available === false}
      aria-label={t("add") + " " + p.names[index]}
      onClick={() => setSelected(p)}
    >
      <Icon name="plus" />
      {immersive ? <span className="add-label">
        {t(p.available === false ? "x.unavailable" : "add")}
      </span> : null}
    </button>
  );
  // The landing-page variant is isolated from the catalogue cards.
  if (immersive) return (
    <article className="floating-drink" data-product={p.id}>
      <div className="floating-drink-panel" aria-hidden="true" />
      <button className="floating-drink-photo" onClick={() => setPhoto(p)} aria-label={t("x.zoom") + ": " + p.names[index]}>
        <span className="floating-drink-cutout" style={{"--drink-position": ({cappuccino:"0%",icedlatte:"50%",matcha:"100%"})[p.id]}} role="img" aria-label={p.names[index]} />
        <span className="floating-zoom"><Icon name="zoom" /></span>
      </button>
      <button className="floating-favorite" aria-label={t("x.favorites") + ": " + p.names[index]} aria-pressed={account?.favorites?.includes(p.id) || false} onClick={() => { try { actions.favorite(p.id); } catch { setNotice(t("storage.error")); } }}><Icon name="heart" /></button>
      <div className="floating-drink-copy">
        <h3>{title}</h3>
        <p>{p.descs[index]}</p>
        <span className="floating-drink-size">{p.size}</span>
        <div className="floating-drink-bottom"><strong>{price(p.price)}</strong><button className="floating-add" disabled={p.available === false} aria-label={t("add") + " " + p.names[index]} onClick={() => setSelected(p)}><Icon name="plus" /></button></div>
      </div>
    </article>
  );
  return (
    <article
      data-product={p.id}
      className={
        "product-card " + (immersive ? "immersive-card" : "classic-card")
      }
    >
      <div className="product-media">
        <button
          className="product-photo photo-trigger"
          aria-label={t("x.zoom") + ": " + p.names[index]}
          onClick={() => setPhoto(p)}
        >
          <ProductImage product={p} />
          {p.tag ? (
            <span className="product-tag">{t("tag." + p.tag)}</span>
          ) : null}
          <span className="zoom-badge">
            <Icon name="zoom" />
          </span>
        </button>
        <button
          className="favorite-button"
          aria-label={t("x.favorites")}
          aria-pressed={account?.favorites?.includes(p.id) || false}
          onClick={() => {
            try {
              actions.favorite(p.id);
            } catch {
              setNotice(t("storage.error"));
            }
          }}
        >
          <Icon name="heart" />
        </button>
      </div>
      {immersive ? (
        <div className="card-head">
          <h3>{title}</h3>
          <strong className="card-price">{price(p.price)}</strong>
        </div>
      ) : null}
      {immersive ? (
        <div className="card-foot">
          <p>{p.descs[index]}</p>
          <div className="card-glass">
            <span>{p.size}</span>
            {add}
          </div>
        </div>
      ) : (
        <div className="classic-content">
          <h3>{title}</h3>
          <p>{p.descs[index]}</p>
          <span className="classic-size">{p.size}</span>
          <div className="classic-bottom">
            <strong>{price(p.price)}</strong>
            {add}
          </div>
        </div>
      )}
    </article>
  );
}
export function ProductDialog({ product, close }) {
  const { index, t, say, price, actions } = useStore();
  const [line, setLine] = useState({
    id: product.id,
    size: "regular",
    milk: "standard",
    extra: "none",
  });
  const [qty, setQty] = useState(1);
  const custom =
    product.cat !== "food" && !["tea", "tonic"].includes(product.id);
  return (
    <Modal title={product.names[index]} onClose={close}>
      <div className="detail-photo">
        <ProductImage product={product} />
      </div>
      <p>{product.descs[index]}</p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          actions.add(line, qty);
          close();
        }}
      >
        {custom ? (
          <div className="form-grid">
            <label>
              {say("Размер", "Size", "Hajm")}
              <select
                value={line.size}
                onChange={(event) =>
                  setLine({ ...line, size: event.target.value })
                }
              >
                <option value="regular">{product.size}</option>
                <option value="large">
                  {parseInt(product.size) + 100} ml (+6 000)
                </option>
              </select>
            </label>
            <label>
              {say("Молоко", "Milk", "Sut")}
              <select
                value={line.milk}
                onChange={(event) =>
                  setLine({ ...line, milk: event.target.value })
                }
              >
                {["standard", "oat", "lactosefree"].map((value) => (
                  <option key={value} value={value}>
                    {value === "standard"
                      ? say("Обычное", "Regular", "Oddiy")
                      : t("x." + value)}
                    {value !== "standard" ? " (+5 000)" : ""}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {say("Добавки", "Extras", "Qo‘shimchalar")}
              <select
                value={line.extra}
                onChange={(event) =>
                  setLine({ ...line, extra: event.target.value })
                }
              >
                <option value="none">
                  {say("Без добавок", "None", "Yo‘q")}
                </option>
                <option value="vanilla">
                  {say("Ваниль", "Vanilla", "Vanil")} (+3 000)
                </option>
                <option value="shot">Espresso (+5 000)</option>
              </select>
            </label>
          </div>
        ) : null}
        <label>
          {say("Количество", "Quantity", "Miqdor")}
          <input
            type="number"
            min="1"
            max="20"
            required
            value={qty}
            onChange={(event) => setQty(Number(event.target.value))}
          />
        </label>
        <button
          className="button button-primary full"
          disabled={product.available === false}
        >
          {t("add")} · {price(CafeCart.unit(line, products) * qty)}
        </button>
      </form>
    </Modal>
  );
}
