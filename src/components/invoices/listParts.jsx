// Column-header filters of the invoices table (design InvoicesBody.dc.html:
// the .thf header buttons and their popovers). Each filter is a <details>:
// one open at a time; a click outside, Escape or scrolling the page closes
// them. The popover is fixed, placed under its header so the table's
// overflow doesn't clip it. Styles in invoices.css (.ib-thf*).
import React, { useEffect, useRef } from "react";
import { Ic, P } from "./ui";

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

export function useHeadFilters() {
  useEffect(() => {
    const openOnes = () => document.querySelectorAll("details.ib-thf[open]");
    const out = (e) => openOnes().forEach((d) => !d.contains(e.target) && (d.open = false));
    const scroll = (e) => {
      if (e.target && e.target.closest && e.target.closest(".ib-thf-pop")) return;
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

// Opening one closes the others and places its popover under the header
// button: start-aligned, or end-aligned for the columns near the end.
export function placeHeadPop(d, alignEnd = false) {
  if (!d || !d.open) return;
  document.querySelectorAll("details.ib-thf[open]").forEach((o) => o !== d && (o.open = false));
  const pop = d.querySelector(".ib-thf-pop");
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

export function HeadFilter({ label, title, search = false, on, width = 240, alignEnd, role, children }) {
  const ref = useRef(null);
  return (
    <details className="ib-thf" ref={ref} onToggle={() => placeHeadPop(ref.current, alignEnd)}>
      <summary aria-label={title} title={title} data-on={on ? "true" : "false"}>
        <span>{label}</span>
        <Ic d={search ? P.search : P.filter} size={14} sw={2.2} />
      </summary>
      <div className="mk-pop ib-thf-pop" style={{ minWidth: width, width }} role={role || "dialog"} aria-label={title}>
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
      className="ho"
      aria-checked={on ? "true" : "false"}
      onClick={(e) => {
        onPick();
        if (!keepOpen) closeHead(e);
      }}
    >
      <span className="rd" aria-hidden="true" />
      {label}
      {count != null && <span className="n num">{count}</span>}
    </button>
  );
}

export function HeadSearch({ value, onChange, placeholder, dir }) {
  return (
    <div className="ib-thf-q">
      <Ic d={P.search} size={16} stroke="currentColor" />
      <input className="pin" type="search" dir={dir} placeholder={placeholder} aria-label={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export const HeadLabel = ({ children }) => <span className="mk-ovl ib-thf-l">{children}</span>;
export const HeadSep = () => <span className="mk-sep" aria-hidden="true" />;

// "Clear" / "Reset" link at the bottom of an active filter.
export function HeadClear({ children, onClick }) {
  return (
    <>
      <HeadSep />
      <button
        type="button"
        className="lnk ib-thf-x"
        onClick={(e) => {
          onClick();
          closeHead(e);
        }}
      >
        {children}
      </button>
    </>
  );
}
