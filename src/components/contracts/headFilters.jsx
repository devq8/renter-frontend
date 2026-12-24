// Column-header filters of the Contracts list (details.wi-thf + its fixed
// popover). Kept here, apart from the Invoices list's own header filters
// (invoices/listParts.jsx, details.ib-thf), so a change to one page's markup
// cannot break the other. Styles: contracts.css (.cl-thf / .cl-hpop).
import React, { useEffect } from "react";

// The filters panel is a <details>; close it on a click outside or Escape.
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

// One header filter open at a time; a click outside, Escape or scrolling the
// page closes them.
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
// summary (so the table's overflow doesn't clip it).
export function placeHeadPop(d, alignEnd = false) {
  if (!d || !d.open) return;
  document.querySelectorAll("details.wi-thf[open]").forEach((o) => o !== d && (o.open = false));
  const pop = d.querySelector(".wi-thf-pop");
  const summary = d.querySelector("summary");
  if (!pop || !summary) return;
  const sm = summary.getBoundingClientRect();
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

export function HeadSearch({ value, onChange, placeholder, clearLabel, dir }) {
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
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
    </>
  );
}
