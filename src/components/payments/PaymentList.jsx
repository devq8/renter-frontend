// Payments page, ported from the Warba design ../mullak_frontend_web/src/design/mullak/PaymentsBody.dc.html
// (Payments / PaymentsDetail boards). Rows come from /api/payments/all/ a page at a
// time, the cards from /api/payments/summary/. Desktop and tablet: a table with
// filters in the headers and sorting on "Paid on". Phones: search, a filter
// sheet and cards. A row opens PaymentModal (/payment/:id opens it straight
// away); the last column opens the tenant's payment confirmation. See model.js.
// The Bank transfers tab, transfer details and bank accounts: transfers.jsx.
import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import "../../assets/warba/tokens.css";
import "./payments.css";
import { LangProvider, useLang } from "../auth/flow/lang";
import { Modal } from "../auth/flow/ds";
import KpiCarousel from "../../utils/KpiCarousel";
import { getAllPaymentsList, getBankAccounts, getPaymentSummary, getPaymentTransfers } from "../../utils/api/payment";
import { buildAccount, buildPlaces, buildRow, buildSummary, filterTags, EMPTY_FILTERS, METHODS, RANGES, STATUS_FILTERS } from "./model";
import { Amt, Btn, DIcon, Icon, Kpi, KpiSkeleton, Method, Note, Pill, Spin, Tag, TransferCell, kd, useClosing, useMode } from "./parts";
import { GCard, PlaceFields, Select, WTable } from "./table";
import PaymentModal from "./PaymentModal";
import { useAccount } from "../../utils/auth/account";
import { BankModal, Tabs, TransferModal, TransfersPanel } from "./transfers";

