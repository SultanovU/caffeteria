import React, { useDeferredValue, useState } from "react";
import { useStore } from "../app/Store.jsx";
import { products } from "../data/catalog.js";
import { ProductImage } from "../components/Product.jsx";
import Icon from "../components/Icon.jsx";
import "./menu-edition.css";

function MenuCard({ product: p }) {
  const { index, t, price, account, actions, setSelected, setPhoto, setNotice } = useStore();
  const cutout = {cappuccino:"0%",icedlatte:"50%",matcha:"100%"}[p.id];
  return <article className="edition-card" data-product={p.id}>
    <div className="edition-picture">
      <button className="edition-photo" onClick={() => setPhoto(p)} aria-label={`${t("x.zoom")}: ${p.names[index]}`}>
        {cutout ? <span className="edition-cutout" style={{backgroundPosition:cutout+" center"}} role="img" aria-label={p.names[index]} /> : <ProductImage product={p} />}
        <span className="edition-zoom"><Icon name="zoom" /></span>
      </button>
      <button className="edition-heart" aria-label={`${t("x.favorites")}: ${p.names[index]}`} aria-pressed={account?.favorites?.includes(p.id) || false} onClick={() => { try { actions.favorite(p.id); } catch { setNotice(t("storage.error")); } }}><Icon name="heart" /></button>
    </div>
    <div className="edition-title"><h2><button onClick={() => setSelected(p)}>{p.names[index]}</button></h2><span>{p.size}</span></div>
    <p>{p.descs[index]}</p>
    <div className="edition-bottom"><strong>{price(p.price)}</strong><button disabled={p.available === false} aria-label={`${t("add")} ${p.names[index]}`} onClick={() => setSelected(p)}><Icon name="plus" /></button></div>
  </article>;
}

// Retain the original catalogue, translations and cart; change presentation only.
export default function Menu() {
  const { t, index } = useStore();
  const [category, setCategory] = useState("all"), [search, setSearch] = useState(""), [vegetarian, setVegetarian] = useState(false);
  const query = useDeferredValue(search.trim().toLocaleLowerCase());
  const cats = ["all", "coffee", "cold", "matcha", "food"];
  const visible = products.filter(p => (category === "all" || p.cat === category) && (!vegetarian || p.veg) && [...p.names, ...p.descs].join(" ").toLocaleLowerCase().includes(query));
  return <div className="morning-menu section-shell">
    <header className="edition-heading"><p>{["ПРИГОТОВИМ С УДОВОЛЬСТВИЕМ", "MADE WITH PLEASURE", "MEHR BILAN TAYYORLAYMIZ"][index]}</p><h1>{["На ваш", "To your", "Sizning"][index]} <em>{["вкус.", "taste.", "didingizga."][index]}</em></h1></header>
    <div className="edition-tools">
      <div className="edition-categories" aria-label={t("nav.menu")}>{cats.map(cat => <button key={cat} aria-pressed={category === cat} onClick={() => setCategory(cat)}>{t("menu." + cat)}</button>)}</div>
      <label className="edition-search"><span>{t("menu.search")}</span><input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder={["Что вам приготовить?", "What sounds good?", "Nima tayyorlab beraylik?"][index]} /></label>
    </div>
    <div className="edition-filters"><p aria-live="polite">{visible.length} {t("menu.count")}</p><button aria-pressed={vegetarian} onClick={() => setVegetarian(!vegetarian)}><Icon name="leaf" />{t("menu.veg")}</button>{(query || category !== "all" || vegetarian) && <button onClick={() => { setSearch(""); setCategory("all"); setVegetarian(false); }}>{t("x.reset")}</button>}</div>
    <div className="edition-products">{visible.map(p => <MenuCard key={p.id} product={p} />)}</div>
    {!visible.length && <p className="edition-empty">{t("x.noResults")}</p>}
    <p className="edition-tip"><Icon name="leaf" />{t("menu.tip")}</p>
  </div>;
}
