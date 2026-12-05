// Warba Design System components used by the auth screens, ported from the
// Claude Design bundle (src/design/project/_ds/.../_ds_bundle.js). Styling is
// inline and reads the tokens in src/assets/warba/tokens.css.
import React from "react";
import icons from "./icons";
import logoArColor from "../../../assets/warba/logos/logo-ar-color-h.png";
import logoEnColor from "../../../assets/warba/logos/logo-en-color-h.png";
import logoArReverse from "../../../assets/warba/logos/logo-ar-reverse-h.png";
import logoEnReverse from "../../../assets/warba/logos/logo-en-reverse-h.png";
import { useDocTheme } from "../../../utils/theme";

export function Icon({ name, size, ...rest }) {
  const d = icons[name];
  if (!d) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox={d.viewBox}
      fill="none"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: d.body }}
      {...rest}
    />
  );
}

export function Spinner({ size = 24, thickness = 2.5, color = "var(--accent)", style, ...rest }) {
  return (
    <span
      style={{
        width: size,
        height: size,
        display: "inline-block",
        flex: "none",
        border: `${thickness}px solid var(--fill-soft)`,
        borderTopColor: color,
        borderRadius: "50%",
        animation: "wb-spin 0.7s linear infinite",
        ...style,
      }}
      {...rest}
    />
  );
}

const BUTTON_SIZES = {
  sm: { height: 36, fontSize: "var(--fs-body-sm)", padding: "0 14px", gap: 6, icon: 16 },
  md: { height: 44, fontSize: "var(--fs-body)", padding: "0 20px", gap: 8, icon: 18 },
  lg: { height: 52, fontSize: "var(--fs-body-lg)", padding: "0 28px", gap: 10, icon: 20 },
};
const BUTTON_PALETTE = {
  primary: { bg: "var(--accent)", color: "var(--text-on-accent)", border: "transparent", hover: "var(--accent-hover)", press: "var(--accent-press)" },
  secondary: { bg: "var(--sec-bg)", color: "#fff", border: "var(--sec-border)", hover: "var(--sec-bg-hover)", press: "var(--sec-bg-hover)" },
  outline: { bg: "transparent", color: "var(--accent)", border: "var(--accent)", hover: "var(--accent-soft)", press: "var(--accent-soft)" },
  ghost: { bg: "transparent", color: "var(--text-strong)", border: "transparent", hover: "var(--surface-sunken)", press: "var(--surface-sunken)" },
};

export function Button({ children, variant = "primary", size = "md", block = false, loading = false, disabled = false, style, className, ...rest }) {
  const s = BUTTON_SIZES[size] || BUTTON_SIZES.md;
  const p = BUTTON_PALETTE[variant] || BUTTON_PALETTE.primary;
  const live = !disabled && !loading;
  return (
    <button
      type="button"
      className={className ? `ds-btn ${className}` : "ds-btn"}
      disabled={disabled || loading}
      style={{
        display: block ? "flex" : "inline-flex",
        width: block ? "100%" : undefined,
        alignItems: "center",
        justifyContent: "center",
        gap: s.gap,
        height: s.height,
        padding: s.padding,
        fontFamily: "var(--font-sans)",
        fontWeight: "var(--weight-bold)",
        fontSize: s.fontSize,
        lineHeight: 1,
        letterSpacing: "0.01em",
        color: p.color,
        background: p.bg,
        border: `var(--border-width-strong) solid ${p.border}`,
        borderRadius: "var(--radius-sm)",
        cursor: live ? "pointer" : "not-allowed",
        opacity: disabled ? 0.5 : 1,
        transition: "background var(--duration) var(--ease-standard), box-shadow var(--duration) var(--ease-standard), transform var(--duration-fast) var(--ease-standard)",
        whiteSpace: "nowrap",
        userSelect: "none",
        WebkitTapHighlightColor: "transparent",
        ...style,
      }}
      onMouseEnter={(e) => live && (e.currentTarget.style.background = p.hover)}
      onMouseLeave={(e) => live && (e.currentTarget.style.background = p.bg)}
      onMouseDown={(e) => {
        if (!live) return;
        e.currentTarget.style.background = p.press;
        e.currentTarget.style.transform = "translateY(1px)";
      }}
      onMouseUp={(e) => {
        if (!live) return;
        e.currentTarget.style.background = p.hover;
        e.currentTarget.style.transform = "none";
      }}
      {...rest}
    >
      {loading && <Spinner size={s.icon} />}
      {children}
    </button>
  );
}

