// Invoices list, ported from the Claude Design file
// src/design/project/warba/InvoicesAR.dc.html (Arabic RTL, with the English
// LTR variant). Rows come from /api/invoices/ a page at a time (more load as
// you scroll); the stat cards, filter options and "Total shown" come from
// /api/invoices/summary/. See model.js for how each figure is derived.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import "../../assets/warba/tokens.css";
import "./invoices.css";
import icons from "./icons";
import { LangProvider, useLang } from "../auth/flow/lang";
import { Button } from "../auth/flow/ds";
import { StatCard, ChevronPattern } from "../dashboard/home/parts";
import InitialsAvatar from "../../utils/InitialsAvatar";
import KpiCarousel from "../../utils/KpiCarousel";
import { getInvoicesPage, getInvoiceSummary } from "../../utils/api/invoices";
import { buildRow, buildSummary, countLabel } from "./model";
import NewInvoiceModal from "./NewInvoiceModal";

const PAGE_SIZE = 20;

function Icon({ name, size = 20, style, ...rest }) {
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
function SearchBox({ value, onChange, onClear, placeholder, clearLabel }) {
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

function Select({ options, value, onChange, id }) {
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

const BADGE_TONES = {
  neutral: { bg: "var(--fill-soft)", fg: "var(--text-muted)", dot: "var(--raisin-60)" },
  success: { bg: "var(--success-tint)", fg: "var(--success-fg)", dot: "var(--success)" },
  warning: { bg: "var(--warning-tint)", fg: "var(--warning-fg)", dot: "var(--warning)" },
  danger: { bg: "var(--error-tint)", fg: "var(--error-fg)", dot: "var(--error)" },
};

function Badge({ tone, children }) {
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

function EmptyState({ title, message }) {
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
        <Icon name="Receipt" size={30} />
      </span>
      <div style={{ fontSize: "var(--fs-h4)", fontWeight: "var(--weight-bold)", color: "var(--text-strong)", marginTop: 4 }}>{title}</div>
      <div style={{ fontSize: "var(--fs-body-sm)", color: "var(--text-muted)", maxWidth: 320, lineHeight: "var(--lh-normal)" }}>{message}</div>
    </div>
  );
}

function Breadcrumb({ en, tr }) {
  return (
    <nav aria-label={tr("مسار التنقل", "Breadcrumb")} style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
      <Link to="/dashboard" style={{ fontSize: "var(--fs-body-sm)", fontWeight: "var(--weight-medium)", color: "var(--text-muted)", lineHeight: "normal" }}>
        {tr("الرئيسية", "Home")}
      </Link>
      <Icon name={en ? "ChevronForward" : "ChevronBack"} size={15} style={{ color: "var(--text-muted)" }} />
      <span aria-current="page" style={{ fontSize: "var(--fs-body-sm)", fontWeight: "var(--weight-bold)", color: "var(--text-strong)", lineHeight: "normal" }}>
        {tr("الفواتير", "Invoices")}
      </span>
    </nav>
  );
}

function FilterIcon({ size = 20, sw = 1.8 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 5h18l-7 8.5V19l-4 2v-7.5L3 5Z" stroke="currentColor" strokeWidth={sw} strokeLinejoin="round" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="2" />
      <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

// The phone filter popover is a <details>; close it on a click outside or Escape.
function useDismiss(ref) {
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
function useHeadFilters() {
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

function HeadFilter({ label, title, search = false, on, popClass = "", popStyle, role, children }) {
  const ref = useRef(null);
  const onToggle = () => {
    const d = ref.current;
    if (!d || !d.open) return;
    document.querySelectorAll("details.wi-thf[open]").forEach((o) => o !== d && (o.open = false));
    const pop = d.querySelector(".wi-thf-pop");
    const sm = d.querySelector("summary").getBoundingClientRect();
    const rtl = getComputedStyle(d).direction === "rtl";
    pop.style.top = `${sm.bottom + 8}px`;
    pop.style.left = pop.style.right = "auto";
    const w = pop.offsetWidth;
    const vw = document.documentElement.clientWidth;
    const x = Math.max(8, Math.min(rtl ? sm.right - w : sm.left, vw - w - 8));
    pop.style.left = `${x}px`;
    const f = d.querySelector('input[type="search"]');
    if (f) f.focus();
  };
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

function HeadOpt({ on, label, count, onPick, keepOpen }) {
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

function HeadSearch({ value, onChange, placeholder, clearLabel, dir, clear = true }) {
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

// "205 invoices" / "٢٠٥ فاتورة" with the design's Arabic number forms.
export function itemsLabel(n, en) {
  if (en) return `${n} ${n === 1 ? "invoice" : "invoices"}`;
  if (n === 1) return "فاتورة واحدة";
  if (n === 2) return "فاتورتان";
  return n >= 3 && n <= 10 ? `${n} فواتير` : `${n} فاتورة`;
}

const TEXT_FILTERS = { q: "", number: "", tenantName: "", unit: "", description: "" };

function InvoiceListPage() {
  const { en, dir, lang, tr } = useLang();
  const navigate = useNavigate();
  const fltrRef = useRef(null);
  const moreRef = useRef(null);
  useDismiss(fltrRef);
  useHeadFilters();

  // Typed text vs the debounced copy that hits the backend.
  const [text, setText] = useState(TEXT_FILTERS);
  const [typed, setTyped] = useState(TEXT_FILTERS);
  const [status, setStatus] = useState("");
  const [invoiceType, setInvoiceType] = useState("");
  const [dueMonth, setDueMonth] = useState("");
  const [dueFrom, setDueFrom] = useState("");
  const [dueTo, setDueTo] = useState("");
  const [property, setProperty] = useState("");
  const [niOpen, setNiOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setTyped(Object.fromEntries(Object.entries(text).map(([k, v]) => [k, v.trim()]))), 350);
    return () => clearTimeout(t);
  }, [text]);
  const setT = (k) => (v) => setText((x) => ({ ...x, [k]: v }));

  const filters = {
    search: typed.q,
    number: typed.number.replace(/^№/, ""),
    tenantName: typed.tenantName,
    unit: typed.unit,
    description: typed.description,
    dueFrom,
    dueTo,
    status,
    invoiceType,
    dueMonth,
    property,
  };

  const listQ = useInfiniteQuery(
    ["invoices", "list", filters],
    ({ pageParam = 1 }) => getInvoicesPage({ ...filters, page: pageParam, pageSize: PAGE_SIZE }),
    { getNextPageParam: (last, all) => (last?.next ? all.length + 1 : undefined), keepPreviousData: true },
  );
  const summaryQ = useQuery(["invoices", "summary", filters], () => getInvoiceSummary(filters), { keepPreviousData: true });

  const today = useMemo(() => new Date(), []);
  const rows = useMemo(
    () => (listQ.data?.pages || []).flatMap((p) => p?.results || []).map((inv) => buildRow(inv, { en, today })),
    [listQ.data, en, today],
  );
  const vm = useMemo(() => buildSummary(summaryQ.data, en), [summaryQ.data, en]);
  const count = listQ.data?.pages?.[0]?.count ?? 0;
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = listQ;

  // Load the next page when the "loading more" row scrolls into view.
  useEffect(() => {
    const el = moreRef.current;
    if (!el || !hasNextPage || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !isFetchingNextPage) fetchNextPage();
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, rows.length]);

  const active = [status, invoiceType, dueMonth, property].filter(Boolean).length;
  const resetFilters = () => {
    setStatus("");
    setInvoiceType("");
    setDueMonth("");
    setDueFrom("");
    setDueTo("");
    setProperty("");
    setText((x) => ({ ...TEXT_FILTERS, q: x.q }));
  };
  const pickMonth = (m) => {
    setDueMonth(m);
    setDueFrom("");
    setDueTo("");
  };
  const setRange = (which) => (e) => {
    (which === "from" ? setDueFrom : setDueTo)(e.target.value);
    setDueMonth("");
  };
  const s = vm.stats;
  const unit = tr("د.ك", "KD");
  const loading = listQ.isLoading;
  const statsLoading = summaryQ.isLoading;
  const fl = {
    title: tr("التصفية", "Filters"),
    reset: tr("إعادة تعيين", "Reset"),
    status: tr("حالة الفاتورة", "Invoice status"),
    kind: tr("نوع الفاتورة", "Invoice type"),
    month: tr("الشهر", "Month"),
    prop: tr("العقار", "Property"),
  };
  const thq = {
    prop: tr("التصفية حسب العقار أو الوحدة", "Filter by property or unit"),
    unit: tr("الوحدة", "Unit"),
    unitPh: tr("رقم الوحدة", "Unit number"),
    date: tr("التصفية حسب تاريخ الاستحقاق", "Filter by due date"),
    range: tr("نطاق التاريخ", "Date range"),
    from: tr("من", "From"),
    to: tr("إلى", "To"),
    no: tr("البحث برقم الفاتورة", "Search by invoice number"),
    noPh: tr("رقم الفاتورة", "Invoice number"),
    ten: tr("البحث باسم المستأجر", "Search by tenant name"),
    tenPh: tr("اسم المستأجر", "Tenant name"),
    desc: tr("البحث في البيان", "Search description"),
    descPh: tr("البيان", "Description"),
    clear: tr("مسح", "Clear"),
    kind: tr("نوع الفاتورة", "INVOICE TYPE"),
  };
  const statusOpts = vm.statusOpts.some((o) => o.value === status) ? vm.statusOpts : [...vm.statusOpts, { value: status, label: status }];
  const go = (href) => () => navigate(href);
  const itemsTxt = itemsLabel(count, en);
  const shown = (
    <>
      <span dir="ltr">{statsLoading ? "—" : vm.shownAmt}</span> {unit}
    </>
  );

  return (
    <div className="wi-root" dir={dir} lang={lang} style={{ fontFamily: en ? "var(--font-sans)" : "var(--font-arabic)" }}>
      <main className="wi-main">
        <Breadcrumb en={en} tr={tr} />

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <h1 className="brand greet" style={{ margin: 0, fontSize: 34, lineHeight: 1.2, fontWeight: 700, color: "var(--text-strong)" }}>
              {tr("الفواتير", "Invoices")}
            </h1>
            <span style={{ color: "var(--text-muted)" }}>{tr("جميع الفواتير الصادرة في عقاراتك", "All invoices issued across your properties")}</span>
          </div>
          <div className="wi-hacts" style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <Button onClick={() => setNiOpen(true)} aria-label={tr("فاتورة جديدة", "New invoice")} title={tr("فاتورة جديدة", "New invoice")}>
              <Icon name="AddCircle" size={18} />
              <span className="wi-newlbl">{tr("فاتورة جديدة", "New invoice")}</span>
            </Button>
          </div>
        </div>

        <KpiCarousel className="wi-stats stats" tr={tr} aria-busy={statsLoading || undefined}>
          <div className="wi-stat" style={{ "--surface-inverse": "#1c1f2a", "--text-on-inverse": "#fff" }}>
            <StatCard
              accent
              label={s.owed.label}
              value={statsLoading ? "—" : s.owed.value}
              unit={unit}
              iconNode={<Icon name="Notifications" size={20} />}
              delta={statsLoading ? null : s.owed.delta}
            />
            <ChevronPattern en={en} />
          </div>
          <div className="wi-stat">
            <StatCard
              label={s.coll.label}
              value={statsLoading ? "—" : s.coll.value}
              unit={unit}
              iconNode={<Icon name="CheckmarkCircle" size={20} />}
              delta={statsLoading ? null : s.coll.delta}
            />
          </div>
          <div className="wi-stat">
            <StatCard
              label={s.due.label}
              value={statsLoading ? "—" : s.due.value}
              unit={unit}
              iconNode={<Icon name="Calendar" size={20} />}
              delta={statsLoading ? null : s.due.delta}
            />
          </div>
          <div className="wi-stat">
            <StatCard
              label={s.rate.label}
              value={statsLoading ? "—" : s.rate.value}
              unit="%"
              iconNode={<Icon name="StatsChart" size={20} />}
              delta={statsLoading ? null : s.rate.delta}
            />
          </div>
        </KpiCarousel>

        <section style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Phones: search, count and the filter popover (wider screens filter from the column headers). */}
          <div className="wi-tool">
            <div style={{ flex: "1 1 0", minWidth: 0 }} />
            <div className="srch">
              <SearchBox
                value={text.q}
                onChange={(e) => setT("q")(e.target.value)}
                onClear={() => setT("q")("")}
                placeholder={tr("ابحث برقم الفاتورة أو المستأجر أو الوحدة", "Search invoice, tenant or unit")}
                clearLabel={tr("مسح البحث", "Clear search")}
              />
            </div>
            <span className="wi-tcount num" aria-live="polite">
              {loading ? "" : countLabel(count, en)}
            </span>
            <details className="wi-fltr" ref={fltrRef}>
              <summary aria-label={fl.title} title={fl.title}>
                <span className="wi-fbtn">
                  <FilterIcon />
                </span>
                {active > 0 && <span className="wi-fcount">{active}</span>}
              </summary>
              <div className="wi-fpop">
                <div className="wi-fpop-h">
                  <b>{fl.title}</b>
                  <Button variant="ghost" size="sm" onClick={resetFilters}>
                    {fl.reset}
                  </Button>
                </div>
                <label className="wi-ff" htmlFor="wi-f-status">
                  <span>{fl.status}</span>
                  <Select id="wi-f-status" options={statusOpts} value={status} onChange={(e) => setStatus(e.target.value)} />
                </label>
                <label className="wi-ff" htmlFor="wi-f-type">
                  <span>{fl.kind}</span>
                  <Select id="wi-f-type" options={vm.typeOpts} value={invoiceType} onChange={(e) => setInvoiceType(e.target.value)} />
                </label>
                <label className="wi-ff" htmlFor="wi-f-month">
                  <span>{fl.month}</span>
                  <Select id="wi-f-month" options={vm.monthOpts} value={dueMonth} onChange={(e) => pickMonth(e.target.value)} />
                </label>
                <label className="wi-ff" htmlFor="wi-f-prop">
                  <span>{fl.prop}</span>
                  <Select id="wi-f-prop" options={vm.propOpts} value={property} onChange={(e) => setProperty(e.target.value)} />
                </label>
              </div>
            </details>
          </div>

          <div className="wi-card">
            {listQ.isError ? (
              <p role="alert" style={{ margin: 0, padding: 20, color: "var(--error)" }}>
                {tr("تعذّر تحميل الفواتير. حاول مرة أخرى.", "Could not load invoices. Please try again.")}
              </p>
            ) : (
              <>
                <div className="wi-tablewrap" style={{ overflowX: "auto" }}>
                  <table className="wi-table">
                    <thead>
                      <tr>
                        <th className="nw" style={{ width: "1%" }}>
                          <HeadFilter label={tr("الفاتورة", "Invoice")} title={thq.no} search on={typed.number || invoiceType} popStyle={{ minWidth: 240, padding: 6 }} role="menu">
                            <div className="wi-thf-qrow" style={{ padding: 0 }}>
                              <HeadSearch value={text.number} onChange={setT("number")} placeholder={thq.noPh} clearLabel={thq.clear} dir={dir} />
                            </div>
                            <span className="wi-thf-div" />
                            <span className="wi-thf-lbl">{thq.kind}</span>
                            {vm.typeChoices.map((o) => (
                              <HeadOpt key={o.value || "all"} on={invoiceType === o.value} label={o.label} count={o.count} onPick={() => setInvoiceType(o.value)} />
                            ))}
                          </HeadFilter>
                        </th>
                        <th style={{ minWidth: 200 }}>
                          <HeadFilter label={tr("المستأجر", "Tenant")} title={thq.ten} search on={typed.tenantName} popClass="wi-thf-qrow">
                            <HeadSearch value={text.tenantName} onChange={setT("tenantName")} placeholder={thq.tenPh} clearLabel={thq.clear} dir={dir} />
                          </HeadFilter>
                        </th>
                        <th style={{ minWidth: 150 }}>
                          <HeadFilter label={tr("العقار · الوحدة", "Property · unit")} title={thq.prop} on={property || typed.unit} popClass="wi-thf-wide">
                            <span className="wi-thf-lbl">{thq.unit}</span>
                            <HeadSearch value={text.unit} onChange={setT("unit")} placeholder={thq.unitPh} clearLabel={thq.clear} dir={dir} clear={false} />
                            <span className="wi-thf-div" />
                            <span className="wi-thf-lbl">{fl.prop}</span>
                            <div className="wi-thf-list">
                              {vm.propChoices.map((o) => (
                                <HeadOpt key={o.value || "all"} keepOpen on={property === o.value} label={o.label} count={o.count} onPick={() => setProperty(o.value)} />
                              ))}
                            </div>
                          </HeadFilter>
                        </th>
                        <th className="wi-descth">
                          <HeadFilter label={tr("البيان", "Description")} title={thq.desc} search on={typed.description} popClass="wi-thf-qrow">
                            <HeadSearch value={text.description} onChange={setT("description")} placeholder={thq.descPh} clearLabel={thq.clear} dir={dir} />
                          </HeadFilter>
                        </th>
                        <th className="nw">
                          <HeadFilter label={tr("تاريخ الاستحقاق", "Due date")} title={thq.date} on={dueMonth || dueFrom || dueTo} popClass="wi-thf-wide">
                            <span className="wi-thf-lbl">{thq.range}</span>
                            <div className="wi-thf-rng">
                              <label>
                                <span>{thq.from}</span>
                                <input className="wi-thf-in wi-thf-date" type="date" value={dueFrom} max={dueTo || undefined} onChange={setRange("from")} aria-label={thq.from} />
                              </label>
                              <label>
                                <span>{thq.to}</span>
                                <input className="wi-thf-in wi-thf-date" type="date" value={dueTo} min={dueFrom || undefined} onChange={setRange("to")} aria-label={thq.to} />
                              </label>
                            </div>
                            <span className="wi-thf-div" />
                            <span className="wi-thf-lbl">{fl.month}</span>
                            <div className="wi-thf-list">
                              {vm.monthChoices.map((o) => (
                                <HeadOpt key={o.value || "all"} on={dueMonth === o.value} label={o.label} count={o.count} onPick={() => pickMonth(o.value)} />
                              ))}
                            </div>
                            <button type="button" className="wi-freset" onClick={() => pickMonth("")}>
                              {fl.reset}
                            </button>
                          </HeadFilter>
                        </th>
                        <th className="nw end">{tr("المبلغ", "Amount")}</th>
                        <th className="nw wi-st">
                          <HeadFilter label={tr("الحالة", "Status")} title={fl.status} on={status} role="menu">
                            {vm.statusChoices.map((o) => (
                              <HeadOpt key={o.value || "all"} on={status === o.value} label={o.label} count={o.count} onPick={() => setStatus(o.value)} />
                            ))}
                          </HeadFilter>
                        </th>
                        <th className="wi-act">
                          <span className="sr-only">{tr("التفاصيل", "Details")}</span>
                        </th>
                      </tr>
                    </thead>
                    {!loading && rows.length > 0 && (
                      <tbody>
                        {rows.map((v) => (
                          <tr key={v.id} onClick={go(v.href)}>
                            <td className="nw">
                              <div className="wi-col" style={{ alignItems: "flex-start" }}>
                                <Link className="wi-no num" to={v.href} onClick={(e) => e.stopPropagation()}>
                                  <span dir="ltr" style={{ whiteSpace: "nowrap" }}>
                                    №{v.no}
                                  </span>
                                </Link>
                                {v.kindTxt && (
                                  <span
                                    className="wi-chip"
                                    style={
                                      v.kindMain
                                        ? { background: "var(--accent-soft)", color: "var(--accent-press)" }
                                        : { background: "var(--surface-sunken)", color: "var(--text-muted)" }
                                    }
                                  >
                                    {v.kindTxt}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="wi-wrap">
                              <div className="wi-who">
                                <span style={{ display: "flex" }}>
                                  <InitialsAvatar name={v.avatarName} size={36} />
                                </span>
                                <div className="wi-col" style={{ gap: 0, minWidth: 0 }}>
                                  <span className="wi-strong">{v.tenant}</span>
                                  <span className="num wi-mut">{v.ctr}</span>
                                </div>
                              </div>
                            </td>
                            <td className="wi-wrap">
                              <div className="wi-col">
                                <span className="wi-strong">{v.prop}</span>
                                <span className="wi-mut">{[v.unitTxt, v.typeTxt].filter(Boolean).join(" · ")}</span>
                              </div>
                            </td>
                            <td className="wi-wrap">
                              <div className="wi-col">
                                <span className="wi-idesc wi-strong" title={v.desc}>
                                  {v.desc}
                                </span>
                                <span className="num wi-mut wi-issued">{v.sub}</span>
                              </div>
                            </td>
                            <td className="nw">
                              <div className="wi-col">
                                <span className="num" style={{ color: "var(--text-strong)" }}>
                                  {v.dueTxt}
                                </span>
                                <span style={{ fontSize: 12, color: v.dueSubC }}>{v.dueSub}</span>
                              </div>
                            </td>
                            <td className="num nw end wi-strong">
                              <span dir="ltr">{v.amtTxt}</span> {unit}
                            </td>
                            <td className="nw wi-st">
                              <Badge tone={v.tone}>{v.stLabel}</Badge>
                            </td>
                            <td className="wi-act">
                              <Link
                                to={v.href}
                                onClick={(e) => e.stopPropagation()}
                                aria-label={tr(`تفاصيل الفاتورة ${v.no}`, `Invoice ${v.no} details`)}
                                title={tr("تفاصيل الفاتورة", "Invoice details")}
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  width: 32,
                                  height: 32,
                                  borderRadius: "var(--radius-sm)",
                                  color: "var(--text-muted)",
                                }}
                              >
                                <Icon name={en ? "ChevronForward" : "ChevronBack"} size={16} />
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    )}
                    {!loading && rows.length > 0 && (
                      <tfoot>
                        <tr>
                          <td colSpan={5} className="wi-tf" style={{ paddingInlineStart: 16 }}>
                            <b style={{ color: "var(--text-strong)" }}>{itemsTxt}</b>
                          </td>
                          <td className="wi-tf num end">
                            <b style={{ color: "var(--text-strong)" }}>{shown}</b>
                          </td>
                          <td colSpan={2} className="wi-tf" />
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>

                {loading ? (
                  <div aria-busy="true" style={{ padding: "8px 0" }}>
                    {[0, 1, 2, 3, 4].map((i) => (
                      <div key={i} className="wi-skel" />
                    ))}
                  </div>
                ) : rows.length === 0 ? (
                  <EmptyState
                    title={tr("لا توجد فواتير مطابقة", "No invoices match")}
                    message={tr("جرّب فلتراً أو كلمة بحث مختلفة.", "Try a different filter or search term.")}
                  />
                ) : (
                  <div className="wi-grid">
                    {rows.map((v) => (
                      <Link key={v.id} className="wi-gcard" to={v.href}>
                        <div style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid var(--border-hairline)" }}>
                          <InitialsAvatar name={v.avatarName} size={36} />
                          <div className="wi-col" style={{ gap: 0, minWidth: 0, flex: 1 }}>
                            <span className="wi-strong">{v.tenant}</span>
                            <span className="num wi-mut">
                              <span dir="ltr" style={{ whiteSpace: "nowrap" }}>
                                №{v.no}
                              </span>{" "}
                              · {v.prop} · {v.unitTxt}
                            </span>
                          </div>
                          <Badge tone={v.tone}>{v.stLabel}</Badge>
                        </div>
                        <div style={{ padding: "14px 16px", display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
                          <div className="wi-fact">
                            <span className="wi-ov">{tr("المبلغ", "Amount")}</span>
                            <b className="num">
                              <span dir="ltr">{v.amtTxt}</span> {unit}
                            </b>
                            <span className="wi-mut">{v.desc}</span>
                          </div>
                          <div className="wi-fact">
                            <span className="wi-ov">{tr("تاريخ الاستحقاق", "Due date")}</span>
                            <b className="num">{v.dueTxt}</b>
                            <span style={{ fontSize: 12, color: v.dueSubC }}>{v.dueSub}</span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </>
            )}

            {hasNextPage && rows.length > 0 && (
              <div ref={moreRef} className="wi-more" aria-live="polite">
                <span className="wi-spin" />
                {tr("جارٍ تحميل المزيد…", "Loading more…")}
              </div>
            )}
            {!loading && rows.length > 0 && (
              <div className="wi-mfoot">
                <b style={{ color: "var(--text-strong)" }}>{itemsTxt}</b>
                <b className="num" style={{ color: "var(--text-strong)" }}>
                  {shown}
                </b>
              </div>
            )}
          </div>
        </section>
      </main>
      {niOpen && <NewInvoiceModal open onClose={() => setNiOpen(false)} en={en} dir={dir} tr={tr} />}
    </div>
  );
}

// Inside the app Layout the language comes from its provider (the nav's
// language switch); standalone (tests) the page brings its own.
export default function InvoiceList() {
  const outer = useLang();
  if (outer) return <InvoiceListPage />;
  return (
    <LangProvider>
      <InvoiceListPage />
    </LangProvider>
  );
}
