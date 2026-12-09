// One meter, ported from the Claude Design file src/design/Property Management
// Dashboard/met/details.jsx (MeterDetails): last reading, date, units and the
// total share; Readings history (usage, municipality fee, photo, the invoice it
// created), Units and contracts, and Invoices tabs; the meter information card.
// GET /api/meters/<id>/. Add reading opens bulk readings for this meter.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import "./meters.css";
import { LangProvider, useLang } from "../auth/flow/lang";
import { Button } from "../auth/flow/ds";
import { StatCard, ChevronPattern } from "../dashboard/home/parts";
import KpiCarousel from "../../utils/KpiCarousel";
import { getMeter, getMeterRows } from "../../utils/api/meters";
import { WTable } from "../payments/table";
import { Tabs } from "../payments/transfers";
import { fmtDate } from "../invoices/model";
import { Crumbs, Empty, ErrorCard, GCard, Icon, Money, Skel, StatusBadge, useMode, useReveal } from "../tenants/common";
import { WATER_UNITS, buildMeter, buildMeterInvoices, buildReadings, fN, periodTxt } from "./model";
import { DeleteMeterModal, EditMeterModal, PhotoModal } from "./modals";
import { Reading, ShareVal, TypeChip } from "./MetersPage";
import BulkReadings from "./bulk";

// A tab's table (desktop, tablet) or cards (phones), 10 at a time, sortable (design MTabList).
function MTabList({ items, cols, card, what, empty, defSort, mode, tr, dir, onRow }) {
  const [sort, setSort] = useState(defSort || null);
  const sorted = useMemo(() => {
    const c = sort && cols.find((x) => x.key === sort.key);
    if (!c || !c.sortBy) return items;
    const k = sort.dir === "asc" ? 1 : -1;
    return items.slice().sort((a, b) => (c.sortBy(a) > c.sortBy(b) ? 1 : c.sortBy(a) < c.sortBy(b) ? -1 : 0) * k);
  }, [items, sort, cols]);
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
        <div className="tf-mob">
          <span>{cnt}</span>
        </div>
      </div>
    );
  return (
    <>
      <WTable
        cols={cols.map((c) => ({ ...c, sort: !!c.sortBy }))}
        rows={inf.shown}
        onRow={onRow}
        className="in-card"
        sort={sort}
        onSort={(key) => setSort((s) => (s && s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "desc" }))}
        tr={tr}
        dir={dir}
      />
      {!inf.done && <div ref={inf.sent} className="more in-t" />}
      <div className="tfoot tf-c">
        <span className="tf-l" />
        <span className="tf-m">
          {cnt}
          {inf.done && (
            <span className="tf-done">
              <Icon name="CheckmarkCircle" size={14} />
              {tr("تم تحميل الكل", "All loaded")}
            </span>
          )}
        </span>
        <span className="tf-r" />
      </div>
    </>
  );
}

const InvLink = ({ id }) => (
  <Link to={`/invoices/${id}`} className="num strong inv-a" onClick={(e) => e.stopPropagation()}>
    <bdi dir="ltr">№{id}</bdi>
  </Link>
);

