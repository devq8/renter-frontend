// Small pieces of the Payments page, as the design draws them (pay/app.jsx:
// PStatus, PMethod, PAmt; ten/parts.jsx: Money; the Warba DS Badge and Tag).
// Styles in payments.css.
import React, { useCallback, useEffect, useRef, useState } from "react";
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

// Warba DS Badge (components/display/Badge.jsx), with a dot.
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

// Warba DS Tag, selected, with a remove button.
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
