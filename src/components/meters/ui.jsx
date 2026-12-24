// Shared pieces of the Meters pages, ported from the Claude Design files
// ../mullak_frontend_web/src/design/mullak/MetersBody.dc.html and MeterDetailsBody.dc.html: the
// design's line icons, breadcrumb, KPI cards, dialogs, popovers, chips and
// badges. Self-contained: styled by meters.css only.
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { fN } from "./model";

// The design's icon paths (MetersBody `ic`).
export const IC = {
  drop: "M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z",
  bolt: "M13 2L3 14h9l-1 8 10-12h-9l1-8z",
  gauge: "M12 14l4-4M3.34 19a10 10 0 1 1 17.32 0",
  cal: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
  pie: "M21.21 15.89A10 10 0 1 1 8 2.83M22 12A10 10 0 0 0 12 2v10z",
  home: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35",
  filter: "M3 5h18M6 12h12M10 19h4",
  plus: "M12 8v8M8 12h8M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z",
  pencil: "M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z",
  trash: "M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2",
  camera: "M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01",
  warn: "M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01",
  check: "M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4L12 14.01l-3-3",
  tick: "M20 6L9 17l-5-5",
  caret: "M6 9l6 6 6-6",
  close: "M18 6L6 18M6 6l12 12",
  down: "M12 5v14M19 12l-7 7-7-7",
  up: "M12 19V5M5 12l7-7 7 7",
  refresh: "M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15",
};

export function Svg({ d, size = 18, sw = 2, className, style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} style={style}>
      <path d={d} />
    </svg>
  );
}

export const typeIc = (type) => (type === "water" ? IC.drop : IC.bolt);
export const typeTxt = (type, tr) => (type === "water" ? tr("مياه", "Water") : tr("كهرباء", "Electricity"));

