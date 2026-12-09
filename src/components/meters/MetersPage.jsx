// Meters list, ported from the Claude Design file src/design/Property Management
// Dashboard/met/list.jsx (MetersList). Rows: /api/meters/all/ (meters on the
// caller's properties). Desktop and tablet: a table with filters in the headers;
// phones: cards. A row opens the meter (/meters/:id). Add meter and Add bulk
// readings open windows (modals.jsx, bulk.jsx); /meters/bulk_readings opens the
// bulk window straight away. See model.js.
import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import "./meters.css";
import { LangProvider, useLang } from "../auth/flow/lang";
import { Button, Spinner } from "../auth/flow/ds";
import { StatCard, ChevronPattern } from "../dashboard/home/parts";
import KpiCarousel from "../../utils/KpiCarousel";
import { getMeterRows } from "../../utils/api/meters";
import { Badge } from "../payments/parts";
import { WTable } from "../payments/table";
import { fmtDate } from "../invoices/model";
import { Crumbs, Empty, ErrorCard, GCard, Icon, Skel, useMode, useReveal } from "../tenants/common";
import { buildMeter, buildSummary, filterMeters, fN, sortMeters } from "./model";
import { EditMeterModal } from "./modals";
import BulkReadings from "./bulk";

export function TypeChip({ type, tr }) {
  return (
    <span className="chip mchip">
      <Icon name={type === "water" ? "Water" : "Flash"} size={12} />
      {type === "water" ? tr("ماء", "Water") : tr("كهرباء", "Electricity")}
    </span>
  );
}

export function ShareVal({ v }) {
  const t = (
    <span className="num" dir="ltr">
      {fN(v)} %
    </span>
  );
  return v === 100 ? <span className="num strong">{t}</span> : <Badge tone="warning">{t}</Badge>;
}

export function Reading({ m, v }) {
  if (v == null) return <span className="muted">—</span>;
  return (
    <span className="num strong" style={{ whiteSpace: "nowrap" }}>
      <span dir="ltr">{fN(v)}</span> {m.unitTxt}
    </span>
  );
}

function LastDate({ m, tr, en }) {
  return m.last ? <span className="num" style={{ whiteSpace: "nowrap" }}>{fmtDate(m.last.date, en)}</span> : <span className="muted">{tr("لا توجد قراءات", "No readings yet")}</span>;
}

