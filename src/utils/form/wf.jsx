// Warba form components, shared by every modal. Styles (wf.css) follow the
// design's np-* rules in ../mullak_frontend_web/src/design/mullak/Main.dc.html and the *Body files.
// Usage:
//   import { Field, TextField, SelectField, UploadButton, DocItem,
//            ModalShell, FormSection, FormGrid2, StatusPill, InlineLoader } from '../../utils/form/wf';
import React, { useRef } from "react";
import "./wf.css";
import { Icon } from "../../components/dashboard/home/parts";

// ── Primitives ────────────────────────────────────────────────────────────────

// Label + control slot + hint/error.
export function Field({ id, label, hint, error, required, children }) {
  return (
    <div className="np-field">
      {label && (
        <label htmlFor={id}>
          {label}
          {required && <span className="req">*</span>}
        </label>
      )}
      <div className="ctl">{children}</div>
      {(error || hint) && (
        <span className="hint" role={error ? "alert" : undefined}>
          {error || hint}
        </span>
      )}
    </div>
  );
}

// A text/number input with a currency badge (or any short label) pinned inside
// the box on the inset-start side.  Pass suffix="KD" / suffix="د.ك" for KWD
// amount fields — the badge always sits to the left of the value, which is LTR.
// Pass prefix for rare cases where the badge belongs on the opposite side.
export function AffixField({ id, label, hint, error, required, value, onChange, prefix, suffix, ...rest }) {
  return (
    <Field id={id} label={label} hint={hint} error={error} required={required}>
      {prefix && <span className="np-affix np-affix-s">{prefix}</span>}
      <input
        id={id}
        value={value}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        data-ltr="1"
        aria-invalid={error ? true : undefined}
        style={{ paddingLeft: (prefix || suffix) ? 52 : undefined }}
        {...rest}
      />
      {suffix && <span className="np-affix np-affix-e">{suffix}</span>}
    </Field>
  );
}

// Single-line text / number input.
export function TextField({ id, label, hint, error, required, value, onChange, ltr, rtl, ...rest }) {
  return (
    <Field id={id} label={label} hint={hint} error={error} required={required}>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        aria-invalid={error ? true : undefined}
        data-ltr={ltr ? "1" : undefined}
        data-rtl={rtl ? "1" : undefined}
        {...rest}
      />
    </Field>
  );
}

// Native <select> with a chevron-down arrow.
// options: [{ value, label }]
export function SelectField({ id, label, hint, error, required, value, onChange, options = [], loading, placeholder }) {
  return (
    <Field id={id} label={label} hint={hint} error={error} required={required}>
      <select
        id={id}
        className={value ? undefined : "empty"}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        disabled={loading}
        aria-invalid={error ? true : undefined}
      >
        {placeholder !== undefined && (
          <option value="" disabled>
            {loading ? "…" : placeholder}
          </option>
        )}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <span className="caret">
        <Icon name="ChevronDown" size={18} />
      </span>
    </Field>
  );
}

// Date picker that always shows day | month | year from right to left.
// Native <input type="date"> takes its format from the browser locale and
// ignores lang/dir, so the segments are drawn here and the native input only
// supplies the calendar popup. value/onChange use "yyyy-mm-dd".
export function DateField({ id, label, hint, error, required, value, onChange, placeholder = ["DD", "MM", "YYYY"] }) {
  const ref = useRef(null);
  const [y, m, d] = value ? value.split("-") : [];
  const segs = value ? [d, m, y] : placeholder;
  const open = () => {
    const el = ref.current;
    if (!el) return;
    try {
      el.showPicker();
    } catch {
      el.focus();
      el.click();
    }
  };
  return (
    <Field id={id} label={label} hint={hint} error={error} required={required}>
      <button
        type="button"
        id={id}
        className={`np-date${value ? "" : " empty"}`}
        onClick={open}
        style={error ? { borderColor: "var(--mkl-B5271C, #B5271C)" } : undefined}
      >
        <span className="segs">
          {segs.map((s, i) => (
            <React.Fragment key={i}>
              {i > 0 && <span className="sep">/</span>}
              <span>{s}</span>
            </React.Fragment>
          ))}
        </span>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ic">
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18" />
        </svg>
      </button>
      <input
        ref={ref}
        type="date"
        className="np-date-native"
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        tabIndex={-1}
        aria-hidden="true"
      />
    </Field>
  );
}