const INPUT_HEIGHTS = { sm: 36, md: 44, lg: 52 };

export function Input({ error, prefix, suffix, size = "md", disabled = false, style, onFocus, onBlur, ...rest }) {
  const [focus, setFocus] = React.useState(false);
  const borderColor = error ? "var(--error)" : focus ? "var(--border-focus)" : "var(--border-hairline)";
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, width: "100%", fontFamily: "var(--font-sans)" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          height: INPUT_HEIGHTS[size] || INPUT_HEIGHTS.md,
          padding: "0 12px",
          background: disabled ? "var(--surface-sunken)" : "var(--surface-card)",
          border: `var(--border-width) solid ${borderColor}`,
          borderRadius: "var(--radius-sm)",
          boxShadow: focus && !error ? "0 0 0 3px var(--ring-focus)" : "none",
          transition: "border-color var(--duration) var(--ease-standard), box-shadow var(--duration) var(--ease-standard)",
          opacity: disabled ? 0.6 : 1,
        }}
      >
        {prefix && <span style={{ color: "var(--text-muted)", fontSize: "var(--fs-body)", flex: "none" }}>{prefix}</span>}
        <input
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          onFocus={(e) => {
            setFocus(true);
            onFocus && onFocus(e);
          }}
          onBlur={(e) => {
            setFocus(false);
            onBlur && onBlur(e);
          }}
          {...rest}
          style={{
            flex: 1,
            minWidth: 0,
            border: "none",
            outline: "none",
            padding: 0,
            background: "transparent",
            fontFamily: "var(--font-sans)",
            fontSize: "var(--fs-body)",
            color: "var(--text-body)",
            height: "100%",
            ...style,
          }}
        />
        {suffix && <span style={{ color: "var(--text-muted)", fontSize: "var(--fs-body-sm)", fontWeight: "var(--weight-medium)", flex: "none" }}>{suffix}</span>}
      </div>
    </div>
  );
}

export function Checkbox({ checked = false, onChange, label, disabled = false, id, style, ...rest }) {
  return (
    <label
      htmlFor={id}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1,
        fontFamily: "var(--font-sans)",
        position: "relative",
        ...style,
      }}
    >
      <input id={id} type="checkbox" checked={checked} onChange={onChange} disabled={disabled} {...rest} style={{ position: "absolute", opacity: 0, width: 0, height: 0 }} />
      <span
        style={{
          width: 18,
          height: 18,
          flex: "none",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 4,
          background: checked ? "var(--accent)" : "var(--surface-card)",
          boxShadow: checked ? "none" : "inset 0 0 0 1.5px var(--text-strong)",
          transition: "background var(--duration) var(--ease-standard)",
        }}
      >
        {checked && <Icon name="Checkmark" size={13} style={{ color: "var(--text-on-accent)" }} />}
      </span>
      {label && <span style={{ fontSize: "var(--fs-body)", color: "var(--text-body)" }}>{label}</span>}
    </label>
  );
}

