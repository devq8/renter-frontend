// Invoices list, ported from the Claude Design file
// ../mullak_frontend_web/src/design/mullak/InvoicesBody.dc.html (Main.dc.html page=invoices; English
// LTR and Arabic RTL). Rows come from /api/invoices/ a page at a time (more
// load as you scroll); the stat cards, filter options and "Total shown" come
// from /api/invoices/summary/. See model.js for how each figure is derived.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import "../../assets/warba/tokens.css";
import "./invoices.css";
import { useDismiss, useHeadFilters, HeadFilter, HeadOpt, HeadSearch, HeadLabel, HeadSep, HeadClear } from "./listParts";
import { Ic, P, Pill, Money, fwd } from "./ui";
import { LangProvider, useLang } from "../auth/flow/lang";
import { initialsOf } from "../../utils/InitialsAvatar";
import KpiCarousel from "../../utils/KpiCarousel";
import { getInvoicesPage, getInvoiceSummary } from "../../utils/api/invoices";
import { buildRow, buildSummary } from "./model";
import NewInvoiceModal from "./NewInvoiceModal";

const PAGE_SIZE = 20;

// "205 invoices" / "205 فاتورة" with the design's Arabic number forms.
export function itemsLabel(n, en) {
  if (en) return `${n} ${n === 1 ? "invoice" : "invoices"}`;
  if (n === 1) return "فاتورة واحدة";
  if (n === 2) return "فاتورتان";
  return n >= 3 && n <= 10 ? `${n} فواتير` : `${n} فاتورة`;
}

const TEXT_FILTERS = { q: "", number: "", tenantName: "", unit: "", description: "" };

// Initials circle (design 36px avatar). Arabic initials stay separate letters.
function Avatar({ name, size = 36 }) {
  const ini = initialsOf(name);
  return (
    <span className="ib-av" aria-hidden="true" style={size !== 36 ? { width: size, height: size } : undefined}>
      {ini.map((c, i) => (
        <span key={i}>{c}</span>
      ))}
    </span>
  );
}

// The navy card's Warba chevron pattern (design #iskyline).
function Skyline() {
  return (
    <svg className="ib-sky" aria-hidden="true" focusable="false" data-chev>
      <defs>
        <pattern id="ib-skyline" width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M24 4 L42 22 L35 29 L24 18 L13 29 L6 22 Z" fill="#BD9A5F" />
          <path d="M24 30 L31 37 L24 44 L17 37 Z" fill="#BD9A5F" />
        </pattern>
        {/* Fades in from the text side, as in the Warba design. */}
        <linearGradient id="ib-skylineg" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id="ib-skylinem">
          <rect width="100%" height="100%" fill="url(#ib-skylineg)" />
        </mask>
      </defs>
      <rect width="100%" height="100%" fill="url(#ib-skyline)" mask="url(#ib-skylinem)" opacity="0.16" />
    </svg>
  );
}

