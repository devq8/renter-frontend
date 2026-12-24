// Small pieces of the Warba checkout (../mullak_frontend_web/src/design/mullak/CheckoutBody.dc.html):
// line icons, money, dates, status tags, payment-method marks, copyable
// references and the centred state card.
import React from "react";
import { useLang } from "../auth/flow/lang";
import { kd, fmtDate, fmtDateTime, INVOICE_STATUS } from "./model";
import KnetBadge from "../../assets/images/knet-badge.png";
import VisaMark from "../../assets/images/pay-visa.svg";
import AppleMark from "../../assets/images/pay-applepay.svg";

// Stroke icons drawn in the design (24×24, round caps).
export const P = {
  globe: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z",
  receipt: "M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6",
  list: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01",
  building: "M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6M9 10h.01M15 10h.01",
  check: "M20 6L9 17l-5-5",
  x: "M18 6L6 18M6 6l12 12",
  xCircle: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM15 9l-6 6M9 9l6 6",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2",
  lock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4",
  checkSquare: "M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11",
  rent: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10",
  water: "M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z",
  electricity: "M13 2L3 14h9l-1 8 10-12h-9l1-8z",
  fee: "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94z",
  filter: "M3 5h18l-7 8.5V19l-4 2v-7.5L3 5z",
  sort: "M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4",
  lines: "M3 6h18M6 12h12M10 18h4",
  caretDown: "M6 9l6 6 6-6",
  caretUp: "M18 15l-6-6-6 6",
  chevRight: "M9 18l6-6-6-6",
  chevLeft: "M15 18l-6-6 6-6",
  search: "M21 21l-4.35-4.35M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z",
  link: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71",
  print: "M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z",
  download: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
};

export const Svg = ({ name, size = 20, w = 2, className }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={w}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <path d={P[name] || name} />
  </svg>
);

export const Ltr = ({ children, className }) => (
  <bdi dir="ltr" className={"num " + (className || "")}>
    {children}
  </bdi>
);

// "KD 350.000" in English, "350.000 د.ك" in Arabic (the unit is reordered in CSS).
export function Money({ v, className, minus }) {
  const { tr } = useLang();
  return (
    <span className={"co-kd num " + (className || "")}>
      <bdi dir="ltr">{(minus ? "−" : "") + kd(v)}</bdi> <span className="u">{tr("د.ك", "KD")}</span>
    </span>
  );
}

// Dates read right to left in Arabic, so they're isolated as RTL there.
function Dir({ children }) {
  const { en } = useLang();
  return en ? (
    <Ltr>{children}</Ltr>
  ) : (
    <bdi dir="rtl" className="num">
      {children}
    </bdi>
  );
}
export function DateText({ d }) {
  const { en } = useLang();
  return <Dir>{fmtDate(d, en)}</Dir>;
}
export function DateTime({ d }) {
  const { en } = useLang();
  return <Dir>{fmtDateTime(d, en)}</Dir>;
}

// Pill tag. tone: neutral | info | success | warning | danger.
export const Tag = ({ tone = "neutral", children }) => <span className={"co-tag t-" + tone}>{children}</span>;

export function StatusTag({ status }) {
  const { en } = useLang();
  const x = INVOICE_STATUS[status];
  if (!x) return status ? <Tag>{status}</Tag> : null;
  return <Tag tone={x[0]}>{en ? x[2] : x[1]}</Tag>;
}

// A payment's state (model.payState): ok | wait | bad.
export function PayStatus({ state }) {
  const { tr } = useLang();
  if (state === "ok") return <Tag tone="success">{tr("مدفوعة", "Paid")}</Tag>;
  if (state === "wait") return <Tag tone="warning">{tr("قيد التأكيد", "Confirming")}</Tag>;
  return <Tag tone="danger">{tr("فشلت", "Failed")}</Tag>;
}

const MARKS = { KNET: KnetBadge, CREDITCARD: VisaMark, APPLE_PAY: AppleMark, APPLEPAY: AppleMark };
// The payment method's logo in a small white box; nothing for methods without one.
export function PayMark({ method }) {
  const key = String(method || "").toUpperCase();
  const src = MARKS[key];
  if (!src) return null;
  return (
    <span className={"co-mark m-" + key.toLowerCase()} aria-hidden="true">
      <img src={src} alt="" />
    </span>
  );
}

export const Spinner = ({ size = 18, className }) => (
  <span className={"co-spin " + (className || "")} style={{ width: size, height: size }} aria-hidden="true" />
);

export function Alert({ tone = "info", icon, title, children, role }) {
  const ic = icon || { info: "info", danger: "xCircle", warning: "clock", success: "check" }[tone];
  return (
    <div className={"co-alert t-" + tone} role={role || (tone === "danger" ? "alert" : "status")}>
      <Svg name={ic} size={18} />
      <div className="co-alert-tx">
        {title && <b>{title}</b>}
        {children && <span>{children}</span>}
      </div>
    </div>
  );
}

// The centred card for a whole-page state: loading, not found, done, bad link…
// tone colours the icon circle: neutral | info | success | danger.
export function StateCard({ icon, tone = "neutral", title, text, action, busy, wide }) {
  return (
    <section className={"co-card co-state" + (wide ? " wide" : "")} role={busy ? "status" : undefined} aria-busy={busy || undefined}>
      {busy ? (
        <span className="co-state-spin" aria-hidden="true" />
      ) : (
        <span className={"co-state-ic t-" + tone} aria-hidden="true">
          <Svg name={icon} size={30} w={2.2} />
        </span>
      )}
      <h1>{title}</h1>
      {text && <p>{text}</p>}
      {action && <div className="co-state-act">{action}</div>}
    </section>
  );
}

export function Copy({ v }) {
  const { tr } = useLang();
  const [ok, setOk] = React.useState(false);
  React.useEffect(() => {
    if (!ok) return undefined;
    const t = setTimeout(() => setOk(false), 1400);
    return () => clearTimeout(t);
  }, [ok]);
  const go = () => {
    try {
      if (navigator.clipboard) navigator.clipboard.writeText(v);
    } catch (e) {}
    setOk(true);
  };
  return (
    <button
      type="button"
      className={"co-btn gh co-copy co-noprint" + (ok ? " ok" : "")}
      aria-label={tr("نسخ", "Copy")}
      title={ok ? tr("تم النسخ", "Copied") : tr("نسخ", "Copy")}
      onClick={go}
    >
      <Svg name={ok ? "check" : "copy"} size={14} />
    </button>
  );
}

// Reference numbers with a copy button each; empty ones are left out.
export function Refs({ rows }) {
  return (
    <dl className="co-refs">
      {rows
        .filter((r) => r[1])
        .map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>
              <Ltr className="co-ref">{v}</Ltr>
              <Copy v={v} />
            </dd>
          </div>
        ))}
    </dl>
  );
}
