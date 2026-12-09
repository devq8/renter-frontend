// Payments page, ported from the Claude Design file
// src/design/Property Management Dashboard/pay/app.jsx (PaymentsList) with the
// table pieces of ten/parts.jsx. Rows come from /api/payments/all/ a page at a
// time, the cards from /api/payments/summary/. Desktop and tablet: a table with
// filters in the headers and sorting on "Paid on". Phones: search, a filter
// sheet and cards. A row opens PaymentModal (/payment/:id opens it straight
// away); the last column opens the tenant's payment confirmation. See model.js.
// The Bank transfers tab, transfer details and bank accounts: transfers.jsx.
import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import "../../assets/warba/tokens.css";
import "../dashboard/home/home.css";
import "./payments.css";
import { LangProvider, useLang } from "../auth/flow/lang";
import { Alert, Button, Modal, Spinner } from "../auth/flow/ds";
import { StatCard, ChevronPattern } from "../dashboard/home/parts";
import KpiCarousel from "../../utils/KpiCarousel";
import { getAllPaymentsList, getBankAccounts, getPaymentSummary, getPaymentTransfers } from "../../utils/api/payment";
import { buildAccount, buildPlaces, buildRow, buildSummary, filterTags, EMPTY_FILTERS, METHODS, RANGES, STATUS_FILTERS } from "./model";
import { Badge, Icon, Method, Money, Tag, TransferCell, useClosing } from "./parts";
import { GCard, PlaceFields, Select, WTable } from "./table";
import PaymentModal from "./PaymentModal";
import { useAccount } from "../../utils/auth/account";
import { BankModal, Tabs, TransferModal, TransfersPanel } from "./transfers";

const PAGE_SIZE = 10;
const TEXT_KEYS = ["search", "no", "who", "invoice"];

