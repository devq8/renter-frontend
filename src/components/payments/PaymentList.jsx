// Payments page, ported from the Claude Design file
// src/design/Property Management Dashboard/pay/app.jsx (Payments.html). Rows
// come from /api/payments/all/ a page at a time (more load as you scroll), the
// cards from /api/payments/summary/. Filters sit in the column headers on
// desktop and tablet and in a sheet on phones. A row opens PaymentModal;
// /payment/:id opens it straight away. See model.js for how each figure is
// derived. Bank transfers (tab, column, cards) come in a later step.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import "../../assets/warba/tokens.css";
import "../dashboard/home/home.css";
import "../properties/properties.css";
import "./payments.css";
import { LangProvider, useLang } from "../auth/flow/lang";
import { Alert, Button, Modal } from "../auth/flow/ds";
import { StatCard, ChevronPattern } from "../dashboard/home/parts";
import KpiCarousel from "../../utils/KpiCarousel";
import HeaderFilter, { FilterOption, HeaderSearch } from "../../utils/HeaderFilter";
import InitialsAvatar from "../../utils/InitialsAvatar";
import { getAllPaymentsList, getPaymentSummary } from "../../utils/api/payment";
import { buildRow, buildSummary, countLabel, filterTags, EMPTY_FILTERS, METHODS, RANGES, STATUS_FILTERS } from "./model";
import { Badge, Icon, Method, Money } from "./parts";
import PaymentModal from "./PaymentModal";

const PAGE_SIZE = 20;
const TEXT_KEYS = ["search", "no", "who", "invoice"];

function Breadcrumb({ en, tr }) {
  return (
    <nav className="wp-crumbs" aria-label={tr("مسار التنقل", "Breadcrumb")}>
      <Link to="/dashboard">{tr("الرئيسية", "Home")}</Link>
      <span className="sep" aria-hidden="true">
        <Icon name={en ? "ChevronForward" : "ChevronBack"} size={15} />
      </span>
      <span aria-current="page">{tr("المدفوعات", "Payments")}</span>
    </nav>
  );
}

const FunnelIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M3 5h18l-7 8.5V19l-4 2v-7.5L3 5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);