const PAGE_SIZE = 10;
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
        title={placesOnly ? tr("تصفية التحويلات", "Filter transfers") : tr("تصفية المدفوعات", "Filter payments")}
        footer={
          <>
            <Btn kind="out" onClick={() => setV({ ...v, status: "", method: "", range: "", property: "", unit: "" })}>
              {tr("مسح", "Clear")}
            </Btn>
            <Btn onClick={apply}>{placesOnly ? tr("عرض التحويلات", "Show transfers") : tr("عرض المدفوعات", "Show payments")}</Btn>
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
            options={[["", tr("أي وقت", "Any time")], ...RANGES.map(([k, e, a]) => [k, en ? e : a])]}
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

  // The next page loads when the list's end scrolls into view (design .mk-inf).
  const [sent, setSent] = useState(null);
  useEffect(() => {
    if (!sent || !hasNextPage || typeof IntersectionObserver === "undefined") return undefined;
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
    <bdi dir="ltr" className="num strong big">
      №{r.no}
    </bdi>
  );
  const who = (r) => (
    <div className="stack p2-tn" title={`${r.tenant} · ${r.unitTxt}`}>
      <span className="strong-n ell">{r.tenant}</span>
      <small className="ell">{r.unitTxt}</small>
      {tablet && <small>{r.methodTxt}</small>}
    </div>
  );
  const cnt = (r) => (
    <div className="stack">
      <span className="strong-n">{r.invCount}</span>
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
  const status = (r) => <Pill tone={r.tone}>{r.stLabel}</Pill>;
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
                <span className="num strong-n">{r.dateTxt}</span>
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
    { key: "am", header: tr("المبلغ", "Amount"), w: 136, align: "end", nowrap: true, render: (r) => <Amt txt={kd(r.amount)} unit={unit} /> },
    { key: "status", filter: { opts: statusOpts }, header: tr("الحالة", "Status"), nowrap: true, w: 120, render: status },
    { key: "trf", header: tr("التحويل", "Transfer"), nowrap: true, w: 150, render: trf },
    { key: "rc", header: <span className="sr">{tr("تأكيد الدفع", "Payment confirmation")}</span>, align: "end", w: 56, render: rc },
  ];
  const fv = { no: input.no, who: input.who, invoice: input.invoice, method: f.method, status: f.status };

  const showing = tr(`عرض ${rows.length} من ${count} دفعة`, `Showing ${rows.length} of ${count} payments`);
  const more = (
    <div ref={setSent} className="mk-inf" role="status">
      {isFetchingNextPage && (
        <>
          <Spin />
          {tr("جارٍ تحميل المزيد…", "Loading more…")}
        </>
      )}
    </div>
  );

  let body;
  if (listQ.isError) {
    body = (
      <Note
        tone="danger"
        title={tr("تعذّر تحميل المدفوعات", "We couldn't load payments")}
        action={
          <button type="button" className="lnk" onClick={() => listQ.refetch()}>
            {tr("حاول مرة أخرى", "Try again")}
          </button>
        }
      >
        {tr("لم تستجب خدمة المدفوعات. تحقق من اتصالك وحاول مرة أخرى.", "The payments service didn't respond. Check your connection and try again.")}
      </Note>
    );
  } else if (listQ.isLoading) {
    body = (
      <div aria-busy="true">
        <div className="mk-inf" role="status">
          <Spin />
          {tr("جارٍ تحميل المدفوعات…", "Loading payments…")}
        </div>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="sk-r">
            <span className="skel" />
          </div>
        ))}
      </div>
    );
  } else if (!rows.length) {
    body = (
      <div className="empty">
        <span className="empty-ic">
          <DIcon name="receipt" size={24} />
        </span>
        <b className="hd">{filtered ? tr("لا توجد مدفوعات مطابقة لهذه الفلاتر", "No payments match these filters") : tr("لا توجد مدفوعات بعد", "No payments yet")}</b>
        <span>
          {filtered ? tr("جرّب فلتراً أو كلمة بحث مختلفة.", "Try a different filter or search term.") : tr("تظهر هنا مدفوعات مستأجريك عند الدفع.", "Your tenants' payments show here once they pay.")}
        </span>
        {filtered && (
          <button type="button" className="lnk" onClick={clear}>
            {tr("مسح الفلاتر", "Clear filters")}
          </button>
        )}
      </div>
    );
  } else if (mode === "mobile") {
    body = (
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
              [tr("المبلغ", "Amount"), <Amt txt={kd(r.amount)} unit={unit} />],
              [tr("طريقة الدفع", "Method"), <Method row={r} />],
              [tr("المستأجر / الوحدة", "Tenant / unit"), who(r), "w2"],
              [tr("الفواتير", "Invoices"), cnt(r)],
              [tr("التحويل", "Transfer"), trf(r)],
            ]}
          />
        ))}
        {more}
        <div className="pmore num">{filtered ? tr(`${count} مطابقة لعوامل التصفية`, `${count} match these filters`) : showing}</div>
      </div>
    );
  } else {
    body = (
      <>
        <WTable
          mk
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
        {more}
        <div className="tfoot num">
          <span>{showing}</span>
          {!hasNextPage && (
            <span className="tf-done">
              <Icon name="CheckmarkCircle" size={14} />
              {tr("تم عرض الكل", "All loaded")}
            </span>
          )}
        </div>
      </>
    );
  }

  const pending = accounts && accounts.some((a) => a.status === "pending");
  const noBank = accounts && accounts.length === 0;
  const kwd = tr("د.ك", "KD");

  return (
    <div className={`wh-root pay py is-${mode}`} dir={dir} lang={lang}>
      <main className="page">
        <Breadcrumb en={en} tr={tr} />
        <div className="phd">
          <div className="phd-t">
            <h1>{tr("المدفوعات", "Payments")}</h1>
            <span className="phd-s">
              {statsLoading ? tr("مدفوعات مستأجريك", "Payments from your tenants") : tr(`${vm.total} دفعة من مستأجريك`, `${vm.total} payments from your tenants`)}
            </span>
          </div>
          <div className="phd-a">
            {isAdmin && (
              <Link className="np-btn out hb" to="/payment/owners" aria-label={tr("تحويلات الملاك", "Owner transfers")} title={tr("تحويلات الملاك", "Owner transfers")}>
                <DIcon name="person" size={18} />
                <span className="py-lbl">{tr("تحويلات الملاك", "Owner transfers")}</span>
              </Link>
            )}
            <Btn className="hb" onClick={() => setBankOpen(true)} aria-label={tr("الحساب البنكي", "Bank account")} title={tr("الحساب البنكي", "Bank account")}>
              <DIcon name="bank" size={18} />
              <span className="py-lbl">{tr("الحساب البنكي", "Bank account")}</span>
            </Btn>
          </div>
        </div>

        {noBank && (
          <Note
            tone="warning"
            title={tr("لا يوجد حساب بنكي مرتبط", "No bank account linked")}
            action={
              <button type="button" className="lnk" onClick={() => setBankOpen(true)}>
                {tr("التواصل مع الدعم", "Contact support")}
              </button>
            }
          >
            {tr("لن تصلك المدفوعات الإلكترونية حتى تربط حساباً بنكياً.", "Online payments can't reach you until a bank account is linked.")}
          </Note>
        )}
        {!noBank && pending && (
          <Note
            tone="info"
            title={tr("الحساب البنكي قيد المراجعة", "A bank account is under review")}
            action={
              <button type="button" className="lnk" onClick={() => setBankOpen(true)}>
                {tr("عرض الحساب", "View account")}
              </button>
            }
          >
            {tr("ستبدأ التحويلات بعد أن تتحقق ماي فاتورة من الحساب، عادةً خلال يوم إلى يومي عمل.", "Transfers start once MyFatoorah verifies it, usually within 1 to 2 working days.")}
          </Note>
        )}

        {statsLoading ? (
          <KpiSkeleton />
        ) : (
          <KpiCarousel className="stats" tr={tr} aria-label={tr("ملخص المدفوعات", "Payments at a glance")}>
            <Kpi navy label={tr("المحصّل هذا الشهر", "Collected this month")} value={vm.collected.value} unit={kwd} icon="receipt" delta={vm.collected.delta} />
            <Kpi label={tr("بانتظار التحويل", "To be transferred")} value={vm.toTransfer.value} unit={kwd} icon="cal" delta={vm.toTransfer.delta} tone="info" />
            <Kpi label={tr("المحوَّل هذا الشهر", "Transferred this month")} value={vm.transferred.value} unit={kwd} icon="check" delta={vm.transferred.delta} tone="success" />
            <Kpi label={tr("متأخرات مطلوب دفعها", "Overdue to be paid")} value={vm.overdue.value} unit={kwd} icon="flag" delta={vm.overdue.delta} tone="danger" />
          </KpiCarousel>
        )}

        {tab === "payments" && !listQ.isError && mode === "mobile" && (
          <div className="pf">
            <div className="sbox">
              <DIcon name="search" size={16} />
              <input
                type="search"
                className="pin"
                dir={dir}
                value={input.search}
                onChange={(e) => text("search")(e.target.value)}
                placeholder={tr("ابحث بالمرجع أو اسم المستأجر أو الهاتف", "Search by reference, tenant name or mobile")}
                aria-label={tr("البحث في المدفوعات", "Search payments")}
              />
              {input.search && (
                <button type="button" aria-label={tr("مسح", "Clear")} onClick={() => text("search")("")}>
                  <DIcon name="close" size={14} />
                </button>
              )}
            </div>
            <Btn kind="out" className="pf-btn" onClick={() => setSheet(true)}>
              <DIcon name="funnel" size={16} />
              {tr("التصفية", "Filters")}
              {nActive > 0 && <span className="pf-n num">{nActive}</span>}
            </Btn>
          </div>
        )}
        {tab === "transfers" && mode === "mobile" && (
          <div className="pf pf-t">
            <Btn kind="out" className="pf-btn" onClick={() => setSheet(true)}>
              <DIcon name="funnel" size={16} />
              {tr("التصفية", "Filters")}
              {nPlace > 0 && <span className="pf-n num">{nPlace}</span>}
            </Btn>
          </div>
        )}
        {(tab === "transfers" || !listQ.isError) && tags.length > 0 && (
          <div className="pf-tags">
            {tags.map(([k, l]) => (
              <Tag key={k} removeLabel={tr(`إزالة ${l}`, `Remove ${l}`)} onRemove={() => choose({ [k]: "" })}>
                {l}
              </Tag>
            ))}
            <button type="button" className="lnk" onClick={() => (tab === "payments" ? clear() : choose({ property: "", unit: "" }))}>
              {tr("مسح الفلاتر", "Clear filters")}
            </button>
          </div>
        )}
        {tab === "payments" && listQ.isError ? (
          body
        ) : (
          <section className="wcard" aria-label={tr("المدفوعات", "Payments")}>
            <div className="tabs-h">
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
          </section>
        )}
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
          <Modal
            open
            dir={dir}
            onClose={closeModal}
            closeLabel={tr("إغلاق", "Close")}
            title={tr("الدفعة غير موجودة", "Payment not found")}
            footer={<Btn onClick={closeModal}>{tr("إغلاق", "Close")}</Btn>}
          >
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