// ── Document upload ───────────────────────────────────────────────────────────

// Outline button that opens a hidden file picker. Calls onFile(File) on pick.
export function UploadButton({ onFile, label = "Upload", accept = ".pdf,.jpg,.jpeg,.png", tr }) {
  const ref = useRef(null);
  const handleChange = (e) => {
    const f = e.target.files && e.target.files[0];
    if (f) onFile(f);
    e.target.value = "";
  };
  return (
    <>
      <button type="button" className="np-btn np-outline" onClick={() => ref.current?.click()}>
        <Icon name="CloudUpload" size={18} />
        {label}
      </button>
      <input ref={ref} type="file" accept={accept} style={{ display: "none" }} onChange={handleChange} aria-label={label} />
    </>
  );
}

const sizeTxt = (n) => (n >= 1e6 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

// One row in the uploaded-documents list.
// doc: { file: File, title: string }
export function DocItem({ doc, onDelete, deleteLabel = "Delete" }) {
  return (
    <div className="np-doc">
      <span className="np-iic">
        <Icon name="DocumentText" size={18} />
      </span>
      <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flex: 1 }}>
        <span className="np-doc-t">{doc.title}</span>
        <span className="np-doc-m">
          <bdi dir="ltr" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 }}>
            {doc.file.name}
          </bdi>
          <span style={{ whiteSpace: "nowrap" }}>· {sizeTxt(doc.file.size)}</span>
        </span>
      </div>
      <button type="button" className="np-del" aria-label={deleteLabel} title={deleteLabel} onClick={onDelete}>
        <Icon name="Trash" size={16} />
      </button>
    </div>
  );
}

// ── Modal shell ───────────────────────────────────────────────────────────────

// Dimmed overlay + centred card. onClick on the backdrop calls onClose.
export function ModalShell({ titleId, children, onClose }) {
  return (
    <div className="np-overlay" role="dialog" aria-modal="true" aria-labelledby={titleId}
      onClick={onClose}>
      <div className="np-box" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

// ── Layout helpers ────────────────────────────────────────────────────────────

// A labelled section separated by a 2px line from the next one.
export function FormSection({ label, children }) {
  return (
    <div className="np-sec">
      {label && <span className="np-ov">{label}</span>}
      {children}
    </div>
  );
}

// Two-column responsive grid for fields.
export function FormGrid2({ children }) {
  return <div className="np-g2">{children}</div>;
}

// On/off switch; onChange receives the new value.
export function Switch({ checked, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className={`np-switch${checked ? " on" : ""}`} onClick={() => onChange(!checked)}>
      <i />
    </button>
  );
}

// Bordered row: title + description, switch at the end.
export function ToggleRow({ title, desc, checked, onChange }) {
  return (
    <div className="np-tgrow">
      <div className="np-tgrow-txt">
        <span className="np-tgrow-t">{title}</span>
        {desc && <span className="np-tgrow-d">{desc}</span>}
      </div>
      <Switch checked={checked} onChange={onChange} label={title} />
    </div>
  );
}

// ── Status pill and inline loader ─────────────────────────────────────────────

// Status badge from the design (r.badgeStyle in ContractsBody.dc.html): a tinted
// pill with a dot. tone: "success" | "warning" | "danger" | "info" | "navy" |
// "neutral" | "gold". size="sm" is the small chip used inside table cells.
export function StatusPill({ tone = "neutral", dot = true, size, className = "", children, ...rest }) {
  return (
    <span className={`mk-pill${size === "sm" ? " sm" : ""}${className ? ` ${className}` : ""}`} data-tone={tone} {...rest}>
      {dot && <i aria-hidden="true" />}
      {children}
    </span>
  );
}

// "Loading more…" row under a list (the design's .mk-inf with .mk-spin).
export function InlineLoader({ children }) {
  return (
    <div className="mk-inf" role="status">
      <span className="mk-spin" aria-hidden="true" />
      {children}
    </div>
  );
}
