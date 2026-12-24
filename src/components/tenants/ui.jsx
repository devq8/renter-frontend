// Building blocks of the Warba Tenants screens, from the Claude Design files
// ../mullak_frontend_web/src/design/mullak/TenantsBody.dc.html and TenantDetailsBody.dc.html: the
// design's stroke icons, pills, buttons, KPI cards, the table with its header
// filters, the row menu, dialogs, empty states and phone cards. Styles:
// tenants.css (root .tnp; dialogs carry .tnp-l). Hooks: common.jsx.
import React, { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import ReactDOM from "react-dom";
import { Link } from "react-router-dom";
import "./tenants.css";

// ---------- Icons (the design's `ic` paths, 24x24, stroked) ----------
const P = {
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35",
  filter: "M3 5h18M6 12h12M10 19h4",
  sort: "M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4",
  arrowDown: "M12 5v14M19 12l-7 7-7-7",
  users: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
  userCheck: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM16 11l2 2 4-4",
  cash: "M2 6h20v12H2zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 12h.01M18 12h.01",
  alert: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 8v4M12 16h.01",
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01",
  copy: "M9 9h11v11H9zM5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1",
  check: "M20 6L9 17l-5-5",
  bell: "M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0",
  edit: "M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z",
  eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  download: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3",
  link: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71",
  lock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4",
  phone:
    "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z",
  doc: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8",
  cal: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
  receipt: "M4 2v20l3-2 3 2 2-2 2 2 3-2 3 2V2l-3 2-3-2-2 2-2-2-3 2zM8 8h8M8 12h8M8 16h5",
  image: "M3 3h18v18H3zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM21 15l-5-5L5 21",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  wrench: "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94z",
  building: "M3 21h18M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1",
  close: "M18 6L6 18M6 6l12 12",
  refresh: "M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15",
  ban: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM4.93 4.93l14.14 14.14",
  upload: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12",
  drop: "M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z",
  bolt: "M13 2L3 14h9l-1 8 10-12h-9l1-8z",
};
const WA =
  "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z";

// Invoice type icon names from model.typeIcon → the design's glyphs.
const TYPE = { Shield: "shield", Home: "receipt", Construct: "wrench", Water: "drop", Flash: "bolt", Business: "building", DocumentText: "doc" };
export const typeGlyph = (name) => TYPE[name] || "receipt";

export function DI({ name, size = 18, sw = 2, className, style }) {
  if (name === "wa")
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className} style={{ flex: "none", ...style }}>
        <path d={WA} />
      </svg>
    );
  const d = P[name];
  if (!d) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} style={{ flex: "none", ...style }}>
      <path d={d} />
    </svg>
  );
}

