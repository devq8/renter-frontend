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
      <Link to="/dashboard" style={{ fontSize: "var(--fs-body-sm)", fontWeight: "var(--weight-medium)", color: "var(--text-muted)" }}>
        {tr("الرئيسية", "Home")}
      </Link>
      <Icon name={en ? "ChevronForward" : "ChevronBack"} size={15} style={{ color: "var(--text-muted)" }} />
      <span aria-current="page" style={{ fontSize: "var(--fs-body-sm)", fontWeight: "var(--weight-bold)", color: "var(--text-strong)" }}>
        {tr("الفواتير", "Invoices")}
      </span>
    </nav>
  );
}

function FilterIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 5h18l-7 8.5V19l-4 2v-7.5L3 5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

// The filter popover is a <details>; close it on a click outside or Escape.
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

function InvoiceListPage() {
  const { en, dir, lang, tr } = useLang();
  const navigate = useNavigate();
  const fltrRef = useRef(null);
  const moreRef = useRef(null);
  useDismiss(fltrRef);

  // Raw search input vs the debounced term that hits the backend.
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [invoiceType, setInvoiceType] = useState("");
  const [dueMonth, setDueMonth] = useState("");
  const [property, setProperty] = useState("");
  const [niOpen, setNiOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput.trim()), 350);
    return () => clearTimeout(t);
  }, [searchInput]);

  const filters = { search, status, invoiceType, dueMonth, property };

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
    setProperty("");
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
  const statusOpts = vm.statusOpts.some((o) => o.value === status) ? vm.statusOpts : [...vm.statusOpts, { value: status, label: status }];
  const go = (href) => () => navigate(href);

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

        <div className="wi-stats" aria-busy={statsLoading || undefined}>
          <div className="wi-stat" style={{ "--surface-inverse": "#1c1f2a", "--text-on-inverse": "#fff" }}>
            <StatCard
              accent
              label={s.owed.label}
              value={statsLoading ? "—" : s.owed.value}
              unit={unit}
              iconNode={<Icon name="Notifications" size={20} />}
              delta={statsLoading ? null : s.owed.delta}
              deltaDir="down"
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
        </div>

        <section style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="wi-tool">
            <div style={{ flex: "1 1 0", minWidth: 0 }} />
            <div className="srch">
              <SearchBox
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onClear={() => setSearchInput("")}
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
                  <Select id="wi-f-month" options={vm.monthOpts} value={dueMonth} onChange={(e) => setDueMonth(e.target.value)} />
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
            ) : loading ? (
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
              <>
                <div className="wi-tablewrap" style={{ overflowX: "auto" }}>
                  <table className="wi-table">
                    <thead>
                      <tr>
                        <th className="nw">{tr("الفاتورة", "Invoice")}</th>
                        <th style={{ minWidth: 200 }}>{tr("المستأجر", "Tenant")}</th>
                        <th style={{ minWidth: 150 }}>{tr("العقار · الوحدة", "Property · unit")}</th>
                        <th>{tr("البيان", "Description")}</th>
                        <th className="nw">{tr("تاريخ الاستحقاق", "Due date")}</th>
                        <th className="nw end">{tr("المبلغ", "Amount")}</th>
                        <th className="nw wi-st">{tr("الحالة", "Status")}</th>
                        <th className="wi-act">
                          <span className="sr-only">{tr("التفاصيل", "Details")}</span>
                        </th>
                      </tr>
                    </thead>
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
                            <div className="wi-col" style={{ gap: 0 }}>
                              <span className="wi-strong">{v.prop}</span>
                              <span className="wi-mut">{[v.unitTxt, v.typeTxt].filter(Boolean).join(" · ")}</span>
                            </div>
                          </td>
                          <td className="wi-wrap">
                            <div className="wi-col" style={{ gap: 0 }}>
                              <span className="wi-idesc wi-strong" title={v.desc}>
                                {v.desc}
                              </span>
                              <span className="num wi-mut wi-issued">{v.sub}</span>
                            </div>
                          </td>
                          <td className="nw">
                            <div className="wi-col" style={{ gap: 0 }}>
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
                  </table>
                </div>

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
              </>
            )}

            {hasNextPage && rows.length > 0 && (
              <div ref={moreRef} className="wi-more">
                <span className="wi-spin" />
                {isFetchingNextPage ? tr("جارٍ تحميل المزيد…", "Loading more…") : (
                  <button
                    type="button"
                    onClick={() => fetchNextPage()}
                    style={{ border: 0, background: "none", padding: 0, font: "inherit", color: "inherit", cursor: "pointer" }}
                  >
                    {tr("تحميل المزيد", "Load more")}
                  </button>
                )}
              </div>
            )}
            <div className="wi-foot">
              <span className="num">
                {tr("إجمالي المعروض:", "Total shown:")}{" "}
                <b style={{ color: "var(--text-strong)" }}>
                  <span dir="ltr">{statsLoading ? "—" : vm.shownAmt}</span> {unit}
                </b>
              </span>
            </div>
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
