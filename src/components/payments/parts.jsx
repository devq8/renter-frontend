// Small pieces of the Payments page, as the design draws them (pay/app.jsx:
// PStatus, PMethod, PAmt; ten/parts.jsx: Money; the design-system Badge and Tag).
// Styles in payments.css.
import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import icons from "./icons";
import KnetMark from "../../assets/images/knet.png";
import CardMark from "../../assets/images/pay-visa.svg";
import AppleMark from "../../assets/images/pay-applepay.svg";

export function Icon({ name, size = 18, style, ...rest }) {
  const d = icons[name];
  if (!d) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox={d.viewBox}
      fill="none"
      aria-hidden="true"
      style={{ display: "block", flex: "none", ...style }}
      dangerouslySetInnerHTML={{ __html: d.body }}
      {...rest}
    />
  );
}

// Status badge, with a dot.
const TONES = {
  neutral: { bg: "var(--fill-soft)", fg: "var(--text-muted)", dot: "var(--raisin-60)" },
  success: { bg: "var(--success-tint)", fg: "#2F7D1B", dot: "var(--success)" },
  warning: { bg: "var(--warning-tint)", fg: "#9A6A14", dot: "var(--warning)" },
  danger: { bg: "var(--error-tint)", fg: "#B5271C", dot: "var(--error)" },
  info: { bg: "var(--info-tint)", fg: "var(--info)", dot: "var(--info)" },
};
export function Badge({ tone = "neutral", children }) {
  const t = TONES[tone] || TONES.neutral;
  return (
    <span className="ds-badge" style={{ background: t.bg, color: t.fg }}>
      <span className="ds-dot" style={{ background: t.dot }} />
      {children}
    </span>
  );
}

// Filter tag, selected, with a remove button.
export function Tag({ children, onRemove, removeLabel }) {
  return (
    <span className="ds-tag">
      {children}
      <button type="button" aria-label={removeLabel} onClick={onRemove}>
        <Icon name="Close" size={15} />
      </button>
    </span>
  );
}

// ten/parts.jsx Money: "1,250.000 KD".
export const kd = (n) => {
  const [i, f] = (Number(n) || 0).toFixed(3).split(".");
  return `${i.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}.${f}`;
};
export function Money({ v, unit, off }) {
  return (
    <span className={`num money${off ? " off" : ""}`}>
      <span dir="ltr">{kd(v)}</span> {unit}
    </span>
  );
}

const IMAGES = { knet: KnetMark, card: CardMark, apple: AppleMark };

export function MethodMark({ mark }) {
  if (IMAGES[mark])
    return (
      <span className="pm-ic">
        <img src={IMAGES[mark]} alt="" />
      </span>
    );
  if (mark === "deposit")
    return (
      <span className="pm-ic pm-dep" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="currentColor" fillRule="evenodd" d="M7 9.5V7a5 5 0 0 1 10 0v2.5h2.5v12h-15v-12Zm1.75 0h6.5V7a3.25 3.25 0 0 0-6.5 0Z" />
        </svg>
      </span>
    );
  if (mark === "cash")
    return (
      <span className="pm-ic pm-cash" aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
          <rect x="2.5" y="6" width="19" height="12" rx="1.5" />
          <circle cx="12" cy="12" r="2.75" />
        </svg>
      </span>
    );
  return null;
}

export function Method({ row, mark = true }) {
  return (
    <span className="pm">
      {mark && <MethodMark mark={row.mark} />}
      {row.methodTxt}
    </span>
  );
}

// Closing a window: fade the dim out and drop the sheet (payments.css
// .is-closing), then call onClose. Returns [closing, close].
export function useClosing(onClose, ms = 200) {
  const [closing, setClosing] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const close = useCallback(() => {
    if (timer.current) return;
    const reduce = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || process.env.NODE_ENV === "test") return onClose();
    setClosing(true);
    timer.current = setTimeout(onClose, ms);
  }, [onClose, ms]);
  return [closing, close];
}

// The Transfer column (design PTransfer): the transfer date and "Transferred ·
// reference", or a dash with why there is none (model.transferCell).
export function TransferCell({ cell }) {
  if (!cell) return <span className="muted">—</span>;
  return cell.done ? (
    <div className="stack">
      <span className="num strong">{cell.main}</span>
      <small className="num">
        {cell.sub} · <bdi dir="ltr">{cell.refs}</bdi>
      </small>
    </div>
  ) : (
    <div className="stack">
      <span className="muted">—</span>
      {cell.sub && <small>{cell.sub}</small>}
    </div>
  );
}

// ---- Warba design pieces (../mullak_frontend_web/src/design/mullak/PaymentsBody.dc.html and the
// Owner transfer bodies). Styles in payments.css under .pay.py.

