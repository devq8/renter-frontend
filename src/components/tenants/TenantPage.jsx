// One tenant, ported from the Claude Design file src/design/Property Management
// Dashboard/ten/details.jsx (TenantDetails). Everything on it is the caller's
// part: their contracts with the tenant and those contracts' invoices and
// payments (/api/contracts|invoices|payments/all/?tenant=<id>, scoped by the
// backend). An admin sees every company's, and whom the tenant rents from.
//
// The design's rating card has a "legal case" level; there are no legal cases
// in the system yet, so it rates on payments only (model.ratingOf).
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { LangProvider, useLang } from "../auth/flow/lang";
import { Button } from "../auth/flow/ds";
import { StatCard, ChevronPattern } from "../dashboard/home/parts";
import KpiCarousel from "../../utils/KpiCarousel";
import { useAccount } from "../../utils/auth/account";
import { getTenant, getTenantContracts, getTenantDocuments, getTenantInvoices, getTenantPayments } from "../../utils/api/tenants";
import { fmtDate } from "../invoices/model";
import { buildRow as buildPaymentRow } from "../payments/model";
import { Badge, Method, kd } from "../payments/parts";
import { Tabs } from "../payments/transfers";
import { WTable } from "../payments/table";
import { RATING, buildContracts, buildDocuments, buildInvoices, buildTenant, lastRentPaid, monthName, paymentFacts, ratingOf, termOf, waNumber } from "./model";
import { Crumbs, TAvatar, Empty, ErrorCard, GCard, Icon, Ltr, Money, Skel, StatusBadge, useCopyLink, useMode, useReveal } from "./common";
import { EditTenantModal, PayLinkModal, PreviewModal } from "./modals";

function Gauge({ idx, label, rtl }) {
  const cx = 50;
  const cy = 50;
  const r = 38;
  const segs = ["var(--success)", "var(--warning)", "color-mix(in srgb, var(--warning) 45%, var(--error))", "var(--error)"];
  const pt = (deg, rr = r) => {
    const a = Math.PI * (1 - deg / 180);
    return [cx + rr * Math.cos(a), cy - rr * Math.sin(a)];
  };
  const arc = (a0, a1) => {
    const [x0, y0] = pt(a0);
    const [x1, y1] = pt(a1);
    return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
  };
  const [nx, ny] = pt(22.5 + idx * 45, r - 10);
  return (
    <svg className="gauge" viewBox="0 0 100 56" width="64" height="36" role="img" aria-label={label} style={rtl ? { transform: "scaleX(-1)" } : undefined}>
      {segs.map((c, k) => (
        <path key={k} d={arc(k * 45 + 2, (k + 1) * 45 - 2)} stroke={c} strokeWidth="12" fill="none" opacity={k === idx ? 1 : 0.35} />
      ))}
      <line x1={cx} y1={cy} x2={nx.toFixed(2)} y2={ny.toFixed(2)} stroke="var(--text-strong)" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="5" fill="var(--text-strong)" />
    </svg>
  );
}

function StandingCard({ rating, overdue, tr, en, unit, loading }) {
  const idx = rating.lv;
  const lv = tr(...RATING.lv[idx]);
  const why = tr(...(RATING.why[rating.why] || RATING.why.ontime));
  const note = overdue > 0 ? tr(`${kd(overdue)} ${unit} متأخر`, `${kd(overdue)} ${unit} overdue`) : tr("لا توجد مبالغ متأخرة", "Nothing overdue");
  return (
    <div className={`stand lv-${["good", "watch", "risk", "legal"][idx]}`}>
      <div className="stand-h">
        <span className="stand-l">{tr("معيار المستأجر", "Tenant rating")}</span>
      </div>
      <div className="stand-g">
        <Gauge idx={idx} label={lv} rtl={!en} />
        <span className="stand-lv">{loading ? "…" : lv}</span>
      </div>
      <div className="stand-v" title={why}>
        {loading ? "…" : why}
      </div>
      <div className="stand-n" title={note}>
        {note}
      </div>
    </div>
  );
}

