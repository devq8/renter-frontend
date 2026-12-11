// Shared list-page pieces ported from the Warba design (InvoicesAR / ContractsAR):
// DS Icon/SearchBox/Select/Badge/EmptyState/Breadcrumb and the column-header
// filters (details.wi-thf). Styles live in invoices.css under .wi-root.
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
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
      style={{ display: "block", flex: "none", ...style }}
      dangerouslySetInnerHTML={{ __html: d.body }}
      {...rest}
    />
  );
}

// Design system pieces (components/... in the Warba DS bundle).
export function SearchBox({ value, onChange, onClear, placeholder, clearLabel }) {
  const [focus, setFocus] = useState(false);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        height: 44,
        padding: "0 12px",
        background: "var(--surface-card)",
        border: `var(--border-width) solid ${focus ? "var(--border-focus)" : "var(--border-hairline)"}`,
        borderRadius: "var(--radius-sm)",
        boxShadow: focus ? "0 0 0 3px var(--ring-focus)" : "none",
        transition: "border-color var(--duration) var(--ease-standard), box-shadow var(--duration) var(--ease-standard)",
        minWidth: 200,
      }}
    >
      <Icon name="Search" size={18} style={{ color: "var(--text-muted)" }} />
      <input
        type="search"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        aria-label={placeholder}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        style={{
          flex: 1,
          minWidth: 0,
          border: "none",
          outline: "none",
          background: "transparent",
          fontFamily: "var(--font-sans)",
          fontSize: "var(--fs-body)",
          color: "var(--text-body)",
          height: "100%",
        }}
      />
      {value && (
        <button
          type="button"
          onClick={onClear}
          aria-label={clearLabel}
          style={{ border: "none", background: "transparent", padding: 0, cursor: "pointer", display: "flex", color: "var(--text-muted)" }}
        >
          <Icon name="Close" size={16} />
        </button>
      )}
    </div>
  );
}

export function Select({ options, value, onChange, id }) {
  const [focus, setFocus] = useState(false);
  return (
    <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
      <select
        id={id}
        value={value}
        onChange={onChange}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        style={{
          appearance: "none",
          WebkitAppearance: "none",
          width: "100%",
          height: 44,
          paddingBlock: 0,
          paddingInlineStart: 12,
          paddingInlineEnd: 36,
          background: "var(--surface-card)",
          border: `var(--border-width) solid ${focus ? "var(--border-focus)" : "var(--border-hairline)"}`,
          borderRadius: "var(--radius-sm)",
          boxShadow: focus ? "0 0 0 3px var(--ring-focus)" : "none",
          fontFamily: "var(--font-sans)",
          fontSize: "var(--fs-body)",
          color: "var(--text-body)",
          cursor: "pointer",
        }}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Icon name="CaretDown" size={18} style={{ position: "absolute", insetInlineEnd: 12, color: "var(--text-muted)", pointerEvents: "none" }} />
    </div>
  );
}

export const BADGE_TONES = {
  neutral: { bg: "var(--fill-soft)", fg: "var(--text-muted)", dot: "var(--raisin-60)" },
  success: { bg: "var(--success-tint)", fg: "var(--success-fg)", dot: "var(--success)" },
  warning: { bg: "var(--warning-tint)", fg: "var(--warning-fg)", dot: "var(--warning)" },
  danger: { bg: "var(--error-tint)", fg: "var(--error-fg)", dot: "var(--error)" },
};

export function Badge({ tone, children }) {
  const t = BADGE_TONES[tone] || BADGE_TONES.neutral;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        padding: "4px 10px",
        borderRadius: "var(--radius-xs)",
        background: t.bg,
        color: t.fg,
        fontSize: "var(--fs-body-sm)",
        fontWeight: "var(--weight-bold)",
        lineHeight: 1.3,
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ width: 7, height: 7, borderRadius: "50%", background: t.dot, flex: "none" }} />
      {children}
    </span>
  );
}

export function EmptyState({ title, message, icon = "Receipt" }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        gap: 10,
        padding: "56px 24px",
      }}
    >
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
      <div style={{ fontSize: "var(--fs-h4)", fontWeight: "var(--weight-bold)", color: "var(--text-strong)", marginTop: 4 }}>{title}</div>
      <div style={{ fontSize: "var(--fs-body-sm)", color: "var(--text-muted)", maxWidth: 320, lineHeight: "var(--lh-normal)" }}>{message}</div>
    </div>
  );
}

