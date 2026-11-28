import React, { useRef, useState } from "react";
import { useStore } from "../app/Store.jsx";
import { products, reviewTexts } from "../data/catalog.js";
import Product from "../components/Product.jsx";
import Icon from "../components/Icon.jsx";
import RichText from "../components/RichText.jsx";
import CoffeeScene from "../components/CoffeeScene.jsx";
import "../landing-sections.css";
import { creativeCopy } from "../data/creative-copy.js";
export default function Home() {
  const {
    t,
    setSelected,
    setPhoto,
    account,
    setAuth,
    actions,
    setNotice,
    say,
    index,
  } = useStore();
  function book(event) {
    event.preventDefault();
    if (!account) {
      setAuth("signin");
      return;
    }
    try {
      actions.book(Object.fromEntries(new FormData(event.currentTarget)));
      setNotice(t("booking.saved"));
      event.currentTarget.reset();
    } catch {
      setNotice(t("x.hoursError"));
    }
  }
  return (
    <>
      <section className="hero-next section-shell reveal">
        <div className="hero-copy">
          <p className="eyebrow">{t("home.kicker")}</p>
          <h1>
            <RichText text={t("home.title")} />
          </h1>
          <p className="hero-text">{t("home.text")}</p>
          <div className="hero-ctas">
            <a className="button button-primary" href="/menu">
              <span>{t("home.menu")}</span>
              <Icon name="arrow" />
            </a>
            <a className="button button-outline" href="#booking">
              <span>{t("booking.action")}</span>
            </a>
          </div>
        </div>
        <div className="hero-visual">
          <img
            className="hero-photo"
            src="/coffee-hero.png"
            alt="Капучино на солнечном столике в кофейне"
            fetchPriority="high"
            width="1586"
            height="992"
          />
          <div className="hero-feature">
            <button
              className="hero-product-zoom"
              aria-label={t("x.zoom")}
              onClick={() =>
                setPhoto(products.find((p) => p.id === "cappuccino"))
              }
            >
              <img src="/coffee-cup-3d.png" alt="" width="84" height="76" />
            </button>
            <div>
              <p>{t("home.signature")}</p>
              <strong>{products.find(p => p.id === "cappuccino").names[index]}</strong>
              <p>
                {"30 000 "}
                <span>{t("currency")}</span>
              </p>
            </div>
            <button
              aria-label={t("add") + " " + products.find(p => p.id === "cappuccino").names[index]}
              onClick={() =>
                setSelected(products.find((p) => p.id === "cappuccino"))
              }
            >
              <Icon name="plus" />
            </button>
          </div>
        </div>
      </section>
      <div className="ritual-strip section-shell">
        <div className="ritual-item">
          <span>
            <Icon name="bean" />
          </span>
          <div>
            <strong>{t("ritual.one")}</strong>
            <span>{t("ritual.oneSub")}</span>
          </div>
        </div>
        <div className="ritual-item">
          <span>
            <Icon name="cup" />
          </span>
          <div>
            <strong>{t("ritual.two")}</strong>
            <span>{t("ritual.twoSub")}</span>
          </div>
        </div>
        <div className="ritual-item">
          <span>
            <Icon name="sun" />
          </span>
          <div>
            <strong>{t("ritual.three")}</strong>
            <span>{t("ritual.threeSub")}</span>
          </div>
        </div>
      </div>
      <section className="popular-section section-shell">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{t("popular.kicker")}</p>
            <h2>
              <RichText text={t("popular.title")} />
            </h2>
          </div>
          <a className="text-link" href="/menu">
            <span>{t("popular.all")}</span>
            <Icon name="arrow" />
          </a>
        </div>
        <div className="product-showcase" id="popular-products">
          {["cappuccino", "icedlatte", "matcha"].map((id) => (
            <Product
              key={id}
              product={products.find((p) => p.id === id)}
              immersive
            />
          ))}
        </div>
      </section>
      <CoffeeScene />
      <section className="story section-shell story-editorial">
        <div className="story-visual">
          <img
            src="/coffee-interior.png"
            alt="Тёплый интерьер с деревянной мебелью и солнечными окнами"
            loading="lazy"
            width="1122"
            height="1402"
          />
        </div>
        <div className="story-copy">
          <p className="eyebrow">{t("story.kicker")}</p>
          <h2>
            <RichText text={t("story.title")} />
          </h2>
          <p>{t("story.text")}</p>
          <a className="text-link" href="#booking">
            <span>{t("story.link")}</span>
            <Icon name="arrow" />
          </a>
          <div className="story-tags">
            <span>{"Wi-Fi"}</span>
            <span>{t("story.pets")}</span>
            <span>{t("story.terrace")}</span>
          </div>
        </div>
      </section>
      <Gallery />
      <Reviews />
      <section className="booking section-shell booking-photo" id="booking">
        <div className="booking-copy">
          <img className="booking-backdrop" src="/gallery-terrace.png" alt="" loading="lazy" />
          <p className="eyebrow">{t("booking.kicker")}</p>
          <h2>
            <RichText text={t("booking.title")} />
          </h2>
          <div className="visit-details">
            <div>
              <span>
                <Icon name="pin" />
              </span>
              <div>
                <strong>{t("visit.address")}</strong>
                <span>{t("visit.area")}</span>
              </div>
            </div>
            <div>
              <span>
                <Icon name="clock" />
              </span>
              <div>
                <strong>{"08:00–22:00"}</strong>
                <span>{t("visit.hours")}</span>
              </div>
            </div>
          </div>
        </div>
        <form className="booking-form" onSubmit={book}>
          <h3>{t("booking.form")}</h3>
          <p className="booking-intro">{t("booking.text")}</p>
          <label className="span-full">
            <span>{t("booking.name")}</span>
            <input
              name="name"
              required
              autoComplete="given-name"
              placeholder="Амина"
            />
          </label>
          <label>
            <span>{t("booking.guests")}</span>
            <select name="guests">
              <option>{"1–2"}</option>
              <option>{"3–4"}</option>
              <option>{"5–6"}</option>
              <option>{"7+"}</option>
            </select>
          </label>
          <label>
            <span>{t("booking.date")}</span>
            <input name="time" type="datetime-local" required />
          </label>
          <button className="button button-primary" type="submit">
            <span>{t("booking.action")}</span>
            <Icon name="arrow" />
          </button>
          <p className="form-hint" aria-live="polite"></p>
        </form>
      </section>
    </>
  );
}
function Gallery() {
  const { t, lang } = useStore();
  return (
    <section
      className="comfort-gallery section-shell atmosphere-editorial"
      aria-labelledby="comfort-title"
    >
      <div className="section-heading">
        <h2 id="comfort-title">{t("gallery.title")}</h2>
        <p>{t("gallery.subtitle")}</p>
        <p className="gallery-margin-note">{creativeCopy[lang].window}<span aria-hidden="true"> ↗</span></p>
      </div>
      <div className="comfort-grid">
        {[
          ["atmosphere-v7.png", 0],
          ["gallery-bakery.png", 50],
          ["gallery-terrace.png", 50],
          ["atmosphere-v7.png", 100],
        ].map(([src, pos], i) => (
          <figure key={i}>
            <span className="gallery-folio" aria-hidden="true">0{i + 1}</span>
            <div
              className={
                "comfort-photo" +
                (src === "atmosphere-v7.png" ? " gallery-panel" : "")
              }
              style={{ "--photo-position": pos + "%" }}
            >
              {src === "atmosphere-v7.png" ? (
                <svg
                  viewBox={`${(pos / 50) * 724} 0 724 724`}
                  preserveAspectRatio="xMidYMid slice"
                  aria-hidden="true"
                >
                  <image href={"/" + src} width="2172" height="724" />
                </svg>
              ) : (
                <img src={"/" + src} alt="" loading="lazy" />
              )}
            </div>
          </figure>
        ))}
      </div>
    </section>
  );
}
function Reviews() {
  const { t, index } = useStore();
  const [slide, setSlide] = useState(0),
    start = useRef(null);
  const change = (delta) =>
    setSlide((n) => (n + delta + reviewTexts.length) % reviewTexts.length);
  const [quote, name] = reviewTexts[slide][index];
  return (
    <section className="guest-stories reviews-cinematic section-shell" aria-labelledby="guest-title">
      <div className="section-shell guest-layout">
        <div>
          <h2 id="guest-title">{t("gallery.reviews")}</h2>
        </div>
        <div
          className="guest-slider"
          tabIndex="0"
          role="region"
          aria-labelledby="guest-title"
          onKeyDown={(e) => {
            if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
              e.preventDefault();
              change(e.key === "ArrowRight" ? 1 : -1);
            }
          }}
          onPointerDown={(e) => {
            if (e.target.closest("button")) return;
            start.current = { x: e.clientX, y: e.clientY };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerCancel={() => {
            start.current = null;
          }}
          onPointerUp={(e) => {
            if (!start.current) return;
            const dx = e.clientX - start.current.x,
              dy = e.clientY - start.current.y;
            start.current = null;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5)
              change(dx < 0 ? 1 : -1);
          }}
        >
          <figure id="review-card" className="review-card" aria-live="polite">
            <blockquote>{quote}</blockquote>
            <figcaption>
              <strong>{name}</strong>
              <span>{t("gallery.example")}</span>
            </figcaption>
          </figure>
          <div className="review-bottom">
            <span className="review-page">
              {slide + 1} / {reviewTexts.length}
            </span>
            <div className="review-controls">
              <button
                className="circle-button"
                onClick={() => change(-1)}
                aria-label={t("review.prev")}
              >
                <Icon name="left" />
              </button>
              <button
                className="circle-button"
                onClick={() => change(1)}
                aria-label={t("review.next")}
              >
                <Icon name="right" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