// ---------- Layout mode: the design's phone (< 640) and tablet (< 1024) ----------
export function useMode() {
  const read = () => {
    const w = typeof window === "undefined" ? 1440 : window.innerWidth;
    return w < 640 ? "mobile" : w < 1024 ? "tablet" : "desktop";
  };
  const [mode, setMode] = useState(read);
  useEffect(() => {
    const on = () => setMode(read());
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return mode;
}

// ---------- Pills ----------
// tone: success | warning | danger | info | neutral | orange.
export function Pill({ tone = "neutral", dot, children }) {
  return (
    <span className={`tp-pill t-${tone}`}>
      {dot && <span className="tp-dot" aria-hidden="true" />}
      {children}
    </span>
  );
}

const STATUS = {
  active: ["success", "نشط", "Active", true],
  inactive: ["neutral", "غير نشط", "Inactive", true],
  expired: ["neutral", "منتهٍ", "Expired", true],
  blocked: ["danger", "محظور", "Blocked", true],
  paid: ["success", "مدفوعة", "Paid"],
  due: ["warning", "غير مدفوعة", "Not paid"],
  overdue: ["danger", "متأخرة", "Overdue"],
  pending: ["info", "قادمة", "Upcoming"],
  cancelled: ["neutral", "ملغاة", "Cancelled"],
};
export const statusLabel = (s, tr) => {
  const m = STATUS[s] || STATUS.inactive;
  return tr(m[1], m[2]);
};
export function Status({ s, tr }) {
  const m = STATUS[s] || STATUS.inactive;
  return (
    <Pill tone={m[0]} dot={m[3]}>
      {tr(m[1], m[2])}
    </Pill>
  );
}

// "1,250.000"
export const kd = (n) => {
  const [i, f] = (Number(n) || 0).toFixed(3).split(".");
  return `${i.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}.${f}`;
};
// The design's amounts: "KD 1,250.000" / "1,250.000 د.ك".
export const amt = (n, en) => (en ? `KD ${kd(n)}` : `${kd(n)} د.ك`);
export function Amt({ v, en, dash, className = "" }) {
  if (dash && !v) return <span className={`num tp-mut ${className}`}>—</span>;
  return (
    <span className={`num ${className}`} dir={en ? "ltr" : undefined}>
      {amt(v, en)}
    </span>
  );
}

// ---------- Buttons ----------
export function Btn({ variant = "primary", size, icon, loading, disabled, children, className = "", ...rest }) {
  return (
    <button type="button" className={`tp-btn ${variant}${size ? " " + size : ""} ${className}`} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading ? <span className="tp-spin" aria-hidden="true" /> : icon ? <DI name={icon} size={size === "sm" ? 16 : 18} /> : null}
      {children}
    </button>
  );
}

// ---------- Avatar (initials) ----------
export function initials(name) {
  const w = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!w.length) return "";
  const f = (x) => [...x.replace(/^ال(?=\S\S)/, "").replace(/^al[-\s]?(?=\S\S)/i, "")][0] || "";
  const a = f(w[0]);
  if (w.length < 2) return a.toUpperCase();
  const b = f(w[w.length - 1]);
  return /[؀-ۿ]/.test(a) ? `${a} ${b}` : (a + b).toUpperCase();
}
export function Avatar({ name, size = 36, big }) {
  return (
    <span className={`tp-av${big ? " big" : ""}`} aria-hidden="true" style={{ width: size, height: size, fontSize: Math.round(size * (big ? 0.39 : 0.36)) }}>
      {initials(name)}
    </span>
  );
}

// ---------- Breadcrumb ----------
export function Crumbs({ en, tr, items }) {
  const sep = (
    <span className="tp-sep" aria-hidden="true">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d={en ? "M9 18l6-6-6-6" : "M15 18l-6-6 6-6"} />
      </svg>
    </span>
  );
  return (
    <nav className="tp-crumb" aria-label={tr("مسار التنقل", "Breadcrumb")}>
      <Link to="/dashboard">{tr("الرئيسية", "Home")}</Link>
      {items.map(([label, to], i) => (
        <React.Fragment key={i}>
          {sep}
          {to ? <Link to={to}>{label}</Link> : <span aria-current="page">{label}</span>}
        </React.Fragment>
      ))}
    </nav>
  );
}

