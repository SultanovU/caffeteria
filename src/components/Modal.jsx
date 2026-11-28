import React, { useEffect, useId, useRef } from "react";
import Icon from "./Icon.jsx";
import { useStore } from "../app/Store.jsx";
export default function Modal({
  title,
  children,
  onClose,
  wide = false,
  auth = false,
  leading,
}) {
  const ref = useRef(null),
    id = useId();
  const { say } = useStore();
  useEffect(() => {
    const dialog = ref.current,
      focused = document.activeElement,
      previous = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previous;
      if (focused?.isConnected) focused.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      className={
        auth
          ? "auth-modal"
          : wide
            ? "react-modal photo-dialog"
            : "react-modal product-dialog"
      }
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) {
          const bounds = ref.current.getBoundingClientRect();
          if (
            event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom
          )
            onClose();
        }
      }}
    >
      {auth ? (
        <>
          <button
            className="modal-close"
            aria-label={say("Закрыть", "Close", "Yopish")}
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
          {leading}
          <h2 id={id}>{title}</h2>
        </>
      ) : (
        <div className="modal-head">
          <h2 id={id}>{title}</h2>
          <button
            className="icon-button"
            aria-label={say("Закрыть", "Close", "Yopish")}
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </div>
      )}
      {children}
    </dialog>
  );
}
