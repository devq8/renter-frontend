// One meter, ported from the Claude Design file ../mullak_frontend_web/src/design/mullak/MeterDetailsBody.dc.html
// (page=meterDetails in Main.dc.html; boards MeterDetails, MeterDetailsEdit and
// their Arabic variants): last reading, date, units and the total share;
// Readings history (usage, municipality fee, photo, the invoice it created),
// Units and contracts, and Invoices tabs; the meter information card.
// GET /api/meters/<id>/. Add reading opens the reading window for this meter.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import "./meters.css";
import { LangProvider, useLang } from "../auth/flow/lang";
import { getMeter } from "../../utils/api/meters";
import { fmtDate, fmtKD } from "../invoices/model";
import { WATER_UNITS, buildMeter, buildMeterInvoices, buildReadings, fN, periodTxt } from "./model";
import { DeleteMeterModal, EditMeterModal, PhotoModal } from "./modals";
import BulkReadings from "./bulk";
import { Badge, Btn, Crumbs, Empty, IC, Kpi, Skel, Spin, Svg, TypeChip, ShareVal, initials, typeIc, typeTxt, useMode, useReveal } from "./ui";

const DAY = 86400000;

// A tab's table footer / phone cards footer, revealed 10 at a time (design mk-inf).
function Foot({ inf, txt }) {
  return (
    <>
      {!inf.done && (
        <div ref={inf.sent} role="status" className="mt-inf">
          <Spin />
          {txt.more}
        </div>
      )}
      <div className="mt-tfoot num">
        <span>{txt.cnt}</span>
      </div>
    </>
  );
}

const InvLink = ({ id, blue }) => (
  <Link to={`/invoices/${id}`} className={`mt-cno num${blue ? " blue" : ""}`} onClick={(e) => e.stopPropagation()}>
    <bdi dir="ltr">№{id}</bdi>
  </Link>
);