function Select({ label, value, onChange, options }) {
  return (
    <label className="wpay-field">
      <span>{label}</span>
      <span className="wpay-sel">
        <select value={value} onChange={(e) => onChange(e.target.value)}>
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

// Phones: status, method and date in a bottom sheet.
function FilterSheet({ f, onApply, onClose, en, dir, tr }) {
  const [v, setV] = useState(f);
  const L = (o) => (en ? o.en : o.ar);
  return (
    <div className="wpay-modal sheet">
      <Modal
        open
        dir={dir}
        width={520}
        onClose={onClose}
        closeLabel={tr("إغلاق", "Close")}
        title={<span className="brand">{tr("تصفية المدفوعات", "Filter payments")}</span>}
        footer={
          <>
            <Button variant="outline" onClick={() => setV({ ...v, status: "", method: "", range: "" })}>
              {tr("مسح", "Clear")}
            </Button>
            <Button onClick={() => onApply(v)}>{tr("عرض المدفوعات", "Show payments")}</Button>
          </>
        }
      >
        <div className="wpay-sheet">
          <Select
            label={tr("الحالة", "Status")}
            value={v.status}
            onChange={(x) => setV({ ...v, status: x })}
            options={[["", tr("كل الحالات", "All statuses")], ...STATUS_FILTERS.map(([k, e, a]) => [k, en ? e : a])]}
          />
          <Select
            label={tr("طريقة الدفع", "Method")}
            value={v.method}
            onChange={(x) => setV({ ...v, method: x })}
            options={[["", tr("كل طرق الدفع", "All methods")], ...Object.entries(METHODS).map(([k, o]) => [k, L(o)])]}
          />
          <Select
            label={tr("الفترة", "Date range")}
            value={v.range}
            onChange={(x) => setV({ ...v, range: x })}
            options={[["", tr("أي تاريخ", "Any date")], ...RANGES.map(([k, e, a]) => [k, en ? e : a])]}
          />
        </div>
      </Modal>
    </div>
  );
}

function PaymentListPage() {
  const { en, dir, lang, tr } = useLang();
  const navigate = useNavigate();
  const { id: openId } = useParams();
  const moreRef = useRef(null);
  const unit = tr("د.ك", "KD");

  // What the inputs show vs what reaches the backend (text filters wait 350 ms).
  const [input, setInput] = useState(EMPTY_FILTERS);
  const [f, setF] = useState(EMPTY_FILTERS);
  const [oldest, setOldest] = useState(false);
  const [sheet, setSheet] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setF((cur) => ({ ...input, ...Object.fromEntries(Object.entries(cur).filter(([k]) => !TEXT_KEYS.includes(k))) })), 350);
    return () => clearTimeout(t);
  }, [input]);
  // Choices (status, method, date) apply at once.
  const choose = (patch) => {
    setInput((x) => ({ ...x, ...patch }));
    setF((x) => ({ ...x, ...patch }));
  };
  const text = (key) => (v) => setInput((x) => ({ ...x, [key]: v }));
  const clear = () => {
    setInput(EMPTY_FILTERS);
    setF(EMPTY_FILTERS);
  };
  const removeTag = (key) => {
    setInput((x) => ({ ...x, [key]: "" }));
    setF((x) => ({ ...x, [key]: "" }));
  };

  const query = { ...f, ordering: oldest ? "payment_date" : undefined };
  const listQ = useInfiniteQuery(
    ["payments", "list", query],
    ({ pageParam = 1 }) => getAllPaymentsList({ ...query, page: pageParam, pageSize: PAGE_SIZE }),
    { getNextPageParam: (last, all) => (last?.next ? all.length + 1 : undefined), keepPreviousData: true },
  );
  const summaryQ = useQuery(["payments", "summary"], getPaymentSummary);

  const rows = useMemo(
    () => (listQ.data?.pages || []).flatMap((p) => p?.results || []).map((p) => buildRow(p, { en })),
    [listQ.data, en],
  );
  const vm = useMemo(() => buildSummary(summaryQ.data, en), [summaryQ.data, en]);
  const count = listQ.data?.pages?.[0]?.count ?? 0;
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = listQ;

  // /payment/:id: the row when it's loaded, else fetch that one payment.
  const loaded = openId ? rows.find((r) => String(r.id) === String(openId)) : null;
  const oneQ = useQuery(["payments", "one", openId], () => getAllPaymentsList({ id: openId, pageSize: 1 }), {
    enabled: !!openId && !loaded && !listQ.isLoading,
  });
  const opened = loaded || (oneQ.data?.results?.[0] ? buildRow(oneQ.data.results[0], { en }) : null);
  const open = (row) => navigate(`/payment/${row.id}`);
  const closeModal = () => navigate("/payment");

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

  const tags = filterTags(f, en);
  const nSheet = ["status", "method", "range"].filter((k) => f[k]).length;
  const filtered = tags.length > 0 || !!f.search.trim();
  const statsLoading = summaryQ.isLoading;
  const L = (o) => (en ? o.en : o.ar);

  const searchFilter = (key, label, title, placeholder) => (
    <HeaderFilter label={label} title={title} active={!!input[key].trim()}>
      <HeaderSearch value={input[key]} onChange={text(key)} dir={dir} placeholder={placeholder} clearLabel={tr("مسح", "Clear")} />
    </HeaderFilter>
  );
  const choiceFilter = (key, label, title, options) => (
    <HeaderFilter label={label} title={title} icon="funnel" active={!!f[key]}>
      {(close) => (
        <div role="menu">
          {[["", tr("الكل", "All")], ...options].map(([v, l]) => (
            <FilterOption
              key={v || "all"}
              checked={f[key] === v}
              onSelect={() => {
                choose({ [key]: v });
                close();
              }}
            >
              {l}
            </FilterOption>
          ))}
        </div>
      )}
    </HeaderFilter>
  );

  const invLinks = (r) => (
    <span className="wpay-invn num">
      {r.invoices.map((i, k) => (
        <React.Fragment key={i.id}>
          {k > 0 && " · "}
          <Link to={i.href} onClick={(e) => e.stopPropagation()} aria-label={tr(`فتح الفاتورة №${i.id}`, `Open invoice №${i.id}`)} title={i.title}>
            <bdi dir="ltr">№{i.id}</bdi>
          </Link>
        </React.Fragment>
      ))}
    </span>
  );
  const who = (r) => (
    <div className="wpay-who" title={`${r.tenant} · ${r.unitTxt}`}>
      <InitialsAvatar name={r.avatarName} size={32} />
      <div className="wpay-col">
        <span className="wpay-strong wpay-ell">{r.tenant}</span>
        <small className="wpay-ell">{r.unitTxt}</small>
        <small className="wpay-tab-only">{r.methodTxt}</small>
      </div>
    </div>
  );

  let body;
  if (listQ.isError) {
    body = (
      <div style={{ padding: 20 }}>
        <Alert tone="danger" title={tr("تعذّر تحميل المدفوعات", "We couldn't load payments")}>
          {tr("لم تستجب خدمة المدفوعات. تحقق من اتصالك وحاول مرة أخرى.", "The payments service didn't respond. Check your connection and try again.")}
          <div style={{ marginTop: 10 }}>
            <Button variant="outline" size="sm" onClick={() => listQ.refetch()}>
              {tr("حاول مرة أخرى", "Try again")}
            </Button>
          </div>
        </Alert>
      </div>
    );
  } else if (listQ.isLoading) {
    body = (
      <div aria-busy="true" className="wpay-loading">
        <span className="wi-spin" />
        {tr("جارٍ تحميل المدفوعات…", "Loading payments…")}
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="wp-skel" />
        ))}
      </div>
    );
  } else if (rows.length === 0) {
    body = (
      <div className="wpay-empty">
        <span className="wpay-empty-ic">
          <Icon name="Search" size={28} />
        </span>
        <b>{filtered ? tr("لا توجد مدفوعات تطابق عوامل التصفية", "No payments match these filters") : tr("لا توجد مدفوعات بعد", "No payments yet")}</b>
        <span>
          {filtered
            ? tr("جرّب مرجعاً أو حالة أو طريقة دفع أو فترة مختلفة.", "Try a different reference, status, method or date range.")
            : tr("تظهر هنا مدفوعات مستأجريك عند الدفع.", "Your tenants' payments show here once they pay.")}
        </span>
        {filtered && (
          <Button variant="outline" onClick={clear}>
            {tr("مسح عوامل التصفية", "Clear filters")}
          </Button>
        )}
      </div>
    );
  } else {
    body = (
      <>
        <div className="wpay-tablewrap">
          <table className="wp-table wpay-table">
            <thead>
              <tr>
                <th className="c-no">{searchFilter("no", tr("رقم الدفعة", "Payment no."), tr("البحث برقم الدفعة", "Search by payment number"), tr("رقم الدفعة", "Payment number"))}</th>
                <th className="c-dt">
                  {choiceFilter("range", tr("تاريخ الدفع", "Paid on"), tr("تصفية بالتاريخ", "Filter by date"), RANGES.map(([k, e, a]) => [k, en ? e : a]))}
                  <button
                    type="button"
                    className="wpay-sort"
                    onClick={() => setOldest((x) => !x)}
                    aria-label={oldest ? tr("الأحدث أولاً", "Newest first") : tr("الأقدم أولاً", "Oldest first")}
                    title={oldest ? tr("الأحدث أولاً", "Newest first") : tr("الأقدم أولاً", "Oldest first")}
                  >
                    <Icon name={oldest ? "SortingUp" : "SortingDown"} size={14} />
                  </button>
                </th>
                <th className="c-who">{searchFilter("who", tr("المستأجر / الوحدة", "Tenant / unit"), tr("البحث بالمستأجر أو الوحدة", "Search by tenant or unit"), tr("الاسم أو الوحدة", "Name or unit"))}</th>
                <th className="c-me">{choiceFilter("method", tr("الطريقة", "Method"), tr("تصفية بطريقة الدفع", "Filter by method"), Object.entries(METHODS).map(([k, o]) => [k, L(o)]))}</th>
                <th className="c-inv">{searchFilter("invoice", tr("الفواتير", "Invoices"), tr("البحث برقم الفاتورة", "Search by invoice number"), tr("رقم الفاتورة", "Invoice number"))}</th>
                <th className="c-am">{tr("المبلغ", "Amount")}</th>
                <th className="c-st">{choiceFilter("status", tr("الحالة", "Status"), tr("تصفية بالحالة", "Filter by status"), STATUS_FILTERS.map(([k, e, a]) => [k, en ? e : a]))}</th>
                <th className="c-go">
                  <span className="sr-only">{tr("التفاصيل", "Details")}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr
                  key={r.id}
                  className="wp-row"
                  tabIndex={0}
                  onClick={() => open(r)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") open(r);
                  }}
                >
                  <td className="c-no">
                    <bdi dir="ltr" className="num wpay-strong">№{r.no}</bdi>
                    <small className="num wpay-tab-only">{r.dateTxt}</small>
                  </td>
                  <td className="c-dt">
                    <div className="wpay-col">
                      <span className="num">{r.dateTxt}</span>
                      <small className="num">{r.timeTxt}</small>
                    </div>
                  </td>
                  <td className="c-who">{who(r)}</td>
                  <td className="c-me">
                    <Method row={r} />
                  </td>
                  <td className="c-inv">
                    <div className="wpay-col">
                      <span className="num">{r.invCount}</span>
                      {invLinks(r)}
                    </div>
                  </td>
                  <td className="c-am">
                    <Money value={r.amtTxt} unit={unit} strong className={r.off ? "off" : ""} />
                  </td>
                  <td className="c-st">
                    <Badge tone={r.tone}>{r.stLabel}</Badge>
                  </td>
                  <td className="c-go">
                    <span className="wpay-go" aria-hidden="true">
                      <Icon name={en ? "ChevronForward" : "ChevronBack"} size={16} />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="wpay-cards">
          {rows.map((r) => (
            <button type="button" key={r.id} className="wpay-card" onClick={() => open(r)}>
              <div className="wpay-card-h">
                <div className="wpay-col" style={{ flex: 1 }}>
                  <bdi dir="ltr" className="num wpay-strong">№{r.no}</bdi>
                  <small className="num">
                    {r.dateTxt}
                    {en ? ", " : "، "}
                    {r.timeTxt}
                  </small>
                </div>
                <Badge tone={r.tone}>{r.stLabel}</Badge>
              </div>
              <div className="wpay-card-b">
                <div className="wp-fact">
                  <span className="wp-ov">{tr("المبلغ", "Amount")}</span>
                  <b>
                    <Money value={r.amtTxt} unit={unit} className={r.off ? "off" : ""} />
                  </b>
                </div>
                <div className="wp-fact">
                  <span className="wp-ov">{tr("الطريقة", "Method")}</span>
                  <b>
                    <Method row={r} />
                  </b>
                </div>
                <div className="wp-fact w2">
                  <span className="wp-ov">{tr("المستأجر / الوحدة", "Tenant / unit")}</span>
                  <b>{r.tenant}</b>
                  <small>{r.unitTxt}</small>
                </div>
                <div className="wp-fact w2">
                  <span className="wp-ov">{tr("الفواتير", "Invoices")}</span>
                  <b className="num">{r.invCount}</b>
                  {invLinks(r)}
                </div>
              </div>
            </button>
          ))}
        </div>

        {hasNextPage && (
          <div ref={moreRef} className="wpay-more">
            {isFetchingNextPage ? (
              <>
                <span className="wi-spin" />
                {tr("جارٍ تحميل المزيد…", "Loading more…")}
              </>
            ) : (
              <button type="button" className="wp-link" onClick={() => fetchNextPage()}>
                {tr("تحميل المزيد", "Load more")}
              </button>
            )}
          </div>
        )}
        <div className="wpay-foot num">
          {filtered
            ? tr(`${count} مطابقة لعوامل التصفية`, `${count} match these filters`)
            : tr(`عرض ${rows.length} من ${count}`, `Showing ${rows.length} of ${count}`)}
        </div>
      </>
    );
  }

  return (
    <div className="wh-root wpay" dir={dir} lang={lang} style={{ fontFamily: en ? "var(--font-sans)" : "var(--font-arabic)" }}>
      <main className="wh-main">
        <Breadcrumb en={en} tr={tr} />
        <div className="wp-head">
          <div className="wp-head-t" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <h1 className="brand greet" style={{ margin: 0, fontSize: 34, lineHeight: 1.2, fontWeight: 700, color: "var(--text-strong)" }}>
              {tr("المدفوعات", "Payments")}
            </h1>
            <span className="wp-sub" style={{ color: "var(--text-muted)" }}>
              {statsLoading
                ? tr("مدفوعات مستأجريك", "Payments from your tenants")
                : tr(`${vm.total} دفعة من مستأجريك`, `${vm.total} ${vm.total === 1 ? "payment" : "payments"} from your tenants`)}
            </span>
          </div>
        </div>

        <KpiCarousel className="wpay-stats" tr={tr}>
          <div className="wh-stat" style={{ "--surface-inverse": "#1c1f2a", "--text-on-inverse": "#fff" }}>
            <StatCard
              accent
              label={tr("المحصّل هذا الشهر", "Collected this month")}
              value={statsLoading ? "—" : vm.collected.value}
              unit={unit}
              iconNode={<Icon name="Receipt" size={20} />}
              delta={statsLoading ? null : vm.collected.delta}
              deltaDir={vm.collected.dir}
            />
            <ChevronPattern en={en} />
          </div>
          <div className="wh-stat">
            <StatCard
              label={tr("مبالغ مستحقة الدفع", "Overdue to be paid")}
              value={statsLoading ? "—" : vm.overdue.value}
              unit={unit}
              iconNode={<Icon name="Flag" size={20} />}
              delta={statsLoading ? null : vm.overdue.delta}
              deltaDir="down"
            />
          </div>
        </KpiCarousel>

        <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div className="wpay-pf">
            <div className="wpay-q">
              <Icon name="Search" size={18} />
              <input
                type="search"
                value={input.search}
                onChange={(e) => text("search")(e.target.value)}
                placeholder={tr("ابحث بالمرجع أو اسم المستأجر أو الهاتف", "Search by reference, tenant name or mobile")}
                aria-label={tr("البحث في المدفوعات", "Search payments")}
              />
            </div>
            <button type="button" className="wpay-fbtn" onClick={() => setSheet(true)}>
              <FunnelIcon />
              {tr("التصفية", "Filters")}
              {nSheet > 0 && <span className="wpay-fn">{nSheet}</span>}
            </button>
          </div>

          {tags.length > 0 && (
            <div className="wpay-tags">
              {tags.map(([k, l]) => (
                <span key={k} className="wpay-tag">
                  {l}
                  <button type="button" aria-label={tr(`إزالة ${l}`, `Remove ${l}`)} onClick={() => removeTag(k)}>
                    <Icon name="Close" size={12} />
                  </button>
                </span>
              ))}
              <button type="button" className="wp-link" onClick={clear}>
                {tr("مسح عوامل التصفية", "Clear filters")}
              </button>
            </div>
          )}

          <div className="wpay-box" aria-busy={listQ.isFetching || undefined}>
            {body}
          </div>
        </section>
      </main>

      {sheet && (
        <FilterSheet
          f={f}
          en={en}
          dir={dir}
          tr={tr}
          onClose={() => setSheet(false)}
          onApply={(v) => {
            choose({ status: v.status, method: v.method, range: v.range });
            setSheet(false);
          }}
        />
      )}
      {openId && opened && <PaymentModal row={opened} en={en} dir={dir} tr={tr} onClose={closeModal} />}
      {openId && !opened && oneQ.isFetched && (
        <div className="wpay-modal">
          <Modal open dir={dir} onClose={closeModal} closeLabel={tr("إغلاق", "Close")} title={tr("الدفعة غير موجودة", "Payment not found")} footer={<Button onClick={closeModal}>{tr("إغلاق", "Close")}</Button>}>
            {tr("لا توجد دفعة بهذا الرقم، أو ليست ضمن عقاراتك.", "There's no payment with this number, or it isn't on your properties.")}
          </Modal>
        </div>
      )}
    </div>
  );
}

// Inside the app Layout the language comes from its provider (the nav's
// language switch); standalone (tests) the page brings its own.
export default function PaymentList() {
  const outer = useLang();
  if (outer) return <PaymentListPage />;
  return (
    <LangProvider>
      <PaymentListPage />
    </LangProvider>
  );
}