// The design's three layouts: phone <= 639px, tablet <= 1023px.
export function useMode() {
  const read = () => {
    const w = typeof window === "undefined" ? 1440 : window.innerWidth;
    return w < 640 ? "mobile" : w < 1024 ? "tablet" : "desktop";
  };
  const [mode, setMode] = useState(read);
  useEffect(() => {
    const on = () => setMode(read());
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return mode;
}

// Shows `page` items, then `page` more each time the sentinel scrolls into view.
export function useReveal(items, page = 12) {
  const [n, setN] = useState(page);
  const [sent, setSent] = useState(null);
  useEffect(() => setN(page), [items, page]);
  const done = n >= items.length;
  useEffect(() => {
    if (done || !sent || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver((es) => es[0].isIntersecting && setN((x) => x + page), { rootMargin: "120px" });
    io.observe(sent);
    return () => io.disconnect();
  }, [done, sent, page, n]);
  return { shown: items.slice(0, n), done, total: items.length, sent: setSent, more: () => setN((x) => x + page) };
}

export function Crumbs({ tr, en, items }) {
  const chev = en ? "M9 18l6-6-6-6" : "M15 18l-6-6 6-6";
  const all = [[tr("الرئيسية", "Home"), "/dashboard"], ...items];
  return (
    <nav className="mt-crumb" aria-label={tr("مسار التنقل", "Breadcrumb")}>
      {all.map(([label, to, ltr], i) => (
        <React.Fragment key={i}>
          {i > 0 && (
            <span className="mt-crumb-s" aria-hidden="true">
              <Svg d={chev} size={15} />
            </span>
          )}
          {i < all.length - 1 && to ? (
            <Link to={to}>{label}</Link>
          ) : (
            <span aria-current="page" dir={ltr ? "ltr" : undefined}>
              {label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}

// The navy KPI card with the Warba chevron pattern, and the white ones.
export function Kpi({ navy, label, icon, value, unit, delta, tone }) {
  return (
    <div className={`mt-kc${navy ? " navy" : ""}`}>
      {navy && (
        <svg className="mt-sky" aria-hidden="true" data-chev>
          <defs>
            <pattern id="mt-skyline" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M24 4 L42 22 L35 29 L24 18 L13 29 L6 22 Z" fill="#BD9A5F" />
              <path d="M24 30 L31 37 L24 44 L17 37 Z" fill="#BD9A5F" />
            </pattern>
            {/* Fades in from the text side, as in the Warba design. */}
            <linearGradient id="mt-skylineg" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
              <stop offset="1" stopColor="#fff" stopOpacity="1" />
            </linearGradient>
            <mask id="mt-skylinem">
              <rect width="100%" height="100%" fill="url(#mt-skylineg)" />
            </mask>
          </defs>
          <rect width="100%" height="100%" fill="url(#mt-skyline)" mask="url(#mt-skylinem)" opacity="0.16" />
        </svg>
      )}
      <div className="mt-kc-h">
        <span className="mt-klbl">{label}</span>
        <span className="mt-kic">
          <Svg d={icon} size={20} />
        </span>
      </div>
      <div className="mt-kc-v">
        <span className="num" dir="ltr">
          {value}
        </span>
        {unit && <span className="mt-ku">{unit}</span>}
      </div>
      {delta && <div className={`mt-kd num${tone ? ` ${tone}` : ""}`}>{delta}</div>}
    </div>
  );
}

// KPI row: a grid on desktop, a swipe row with dots on tablet and phones.
export function KpiRow({ label, children, tr }) {
  const ref = useRef(null);
  const [cur, setCur] = useState(0);
  const cards = React.Children.toArray(children);
  const go = (i) => {
    const c = ref.current && ref.current.children[i];
    if (c && c.scrollIntoView) c.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
    setCur(i);
  };
  const onScroll = () => {
    const el = ref.current;
    if (!el || !el.children.length) return;
    const w = el.children[0].getBoundingClientRect().width || 1;
    setCur(Math.min(cards.length - 1, Math.round(Math.abs(el.scrollLeft) / w)));
  };
  return (
    <>
      <section className="mt-kpis" aria-label={label} ref={ref} onScroll={onScroll}>
        {cards}
      </section>
      <div className="mt-kdots">
        {cards.map((_, i) => (
          <button key={i} type="button" className={`mt-kdot${i === cards.length - 1 ? " k4" : ""}`} aria-label={tr(`عرض البطاقة ${i + 1}`, `Show card ${i + 1}`)} aria-current={i === cur} onClick={() => go(i)} />
        ))}
      </div>
    </>
  );
}

export function TypeChip({ type, tr, strong }) {
  return (
    <span className={`mt-tchip${strong ? " st" : ""}`}>
      <Svg d={typeIc(type)} size={13} sw={2.2} />
      {typeTxt(type, tr)}
    </span>
  );
}

// "100 %" in navy, anything else in an amber pill with a warning sign.
export function ShareVal({ v }) {
  if (v === 100)
    return (
      <span className="mt-share num" dir="ltr">
        {fN(v)} %
      </span>
    );
  return (
    <span className="mt-share off num" dir="ltr">
      <Svg d={IC.warn} size={13} sw={2.4} />
      {fN(v)} %
    </span>
  );
}

// Status pills (design .badge): tone = ok | warn | err | info | mute.
export function Badge({ tone = "mute", children }) {
  return (
    <span className={`mt-badge ${tone}`}>
      <i />
      {children}
    </span>
  );
}

export function Alert({ tone = "info", icon, title, children, className = "" }) {
  return (
    <div className={`mt-alert ${tone} ${className}`} role={tone === "err" ? "alert" : undefined}>
      <Svg d={icon || (tone === "info" ? IC.info : tone === "ok" ? IC.check : IC.warn)} size={18} />
      <div>
        {title && <b>{title}</b>}
        {children}
      </div>
    </div>
  );
}

export function Spin() {
  return <span className="mt-spin" aria-hidden="true" />;
}

export function Skel({ w = "100%", h = 14, r = 6, style }) {
  return <span className="mt-skel" style={{ width: w, height: h, borderRadius: r, ...style }} aria-hidden="true" />;
}

// Empty / no match / error block inside a card.
export function Empty({ icon, title, msg, action, big }) {
  return (
    <div className={`mt-empty${big ? " big" : ""}`}>
      <span className="mt-empty-ic" aria-hidden="true">
        <Svg d={icon} size={big ? 26 : 24} />
      </span>
      <span className="mt-empty-t">{title}</span>
      {msg && <span className="mt-empty-b">{msg}</span>}
      {action}
    </div>
  );
}

// A button: kind = primary | outline | ghost | danger, size sm.
export function Btn({ kind = "primary", sm, icon, children, loading, className = "", ...rest }) {
  return (
    <button type="button" className={`mt-btn ${kind}${sm ? " sm" : ""} ${className}`} disabled={loading || rest.disabled} aria-busy={loading || undefined} {...rest}>
      {loading ? <Spin /> : icon ? <Svg d={icon} size={sm ? 16 : 18} /> : null}
      {children}
    </button>
  );
}

// A modal window (design: navy scrim, white box, 2px hairlines, sunken footer).
// Full-screen sheet on phones. Escape and the scrim close it unless busy.
export function Dialog({ id, title, sub, lead, width = 640, onClose, busy, footer, children, alert, bodyClass = "", closeLabel = "Close" }) {
  const box = useRef(null);
  const live = useRef({ onClose, busy });
  live.current = { onClose, busy };
  useEffect(() => {
    const prev = document.activeElement;
    const key = (e) => {
      if (e.key === "Escape" && !live.current.busy && !document.querySelector(".mt-pop")) live.current.onClose();
      if (e.key === "Tab" && box.current) {
        const f = box.current.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    const html = document.documentElement;
    const was = html.style.overflow;
    html.style.overflow = "hidden";
    if (box.current && !box.current.contains(document.activeElement)) box.current.focus();
    return () => {
      document.removeEventListener("keydown", key);
      html.style.overflow = was;
      if (prev && prev.focus) prev.focus();
    };
  }, []);
  return (
    <div className="mt-ovl" onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <div className="mt-sheet" role={alert ? "alertdialog" : "dialog"} aria-modal="true" aria-labelledby={`${id}-title`} ref={box} tabIndex={-1} style={{ width }}>
        <div className="mt-sh">
          <div className="mt-sh-l">
            {lead}
            <div className="mt-sh-t">
              <h2 id={`${id}-title`}>{title}</h2>
              {sub && <span className="num">{sub}</span>}
            </div>
          </div>
          <button type="button" className="mt-x" onClick={onClose} disabled={busy} aria-label={closeLabel} title={closeLabel}>
            <Svg d={IC.close} size={20} />
          </button>
        </div>
        <div className={`mt-sb ${bodyClass}`}>{children}</div>
        {footer && <div className="mt-mf">{footer}</div>}
      </div>
    </div>
  );
}

// A popover fixed under its anchor (design [data-pop]); closes on an outside
// press, Escape, or when the page scrolls.
export function Pop({ anchor, end, dir, width = 240, onClose, label, role = "dialog", children, className = "" }) {
  const ref = useRef(null);
  const [pos, setPos] = useState(null);
  const close = useRef(onClose);
  close.current = onClose;
  useLayoutEffect(() => {
    if (!anchor) return;
    const r = anchor.getBoundingClientRect();
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const w = Math.min(Math.max(width, r.width), vw - 16);
    const atEnd = dir === "rtl" ? !end : end;
    let left = atEnd ? r.right - w : r.left;
    left = Math.max(8, Math.min(left, vw - w - 8));
    setPos({ top: r.bottom + 8, left, width: w });
  }, [anchor, end, dir, width]);
  useEffect(() => {
    const out = (e) => {
      if (ref.current && ref.current.contains(e.target)) return;
      if (anchor && anchor.contains(e.target)) return;
      close.current();
    };
    const key = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close.current();
        anchor && anchor.focus && anchor.focus();
      }
    };
    const scroll = (e) => {
      if (ref.current && e.target && ref.current.contains(e.target)) return;
      close.current();
    };
    const resize = () => close.current();
    document.addEventListener("pointerdown", out, true);
    document.addEventListener("keydown", key, true);
    window.addEventListener("scroll", scroll, true);
    window.addEventListener("resize", resize);
    return () => {
      document.removeEventListener("pointerdown", out, true);
      document.removeEventListener("keydown", key, true);
      window.removeEventListener("scroll", scroll, true);
      window.removeEventListener("resize", resize);
    };
  }, [anchor]);
  return (
    <div ref={ref} className={`mt-pop ${className}`} role={role} aria-label={label} style={pos ? { top: pos.top, left: pos.left, minWidth: pos.width } : { top: 0, left: 0, visibility: "hidden" }}>
      {children}
    </div>
  );
}

// A radio-style option row in a popover.
export function Opt({ on, label, n, onPick }) {
  return (
    <button type="button" className="mt-ho" role="menuitemradio" aria-checked={!!on} onClick={onPick}>
      <span className={`mt-radio${on ? " on" : ""}`} aria-hidden="true" />
      {label}
      {n != null && <span className="n num">{n}</span>}
    </button>
  );
}

// Initials for the tenant avatar in the Units tab.
export function initials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return "—";
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}