export function Breadcrumb({ en, tr, current }) {
  return (
    <nav aria-label={tr("مسار التنقل", "Breadcrumb")} style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
      <Link to="/dashboard" style={{ fontSize: "var(--fs-body-sm)", fontWeight: "var(--weight-medium)", color: "var(--text-muted)", lineHeight: "normal" }}>
        {tr("الرئيسية", "Home")}
      </Link>
      <Icon name={en ? "ChevronForward" : "ChevronBack"} size={15} style={{ color: "var(--text-muted)" }} />
      <span aria-current="page" style={{ fontSize: "var(--fs-body-sm)", fontWeight: "var(--weight-bold)", color: "var(--text-strong)", lineHeight: "normal" }}>
        {current || tr("الفواتير", "Invoices")}
      </span>
    </nav>
  );
}

export function FilterIcon({ size = 20, sw = 1.8 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 5h18l-7 8.5V19l-4 2v-7.5L3 5Z" stroke="currentColor" strokeWidth={sw} strokeLinejoin="round" />
    </svg>
  );
}

export function SearchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="2" />
      <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

// The phone filter popover is a <details>; close it on a click outside or Escape.
export function useDismiss(ref) {
  useEffect(() => {
    const close = (e) => {
      const el = ref.current;
      if (!el || !el.open) return;
      if (e.type === "keydown" ? e.key === "Escape" : !el.contains(e.target)) el.open = false;
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [ref]);
}

// Column-header filters (design: details.thf). One open at a time; a click
// outside, Escape or scrolling the page closes them. The popover is fixed,
// placed under its header so the table's overflow doesn't clip it.
export function useHeadFilters() {
  useEffect(() => {
    const openOnes = () => document.querySelectorAll("details.wi-thf[open]");
    const out = (e) => openOnes().forEach((d) => !d.contains(e.target) && (d.open = false));
    const scroll = (e) => {
      if (e.target && e.target.closest && e.target.closest(".wi-thf-pop")) return;
      openOnes().forEach((d) => (d.open = false));
    };
    const esc = (e) => e.key === "Escape" && openOnes().forEach((d) => (d.open = false));
    document.addEventListener("pointerdown", out, true);
    document.addEventListener("scroll", scroll, true);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", out, true);
      document.removeEventListener("scroll", scroll, true);
      document.removeEventListener("keydown", esc);
    };
  }, []);
}

// Opening one closes the others and places its fixed popover under the
// summary, start-aligned (end-aligned with `alignEnd`, as the row menu is).
export function placeHeadPop(d, alignEnd = false) {
  if (!d || !d.open) return;
  document.querySelectorAll("details.wi-thf[open]").forEach((o) => o !== d && (o.open = false));
  const pop = d.querySelector(".wi-thf-pop");
  const sm = d.querySelector("summary").getBoundingClientRect();
  const rtl = getComputedStyle(d).direction === "rtl";
  pop.style.top = `${sm.bottom + 8}px`;
  pop.style.left = pop.style.right = "auto";
  const w = pop.offsetWidth;
  const vw = document.documentElement.clientWidth;
  const startX = rtl !== alignEnd ? sm.right - w : sm.left;
  pop.style.left = `${Math.max(8, Math.min(startX, vw - w - 8))}px`;
  const f = d.querySelector('input[type="search"]');
  if (f) f.focus();
}

export function HeadFilter({ label, title, search = false, on, popClass = "", popStyle, role, children }) {
  const ref = useRef(null);
  const onToggle = () => placeHeadPop(ref.current);
  return (
    <details className="wi-thf" ref={ref} onToggle={onToggle}>
      <summary aria-label={title} title={title}>
        <span>{label}</span>
        <span className="wi-thf-b" data-on={on ? "true" : "false"}>
          {search ? <SearchIcon /> : <FilterIcon size={14} sw={2} />}
        </span>
      </summary>
      <div className={`wi-thf-pop ${popClass}`} style={popStyle} role={role}>
        {children}
      </div>
    </details>
  );
}

const closeHead = (e) => {
  const d = e.currentTarget.closest("details");
  if (d) d.open = false;
};

export function HeadOpt({ on, label, count, onPick, keepOpen }) {
  return (
    <button
      type="button"
      role="menuitemradio"
      className="wi-thf-o"
      aria-checked={on ? "true" : "false"}
      onClick={(e) => {
        onPick();
        if (!keepOpen) closeHead(e);
      }}
    >
      <span className="wi-thf-r" />
      <span style={{ flex: 1 }}>{label}</span>
      {count != null && <span className="num wi-thf-n">{count}</span>}
    </button>
  );
}

export function HeadSearch({ value, onChange, placeholder, clearLabel, dir, clear = true }) {
  return (
    <>
      <input
        className="wi-thf-in"
        type="search"
        dir={dir}
        placeholder={placeholder}
        aria-label={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {clear && (
        <button
          type="button"
          className="wi-thf-x"
          aria-label={clearLabel}
          title={clearLabel}
          onClick={(e) => {
            onChange("");
            const inp = e.currentTarget.parentElement.querySelector("input");
            if (inp) inp.focus();
          }}
        >
          <CloseIcon />
        </button>
      )}
    </>
  );
}
