import React, { useLayoutEffect, useRef, useState } from "react";
import { useStore } from "../app/Store.jsx";
import { canonicalPhone, formatPhone } from "../domain/phone.js";
import Modal from "./Modal.jsx";

export default function Auth({ initialMode, close }) {
  const { t, say, actions } = useStore();
  const [mode, setMode] = useState(initialMode),
    [phone, setPhone] = useState("");
  const [name, setName] = useState(""),
    [code, setCode] = useState(""),
    [message, setMessage] = useState(""),
    [sent, setSent] = useState(false);
  const ref = useRef(null),
    caret = useRef(null);
  useLayoutEffect(() => {
    if (caret.current !== null) {
      ref.current?.setSelectionRange(caret.current, caret.current);
      caret.current = null;
    }
  }, [phone]);
  const errorMessage = (error) => {
    const key = {
      phone: "auth.phone",
      code: "auth.badCode",
      exists: "auth.exists",
      notFound: "auth.notFound",
      name: "auth.badName",
      expired: "auth.expired",
      requestFirst: "auth.requestFirst",
    }[error.message];
    setMessage(t(key || "storage.error"));
  };
  function changePhone(event) {
    const raw = event.target.value,
      digits = raw.replace(/\D/g, "");
    const prefix =
      digits.startsWith("998") && (raw.startsWith("+") || digits.length > 9);
    const count = Math.max(
      0,
      raw.slice(0, event.target.selectionStart).replace(/\D/g, "").length -
        (prefix ? 3 : 0),
    );
    const value = formatPhone(raw);
    let pos = value ? 5 : 0,
      consumed = 0;
    while (pos < value.length && consumed < count) {
      if (/\d/.test(value[pos])) consumed++;
      pos++;
    }
    caret.current = pos;
    setPhone(value);
    setSent(false);
    setMessage("");
  }
  return (
    <Modal
      auth
      title={t(mode === "signin" ? "auth.signinTitle" : "auth.registerTitle")}
      onClose={close}
      leading={
        <>
          <div className="auth-brand">
            <span className="brand-mark">c</span>Coffeeteria
          </div>
          <div className="auth-tabs">
            {["signin", "register"].map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={mode === value}
                onClick={() => {
                  setMode(value);
                  setMessage("");
                  setSent(false);
                  setCode("");
                }}
              >
                {t("auth." + value)}
              </button>
            ))}
          </div>
        </>
      }
    >
      <p>{t(mode === "signin" ? "auth.signinText" : "auth.registerText")}</p>
      <form
        className="auth-form"
        onSubmit={(event) => {
          event.preventDefault();
          try {
            actions.verify(mode, canonicalPhone(phone), code, name);
          } catch (error) {
            errorMessage(error);
          }
        }}
      >
        {mode === "register" ? (
          <label>
            {t("auth.name")}
            <input
              autoComplete="given-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              minLength="2"
              maxLength="60"
              required
              placeholder="Amina"
            />
          </label>
        ) : null}
        <label>
          {t("account.phone")}
          <input
            ref={ref}
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            placeholder="+998 93 123 45 67"
            value={phone}
            onChange={changePhone}
            required
            pattern="[+]998 [0-9]{2} [0-9]{3} [0-9]{2} [0-9]{2}"
            onKeyDown={(e) => {
              const pos = e.target.selectionStart;
              if (pos !== e.target.selectionEnd) return;
              if (
                phone &&
                pos <= 5 &&
                ["Backspace", "Delete"].includes(e.key)
              ) {
                e.preventDefault();
                e.target.setSelectionRange(5, 5);
              } else if (e.key === "Backspace" && phone[pos - 1] === " ")
                e.target.setSelectionRange(pos - 1, pos - 1);
            }}
          />
        </label>
        <div className="code-row">
          <label>
            {t("auth.code")}
            <input
              autoComplete="one-time-code"
              inputMode="numeric"
              pattern="[0-9]{4}"
              maxLength="4"
              required
              value={code}
              placeholder="••••"
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            />
          </label>
          <button
            className="button button-outline"
            type="button"
            onClick={() => {
              try {
                actions.requestCode(mode, canonicalPhone(phone));
                setSent(true);
                setMessage(t("auth.localHint"));
              } catch (error) {
                errorMessage(error);
              }
            }}
          >
            {t("auth.send")}
          </button>
        </div>
        <p className="code-hint" aria-live="polite">
          {message}
        </p>
        <button className="button button-primary" disabled={!sent}>
          {t("auth." + mode)} →
        </button>
      </form>
      <p className="small-note">{t("auth.localOnly")}</p>
      <p className="auth-switch">
        {t(mode === "signin" ? "auth.new" : "auth.returning")}{" "}
        <button
          className="text-button"
          onClick={() => {
            setMode(mode === "signin" ? "register" : "signin");
            setSent(false);
            setMessage("");
          }}
        >
          {t(mode === "signin" ? "auth.register" : "auth.signin")}
        </button>
      </p>
    </Modal>
  );
}
