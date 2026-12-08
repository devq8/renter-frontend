// Small pieces of the Payments page (design pay/app.jsx: PStatus, PMethod,
// Money). Styles in payments.css; badge styles shared with the properties page.
import React from "react";
import icons from "./icons";
import KnetMark from "../../assets/images/knet.png";
import CardMark from "../../assets/images/visa.png";
import { X } from "../checkout/ui";

export function Icon({ name, size = 20, style, ...rest }) {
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

export function Badge({ tone, children }) {
  return (
    <span className={`wp-badge ${tone}`}>
      <i />
      {children}
    </span>
  );
}

export function Money({ value, unit, className = "", strong }) {
  return (
    <span className={`num wpay-money${strong ? " strong" : ""} ${className}`}>
      <span dir="ltr">{value}</span> {unit}
    </span>
  );
}

const IMAGES = { knet: KnetMark, card: CardMark };

export function MethodMark({ mark }) {
  if (IMAGES[mark])
    return (
      <span className="wpay-pm-ic">
        <img src={IMAGES[mark]} alt="" />
      </span>
    );
  if (mark === "apple")
    return (
      <span className="wpay-pm-ic apple" aria-hidden="true">
        <X name="apple" size={15} />
      </span>
    );
  if (mark === "deposit")
    return (
      <span className="wpay-pm-ic dep" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
          <rect x="4.5" y="10.5" width="15" height="10" rx="1.5" />
          <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
        </svg>
      </span>
    );
  if (mark === "cash")
    return (
      <span className="wpay-pm-ic cash" aria-hidden="true">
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
    <span className="wpay-pm">
      {mark && <MethodMark mark={row.mark} />}
      <span>{row.methodTxt}</span>
    </span>
  );
}
