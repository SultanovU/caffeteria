import Icon from "../components/Icon.jsx";
import React, { useState } from "react";
import { useStore } from "../app/Store.jsx";
import { Link } from "../app/router.jsx";
import { products } from "../data/catalog.js";
import { CafeCart } from "../domain/cart.js";
import { ProductImage } from "../components/Product.jsx";
import Modal from "../components/Modal.jsx";
import RichText from "../components/RichText.jsx";
export default function Orders() {
  const {
    cart,
    account,
    index,
    t,
    price,
    actions,
    setAuth,
    setPhoto,
    setNotice,
  } = useStore();
  const [tab, setTab] = useState(
      location.hash === "#history" ? "history" : "cart",
    ),
    [filter, setFilter] = useState("all"),
    [cancel, setCancel] = useState(null),
    [confirm, setConfirm] = useState(false);
  const [draft, setDraft] = useState({
    fulfillment: "takeaway",
    pickup: "",
    comment: "",
  });
  const rows = CafeCart.groups(cart, products),
    total = CafeCart.total(cart, products),
    history = (account?.orders || []).filter(
      (o) => filter === "all" || o.status === filter,
    );
  const change = (e) => setDraft({ ...draft, [e.target.name]: e.target.value });
  return (
    <>
      <section className="page-heading section-shell">
        <div>
          <p className="eyebrow">{t("orders.kicker")}</p>
          <h1>
            <RichText text={t("orders.title")} />
          </h1>
        </div>
        <p>{t("orders.text")}</p>
      </section>
      <div id="orders-tabs" className="section-shell section-tabs">
        {["cart", "history"].map((value) => (
          <button
            key={value}
            aria-pressed={tab === value}
            onClick={() => setTab(value)}
          >
            {t("x." + value)}
          </button>
        ))}
      </div>
      <section className="orders-layout section-shell" hidden={tab !== "cart"}>
        <div className="cart-panel" id="cart-panel">
          {rows.length ? (
            rows.map((row) => {
              const p = products.find((p) => p.id === row.line.id);
              return (
                <article className="cart-item" key={row.key}>
                  <button
                    className="product-photo photo-trigger"
                    onClick={() => setPhoto(p)}
                    aria-label={t("x.zoom") + p.names[index]}
                  >
                    <ProductImage product={p} />
                  </button>
                  <div>
                    <h3>{p.names[index]}</h3>
                    <p>
                      {row.line.size === "large"
                        ? parseInt(p.size) + 100 + " ml"
                        : p.size}
                      {row.line.milk !== "standard"
                        ? " · " + t("x." + row.line.milk)
                        : ""}
                    </p>
                    <div className="row-actions">
                      <button
                        className="text-button"
                        onClick={() => actions.remove(row.key)}
                      >
                        {t("x.remove")}
                      </button>
                    </div>
                  </div>
                  <div className="quantity-control">
                    <button
                      onClick={() => actions.quantity(row.key, -1)}
                      aria-label={t("quantity.less")}
                    >
                      <Icon name="minus" />
                    </button>
                    <b>{row.qty}</b>
                    <button
                      onClick={() => actions.quantity(row.key, 1)}
                      aria-label={t("quantity.more")}
                    >
                      <Icon name="plus" />
                    </button>
                  </div>
                  <strong>{price(row.price * row.qty)}</strong>
                </article>
              );
            })
          ) : (
            <div className="empty-state">
              <p>{t("cart.empty")}</p>
              <Link className="button button-primary" href="/menu">
                {t("cart.open")}
              </Link>
            </div>
          )}
        </div>
        <aside className="order-summary" id="order-summary">
          <div className="receipt-masthead">
            <strong>Coffeeteria</strong>
            <span>{t("orders.kicker")}</span>
          </div>
          <h2>{t("total")}</h2>
          <div className="summary-row">
            <span>{t("subtotal")}</span>
            <strong>{price(total)}</strong>
          </div>
          <div className="summary-row">
            <span>{t("service")}</span>
            <strong>{price(rows.length ? 4000 : 0)}</strong>
          </div>
          <div className="summary-row summary-total">
            <span>{t("total")}</span>
            <strong>{price(total + (rows.length ? 4000 : 0))}</strong>
          </div>
          <div className="checkout-fields">
            <label>
              {t("x.fulfillment")}
              <select
                name="fulfillment"
                value={draft.fulfillment}
                onChange={change}
              >
                <option value="takeaway">{t("x.takeaway")}</option>
                <option value="dinein">{t("x.dinein")}</option>
              </select>
            </label>
            <label>
              {t("x.pickup")}
              <input
                type="datetime-local"
                name="pickup"
                value={draft.pickup}
                onChange={change}
              />
              <small>
                {t("x.timezone")} · {t("x.asap")}
              </small>
            </label>
            <label>
              {t("x.comment")}
              <textarea
                name="comment"
                maxLength="300"
                value={draft.comment}
                onChange={change}
              />
            </label>
          </div>
          <button
            className="button button-primary"
            disabled={!rows.length}
            onClick={() => {
              if (!account) {
                setAuth("signin");
                return;
              }
              if (draft.pickup && !CafeCart.validSlot(draft.pickup)) {
                setNotice(t("x.hoursError"));
                return;
              }
              setConfirm(true);
            }}
          >
            {t("checkout")}
          </button>
          <p className="small-note">{t("order.note")}</p>
        </aside>
      </section>
      <section
        className="order-history section-shell"
        hidden={tab !== "history"}
      >
        <div className="section-heading">
          <div>
            <p className="eyebrow">{t("orders.historyKicker")}</p>
            <h2>{t("orders.historyTitle")}</h2>
          </div>
          <Link className="text-link" href="/profile">
            {t("orders.profileLink")} <Icon name="arrow" />
          </Link>
        </div>
        <div className="status-filters">
          {["all", "processing", "received", "cancelled"].map((s) => (
            <button
              key={s}
              className={filter === s ? "is-active" : ""}
              aria-pressed={filter === s}
              onClick={() => setFilter(s)}
            >
              {t(s === "all" ? "profile.all" : "status." + s)}
            </button>
          ))}
        </div>
        <div className="order-history-grid">
          {history.length ? (
            history.map((o) => (
              <article className="order-history-card" key={o.id}>
                <div className="order-meta">
                  <small>#{o.id.slice(0, 8)}</small>
                  <span className={"status-pill status-" + o.status}>
                    {t("status." + o.status)}
                  </span>
                </div>
                {(o.lines || []).map((row, i) => (
                  <p key={i}>
                    {products.find((p) => p.id === row.line?.id)?.names[index]}{" "}
                    × {row.qty}
                  </p>
                ))}
                <strong>{price(o.total)}</strong>
                <div className="history-actions">
                  <button
                    className="text-button"
                    onClick={() => {
                      (o.lines || []).forEach((r) =>
                        actions.add(r.line, r.qty),
                      );
                      setTab("cart");
                    }}
                  >
                    {t("x.repeat")}
                  </button>
                  {o.status === "processing" ? (
                    <button
                      className="text-button"
                      onClick={() => setCancel(o.id)}
                    >
                      {t("orders.cancel")}
                    </button>
                  ) : null}
                </div>
              </article>
            ))
          ) : (
            <div className="empty-state">
              {t(account ? "account.empty" : "profile.locked")}
              {!account ? (
                <button
                  className="text-button"
                  onClick={() => setAuth("signin")}
                >
                  {t("auth.signin")}
                </button>
              ) : null}
            </div>
          )}
        </div>
      </section>
      {confirm ? (
        <Modal title={t("x.confirm")} onClose={() => setConfirm(false)}>
          {rows.map((r) => (
            <div className="summary-row" key={r.key}>
              <span>
                {products.find((p) => p.id === r.line.id).names[index]} ×{" "}
                {r.qty}
              </span>
              <strong>{price(r.price * r.qty)}</strong>
            </div>
          ))}
          <div className="summary-row summary-total">
            <span>{t("total")}</span>
            <strong>{price(total + 4000)}</strong>
          </div>
          <p className="small-note">{t("order.note")}</p>
          <button
            className="button button-primary"
            onClick={() => {
              try {
                actions.checkout(draft);
                setConfirm(false);
                setTab("history");
              } catch {
                setNotice(t("storage.error"));
              }
            }}
          >
            {t("checkout")}
          </button>
        </Modal>
      ) : null}
      {cancel ? (
        <Modal title={t("x.cancelConfirm")} onClose={() => setCancel(null)}>
          <div className="history-actions">
            <button
              className="button button-outline"
              onClick={() => setCancel(null)}
            >
              {t("x.no")}
            </button>
            <button
              className="button button-primary"
              onClick={() => {
                try {
                  actions.cancel(cancel);
                  setCancel(null);
                } catch {
                  setNotice(t("storage.error"));
                }
              }}
            >
              {t("x.yes")}
            </button>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
