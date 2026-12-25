// The design's table pieces (ten/parts.jsx in src/design/Property Management
// Dashboard): WTable with ColFilter / ColSearch in the headers and the sort
// arrow, GCard for phones. Styles in payments.css (.wt, .cf, .th-s, .gcard).
import React, { useEffect, useRef } from "react";
import { Icon } from "./parts";

// The popover is position:fixed so the table's scroll box can't clip it.
function placePop(d) {
  const pop = d && d.querySelector(".cf-pop");
  const sm = d && d.querySelector("summary");
  if (!pop || !sm) return;
  const r = sm.getBoundingClientRect();
  const rtl = getComputedStyle(d).direction === "rtl";
  const vw = document.documentElement.clientWidth;
  Object.assign(pop.style, { position: "fixed", top: `${Math.round(r.bottom + 6)}px`, insetInlineStart: "auto", insetInlineEnd: "auto", right: "auto", zIndex: 1000 });
  const w = pop.offsetWidth;
  const x = Math.max(8, Math.min(rtl ? r.left : r.right - w, vw - w - 8));
  pop.style.left = `${Math.round(x)}px`;
}

function usePopClose(ref) {
  useEffect(() => {
    const down = (e) => {
      if (ref.current && ref.current.open && !ref.current.contains(e.target)) ref.current.open = false;
    };
    const move = (e) => {
      const d = ref.current;
      if (d && d.open && !(e.target && e.target.nodeType === 1 && d.contains(e.target))) placePop(d);
    };
    const key = (e) => {
      if (e.key === "Escape" && ref.current && ref.current.open) ref.current.open = false;
    };
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    window.addEventListener("scroll", move, true);
    window.addEventListener("resize", move);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
      window.removeEventListener("scroll", move, true);
      window.removeEventListener("resize", move);
    };
  }, [ref]);
}

// The Warba design's header icons (14px, stroke 2.2).
const SearchGlass = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35" />
  </svg>
);
const FilterLines = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 5h18M6 12h12M10 19h4" />
  </svg>
);
const ArrowDown = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 5v14M19 12l-7 7-7-7" />
  </svg>
);

// `head`: the Warba header pill (WTable mk): the column title sits inside the
// filter button, as the design draws it, and the options get radio dots.
export function ColFilter({ label, opts, value, onChange, tr, head }) {
  const ref = useRef(null);
  usePopClose(ref);
  const pick = (v) => {
    onChange(v);
    ref.current.open = false;
  };
  const t = tr("تصفية حسب ", "Filter by ") + label;
  return (
    <details className="cf" ref={ref} onToggle={(e) => e.currentTarget.open && placePop(e.currentTarget)}>
      {head ? (
        <summary className={`thf${value ? " on" : ""}`} aria-label={t} title={t}>
          {head}
          <FilterLines />
        </summary>
      ) : (
        <summary className={`cf-b${value ? " on" : ""}`} aria-label={t} title={t}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M3 5h18l-7 8.5V19l-4 2v-7.5L3 5Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" fill={value ? "currentColor" : "none"} />
          </svg>
        </summary>
      )}
      <div className={`cf-pop${head ? " mk" : ""}`} role="listbox">
        {[["", tr("الكل", "All")], ...opts].map(([v, l]) => (
          <button key={v || "all"} type="button" role="option" aria-selected={value === v} className={`cf-o${value === v ? " on" : ""}`} onClick={() => pick(v)}>
            {head ? <span className="cf-rd" aria-hidden="true" /> : <span className="cf-ck">{value === v && <Icon name="Checkmark" size={14} />}</span>}
            {l}
          </button>
        ))}
      </div>
    </details>
  );
}

