import React, { useEffect, useRef } from "react";
import { useStore } from "../app/Store.jsx";

// The renderer owns this empty leaf only; cleanup releases its WebGL resources.
export default function CoffeeScene() {
  const ref = useRef(null);
  const { say } = useStore();
  useEffect(() => {
    const host = ref.current;
    let cancelled = false;
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (!document.querySelector("[data-scene-css]")) {
          const link = document.createElement("link");
          link.rel = "stylesheet";
          link.href = "/coffee-3d/scene.css";
          link.dataset.sceneCss = "";
          document.head.append(link);
        }
        try {
          // This is an already-built native ES module in public/, not a Vite
          // source import. An absolute same-origin URL prevents the dev server
          // from adding ?import (which public assets cannot be served with).
          const sceneUrl = new URL(
            "/coffee-3d/scene.js",
            window.location.origin,
          ).href;
          const scene = await import(/* @vite-ignore */ sceneUrl);
          if (cancelled) return;
          if (!host.dataset.engine) scene.mount(host);
        } catch (error) {
          console.error("Coffee scene failed to load:", error);
          if (!cancelled) host.textContent = "3D temporarily unavailable";
        }
      },
      { rootMargin: "250px" },
    );
    observer.observe(host);
    return () => {
      cancelled = true;
      observer.disconnect();
      host.disposeCoffeeScene?.();
    };
  }, []);
  return (
    <>
      <section
        ref={ref}
        id="coffee-stage"
        className="scene-placeholder"
        data-order-url="/menu"
        aria-label={say(
          "Приготовление кофе",
          "Coffee preparation",
          "Qahva tayyorlash",
        )}
      />
      <div id="after-coffee" />
    </>
  );
}