function ReadingsTab({ m, readings, onPhoto, tr, en, dir, mode, unit }) {
  const date = (r) => <span className="num" style={{ whiteSpace: "nowrap" }}>{fmtDate(r.date, en)}</span>;
  const use = (r) => (r.usage == null ? <span className="muted">{tr("أول قراءة", "First reading")}</span> : <Reading m={m} v={r.usage} />);
  const photo = (r) =>
    r.photo ? (
      <button type="button" className="thumb" onClick={() => onPhoto(r)} aria-label={tr("عرض صورة العداد", "View meter photo")}>
        <Icon name="Image" size={20} />
      </button>
    ) : (
      <span className="muted">—</span>
    );
  const inv = (r) =>
    r.invoices.length ? (
      <span style={{ display: "inline-flex", gap: 8, flexWrap: "wrap" }}>
        {r.invoices.map((id) => (
          <InvLink key={id} id={id} />
        ))}
      </span>
    ) : (
      <span className="muted">{tr("لم تُنشأ بعد", "Not created yet")}</span>
    );
  const cols = [
    { key: "d", header: tr("التاريخ", "Date"), nowrap: true, sortBy: (r) => r.date.getTime(), render: date },
    { key: "r", header: tr("القراءة", "Reading"), align: "end", sortBy: (r) => r.value, render: (r) => <Reading m={m} v={r.value} /> },
    { key: "u", header: tr("الاستهلاك منذ آخر قراءة", "Usage since last reading"), align: "end", render: use },
    { key: "f", header: tr("رسوم البلدية", "Municipality fee"), align: "end", nowrap: true, render: (r) => <Money v={r.fee} unit={unit} /> },
    { key: "p", header: tr("الصورة", "Photo"), w: 80, render: photo },
    { key: "i", header: tr("الفاتورة المُنشأة", "Invoice created"), render: inv },
  ];
  return (
    <MTabList
      defSort={{ key: "d", dir: "desc" }}
      items={readings}
      cols={cols}
      what={["readings", "قراءة"]}
      mode={mode}
      tr={tr}
      dir={dir}
      empty={<Empty compact icon="StatsChart" title={tr("لا توجد قراءات بعد", "No readings yet")} msg={tr("ستظهر هنا القراءات التي تضيفها لهذا العداد.", "Readings you add for this meter will appear here.")} />}
      card={(r) => (
        <GCard
          flat
          head={
            <>
              <div className="stack" style={{ flex: 1 }}>
                <Reading m={m} v={r.value} />
                <small>{date(r)}</small>
              </div>
              {photo(r)}
            </>
          }
          facts={[
            [tr("الاستهلاك", "Usage"), use(r)],
            [tr("رسوم البلدية", "Municipality fee"), <Money v={r.fee} unit={unit} />],
            [tr("الفاتورة المُنشأة", "Invoice created"), inv(r), "w2"],
          ]}
        />
      )}
    />
  );
}

function UnitsTab({ m, tr, dir, mode }) {
  const navigate = useNavigate();
  const ten = (u) => (u.tenant ? <span className="strong">{u.tenant}</span> : <span className="muted">—</span>);
  const ct = (u) => <span className="num">№{u.contractId}</span>;
  const sh = (u) => (
    <span className="num strong" dir="ltr">
      {fN(u.share)} %
    </span>
  );
  const cols = [
    { key: "u", header: tr("الوحدة", "Unit"), nowrap: true, render: (u) => <span className="num strong">{u.unitTxt}</span> },
    { key: "t", header: tr("المستأجر", "Tenant"), render: ten },
    { key: "c", header: tr("رقم العقد", "Contract #"), nowrap: true, render: ct },
    { key: "s", header: tr("الحصة", "Share"), align: "end", nowrap: true, sortBy: (u) => u.share, render: sh },
    { key: "x", header: tr("حالة العقد", "Contract status"), nowrap: true, render: (u) => <StatusBadge s={u.status} tr={tr} /> },
  ];
  const open = (u) => navigate(`/contracts/${u.contractId}`);
  return (
    <MTabList
      items={m.links}
      cols={cols}
      onRow={open}
      what={["units", "وحدة"]}
      mode={mode}
      tr={tr}
      dir={dir}
      empty={<Empty compact icon="Home" title={tr("لا توجد وحدات مرتبطة", "No units linked")} msg={tr("عدّل هذا العداد لاختيار الوحدات التي يخدمها.", "Edit this meter to choose the units it serves.")} />}
      card={(u) => (
        <GCard
          flat
          onClick={() => open(u)}
          head={
            <>
              <div className="stack" style={{ flex: 1 }}>
                <span className="num strong">{u.unitTxt}</span>
                <small>{u.tenant || "—"}</small>
              </div>
              <StatusBadge s={u.status} tr={tr} />
            </>
          }
          facts={[
            [tr("رقم العقد", "Contract #"), ct(u)],
            [tr("الحصة", "Share"), sh(u)],
          ]}
        />
      )}
    />
  );
}