// A tab's table (desktop, tablet) or cards (phones), with its own filters,
// sorting, a page of 10 at a time and a totals row (design TabList).
function TabList({ items, cols, card, onRow, what, empty, defSort, sums, mode, tr, dir }) {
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
  const cnt = tr(`عرض ${inf.shown.length} من ${inf.total} ${what[1]}`, `Showing ${inf.shown.length} of ${inf.total} ${what[0]}`);
  if (mode === "mobile")
    return (
      <div className="tab-cards">
        {inf.shown.map((r) => (
          <React.Fragment key={r.id}>{card(r)}</React.Fragment>
        ))}
        {!inf.done && (
          <div ref={inf.sent} className="more">
            <Button variant="outline" size="sm" onClick={inf.more}>
              {tr("تحميل المزيد", "Load more")}
            </Button>
          </div>
        )}
        {sums && sums.mobile ? <div className="tf-mob">{sums.mobile(sorted, cnt)}</div> : <div className="tf-mob"><span>{cnt}</span></div>}
      </div>
    );
  const foot = { ...(sums ? Object.fromEntries(cols.map((c) => [c.key, sums[c.key] ? sums[c.key](sorted) : null])) : {}), [cols[0].key]: <span className="tf-cnt">{cnt}</span> };
  return (
    <>
      <WTable
        cols={cols.map((c) => ({ ...c, sort: !!c.sortBy, search: c.search ? { ph: c.search.ph, text: c.search.text } : undefined, filter: c.filter ? { opts: c.filter.opts } : undefined }))}
        rows={inf.shown}
        onRow={onRow}
        className="in-card wt-fix"
        sort={sort}
        onSort={(key) => setSort((s) => (s && s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "desc" }))}
        filters={filters}
        onFilter={(k, v) => setFilters((f) => ({ ...f, [k]: v }))}
        tr={tr}
        dir={dir}
        foot={sorted.length ? foot : null}
      />
      {!sorted.length && (
        <Empty
          compact
          icon="Search"
          title={tr("لا توجد نتائج تطابق هذه التصفية", "Nothing matches this filter")}
          action={
            <Button variant="outline" size="sm" onClick={() => setFilters({})}>
              {tr("مسح التصفية", "Clear filter")}
            </Button>
          }
        />
      )}
      {!inf.done && <div ref={inf.sent} className="more in-t" />}
    </>
  );
}

function Term({ c, today, en }) {
  const t = termOf(c, today, en);
  return (
    <div className="term">
      <span className="num tm-d">
        <bdi dir="ltr">{t.range[0]}</bdi> {en ? "to" : "إلى"} <bdi dir="ltr">{t.range[1]}</bdi>
      </span>
      <div className="bar">
        <span style={{ width: `${t.elapsed * 100}%`, background: !c.active ? "var(--border-strong)" : t.soon ? "var(--warning)" : "var(--raisin-black, #1c1f2a)" }} />
      </div>
      <span className="tm-l" style={{ color: t.soon ? "#9A6A14" : undefined }}>
        {t.left}
      </span>
    </div>
  );
}

function ContractsTab({ contracts, tr, en, dir, mode, unit, today }) {
  const navigate = useNavigate();
  const open = (c) => navigate(`/contracts/${c.id}`);
  const st = (c) => <StatusBadge s={c.active ? "active" : "expired"} tr={tr} />;
  const prop = (c) => (
    <div className="stack">
      <span className="pn">
        <span dir="auto">{c.prop}</span>
        {c.flexible && <span className="chip flex">{tr("مرن", "Flexible")}</span>}
      </span>
      <small className="num">{c.unitTxt}</small>
    </div>
  );
  const pend = (c) => <Money v={c.pending} due dash unit={unit} />;
  const sumOf = (rs, k) => rs.reduce((a, c) => a + (c[k] || 0), 0);
  const cols = [
    { key: "p", header: tr("العقار · الوحدة", "Property · unit"), render: prop },
    { key: "d", header: tr("مدة العقد", "Term"), w: 230, render: (c) => <Term c={c} today={today} en={en} /> },
    { key: "r", header: tr("الإيجار", "Rent"), align: "end", nowrap: true, w: 130, render: (c) => <Money v={c.rent} unit={unit} /> },
    { key: "x", header: tr("المبلغ المستحق", "Amount due"), align: "end", nowrap: true, w: 140, render: pend },
    { key: "s", header: tr("الحالة", "Status"), nowrap: true, w: 110, render: st },
  ];
  const sums = {
    r: (rs) => (
      <b>
        <Money v={sumOf(rs, "rent")} unit={unit} />
      </b>
    ),
    x: (rs) => (
      <b>
        <Money v={sumOf(rs, "pending")} due unit={unit} />
      </b>
    ),
    mobile: (rs, cnt) => (
      <>
        <span>{cnt}</span>
        <span>
          {tr("الإيجار", "Rent")}: <b><Money v={sumOf(rs, "rent")} unit={unit} /></b>
        </span>
        <span>
          {tr("المبلغ المستحق", "Amount due")}: <b><Money v={sumOf(rs, "pending")} due unit={unit} /></b>
        </span>
      </>
    ),
  };
  return (
    <TabList
      items={contracts}
      cols={cols}
      onRow={open}
      what={["contracts", "عقد"]}
      sums={sums}
      mode={mode}
      tr={tr}
      dir={dir}
      empty={<Empty compact icon="DocumentText" title={tr("لا توجد عقود بعد", "No contracts yet")} msg={tr("ستظهر هنا العقود المرتبطة بهذا المستأجر.", "Contracts linked to this tenant will appear here.")} />}
      card={(c) => (
        <GCard
          flat
          onClick={() => open(c)}
          head={
            <>
              <div style={{ flex: 1, minWidth: 0 }}>{prop(c)}</div>
              {st(c)}
            </>
          }
          facts={[
            [tr("الإيجار", "Rent"), <Money v={c.rent} unit={unit} />],
            [tr("المبلغ المستحق", "Amount due"), pend(c)],
            [tr("مدة العقد", "Term"), <Term c={c} today={today} en={en} />, "w2"],
          ]}
        />
      )}
    />
  );
}

