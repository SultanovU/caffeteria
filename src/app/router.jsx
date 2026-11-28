import React, { createContext, useContext, useEffect, useState } from "react";
const Context = createContext(null);
export function Router({ children }) {
  const [path, setPath] = useState(location.pathname.replace(/\/$/, "") || "/");
  useEffect(() => {
    const update = () => setPath(location.pathname.replace(/\/$/, "") || "/");
    window.addEventListener("popstate", update);
    return () => window.removeEventListener("popstate", update);
  }, []);
  function navigate(href) {
    const url = new URL(href, location.origin);
    history.pushState(null, "", url.pathname + url.hash);
    setPath(url.pathname.replace(/\/$/, "") || "/");
    if (!url.hash) window.scrollTo({ top: 0, behavior: "instant" });
    else
      requestAnimationFrame(() =>
        document.querySelector(url.hash)?.scrollIntoView(),
      );
  }
  return (
    <Context.Provider value={{ path, navigate }}>{children}</Context.Provider>
  );
}
export const useRouter = () => useContext(Context);
export function Link({ href, children, onClick, ...props }) {
  const { navigate } = useRouter();
  return (
    <a
      href={href}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (
          event.defaultPrevented ||
          event.button ||
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey ||
          event.altKey
        )
          return;
        event.preventDefault();
        navigate(href);
      }}
    >
      {children}
    </a>
  );
}
