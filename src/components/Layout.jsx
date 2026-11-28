import React, { useEffect, useRef } from "react";
import { Link, useRouter } from "../app/router.jsx";
import { useStore } from "../app/Store.jsx";
import { CafeCart } from "../domain/cart.js";
import { products } from "../data/catalog.js";
import Icon from "./Icon.jsx";
import { creativeCopy } from "../data/creative-copy.js";
const routes = [
  ["/", "home", "home"],
  ["/menu", "menu", "coffee"],
  ["/order", "orders", "bag"],
  ["/profile", "profile", "user"],
];
export default function Layout({ children }) {
  const { path } = useRouter();
  const { t, lang, theme, actions, cart, notice, account, price } = useStore();
  const page = routes.find((r) => r[0] === path)?.[1] || "home";
  useEffect(() => {
    document.body.dataset.page = page;
    document.body.classList.toggle("signed-out", !account);
    document.title = t("nav." + page) + " — Coffeeteria";
  }, [page, lang, account]);
  useEffect(() => {
    document.body.classList.toggle(
      "has-mini-cart",
      page === "menu" && cart.length > 0,
    );
    return () => document.body.classList.remove("has-mini-cart");
  }, [page, cart.length]);
  return (
    <>
      {page === "home" ? <div className="top-note">{t("top.note")}</div> : null}
      <header className="app-header">
        <div className="header-inner section-shell">
          <Link className="brand" href="/">
            <span className="brand-mark">c</span>Coffeeteria
          </Link>
          <nav className="main-nav" aria-label={t("nav.menu")}>
            {routes.map(([href, key]) => (
              <Link
                key={href}
                href={href}
                className={path === href ? "is-active" : ""}
                aria-current={path === href ? "page" : undefined}
              >
                {t("nav." + key)}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <div className="language-switch" aria-label="Language">
              {["ru", "en", "uz"].map((code) => (
                <button
                  key={code}
                  className={code === lang ? "is-active" : ""}
                  aria-pressed={code === lang}
                  onClick={() => actions.setLang(code)}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>
            <button
              className="icon-button"
              aria-label={t("theme")}
              onClick={actions.toggleTheme}
            >
              <Icon name={theme === "dark" ? "sun" : "moon"} />
            </button>
            <Link
              className="cart-link"
              href="/order"
              aria-label={t("cart.short")}
            >
              <Icon name="bag" />
              <span className="cart-label">{t("cart.short")}</span>
              <b>{cart.length}</b>
            </Link>
          </div>
        </div>
      </header>
      <a className="skip-link" href="#main">
        {t("skip")}
      </a>
      <main
        id="main"
        tabIndex="-1"
        className={page === "home" ? undefined : "shop-redesign"}
      >
        {children}
      </main>
      <footer className="app-footer" id="site-footer">
        <div className="section-shell">
          <div className={page === "home" ? "footer-main footer-with-invitation" : "footer-main"}>
            <div>
              <Link className="brand" href="/">
                <span className="brand-mark">c</span>Coffeeteria
              </Link>
              <p>{t("footer.text")}</p>
            </div>
            {page === "home" && (
              <aside className="coffee-invitation" aria-label={creativeCopy[lang].invitation}>
                <span className="invitation-mark" aria-hidden="true"><Icon name="cup" /></span>
                <h3>{creativeCopy[lang].invitation}</h3>
                <ol>{creativeCopy[lang].lines.map((line) => <li key={line}><span>{line}</span><span aria-hidden="true">01</span></li>)}</ol>
                <div className="invitation-total"><span>{creativeCopy[lang].total}</span><strong>{creativeCopy[lang].moment}</strong></div>
                <p>{t("visit.address")}<br />08:00–22:00</p>
                <Link href="/#booking">{creativeCopy[lang].seeYou} <span aria-hidden="true">↗</span></Link>
              </aside>
            )}
            <div>
              <h3>{t("footer.explore")}</h3>
              <div className="footer-links">
                <Link href="/menu">{t("nav.menu")}</Link>
                <Link href="/profile">{t("nav.profile")}</Link>
              </div>
              <p>
                {t("visit.address")}
                <br />
                08:00–22:00
              </p>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Coffeeteria</span>
            <span>{t("footer.rights")}</span>
            <Link href="/#booking">{t("booking.action")}</Link>
          </div>
        </div>
      </footer>
      <nav className="mobile-nav" aria-label={t("nav.menu")}>
        {routes.map(([href, key, icon]) => (
          <Link
            key={href}
            href={href}
            className={path === href ? "is-active" : ""}
            aria-current={path === href ? "page" : undefined}
          >
            <Icon name={icon} />
            <span>{t("nav." + key)}</span>
            {key === "orders" ? <b>{cart.length}</b> : null}
          </Link>
        ))}
      </nav>
      {page === "menu" && cart.length > 0 ? (
        <Link className="mini-cart" href="/order">
          <Icon name="bag" />
          <span>
            {t("x.cart")} · {cart.length}
          </span>
          <strong>{price(CafeCart.total(cart, products))}</strong>
        </Link>
      ) : null}
      <div id="toast-region" aria-live="polite">
        {notice ? <div className="toast">{notice}</div> : null}
      </div>
      <Cursor />
    </>
  );
}
function Cursor() {
  const ref = useRef(null);
  useEffect(() => {
    const media = matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const element = ref.current;
    let frame = 0,
      x = 0,
      y = 0,
      targetX = 0,
      targetY = 0,
      shown = false;
    const hide = () => {
      shown = false;
      element.style.opacity = "0";
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const draw = () => {
      x += (targetX - x) * 0.3;
      y += (targetY - y) * 0.3;
      element.style.transform = `translate3d(${x}px,${y}px,0)`;
      frame =
        Math.abs(x - targetX) + Math.abs(y - targetY) > 0.1
          ? requestAnimationFrame(draw)
          : 0;
    };
    const move = (event) => {
      if (
        !media.matches ||
        event.pointerType !== "mouse" ||
        event.target.closest("input,textarea,select,dialog")
      ) {
        hide();
        return;
      }
      targetX = event.clientX;
      targetY = event.clientY;
      if (!shown) {
        x = targetX;
        y = targetY;
        shown = true;
      }
      element.style.opacity = ".7";
      element.classList.toggle(
        "hovering",
        Boolean(event.target.closest("a,button")),
      );
      if (!frame) draw();
    };
    document.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    media.addEventListener("change", hide);
    return () => {
      hide();
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      media.removeEventListener("change", hide);
    };
  }, []);
  return <span ref={ref} className="react-cursor" aria-hidden="true" />;
}
