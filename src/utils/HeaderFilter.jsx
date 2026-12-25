// Filter / search control inside a table column header, from the Warba design
// (button.thf in ../mullak_frontend_web/src/design/mullak/ContractsBody.dc.html and the other list
// bodies): the header text plus a small search or funnel icon in a pill that
// fills while the filter is on. Clicking it opens a popover
// under the header, kept inside the viewport. It closes on an outside click,
// Escape or page scroll, and focuses its first input when it opens.
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./header-filter.css";

const SearchGlyph = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35" />
  </svg>
);
const FunnelGlyph = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M22 3H2l8 9.46V19l4 2v-8.54z" />
  </svg>
);
const ClearGlyph = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

// Open / close and placement shared by the header filter and the row menu.
function usePopover() {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const btn = useRef(null);
  const pop = useRef(null);

  // Place the popover under its button, at the start side, inside the viewport.
  useLayoutEffect(() => {
    if (!open || !pop.current || !btn.current) return;
    const b = btn.current.getBoundingClientRect();
    const p = pop.current;
    const rtl = getComputedStyle(root.current).direction === "rtl";
    p.style.top = `${b.bottom + 8}px`;
    const w = p.offsetWidth;
    const vw = document.documentElement.clientWidth;
    p.style.left = `${Math.max(8, Math.min(rtl ? b.right - w : b.left, vw - w - 8))}px`;
    const field = p.querySelector("input:not([type=radio]):not([type=checkbox])");
    if (field) field.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (root.current && !root.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        if (btn.current) btn.current.focus();
      }
    };
    // Scrolling inside the popover (a long list) keeps it open.
    const onScroll = (e) => {
      if (!pop.current || !pop.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [open]);

  return { open, setOpen, root, btn, pop, close: () => setOpen(false) };
}

export default function HeaderFilter({ label, title, icon = "search", active = false, children }) {
  const { open, setOpen, root, btn, pop, close } = usePopover();
  return (
    <span className="thf" ref={root}>
      <button
        type="button"
        ref={btn}
        className="thf-s"
        data-on={active ? "true" : "false"}
        aria-label={title}
        title={title}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span>{label}</span>
        <span className="thf-b" data-on={active ? "true" : "false"}>
          {icon === "funnel" ? <FunnelGlyph /> : <SearchGlyph />}
        </span>
      </button>
      {open && (
        <div className="thf-pop" ref={pop} role="dialog" aria-label={title}>
          {typeof children === "function" ? children(close) : children}
        </div>
      )}
    </span>
  );
}

// Row options menu (⋮) in a table's last column. items: [{ key, label, icon,
// onClick, disabled, title, danger, divider }]; a falsy item is skipped. Clicks
// don't reach the row (rows open their record on click).
export function RowMenu({ label, items }) {
  const { open, setOpen, root, btn, pop, close } = usePopover();
  const stop = (e) => e.stopPropagation();
  return (
    <span className="thf rmenu" ref={root} onClick={stop} onKeyDown={stop}>
      <button type="button" ref={btn} className="thf-s rmenu-b" aria-label={label} title={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <circle cx="12" cy="5" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="12" cy="19" r="2" />
        </svg>
      </button>
      {open && (
        <div className="thf-pop rmenu-pop" ref={pop} role="menu">
          {items.filter(Boolean).map((it) =>
            it.divider ? (
              <div key={it.key} className="thf-div" role="separator" />
            ) : (
              <button
                key={it.key}
                type="button"
                role="menuitem"
                className={`thf-o${it.danger ? " rm-del" : ""}`}
                data-dis={it.disabled ? "true" : "false"}
                aria-disabled={it.disabled ? "true" : undefined}
                title={it.title}
                onClick={() => {
                  if (it.disabled) return;
                  close();
                  it.onClick();
                }}
              >
                {it.icon}
                <span>{it.label}</span>
              </button>
            )
          )}
        </div>
      )}
    </span>
  );
}

// A radio option inside a filter popover, with an optional count.
export function FilterOption({ checked, onSelect, children, count }) {
  return (
    <button type="button" role="menuitemradio" aria-checked={checked ? "true" : "false"} className="thf-o" onClick={onSelect}>
      <span className="thf-r" aria-hidden="true" />
      <span style={{ flex: 1 }}>{children}</span>
      {count != null && <span className="thf-n num">({count})</span>}
    </button>
  );
}

// The common popover body: a search box with a clear button.
export function HeaderSearch({ value, onChange, placeholder, clearLabel, dir }) {
  return (
    <div className="thf-row">
      <span className="thf-si" aria-hidden="true">
        <SearchGlyph size={16} />
      </span>
      <input
        className="thf-in"
        type="search"
        dir={dir}
        placeholder={placeholder}
        aria-label={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <button type="button" className="thf-x" aria-label={clearLabel} title={clearLabel} onClick={() => onChange("")}>
        <ClearGlyph />
      </button>
    </div>
  );
}
