// Shared Warba pieces for the contract screens (list, details, end-contract
// wizard, edit / renew dialogs). Markup and copy follow
// ../mullak_frontend_web/src/design/mullak/ContractsBody.dc.html and ContractDetailsBody.dc.html;
// styles live in ui.css.
import React, { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "../../assets/warba/tokens.css";
import "./ui.css";

// Stroke icons drawn by the design (its `ic` tables).
export const IC = {
  doc: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8",
  link: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71",
  receipt: "M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1zM16 8h-6M16 12H8M13 16H8",
  check: "M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4L12 14.01l-3-3",
  tick: "M20 6L9 17l-5-5",
  alert: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 8v4M12 16h.01",
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01",
  cal: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
  copy: "M20 9h-9a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2zM5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1",
  phone:
    "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z",
  chat: "M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z",
  building: "M3 21h18M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1",
  download: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3",
  upload: "M16 16l-4-4-4 4M12 12v9M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3",
  flash: "M13 2L3 14h9l-1 8 10-12h-9l1-8z",
  water: "M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z",
  camera: "M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  image: "M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM21 15l-5-5L5 21",
  trash: "M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2",
  ban: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM4.93 4.93l14.14 14.14",
  filter: "M3 5h18M6 12h12M10 19h4",
  funnel: "M22 3H2l8 9.46V19l4 2v-8.54L22 3z",
  sort: "M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35",
  bell: "M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0",
  refresh: "M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15",
  chart: "M3 3v18h18M8 17v-4M13 17V8M18 17v-7",
  pencil: "M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z",
  plus: "M12 5v14M5 12h14",
  plusCircle: "M12 8v8M8 12h8M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z",
  close: "M18 6L6 18M6 6l12 12",
  flex: "M20 11a8 8 0 0 0-14.3-4.9L4 8M4 3v5h5M4 13a8 8 0 0 0 14.3 4.9L20 16M20 21v-5h-5",
};

export const chevFwd = (en) => (en ? "M9 18l6-6-6-6" : "M15 18l-6-6 6-6");
export const chevBack = (en) => (en ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6");

export function Ico({ d, size = 18, sw = 2, style, className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      style={{ display: "block", flex: "none", ...style }}
    >
      <path d={d} />
    </svg>
  );
}

export const Dots = ({ size = 18, horizontal }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ display: "block" }}>
    {horizontal ? (
      <>
        <circle cx="5" cy="12" r="2" />
        <circle cx="12" cy="12" r="2" />
        <circle cx="19" cy="12" r="2" />
      </>
    ) : (
      <>
        <circle cx="12" cy="5" r="2" />
        <circle cx="12" cy="12" r="2" />
        <circle cx="12" cy="19" r="2" />
      </>
    )}
  </svg>
);