// The design's stroke icons (24px grid, stroke 2).
export const DI = {
  receipt: "M4 2v20l3-2 3 2 2-2 2 2 3-2 3 2V2l-3 2-3-2-2 2-2-2-3 2zM8 8h8M8 12h8M8 16h5",
  cal: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
  check: "M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4L12 14.01l-3-3",
  flag: "M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7",
  bank: "M3 21h18M5 21V10M19 21V10M9 21V10M15 21V10M2 10l10-6 10 6z",
  person: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35",
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01",
  alert: "M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2",
  card: "M2 5h20v14H2zM2 10h20M6 15h4",
  pie: "M21.21 15.89A10 10 0 1 1 8 2.83M22 12A10 10 0 0 0 12 2v10z",
  percent: "M19 5L5 19M6.5 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM17.5 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  download: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3",
  funnel: "M3 5h18l-7 8.5V19l-4 2v-7.5L3 5Z",
  close: "M18 6L6 18M6 6l12 12",
  home: "M3 10l9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10",
  drop: "M12 2.7l5.7 5.6a8 8 0 1 1-11.4 0z",
  bolt: "M13 2L3 14h9l-1 8 10-12h-9z",
};
export function DIcon({ name, size = 20, sw = 2 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}>
      <path d={DI[name] || name} />
    </svg>
  );
}

// The design's status pill: a dot and the label (tones: success, warning,
// danger, info, neutral).
export function Pill({ tone = "neutral", children }) {
  return (
    <span className={`pill t-${tone}`}>
      <span className="pill-d" aria-hidden="true" />
      {children}
    </span>
  );
}

export const Spin = () => <span className="mk-spin" aria-hidden="true" />;

// An amount and its currency, spread across a table cell (design .kdp: "KD"
// leads in English, follows in Arabic).
export function Amt({ txt, unit }) {
  return (
    <span className="kdp num">
      <span>{txt}</span>
      <span>{unit}</span>
    </span>
  );
}

// A KPI card. `navy`: the first, dark card with the Warba chevron pattern and a gold
// value. `tone` colours the line under the value (info, success, danger,
// warning, muted); `warn` colours the value amber.
export function Kpi({ navy, label, value, unit, icon, delta, tone, warn }) {
  const pid = `sky${useId().replace(/:/g, "")}`;
  return (
    <div className={`kpi${navy ? " navy" : ""}`}>
      {navy && (
        <svg className="kpi-sky" aria-hidden="true" data-chev>
          <defs>
            <pattern id={pid} width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M24 4 L42 22 L35 29 L24 18 L13 29 L6 22 Z" fill="#BD9A5F" />
              <path d="M24 30 L31 37 L24 44 L17 37 Z" fill="#BD9A5F" />
            </pattern>
            {/* Fades in from the text side, as in the Warba design. */}
            <linearGradient id={pid + "g"} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
              <stop offset="1" stopColor="#fff" stopOpacity="1" />
            </linearGradient>
            <mask id={pid + "m"}>
              <rect width="100%" height="100%" fill={`url(#${pid + "g"})`} />
            </mask>
          </defs>
          <rect className="kpi-fill" width="100%" height="100%" fill={`url(#${pid})`} mask={`url(#${pid + "m"})`} opacity="0.16" />
        </svg>
      )}
      <div className="kpi-h">
        <span className="kpi-l">{label}</span>
        <span className="kpi-ic">
          <DIcon name={icon} />
        </span>
      </div>
      <div className="kpi-v">
        <span className={`num${warn ? " warn" : ""}`} dir="ltr">
          {value}
        </span>
        <span className="kpi-u">{unit}</span>
      </div>
      {delta ? <div className={`kpi-d num${tone ? ` t-${tone}` : ""}`}>{delta}</div> : null}
    </div>
  );
}

// The loading stand-in for a row of KPI cards.
export const KpiSkeleton = () => (
  <div className="stats" aria-hidden="true">
    {[0, 1, 2, 3].map((i) => (
      <span key={i} className="skel kpi-sk" />
    ))}
  </div>
);

// The design's header / footer buttons: pri (navy), out (outlined), ghost.
export function Btn({ kind = "pri", sm, loading, disabled, children, className = "", ...rest }) {
  return (
    <button type="button" className={`np-btn ${kind}${sm ? " sm" : ""} ${className}`} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading && <Spin />}
      {children}
    </button>
  );
}

// The design's tinted note: icon, title and text (tones: danger, warning, info).
export function Note({ tone = "info", title, children, action }) {
  const icon = tone === "danger" || tone === "warning" ? "alert" : "info";
  return (
    <div className={`py-note t-${tone}`} role={tone === "danger" ? "alert" : "status"}>
      <DIcon name={icon} size={18} />
      <div className="py-note-b">
        {title && <b>{title}</b>}
        {children && <span>{children}</span>}
      </div>
      {action}
    </div>
  );
}

// The design's three layouts: phone < 640px, tablet < 1024px (its @container
// mk rules at 639 and 1023).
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