export function ProgressBar({ value, height = 8, style }) {
  return (
    <div style={{ width: "100%", fontFamily: "var(--font-sans)", ...style }}>
      <div style={{ width: "100%", height, background: "var(--fill-soft)", borderRadius: 999, overflow: "hidden" }}>
        <div
          style={{
            height: "100%",
            borderRadius: 999,
            background: "var(--accent)",
            width: `${Math.max(0, Math.min(100, value))}%`,
            transition: "width var(--duration-slow) var(--ease-out)",
          }}
        />
      </div>
    </div>
  );
}

const ALERT_TONES = {
  info: { bg: "var(--info-tint)", bar: "var(--info)", ic: "InformationCircle" },
  success: { bg: "var(--success-tint)", bar: "var(--success)", ic: "CheckmarkCircle" },
  warning: { bg: "var(--warning-tint)", bar: "var(--warning)", ic: "Flag" },
  danger: { bg: "var(--error-tint)", bar: "var(--error)", ic: "Ban" },
};

export function Alert({ tone = "info", title, children, style }) {
  const t = ALERT_TONES[tone] || ALERT_TONES.info;
  return (
    <div
      role="alert"
      style={{
        display: "flex",
        gap: 12,
        padding: "14px 16px",
        background: t.bg,
        borderInlineStart: `3px solid ${t.bar}`,
        borderRadius: "var(--radius-md)",
        fontFamily: "var(--font-sans)",
        ...style,
      }}
    >
      <Icon name={t.ic} size={20} style={{ color: t.bar, flex: "none", marginTop: 1 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        {title && <div style={{ fontSize: "var(--fs-body)", fontWeight: "var(--weight-bold)", color: "var(--text-strong)", marginBottom: children ? 3 : 0 }}>{title}</div>}
        {children && <div style={{ fontSize: "var(--fs-body-sm)", color: "var(--text-body)", lineHeight: "var(--lh-normal)" }}>{children}</div>}
      </div>
    </div>
  );
}

export function Logo({ lang = "en", height = 32, alt }) {
  const dark = useDocTheme() === "dark";
  const src = lang === "ar" ? (dark ? logoArReverse : logoArColor) : dark ? logoEnReverse : logoEnColor;
  return (
    <img
      src={src}
      alt={alt}
      style={{ height, width: "auto", display: "block", objectFit: "contain" }}
    />
  );
}

export function Modal({ open = true, title, children, footer, onClose, width = 480, dir, closeLabel = "Close" }) {
  React.useEffect(() => {
    if (!open || !onClose) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  React.useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open]);
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={typeof title === "string" ? title : undefined}
      dir={dir}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: "var(--z-modal)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        background: "rgba(15,17,23,0.55)",
        backdropFilter: "blur(2px)",
        animation: "wb-fade-in var(--duration) var(--ease-standard)",
        fontFamily: "var(--font-sans)",
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width,
          maxWidth: "100%",
          maxHeight: "90vh",
          display: "flex",
          flexDirection: "column",
          background: "var(--surface-card)",
          borderRadius: "var(--radius-xl)",
          boxShadow: "var(--elevation-modal)",
          overflow: "hidden",
          animation: "wb-rise var(--duration-slow) var(--ease-out)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "18px 22px", borderBottom: "1px solid var(--border-hairline)" }}>
          <div style={{ fontSize: "var(--fs-h4)", fontWeight: "var(--weight-bold)", color: "var(--text-strong)" }}>{title}</div>
          {onClose && (
            <button type="button" onClick={onClose} aria-label={closeLabel} style={{ border: "none", background: "transparent", padding: 0, cursor: "pointer", color: "var(--text-muted)", display: "flex" }}>
              <Icon name="Close" size={20} />
            </button>
          )}
        </div>
        <div style={{ padding: 22, overflowY: "auto", fontSize: "var(--fs-body)", color: "var(--text-body)", lineHeight: "var(--lh-normal)" }}>{children}</div>
        {footer && (
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, padding: "16px 22px", borderTop: "1px solid var(--border-hairline)", background: "var(--bg-raised)" }}>{footer}</div>
        )}
      </div>
    </div>
  );
}