// ---------- KPI cards ----------
// The navy lead card, with the design's Warba chevron pattern.
export function KpiNavy({ label, icon, value, unit, delta, valueClass = "", valueDir = "ltr" }) {
  const pid = useId().replace(/:/g, "");
  return (
    <div className="tp-kpi navy">
      <svg className="tp-sky" aria-hidden="true" data-chev>
        <defs>
          <pattern id={`sky${pid}`} width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M24 4 L42 22 L35 29 L24 18 L13 29 L6 22 Z" fill="#BD9A5F" />
            <path d="M24 30 L31 37 L24 44 L17 37 Z" fill="#BD9A5F" />
          </pattern>
          {/* Fades in from the text side, as in the Warba design. */}
          <linearGradient id={`sky${pid}g`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#fff" stopOpacity="1" />
          </linearGradient>
          <mask id={`sky${pid}m`}>
            <rect width="100%" height="100%" fill={`url(#sky${pid}g)`} />
          </mask>
        </defs>
        <rect width="100%" height="100%" fill={`url(#sky${pid})`} mask={`url(#sky${pid}m)`} opacity="0.16" />
      </svg>
      <div className="tp-kh">
        <span className="tp-lbl">{label}</span>
        <span className="tp-tile">
          <DI name={icon} size={20} />
        </span>
      </div>
      <div className="tp-kv">
        <span className={`num tp-val ${valueClass}`} dir={valueDir}>
          {value}
        </span>
        {unit && <span className="tp-unit">{unit}</span>}
      </div>
      {delta && <div className="num tp-delta">{delta}</div>}
    </div>
  );
}

// tone: the tile and value colour (neutral | danger); deltaTone: muted | warning | danger | success.
export function Kpi({ label, icon, value, unit, delta, tone = "neutral", deltaTone = "muted" }) {
  return (
    <div className={`tp-kpi t-${tone}`}>
      <div className="tp-kh">
        <span className="tp-lbl">{label}</span>
        <span className="tp-tile">
          <DI name={icon} size={20} />
        </span>
      </div>
      <div className="tp-kv">
        <span className="num tp-val" dir="ltr">
          {value}
        </span>
        {unit && <span className="tp-unit">{unit}</span>}
      </div>
      {delta && <div className={`num tp-delta d-${deltaTone}`}>{delta}</div>}
    </div>
  );
}

export function Skel({ w = "100%", h = 14, r = 6, style }) {
  return <span className="tp-skel" style={{ width: w, height: h, borderRadius: r, ...style }} />;
}

// ---------- Empty and error states ----------
export function Empty({ icon = "users", title, msg, action, compact }) {
  return (
    <div className={`tp-empty${compact ? " compact" : ""}`}>
      <span className="tp-empty-ic" aria-hidden="true">
        <DI name={icon} size={24} />
      </span>
      <span className="tp-empty-t">{title}</span>
      {msg && <span className="tp-empty-b">{msg}</span>}
      {action}
    </div>
  );
}

export function ErrorCard({ title, onRetry, extra, tr }) {
  return (
    <section className="tp-card">
      <Empty
        icon="ban"
        title={title}
        msg={tr("حدث خطأ من جهتنا. تحقق من اتصالك وحاول مرة أخرى.", "Something went wrong on our side. Check your connection and try again.")}
        action={
          <div className="tp-row-c">
            <Btn icon="refresh" onClick={onRetry}>
              {tr("حاول مرة أخرى", "Try again")}
            </Btn>
            {extra}
          </div>
        }
      />
    </section>
  );
}

// ---------- Popovers (header filters, menus) ----------
// Placed under its button with position:fixed (a table's scroll box can't clip
// it), kept in the viewport; closes on an outside click, Escape or scroll.
function usePop(end) {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const btn = useRef(null);
  const pop = useRef(null);
  useLayoutEffect(() => {
    if (!open || !pop.current || !btn.current) return;
    const b = btn.current.getBoundingClientRect();
    const p = pop.current;
    const rtl = getComputedStyle(btn.current).direction === "rtl";
    const w = p.offsetWidth;
    const vw = document.documentElement.clientWidth;
    const atEnd = rtl ? !end : end;
    p.style.top = `${b.bottom + 8}px`;
    p.style.left = `${Math.max(8, Math.min(atEnd ? b.right - w : b.left, vw - w - 8))}px`;
    const field = p.querySelector("input");
    (field || p.querySelector("button:not(:disabled)"))?.focus();
  }, [open, end]);
  useEffect(() => {
    if (!open) return undefined;
    const down = (e) => root.current && !root.current.contains(e.target) && (!pop.current || !pop.current.contains(e.target)) && setOpen(false);
    const key = (e) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      btn.current?.focus();
    };
    const scroll = (e) => (!pop.current || !pop.current.contains(e.target)) && setOpen(false);
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("keydown", key);
    window.addEventListener("scroll", scroll, true);
    return () => {
      document.removeEventListener("pointerdown", down, true);
      document.removeEventListener("keydown", key);
      window.removeEventListener("scroll", scroll, true);
    };
  }, [open]);
  return { open, setOpen, root, btn, pop, close: () => setOpen(false) };
}

