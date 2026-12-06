// Small Warba Design System pieces the checkout needs, ported from the DS
// bundle (src/design/Property Management Dashboard/_ds/…/_ds_bundle.js) and
// from co/parts.jsx. Buttons, checkbox, alert, spinner and logo are shared
// with the auth screens (../auth/flow/ds).
import React from "react";
import icons from "./icons";
import { useLang } from "../auth/flow/lang";
import { kd, fmtDate, fmtDateTime } from "./model";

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
      style={style}
      dangerouslySetInnerHTML={{ __html: d.body }}
      {...rest}
    />
  );
}

// Line glyphs drawn for the checkout (not in the DS icon set).
const XI = {
  check: '<path d="M5 12.5l4.2 4.2L19 7" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  x: '<path d="M7 7l10 10M17 7 7 17" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  clock: '<circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="2.2"/><path d="M12 8v4.5l3 2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5" stroke="currentColor" stroke-width="1.7"/>',
  globe: '<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.6"/><path d="M3.5 12h17M12 3.5c2.3 2.4 3.4 5.2 3.4 8.5s-1.1 6.1-3.4 8.5c-2.3-2.4-3.4-5.2-3.4-8.5S9.7 5.9 12 3.5Z" stroke="currentColor" stroke-width="1.6"/>',
  apple: '<path fill="currentColor" d="M16.37 12.6c-.02-2.3 1.88-3.4 1.97-3.46-1.07-1.57-2.74-1.78-3.33-1.8-1.42-.14-2.77.83-3.49.83-.72 0-1.83-.81-3.01-.79-1.55.02-2.98.9-3.78 2.29-1.61 2.8-.41 6.94 1.16 9.21.77 1.11 1.68 2.36 2.88 2.31 1.16-.05 1.6-.75 3-.75s1.79.75 3.01.73c1.24-.02 2.03-1.13 2.79-2.25.88-1.29 1.24-2.53 1.26-2.6-.03-.01-2.42-.93-2.46-3.72ZM14.08 5.84c.64-.77 1.07-1.85.95-2.92-.92.04-2.03.61-2.69 1.38-.59.68-1.11 1.78-.97 2.83 1.02.08 2.07-.52 2.71-1.29Z"/>',
};
export const X = ({ name, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" dangerouslySetInnerHTML={{ __html: XI[name] }} />
);

export const Ltr = ({ children, className }) => (
  <bdi dir="ltr" className={"num " + (className || "")}>
    {children}
  </bdi>
);

export function Money({ v, className, minus }) {
  const { tr } = useLang();
  return (
    <span className={"co-money " + (className || "")}>
      <Ltr>{(minus ? "−" : "") + kd(v)}</Ltr> <span className="u">{tr("د.ك", "KD")}</span>
    </span>
  );
}

// Dates read right to left in Arabic, so they're isolated as RTL there.
function Dir({ children }) {
  const { en } = useLang();
  return en ? <Ltr>{children}</Ltr> : <bdi dir="rtl" className="num">{children}</bdi>;
}
export function DateText({ d }) {
  const { en } = useLang();
  return <Dir>{fmtDate(d, en)}</Dir>;
}
export function DateTime({ d }) {
  const { en } = useLang();
  return <Dir>{fmtDateTime(d, en)}</Dir>;
}

const BADGE = {
  neutral: ["var(--fill-soft)", "var(--text-muted)", "var(--raisin-60)"],
  success: ["var(--success-tint)", "var(--success-fg)", "var(--success)"],
  warning: ["var(--warning-tint)", "var(--warning-fg)", "var(--warning)"],
  danger: ["var(--error-tint)", "var(--error-fg)", "var(--error)"],
  info: ["var(--info-tint)", "var(--info)", "var(--info)"],
};
export function Badge({ tone = "neutral", dot = true, children }) {
  const [bg, fg, dc] = BADGE[tone] || BADGE.neutral;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        padding: "4px 10px",
        borderRadius: "var(--radius-xs)",
        background: bg,
        color: fg,
        fontSize: "var(--fs-body-sm)",
        fontWeight: "var(--weight-bold)",
        lineHeight: 1.3,
        whiteSpace: "nowrap",
      }}
    >
      {dot && <span style={{ width: 7, height: 7, borderRadius: "50%", background: dc, flex: "none" }} />}
      {children}
    </span>
  );
}

export function Tag({ selected = false, children }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "5px 10px",
        borderRadius: "var(--radius-xs)",
        background: selected ? "var(--accent-soft)" : "var(--fill-soft)",
        boxShadow: `inset 0 0 0 1px ${selected ? "var(--camel-40)" : "var(--hairline)"}`,
        color: selected ? "var(--accent-press)" : "var(--text-body)",
        fontSize: "var(--fs-caption)",
        fontWeight: "var(--weight-bold)",
        lineHeight: 1.3,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
}

// Underline tabs. Each item: { key, label, icon, count }.
export function Tabs({ items, active, onSelect, label }) {
  return (
    <div role="tablist" aria-label={label} style={{ display: "inline-flex", gap: 24 }}>
      {items.map((it) => {
        const a = it.key === active;
        return (
          <button
            key={it.key}
            type="button"
            role="tab"
            aria-selected={a}
            onClick={() => onSelect(it.key)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 7,
              padding: "12px 4px",
              border: "none",
              background: "transparent",
              cursor: "pointer",
              position: "relative",
              font: "inherit",
              fontSize: "var(--fs-body)",
              fontWeight: a ? "var(--weight-bold)" : "var(--weight-medium)",
              color: a ? "var(--text-strong)" : "var(--text-muted)",
            }}
          >
            {it.icon && <Icon name={it.icon} size={17} />}
            {it.label}
            {it.count != null && (
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  padding: "1px 7px",
                  borderRadius: 999,
                  background: a ? "var(--accent-soft)" : "var(--fill-soft)",
                  color: a ? "var(--accent-press)" : "var(--text-muted)",
                }}
              >
                <Ltr>{it.count}</Ltr>
              </span>
            )}
            <span
              aria-hidden="true"
              style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 2, borderRadius: 2, background: a ? "var(--accent)" : "transparent" }}
            />
          </button>
        );
      })}
    </div>
  );
}

export function EmptyState({ icon = "Receipt", title, message, action }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 10, padding: "56px 24px" }}>
      <span
        style={{
          width: 64,
          height: 64,
          borderRadius: "var(--radius-lg)",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--surface-sunken)",
          color: "var(--accent)",
        }}
      >
        <Icon name={icon} size={30} />
      </span>
      {title && <div style={{ fontSize: "var(--fs-h4)", fontWeight: "var(--weight-bold)", color: "var(--text-strong)", marginTop: 4 }}>{title}</div>}
      {message && <div style={{ fontSize: "var(--fs-body-sm)", color: "var(--text-muted)", maxWidth: 320, lineHeight: "var(--lh-normal)" }}>{message}</div>}
      {action && <div style={{ marginTop: 8 }}>{action}</div>}
    </div>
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
      className={"co-copy co-noprint" + (ok ? " ok" : "")}
      aria-label={tr("نسخ", "Copy")}
      title={ok ? tr("تم النسخ", "Copied") : tr("نسخ", "Copy")}
      onClick={go}
    >
      <X name={ok ? "check" : "copy"} size={15} />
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

export const Dl = ({ rows, className, id }) => (
  <dl id={id} className={"co-dl " + (className || "")}>
    {rows.filter(Boolean).map(([k, v]) => (
      <div key={k}>
        <dt>{k}</dt>
        <dd>{v}</dd>
      </div>
    ))}
  </dl>
);
