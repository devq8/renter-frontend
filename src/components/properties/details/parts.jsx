// Small design system pieces used by the property details page and its
// modals (Icon, Badge, Card, Field, Select, Tabs, Avatar). Styles live in
// property-details.css (Warba: ../mullak_frontend_web/src/design/mullak/PropertyDetailsBody.dc.html).
import React from "react";
import icons from "./icons";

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
      style={{ display: "block", flexShrink: 0, ...style }}
      dangerouslySetInnerHTML={{ __html: d.body }}
      {...rest}
    />
  );
}

export function Badge({ tone = "neutral", children }) {
  return (
    <span className={`pd-badge ${tone}`}>
      <i />
      {children}
    </span>
  );
}

export function Card({ title, subtitle, children, style, bodyClass }) {
  return (
    <div className="pd-card" style={style}>
      {title && (
        <div className="pd-card-h">
          <span className="pd-card-t">{title}</span>
          {subtitle && <span className="pd-card-s">{subtitle}</span>}
        </div>
      )}
      <div className={bodyClass ? `pd-card-b ${bodyClass}` : "pd-card-b"}>{children}</div>
    </div>
  );
}

export function Field({ label, required, hint, error, htmlFor, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
      {label && (
        <label className="pd-label" htmlFor={htmlFor}>
          {label}
          {required && <span className="req">*</span>}
        </label>
      )}
      {children}
      {(error || hint) && <span className={`pd-hint${error ? " err" : ""}`}>{error || hint}</span>}
    </div>
  );
}

export function Select({ options = [], placeholder, value, ...rest }) {
  return (
    <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
      <select className="pd-select" value={value} style={{ color: value ? undefined : "var(--text-muted)" }} {...rest}>
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {/* Solid overlay hides the native browser arrow regardless of appearance support */}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          insetInlineEnd: "1px",
          top: "1px",
          bottom: "1px",
          width: "36px",
          background: rest.disabled ? "var(--surface-sunken)" : "var(--surface-card)",
          pointerEvents: "none",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon name="CaretDown" size={18} style={{ color: "var(--text-muted)" }} />
      </span>
    </div>
  );
}

export function Tabs({ items, active, onSelect, label }) {
  return (
    <div className="pd-tabs" role="tablist" aria-label={label}>
      {items.map((it) => (
        <button key={it.key} type="button" role="tab" aria-selected={it.key === active} onClick={() => onSelect(it.key)}>
          {it.label}
        </button>
      ))}
    </div>
  );
}

export function Avatar({ name = "", size = 36 }) {
  const initial = [...name.trim()][0] || "";
  return (
    <span className="pd-avatar" style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }} aria-hidden="true">
      {initial.toUpperCase()}
    </span>
  );
}

export function Money({ value, unit, style }) {
  return (
    <span className="num" style={{ whiteSpace: "nowrap", ...style }}>
      <span dir="ltr">{value}</span> {unit}
    </span>
  );
}