// Design .pill / .np-btn. variant: primary | outline | ghost | danger | ico.
export function Btn({ variant = "primary", size, loading = false, disabled, className = "", type = "button", children, ...rest }) {
  return (
    <button
      type={type}
      className={`ct-btn ${variant}${size === "sm" ? " sm" : ""}${className ? ` ${className}` : ""}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <span className="ct-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

// Status pill with its dot. tone: success | warning | danger | info | navy | neutral.
export function Badge({ tone = "neutral", dot = true, lg, className = "", children, ...rest }) {
  return (
    <span className={`ct-badge ${tone}${lg ? " lg" : ""}${className ? ` ${className}` : ""}`} {...rest}>
      {dot && <i aria-hidden="true" />}
      {children}
    </span>
  );
}

export function Crumbs({ en, tr, items }) {
  return (
    <nav className="ct-crumb" aria-label={tr("مسار التنقل", "Breadcrumb")}>
      <Link to="/dashboard">{tr("الرئيسية", "Home")}</Link>
      {items.map((it, i) => (
        <React.Fragment key={i}>
          <span className="sep" aria-hidden="true">
            <Ico d={chevFwd(en)} size={15} />
          </span>
          {it.to ? (
            <Link to={it.to}>{it.label}</Link>
          ) : (
            <span aria-current="page" className="num">
              {it.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}

// The navy KPI card's Warba chevron pattern.
function Skyline() {
  const id = useId().replace(/:/g, "");
  return (
    <svg className="sky" aria-hidden="true" data-chev>
      <defs>
        <pattern id={`sky${id}`} width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M24 4 L42 22 L35 29 L24 18 L13 29 L6 22 Z" fill="#BD9A5F" />
          <path d="M24 30 L31 37 L24 44 L17 37 Z" fill="#BD9A5F" />
        </pattern>
        {/* Fades in from the text side, as in the Warba design. */}
        <linearGradient id={`sky${id}g`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id={`sky${id}m`}>
          <rect width="100%" height="100%" fill={`url(#sky${id}g)`} />
        </mask>
      </defs>
      <rect width="100%" height="100%" fill={`url(#sky${id})`} mask={`url(#sky${id}m)`} opacity="0.16" />
    </svg>
  );
}

// KPI card (design: the navy first card, then white ones).
export function Kpi({ navy, label, icon, iconTone, value, unit, delta, deltaTone, busy }) {
  return (
    <div className={`ct-kpi${navy ? " navy" : ""}`} aria-busy={busy || undefined}>
      {navy && <Skyline />}
      <div className="ct-kpi-h">
        <span className="ct-kpi-l">{label}</span>
        <span className={`ct-kpi-ic${iconTone ? ` ${iconTone}` : ""}`}>
          <Ico d={icon} size={20} />
        </span>
      </div>
      <div className="ct-kpi-v">
        <b className="num" dir="ltr">
          {value}
        </b>
        {unit && <span>{unit}</span>}
      </div>
      {delta && <div className={`ct-kpi-d num${deltaTone ? ` ${deltaTone}` : ""}`}>{delta}</div>}
    </div>
  );
}

// Design .cbx: a checkbox whose label is the whole row.
export function Check({ id, checked, onChange, label, bad, red, tabIndex }) {
  return (
    <label className={`ct-cbx${red ? " red" : ""}`} htmlFor={id} data-bad={bad ? "true" : undefined}>
      <input id={id} type="checkbox" checked={!!checked} onChange={onChange} aria-invalid={bad || undefined} tabIndex={tabIndex} />
      <span className="bx" aria-hidden="true">
        <Ico d={IC.tick} size={12} sw={3.5} />
      </span>
      <span>{label}</span>
    </label>
  );
}

// A popover anchored to a button (design data-pop menus): closes on a click
// outside, Escape or a pick. Fixed-positioned so a scrolling table can't clip it.
export function Pop({ label, button, align = "end", minWidth = 220, children, btnClass = "ct-btn ico", menuRole = "menu" }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const ref = useRef(null);
  const btn = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const out = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const key = (e) => e.key === "Escape" && setOpen(false);
    const scroll = (e) => !(e.target && e.target.closest && e.target.closest(".ct-pop")) && setOpen(false);
    document.addEventListener("pointerdown", out, true);
    document.addEventListener("keydown", key);
    window.addEventListener("scroll", scroll, true);
    return () => {
      document.removeEventListener("pointerdown", out, true);
      document.removeEventListener("keydown", key);
      window.removeEventListener("scroll", scroll, true);
    };
  }, [open]);
  const toggle = (e) => {
    e.stopPropagation();
    if (open) return setOpen(false);
    const r = btn.current ? btn.current.getBoundingClientRect() : { left: 0, right: 0, bottom: 0 };
    const rtl = btn.current ? getComputedStyle(btn.current).direction === "rtl" : false;
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const atEnd = rtl ? align !== "end" : align === "end";
    setPos(atEnd ? { top: r.bottom + 8, right: Math.max(8, vw - r.right) } : { top: r.bottom + 8, left: Math.max(8, r.left) });
    setOpen(true);
  };
  return (
    <span ref={ref} style={{ display: "inline-flex" }} onClick={(e) => e.stopPropagation()}>
      <button ref={btn} type="button" className={btnClass} aria-label={label} title={label} aria-haspopup="menu" aria-expanded={open} onClick={toggle}>
        {button}
      </button>
      {open && (
        <div className="ct-menu ct-pop" role={menuRole} aria-label={label} style={{ position: "fixed", zIndex: 40, minWidth, ...pos }} onClick={() => setOpen(false)}>
          {children}
        </div>
      )}
    </span>
  );
}

// Modal shell (design .cx-ov / .cx-box): title row, optional sub-header
// (the wizard's steps), scrolling body, footer. A bottom sheet on phones.
export function CtModal({ title, onClose, width = 820, dir, closeLabel = "Close", sub, footer, children, bodyClass = "" }) {
  const id = useId();
  useEffect(() => {
    if (!onClose) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);
  return (
    <div className="ctm-ov" dir={dir} onClick={onClose}>
      <div className="ctm-box" role="dialog" aria-modal="true" aria-labelledby={id} style={{ width }} onClick={(e) => e.stopPropagation()}>
        <div className="ctm-h">
          <h2 id={id}>{title}</h2>
          {onClose && (
            <button type="button" className="ctm-x" onClick={onClose} aria-label={closeLabel}>
              <Ico d={IC.close} size={20} />
            </button>
          )}
        </div>
        {sub && <div className="ctm-sub">{sub}</div>}
        <div className={`ctm-body${bodyClass ? ` ${bodyClass}` : ""}`}>{children}</div>
        {footer && <div className="ctm-foot">{footer}</div>}
      </div>
    </div>
  );
}