// The design's three layouts: phone < 640px, tablet < 1100px.
function useMode() {
  const read = () => {
    const w = typeof window === "undefined" ? 1440 : window.innerWidth;
    return w < 640 ? "mobile" : w < 1100 ? "tablet" : "desktop";
  };
  const [mode, setMode] = useState(read);
  useEffect(() => {
    const on = () => setMode(read());
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return mode;
}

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

// Phones: status, method and date in a bottom sheet (design FilterSheet), and
// property and unit. `placesOnly`: the Bank transfers tab's sheet.
function FilterSheet({ f, onApply, onClose: done, en, dir, tr, places, placesOnly }) {
  const [v, setV] = useState(f);
  const [closing, onClose] = useClosing(done);
  const [applying, apply] = useClosing(() => onApply(v));
  return (
    <div className={`pay-modal bsheet-w${closing || applying ? " is-closing" : ""}`}>
      <Modal
        open
        dir={dir}
        width={520}
        onClose={onClose}
        closeLabel={tr("إغلاق", "Close")}
        title={<span className="brand">{placesOnly ? tr("تصفية التحويلات", "Filter transfers") : tr("تصفية المدفوعات", "Filter payments")}</span>}
        footer={
          <>
            <Button variant="outline" onClick={() => setV({ ...v, status: "", method: "", range: "", property: "", unit: "" })}>
              {tr("مسح", "Clear")}
            </Button>
            <Button onClick={apply}>{placesOnly ? tr("عرض التحويلات", "Show transfers") : tr("عرض المدفوعات", "Show payments")}</Button>
          </>
        }
      >
        <div className="sh-f">
          <PlaceFields value={v} onChange={(x) => setV({ ...v, ...x })} places={places} tr={tr} />
          {!placesOnly && (
            <>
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
            options={[["", tr("كل طرق الدفع", "All methods")], ...Object.entries(METHODS).map(([k, o]) => [k, en ? o.en : o.ar])]}
          />
          <Select
            label={tr("الفترة", "Date range")}
            value={v.range}
            onChange={(x) => setV({ ...v, range: x })}
            options={[["", tr("أي تاريخ", "Any date")], ...RANGES.map(([k, e, a]) => [k, en ? e : a])]}
          />
            </>
          )}
        </div>
      </Modal>
    </div>
  );
}

function PaymentListPage() {
  const { en, dir, lang, tr } = useLang();
  const mode = useMode();
  const tablet = mode === "tablet";
  const navigate = useNavigate();
  const { id: openId } = useParams();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "transfers" ? "transfers" : "payments";
  const setTab = (t) => setParams(t === "transfers" ? { tab: t } : {}, { replace: true });
  const [trfId, setTrfId] = useState(null);
  const [bankOpen, setBankOpen] = useState(false);
  const accountsQ = useQuery(["payments", "bank-accounts"], getBankAccounts, { staleTime: 60 * 1000 });
  const trfCountQ = useQuery(["payments", "transfers", "count"], () => getPaymentTransfers({ pageSize: 1 }));
  const unit = tr("د.ك", "KD");
  const isAdmin = !!useAccount().data?.is_admin;

  // What the inputs show vs what reaches the backend (text filters wait 350 ms).
  const [input, setInput] = useState(EMPTY_FILTERS);
  const [f, setF] = useState(EMPTY_FILTERS);
  const [sort, setSort] = useState({ key: "dt", dir: "desc" });
  const [sheet, setSheet] = useState(false);
  useEffect(() => {
    const t = setTimeout(
      () => setF((cur) => ({ ...cur, ...Object.fromEntries(TEXT_KEYS.map((k) => [k, input[k]])) })),
      350,
    );
    return () => clearTimeout(t);
  }, [input]);
  const choose = (patch) => {
    setInput((x) => ({ ...x, ...patch }));
    setF((x) => ({ ...x, ...patch }));
  };
  const text = (key) => (v) => setInput((x) => ({ ...x, [key]: v }));
  const onFilter = (k, v) => (TEXT_KEYS.includes(k) ? text(k)(v) : choose({ [k]: v }));
  const clear = () => choose(EMPTY_FILTERS);

  const query = { ...f, ordering: sort.dir === "asc" ? "payment_date" : undefined };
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
  const places = useMemo(() => buildPlaces(summaryQ.data?.properties, en), [summaryQ.data, en]);
  const place = { property: f.property, unit: f.unit };
  const accounts = useMemo(() => (accountsQ.data ? (accountsQ.data.results || []).map((a) => buildAccount(a, en)) : null), [accountsQ.data, en]);
  const count = listQ.data?.pages?.[0]?.count ?? 0;
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = listQ;

  // Desktop and tablet load the next page when the table's end scrolls into view.
  const [sent, setSent] = useState(null);
  useEffect(() => {
    if (!sent || !hasNextPage || mode === "mobile" || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver((es) => es[0].isIntersecting && !isFetchingNextPage && fetchNextPage(), { rootMargin: "80px" });
    io.observe(sent);
    return () => io.disconnect();
  }, [sent, hasNextPage, isFetchingNextPage, fetchNextPage, mode, rows.length]);

  // /payment/:id: the row when it's loaded, else fetch that one payment.
  const loaded = openId ? rows.find((r) => String(r.id) === String(openId)) : null;
  const oneQ = useQuery(["payments", "one", openId], () => getAllPaymentsList({ id: openId, pageSize: 1 }), {
    enabled: !!openId && !loaded && !listQ.isLoading,
  });
  const opened = loaded || (oneQ.data?.results?.[0] ? buildRow(oneQ.data.results[0], { en }) : null);
  const open = (row) => navigate({ pathname: `/payment/${row.id}`, search: params.toString() ? `?${params}` : "" });
  const closeModal = () => navigate({ pathname: "/payment", search: params.toString() ? `?${params}` : "" });

  const allTags = filterTags(f, en, places);
  // The Bank transfers tab follows only the property and unit filters.
  const tags = tab === "payments" ? allTags : allTags.filter(([k]) => k === "property" || k === "unit");
  const nActive = ["no", "who", "property", "unit", "invoice", "status", "method", "range"].filter((k) => f[k]).length;
  const nPlace = ["property", "unit"].filter((k) => f[k]).length;
  const placeFields = <PlaceFields value={place} onChange={choose} places={places} tr={tr} />;
  const filtered = nActive > 0 || !!f.search.trim();
  const statsLoading = summaryQ.isLoading;

  // Cells, as the design renders them.
  const noC = (r) => (
    <bdi dir="ltr" className="num strong">
      №{r.no}
    </bdi>
  );
  const who = (r) => (
    <div className="stack p2-tn" title={`${r.tenant} · ${r.unitTxt}`}>
      <span className="strong ell">{r.tenant}</span>
      <small className="ell">{r.unitTxt}</small>
      {tablet && <small>{r.methodTxt}</small>}
    </div>
  );
  const cnt = (r) => (
    <div className="stack">
      <span className="num">{r.invCount}</span>
      <small className="num inv-nos">
        {r.invoices.map((i, k) => (
          <React.Fragment key={i.id}>
            {k > 0 && " · "}
            <Link className="inv-a" to={i.href} onClick={(e) => e.stopPropagation()} aria-label={tr(`فتح الفاتورة №${i.id}`, `Open invoice №${i.id}`)}>
              <bdi dir="ltr">№{i.id}</bdi>
            </Link>
          </React.Fragment>
        ))}
      </small>
    </div>
  );
  const trf = (r) => <TransferCell cell={r.transfer} />;
  const status = (r) => <Badge tone={r.tone}>{r.stLabel}</Badge>;
  const rc = (r) =>
    r.receiptHref ? (
      <a
        className="ib"
        href={r.receiptHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        aria-label={tr(`فتح تأكيد الدفعة №${r.no}`, `Open confirmation for payment №${r.no}`)}
      >
        <Icon name={en ? "ChevronForward" : "ChevronBack"} size={16} />
      </a>
    ) : null;

  const methodOpts = Object.entries(METHODS).map(([k, o]) => [k, en ? o.en : o.ar]);
  const statusOpts = STATUS_FILTERS.map(([k, e, a]) => [k, en ? e : a]);
  const cols = [
    {
      key: "no",
      search: { ph: tr("رقم الدفعة", "Payment number") },
      header: tablet ? tr("الدفعة", "Payment") : tr("رقم الدفعة", "Payment no."),
      nowrap: true,
      w: tablet ? 130 : 110,
      render: (r) =>
        tablet ? (
          <div className="stack">
            {noC(r)}
            <small className="num">{r.dateTxt}</small>
          </div>
        ) : (
          noC(r)
        ),
    },
    ...(tablet
      ? []
      : [
          {
            key: "dt",
            sort: true,
            header: tr("تاريخ الدفع", "Paid on"),
            nowrap: true,
            w: 116,
            render: (r) => (
              <div className="stack">
                <span className="num">{r.dateTxt}</span>
                <small className="num">{r.timeTxt}</small>
              </div>
            ),
          },
        ]),
    { key: "who", search: { ph: tr("الاسم أو الوحدة", "Name or unit"), text: true, extra: placeFields, active: nPlace > 0 }, header: tr("المستأجر / الوحدة", "Tenant / unit"), render: who },
    ...(tablet
      ? []
      : [
          { key: "method", filter: { opts: methodOpts }, header: tr("الطريقة", "Method"), nowrap: true, w: 136, render: (r) => <Method row={r} /> },
          { key: "invoice", search: { ph: tr("رقم الفاتورة", "Invoice number") }, header: tr("الفواتير", "Invoices"), nowrap: true, w: 132, render: cnt },
        ]),
    { key: "am", header: tr("المبلغ", "Amount"), w: 124, align: "end", nowrap: true, render: (r) => <Money v={r.amount} unit={unit} /> },
    { key: "status", filter: { opts: statusOpts }, header: tr("الحالة", "Status"), nowrap: true, w: 120, render: status },
    { key: "trf", header: tr("التحويل", "Transfer"), nowrap: true, w: 150, render: trf },
    { key: "rc", header: <span className="sr">{tr("تأكيد الدفع", "Payment confirmation")}</span>, align: "end", w: 56, render: rc },
  ];
  const fv = { no: input.no, who: input.who, invoice: input.invoice, method: f.method, status: f.status };

  let body;
  if (listQ.isError) {
    body = (
      <div className="err-w">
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
      <div className="pbody" aria-busy="true">
        <div className="sk-t">
          <Spinner size={18} />
          {tr("جارٍ تحميل المدفوعات…", "Loading payments…")}
        </div>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="sk-r">
            <span className="skel" style={{ width: "70%", height: 12 }} />
          </div>
        ))}
      </div>
    );
  } else if (!rows.length) {
    body = (
      <div className="pbody">
        <div className="empty">
          <span className="empty-ic">
            <Icon name="Search" size={28} />
          </span>
          <b className="hd">{filtered ? tr("لا توجد مدفوعات تطابق عوامل التصفية", "No payments match these filters") : tr("لا توجد مدفوعات بعد", "No payments yet")}</b>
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
      </div>
    );
  } else if (mode === "mobile") {
    body = (
      <div className="pbody">
        <div className="tab-cards">
          {rows.map((r) => (
            <GCard
              key={r.id}
              onClick={() => open(r)}
              head={
                <>
                  <div className="stack" style={{ flex: 1 }}>
                    {noC(r)}
                    <small className="num">{r.dateTimeTxt}</small>
                  </div>
                  {status(r)}
                </>
              }
              facts={[
                [tr("المبلغ", "Amount"), <Money v={r.amount} unit={unit} />],
                [tr("الطريقة", "Method"), <Method row={r} />],
                [tr("المستأجر / الوحدة", "Tenant / unit"), who(r), "w2"],
                [tr("الفواتير", "Invoices"), cnt(r)],
                [tr("التحويل", "Transfer"), trf(r)],
              ]}
            />
          ))}
          <div className="pmore">
            <span>{filtered ? tr(`${count} مطابقة لعوامل التصفية`, `${count} match these filters`) : tr(`عرض ${rows.length} من ${count}`, `Showing ${rows.length} of ${count}`)}</span>
            {hasNextPage && (
              <Button variant="outline" loading={isFetchingNextPage} onClick={() => fetchNextPage()}>
                {isFetchingNextPage ? tr("جارٍ التحميل…", "Loading…") : tr("تحميل المزيد", "Load more")}
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  } else {
    body = (
      <div className="pbody">
        <WTable
          cols={cols}
          rows={rows}
          onRow={open}
          className="in-card pwt-fixed"
          sort={sort}
          onSort={(k) => setSort((x) => ({ key: k, dir: x.key === k && x.dir === "desc" ? "asc" : "desc" }))}
          filters={fv}
          onFilter={onFilter}
          tr={tr}
          dir={dir}
        />
        <div ref={setSent} className="more in-t" aria-live="polite">
          {isFetchingNextPage && (
            <>
              <Spinner size={18} />
              {tr("جارٍ تحميل المزيد من المدفوعات…", "Loading more payments…")}
            </>
          )}
        </div>
        <div className="tfoot tf-c">
          <span className="tf-l" />
          <span className="tf-m">
            {tr(`عرض ${rows.length} من ${count}`, `Showing ${rows.length} of ${count}`)}
            {!hasNextPage && (
              <span className="tf-done">
                <Icon name="CheckmarkCircle" size={14} />
                {tr("تم تحميل الكل", "All loaded")}
              </span>
            )}
          </span>
          <span className="tf-r" />
        </div>
      </div>
    );
  }

  return (
    <div className={`wh-root pay is-${mode}`} dir={dir} lang={lang}>
      <main className="page">
        <Breadcrumb en={en} tr={tr} />
        <div className="phd">
          <div className="phd-l">
            <div className="phd-t">
              <h1 className="brand">{tr("المدفوعات", "Payments")}</h1>
              <span className="phd-s">
                {statsLoading ? tr("مدفوعات مستأجريك", "Payments from your tenants") : tr(`${vm.total} دفعة من مستأجريك`, `${vm.total} payments from your tenants`)}
              </span>
            </div>
          </div>
          <div className="phd-a">
            {isAdmin &&
              (mode === "mobile" ? (
                <Link className="phd-ico" to="/payment/owners" aria-label={tr("تحويلات الملاك", "Owner transfers")} title={tr("تحويلات الملاك", "Owner transfers")}>
                  <Icon name="Person" size={20} />
                </Link>
              ) : (
                <Link className="phd-lnk" to="/payment/owners">
                  <Icon name="Person" size={18} />
                  {tr("تحويلات الملاك", "Owner transfers")}
                </Link>
              ))}
            {mode === "mobile" ? (
              <button type="button" className="phd-ico" onClick={() => setBankOpen(true)} aria-label={tr("الحساب البنكي", "Bank account")} title={tr("الحساب البنكي", "Bank account")}>
                <Icon name="Business" size={20} />
              </button>
            ) : (
              <Button onClick={() => setBankOpen(true)}>
                <Icon name="Business" size={18} />
                {tr("الحساب البنكي", "Bank account")}
              </Button>
            )}
          </div>
        </div>

        {accounts && accounts.length === 0 && (
          <div className="bank-alert">
            <Alert tone="warning" title={tr("لا يوجد حساب بنكي مرتبط", "No bank account linked")}>
              {tr("تُحتجز المدفوعات الإلكترونية حتى يتم ربط حساب بنكي.", "Online payments are held until a bank account is linked.")}
            </Alert>
          </div>
        )}
        {accounts && accounts.some((a) => a.status === "pending") && (
          <div className="bank-alert">
            <Alert tone="warning" title={tr("حساب بنكي قيد المراجعة", "A bank account is under review")}>
              {tr("تُحتجز المدفوعات الإلكترونية لهذا الحساب حتى يتم التحقق منه.", "Online payments to it are held until the account is verified.")}
            </Alert>
          </div>
        )}

        {statsLoading ? (
          <div className="stats" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="skel" style={{ height: 128, borderRadius: 14 }} />
            ))}
          </div>
        ) : (
          <KpiCarousel className="stats" tr={tr}>
            <div className="accent-stat wh-stat">
              <StatCard accent label={tr("المحصّل هذا الشهر", "Collected this month")} value={vm.collected.value} unit={unit} iconNode={<Icon name="Receipt" size={20} />} delta={vm.collected.delta} deltaDir={vm.collected.dir} arrow={false} />
              <ChevronPattern en={en} />
            </div>
            <div className="wh-stat">
              <StatCard label={tr("بانتظار التحويل", "To be transferred")} value={vm.toTransfer.value} unit={unit} iconNode={<Icon name="Calendar" size={20} />} delta={vm.toTransfer.delta} deltaDir="up" arrow={false} />
            </div>
            <div className="wh-stat">
              <StatCard label={tr("المحوّل هذا الشهر", "Transferred this month")} value={vm.transferred.value} unit={unit} iconNode={<Icon name="CheckmarkCircle" size={20} />} delta={vm.transferred.delta} deltaDir="up" arrow={false} />
            </div>
            <div className="wh-stat">
              <StatCard label={tr("مبالغ مستحقة الدفع", "Overdue to be paid")} value={vm.overdue.value} unit={unit} iconNode={<Icon name="Flag" size={20} />} delta={vm.overdue.delta} deltaDir="down" arrow={false} />
            </div>
          </KpiCarousel>
        )}

        <section className="sec">
          {tab === "payments" && !listQ.isError && mode === "mobile" && (
            <div className="pf">
              <div className="pf-q">
                <div className="sbox">
                  <Icon name="Search" size={18} />
                  <input
                    type="search"
                    dir={dir}
                    value={input.search}
                    onChange={(e) => text("search")(e.target.value)}
                    placeholder={tr("ابحث بالمرجع أو اسم المستأجر أو الهاتف", "Search by reference, tenant name or mobile")}
                    aria-label={tr("البحث في المدفوعات", "Search payments")}
                  />
                  {input.search && (
                    <button type="button" aria-label={tr("مسح", "Clear")} onClick={() => text("search")("")}>
                      <Icon name="Close" size={16} />
                    </button>
                  )}
                </div>
              </div>
              <span className="pf-btn">
                <Button variant="outline" onClick={() => setSheet(true)} style={{ height: 44 }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M3 5h18l-7 8.5V19l-4 2v-7.5L3 5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                  </svg>
                  {tr("التصفية", "Filters")}
                  {nActive > 0 && <span className="pf-n">{nActive}</span>}
                </Button>
              </span>
            </div>
          )}
          {tab === "transfers" && mode === "mobile" && (
            <div className="pf pf-t">
              <span className="pf-btn">
                <Button variant="outline" onClick={() => setSheet(true)} style={{ height: 44 }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M3 5h18l-7 8.5V19l-4 2v-7.5L3 5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                  </svg>
                  {tr("التصفية", "Filters")}
                  {nPlace > 0 && <span className="pf-n">{nPlace}</span>}
                </Button>
              </span>
            </div>
          )}
          {(tab === "transfers" || !listQ.isError) && tags.length > 0 && (
            <div className="pf-tags">
              {tags.map(([k, l]) => (
                <Tag key={k} removeLabel={tr(`إزالة ${l}`, `Remove ${l}`)} onRemove={() => choose({ [k]: "" })}>
                  {l}
                </Tag>
              ))}
              <button type="button" className="lnk-b" onClick={() => (tab === "payments" ? clear() : choose({ property: "", unit: "" }))}>
                {tr("مسح عوامل التصفية", "Clear filters")}
              </button>
            </div>
          )}
          {tab === "payments" && listQ.isError ? (
            body
          ) : (
            <div className="wcard">
              <div className="card-h tabs-h">
                <Tabs
                  label={tr("المدفوعات والتحويلات", "Payments and transfers")}
                  active={tab}
                  onSelect={setTab}
                  items={[
                    { key: "payments", label: tr("المدفوعات", "Payments"), count: statsLoading ? null : vm.total },
                    { key: "transfers", label: tr("التحويلات البنكية", "Bank transfers"), count: trfCountQ.data ? trfCountQ.data.count : null },
                  ]}
                />
              </div>
              {tab === "payments" ? body : <TransfersPanel tr={tr} en={en} dir={dir} mode={mode} accounts={accounts} onOpen={(t) => setTrfId(t.id)} place={place} placeFields={placeFields} />}
            </div>
          )}
        </section>
      </main>

      {sheet && (
        <FilterSheet
          f={f}
          en={en}
          dir={dir}
          tr={tr}
          places={places}
          placesOnly={tab === "transfers"}
          onClose={() => setSheet(false)}
          onApply={(v) => {
            choose(tab === "transfers" ? { property: v.property, unit: v.unit } : { status: v.status, method: v.method, range: v.range, property: v.property, unit: v.unit });
            setSheet(false);
          }}
        />
      )}
      {bankOpen && <BankModal accounts={accounts || []} loading={accountsQ.isLoading} tr={tr} dir={dir} mode={mode} onClose={() => setBankOpen(false)} />}
      {trfId && !openId && <TransferModal id={trfId} place={place} places={places} tr={tr} en={en} dir={dir} mode={mode} onClose={() => setTrfId(null)} onPayment={open} />}
      {openId && opened && <PaymentModal row={opened} en={en} dir={dir} tr={tr} mode={mode} onClose={closeModal} />}
      {openId && !opened && oneQ.isFetched && (
        <div className="pay-modal">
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
