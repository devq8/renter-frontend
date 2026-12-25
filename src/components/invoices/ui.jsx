// Warba building blocks shared by the invoices screens (list, new-invoice
// modal, invoice details): the design's line icons, status pills, money,
// form fields, buttons and the modal shell. Styles in mk.css, scoped under
// .mki (every invoices page root and modal overlay carries it).
// Design source: ../mullak_frontend_web/src/design/mullak/InvoicesBody.dc.html, InvoiceDetailsBody.dc.html.
import React, { useEffect, useRef } from "react";
import "./mk.css";
import { fmtKD } from "./model";

// Stroke icon paths, copied from the design's `ic` tables.
export const P = {
  doc: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8",
  chart: "M3 3v18h18M8 17v-4M13 17V8M18 17v-7",
  bell: "M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0",
  check: "M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4L12 14.01l-3-3",
  tick: "M20 6L9 17l-5-5",
  cal: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
  receipt: "M4 2v20l3-2 3 2 2-2 2 2 3-2 3 2V2l-3 2-3-2-2 2-2-2-3 2zM8 8h8M8 12h8M8 16h5",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35",
  filter: "M3 5h18M6 12h12M10 19h4",
  funnel: "M3 5h18l-7 8.5V19l-4 2v-7.5L3 5z",
  upload: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12",
  download: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3",
  trash: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6",
  copy: "M20 9h-9a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2zM5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1",
  link: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71",
  print: "M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z",
  eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  lock: "M5 11h14v10H5zM7 11V7a5 5 0 0 1 10 0v4",
  refresh: "M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15",
  pencil: "M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z",
  ban: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM4.93 4.93l14.14 14.14",
  warn: "M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01",
  card: "M3 5h18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM1 10h22",
  attach: "M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2",
  user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  list: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
  phone: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z",
  wa: "M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z",
  mail: "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6",
  chat: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
  image: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM21 15l-5-5L5 21",
  building: "M3 21h18M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2",
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01",
  plus: "M12 8v8M8 12h8M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z",
  x: "M18 6L6 18M6 6l12 12",
  caret: "M6 9l6 6 6-6",
  right: "M9 18l6-6-6-6",
  left: "M15 18l-6-6 6-6",
};

// Forward / back chevrons for the reading direction.
export const fwd = (en) => (en ? P.right : P.left);
export const back = (en) => (en ? P.left : P.right);

export function Ic({ d, size = 18, sw = 2, style, className, stroke = "currentColor" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke}
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      style={{ display: "block", flex: "none", ...style }}
    >
      <path d={d} />
    </svg>
  );
}

export function Dots({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" style={{ display: "block", flex: "none" }}>
      <circle cx="5" cy="12" r="2" />
      <circle cx="12" cy="12" r="2" />
      <circle cx="19" cy="12" r="2" />
    </svg>
  );
}

// Status pill with a dot (design `badge`). tone: success | danger | warning | neutral.
export function Pill({ tone = "neutral", small, children, className = "" }) {
  return (
    <span className={`mk-pill t-${tone}${small ? " sm" : ""} ${className}`}>
      <i aria-hidden="true" />
      {children}
    </span>
  );
}

// "KD 1,250.000" in English, "1,250.000 د.ك" in Arabic (design `amt`). The
// figure sits in its own left-to-right span.
export function Money({ v, en, className = "", style, strike }) {
  const n = (
    <span dir="ltr" style={strike ? { textDecoration: "line-through" } : undefined}>
      {fmtKD(v)}
    </span>
  );
  return (
    <span className={`num mk-money ${className}`} style={style}>
      {en ? (
        <>
          KD {n}
        </>
      ) : (
        <>
          {n} د.ك
        </>
      )}
    </span>
  );
}

export const moneyText = (v, en) => (en ? `KD ${fmtKD(v)}` : `${fmtKD(v)} د.ك`);

// Labelled form field (design .np-field).
export function Field({ id, label, required, error, hint, children, className = "", style }) {
  return (
    <div className={`np-field ${className}`} style={style}>
      {label != null && (
        <label htmlFor={id}>
          {label}
          {required && (
            <span className="req" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {children}
      {error ? (
        <span className="err" id={id ? `${id}-err` : undefined} role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="hint">{hint}</span>
      ) : null}
    </div>
  );
}

export function SelectBox({ id, value, onChange, options, placeholder, error, disabled }) {
  return (
    <div className="ctl">
      <select
        id={id}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={value === "" || value == null ? "empty" : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error && id ? `${id}-err` : undefined}
      >
        {placeholder != null && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <span className="caret">
        <Ic d={P.caret} size={18} />
      </span>
    </div>
  );
}

// An input with a unit after it ("KD") (design .ctl.af + .afx).
export function AffixInput({ id, value, onChange, suffix, error, readOnly, className = "", ...rest }) {
  return (
    <div className="ctl af" dir="ltr">
      <input
        id={id}
        className={`num ${className}`}
        dir="ltr"
        value={value}
        readOnly={readOnly}
        onChange={readOnly ? undefined : (e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error && id ? `${id}-err` : undefined}
        {...rest}
      />
      <span className="afx">{suffix}</span>
    </div>
  );
}

// On/off switch row (design .tg + .sw).
export function ToggleRow({ title, desc, checked, onChange }) {
  return (
    <div className="tg">
      <div className="tg-t">
        <span className="tg-h">{title}</span>
        {desc && <span className="tg-d">{desc}</span>}
      </div>
      <button type="button" className="sw" role="switch" aria-checked={checked ? "true" : "false"} aria-label={title} onClick={() => onChange(!checked)}>
        <i />
      </button>
    </div>
  );
}

// Pill button (design .np-btn). variant: primary | ghost | outline | danger.
export function Btn({ variant = "primary", size, loading, disabled, children, className = "", ...rest }) {
  return (
    <button
      type="button"
      className={`np-btn ${variant === "outline" ? "np-outline" : variant}${size === "sm" ? " sm" : ""} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <span className="mk-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

// Modal window (design overlay + dialog). On phones it becomes a bottom
// sheet (mk.css). Escape and a click on the backdrop close it unless busy.
export function MkModal({ dir, title, width = 540, onClose, busy, head, foot, children, className = "", titleClass = "", closeLabel }) {
  const box = useRef(null);
  const tid = useRef(`mk-dlg-${Math.random().toString(36).slice(2, 8)}`).current;
  const close = busy ? undefined : onClose;
  useEffect(() => {
    if (!close) return undefined;
    const key = (e) => e.key === "Escape" && !e.defaultPrevented && close();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [close]);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (box.current && box.current.focus) box.current.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);
  return (
    <div className="mki mk-ov" dir={dir} onClick={close}>
      <div
        ref={box}
        className={`mk-dlg ${className}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={tid}
        tabIndex={-1}
        style={{ width }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mk-dlg-h">
          <h2 id={tid} className={titleClass}>
            {title}
          </h2>
          <div className="mk-dlg-ha">
            {head}
            {onClose && (
              <button type="button" className="np-x" onClick={close} disabled={busy} aria-label={closeLabel || (dir === "rtl" ? "إغلاق" : "Close")}>
                <Ic d={P.x} size={20} />
              </button>
            )}
          </div>
        </div>
        <div className="mk-dlg-b">{children}</div>
        {foot && <div className="mk-dlg-f">{foot}</div>}
      </div>
    </div>
  );
}