// A column header with a filter / search / sort popover (design .thf).
// children: (close) => popover content.
export function HeadPop({ label, title, icon = "filter", active, end, width = 220, children }) {
  const { open, setOpen, root, btn, pop, close } = usePop(end);
  return (
    <span className="tp-thw" ref={root}>
      <button type="button" ref={btn} className={`tp-thf${active || open ? " on" : ""}`} aria-label={title} title={title} aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen((o) => !o)}>
        {label}
        <DI name={icon} size={14} sw={2.2} />
      </button>
      {open && (
        <div className="tp-pop" ref={pop} role="dialog" aria-label={title} style={{ minWidth: width }}>
          {children(close)}
        </div>
      )}
    </span>
  );
}

export function PopOpt({ on, onPick, n, children }) {
  return (
    <button type="button" className="tp-ho" role="menuitemradio" aria-checked={on ? "true" : "false"} onClick={onPick}>
      <span className="tp-radio" aria-hidden="true" />
      {children}
      {n != null && <span className="tp-n num">{n}</span>}
    </button>
  );
}
export const PopLbl = ({ children }) => <span className="tp-pop-l">{children}</span>;
export const PopSep = () => <span className="tp-pop-sep" role="separator" />;

export function PopSearch({ value, onChange, placeholder, dir, numeric, onDone }) {
  return (
    <div className="tp-pin-w">
      <DI name="search" size={16} />
      <input
        className="tp-pin"
        type="search"
        dir={dir}
        inputMode={numeric ? "numeric" : undefined}
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(e) => onChange(numeric ? e.target.value.replace(/\D/g, "") : e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onDone && onDone()}
      />
    </div>
  );
}

// A sortable header (design .th-s): click flips newest/oldest.
export function SortHead({ label, on, asc, onClick }) {
  return (
    <button type="button" className={`tp-ths${on ? " on" : ""}`} onClick={onClick}>
      {label}
      <span className={`tp-thar${on && asc ? " up" : ""}`} aria-hidden="true">
        <DI name="arrowDown" size={13} sw={2.2} />
      </span>
    </button>
  );
}