function Kpi({ navy, label, value, unit, icon, delta, deltaTone }) {
  return (
    <div className={`ib-kpi${navy ? " navy" : ""}`}>
      {navy && <Skyline />}
      <div className="ib-kpi-h">
        <span className="mk-ovl">{label}</span>
        <span className="ib-kpi-ic">
          <Ic d={icon} size={20} />
        </span>
      </div>
      <div className="ib-kpi-v">
        <span className="num" dir="ltr">
          {value}
        </span>
        <span className="ib-kpi-u">{unit}</span>
      </div>
      {delta ? <div className={`num ib-kpi-d${deltaTone ? ` ${deltaTone}` : ""}`}>{delta}</div> : <div className="ib-kpi-d">&nbsp;</div>}
    </div>
  );
}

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
  const t = {
    filters: tr("تصفية", "Filters"),
    reset: tr("إعادة تعيين", "Reset"),
    clear: tr("مسح", "Clear"),
    status: tr("الحالة", "Status"),
    kind: tr("نوع الفاتورة", "Invoice type"),
    month: tr("الشهر", "Month"),
    prop: tr("العقار", "Property"),
    unit: tr("الوحدة", "Unit"),
    range: tr("نطاق التاريخ", "Date range"),
    from: tr("من", "From"),
    to: tr("إلى", "To"),
  };
  const th = {
    no: tr("البحث برقم الفاتورة", "Search by invoice number"),
    noPh: tr("رقم الفاتورة", "Invoice number"),
    ten: tr("البحث باسم المستأجر", "Search by tenant name"),
    tenPh: tr("اسم المستأجر", "Tenant name"),
    prop: tr("التصفية حسب العقار أو الوحدة", "Filter by property or unit"),
    unitPh: tr("رقم الوحدة", "Unit number"),
    desc: tr("التصفية حسب البيان", "Filter by description"),
    descPh: tr("البيان", "Description"),
    due: tr("التصفية حسب تاريخ الاستحقاق", "Filter by due date"),
    st: tr("التصفية حسب الحالة", "Filter by status"),
  };
  const statusOpts = vm.statusOpts.some((o) => o.value === status) ? vm.statusOpts : [...vm.statusOpts, { value: status, label: status }];
  const go = (href) => () => navigate(href);
  const itemsTxt = itemsLabel(count, en);
  const shownAmt = statsLoading ? "—" : vm.shownAmt;
  const shown = en ? (
    <>
      KD <span dir="ltr">{shownAmt}</span>
    </>
  ) : (
    <>
      <span dir="ltr">{shownAmt}</span> د.ك
    </>
  );
  const dash = (v) => (statsLoading ? "—" : v);
  const kind = (v) => <span className={`ib-chip${v.kindMain ? " main" : ""}`}>{v.kindTxt}</span>;
  const dueSub = (v) => v.dueSub && <span className={`num ib-sub ${v.dueTone}`}>{v.dueSub}</span>;
  const selectField = (id, label, value, onChange, options) => (
    <div className="np-field">
      <label htmlFor={id}>{label}</label>
      <div className="ctl">
        <select id={id} value={value} onChange={onChange}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <span className="caret">
          <Ic d={P.caret} size={18} />
        </span>
      </div>
    </div>
  );

  return (
    <div className="mki ib" dir={dir} lang={lang}>
      <main className="ib-main">
        <nav className="ib-crumb" aria-label={tr("مسار التنقل", "Breadcrumb")}>
          <Link to="/dashboard">{tr("الرئيسية", "Home")}</Link>
          <span aria-hidden="true" className="ib-crumb-s">
            <Ic d={fwd(en)} size={15} />
          </span>
          <span aria-current="page">{tr("الفواتير", "Invoices")}</span>
        </nav>

        <div className="ib-head">
          <div className="ib-head-t">
            <h1 className="ib-h1">{tr("الفواتير", "Invoices")}</h1>
            <span className="ib-head-s">{tr("جميع الفواتير الصادرة في عقاراتك", "All invoices issued across your properties")}</span>
          </div>
          <button type="button" className="ib-newbtn" onClick={() => setNiOpen(true)} aria-label={tr("فاتورة جديدة", "New invoice")} title={tr("فاتورة جديدة", "New invoice")}>
            <Ic d={P.plus} size={18} />
            <span className="ib-newlbl">{tr("فاتورة جديدة", "New invoice")}</span>
          </button>
        </div>

        <KpiCarousel className="ib-kpis" tr={tr} aria-label={tr("ملخص الفواتير", "Invoices at a glance")} aria-busy={statsLoading || undefined}>
          <Kpi navy label={s.owed.label} value={dash(s.owed.value)} unit={unit} icon={P.bell} delta={statsLoading ? null : s.owed.delta} />
          <Kpi label={s.coll.label} value={dash(s.coll.value)} unit={unit} icon={P.check} delta={statsLoading ? null : s.coll.delta} deltaTone="ok" />
          <Kpi label={s.due.label} value={dash(s.due.value)} unit={unit} icon={P.cal} delta={statsLoading ? null : s.due.delta} />
          <Kpi label={s.rate.label} value={dash(s.rate.value)} unit="%" icon={P.chart} delta={statsLoading ? null : s.rate.delta} />
        </KpiCarousel>

        {/* Phones: search, count and the filter popover (wider screens filter from the column headers). */}
        <div className="ib-tool">
          <div className="ib-srch">
            <Ic d={P.search} size={16} />
            <input
              className="pin"
              type="search"
              dir={dir}
              value={text.q}
              onChange={(e) => setT("q")(e.target.value)}
              placeholder={tr("ابحث برقم الفاتورة أو المستأجر أو الوحدة", "Search invoice, tenant or unit")}
              aria-label={tr("ابحث برقم الفاتورة أو المستأجر أو الوحدة", "Search invoice, tenant or unit")}
            />
          </div>
          <span className="ib-tcount num" aria-live="polite">
            {loading ? "" : itemsTxt}
          </span>
          <details className="ib-fltr" ref={fltrRef}>
            <summary className="ib-fbtn" aria-label={t.filters} title={t.filters}>
              <Ic d={P.funnel} size={20} />
              {active > 0 && <span className="ib-fcount num">{active}</span>}
            </summary>
            <div className="ib-fpop" role="dialog" aria-label={t.filters}>
              <div className="ib-fpop-h">
                <b>{t.filters}</b>
                <button type="button" className="lnk" onClick={resetFilters}>
                  {t.reset}
                </button>
              </div>
              {selectField("ib-f-st", t.status, status, (e) => setStatus(e.target.value), statusOpts)}
              {selectField("ib-f-kind", t.kind, invoiceType, (e) => setInvoiceType(e.target.value), vm.typeOpts)}
              {selectField("ib-f-month", t.month, dueMonth, (e) => pickMonth(e.target.value), vm.monthOpts)}
              {selectField("ib-f-prop", t.prop, property, (e) => setProperty(e.target.value), vm.propOpts)}
            </div>
          </details>
        </div>

        <section className="ib-card" aria-label={tr("الفواتير", "Invoices")}>
          {listQ.isError ? (
            <p role="alert" className="ib-error">
              {tr("تعذّر تحميل الفواتير. حاول مرة أخرى.", "Could not load invoices. Please try again.")}
            </p>
          ) : (
            <>
              <div className="ib-tablewrap">
                <table className="ib-tbl">
                  <thead>
                    <tr>
                      <th className="c1">
                        <HeadFilter label={tr("الفاتورة", "Invoice")} title={th.no} search on={typed.number} width={240}>
                          <HeadSearch value={text.number} onChange={setT("number")} placeholder={th.noPh} dir="ltr" />
                          {text.number && <HeadClear onClick={() => setT("number")("")}>{t.clear}</HeadClear>}
                        </HeadFilter>
                      </th>
                      <th className="c2">
                        <HeadFilter label={tr("المستأجر", "Tenant")} title={th.ten} search on={typed.tenantName} width={260}>
                          <HeadSearch value={text.tenantName} onChange={setT("tenantName")} placeholder={th.tenPh} dir={dir} />
                          {text.tenantName && <HeadClear onClick={() => setT("tenantName")("")}>{t.clear}</HeadClear>}
                        </HeadFilter>
                      </th>
                      <th className="c3">
                        <HeadFilter label={tr("العقار · الوحدة", "Property · unit")} title={th.prop} on={property || typed.unit} width={260}>
                          <HeadLabel>{t.unit}</HeadLabel>
                          <HeadSearch value={text.unit} onChange={setT("unit")} placeholder={th.unitPh} dir={dir} />
                          <HeadSep />
                          <HeadLabel>{t.prop}</HeadLabel>
                          <div className="ib-thf-list">
                            {vm.propChoices.map((o) => (
                              <HeadOpt key={o.value || "all"} keepOpen on={property === o.value} label={o.label} count={o.count} onPick={() => setProperty(o.value)} />
                            ))}
                          </div>
                          {(property || text.unit) && (
                            <HeadClear
                              onClick={() => {
                                setProperty("");
                                setT("unit")("");
                              }}
                            >
                              {t.clear}
                            </HeadClear>
                          )}
                        </HeadFilter>
                      </th>
                      <th className="c4">
                        <HeadFilter label={tr("البيان", "Description")} title={th.desc} on={invoiceType || typed.description} width={240}>
                          <HeadSearch value={text.description} onChange={setT("description")} placeholder={th.descPh} dir={dir} />
                          <HeadSep />
                          <HeadLabel>{t.kind}</HeadLabel>
                          <div className="ib-thf-list">
                            {vm.typeChoices.map((o) => (
                              <HeadOpt key={o.value || "all"} on={invoiceType === o.value} label={o.label} count={o.count} onPick={() => setInvoiceType(o.value)} />
                            ))}
                          </div>
                          {(invoiceType || text.description) && (
                            <HeadClear
                              onClick={() => {
                                setInvoiceType("");
                                setT("description")("");
                              }}
                            >
                              {t.clear}
                            </HeadClear>
                          )}
                        </HeadFilter>
                      </th>
                      <th className="c5">
                        <HeadFilter label={tr("تاريخ الاستحقاق", "Due date")} title={th.due} on={dueMonth || dueFrom || dueTo} width={280} alignEnd>
                          <HeadLabel>{t.range}</HeadLabel>
                          <div className="ib-thf-rng">
                            <label>
                              {t.from}
                              <input className="pin dt" type="date" value={dueFrom} max={dueTo || undefined} onChange={setRange("from")} aria-label={t.from} />
                            </label>
                            <label>
                              {t.to}
                              <input className="pin dt" type="date" value={dueTo} min={dueFrom || undefined} onChange={setRange("to")} aria-label={t.to} />
                            </label>
                          </div>
                          <HeadSep />
                          <HeadLabel>{t.month}</HeadLabel>
                          <div className="ib-thf-list">
                            {vm.monthChoices.map((o) => (
                              <HeadOpt key={o.value || "all"} on={dueMonth === o.value} label={o.label} count={o.count} onPick={() => pickMonth(o.value)} />
                            ))}
                          </div>
                          {(dueMonth || dueFrom || dueTo) && <HeadClear onClick={() => pickMonth("")}>{t.reset}</HeadClear>}
                        </HeadFilter>
                      </th>
                      <th className="c6 ib-amt">{tr("المبلغ", "Amount")}</th>
                      <th className="c7">
                        <HeadFilter label={t.status} title={th.st} on={status} width={200} alignEnd role="menu">
                          {vm.statusChoices.map((o) => (
                            <HeadOpt key={o.value || "all"} on={status === o.value} label={o.label} count={o.count} onPick={() => setStatus(o.value)} />
                          ))}
                        </HeadFilter>
                      </th>
                    </tr>
                  </thead>
                  {!loading && rows.length > 0 && (
                    <tbody>
                      {rows.map((v) => (
                        <tr key={v.id} className="irow" onClick={go(v.href)}>
                          <td>
                            <div className="ib-col ib-c-no">
                              <Link className="ib-no num" to={v.href} onClick={(e) => e.stopPropagation()} aria-label={tr(`تفاصيل الفاتورة ${v.no}`, `Invoice ${v.no} details`)}>
                                <span dir="ltr">№{v.no}</span>
                              </Link>
                              {v.kindTxt && kind(v)}
                            </div>
                          </td>
                          <td>
                            <div className="ib-who">
                              <Avatar name={v.avatarName} />
                              <div className="ib-col">
                                <span className="ib-strong">{v.tenant}</span>
                                <span className="num ib-mut">{v.ctr}</span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="ib-col">
                              <span className="ib-strong nw">{v.prop}</span>
                              <span className="ib-mut nw">{[v.unitTxt, v.typeTxt].filter(Boolean).join(" · ")}</span>
                            </div>
                          </td>
                          <td>
                            <div className="ib-col">
                              <span className="ib-desc ib-strong" title={v.desc}>
                                {v.desc}
                              </span>
                              <span className="num ib-mut ib-iss">{v.sub}</span>
                            </div>
                          </td>
                          <td className="nw">
                            <div className="ib-col">
                              <span className="num ib-due">
                                <bdi dir="ltr">{v.dueTxt}</bdi>
                              </span>
                              {dueSub(v)}
                            </div>
                          </td>
                          <td className="nw ib-amt ib-strong">
                            <Money v={v.amount} en={en} />
                          </td>
                          <td className="nw">
                            <Pill tone={v.tone}>{v.stLabel}</Pill>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  )}
                  {!loading && rows.length > 0 && (
                    <tfoot>
                      <tr className="num">
                        <td colSpan={5}>{itemsTxt}</td>
                        <td className="ib-amt">{shown}</td>
                        <td />
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>

              {loading ? (
                <div aria-busy="true" className="ib-skels">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <span key={i} className="mk-skel ib-skel" />
                  ))}
                </div>
              ) : rows.length === 0 ? (
                <div className="ib-empty">
                  <span className="ib-empty-ic" aria-hidden="true">
                    <Ic d={P.receipt} size={24} />
                  </span>
                  <span className="ib-empty-t">{tr("لا توجد فواتير مطابقة", "No invoices match")}</span>
                  <span className="ib-empty-b">{tr("جرّب فلتراً أو كلمة بحث مختلفة.", "Try a different filter or search term.")}</span>
                  <button
                    type="button"
                    className="lnk"
                    onClick={() => {
                      resetFilters();
                      setT("q")("");
                    }}
                  >
                    {tr("إعادة تعيين الفلاتر", "Reset filters")}
                  </button>
                </div>
              ) : (
                <div className="ib-grid">
                  {rows.map((v) => (
                    <Link key={v.id} className="ib-gcard" to={v.href} aria-label={tr(`تفاصيل الفاتورة ${v.no}`, `Invoice ${v.no} details`)}>
                      <div className="ib-gcard-h">
                        <Avatar name={v.avatarName} />
                        <div className="ib-col" style={{ flex: 1 }}>
                          <span className="ib-strong">{v.tenant}</span>
                          <span className="num ib-mut">
                            <span dir="ltr" className="nw">
                              №{v.no}
                            </span>{" "}
                            · {v.prop} · {v.unitTxt}
                          </span>
                        </div>
                        <Pill tone={v.tone}>{v.stLabel}</Pill>
                      </div>
                      <div className="ib-gcard-b">
                        <div className="ib-fact">
                          <span className="ib-fact-l">{tr("المبلغ", "Amount")}</span>
                          <b className="num">
                            <Money v={v.amount} en={en} />
                          </b>
                          <span className="ib-mut">{v.desc}</span>
                        </div>
                        <div className="ib-fact">
                          <span className="ib-fact-l">{tr("تاريخ الاستحقاق", "Due date")}</span>
                          <b className="num">
                            <bdi dir="ltr">{v.dueTxt}</bdi>
                          </b>
                          {dueSub(v)}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}

          {hasNextPage && rows.length > 0 && (
            <div ref={moreRef} className="ib-inf" role="status">
              <span className="mk-spin" aria-hidden="true" />
              {tr("جارٍ تحميل المزيد…", "Loading more…")}
            </div>
          )}
          {!loading && rows.length > 0 && (
            <div className="ib-mfoot num">
              <b>{itemsTxt}</b>
              <b>{shown}</b>
            </div>
          )}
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
