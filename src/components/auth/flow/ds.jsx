// Shared form pieces (button, field, checkbox, alert, dialog...) in the Warba
// look of ../mullak_frontend_web/src/design/mullak/AuthFlow.dc.html. Used by the auth screens and by
// many other screens, so names and props stay stable. Styles live in ds.css.
import React from "react";
import icons from "./icons";
import "./ds.css";
import { logoColor, logoReverse } from "../../../assets/warba/logos";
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

export function Spinner({ size = 24, thickness = 2.5, color = "var(--accent)", style, className, ...rest }) {
  return (
    <span
      className={className ? "ds-spin " + className : "ds-spin"}
      style={{ width: size, height: size, borderWidth: thickness, borderTopColor: color, ...style }}
      {...rest}
    />
  );
}

const cx = (...a) => a.filter(Boolean).join(" ");
const BUTTON_ICON = { sm: 16, md: 18, lg: 20 };

export function Button({ children, variant = "primary", size = "md", block = false, loading = false, disabled = false, style, className, ...rest }) {
  const v = ["primary", "secondary", "outline", "ghost"].includes(variant) ? variant : "primary";
  const s = BUTTON_ICON[size] ? size : "md";
  return (
    <button
      type="button"
      className={cx("ds-btn", "ds-btn--" + v, s !== "md" && "ds-btn--" + s, block && "ds-btn--block", className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      style={style}
      {...rest}
    >
      {loading && <Spinner size={BUTTON_ICON[s]} color="currentColor" />}
      {children}
    </button>
  );
}

export function Input({ error, prefix, suffix, size = "md", disabled = false, style, ...rest }) {
  return (
    <div className={cx("ds-in", size !== "md" && "ds-in--" + size, error && "err", disabled && "dis")}>
      {prefix && <span className="ds-in-pfx">{prefix}</span>}
      <input disabled={disabled} aria-invalid={error ? true : undefined} style={style} {...rest} />
      {suffix && <span className="ds-in-sfx">{suffix}</span>}
    </div>
  );
}

export function Checkbox({ checked = false, onChange, label, disabled = false, id, style, className, ...rest }) {
  return (
    <label htmlFor={id} className={cx("ds-chk", checked && "on", disabled && "dis", className)} style={style}>
      <input id={id} type="checkbox" checked={checked} onChange={onChange} disabled={disabled} {...rest} />
      <span className="ds-chk-box" aria-hidden="true">
        {checked && (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6L9 17l-5-5" />
          </svg>
        )}
      </span>
      {label && <span className="ds-chk-lbl">{label}</span>}
    </label>
  );
}

export function ProgressBar({ value, height = 8, style }) {
  return (
    <div className="ds-prog" style={{ height, ...style }}>
      <span style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

const ALERT_ICON = {
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01",
  success: "M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4L12 14.01l-3-3",
  warning: "M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01",
  danger: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 8v4M12 16h.01",
};

export function Alert({ tone = "info", title, children, style }) {
  const t = ALERT_ICON[tone] ? tone : "info";
  return (
    <div role="alert" className={"ds-alert ds-alert--" + t} style={style}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={ALERT_ICON[t]} />
      </svg>
      <div className="ds-alert-b">
        {title && <b>{title}</b>}
        {children && <div>{children}</div>}
      </div>
    </div>
  );
}

export function Logo({ lang = "en", height = 32, alt }) {
  const dark = useDocTheme() === "dark";
  const en = lang !== "ar";
  const src = dark ? logoReverse(en) : logoColor(en);
  return <img className="ds-logo" src={src} alt={alt} style={{ height }} />;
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
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);
  if (!open) return null;
  return (
    <div role="dialog" aria-modal="true" aria-label={typeof title === "string" ? title : undefined} dir={dir} className="ds-modal" onClick={onClose}>
      <div className="ds-modal-box" style={{ width }} onClick={(e) => e.stopPropagation()}>
        <div className="ds-modal-hd">
          <h2 className="ds-modal-t">{title}</h2>
          {onClose && (
            <button type="button" className="ds-modal-x" onClick={onClose} aria-label={closeLabel}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
        <div className="ds-modal-bd">{children}</div>
        {footer && <div className="ds-modal-ft">{footer}</div>}
      </div>
    </div>
  );
}
