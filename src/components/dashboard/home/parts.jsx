// Shared display pieces from the Warba design (../mullak_frontend_web/src/design/mullak/Main.dc.html,
// the KPI row on the home dashboard and every list screen): Icon, StatCard and
// the navy card's Warba chevron pattern. Styles live in stat-card.css, imported here
// so every screen that renders a StatCard gets them.
import React, { useId } from "react";
import icons from "./icons";
import "./stat-card.css";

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

// KPI card. `accent` is the navy card (gold figure) that leads a KPI row; the
// others are white cards with a 2px line. `extra` is a short note after the
// unit ("56/62 units"). The props are the same as the old StatCard, so every
// screen keeps calling it the same way.
export function StatCard({
  label,
  value,
  unit,
  icon,
  delta,
  deltaDir = "up",
  accent = false,
  arrow = true,
  iconNode,
  extra,
  className = "",
}) {
  return (
    <div className={`mk-stat${accent ? " navy" : ""}${className ? ` ${className}` : ""}`}>
      <div className="mk-stat-top">
        <span className="mk-stat-lbl">{label}</span>
        <span className="mk-stat-ic">{iconNode || <Icon name={icon} size={20} />}</span>
      </div>
      <div className="mk-stat-val">
        <span className="num mk-stat-v" dir="ltr">
          {value}
        </span>
        {unit ? <span className="mk-stat-u">{unit}</span> : null}
        {extra ? <span className="num mk-stat-x">{extra}</span> : null}
      </div>
      {delta != null && (
        <div className="mk-stat-d" data-dir={deltaDir === "down" ? "down" : "up"}>
          {arrow && <Icon name={deltaDir === "down" ? "ArrowDown" : "ArrowUp"} size={15} />}
          <span className="num">{delta}</span>
        </div>
      )}
    </div>
  );
}

// The navy card's "skyline" of rounded bars, at its bottom end. Render it
// right after <StatCard accent> inside a position:relative wrapper (.wh-stat).
// The name is kept from the old chevron pattern so the screens need no change.
export function ChevronPattern() {
  const id = `mk-sky-${useId().replace(/:/g, "")}`;
  return (
    <svg className="mk-sky" aria-hidden="true" data-chev>
      <defs>
        <pattern id={id} width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M24 4 L42 22 L35 29 L24 18 L13 29 L6 22 Z" fill="#BD9A5F" />
          <path d="M24 30 L31 37 L24 44 L17 37 Z" fill="#BD9A5F" />
        </pattern>
        {/* Fades in from the text side, as in the Warba design. */}
        <linearGradient id={id + "g"} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id={id + "m"}>
          <rect width="100%" height="100%" fill={`url(#${id + "g"})`} />
        </mask>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} mask={`url(#${id + "m"})`} opacity="0.16" />
    </svg>
  );
}