function ReadingsTab({ m, readings, onPhoto, tr, en, mode }) {
  const [desc, setDesc] = useState(true);
  const rows = useMemo(() => readings.slice().sort((a, b) => (desc ? b.date - a.date : a.date - b.date)), [readings, desc]);
  const inf = useReveal(rows, 10);
  if (!readings.length) return <Empty icon={IC.gauge} title={tr("لا توجد قراءات بعد", "No readings yet")} msg={tr("ستظهر هنا القراءات التي تضيفها لهذا العداد.", "Readings you add for this meter will appear here.")} />;
  const u = m.unitTxt;
  const kd = (n) => (en ? `KD ${fmtKD(n)}` : `${fmtKD(n)} د.ك`);
  const use = (r) => (r.usage == null ? <span className="mt-mute sm">{tr("القراءة الأولى", "First reading")}</span> : <span className="mt-strong">{`${fN(r.usage)} ${u}`}</span>);
  const photo = (r) =>
    r.photo ? (
      <button type="button" className="mt-thumb" onClick={() => onPhoto(r)} aria-label={tr("عرض صورة العداد", "View meter photo")} title={tr("عرض صورة العداد", "View meter photo")}>
        <Svg d={IC.camera} size={18} />
      </button>
    ) : (
      <span className="mt-faint">—</span>
    );
  const inv = (r) =>
    r.invoices.length ? (
      <span className="mt-invs">
        {r.invoices.map((id) => (
          <InvLink key={id} id={id} blue />
        ))}
      </span>
    ) : (
      <span className="mt-mute sm">{tr("لم تُنشأ بعد", "Not created yet")}</span>
    );
  const sortLbl = desc ? tr("الأحدث أولاً", "Newest first") : tr("الأقدم أولاً", "Oldest first");
  const txt = { more: tr("جارٍ تحميل المزيد…", "Loading more…"), cnt: tr(`عرض ${inf.shown.length} من ${inf.total} قراءات`, `Showing ${inf.shown.length} of ${inf.total} readings`) };
  return (
    <>
      {mode === "mobile" ? (
        <div className="mt-tc">
          {inf.shown.map((r) => (
            <div key={r.id} className="mt-card">
              <div className="mt-gch">
                <span className="mt-st">
                  <span className="mt-strong num">{`${fN(r.value)} ${u}`}</span>
                  <small className="num">{fmtDate(r.date, en)}</small>
                </span>
                {photo(r)}
              </div>
              <div className="mt-gcb">
                <div>
                  <span className="ov">{tr("الاستهلاك", "Usage")}</span>
                  <b className="num">{use(r)}</b>
                </div>
                <div>
                  <span className="ov">{tr("رسوم البلدية (د.ك)", "Municipality fee")}</span>
                  <b className="num">{kd(r.fee)}</b>
                </div>
                <div className="w2">
                  <span className="ov">{tr("الفاتورة", "Invoice created")}</span>
                  <b className="num">{inv(r)}</b>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <table className="mt-dt">
          <thead>
            <tr>
              <th className="c1">
                <button type="button" className="mt-thf" onClick={() => setDesc((d) => !d)} aria-label={sortLbl} title={sortLbl}>
                  {tr("التاريخ", "Date")}
                  <Svg d={desc ? IC.down : IC.up} size={14} sw={2.2} />
                </button>
              </th>
              <th className="end">{tr("القراءة", "Reading")}</th>
              <th className="end">{tr("الاستهلاك منذ آخر قراءة", "Usage since last reading")}</th>
              {/* TODO(mullak): needs backend field `amount` (usage × rate) on each reading for the design's "Usage amount" column. */}
              <th className="end kdc">{tr("رسوم البلدية (د.ك)", "Municipality fee")}</th>
              <th>{tr("الصورة", "Photo")}</th>
              <th className="cl">{tr("الفاتورة", "Invoice created")}</th>
            </tr>
          </thead>
          <tbody>
            {inf.shown.map((r) => (
              <tr key={r.id}>
                <td className="c1 num mt-strong nw">{fmtDate(r.date, en)}</td>
                <td className="num end nw mt-strong-c">{`${fN(r.value)} ${u}`}</td>
                <td className="num end nw">{use(r)}</td>
                <td className="num end nw kdc">{kd(r.fee)}</td>
                <td>{photo(r)}</td>
                <td className="cl num">{inv(r)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <Foot inf={inf} txt={txt} />
    </>
  );
}

const linkTone = { active: "ok", expired: "mute" };

function UnitsTab({ m, tr, mode }) {
  const navigate = useNavigate();
  const inf = useReveal(m.links, 10);
  if (!m.links.length) return <Empty icon={IC.home} title={tr("لا توجد وحدات مرتبطة", "No units linked")} msg={tr("عدّل هذا العداد لاختيار الوحدات التي يخدمها.", "Edit this meter to choose the units it serves.")} />;
  const st = (u) => <Badge tone={linkTone[u.status] || "mute"}>{u.status === "active" ? tr("ساري", "Active") : tr("منتهي", "Ended")}</Badge>;
  const ct = (u) => (
    <Link to={`/contracts/${u.contractId}`} className="mt-cno blue num" onClick={(e) => e.stopPropagation()}>
      <bdi dir="ltr">№{u.contractId}</bdi>
    </Link>
  );
  const share = (u) => (
    <span className="num" dir="ltr">
      {fN(u.share)} %
    </span>
  );
  const open = (u) => navigate(`/contracts/${u.contractId}`);
  const txt = { more: tr("جارٍ تحميل المزيد…", "Loading more…"), cnt: tr(`عرض ${inf.shown.length} من ${inf.total} وحدات`, `Showing ${inf.shown.length} of ${inf.total} units`) };
  return (
    <>
      {mode === "mobile" ? (
        <div className="mt-tc">
          {inf.shown.map((u) => (
            <Link key={u.id} to={`/contracts/${u.contractId}`} className="mt-card">
              <div className="mt-gch">
                <span className="mt-st">
                  <span className="mt-strong">{u.unitTxt}</span>
                  <small>{u.tenant || "—"}</small>
                </span>
                {st(u)}
              </div>
              <div className="mt-gcb">
                <div>
                  <span className="ov">{tr("رقم العقد", "Contract #")}</span>
                  <b className="num">
                    <bdi dir="ltr">№{u.contractId}</bdi>
                  </b>
                </div>
                <div>
                  <span className="ov">{tr("النسبة", "Share %")}</span>
                  <b className="num">{share(u)}</b>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <table className="mt-dt">
          <thead>
            <tr>
              <th className="c1">{tr("الوحدة", "Unit")}</th>
              <th>{tr("المستأجر", "Tenant")}</th>
              <th>{tr("رقم العقد", "Contract #")}</th>
              <th className="w1">{tr("النسبة", "Share %")}</th>
              <th className="cl">{tr("حالة العقد", "Contract status")}</th>
            </tr>
          </thead>
          <tbody>
            {inf.shown.map((u) => (
              <tr key={u.id} className="crow" onClick={() => open(u)}>
                <td className="c1 mt-strong nw">{u.unitTxt}</td>
                <td>
                  {u.tenant ? (
                    <span className="mt-who">
                      <span className="mt-av" aria-hidden="true">
                        {initials(u.tenant)}
                      </span>
                      <span className="mt-strong">{u.tenant}</span>
                    </span>
                  ) : (
                    <span className="mt-faint">—</span>
                  )}
                </td>
                <td className="num">{ct(u)}</td>
                <td className="num mt-strong nw">{share(u)}</td>
                <td className="cl">{st(u)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <Foot inf={inf} txt={txt} />
    </>
  );
}

const INV = { paid: ["ok", "مدفوعة", "Paid"], due: ["warn", "مستحقة", "Due"], overdue: ["err", "متأخرة", "Overdue"], pending: ["info", "قادمة", "Upcoming"], cancelled: ["mute", "ملغاة", "Cancelled"] };

function InvoicesTab({ invoices, tr, en, mode }) {
  const navigate = useNavigate();
  const rows = useMemo(() => invoices.slice().sort((a, b) => b.id - a.id), [invoices]);
  const inf = useReveal(rows, 10);
  if (!invoices.length) return <Empty icon={IC.check} title={tr("لا توجد فواتير بعد", "No invoices yet")} msg={tr("ستظهر هنا الفواتير المُنشأة من قراءات هذا العداد.", "Invoices created from this meter's readings will appear here.")} />;
  const kd = (n) => (en ? `KD ${fmtKD(n)}` : `${fmtKD(n)} د.ك`);
  const st = (v) => {
    const [tone, a, e] = INV[v.status] || INV.due;
    return <Badge tone={tone}>{tr(a, e)}</Badge>;
  };
  const open = (v) => navigate(`/invoices/${v.id}`);
  const txt = { more: tr("جارٍ تحميل المزيد…", "Loading more…"), cnt: tr(`عرض ${inf.shown.length} من ${inf.total} فواتير`, `Showing ${inf.shown.length} of ${inf.total} invoices`) };
  return (
    <>
      {mode === "mobile" ? (
        <div className="mt-tc">
          {inf.shown.map((v) => (
            <div key={v.id} className="mt-card">
              <div className="mt-gch">
                <span className="mt-st">
                  <InvLink id={v.id} blue />
                  <small>
                    {v.tenant} · {v.unitTxt}
                  </small>
                </span>
                {st(v)}
              </div>
              <div className="mt-gcb">
                <div>
                  <span className="ov">{tr("المبلغ", "Amount")}</span>
                  <b className="num">{kd(v.amount)}</b>
                </div>
                <div>
                  <span className="ov">{tr("الفترة", "Period")}</span>
                  <b className="num">{periodTxt(v.period, en)}</b>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <table className="mt-dt">
          <thead>
            <tr>
              <th className="c1">{tr("رقم الفاتورة", "Invoice #")}</th>
              <th>{tr("المستأجر · الوحدة", "Tenant · unit")}</th>
              <th>{tr("الفترة", "Period")}</th>
              <th className="end kdc">{tr("المبلغ", "Amount")}</th>
              <th className="cl">{tr("الحالة", "Status")}</th>
            </tr>
          </thead>
          <tbody>
            {inf.shown.map((v) => (
              <tr key={v.id} className="crow" onClick={() => open(v)}>
                <td className="c1 num">
                  <InvLink id={v.id} />
                </td>
                <td>
                  <span className="mt-stk">
                    <span className="mt-strong">{v.tenant}</span>
                    <small className="num">{v.unitTxt}</small>
                  </span>
                </td>
                <td className="num nw sm">{periodTxt(v.period, en)}</td>
                <td className="num end kdc mt-strong nw">{kd(v.amount)}</td>
                <td className="cl">{st(v)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <Foot inf={inf} txt={txt} />
    </>
  );
}

// The ⋯ menu: Edit meter, Delete meter (off while the meter is in use).
function MoreMenu({ label, items }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const out = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const key = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", out, true);
    document.addEventListener("keydown", key);
    ref.current?.querySelector('[role="menuitem"]:not([disabled])')?.focus();
    return () => {
      document.removeEventListener("pointerdown", out, true);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  return (
    <div className="mt-more-w" ref={ref}>
      <button type="button" className="mt-ibtn" aria-label={label} title={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <circle cx="5" cy="12" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="19" cy="12" r="2" />
        </svg>
      </button>
      {open && (
        <div className="mt-menu" role="menu" aria-label={label}>
          {items.map(([ic, txt, fn, danger, off, note]) => (
            <button
              key={txt}
              type="button"
              role="menuitem"
              className={`mt-mi${danger ? " del" : ""}`}
              disabled={!!off}
              aria-disabled={!!off || undefined}
              onClick={() => {
                setOpen(false);
                fn();
              }}
            >
              <span className={`mt-tile${danger ? " err" : ""}`}>
                <Svg d={ic} size={16} />
              </span>
              <span className="mt-st">
                <span>{txt}</span>
                {note && <small>{note}</small>}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function DetailsSkel() {
  return (
    <div className="mt-skw" aria-busy="true">
      <div className="mt-phd">
        <div className="mt-phl row">
          <Skel w={56} h={56} r={20} />
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <Skel w={220} h={28} />
            <Skel w={300} h={13} />
          </div>
        </div>
      </div>
      <section className="mt-kpis">
        {[0, 1, 2, 3].map((i) => (
          <Skel key={i} h={132} r={20} />
        ))}
      </section>
      <div className="mt-cols">
        <Skel h={320} r={20} />
        <Skel h={300} r={20} />
      </div>
    </div>
  );
}

function MeterView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { en, dir, lang, tr } = useLang();
  const mode = useMode();
  const [tab, setTab] = useState("readings");
  const [modal, setModal] = useState(null);
  const q = useQuery(["meters", "one", String(id)], () => getMeter(id));
  const m = useMemo(() => (q.data ? buildMeter(q.data, en) : null), [q.data, en]);
  const readings = useMemo(() => buildReadings(q.data?.readings), [q.data]);
  const invoices = useMemo(() => buildMeterInvoices(q.data?.invoices, en), [q.data, en]);
  const canEdit = !!q.data?.can_edit;
  const back = () => navigate("/meters");
  const tabRefs = useRef({});

  let body;
  if (q.isLoading) body = <DetailsSkel />;
  else if (q.isError || !m)
    body = (
      <section className="mt-list">
        <Empty
          big
          icon={IC.warn}
          title={q.error?.response?.status === 404 ? tr("لم يتم العثور على هذا العداد", "This meter was not found") : tr("تعذّر تحميل بيانات العداد", "We couldn't load this meter")}
          msg={tr("تحقق من اتصالك ثم حاول مرة أخرى.", "Check your connection, then try again.")}
          action={
            <div className="mt-row">
              <Btn kind="outline" icon={IC.refresh} onClick={() => q.refetch()}>
                {tr("إعادة المحاولة", "Try again")}
              </Btn>
              <Btn kind="ghost" onClick={back}>
                {tr("العودة إلى العدادات", "Back to meters")}
              </Btn>
            </div>
          }
        />
      </section>
    );
  else {
    const r = m.last;
    const wu = m.type === "water" ? (WATER_UNITS.find(([k]) => k === m.waterUnit) || WATER_UNITS[0])[en ? 1 : 2] : null;
    const tabs = [
      ["readings", tr("سجل القراءات", "Readings history"), readings.length],
      ["units", tr("الوحدات والعقود", "Units and contracts"), m.links.length],
      ["invoices", tr("الفواتير", "Invoices"), invoices.length],
    ];
    const onTabKey = (e, i) => {
      const step = { ArrowRight: en ? 1 : -1, ArrowLeft: en ? -1 : 1, Home: -99, End: 99 }[e.key];
      if (step == null) return;
      e.preventDefault();
      const j = Math.max(0, Math.min(tabs.length - 1, step === -99 ? 0 : step === 99 ? tabs.length - 1 : i + step));
      setTab(tabs[j][0]);
      tabRefs.current[tabs[j][0]]?.focus();
    };
    const ago = r ? Math.max(0, Math.round((new Date().setHours(0, 0, 0, 0) - r.date) / DAY)) : 0;
    const agoTxt = !r ? "" : ago === 0 ? tr("اليوم", "Today") : tr(`قبل ${ago} ${ago === 1 ? "يوم" : ago === 2 ? "يومين" : ago <= 10 ? "أيام" : "يوماً"}`, `${ago} ${ago === 1 ? "day" : "days"} ago`);
    const sub = [m.prop, m.unitsTxt, wu].filter(Boolean).join(" · ");
    const info = [
      [tr("رقم العداد", "Meter number"), <bdi dir="ltr">{m.no}</bdi>],
      [tr("النوع", "Type"), typeTxt(m.type, tr)],
      [tr("العقار", "Property"), m.prop],
      ...(wu ? [[tr("وحدة قياس المياه", "Water unit"), wu]] : []),
      [tr("مجموع النسب", "Total share"), <ShareVal v={m.share} />],
      [tr("القراءة الأولى", "Starting reading"), <span>{`${fN(m.initial.value)} ${m.unitTxt}`}</span>],
      [tr("تاريخ الإضافة", "Added on"), fmtDate(m.created, en) || "—"],
    ];
    const delNote = m.canDelete ? null : m.readingsCount ? tr("هذا العداد عليه قراءات", "This meter has readings") : tr("أزل وحداته أولاً", "Remove its units first");
    body = (
      <>
        <div className="mt-phd">
          <div className="mt-phl row">
            <span className="mt-lead" aria-hidden="true">
              <Svg d={typeIc(m.type)} size={28} sw={1.8} />
            </span>
            <div className="mt-phl">
              <div className="mt-htrow">
                <h1 className="mt-h1" dir="ltr">
                  {m.no}
                </h1>
                <TypeChip type={m.type} tr={tr} strong />
              </div>
              <span className="mt-sub num">{sub}</span>
            </div>
          </div>
          <div className="mt-pha det">
            {canEdit && (
              <MoreMenu
                label={tr("المزيد", "More")}
                items={[
                  [IC.pencil, tr("تعديل العداد", "Edit meter"), () => setModal("edit")],
                  [IC.trash, tr("حذف العداد", "Delete meter"), () => setModal("delete"), true, !m.canDelete, delNote],
                ]}
              />
            )}
            {canEdit && (
              <Btn kind="outline" icon={IC.pencil} onClick={() => setModal("edit")}>
                {tr("تعديل", "Edit")}
              </Btn>
            )}
            <Btn icon={IC.plus} onClick={() => setModal("bulk")}>
              {tr("إضافة قراءة", "Add reading")}
            </Btn>
          </div>
        </div>
        <section className="mt-kpis grid" aria-label={tr("ملخص العداد", "Meter at a glance")}>
          <Kpi
            navy
            label={tr("آخر قراءة", "Last reading")}
            icon={IC.gauge}
            value={r ? fN(r.value) : "—"}
            unit={r ? m.unitTxt : ""}
            delta={r && r.usage != null ? tr(`+${fN(r.usage)} ${m.unitTxt} منذ القراءة السابقة`, `+${fN(r.usage)} ${m.unitTxt} since previous`) : tr("لا توجد قراءات بعد", "No readings yet")}
          />
          <Kpi label={tr("تاريخ آخر قراءة", "Last reading date")} icon={IC.cal} value={r ? fmtDate(r.date, en) : "—"} delta={agoTxt} />
          <Kpi label={tr("الوحدات المخدومة", "Units served")} icon={IC.home} value={String(m.links.length)} unit={tr("وحدات", m.links.length === 1 ? "unit" : "units")} delta={m.prop} />
          <Kpi
            label={tr("مجموع النسب", "Total share")}
            icon={IC.pie}
            value={fN(m.share)}
            unit="%"
            delta={m.share === 100 ? tr("مجموع النسب 100 %", "Shares add up to 100 %") : tr("يجب أن يكون مجموع النسب 100 %", "Shares should add up to 100 %")}
            tone={m.share === 100 ? "ok" : "warn"}
          />
        </section>
        <div className="mt-cols">
          <section className="mt-tabcard" aria-label={tr("تفاصيل العداد", "Meter details")}>
            <div className="mt-tabs" role="tablist" aria-label={tr("تفاصيل العداد", "Meter details")}>
              {tabs.map(([k, label, n], i) => (
                <button
                  key={k}
                  ref={(el) => (tabRefs.current[k] = el)}
                  type="button"
                  role="tab"
                  id={`mt-tab-${k}`}
                  aria-controls="mt-tabp"
                  aria-selected={tab === k}
                  tabIndex={tab === k ? 0 : -1}
                  className="mt-tab"
                  onClick={() => setTab(k)}
                  onKeyDown={(e) => onTabKey(e, i)}
                >
                  {label}
                  <span className="cnt num">{n}</span>
                </button>
              ))}
            </div>
            <div className="mt-tabp" id="mt-tabp" role="tabpanel" aria-labelledby={`mt-tab-${tab}`}>
              {tab === "readings" && <ReadingsTab key={m.id} m={m} readings={readings} onPhoto={(x) => setModal({ photo: x })} tr={tr} en={en} mode={mode} />}
              {tab === "units" && <UnitsTab key={m.id} m={m} tr={tr} mode={mode} />}
              {tab === "invoices" && <InvoicesTab key={m.id} invoices={invoices} tr={tr} en={en} mode={mode} />}
            </div>
          </section>
          <aside className="mt-side" aria-label={tr("معلومات العداد", "Meter information")}>
            <h2>{tr("معلومات العداد", "Meter information")}</h2>
            <dl className="mt-kvs info">
              {info.map(([k, v]) => (
                <div key={k} className="mt-kv">
                  <dt>{k}</dt>
                  <dd className="num">{v}</dd>
                </div>
              ))}
              <div className="mt-kvu">
                <dt>{tr("الوحدات المخدومة", "Units served")}</dt>
                <dd>
                  {m.links.length ? (
                    m.links.map((l) => (
                      <span key={l.id} className="mt-uchip num">
                        {l.unitTxt}
                      </span>
                    ))
                  ) : (
                    <span className="mt-faint">—</span>
                  )}
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </>
    );
  }

  return (
    <div className={`mt is-${mode}`} dir={dir} lang={lang}>
      <main className="mt-page">
        <Crumbs tr={tr} en={en} items={[[tr("العدادات", "Meters"), "/meters"], [m ? m.no : "…", null, true]]} />
        {body}
      </main>
      {m && modal === "edit" && <EditMeterModal m={m} tr={tr} en={en} onClose={() => setModal(null)} />}
      {m && modal === "delete" && <DeleteMeterModal m={m} tr={tr} en={en} onClose={() => setModal(null)} onDeleted={back} />}
      {m && modal?.photo && <PhotoModal m={m} r={modal.photo} tr={tr} en={en} onClose={() => setModal(null)} />}
      {m && modal === "bulk" && <BulkReadings meters={[m]} preset={m.id} single tr={tr} en={en} dir={dir} onClose={() => setModal(null)} />}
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