function InvoicesTab({ invoices, tr, en, dir, mode, unit }) {
  const navigate = useNavigate();
  const open = (v) => navigate(`/invoices/${v.id}`);
  const tablet = mode === "tablet";
  const title = (v) => [v.typeTxt, v.monthTxt].filter(Boolean).join(" · ");
  const no = (v) => <span className="num strong">№{v.no}</span>;
  const type = (v) => (
    <span className="ty">
      <Icon name={v.icon} size={12} />
      {v.typeTxt}
    </span>
  );
  const per = (v) => (
    <span className="num">
      {fmtDate(v.period[0], en)} {en ? "–" : "إلى"} {fmtDate(v.period[1], en)}
    </span>
  );
  const typeOpts = [...new Map(invoices.map((v) => [v.type, v.typeTxt])).entries()];
  const stOpts = [
    ["paid", tr("مدفوعة", "Paid")],
    ["due", tr("غير مدفوعة", "Not paid")],
    ["overdue", tr("متأخرة", "Overdue")],
    ["pending", tr("قادمة", "Upcoming")],
    ["cancelled", tr("ملغاة", "Cancelled")],
  ].filter(([k]) => invoices.some((v) => v.status === k));
  const cols = [
    { key: "n", sortBy: (v) => v.id, header: tr("رقم الفاتورة", "Invoice #"), nowrap: true, w: 110, render: no },
    {
      key: "ti",
      filter: { get: (v) => v.type, opts: typeOpts },
      header: tr("العنوان", "Title"),
      render: (v) => (
        <div className="stack">
          <span className="strong">{title(v)}</span>
          <small>
            {type(v)}
            {tablet && <> · {per(v)}</>}
          </small>
        </div>
      ),
    },
    { key: "id", header: tr("تاريخ الفاتورة", "Invoice date"), nowrap: true, w: 130, sortBy: (v) => (v.issued ? v.issued.getTime() : 0), render: (v) => <span className="num">{fmtDate(v.issued, en)}</span> },
    { key: "d", header: tr("تاريخ الاستحقاق", "Due date"), nowrap: true, w: 135, sortBy: (v) => (v.due ? v.due.getTime() : 0), render: (v) => <span className="num">{fmtDate(v.due, en)}</span> },
    { key: "a", header: tr("المبلغ المستحق الدفع", "Payable amount"), align: "end", nowrap: true, w: 150, render: (v) => <Money v={v.amount} unit={unit} /> },
    { key: "s", header: tr("الحالة", "Status"), nowrap: true, w: 120, filter: { get: (v) => v.status, opts: stOpts }, render: (v) => <StatusBadge s={v.status} tr={tr} /> },
  ];
  return (
    <TabList
      items={invoices}
      cols={cols}
      onRow={open}
      defSort={{ key: "id", dir: "desc" }}
      what={["invoices", "فاتورة"]}
      mode={mode}
      tr={tr}
      dir={dir}
      empty={<Empty compact icon="Receipt" title={tr("لا توجد فواتير بعد", "No invoices yet")} msg={tr("ستظهر هنا فواتير عقود هذا المستأجر.", "Invoices for this tenant's contracts will appear here.")} />}
      card={(v) => (
        <GCard
          flat
          onClick={() => open(v)}
          head={
            <>
              <div className="stack" style={{ flex: 1, minWidth: 0 }}>
                <span className="strong">{title(v)}</span>
                <small>{no(v)}</small>
              </div>
              <StatusBadge s={v.status} tr={tr} />
            </>
          }
          facts={[
            [tr("المبلغ المستحق الدفع", "Payable amount"), <Money v={v.amount} unit={unit} />],
            [tr("تاريخ الفاتورة", "Invoice date"), <span className="num">{fmtDate(v.issued, en)}</span>],
            [tr("تاريخ الاستحقاق", "Due date"), <span className="num">{fmtDate(v.due, en)}</span>],
            [tr("النوع", "Type"), type(v)],
            [tr("الفترة", "Period"), per(v)],
          ]}
        />
      )}
    />
  );
}

