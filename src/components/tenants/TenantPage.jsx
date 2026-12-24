// One tenant (Warba design: ../mullak_frontend_web/src/design/mullak/TenantDetailsBody.dc.html).
// Everything on it is the caller's part: their contracts with the tenant and
// those contracts' invoices and payments (/api/contracts|invoices|payments/
// all/?tenant=<id>, scoped by the backend). An admin sees every company's, and
// whom the tenant rents from.
//
// The rating card rates on payments only (model.ratingOf): there are no legal
// cases in the system yet.
import React, { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { LangProvider, useLang } from "../auth/flow/lang";
import KpiCarousel from "../../utils/KpiCarousel";
import { useAccount } from "../../utils/auth/account";
import { getTenant, getTenantContracts, getTenantDocuments, getTenantInvoices, getTenantPayments } from "../../utils/api/tenants";
import { fmtDate } from "../invoices/model";
import { buildRow as buildPaymentRow } from "../payments/model";
import KnetMark from "../../assets/images/knet.png";
import CardMark from "../../assets/images/pay-visa.svg";
import AppleMark from "../../assets/images/pay-applepay.svg";
import { RATING, buildContracts, buildDocuments, buildInvoices, buildTenant, lastRentPaid, monthName, paymentFacts, ratingOf, termOf, waNumber } from "./model";
import { useCopyLink, useReveal } from "./common";
import { Amt, Avatar, Btn, Crumbs, DI, Empty, ErrorCard, GCard, HeadPop, Kpi, KpiNavy, Menu, More, Pill, PopOpt, PopSearch, PopSep, SortHead, Skel, Status, Table, kd, typeGlyph, useMode } from "./ui";
import { EditTenantModal, PayLinkModal, PreviewModal } from "./modals";

const LV_TONE = ["success", "warning", "orange", "danger"];
const INV_TONE = { paid: "success", due: "warning", overdue: "danger", pending: "info", cancelled: "neutral" };
const INV_TXT = { paid: ["مدفوعة", "Paid"], due: ["غير مدفوعة", "Not paid"], overdue: ["متأخرة", "Overdue"], pending: ["قادمة", "Upcoming"], cancelled: ["ملغاة", "Cancelled"] };

// The design's four-step gauge (132x74 box, drawn at 100x56).
function Gauge({ lv, label }) {
  const pt = (a, r) => {
    const rad = (a * Math.PI) / 180;
    return `${(66 + r * Math.cos(rad)).toFixed(2)} ${(66 - r * Math.sin(rad)).toFixed(2)}`;
  };
  const seg = (k) => `M ${pt(180 - k * 45 - 7, 52)} A 52 52 0 0 1 ${pt(180 - (k + 1) * 45 + 7, 52)}`;
  return (
    <svg className="tp-gsvg" width="100" height="56" viewBox="0 0 132 74" role="img" aria-label={label}>
      {[0, 1, 2, 3].map((k) => (
        <path key={k} className={`g${k}`} d={seg(k)} strokeWidth="12" strokeLinecap="round" fill="none" opacity={k === lv ? 1 : 0.22} />
      ))}
      <path className="gn" d={`M 66 66 L ${pt(180 - lv * 45 - 22.5, 34)}`} strokeWidth="4" strokeLinecap="round" />
      <circle cx="66" cy="66" r="7" />
    </svg>
  );
}

function RatingCard({ rating, overdue, tr, en, loading }) {
  const lv = rating.lv;
  const lvTxt = tr(...RATING.lv[lv]);
  const why = tr(...(RATING.why[rating.why] || RATING.why.ontime));
  const note = overdue > 0 ? tr(`${kd(overdue)} د.ك متأخر`, `KD ${kd(overdue)} overdue`) : tr("لا توجد مبالغ متأخرة", "Nothing overdue");
  return (
    <div className={`tp-kpi tp-rate lv${lv}`}>
      <div className="tp-kh">
        <span className="tp-lbl">{tr("معيار المستأجر", "Tenant rating")}</span>
        <span className="tp-lvw">{loading ? <Skel w={80} h={22} r={999} /> : <Pill tone={LV_TONE[lv]}>{lvTxt}</Pill>}</span>
      </div>
      <div className="tp-gauge">
        <div>
          <span className="tp-why" title={why}>
            {loading ? "…" : why}
          </span>
          <span className="num tp-note">{note}</span>
        </div>
        <Gauge lv={lv} label={tr("معيار المستأجر: ", "Tenant rating: ") + lvTxt} />
      </div>
    </div>
  );
}

// A tab's table (desktop, tablet) or cards (phones), with its own header
// filters and sorting, 10 rows at a time, and totals (design tab panels).
// cols: [{ key, head, w, align, nowrap, cls, render, label,
//          sortBy, filter: { get, opts, title }, search: { get, ph, title } }]
function TabList({ items, cols, card, onRow, what, empty, defSort, sums, mode, tr, en, dir }) {
  const [sort, setSort] = useState(defSort || null);
  const [filters, setFilters] = useState({});
  const base = useMemo(
    () =>
      items.filter((it) =>
        cols.every((c) => {
          const f = filters[c.key];
          if (!f) return true;
          if (c.search) return c.search.get(it).some((s) => String(s).includes(f));
          return !c.filter || c.filter.get(it) === f;
        }),
      ),
    [items, filters, cols],
  );
  const sorted = useMemo(() => {
    const c = sort && cols.find((x) => x.key === sort.key);
    if (!c || !c.sortBy) return base;
    const k = sort.dir === "asc" ? 1 : -1;
    return base.slice().sort((a, b) => (c.sortBy(a) > c.sortBy(b) ? 1 : c.sortBy(a) < c.sortBy(b) ? -1 : 0) * k);
  }, [base, sort, cols]);
  const inf = useReveal(sorted, 10);
  if (!items.length) return empty;
  const cnt = tr(`عرض ${inf.shown.length} من ${inf.total} ${what[1]}`, `Showing ${inf.shown.length} of ${inf.total} ${inf.total === 1 ? what[0][0] : what[0][1]}`);
  const loading = tr("جارٍ تحميل المزيد…", "Loading more…");
  const setF = (k, v) => setFilters((f) => ({ ...f, [k]: v }));
  const nothing = (
    <Empty
      compact
      icon="search"
      title={tr("لا يوجد ما يطابق هذا الفلتر", "Nothing matches this filter")}
      action={
        <button type="button" className="tp-lnk" onClick={() => setFilters({})}>
          {tr("مسح الفلتر", "Clear filter")}
        </button>
      }
    />
  );
  if (mode === "mobile")
    return (
      <div className="tp-tcards">
        {inf.shown.map((r) => (
          <React.Fragment key={r.id}>{card(r)}</React.Fragment>
        ))}
        {!inf.done && <More ref={inf.sent}>{loading}</More>}
        <div className="tp-mtot num">
          <span>{cnt}</span>
          {sums && sums.mobile && sums.mobile(sorted)}
        </div>
      </div>
    );
  const head = (c) => {
    if (c.search)
      return (
        <HeadPop label={c.head} title={c.search.title} icon="search" active={!!filters[c.key]} width={240}>
          {(close) => (
            <>
              <PopSearch value={filters[c.key] || ""} onChange={(v) => setF(c.key, v)} placeholder={c.search.ph} dir="ltr" numeric onDone={close} />
              {filters[c.key] && (
                <>
                  <PopSep />
                  <button
                    type="button"
                    className="tp-lnk"
                    onClick={() => {
                      setF(c.key, "");
                      close();
                    }}
                  >
                    {tr("مسح البحث", "Clear search")}
                  </button>
                </>
              )}
            </>
          )}
        </HeadPop>
      );
    if (c.filter)
      return (
        <HeadPop label={c.head} title={c.filter.title} active={!!filters[c.key]} end={c.align === "end" && en}>
          {(close) =>
            [["", tr("الكل", "All")], ...c.filter.opts].map(([v, l]) => (
              <PopOpt
                key={v || "all"}
                on={(filters[c.key] || "") === v}
                n={v ? items.filter((it) => c.filter.get(it) === v).length : items.length}
                onPick={() => {
                  setF(c.key, v);
                  close();
                }}
              >
                {l}
              </PopOpt>
            ))
          }
        </HeadPop>
      );
    if (c.sortBy) {
      const on = sort && sort.key === c.key;
      return <SortHead label={c.head} on={on} asc={on && sort.dir === "asc"} onClick={() => setSort((s) => (s && s.key === c.key ? { key: c.key, dir: s.dir === "asc" ? "desc" : "asc" } : { key: c.key, dir: "desc" }))} />;
    }
    return c.head;
  };
  const tcols = cols.map((c) => ({
    ...c,
    head: head(c),
    ariaSort: c.sortBy ? (sort && sort.key === c.key ? (sort.dir === "asc" ? "ascending" : "descending") : "none") : undefined,
  }));
  if (sums)
    return (
      <>
        <Table cols={tcols} rows={inf.shown} onRow={onRow} className="det" foot={sorted.length ? sums.foot(sorted, cnt) : null} />
        {!inf.done && <More ref={inf.sent}>{loading}</More>}
        {!sorted.length && nothing}
      </>
    );
  return (
    <>
      <Table cols={tcols} rows={inf.shown} onRow={onRow} className="det" />
      {!sorted.length && nothing}
      <div className="tp-tfoot num">
        <span>{cnt}</span>
        {!inf.done && <More ref={inf.sent}>{loading}</More>}
      </div>
    </>
  );
}

function Term({ c, today, en, tr }) {
  const t = termOf(c, today, en);
  const cls = !c.active ? "off" : c.blocked ? "blk" : t.soon ? "soon" : "";
  return (
    <div className="tp-term">
      <span className="num tp-term-d">
        <bdi dir="ltr">{t.range[0]}</bdi> – <bdi dir="ltr">{t.range[1]}</bdi>
      </span>
      <div className="tp-bar" role="img" aria-label={tr(`مضى ${Math.round(t.elapsed * 100)}% من مدة العقد`, `${Math.round(t.elapsed * 100)}% of the term elapsed`)}>
        <div className={cls} style={{ width: `${t.elapsed * 100}%` }} />
      </div>
      <span className={`num tp-sub${t.soon ? " tp-amber" : ""}`}>
        {t.left} · {tr("العقد", "Contract")} <bdi dir="ltr">№{c.id}</bdi>
      </span>
    </div>
  );
}

function ContractsTab({ contracts, invoices, tr, en, dir, mode, today }) {
  const navigate = useNavigate();
  const open = (c) => navigate(`/contracts/${c.id}`);
  const st = (c) => <Status s={c.blocked ? "blocked" : c.active ? "active" : "expired"} tr={tr} />;
  const prop = (c) => (
    <div className="tp-stack" style={{ gap: 4 }}>
      <span className="tp-tnl" dir="auto">
        {c.prop}
      </span>
      {c.unitTxt && <span className="tp-sub">{c.unitTxt}</span>}
      <span className="tp-chip">{c.flexible ? tr("مرن", "Flexible") : tr("ثابت", "Fixed")}</span>
    </div>
  );
  const subOf = (c) => {
    const mine = invoices.filter((v) => v.contractId === c.id);
    const late = mine.filter((v) => v.status === "overdue").length;
    const open_ = mine.filter((v) => v.status === "due").length;
    if (late) return tr(`${late} فواتير متأخرة`, `${late} overdue ${late === 1 ? "invoice" : "invoices"}`);
    if (open_) return tr(`${open_} فواتير غير مدفوعة`, `${open_} unpaid ${open_ === 1 ? "invoice" : "invoices"}`);
    return tr("لا يوجد", "Nothing due");
  };
  const pend = (c) => (
    <div className="tp-stack">
      <span className={`num tp-strong${c.pending > 0 ? " tp-red" : " tp-mut"}`}>{c.pending > 0 ? <Amt v={c.pending} en={en} /> : "—"}</span>
      <span className="tp-sub">{subOf(c)}</span>
    </div>
  );
  const sumOf = (rs, k) => rs.reduce((a, c) => a + (c[k] || 0), 0);
  const cols = [
    { key: "p", head: tr("العقار · الوحدة", "Property · unit"), nowrap: true, render: prop },
    { key: "d", head: tr("مدة العقد", "Term"), w: 240, render: (c) => <Term c={c} today={today} en={en} tr={tr} /> },
    { key: "r", head: tr("الإيجار", "Rent"), align: "end", nowrap: true, render: (c) => <span className="tp-strong"><Amt v={c.rent} en={en} /></span> },
    { key: "x", head: tr("المبلغ المستحق", "Amount due"), align: "end", nowrap: true, render: pend },
    { key: "s", head: tr("الحالة", "Status"), nowrap: true, render: st },
  ];
  const sums = {
    foot: (rs, cnt) => [
      { content: cnt, span: 2 },
      {
        content: (
          <b>
            <Amt v={sumOf(rs, "rent")} en={en} />
          </b>
        ),
        cls: "kdc",
      },
      {
        content: (
          <b className={sumOf(rs, "pending") > 0 ? "tp-red" : undefined}>
            <Amt v={sumOf(rs, "pending")} en={en} />
          </b>
        ),
        cls: "kdc",
      },
      {},
    ],
    mobile: (rs) => (
      <>
        <span>
          {tr("الإيجار", "Rent")} <b><Amt v={sumOf(rs, "rent")} en={en} /></b>
        </span>
        <span>
          {tr("المبلغ المستحق", "Amount due")} <b className={sumOf(rs, "pending") > 0 ? "tp-red" : undefined}><Amt v={sumOf(rs, "pending")} en={en} /></b>
        </span>
      </>
    ),
  };
  return (
    <TabList
      items={contracts}
      cols={cols}
      onRow={open}
      what={[["contract", "contracts"], "عقد"]}
      sums={sums}
      mode={mode}
      tr={tr}
      en={en}
      dir={dir}
      empty={<Empty compact icon="doc" title={tr("لا توجد عقود بعد", "No contracts yet")} msg={tr("ستظهر هنا العقود المرتبطة بهذا المستأجر.", "Contracts linked to this tenant will appear here.")} />}
      card={(c) => (
        <GCard
          flat
          onClick={() => open(c)}
          head={
            <>
              {prop(c)}
              {st(c)}
            </>
          }
          facts={[
            [tr("الإيجار", "Rent"), <Amt v={c.rent} en={en} />],
            [tr("المبلغ المستحق", "Amount due"), pend(c)],
            [tr("مدة العقد", "Term"), <Term c={c} today={today} en={en} tr={tr} />, true],
          ]}
        />
      )}
    />
  );
}

function InvoicesTab({ invoices, tr, en, dir, mode }) {
  const navigate = useNavigate();
  const open = (v) => navigate(`/invoices/${v.id}`);
  const title = (v) => [v.typeTxt, v.monthTxt].filter(Boolean).join(" · ");
  const no = (v) => (
    <span className="num tp-strong" dir="ltr">
      №{v.no}
    </span>
  );
  const ttl = (v) => (
    <span className="tp-ity">
      <span className="tp-ity-ic">
        <DI name={typeGlyph(v.icon)} size={16} />
      </span>
      {title(v)}
    </span>
  );
  const amount = (v) => <span className={`num tp-strong${v.status === "overdue" ? " tp-red" : ""}${v.status === "cancelled" ? " tp-strike" : ""}`}><Amt v={v.amount} en={en} /></span>;
  const st = (v) => <Pill tone={INV_TONE[v.status] || "neutral"}>{tr(...(INV_TXT[v.status] || INV_TXT.cancelled))}</Pill>;
  const typeOpts = [...new Map(invoices.map((v) => [v.type, v.typeTxt])).entries()];
  const stOpts = Object.keys(INV_TXT)
    .filter((k) => invoices.some((v) => v.status === k))
    .map((k) => [k, tr(...INV_TXT[k])]);
  const cols = [
    { key: "n", head: tr("رقم الفاتورة", "Invoice #"), nowrap: true, search: { get: (v) => [v.no], ph: tr("مثال: 2427", "e.g. 2427"), title: tr("البحث برقم الفاتورة", "Search invoice number") }, render: no },
    { key: "ti", head: tr("العنوان", "Title"), nowrap: true, filter: { get: (v) => v.type, opts: typeOpts, title: tr("التصفية حسب نوع الفاتورة", "Filter by invoice type") }, render: ttl },
    { key: "id", head: tr("تاريخ الفاتورة", "Invoice date"), nowrap: true, sortBy: (v) => (v.issued ? v.issued.getTime() : 0), render: (v) => <span className="num">{fmtDate(v.issued, en)}</span> },
    { key: "d", head: tr("تاريخ الاستحقاق", "Due date"), nowrap: true, sortBy: (v) => (v.due ? v.due.getTime() : 0), render: (v) => <span className="num">{fmtDate(v.due, en)}</span> },
    { key: "a", head: tr("المبلغ المستحق الدفع", "Payable amount"), align: "end", nowrap: true, render: amount },
    { key: "s", head: tr("الحالة", "Status"), nowrap: true, filter: { get: (v) => v.status, opts: stOpts, title: tr("التصفية حسب الحالة", "Filter by status") }, render: st },
  ];
  return (
    <TabList
      items={invoices}
      cols={cols}
      onRow={open}
      defSort={{ key: "id", dir: "desc" }}
      what={[["invoice", "invoices"], "فاتورة"]}
      mode={mode}
      tr={tr}
      en={en}
      dir={dir}
      empty={<Empty compact icon="receipt" title={tr("لا توجد فواتير بعد", "No invoices yet")} msg={tr("ستظهر هنا فواتير عقود هذا المستأجر.", "Invoices for this tenant's contracts will appear here.")} />}
      card={(v) => (
        <GCard
          flat
          onClick={() => open(v)}
          head={
            <>
              <div className="tp-stack">
                <span className="tp-strong">{title(v)}</span>
                <span className="tp-sub">{no(v)}</span>
              </div>
              {st(v)}
            </>
          }
          facts={[
            [tr("المبلغ المستحق الدفع", "Payable amount"), amount(v)],
            [tr("تاريخ الفاتورة", "Invoice date"), <span className="num">{fmtDate(v.issued, en)}</span>],
            [tr("تاريخ الاستحقاق", "Due date"), <span className="num">{fmtDate(v.due, en)}</span>],
            [
              tr("الفترة", "Period"),
              <span className="num">
                {fmtDate(v.period[0], en)} – {fmtDate(v.period[1], en)}
              </span>,
            ],
          ]}
        />
      )}
    />
  );
}

const MARKS = { knet: KnetMark, card: CardMark, apple: AppleMark };
function Method({ p }) {
  return (
    <span className="tp-pm">
      {p.mark && (
        <span className="tp-pm-ic" aria-hidden="true">
          {MARKS[p.mark] ? <img src={MARKS[p.mark]} alt="" /> : <DI name={p.mark === "deposit" ? "lock" : "cash"} size={16} />}
        </span>
      )}
      {p.methodTxt}
    </span>
  );
}

function PaymentsTab({ payments, tr, en, dir, mode }) {
  const navigate = useNavigate();
  const open = (p) => navigate(`/payment/${p.id}`);
  const tablet = mode === "tablet";
  const no = (p) => (
    <span className="num tp-strong" dir="ltr">
      №{p.no}
    </span>
  );
  const invs = (p) => (
    <div className="tp-stack">
      <span className="tp-strong" style={{ fontWeight: 400 }}>
        {p.invCount}
      </span>
      <span className="num tp-sub">
        <bdi dir="ltr">{p.invoices.map((i) => `№${i.id}`).join(" · ")}</bdi>
      </span>
    </div>
  );
  const st = (p) => <Pill tone={p.tone}>{p.stLabel}</Pill>;
  const methodOpts = [...new Map(payments.map((p) => [p.method, p.methodTxt])).entries()];
  const stOpts = [...new Map(payments.map((p) => [p.status, p.stLabel])).entries()];
  const cols = [
    {
      key: "n",
      head: tablet ? tr("الدفعة", "Payment") : tr("رقم الدفعة", "Payment no."),
      nowrap: true,
      render: (p) =>
        tablet ? (
          <div className="tp-stack">
            {no(p)}
            <span className="num tp-sub">{p.dateTxt}</span>
          </div>
        ) : (
          no(p)
        ),
    },
    ...(tablet ? [] : [{ key: "o", head: tr("تاريخ الدفع", "Paid on"), nowrap: true, sortBy: (p) => (p.date ? p.date.getTime() : 0), render: (p) => <span className="num">{p.dateTxt}</span> }]),
    { key: "m", head: tr("طريقة الدفع", "Method"), nowrap: true, filter: { get: (p) => p.method, opts: methodOpts, title: tr("التصفية حسب طريقة الدفع", "Filter by method") }, render: (p) => <Method p={p} /> },
    { key: "c", head: tr("الفواتير", "Invoices"), render: invs },
    { key: "a", head: tr("المبلغ", "Amount"), align: "end", nowrap: true, render: (p) => <span className="tp-strong"><Amt v={p.amount} en={en} /></span> },
    { key: "s", head: tr("الحالة", "Status"), nowrap: true, filter: { get: (p) => p.status, opts: stOpts, title: tr("التصفية حسب الحالة", "Filter by status") }, render: st },
  ];
  return (
    <TabList
      items={payments}
      cols={cols}
      onRow={open}
      defSort={tablet ? null : { key: "o", dir: "desc" }}
      what={[["payment", "payments"], "دفعة"]}
      mode={mode}
      tr={tr}
      en={en}
      dir={dir}
      empty={<Empty compact icon="receipt" title={tr("لا توجد دفعات بعد", "No payments yet")} msg={tr("ستظهر هنا الدفعات التي يسددها هذا المستأجر.", "Payments made by this tenant will appear here.")} />}
      card={(p) => (
        <GCard
          flat
          onClick={() => open(p)}
          head={
            <>
              <div className="tp-stack">
                {no(p)}
                <span className="num tp-sub">{p.dateTxt}</span>
              </div>
              {st(p)}
            </>
          }
          facts={[
            [tr("المبلغ", "Amount"), <Amt v={p.amount} en={en} />],
            [tr("طريقة الدفع", "Method"), <Method p={p} />],
            [tr("الفواتير", "Invoices"), invs(p), true],
          ]}
        />
      )}
    />
  );
}

function DocumentsTab({ id, tr, en, onPreview }) {
  const q = useQuery(["tenant", String(id), "documents"], () => getTenantDocuments(id));
  const docs = useMemo(() => buildDocuments(q.data, en), [q.data, en]);
  if (q.isLoading)
    return (
      <div className="tp-docs" aria-busy="true">
        {[0, 1].map((i) => (
          <Skel key={i} h={180} r={12} />
        ))}
      </div>
    );
  if (q.isError)
    return (
      <Empty
        compact
        icon="ban"
        title={tr("تعذّر تحميل المستندات", "Couldn't load the documents")}
        action={
          <Btn variant="outline" size="sm" onClick={() => q.refetch()}>
            {tr("حاول مرة أخرى", "Try again")}
          </Btn>
        }
      />
    );
  if (!docs.length) return <Empty compact icon="upload" title={tr("لم تُرفع أي مستندات", "No documents uploaded")} msg={tr("ستظهر هنا المستندات التي يرفعها المستأجر أثناء التسجيل.", "Documents the tenant uploads during registration will appear here.")} />;
  return (
    <div className="tp-docs">
      {docs.map((d) => (
        <div key={d.id} className="tp-dcard">
          <button type="button" className="tp-dprev" onClick={() => onPreview(d)} aria-label={tr("معاينة ", "Preview ") + d.title}>
            {d.ext && <span className="tp-dext">{d.ext}</span>}
            <DI name={d.pdf ? "doc" : "image"} size={40} sw={1.6} />
          </button>
          <div className="tp-dfoot">
            <div>
              <b title={d.title}>{d.title}</b>
              <span className="num tp-sub">{[d.dateTxt, d.size].filter(Boolean).join(" · ")}</span>
            </div>
            <a className="tp-rmb" href={d.url} target="_blank" rel="noopener noreferrer" aria-label={tr("تنزيل ", "Download ") + d.title} title={tr("تنزيل ", "Download ") + d.title}>
              <DI name="download" size={16} />
            </a>
          </div>
        </div>
      ))}
    </div>
  );
}

// Tabs with arrow-key movement (WAI-ARIA tabs).
function Tabs({ label, items, active, onSelect }) {
  const move = (e) => {
    const i = items.findIndex((t) => t.key === active);
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, Home: -i, End: items.length - 1 - i }[e.key];
    if (step === undefined) return;
    e.preventDefault();
    const next = items[(i + step + items.length) % items.length];
    onSelect(next.key);
    e.currentTarget.querySelector(`[data-k="${next.key}"]`)?.focus();
  };
  return (
    <div className="tp-tabs" role="tablist" aria-label={label} onKeyDown={move}>
      {items.map((t) => (
        <button key={t.key} type="button" role="tab" data-k={t.key} id={`tp-tab-${t.key}`} aria-controls="tp-tabpanel" aria-selected={t.key === active} tabIndex={t.key === active ? 0 : -1} className="tp-tab" onClick={() => onSelect(t.key)}>
          {t.label}
          {t.count != null && <span className="c num">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

function DetailsSkeleton({ mode }) {
  const m = mode === "mobile";
  return (
    <div aria-busy="true" style={{ display: "contents" }}>
      <div className="tp-phd det">
        <div className="tp-who-h">
          <Skel w={56} h={56} r={28} />
          <div className="tp-stack" style={{ gap: 10 }}>
            <Skel w={m ? 180 : 300} h={28} r={6} />
            <Skel w={m ? 140 : 220} h={13} />
          </div>
        </div>
      </div>
      <div className="tp-kpis four">
        {[0, 1, 2, 3].map((i) => (
          <Skel key={i} h={136} r={20} />
        ))}
      </div>
      <div className="tp-cols">
        <Skel h={320} r={20} />
        <Skel h={320} r={20} />
      </div>
    </div>
  );
}

function TenantView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { en, dir, lang, tr } = useLang();
  const mode = useMode();
  const isAdmin = !!useAccount().data?.is_admin;
  const [tab, setTab] = useState("contracts");
  const [editing, setEditing] = useState(false);
  const [paying, setPaying] = useState(false);
  const [preview, setPreview] = useState(null);
  const today = useMemo(() => new Date(), []);

  const tq = useQuery(["tenant", String(id)], () => getTenant(id));
  const cq = useQuery(["tenant", String(id), "contracts"], () => getTenantContracts(id), { enabled: tq.isSuccess });
  const iq = useQuery(["tenant", String(id), "invoices"], () => getTenantInvoices(id), { enabled: tq.isSuccess });
  const pq = useQuery(["tenant", String(id), "payments"], () => getTenantPayments(id), { enabled: tq.isSuccess });
  const t = useMemo(() => (tq.data ? buildTenant(tq.data, en) : null), [tq.data, en]);
  const invoices = useMemo(() => buildInvoices(iq.data, en, today), [iq.data, en, today]);
  const contracts = useMemo(() => buildContracts(cq.data, invoices, en), [cq.data, invoices, en]);
  const payRows = useMemo(() => (pq.data || []).map((p) => buildPaymentRow(p, { en })), [pq.data, en]);
  const facts = useMemo(() => paymentFacts(pq.data), [pq.data]);
  const [copied, copyLink] = useCopyLink(t || {}, tr);

  const back = () => navigate("/tenants");
  let body;
  if (tq.isLoading) body = <DetailsSkeleton mode={mode} />;
  else if (tq.isError || !t) {
    const missing = tq.error?.response?.status === 404;
    body = (
      <ErrorCard
        tr={tr}
        title={missing ? tr("لم يتم العثور على هذا المستأجر", "This tenant was not found") : tr("تعذّر تحميل بيانات المستأجر", "We couldn't load this tenant")}
        onRetry={() => tq.refetch()}
        extra={
          <Btn variant="ghost" onClick={back}>
            {tr("العودة إلى المستأجرين", "Back to tenants")}
          </Btn>
        }
      />
    );
  } else {
    const loadingLists = cq.isLoading || iq.isLoading || pq.isLoading;
    const unpaid = invoices.filter((v) => v.status === "due" || v.status === "overdue");
    const rating = ratingOf({ invoices, payments: facts, contracts, overdue: t.overdue }, today);
    const lr = lastRentPaid(invoices, facts);
    const noDue = !(t.due > 0);
    const sinceTxt = t.since ? `${monthName(t.since, en)} ${t.since.getFullYear()}` : "";
    const ltr = (v) => (v ? <bdi dir="ltr">{v}</bdi> : "—");
    const kv = [
      [tr("رقم الهاتف", "Mobile"), ltr(t.mobileFull)],
      [tr("البريد الإلكتروني", "Email"), t.email ? ltr(t.email) : <span className="tp-mut">{tr("غير مُدخل", "Not provided")}</span>],
      [tr("الرقم المدني", "Civil ID"), ltr(t.civilId)],
      [tr("العنوان", "Address"), t.addressTxt ? <span dir="auto">{t.addressTxt}</span> : "—"],
      [tr("الكفيل", "Sponsor"), t.sponsorTxt ? <span dir="auto">{t.sponsorTxt}</span> : "—"],
      [tr("الرقم الآلي للعنوان", "PACI no."), ltr(t.paci)],
      ...(isAdmin && t.companies.length ? [[tr("يستأجر من", "Rents from"), t.companies.join(tr("، ", ", "))]] : []),
    ];
    const tabs = [
      { key: "contracts", label: tr("العقود", "Contracts"), count: cq.data ? contracts.length : null },
      { key: "invoices", label: tr("الفواتير", "Invoices"), count: iq.data ? invoices.length : null },
      { key: "payments", label: tr("الدفعات", "Payments"), count: pq.data ? payRows.length : null },
      { key: "documents", label: tr("المستندات", "Documents"), count: t.documents },
    ];
    const tabBody = () => {
      const q = { contracts: cq, invoices: iq, payments: pq }[tab];
      if (q && q.isLoading)
        return (
          <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 10 }} aria-busy="true">
            {[0, 1, 2].map((i) => (
              <Skel key={i} h={44} r={10} />
            ))}
          </div>
        );
      if (q && q.isError)
        return (
          <Empty
            compact
            icon="ban"
            title={tr("تعذّر التحميل", "Couldn't load this list")}
            action={
              <Btn variant="outline" size="sm" onClick={() => q.refetch()}>
                {tr("حاول مرة أخرى", "Try again")}
              </Btn>
            }
          />
        );
      const p = { tr, en, dir, mode };
      if (tab === "contracts") return <ContractsTab key={id} contracts={contracts} invoices={invoices} today={today} {...p} />;
      if (tab === "invoices") return <InvoicesTab key={id} invoices={invoices} {...p} />;
      if (tab === "payments") return <PaymentsTab key={id} payments={payRows} {...p} />;
      return <DocumentsTab id={id} tr={tr} en={en} onPreview={setPreview} />;
    };
    const copyLbl = copied ? tr("تم النسخ", "Copied") : tr("نسخ رابط الدفع", "Copy payment link");
    const company = t.company ? (en ? t.company.en : t.company.ar) : "";
    body = (
      <>
        <div className="tp-phd det">
          <div className="tp-who-h">
            <Avatar name={t.avatarName} size={56} big />
            <div className="tp-stack" style={{ gap: 2 }}>
              <div className="tp-h1row">
                <h1 className="tp-h1" dir="auto">
                  {t.name}
                </h1>
                <Status s={t.status} tr={tr} />
              </div>
              {(t.nat || company) && (
                <span className="tp-meta">
                  {t.nat && (
                    <>
                      {t.nat.flag && (
                        <span aria-hidden="true" className="tp-flag">
                          {t.nat.flag}
                        </span>
                      )}
                      {t.nat.txt}
                    </>
                  )}
                  {t.nat && company && <span aria-hidden="true">·</span>}
                  {company}
                </span>
              )}
            </div>
          </div>
          <div className="tp-pha">
            {isAdmin && <Menu big horizontal label={tr("إجراءات أخرى", "More actions")} items={[{ icon: "edit", label: tr("تعديل المستأجر", "Edit tenant"), on: () => setEditing(true) }]} />}
            <button type="button" className={`tp-ib big${copied ? " ok" : ""}`} aria-label={copyLbl} title={copyLbl} disabled={!t.upi} onClick={copyLink}>
              <DI name={copied ? "check" : "link"} size={18} />
            </button>
            <span className="tp-ibw" title={noDue ? tr("لا توجد مبالغ مستحقة", "Nothing due to pay") : undefined}>
              <Btn icon="wa" disabled={noDue || !t.upi || iq.isLoading} onClick={() => setPaying(true)}>
                {tr("إرسال رابط الدفع", "Send payment link")}
              </Btn>
            </span>
          </div>
        </div>
        <KpiCarousel className="tp-kpis four" tr={tr} role="region" aria-label={tr("ملخص المستأجر", "Tenant at a glance")}>
          <KpiNavy
            label={tr("آخر شهر مدفوع", "Last month paid")}
            icon="cal"
            value={loadingLists ? "…" : lr ? monthName(lr.month, en) : "—"}
            valueClass="word"
            valueDir="auto"
            unit={lr ? String(lr.month.getFullYear()) : ""}
            delta={loadingLists ? null : lr && lr.paidOn ? tr(`دُفع في ${fmtDate(lr.paidOn, en)}`, `Paid on ${fmtDate(lr.paidOn, en)}`) : tr("لم يُدفع أي إيجار بعد", "No rent paid yet")}
          />
          <Kpi
            label={tr("العقود", "Contracts")}
            icon="doc"
            value={String(t.active)}
            unit={tr(`ساري من ${t.contracts}`, `active of ${t.contracts}`)}
            delta={[t.active ? tr("ساري اليوم", "In force today") : tr("لا يوجد عقد ساري", "No contract in force"), sinceTxt && tr(`منذ ${sinceTxt}`, `since ${sinceTxt}`)].filter(Boolean).join(" · ")}
          />
          <Kpi
            label={tr("المبلغ المستحق", "Amount due")}
            icon="cash"
            tone={noDue ? "neutral" : "danger"}
            value={kd(t.due)}
            unit={tr("د.ك", "KD")}
            delta={iq.isLoading ? null : unpaid.length ? tr(`${unpaid.length} فواتير غير مدفوعة`, `${unpaid.length} unpaid ${unpaid.length === 1 ? "invoice" : "invoices"}`) : tr("لا توجد مستحقات", "Nothing due")}
            deltaTone={unpaid.length ? "danger" : "success"}
          />
          <RatingCard rating={rating} overdue={t.overdue} tr={tr} en={en} loading={loadingLists} />
        </KpiCarousel>
        <div className="tp-cols">
          <section className="tp-card">
            <Tabs label={tr("سجل المستأجر", "Tenant records")} items={tabs} active={tab} onSelect={setTab} />
            <div role="tabpanel" id="tp-tabpanel" aria-labelledby={`tp-tab-${tab}`}>
              {tabBody()}
            </div>
          </section>
          <aside className="tp-side">
            <section className="tp-sec tp-info">
              <h2>{tr("بيانات المستأجر", "Tenant information")}</h2>
              {t.mobile && (
                <div className="tp-cbtns">
                  <a className="tp-btn wa sm" href={`https://wa.me/${waNumber(t.mobile)}`} target="_blank" rel="noopener noreferrer">
                    <DI name="wa" size={16} />
                    {tr("واتساب", "WhatsApp")}
                  </a>
                  <a className="tp-btn outline sm" href={`tel:+${waNumber(t.mobile)}`}>
                    <DI name="phone" size={16} />
                    {tr("اتصال", "Call")}
                  </a>
                </div>
              )}
              <dl className="tp-kvs">
                {kv.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd className="num">{v}</dd>
                  </div>
                ))}
              </dl>
            </section>
            {t.company && (
              <section className="tp-sec" style={{ gap: 12 }}>
                <div className="tp-sec-h">
                  <span className="tp-tile">
                    <DI name="building" size={20} />
                  </span>
                  <h2>{tr("الشركة", "Company")}</h2>
                </div>
                <dl className="tp-kvs">
                  {[
                    [tr("الاسم بالإنجليزية", "Name in English"), t.company.en, "ltr"],
                    [tr("الاسم بالعربية", "Name in Arabic"), t.company.ar, "rtl"],
                  ][en ? "slice" : "reverse"]().map(([k, v, d]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd dir={v ? d : undefined}>{v || "—"}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
          </aside>
        </div>
      </>
    );
  }

  return (
    <div className="tnp" dir={dir} lang={lang}>
      <main className="tp-page">
        <Crumbs en={en} tr={tr} items={[[tr("المستأجرون", "Tenants"), "/tenants"], [t ? t.name : "…"]]} />
        {body}
      </main>
      {editing && t && <EditTenantModal t={t} tr={tr} en={en} dir={dir} onClose={() => setEditing(false)} />}
      {paying && t && <PayLinkModal t={t} invoices={invoices} contracts={contracts} tr={tr} en={en} dir={dir} onClose={() => setPaying(false)} />}
      {preview && <PreviewModal d={preview} tr={tr} dir={dir} onClose={() => setPreview(null)} />}
    </div>
  );
}

export default function TenantPage() {
  const outer = useLang();
  if (outer) return <TenantView />;
  return (
    <LangProvider>
      <TenantView />
    </LangProvider>
  );
}