// `text`: free text; otherwise digits only (numbers). `extra`: more fields
// under the search box (the Property and Unit dropdowns); `active` lights the
// button when they are set.
export function ColSearch({ label, value, onChange, placeholder, text, tr, dir, extra, active, head }) {
  const ref = useRef(null);
  usePopClose(ref);
  const t = tr("البحث في ", "Search ") + label;
  return (
    <details
      className="cf"
      ref={ref}
      onToggle={(e) => {
        if (!e.currentTarget.open) return;
        placePop(e.currentTarget);
        setTimeout(() => ref.current?.querySelector("input")?.focus(), 0);
      }}
    >
      {head ? (
        <summary className={`thf${value || active ? " on" : ""}`} aria-label={t} title={t}>
          {head}
          <SearchGlass />
        </summary>
      ) : (
        <summary className={`cf-b${value || active ? " on" : ""}`} aria-label={t} title={t}>
          <Icon name="Search" size={12} />
        </summary>
      )}
      <div className={`cf-pop cf-s${extra ? " cf-x" : ""}${head ? " mk" : ""}`}>
        <div className="sbox sm">
          <Icon name="Search" size={16} />
          <input
            type="search"
            dir={dir}
            value={value}
            placeholder={placeholder}
            aria-label={t}
            onChange={(e) => onChange(text ? e.target.value : e.target.value.replace(/[^\d]/g, ""))}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === "Escape") ref.current.open = false;
            }}
          />
          {value && (
            <button type="button" aria-label={tr("مسح", "Clear")} onClick={() => onChange("")}>
              <Icon name="Close" size={14} />
            </button>
          )}
        </div>
        {extra}
      </div>
    </details>
  );
}

// A filter button whose popover holds the given fields (`content`).
export function ColPop({ label, active, content, tr, head }) {
  const ref = useRef(null);
  usePopClose(ref);
  const t = tr("تصفية حسب ", "Filter by ") + label;
  return (
    <details className="cf" ref={ref} onToggle={(e) => e.currentTarget.open && placePop(e.currentTarget)}>
      {head ? (
        <summary className={`thf${active ? " on" : ""}`} aria-label={t} title={t}>
          {head}
          <FilterLines />
        </summary>
      ) : (
        <summary className={`cf-b${active ? " on" : ""}`} aria-label={t} title={t}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M3 5h18l-7 8.5V19l-4 2v-7.5L3 5Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" fill={active ? "currentColor" : "none"} />
          </svg>
        </summary>
      )}
      <div className={`cf-pop cf-s cf-x${head ? " mk" : ""}`}>{content}</div>
    </details>
  );
}