// Phones: one + button with the two actions (design AddMenu).
function AddMenu({ items, label }) {
  const [open, setOpen] = useState(false);
  const ref = React.useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const out = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener("pointerdown", out, true);
    return () => document.removeEventListener("pointerdown", out, true);
  }, [open]);
  return (
    <div className="dd dd-add" ref={ref}>
      <button type="button" className="addbtn" aria-label={label} title={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Icon name="AddCircle" size={22} />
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

function ListSkel({ mode }) {
  if (mode === "mobile")
    return (
      <div className="pgrid" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className="gcard">
            <div className="gc-h">
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
                <Skel w="50%" h={14} />
                <Skel w="70%" h={11} />
              </div>
              <Skel w={56} h={22} />
            </div>
            <div className="gc-b">
              {[0, 1, 2, 3].map((k) => (
                <div key={k} className="fact" style={{ gap: 8 }}>
                  <Skel w={60} h={9} />
                  <Skel w={100} h={13} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  const cols = mode === "tablet" ? [160, 120, 90, 110, 60, 90] : [110, 200, 100, 110, 100, 70, 100];
  return (
    <div className="wcard" aria-busy="true">
      <div className="sk-row" style={{ borderTop: 0 }}>
        {cols.map((w, i) => (
          <Skel key={i} w={w * 0.45} h={10} />
        ))}
      </div>
      {Array.from({ length: 8 }).map((_, r) => (
        <div key={r} className="sk-row">
          {cols.map((w, i) => (
            <Skel key={i} w={w * (0.55 + ((r + i) % 3) * 0.15)} h={12} />
          ))}
        </div>
      ))}
    </div>
  );
}

function MetersView() {
  const { en, dir, lang, tr } = useLang();
  const mode = useMode();
  const navigate = useNavigate();
  const loc = useLocation();
  const [f, setF] = useState({});
  const [sort, setSort] = useState(null);
  const [adding, setAdding] = useState(false);
  const [bulk, setBulk] = useState(loc.pathname.endsWith("/bulk_readings"));
  const listQ = useQuery(["meters", "rows"], getMeterRows);
  const all = useMemo(() => (listQ.data?.results || []).map((m) => buildMeter(m, en)), [listQ.data, en]);
  const canEdit = !!listQ.data?.can_edit;
  const list = useMemo(() => filterMeters(all, f), [all, f]);
  const view = useMemo(() => sortMeters(list, sort), [list, sort]);
  const inf = useReveal(view, 12);
  const s = useMemo(() => buildSummary(all), [all]);
  const open = (m) => navigate(`/meters/${m.id}`);
  const closeBulk = () => {
    setBulk(false);
    if (loc.pathname.endsWith("/bulk_readings")) navigate("/meters", { replace: true });
  };
  const onFilter = (k, v) => setF((o) => ({ ...o, [k]: v }));
  const filtered = Object.values(f).some(Boolean);

  const propOpts = [...new Map(all.map((m) => [String(m.propId), m.prop])).entries()];
  const meterCell = (m) => (
    <div className="mcell">
      <span className="mt-no num" dir="ltr">
        {m.no}
      </span>
    </div>
  );
  const propCell = (m) => (
    <div className="stack" style={{ minWidth: 0 }} title={`${m.prop} · ${m.unitsTxt}`}>
      <span className="strong ell">{m.prop}</span>
      <small className="num ell">{m.unitsTxt || "—"}</small>
    </div>
  );
  const act = {
    key: "a",
    header: <span className="sr">{tr("الإجراءات", "Actions")}</span>,
    align: "end",
    nowrap: true,
    w: 56,
    render: (m) => (
      <div className="acts">
        <button
          type="button"
          className="ib"
          aria-label={tr("تفاصيل العداد", "Meter details")}
          title={tr("تفاصيل العداد", "Meter details")}
          onClick={(e) => {
            e.stopPropagation();
            open(m);
          }}
        >
          <Icon name={en ? "ChevronForward" : "ChevronBack"} size={18} />
        </button>
      </div>
    ),
  };
  const typeCol = { key: "t", filter: { opts: [["water", tr("ماء", "Water")], ["electricity", tr("كهرباء", "Electricity")]] }, header: tr("النوع", "Type"), nowrap: true, w: 120, render: (m) => <TypeChip type={m.type} tr={tr} /> };
  const nCol = { key: "n", search: { ph: tr("رقم العداد", "Meter number"), text: true }, header: tr("العداد", "Meter"), nowrap: true, w: 130, render: meterCell };
  const shareCol = { key: "s", sort: true, header: tr("إجمالي الحصص", "Total share"), align: "end", nowrap: true, w: 140, render: (m) => <ShareVal v={m.share} /> };
  const cols =
    mode === "tablet"
      ? [
          nCol,
          typeCol,
          { key: "p", filter: { opts: propOpts }, header: tr("العقار · الوحدات", "Property · units"), render: propCell },
          {
            key: "l",
            header: tr("آخر قراءة", "Last reading"),
            align: "end",
            w: 150,
            render: (m) => (
              <div className="stack" style={{ alignItems: "flex-end" }}>
                <Reading m={m} v={m.last && m.last.value} />
                <small>
                  <LastDate m={m} tr={tr} en={en} />
                </small>
              </div>
            ),
          },
          shareCol,
          act,
        ]
      : [
          nCol,
          typeCol,
          { key: "p", filter: { opts: propOpts }, header: tr("العقار · الوحدات المخدومة", "Property · units served"), render: propCell },
          { key: "l", header: tr("آخر قراءة", "Last reading"), align: "end", nowrap: true, w: 130, render: (m) => <Reading m={m} v={m.last && m.last.value} /> },
          { key: "d", sort: true, header: tr("تاريخ آخر قراءة", "Last reading date"), nowrap: true, w: 160, render: (m) => <LastDate m={m} tr={tr} en={en} /> },
          { key: "c", header: tr("تاريخ الإنشاء", "Created"), nowrap: true, w: 130, render: (m) => <span className="num">{fmtDate(m.created, en)}</span> },
          shareCol,
          act,
        ];

  let body;
  if (listQ.isLoading) body = <ListSkel mode={mode} />;
  else if (listQ.isError) body = <ErrorCard tr={tr} title={tr("تعذّر تحميل العدادات", "We couldn't load your meters")} onRetry={() => listQ.refetch()} />;
  else if (!all.length)
    body = (
      <div className="wcard">
        <Empty
          icon="Water"
          title={tr("لا توجد عدادات بعد", "No meters yet")}
          msg={tr("ستظهر هنا العدادات التي تضيفها لعقاراتك، مع قراءاتها والوحدات التي تخدمها.", "Meters you add to your properties will appear here, with their readings and the units they serve.")}
          action={
            canEdit && (
              <Button onClick={() => setAdding(true)}>
                <Icon name="Water" size={18} />
                {tr("إضافة عداد", "Add meter")}
              </Button>
            )
          }
        />
      </div>
    );
  else if (!list.length)
    body = (
      <div className="wcard">
        <Empty
          icon="Search"
          title={f.n ? tr(`لا توجد عدادات تطابق «${f.n}»`, `No meters match “${f.n}”`) : tr("لا توجد عدادات تطابق عوامل التصفية", "No meters match these filters")}
          msg={tr("جرّب رقم عداد مختلفاً، أو امسح عوامل التصفية.", "Try a different meter number, or clear the filters.")}
          action={
            <Button variant="outline" onClick={() => setF({})}>
              {tr("مسح البحث وعوامل التصفية", "Clear search and filters")}
            </Button>
          }
        />
      </div>
    );
  else if (mode === "mobile")
    body = (
      <div className="pgrid">
        {inf.shown.map((m) => (
          <GCard
            key={m.id}
            onClick={() => open(m)}
            head={
              <>
                <span className="ptile sm">
                  <Icon name={m.type === "water" ? "Water" : "Flash"} size={18} />
                </span>
                <div className="stack" style={{ flex: 1, minWidth: 0, alignItems: "flex-start" }}>
                  <span className="mt-no num" dir="ltr" style={{ unicodeBidi: "isolate" }}>
                    {m.no}
                  </span>
                  <small>{m.prop}</small>
                </div>
                <TypeChip type={m.type} tr={tr} />
              </>
            }
            facts={[
              [tr("آخر قراءة", "Last reading"), <Reading m={m} v={m.last && m.last.value} />],
              [tr("تاريخ آخر قراءة", "Last reading date"), <LastDate m={m} tr={tr} en={en} />],
              [tr("الوحدات المخدومة", "Units served"), <span className="num">{m.unitsTxt || "—"}</span>],
              [tr("إجمالي الحصص", "Total share"), <ShareVal v={m.share} />],
            ]}
          />
        ))}
        <div ref={inf.sent} className="more" aria-live="polite">
          {inf.done ? (
            <>
              <Icon name="CheckmarkCircle" size={16} />
              {tr("تم تحميل الكل", "All loaded")}
            </>
          ) : (
            <>
              <Spinner size={18} />
              {tr("جارٍ تحميل المزيد من العدادات…", "Loading more meters…")}
            </>
          )}
        </div>
      </div>
    );
  else
    body = (
      <div className="wcard">
        <WTable
          cols={cols}
          rows={inf.shown}
          onRow={open}
          className="in-card wt-fix"
          filters={f}
          onFilter={onFilter}
          sort={sort}
          onSort={(key) => setSort((x) => (x && x.key === key ? { key, dir: x.dir === "asc" ? "desc" : "asc" } : { key, dir: "desc" }))}
          tr={tr}
          dir={dir}
        />
        <div ref={inf.sent} className="more in-t" aria-live="polite">
          {!inf.done && (
            <>
              <Spinner size={18} />
              {tr("جارٍ تحميل المزيد من العدادات…", "Loading more meters…")}
            </>
          )}
        </div>
        <div className="tfoot tf-c">
          <span className="tf-l" />
          <span className="tf-m">
            {tr(`عرض ${inf.shown.length} من ${inf.total}`, `Showing ${inf.shown.length} of ${inf.total}`)}
            {inf.done && (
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

  const ready = !listQ.isLoading && !listQ.isError && all.length > 0;
  const addLbl = tr("إضافة عداد", "Add meter");
  const bulkLbl = tr("إضافة قراءات متعددة", "Add bulk readings");
  return (
    <div className={`wh-root pay tn mt is-${mode}`} dir={dir} lang={lang}>
      <main className="page mlist">
        <Crumbs en={en} tr={tr} items={[[tr("العدادات", "Meters")]]} />
        <div className="phd">
          <div className="phd-l">
            <div className="phd-t">
              <h1 className="brand">{tr("العدادات", "Meters")}</h1>
              <span className="phd-s">{tr("عدادات الماء والكهرباء في عقاراتك", "Water and electricity meters across your properties")}</span>
            </div>
          </div>
          {ready && (
            <div className="phd-a">
              {mode === "mobile" ? (
                <AddMenu
                  label={tr("إضافة", "Add")}
                  items={[...(canEdit ? [["Water", addLbl, () => setAdding(true)]] : []), ["StatsChart", tr("إضافة قراءة", "Add reading"), () => setBulk(true)]]}
                />
              ) : (
                <>
                  {canEdit && (
                    <Button variant="outline" onClick={() => setAdding(true)}>
                      <Icon name="Water" size={18} />
                      {addLbl}
                    </Button>
                  )}
                  <Button onClick={() => setBulk(true)}>
                    <Icon name="AddCircle" size={18} />
                    {bulkLbl}
                  </Button>
                </>
              )}
            </div>
          )}
        </div>
        {listQ.isLoading && (
          <div className="stats" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <Skel key={i} h={128} r={14} />
            ))}
          </div>
        )}
        {ready && (
          <KpiCarousel className="stats" tr={tr}>
            <div className="accent-stat wh-stat">
              <StatCard accent arrow={false} label={tr("العدادات", "Meters")} value={String(s.total)} unit={tr("عداداً", "meters")} iconNode={<Icon name="StatsChart" size={20} />} delta={tr(`في ${s.props} عقارات`, `Across ${s.props} ${s.props === 1 ? "property" : "properties"}`)} />
              <ChevronPattern en={en} />
            </div>
            <div className="wh-stat">
              <StatCard
                arrow={false}
                label={tr("عدادات الماء", "Water meters")}
                value={String(s.water)}
                unit={tr("عداداً", "meters")}
                iconNode={<Icon name="Water" size={20} />}
                delta={tr(`${s.m3} بالمتر المكعب · ${s.gal} بالجالون`, `${s.m3} in m³ · ${s.gal} in gal`)}
                deltaDir="up"
              />
            </div>
            <div className="wh-stat">
              <StatCard arrow={false} label={tr("عدادات الكهرباء", "Electricity meters")} value={String(s.electricity)} unit={tr("عداداً", "meters")} iconNode={<Icon name="Flash" size={20} />} delta={tr("تُقرأ بالكيلوواط ساعة", "Read in kWh")} deltaDir="up" />
            </div>
            <div className="wh-stat">
              <StatCard
                arrow={false}
                label={tr("حصص لا تساوي 100 %", "Shares not 100 %")}
                value={String(s.off)}
                unit={tr("عداداً", "meters")}
                iconNode={<Icon name="Flag" size={20} />}
                delta={s.off ? tr("راجع حصص الوحدات", "Check the unit shares") : tr("كل الحصص مكتملة", "All shares add up")}
                deltaDir={s.off ? "down" : "up"}
              />
            </div>
          </KpiCarousel>
        )}
        <section className="sec">
          {filtered && !listQ.isLoading && list.length > 0 && mode === "mobile" && (
            <Button variant="outline" size="sm" onClick={() => setF({})}>
              {tr("مسح عوامل التصفية", "Clear filters")}
            </Button>
          )}
          {body}
        </section>
      </main>
      {adding && <EditMeterModal m={null} tr={tr} en={en} dir={dir} mode={mode} onClose={() => setAdding(false)} onSaved={(d) => d?.id && navigate(`/meters/${d.id}`)} />}
      {bulk && !listQ.isLoading && <BulkReadings meters={all} tr={tr} en={en} dir={dir} mode={mode} onClose={closeBulk} />}
    </div>
  );
}

export default function MetersPage() {
  const outer = useLang();
  if (outer) return <MetersView />;
  return (
    <LangProvider>
      <MetersView />
    </LangProvider>
  );
}
