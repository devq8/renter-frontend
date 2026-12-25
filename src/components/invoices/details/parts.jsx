// Small pieces of the Invoice details page, ported from
// ../mullak_frontend_web/src/design/mullak/InvoiceDetailsBody.dc.html: section cards, label/value
// rows, copy buttons, payment and channel marks. Styles in invoice-details.css
// (scoped under .ivd). Buttons, pills, money and icons come from ../ui.
import React, { useState } from "react";
import icons from "./icons";
import { Ic, P } from "../ui";
import KnetMark from "../../../assets/images/knet-badge.png";
import CardMark from "../../../assets/images/pay-visa.svg";
import AppleMark from "../../../assets/images/pay-applepay.svg";

// The older filled icon set (icons.js), kept for anything still importing it.
export function Icon({ name, size = 18, style, ...rest }) {
  const d = icons[name];
  if (!d) return null;
  return <svg width={size} height={size} viewBox={d.viewBox} fill="none" aria-hidden="true" style={{ display: "block", flex: "none", ...style }} dangerouslySetInnerHTML={{ __html: d.body }} {...rest} />;
}

export const Ltr = ({ children, className = "" }) => (
  <span dir="ltr" className={`num ivd-ltr ${className}`}>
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
      <Ic d={done ? P.tick : P.copy} size={15} className={done ? "ok" : undefined} />
    </button>
  );
}

// White card with a 32px icon square and an 18px title (design `section`).
export function SectionCard({ icon, title, action, children, id, className = "", bodyClass = "" }) {
  return (
    <section id={id} className={`idc ${className}`}>
      <div className="idc-h">
        <span className="idc-ic" aria-hidden="true">
          <Ic d={icon} size={18} />
        </span>
        <h2 className="idc-t">{title}</h2>
        {action && <div className="idc-a">{action}</div>}
      </div>
      <div className={`idc-b ${bodyClass}`}>{children}</div>
    </section>
  );
}

export const Rows = ({ children, className = "" }) => <div className={`rws ${className}`}>{children}</div>;
export function Row({ label, children, sub, subTone, className = "" }) {
  return (
    <div className={`rw ${className}`}>
      <span className="rw-l">{label}</span>
      <span className="rw-v">
        {sub != null ? (
          <span className="rw-st">
            <span className="rw-vt">{children}</span>
            <small className={`num${subTone ? ` ${subTone}` : ""}`}>{sub}</small>
          </span>
        ) : (
          children
        )}
      </span>
    </div>
  );
}

export const Tag = ({ children }) => <span className="ivd-tag">{children}</span>;

// KNET, card, Apple Pay, cash or deposit mark.
const IMAGES = { knet: [KnetMark, "KNET"], card: [CardMark, "Visa / Mastercard"], apple: [AppleMark, "Apple Pay"] };
export function PayMark({ mark, big }) {
  if (!mark) return null;
  if (IMAGES[mark]) return <img className={`pmk${big ? " big" : ""}`} src={IMAGES[mark][0]} alt={IMAGES[mark][1]} />;
  if (mark === "cash" || mark === "deposit")
    return (
      <span className={`pmk-ic${big ? " big" : ""}`} aria-hidden="true">
        <Ic d={mark === "cash" ? "M3.5 6h17a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM12 14.75a2.75 2.75 0 1 0 0-5.5 2.75 2.75 0 0 0 0 5.5z" : P.lock} size={big ? 22 : 14} />
      </span>
    );
  return null;
}

const WA = icons.WhatsApp;
export function WaMark({ size = 16 }) {
  return <svg className="wam" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: WA.body }} />;
}

export function ChannelMark({ id, size = 16 }) {
  if (id === "whatsapp" || id === "wap") return <WaMark size={size} />;
  return <Ic d={id === "sms" ? P.chat : P.mail} size={size} className="chm" />;
}

export function Skel({ w = "100%", h = 14, r = 6 }) {
  return <span className="mk-skel ivd-skel" style={{ width: w, height: h, borderRadius: r }} />;
}