function InvoicesTab({ invoices, tr, en, dir, mode, unit }) {
  const navigate = useNavigate();
  const open = (v) => navigate(`/invoices/${v.id}`);
  const per = (v) => <span className="num" style={{ whiteSpace: "nowrap" }}>{periodTxt(v.period, en)}</span>;
  const ten = (v) => (
    <div className="stack">
      <span className="strong">{v.tenant}</span>
      <small className="num">{v.unitTxt}</small>
    </div>
  );
  const cols = [
    { key: "n", header: tr("رقم الفاتورة", "Invoice #"), nowrap: true, w: 110, sortBy: (v) => v.id, render: (v) => <InvLink id={v.id} /> },
    { key: "t", header: tr("المستأجر", "Tenant"), render: ten },
    { key: "p", header: tr("الفترة", "Period"), render: per },
    { key: "a", header: tr("المبلغ", "Amount"), align: "end", nowrap: true, sortBy: (v) => v.amount, render: (v) => <Money v={v.amount} unit={unit} /> },
    { key: "s", header: tr("الحالة", "Status"), nowrap: true, render: (v) => <StatusBadge s={v.status} tr={tr} /> },
  ];
  return (
    <MTabList
      defSort={{ key: "n", dir: "desc" }}
      items={invoices}
      cols={cols}
      onRow={open}
      what={["invoices", "فاتورة"]}
      mode={mode}
      tr={tr}
      dir={dir}
      empty={<Empty compact icon="Receipt" title={tr("لا توجد فواتير بعد", "No invoices yet")} msg={tr("ستظهر هنا الفواتير المُنشأة من قراءات هذا العداد.", "Invoices created from this meter's readings will appear here.")} />}
      card={(v) => (
        <GCard
          flat
          onClick={() => open(v)}
          head={
            <>
              <div className="stack" style={{ flex: 1 }}>
                <InvLink id={v.id} />
                <small>
                  {v.tenant} · {v.unitTxt}
                </small>
              </div>
              <StatusBadge s={v.status} tr={tr} />
            </>
          }
          facts={[
            [tr("المبلغ", "Amount"), <Money v={v.amount} unit={unit} />],
            [tr("الفترة", "Period"), per(v)],
          ]}
        />
      )}
    />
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
            {items.map(([ic, txt, fn, danger, off, note]) => (
              <button
                key={txt}
                type="button"
                role="menuitem"
                className={`acct-item${danger ? " danger" : ""}`}
                disabled={!!off}
                title={note || undefined}
                style={off ? { opacity: 0.5, cursor: "not-allowed" } : undefined}
                onClick={() => {
                  if (off) return;
                  setOpen(false);
                  fn();
                }}
              >
                <span className={`dd-tile${danger ? " err" : ""}`}>
                  <Icon name={ic} size={16} />
                </span>
                <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.3 }}>
                  {txt}
                  {note && <small style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 400 }}>{note}</small>}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function DetailsSkel({ mode }) {
  const mb = mode === "mobile";
  return (
    <div aria-busy="true" style={{ display: "contents" }}>
      <div className="phd">
        <div className="phd-l">
          <Skel w={56} h={56} r={14} />
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <Skel w={mb ? 160 : 260} h={28} r={6} />
            <Skel w={mb ? 200 : 320} h={13} />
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
          <Skel h={300} r={14} />
        </aside>
      </div>
    </div>
  );
}

function MeterView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { en, dir, lang, tr } = useLang();
  const mode = useMode();
  const unit = tr("د.ك", "KD");
  const [tab, setTab] = useState("readings");
  const [modal, setModal] = useState(null);
  const q = useQuery(["meters", "one", String(id)], () => getMeter(id));
  // Bulk readings needs every meter (to add others in the same go).
  const allQ = useQuery(["meters", "rows"], getMeterRows, { enabled: modal === "bulk" });
  const m = useMemo(() => (q.data ? buildMeter(q.data, en) : null), [q.data, en]);
  const readings = useMemo(() => buildReadings(q.data?.readings), [q.data]);
  const invoices = useMemo(() => buildMeterInvoices(q.data?.invoices, en), [q.data, en]);
  const all = useMemo(() => (allQ.data?.results || []).map((x) => buildMeter(x, en)), [allQ.data, en]);
  const canEdit = !!q.data?.can_edit;
  const back = () => navigate("/meters");

  let body;
  if (q.isLoading) body = <DetailsSkel mode={mode} />;
  else if (q.isError || !m)
    body = (
      <ErrorCard
        tr={tr}
        title={q.error?.response?.status === 404 ? tr("لم يتم العثور على هذا العداد", "This meter was not found") : tr("تعذّر تحميل بيانات العداد", "We couldn't load this meter")}
        onRetry={() => q.refetch()}
        extra={
          <Button variant="ghost" onClick={back}>
            {tr("العودة إلى العدادات", "Back to meters")}
          </Button>
        }
      />
    );
  else {
    const r = m.last;
    const wu = m.type === "water" ? (WATER_UNITS.find(([k]) => k === m.waterUnit) || WATER_UNITS[0])[en ? 1 : 2] : null;
    const tabs = [
      { key: "readings", label: tr("سجل القراءات", "Readings history"), count: readings.length },
      { key: "units", label: tr("الوحدات والعقود", "Units and contracts"), count: m.links.length },
      { key: "invoices", label: tr("الفواتير", "Invoices"), count: invoices.length },
    ];
    const kv = [
      [tr("رقم العداد", "Meter number"), <span className="num" dir="ltr">{m.no}</span>],
      [
        tr("النوع", "Type"),
        <span className="mt-ty">
          <Icon name={m.type === "water" ? "Water" : "Flash"} size={16} />
          {m.type === "water" ? tr("ماء", "Water") : tr("كهرباء", "Electricity")}
        </span>,
      ],
      [tr("العقار", "Property"), m.prop],
      ...(wu ? [[tr("وحدة الماء", "Water unit"), wu]] : []),
      [
        tr("الوحدات المخدومة", "Units served"),
        m.links.length ? (
          <span className="ulist">
            {m.links.map((l) => (
              <span key={l.id} className="uchip num">
                {l.unitTxt}
              </span>
            ))}
          </span>
        ) : (
          <span className="muted">—</span>
        ),
      ],
      [tr("إجمالي الحصص", "Total share"), <ShareVal v={m.share} />],
      [tr("القراءة الابتدائية", "Starting reading"), <Reading m={m} v={m.initial.value} />],
      [tr("تاريخ الإضافة", "Added on"), <span className="num">{fmtDate(m.created, en)}</span>],
    ];
    const delNote = m.canDelete ? null : m.readingsCount ? tr("لهذا العداد قراءات", "This meter has readings") : tr("أزل وحداته أولاً", "Remove its units first");
    body = (
      <>
        <div className="phd">
          <div className="phd-l">
            <span className="ptile">
              <Icon name={m.type === "water" ? "Water" : "Flash"} size={28} />
            </span>
            <div className="phd-t">
              <h1 className="brand">
                <span className="htrow">
                  <bdi>{m.no}</bdi>
                  <TypeChip type={m.type} tr={tr} />
                </span>
              </h1>
              <span className="phd-s">
                {m.prop} · <span className="num">{m.unitsTxt || "—"}</span>
                {wu && <> · {wu}</>}
              </span>
            </div>
          </div>
          <div className="phd-a">
            {canEdit && (
              <MoreMenu
                label={tr("إجراءات أخرى", "More actions")}
                items={[
                  ["Pencil", tr("تعديل العداد", "Edit meter"), () => setModal("edit")],
                  ["Trash", tr("حذف العداد", "Delete meter"), () => setModal("delete"), true, !m.canDelete, delNote],
                ]}
              />
            )}
            {canEdit && (
              <Button variant="outline" onClick={() => setModal("edit")}>
                {tr("تعديل", "Edit")}
              </Button>
            )}
            <Button onClick={() => setModal("bulk")}>
              <Icon name="AddCircle" size={18} />
              {tr("إضافة قراءة", "Add reading")}
            </Button>
          </div>
        </div>
        <KpiCarousel className="stats" tr={tr}>
          <div className="accent-stat wh-stat">
            <StatCard
              accent
              arrow={false}
              label={tr("آخر قراءة", "Last reading")}
              value={r ? fN(r.value) : "—"}
              unit={r ? m.unitTxt : ""}
              iconNode={<Icon name={m.type === "water" ? "Water" : "Flash"} size={20} />}
              delta={r && r.usage != null ? tr(`${fN(r.usage)} ${m.unitTxt} منذ القراءة السابقة`, `${fN(r.usage)} ${m.unitTxt} since previous`) : tr("لا توجد قراءات بعد", "No readings yet")}
            />
            <ChevronPattern en={en} />
          </div>
          <div className="wh-stat">
            <StatCard arrow={false} label={tr("تاريخ آخر قراءة", "Last reading date")} value={r ? fmtDate(r.date, en) : "—"} iconNode={<Icon name="Calendar" size={20} />} />
          </div>
          <div className="wh-stat">
            <StatCard arrow={false} label={tr("الوحدات المربوطة", "Units served")} value={String(m.links.length)} unit={tr("وحدات", m.links.length === 1 ? "unit" : "units")} iconNode={<Icon name="Home" size={20} />} />
          </div>
          <div className="wh-stat">
            <StatCard
              arrow={false}
              label={tr("إجمالي الحصص", "Total share")}
              value={fN(m.share)}
              unit="%"
              iconNode={<Icon name="StatsChart" size={20} />}
              delta={m.share === 100 ? tr("مجموع الحصص 100 %", "Shares add up to 100 %") : tr("يجب أن يكون مجموع الحصص 100 %", "Shares should add up to 100 %")}
              deltaDir={m.share === 100 ? "up" : "down"}
            />
          </div>
        </KpiCarousel>
        <div className="cols">
          <section className="mcol">
            <div className="wcard">
              <div className="card-h tabs-h">
                <Tabs label={tr("بيانات العداد", "Meter records")} items={tabs} active={tab} onSelect={setTab} />
              </div>
              <div className="tab-b">
                {tab === "readings" && <ReadingsTab key={m.id} m={m} readings={readings} onPhoto={(x) => setModal({ photo: x })} tr={tr} en={en} dir={dir} mode={mode} unit={unit} />}
                {tab === "units" && <UnitsTab key={m.id} m={m} tr={tr} dir={dir} mode={mode} />}
                {tab === "invoices" && <InvoicesTab key={m.id} invoices={invoices} tr={tr} en={en} dir={dir} mode={mode} unit={unit} />}
              </div>
            </div>
          </section>
          <aside className="side">
            <div className="wcard">
              <div className="card-h">
                <h2 className="brand">{tr("بيانات العداد", "Meter information")}</h2>
                <span className="dd-tile">
                  <Icon name={m.type === "water" ? "Water" : "Flash"} size={16} />
                </span>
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
          </aside>
        </div>
      </>
    );
  }

  return (
    <div className={`wh-root pay tn mt is-${mode}`} dir={dir} lang={lang}>
      <main className="page">
        <Crumbs en={en} tr={tr} items={[[tr("العدادات", "Meters"), "/meters"], [m ? m.no : "…"]]} />
        {body}
      </main>
      {m && modal === "edit" && <EditMeterModal m={m} tr={tr} en={en} dir={dir} mode={mode} onClose={() => setModal(null)} />}
      {m && modal === "delete" && <DeleteMeterModal m={m} tr={tr} en={en} dir={dir} mode={mode} onClose={() => setModal(null)} onDeleted={back} />}
      {m && modal?.photo && <PhotoModal m={m} r={modal.photo} tr={tr} en={en} dir={dir} mode={mode} onClose={() => setModal(null)} />}
      {m && modal === "bulk" && allQ.data && <BulkReadings meters={all} preset={m.id} tr={tr} en={en} dir={dir} mode={mode} onClose={() => setModal(null)} />}
    </div>
  );
}

export default function MeterPage() {
  const outer = useLang();
  if (outer) return <MeterView />;
  return (
    <LangProvider>
      <MeterView />
    </LangProvider>
  );
}
