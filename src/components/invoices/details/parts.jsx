// Small pieces of the Invoice details page (design inv/parts.jsx): icons, money,
// cards and rows, copy buttons, payment and channel marks.
import React, { useState } from "react";
import icons from "./icons";
import { MethodMark } from "../../payments/parts";
import { kd } from "../../payments/parts";

export function Icon({ name, size = 18, style, ...rest }) {
  const d = icons[name];
  if (!d) return null;
  return <svg width={size} height={size} viewBox={d.viewBox} fill="none" aria-hidden="true" style={{ display: "block", flex: "none", ...style }} dangerouslySetInnerHTML={{ __html: d.body }} {...rest} />;
}

export function Money({ v, size, weight = 700, unitSize, strike, style, noUnit, unit }) {
  return (
    <span className="num" style={{ fontWeight: weight, fontSize: size, whiteSpace: "nowrap", ...style }}>
      <span dir="ltr" style={{ textDecoration: strike ? "line-through" : "none" }}>
        {kd(v)}
      </span>
      {!noUnit && <span style={{ fontSize: unitSize || "0.72em", fontWeight: 500, marginInlineStart: "0.3em", color: "var(--text-muted)", display: "inline-block" }}>{unit}</span>}
    </span>
  );
}

export const Ltr = ({ children, style }) => (
  <span dir="ltr" className="num" style={{ unicodeBidi: "isolate", display: "inline-block", ...style }}>
    {children}
  </span>
);

export function CopyBtn({ text, label, tr }) {
  const [done, setDone] = useState(false);
  const l = label || tr("نسخ", "Copy");
  return (
    <button
      type="button"
      className="copyb"
      aria-label={l}
      title={done ? tr("نُسخ", "Copied") : l}
      onClick={(e) => {
        e.stopPropagation();
        if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
        setDone(true);
        setTimeout(() => setDone(false), 1400);
      }}
    >
      {done ? <Icon name="Check" size={15} style={{ color: "var(--success)" }} /> : <Icon name="Copy" size={15} />}
    </button>
  );
}

export function SectionCard({ icon, title, action, children, id, bodyStyle, className = "" }) {
  return (
    <div id={id} className={`sc ${className}`}>
      <div className="sc-h" style={{ padding: "24px 28px 0" }}>
        <span className="sc-ic">
          <Icon name={icon} size={18} />
        </span>
        <h2 className="sc-t">{title}</h2>
        {action && <div style={{ marginInlineStart: "auto", display: "flex", alignItems: "center", gap: 8 }}>{action}</div>}
      </div>
      <div className="sc-b" style={{ padding: "16px 28px 28px", ...bodyStyle }}>
        {children}
      </div>
    </div>
  );
}

export const Rows = ({ children }) => <div className="rows">{children}</div>;
export function Row({ label, children, mono }) {
  return (
    <div className="row">
      <span className="row-l">{label}</span>
      <span className={`row-v${mono ? " mono" : ""}`}>{children}</span>
    </div>
  );
}

export function TextLink({ children, icon, iconEnd, onClick, href, to, Link }) {
  const inner = (
    <>
      {icon && <Icon name={icon} size={15} />}
      <span>{children}</span>
      {iconEnd && <Icon name={iconEnd} size={14} />}
    </>
  );
  if (to && Link)
    return (
      <Link to={to} className="tl">
        {inner}
      </Link>
    );
  return (
    <a
      href={href || "#"}
      className="tl"
      target={href ? "_blank" : undefined}
      rel={href ? "noopener noreferrer" : undefined}
      onClick={(e) => {
        if (!href) e.preventDefault();
        onClick && onClick(e);
      }}
    >
      {inner}
    </a>
  );
}

export const Tag = ({ children }) => <span className="tag">{children}</span>;

// KNET, card, Apple Pay, cash or deposit mark (payments/parts.jsx MethodMark).
export function PayMark({ mark }) {
  return mark ? <MethodMark mark={mark} /> : null;
}

const WA = icons.WhatsApp;
export function ChannelMark({ id, size = 16 }) {
  if (id === "whatsapp" || id === "wap")
    return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ flex: "none", color: "#25D366" }} dangerouslySetInnerHTML={{ __html: WA.body }} />;
  return <Icon name={id === "sms" ? "ChatBubble" : "Mail"} size={size} style={{ color: "var(--text-muted)" }} />;
}

export function Skel({ w = "100%", h = 14, r = 4, style }) {
  return <span className="skel" style={{ width: w, height: h, borderRadius: r, display: "block", ...style }} />;
}
