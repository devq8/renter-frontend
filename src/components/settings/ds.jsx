// Switch, Select and Radio from the Warba Design System bundle
// (src/design/Property Management Dashboard/_ds/_ds_bundle.js), as the Settings
// page uses them.
import React, { useState } from "react";

export function Switch({ checked = false, onChange, label, disabled = false, size = "md", id, style, ...rest }) {
  const d = size === "sm" ? { w: 36, h: 20, k: 14 } : { w: 44, h: 24, k: 18 };
  return (
    <label htmlFor={id} style={{ display: "inline-flex", alignItems: "center", gap: 10, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.5 : 1, position: "relative", ...style }}>
      <input id={id} type="checkbox" role="switch" checked={checked} onChange={onChange} disabled={disabled} {...rest} style={{ position: "absolute", opacity: 0, width: 0, height: 0 }} />
      <span
        style={{
          width: d.w, height: d.h, flex: "none", borderRadius: 999, boxSizing: "border-box",
          background: checked ? "var(--accent)" : "var(--raisin-40, #c8c9cc)", padding: 3, display: "inline-flex", alignItems: "center",
          justifyContent: checked ? "flex-end" : "flex-start", transition: "background var(--duration) var(--ease-standard)",
        }}
      >
        <span style={{ width: d.k, height: d.k, borderRadius: "50%", background: "#fff", boxShadow: "0 1px 2px rgb(60 72 88 / 0.3)" }} />
      </span>
      {label && <span style={{ fontSize: "var(--fs-body)", color: "var(--text-body)" }}>{label}</span>}
    </label>
  );
}

export function Select({ options = [], size = "md", disabled = false, id, value, onChange, style, ...rest }) {
  const [focus, setFocus] = useState(false);
  const h = { sm: 36, md: 44, lg: 52 }[size] || 44;
  return (
    <span style={{ position: "relative", display: "inline-flex", alignItems: "center", ...style }}>
      <select
        id={id}
        value={value}
        onChange={onChange}
        disabled={disabled}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        {...rest}
        style={{
          appearance: "none", WebkitAppearance: "none", height: h, paddingBlock: 0, paddingInlineStart: 12, paddingInlineEnd: 34,
          background: disabled ? "var(--surface-sunken)" : "var(--surface-card)",
          border: `var(--border-width, 1px) solid ${focus ? "var(--border-focus)" : "var(--border-hairline)"}`,
          borderRadius: "var(--radius-sm)", boxShadow: focus ? "0 0 0 3px var(--ring-focus)" : "none",
          fontFamily: "inherit", fontSize: "var(--fs-body-sm)", color: "var(--text-body)", cursor: disabled ? "not-allowed" : "pointer",
        }}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" style={{ position: "absolute", insetInlineEnd: 10, pointerEvents: "none", color: "var(--text-muted)" }}>
        <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export function Radio({ checked = false, onChange, label, name, value, disabled = false, id, style }) {
  return (
    <label htmlFor={id} style={{ display: "inline-flex", alignItems: "center", gap: 10, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.5 : 1, position: "relative", ...style }}>
      <input id={id} type="radio" name={name} value={value} checked={checked} onChange={onChange} disabled={disabled} style={{ position: "absolute", opacity: 0, width: 0, height: 0 }} />
      <span
        style={{
          width: 18, height: 18, flex: "none", display: "inline-flex", alignItems: "center", justifyContent: "center", borderRadius: "50%",
          background: "var(--surface-card)", boxShadow: checked ? "inset 0 0 0 1.5px var(--accent)" : "inset 0 0 0 1.5px var(--text-strong)",
        }}
      >
        {checked && <span style={{ width: 9, height: 9, borderRadius: "50%", background: "var(--accent)" }} />}
      </span>
      {label && <span style={{ fontSize: "var(--fs-body)", color: "var(--text-body)" }}>{label}</span>}
    </label>
  );
}
