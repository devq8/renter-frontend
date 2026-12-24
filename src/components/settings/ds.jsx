// Settings controls, ported from the Warba design (../mullak_frontend_web/src/design/mullak/
// SettingsBody.dc.html): switch, select, radio, checkbox, text and password
// fields, password rules, buttons and the design's line icons. Styled by
// settings.css (classes under .stp).
import React, { useState } from "react";

// Stroke icons from the design (24×24 paths).
export const IC = {
  person: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  check: "M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4L12 14.01l-3-3",
  bell: "M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0",
  lock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2",
  phone:
    "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z",
  mail: "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6",
  wa: "M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z",
  eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  eyeOff:
    "M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M14.12 14.12a3 3 0 1 1-4.24-4.24M1 1l22 22",
  tick: "M20 6L9 17l-5-5",
  caret: "M6 9l6 6 6-6",
  close: "M18 6L6 18M6 6l12 12",
  chevR: "M9 18l6-6-6-6",
  chevL: "M15 18l-6-6 6-6",
};

export function Svg({ d, size = 20, sw = 2, stroke = "currentColor", style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={style}>
      <path d={d} />
    </svg>
  );
}

// onChange receives the new boolean.
export function Switch({ checked = false, onChange, disabled = false, id, ...rest }) {
  return (
    <button type="button" id={id} className="st-sw" role="switch" aria-checked={checked} disabled={disabled} onClick={() => onChange && onChange(!checked)} {...rest}>
      <i />
    </button>
  );
}

export function Select({ options = [], id, value, onChange, disabled, ...rest }) {
  return (
    <span className="st-selw">
      <select id={id} className="st-sel" value={value} onChange={onChange} disabled={disabled} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Svg d={IC.caret} size={16} />
    </span>
  );
}

export function Radio({ checked = false, onChange, label, id }) {
  return (
    <button type="button" id={id} role="radio" className="st-rd" aria-checked={checked} onClick={() => !checked && onChange && onChange()}>
      <i />
      {label}
    </button>
  );
}

// onChange receives the new boolean.
export function Checkbox({ checked = false, onChange, label, disabled = false, id, ...rest }) {
  return (
    <button type="button" id={id} role="checkbox" className="st-cb" aria-checked={checked} disabled={disabled} onClick={() => onChange && onChange(!checked)} {...rest}>
      <i>{checked && <Svg d={IC.tick} size={12} sw={3.5} stroke="#FFFFFF" />}</i>
      {label}
    </button>
  );
}

export function Field({ id, label, err, hint, children, style }) {
  return (
    <div className="st-fld" style={style}>
      <label htmlFor={id}>{label}</label>
      {children}
      {err ? (
        <span className="st-err" id={id + "-err"} role="alert">
          {err}
        </span>
      ) : hint ? (
        <span className="st-hint">{hint}</span>
      ) : null}
    </div>
  );
}

export function TextInput({ id, err, ...rest }) {
  return <input id={id} className={err ? "bad" : undefined} aria-invalid={err ? true : undefined} aria-describedby={err ? id + "-err" : undefined} {...rest} />;
}

export function PassInput({ id, err, value, onChange, showLabel, autoComplete = "current-password" }) {
  const [show, setShow] = useState(false);
  return (
    <div className="st-inp">
      <TextInput id={id} err={err} type={show ? "text" : "password"} dir="ltr" autoComplete={autoComplete} value={value} onChange={(e) => onChange(e.target.value)} style={{ paddingInlineEnd: 48 }} />
      <button type="button" className="st-eye" onClick={() => setShow((v) => !v)} aria-label={showLabel} aria-pressed={show}>
        <Svg d={show ? IC.eyeOff : IC.eye} size={18} />
      </button>
    </div>
  );
}

// Password rules (the same three the sign-up checks, see auth/flow/parts passOk).
export const PW_RULES = [
  ["8 خانات على الأقل", "At least 8 characters", (v) => v.length >= 8],
  ["حرف أبجدي واحد على الأقل", "At least one letter", (v) => /[A-Za-z؀-ۿ]/.test(v)],
  ["رقم واحد على الأقل", "At least one number", (v) => /\d/.test(v)],
];

export function Rules({ value = "", tr }) {
  if (PW_RULES.every(([, , t]) => t(value)))
    return (
      <span className="st-strong">
        <Svg d={IC.tick} size={14} sw={2.5} />
        {tr("كلمة مرور قوية", "Strong password")}
      </span>
    );
  return (
    <ul className="st-rules" aria-live="polite">
      {PW_RULES.map(([ar, en, t]) => {
        const ok = t(value);
        return (
          <li key={en} className={ok ? "ok" : ""}>
            <span className="dot">{ok && <Svg d={IC.tick} size={14} sw={2.5} />}</span>
            {tr(ar, en)}
          </li>
        );
      })}
    </ul>
  );
}

export function Btn({ variant = "pri", loading = false, disabled = false, children, className = "", ...rest }) {
  return (
    <button type="button" className={`st-btn ${variant} ${className}`} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading && <span className="st-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

export function Spin({ size = 28 }) {
  return <span className="st-spin" style={{ width: size, height: size }} aria-hidden="true" />;
}