// cols: [{ key, header, w, align, nowrap, sort, search: {ph, text, extra, active}, filter: {opts}, pop: {active, content}, render }]
// `foot`: a totals row, { [column key]: content }. `mk`: the Warba design's
// headers (the title is the filter / sort button, a pill).
export function WTable({ cols, rows, onRow, className = "", sort, onSort, filters, onFilter, tr, dir, foot, mk }) {
  return (
    <div className="pwt-s">
      <table className={`pwt ${className}`}>
        <thead>
          <tr>
            {cols.map((c) => {
              const on = sort && sort.key === c.key;
              let head = c.header;
              const pill = mk ? c.header : undefined;
              if (mk && c.search && onFilter)
                head = <ColSearch text={c.search.text} label={c.header} placeholder={c.search.ph} value={filters[c.key] || ""} onChange={(v) => onFilter(c.key, v)} tr={tr} dir={dir} extra={c.search.extra} active={c.search.active} head={pill} />;
              else if (mk && c.pop) head = <ColPop label={c.header} active={c.pop.active} content={c.pop.content} tr={tr} head={pill} />;
              else if (mk && c.filter && onFilter)
                head = <ColFilter label={c.header} opts={c.filter.opts} value={filters[c.key] || ""} onChange={(v) => onFilter(c.key, v)} tr={tr} head={pill} />;
              else if (mk && c.sort && onSort)
                head = (
                  <button type="button" className={`thf${on ? " on" : ""}`} onClick={() => onSort(c.key)}>
                    {c.header}
                    <span className={`th-ar${on && sort.dir === "asc" ? " up" : ""}`}>
                      <ArrowDown />
                    </span>
                  </button>
                );
              else if (c.search && onFilter)
                head = (
                  <span className="th-f">
                    {c.header}
                    <ColSearch text={c.search.text} label={c.header} placeholder={c.search.ph} value={filters[c.key] || ""} onChange={(v) => onFilter(c.key, v)} tr={tr} dir={dir} extra={c.search.extra} active={c.search.active} />
                  </span>
                );
              else if (c.pop)
                head = (
                  <span className="th-f">
                    {c.header}
                    <ColPop label={c.header} active={c.pop.active} content={c.pop.content} tr={tr} />
                  </span>
                );
              else if (c.filter && onFilter)
                head = (
                  <span className="th-f">
                    {c.header}
                    <ColFilter label={c.header} opts={c.filter.opts} value={filters[c.key] || ""} onChange={(v) => onFilter(c.key, v)} tr={tr} />
                  </span>
                );
              else if (c.sort && onSort)
                head = (
                  <button type="button" className={`th-s${on ? " on" : ""}`} onClick={() => onSort(c.key)}>
                    {c.header}
                    <span className={`th-ar${on && sort.dir === "asc" ? " up" : ""}`}>
                      <Icon name="ArrowDown" size={13} />
                    </span>
                  </button>
                );
              return (
                <th
                  key={c.key}
                  className={c.cls}
                  style={{ width: c.w, textAlign: c.align === "end" ? "end" : "start" }}
                  aria-sort={c.sort ? (on ? (sort.dir === "asc" ? "ascending" : "descending") : "none") : undefined}
                >
                  {head}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={r.id}
              className={onRow ? "prow" : undefined}
              tabIndex={onRow ? 0 : undefined}
              onClick={onRow ? () => onRow(r) : undefined}
              onKeyDown={onRow ? (e) => e.key === "Enter" && e.target === e.currentTarget && onRow(r) : undefined}
            >
              {cols.map((c) => (
                <td key={c.key} className={c.cls} style={{ textAlign: c.align === "end" ? "end" : "start", whiteSpace: c.nowrap ? "nowrap" : undefined }}>
                  {c.render(r)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {foot && (
          <tfoot>
            <tr className="pwt-total">
              {cols.map((c) => (
                <td key={c.key} className={c.cls} style={{ textAlign: c.align === "end" ? "end" : "start", whiteSpace: "nowrap" }}>
                  {foot[c.key] ?? null}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

export function GCard({ head, facts, onClick }) {
  return (
    <div
      className="gcard flat link"
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.key === "Enter" && e.target === e.currentTarget && onClick()}
    >
      <div className="gc-h">{head}</div>
      <div className="gc-b">
        {facts.map(([k, v, cls], i) => (
          <div key={i} className={`fact ${cls || ""}`}>
            <span className="ov">{k}</span>
            <b>{v}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Select({ label, value, onChange, options, disabled }) {
  return (
    <label className="ds-field">
      <span>{label}</span>
      <span className="ds-sel">
        <select value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
          {options.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </span>
    </label>
  );
}

// The Property and Unit dropdowns (places: model.js buildPlaces). Picking a
// property keeps the unit only if it is one of its units.
export function PlaceFields({ value, onChange, places, tr }) {
  const pickProp = (property) => onChange({ property, unit: value.unit && property && places.unitProp(value.unit) !== property ? "" : value.unit });
  return (
    <div className="pl-f">
      <Select label={tr("العقار", "Property")} value={value.property} onChange={pickProp} options={[["", tr("كل العقارات", "All properties")], ...places.propOpts]} />
      <Select label={tr("الوحدة", "Unit")} value={value.unit} onChange={(unit) => onChange({ unit })} options={[["", tr("كل الوحدات", "All units")], ...places.unitOpts(value.property)]} />
    </div>
  );
}