// The ⋯ / ⋮ menu (design .rmb + menu). items: [{ icon, label, on, disabled, sep, hide }].
export function Menu({ label, items, horizontal, big, className = "" }) {
  const { open, setOpen, root, btn, pop, close } = usePop(true);
  const shown = items.filter((it) => it && !it.hide);
  return (
    <span className="tp-thw" ref={root} onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
      <button type="button" ref={btn} className={big ? `tp-ib big ${className}` : `tp-rmb ${className}`} aria-haspopup="menu" aria-expanded={open} aria-label={label} title={label} onClick={() => setOpen((o) => !o)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          {horizontal ? (
            <>
              <circle cx="5" cy="12" r="2" />
              <circle cx="12" cy="12" r="2" />
              <circle cx="19" cy="12" r="2" />
            </>
          ) : (
            <>
              <circle cx="12" cy="5" r="2" />
              <circle cx="12" cy="12" r="2" />
              <circle cx="12" cy="19" r="2" />
            </>
          )}
        </svg>
      </button>
      {open && (
        <div className="tp-pop" ref={pop} role="menu" aria-label={label} style={{ minWidth: 200 }}>
          {shown.map((it, i) =>
            it.sep ? (
              <span key={i} className="tp-pop-sep" role="separator" />
            ) : (
              <button
                key={i}
                type="button"
                role="menuitem"
                className={`tp-mi${it.danger ? " del" : ""}`}
                disabled={!!it.disabled}
                title={it.title}
                onClick={() => {
                  close();
                  it.on();
                }}
              >
                <DI name={it.icon} size={16} />
                <span>{it.label}</span>
              </button>
            ),
          )}
        </div>
      )}
    </span>
  );
}

// ---------- Table ----------
// cols: [{ key, head, cls, w, align: "end", nowrap, render, label (phone card label) }]
// foot: [{ content, span, cls }] cells of the totals row.
export function Table({ cols, rows, onRow, className = "", foot, rowLabel }) {
  const cell = (c) => [c.cls, c.align === "end" ? "kdc" : "", c.nowrap ? "nw" : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div className="tp-tscroll">
      <table className={`tp-tbl ${className}`}>
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c.key} className={cell(c)} style={c.w ? { width: c.w } : undefined} aria-sort={c.ariaSort}>
                {c.head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={r.id}
              className={onRow ? "crow" : undefined}
              tabIndex={onRow ? 0 : undefined}
              aria-label={onRow && rowLabel ? rowLabel(r) : undefined}
              onClick={onRow ? () => onRow(r) : undefined}
              onKeyDown={onRow ? (e) => e.key === "Enter" && e.target === e.currentTarget && onRow(r) : undefined}
            >
              {cols.map((c) => (
                <td key={c.key} className={cell(c)} data-l={c.label}>
                  {c.render(r)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {foot && (
          <tfoot>
            <tr>
              {foot.map((f, i) => (
                <td key={i} colSpan={f.span} className={f.cls} data-l={f.label}>
                  {f.content}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

// ---------- Phone cards (design .tn-gcard) ----------
export function GCard({ head, facts, onClick, flat }) {
  return (
    <div
      className={`tp-gcard${flat ? " flat" : ""}${onClick ? " link" : ""}`}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={onClick ? (e) => e.key === "Enter" && e.target === e.currentTarget && onClick() : undefined}
    >
      <div className="tp-gc-h">{head}</div>
      <div className="tp-gc-b">
        {facts.map(([k, v, wide], i) => (
          <div key={i} className={`tp-tf${wide ? " wide" : ""}`}>
            <span className="tp-tfl">{k}</span>
            <span className="tp-tfv">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// "Loading more…" under a list (design .mk-inf).
export const More = React.forwardRef(function More({ children }, ref) {
  return (
    <div ref={ref} className="tp-inf" role="status">
      <span className="tp-spin" aria-hidden="true" />
      {children}
    </div>
  );
});

// ---------- Dialog (design .tn-ovl / .tn-dlg) ----------
// Centred; full screen on phones. Escape and a click on the dim close it
// (not while `busy`); focus moves in and returns to the opener on close.
export function Dialog({ title, onClose, busy, width = 520, footer, children, dir, alert, closeLabel = "Close", className = "" }) {
  const tid = useId();
  const box = useRef(null);
  const close = busy ? undefined : onClose;
  useEffect(() => {
    const opener = document.activeElement;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const first = box.current && box.current.querySelector("input:not([disabled]), textarea, select");
    (first || box.current)?.focus();
    return () => {
      document.body.style.overflow = prev;
      if (opener && opener.focus && document.contains(opener)) opener.focus();
    };
  }, []);
  useEffect(() => {
    if (!close) return undefined;
    const key = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [close]);
  // Keep Tab inside the window.
  const trap = (e) => {
    if (e.key !== "Tab" || !box.current) return;
    const f = [...box.current.querySelectorAll("button:not(:disabled), a[href], input:not(:disabled), select, textarea, [tabindex='0']")];
    if (!f.length) return;
    const [a, z] = [f[0], f[f.length - 1]];
    if (e.shiftKey && document.activeElement === a) {
      e.preventDefault();
      z.focus();
    } else if (!e.shiftKey && document.activeElement === z) {
      e.preventDefault();
      a.focus();
    }
  };
  return ReactDOM.createPortal(
    <div className="tnp-l tp-ovl" dir={dir} onClick={close}>
      <div
        ref={box}
        className={`tp-dlg ${className}`}
        role={alert ? "alertdialog" : "dialog"}
        aria-modal="true"
        aria-labelledby={tid}
        tabIndex={-1}
        style={{ width }}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={trap}
      >
        <div className="tp-dlg-h">
          <h2 id={tid}>{title}</h2>
          {close && (
            <button type="button" className="tp-x" onClick={close} aria-label={closeLabel}>
              <DI name="close" size={20} />
            </button>
          )}
        </div>
        <div className="tp-dlg-b">{children}</div>
        {footer && <div className="tp-dlg-f">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

// Labelled field (design .np-field).
export function Field({ id, label, required, hint, error, children }) {
  return (
    <div className="tp-field">
      <label htmlFor={id}>
        {label}
        {required && (
          <span className="req" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error && (
        <span className="err" id={`${id}-err`} role="alert">
          {error}
        </span>
      )}
      {hint && (
        <span className="hint" id={`${id}-hint`}>
          {hint}
        </span>
      )}
    </div>
  );
}
