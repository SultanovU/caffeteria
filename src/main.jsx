import React, { Component, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import { Store, useStore } from "./app/Store.jsx";
import { Router, Link, useRouter } from "./app/router.jsx";
import Layout from "./components/Layout.jsx";
import Auth from "./components/Auth.jsx";
import Modal from "./components/Modal.jsx";
import { ProductDialog, ProductImage } from "./components/Product.jsx";
import "./original.css";
import "./react-adapter.css";
import "./shop-redesign.css";
import "./floating-drinks.css";
import "./visual-polish.css";

const Home = lazy(() => import("./pages/Home.jsx"));
const Menu = lazy(() => import("./pages/Menu.jsx"));
const Orders = lazy(() => import("./pages/Orders.jsx"));
const Profile = lazy(() => import("./pages/Profile.jsx"));
const routes = {
  "/": Home,
  "/menu": Menu,
  "/order": Orders,
  "/profile": Profile,
};

function App() {
  const { path } = useRouter();
  const { auth, setAuth, selected, setSelected, photo, setPhoto, index, say, price, t } =
    useStore();
  const Page = routes[path];
  return (
    <Layout>
      <Suspense
        fallback={
          <div className="shell section" role="status">
            {say("Загрузка…", "Loading…", "Yuklanmoqda…")}
          </div>
        }
      >
        {Page ? (
          <Page />
        ) : (
          <div className="shell section empty">
            <h1>404</h1>
            <Link href="/">
              {say("На главную", "Go home", "Bosh sahifaga")}
            </Link>
          </div>
        )}
      </Suspense>
      {auth ? <Auth initialMode={auth} close={() => setAuth(null)} /> : null}
      {selected ? (
        <ProductDialog
          key={selected.id}
          product={selected}
          close={() => setSelected(null)}
        />
      ) : null}
      {photo ? (
        <Modal title={photo.names[index]} wide onClose={() => setPhoto(null)}>
          <div className="photo-detail-layout">
          <div className="photo-large">
            <ProductImage product={photo} />
          </div>
          <div className="photo-detail-copy">
            <p>{photo.descs[index]}</p>
            <dl><div><dt>{say("Объём / вес", "Size / weight", "Hajm / vazn")}</dt><dd>{photo.size}</dd></div>
            <div><dt>{say("Цена", "Price", "Narx")}</dt><dd>{price(photo.price)}</dd></div></dl>
            <button className="button button-primary" disabled={photo.available === false} onClick={() => { setSelected(photo); setPhoto(null); }}>{t(photo.available === false ? "x.unavailable" : "add")}</button>
          </div>
          </div>
        </Modal>
      ) : null}
    </Layout>
  );
}
class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="shell section">
        <h1>Не удалось открыть страницу</h1>
        <p>Обновите страницу. Если проблема повторится, попробуйте позже.</p>
        <button className="button primary" onClick={() => location.reload()}>
          Обновить
        </button>
      </div>
    ) : (
      this.props.children
    );
  }
}
createRoot(document.getElementById("root")).render(
  <ErrorBoundary>
    <Store>
      <Router>
        <App />
      </Router>
    </Store>
  </ErrorBoundary>,
);