function PaymentsTab({ payments, tr, en, dir, mode, unit }) {
  const navigate = useNavigate();
  const open = (p) => navigate(`/payment/${p.id}`);
  const tablet = mode === "tablet";
  const no = (p) => <span className="num strong">№{p.no}</span>;
  const cnt = (p) => (
    <div className="stack">
      <span className="num">{p.invCount}</span>
      <small className="num inv-nos">
        {p.invoices.map((i, k) => (
          <React.Fragment key={i.id}>
            {k > 0 && " · "}
            <bdi dir="ltr">№{i.id}</bdi>
          </React.Fragment>
        ))}
      </small>
    </div>
  );
  const methodOpts = [...new Map(payments.map((p) => [p.method, p.methodTxt])).entries()];
  const stOpts = [...new Map(payments.map((p) => [p.status, p.stLabel])).entries()];
  const cols = [
    {
      key: "n",
      header: tablet ? tr("الدفعة", "Payment") : tr("رقم الدفعة", "Payment no."),
      nowrap: true,
      w: tablet ? 130 : 120,
      render: (p) =>
        tablet ? (
          <div className="stack">
            {no(p)}
            <small className="num">{p.dateTxt}</small>
          </div>
        ) : (
          no(p)
        ),
    },
    ...(tablet ? [] : [{ key: "o", sortBy: (p) => (p.date ? p.date.getTime() : 0), header: tr("تاريخ الدفع", "Paid on"), nowrap: true, w: 130, render: (p) => <span className="num">{p.dateTxt}</span> }]),
    { key: "m", filter: { get: (p) => p.method, opts: methodOpts }, header: tr("الطريقة", "Method"), nowrap: true, w: 140, render: (p) => <Method row={p} /> },
    { key: "c", search: { get: (p) => p.invoices.map((i) => i.id), ph: tr("رقم الفاتورة", "Invoice number") }, header: tr("الفواتير", "Invoices"), render: cnt },
    { key: "a", header: tr("المبلغ", "Amount"), w: 140, align: "end", nowrap: true, render: (p) => <Money v={p.amount} unit={unit} /> },
    { key: "s", filter: { get: (p) => p.status, opts: stOpts }, header: tr("الحالة", "Status"), nowrap: true, w: 120, render: (p) => <Badge tone={p.tone}>{p.stLabel}</Badge> },
  ];
  return (
    <TabList
      items={payments}
      cols={cols}
      onRow={open}
      defSort={tablet ? null : { key: "o", dir: "desc" }}
      what={["payments", "دفعة"]}
      mode={mode}
      tr={tr}
      dir={dir}
      empty={<Empty compact icon="Receipt" title={tr("لا توجد مدفوعات بعد", "No payments yet")} msg={tr("ستظهر هنا المدفوعات التي يسددها هذا المستأجر.", "Payments made by this tenant will appear here.")} />}
      card={(p) => (
        <GCard
          flat
          onClick={() => open(p)}
          head={
            <>
              <div className="stack" style={{ flex: 1 }}>
                {no(p)}
                <small className="num">{p.dateTxt}</small>
              </div>
              <Badge tone={p.tone}>{p.stLabel}</Badge>
            </>
          }
          facts={[
            [tr("المبلغ", "Amount"), <Money v={p.amount} unit={unit} />],
            [tr("الطريقة", "Method"), <Method row={p} />],
            [tr("الفواتير", "Invoices"), cnt(p)],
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
      <div className="docs" aria-busy="true">
        {[0, 1].map((i) => (
          <Skel key={i} h={64} r={10} />
        ))}
      </div>
    );
  if (q.isError) return <Empty compact icon="Ban" title={tr("تعذّر تحميل المستندات", "Couldn't load the documents")} action={<Button variant="outline" size="sm" onClick={() => q.refetch()}>{tr("حاول مرة أخرى", "Try again")}</Button>} />;
  if (!docs.length) return <Empty compact icon="CloudUpload" title={tr("لم تُرفع أي مستندات", "No documents uploaded")} msg={tr("ستظهر هنا المستندات التي يرفعها المستأجر أثناء التسجيل.", "Documents the tenant uploads during registration will appear here.")} />;
  return (
    <div className="docs">
      {docs.map((d) => (
        <div key={d.id} className="doc">
          <button type="button" className="doc-pv" onClick={() => onPreview(d)} aria-label={tr("معاينة ", "Preview ") + d.title}>
            {d.ext && <span className="doc-x">{d.ext}</span>}
            <Icon name={d.pdf ? "DocumentText" : "Image"} size={22} />
          </button>
          <div className="doc-t">
            <span>
              <b title={d.title}>{d.title}</b>
              <small className="num">{d.dateTxt}</small>
            </span>
            <span className="doc-dl">
              <a className="ib" href={d.url} target="_blank" rel="noopener noreferrer" aria-label={tr("تنزيل", "Download")} title={tr("تنزيل", "Download")}>
                <Icon name="CloudDownload" size={18} />
              </a>
              <small className="num" dir="ltr">
                {d.size}
              </small>
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function MoreMenu({ label, items }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const out = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const key = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", out, true);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", out, true);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  return (
    <div className="dd" ref={ref}>
      <button type="button" className="ib out" aria-label={label} title={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Icon name="EllipsisHorizontal" size={20} />
      </button>
      {open && (
        <div className="acct-menu" role="menu">
          <div className="am-g">
            {items.map(([ic, txt, fn]) => (
              <button
                key={txt}
                type="button"
                role="menuitem"
                className="acct-item"
                onClick={() => {
                  setOpen(false);
                  fn();
                }}
              >
                <span className="dd-tile">
                  <Icon name={ic} size={16} />
                </span>
                {txt}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function DetailsSkeleton({ mode }) {
  const m = mode === "mobile";
  return (
    <div aria-busy="true" style={{ display: "contents" }}>
      <div className="phd">
        <div className="phd-l">
          <Skel w={56} h={56} r={28} />
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <Skel w={m ? 180 : 300} h={28} r={6} />
            <Skel w={m ? 140 : 220} h={13} />
          </div>
        </div>
      </div>
      <div className="stats">
        {[0, 1, 2, 3].map((i) => (
          <Skel key={i} h={128} r={14} />
        ))}
      </div>
      <div className="cols">
        <section className="mcol">
          <Skel h={320} r={14} />
        </section>
        <aside className="side">
          <Skel h={320} r={14} />
        </aside>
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
  const unit = tr("د.ك", "KD");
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
          <Button variant="ghost" onClick={back}>
            {tr("العودة إلى المستأجرين", "Back to tenants")}
          </Button>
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
    const kv = [
      [tr("الهاتف", "Mobile"), <Ltr>{t.mobileFull || "—"}</Ltr>],
      [tr("البريد الإلكتروني", "Email"), t.email ? <span dir="ltr">{t.email}</span> : <span className="muted">{tr("غير مُدخل", "Not provided")}</span>],
      [tr("الرقم المدني", "Civil ID"), <Ltr>{t.civilId || "—"}</Ltr>],
      [tr("العنوان", "Address"), t.addressTxt || <span className="muted">—</span>],
      ...(t.sponsorTxt ? [[tr("الكفيل", "Sponsor"), t.sponsorTxt]] : []),
      [tr("الرقم الآلي للعنوان", "PACI"), t.paci ? <Ltr>{t.paci}</Ltr> : <span className="muted">—</span>],
      ...(isAdmin && t.companies.length ? [[tr("يستأجر من", "Rents from"), t.companies.join(tr("، ", ", "))]] : []),
    ];
    const tabs = [
      { key: "contracts", label: tr("العقود", "Contracts"), count: cq.data ? contracts.length : null },
      { key: "invoices", label: tr("الفواتير", "Invoices"), count: iq.data ? invoices.length : null },
      { key: "payments", label: tr("المدفوعات", "Payments"), count: pq.data ? payRows.length : null },
      { key: "documents", label: tr("المستندات", "Documents"), count: t.documents },
    ];
    const tabBody = () => {
      const q = { contracts: cq, invoices: iq, payments: pq }[tab];
      if (q && q.isLoading)
        return (
          <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 10 }} aria-busy="true">
            {[0, 1, 2].map((i) => (
              <Skel key={i} h={44} r={8} />
            ))}
          </div>
        );
      if (q && q.isError) return <Empty compact icon="Ban" title={tr("تعذّر التحميل", "Couldn't load this list")} action={<Button variant="outline" size="sm" onClick={() => q.refetch()}>{tr("حاول مرة أخرى", "Try again")}</Button>} />;
      const p = { tr, en, dir, mode, unit };
      if (tab === "contracts") return <ContractsTab key={id} contracts={contracts} today={today} {...p} />;
      if (tab === "invoices") return <InvoicesTab key={id} invoices={invoices} {...p} />;
      if (tab === "payments") return <PaymentsTab key={id} payments={payRows} {...p} />;
      return <DocumentsTab id={id} tr={tr} en={en} onPreview={setPreview} />;
    };
    const copyLbl = copied ? tr("تم النسخ", "Copied") : tr("نسخ رابط الدفع", "Copy payment link");
    body = (
      <>
        <div className="phd">
          <div className="phd-l">
            <TAvatar t={t} size={56} en={en} />
            <div className="phd-t">
              <h1 className="brand">
                <span className="htrow">
                  <span dir="auto" style={{ font: "inherit" }}>
                    {t.name}
                  </span>
                  <StatusBadge s={t.status} tr={tr} />
                </span>
              </h1>
              <span className="phd-s">
                {t.nat && (
                  <span className="phd-nat">
                    {t.nat.flag && (
                      <span aria-hidden="true" style={{ fontSize: 16, lineHeight: 1, marginInlineEnd: 6 }}>
                        {t.nat.flag}
                      </span>
                    )}
                    {t.nat.txt}
                  </span>
                )}
                {t.company && (
                  <>
                    {t.nat && " · "}
                    <Icon name="Business" size={14} style={{ display: "inline", verticalAlign: "-2px" }} /> {en ? t.company.en : t.company.ar}
                  </>
                )}
              </span>
            </div>
          </div>
          <div className="phd-a">
            {isAdmin && <MoreMenu label={tr("إجراءات أخرى", "More actions")} items={[["Pencil", tr("تعديل بيانات المستأجر", "Edit tenant"), () => setEditing(true)]]} />}
            <span className="ib-wrap" title={copyLbl}>
              <button type="button" className={`ib out${copied ? " ib-ok" : ""}`} aria-label={copyLbl} disabled={!t.upi} onClick={copyLink}>
                <Icon name={copied ? "Checkmark" : "Link"} size={20} />
              </button>
            </span>
            <span className="ib-wrap" title={noDue ? tr("لا توجد مبالغ مستحقة", "Nothing due to pay") : undefined}>
              <Button disabled={noDue || !t.upi || iq.isLoading} onClick={() => setPaying(true)}>
                <Icon name="WhatsApp" size={18} />
                {tr("إرسال رابط الدفع", "Send payment link")}
              </Button>
            </span>
          </div>
        </div>
        <KpiCarousel className="stats" tr={tr}>
          <div className="accent-stat wh-stat">
            <StatCard
              accent
              arrow={false}
              label={tr("آخر شهر مدفوع", "Last month paid")}
              value={loadingLists ? "…" : lr ? monthName(lr.month, en) : "—"}
              unit={lr ? String(lr.month.getFullYear()) : ""}
              iconNode={<Icon name="Calendar" size={20} />}
              delta={loadingLists ? null : lr && lr.paidOn ? tr(`دُفع في ${fmtDate(lr.paidOn, en)}`, `Paid on ${fmtDate(lr.paidOn, en)}`) : tr("لم يُدفع أي إيجار بعد", "No rent paid yet")}
            />
            <ChevronPattern en={en} />
          </div>
          <div className="wh-stat">
            <StatCard
              arrow={false}
              label={tr("العقود", "Contracts")}
              value={String(t.active)}
              unit={tr(`نشطة من ${t.contracts}`, `active of ${t.contracts}`)}
              iconNode={<Icon name="DocumentText" size={20} />}
              delta={[t.active ? tr("سارية اليوم", "In force today") : tr("لا يوجد عقد ساري", "No contract in force"), sinceTxt && tr(`منذ ${sinceTxt}`, `since ${sinceTxt}`)].filter(Boolean).join(" · ")}
            />
          </div>
          <div className="wh-stat">
            <StatCard
              arrow={false}
              label={tr("المبلغ المستحق", "Amount due")}
              value={kd(t.due)}
              unit={unit}
              iconNode={<Icon name="Notifications" size={20} />}
              delta={iq.isLoading ? null : unpaid.length ? tr(`${unpaid.length} فواتير غير مدفوعة`, `${unpaid.length} unpaid ${unpaid.length === 1 ? "invoice" : "invoices"}`) : tr("لا توجد مستحقات", "Nothing due")}
              deltaDir={unpaid.length ? "down" : "up"}
            />
          </div>
          <StandingCard rating={rating} overdue={t.overdue} tr={tr} en={en} unit={unit} loading={loadingLists} />
        </KpiCarousel>
        <div className="cols">
          <section className="mcol">
            <div className="wcard">
              <div className="card-h tabs-h">
                <Tabs label={tr("بيانات المستأجر", "Tenant records")} items={tabs} active={tab} onSelect={setTab} />
              </div>
              <div className="tab-b">{tabBody()}</div>
            </div>
          </section>
          <aside className="side">
            <div className="wcard">
              <div className="card-h">
                <h2 className="brand">{tr("بيانات المستأجر", "Tenant information")}</h2>
                {t.mobile && (
                  <div className="cbtns">
                    <a className="cbtn" href={`https://wa.me/${waNumber(t.mobile)}`} target="_blank" rel="noopener noreferrer" aria-label={tr("واتساب", "WhatsApp")} title={tr("واتساب", "WhatsApp")}>
                      <Icon name="WhatsApp" size={18} style={{ color: "#25D366" }} />
                    </a>
                    <a className="cbtn" href={`tel:+${waNumber(t.mobile)}`} aria-label={tr("اتصال", "Call")} title={tr("اتصال", "Call")}>
                      <Icon name="Call" size={18} />
                    </a>
                  </div>
                )}
              </div>
              <div className="kvs">
                {kv.map(([k, v]) => (
                  <div key={k} className="kv">
                    <span>{k}</span>
                    <b>{v}</b>
                  </div>
                ))}
              </div>
            </div>
            {t.company && (
              <div className="wcard">
                <div className="card-h">
                  <h2 className="brand">{tr("الشركة", "Company")}</h2>
                  <span className="dd-tile">
                    <Icon name="Business" size={16} />
                  </span>
                </div>
                <div className="kvs">
                  <div className="kv">
                    <span>{tr("الاسم بالإنجليزية", "Name in English")}</span>
                    <b>{t.company.en || "—"}</b>
                  </div>
                  <div className="kv">
                    <span>{tr("الاسم بالعربية", "Name in Arabic")}</span>
                    <b>{t.company.ar || "—"}</b>
                  </div>
                </div>
              </div>
            )}
          </aside>
        </div>
      </>
    );
  }

  return (
    <div className={`wh-root pay tn is-${mode}`} dir={dir} lang={lang}>
      <main className="page">
        <Crumbs en={en} tr={tr} items={[[tr("المستأجرون", "Tenants"), "/tenants"], [t ? t.name : "…"]]} />
        {body}
      </main>
      {editing && t && <EditTenantModal t={t} tr={tr} en={en} dir={dir} mode={mode} onClose={() => setEditing(false)} />}
      {paying && t && <PayLinkModal t={t} invoices={invoices} contracts={contracts} tr={tr} en={en} dir={dir} mode={mode} onClose={() => setPaying(false)} />}
      {preview && <PreviewModal d={preview} tr={tr} dir={dir} mode={mode} onClose={() => setPreview(null)} />}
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
