import React, { useState } from "react";
import { useStore } from "../app/Store.jsx";
import { Link } from "../app/router.jsx";
import { products } from "../data/catalog.js";
import Product from "../components/Product.jsx";
import RichText from "../components/RichText.jsx";
import Icon from "../components/Icon.jsx";
import { formatPhone } from "../domain/phone.js";
export default function Profile() {
  const {
    account: a,
    t,
    say,
    price,
    index,
    setAuth,
    actions,
    setNotice,
  } = useStore();
  const [filter, setFilter] = useState("all"),
    [editing, setEditing] = useState(false),
    [name, setName] = useState("");
  const [panel, setPanel] = useState("overview");
  return (
    <>
      <section className="page-heading section-shell">
        <div>
          <p className="eyebrow">{t("profile.kicker")}</p>
          <h1>
            {a ? (
              <>
                {say("Привет", "Hello", "Salom")}, <em>{a.name}.</em>
              </>
            ) : (
              <RichText text={t("profile.title")} />
            )}
          </h1>
        </div>
      </section>
      <div className="profile-dashboard section-shell">
        <nav className="profile-side-nav" aria-label={t("nav.profile")}>
          {[
            ["overview", say("Обзор", "Overview", "Umumiy"), "user"],
            ["history", t("profile.orderTitle"), "bag"],
            ["favorites", t("x.favorites"), "heart"],
            ["details", t("x.profileEdit"), "user"],
          ].map(([id, label, icon]) => (
            <button
              key={id}
              aria-pressed={panel === id}
              onClick={() => setPanel(id)}
            >
              <Icon name={icon} />
              {label}
            </button>
          ))}
        </nav>
        <div className="profile-dashboard-content">
          <section
            className={"profile-layout section-shell profile-panel-" + panel}
            hidden={panel === "favorites"}
          >
            <div id="profile-card" hidden={panel === "history"}>
              <article className="account-card">
                {a ? (
                  <>
                    <div className="member-card">
                      <span className="eyebrow">COFFEETERIA CLUB</span>
                      <div className="account-avatar">
                        {a.name.charAt(0).toUpperCase()}
                      </div>
                      <h2>{a.name}</h2>
                      <span>
                        {t("account.member")} {a.year}
                      </span>
                    </div>
                    <div className="account-details">
                      <div>
                        <span>{t("account.phone")}</span>
                        <strong>{formatPhone(a.phone)}</strong>
                      </div>
                      <div>
                        <span>{t("account.orders")}</span>
                        <strong>{a.orders.length}</strong>
                      </div>
                      <div>
                        <span>{t("profile.bookings")}</span>
                        <strong>{a.bookings.length}</strong>
                      </div>
                    </div>
                    <Link className="button button-primary" href="/menu">
                      {t("profile.newOrder")}
                      <Icon name="arrow" />
                    </Link>
                    <button
                      className="signout-link"
                      onClick={() => {
                        actions.logout();
                        setEditing(false);
                      }}
                    >
                      {t("account.logout")}
                    </button>
                    <button
                      className="button button-outline"
                      onClick={() => {
                        setName(a.name);
                        setEditing(!editing);
                      }}
                    >
                      {t("x.profileEdit")}
                    </button>
                    {editing ? (
                      <form
                        className="auth-form"
                        onSubmit={(e) => {
                          e.preventDefault();
                          try {
                            actions.rename(name);
                            setEditing(false);
                          } catch {
                            setNotice(t("storage.error"));
                          }
                        }}
                      >
                        <label>
                          {t("auth.name")}
                          <input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            minLength="2"
                            required
                          />
                        </label>
                        <button className="button button-primary">
                          {t("x.save")}
                        </button>
                      </form>
                    ) : null}
                  </>
                ) : (
                  <>
                    <div className="account-avatar">
                      <Icon name="user" />
                    </div>
                    <p className="eyebrow">COFFEETERIA CLUB</p>
                    <h2>
                      <RichText text={t("profile.guestTitle")} />
                    </h2>
                    <p>{t("account.text")}</p>
                    <button
                      className="button button-primary"
                      onClick={() => setAuth("signin")}
                    >
                      {t("auth.signin")}
                      <Icon name="arrow" />
                    </button>
                    <button
                      className="button button-outline"
                      onClick={() => setAuth("register")}
                    >
                      {t("auth.register")}
                    </button>
                  </>
                )}
              </article>
            </div>
            <div className="profile-orders" hidden={panel === "details"}>
              <div className="section-heading">
                <h2>{t("profile.orderTitle")}</h2>
              </div>
              <div className="status-filters" hidden={!a}>
                {["all", "processing", "received", "cancelled"].map(
                  (status) => (
                    <button
                      key={status}
                      className={filter === status ? "is-active" : ""}
                      aria-pressed={filter === status}
                      onClick={() => setFilter(status)}
                    >
                      {t(status === "all" ? "profile.all" : "status." + status)}
                    </button>
                  ),
                )}
              </div>
              <div id="profile-orders">
                {!a ? (
                  <div className="profile-locked">
                    <Icon name="bag" />
                    <h3>{t("profile.orderTitle")}</h3>
                    <p>{t("profile.locked")}</p>
                    <button
                      className="text-button"
                      onClick={() => setAuth("signin")}
                    >
                      {t("auth.signin")} <Icon name="arrow" />
                    </button>
                  </div>
                ) : (
                  <>
                    {a.orders
                      .filter((o) => filter === "all" || o.status === filter)
                      .slice(0, 3)
                      .map((o) => (
                        <article className="order-history-card" key={o.id}>
                          <div className="order-meta">
                            <small>#{o.id.slice(0, 8)}</small>
                            <span className={"status-pill status-" + o.status}>
                              {t("status." + o.status)}
                            </span>
                          </div>
                          <strong>{price(o.total)}</strong>
                        </article>
                      ))}
                    {!a.orders.some(
                      (o) => filter === "all" || o.status === filter,
                    ) ? (
                      <p className="empty-state">{t("account.empty")}</p>
                    ) : null}
                    <Link className="text-link" href="/order#history">
                      {t("x.history")} <Icon name="arrow" />
                    </Link>
                  </>
                )}
              </div>
              {a ? (
                <section className="profile-bookings" id="profile-bookings">
                  <h2>{t("profile.bookings")}</h2>
                  {a.bookings.length ? (
                    a.bookings.map((b, i) => (
                      <div className="booking-row" key={b.id || i}>
                        <div>
                          <strong>{b.name || a.name}</strong>
                          <p>
                            {b.time?.replace("T", " · ")} · {b.guests}
                          </p>
                          <small>{t("x.localBooking")}</small>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="empty-state">{t("profile.noBookings")}</p>
                  )}
                  <Link className="text-link" href="/#booking">
                    {t("booking.action")} <Icon name="arrow" />
                  </Link>
                </section>
              ) : null}
            </div>
          </section>
          {panel === "favorites" ? (
            <section className="section-shell profile-extras">
              <div className="section-heading">
                <h2>{t("x.favorites")}</h2>
              </div>
              <div className="product-grid">
                {a?.favorites?.length ? (
                  products
                    .filter((p) => a.favorites.includes(p.id))
                    .map((p) => <Product key={p.id} product={p} />)
                ) : (
                  <p className="empty-state">{t("x.emptyFav")}</p>
                )}
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </>
  );
}
