// Pieces of the Warba design system shared by the home dashboard and the
// properties page (src/design/project/warba/ds: Icon, StatCard).
import React from "react";
import icons from "./icons";

export function Icon({ name, size = 20, ...rest }) {
  const d = icons[name];
  if (!d) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox={d.viewBox}
      fill="none"
      aria-hidden="true"
      style={{ display: "block" }}
      dangerouslySetInnerHTML={{ __html: d.body }}
      {...rest}
    />
  );
}

// Design system StatCard (components/display/StatCard.jsx).
export function StatCard({ label, value, unit, icon, delta, deltaDir = "up", accent = false, arrow = true, iconNode }) {
  return (
    <div
      style={{
        background: accent ? "var(--surface-inverse)" : "var(--surface-card)",
        border: `var(--border-width) solid ${accent ? "transparent" : "var(--border-hairline)"}`,
        borderRadius: "var(--radius-lg)",
        boxShadow: "var(--elevation-card)",
        padding: 20,
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span
          style={{
            fontSize: "var(--fs-caption)",
            fontWeight: "var(--weight-bold)",
            letterSpacing: "var(--ls-overline)",
            textTransform: "uppercase",
            color: accent ? "var(--camel-60)" : "var(--text-muted)",
          }}
        >
          {label}
        </span>
        <span
          style={{
            width: 36,
            height: 36,
            borderRadius: "var(--radius-sm)",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            background: accent ? "rgba(255,255,255,0.08)" : "var(--accent-soft)",
            color: accent ? "var(--camel-60)" : "var(--accent-press)",
          }}
        >
          {iconNode || <Icon name={icon} size={20} />}
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <span
          className="num"
          dir="ltr"
          style={{
            fontSize: 34,
            fontWeight: "var(--weight-heavy)",
            lineHeight: 1,
            letterSpacing: "var(--ls-tight)",
            color: accent ? "#fff" : "var(--text-strong)",
          }}
        >
          {value}
        </span>
        <span
          style={{
            fontSize: "var(--fs-body)",
            fontWeight: "var(--weight-medium)",
            color: accent ? "var(--camel-60)" : "var(--text-muted)",
          }}
        >
          {unit}
        </span>
      </div>
      {delta != null && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            fontSize: "var(--fs-body-sm)",
            fontWeight: "var(--weight-medium)",
            color: deltaDir === "up" ? "var(--success)" : "var(--error)",
          }}
        >
          {arrow && <Icon name={deltaDir === "up" ? "ArrowUp" : "ArrowDown"} size={15} />}
          <span>{delta}</span>
        </div>
      )}
    </div>
  );
}

// Faded chevron pattern over the accent stat card.
export function ChevronPattern({ en }) {
  return (
    <svg
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        opacity: 0.16,
        borderRadius: 14,
      }}
    >
      <defs>
        <pattern id="wchev" width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M24 4 L42 22 L35 29 L24 18 L13 29 L6 22 Z" fill="#bd9a5f" />
          <path d="M24 30 L31 37 L24 44 L17 37 Z" fill="#bd9a5f" />
        </pattern>
        <linearGradient id="wfade" x1={en ? 0 : 1} x2={en ? 1 : 0} y1="0" y2="0">
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id="wmask">
          <rect width="100%" height="100%" fill="url(#wfade)" />
        </mask>
      </defs>
      <rect width="100%" height="100%" fill="url(#wchev)" mask="url(#wmask)" />
    </svg>
  );
}
