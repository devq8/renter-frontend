// Meters list, ported from the Claude Design file ../mullak_frontend_web/src/design/mullak/MetersBody.dc.html
// (page=meters in Main.dc.html; boards Meters, MetersBulk and their Arabic
// variants). Rows: /api/meters/all/ (meters on the caller's properties).
// Desktop and tablet: a table with filters in the headers; phones: cards. A row
// opens the meter (/meters/:id). Add meter and Add bulk readings open windows
// (modals.jsx, bulk.jsx); /meters/bulk_readings opens the bulk window straight
// away. See model.js.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import "./meters.css";
import { LangProvider, useLang } from "../auth/flow/lang";
import { getMeterRows } from "../../utils/api/meters";
import { fmtDate } from "../invoices/model";
import { buildMeter, buildSummary, filterMeters, fN, inPeriod, sortMeters } from "./model";
import { EditMeterModal } from "./modals";
import BulkReadings from "./bulk";
import { Btn, Crumbs, Empty, IC, Kpi, KpiRow, Opt, Pop, ShareVal, Skel, Spin, Svg, TypeChip, typeIc, useMode, useReveal } from "./ui";

export { ShareVal, TypeChip };

// "1,520 m³", or a dash when there's no reading.
export function Reading({ m, v }) {
  if (v == null) return <span className="mt-mute">—</span>;
  return (
    <span className="mt-rd num">
      <b dir="ltr">{fN(v)}</b> <small>{m.unitTxt}</small>
    </span>
  );
}

// Phones: one + button with the two actions (design .mt-addm).
function AddMenu({ items, label }) {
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
    <div className="mt-addm" ref={ref}>
      <button type="button" className="mt-addb" aria-label={label} title={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Svg d={IC.plus} size={22} />
      </button>
      {open && (
        <div className="mt-addmenu" role="menu">
          {items.map(([ic, txt, fn]) => (
            <button
              key={txt}
              type="button"
              role="menuitem"
              className="mt-mi"
              onClick={() => {
                setOpen(false);
                fn();
              }}
            >
              <span className="mt-tile">
                <Svg d={ic} size={16} />
              </span>
              {txt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ListSkel({ mode }) {
  if (mode === "mobile")
    return (
      <div className="mt-cards" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className="mt-card">
            <div className="mt-gch">
              <Skel w={36} h={36} r={10} />
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
                <Skel w="50%" h={14} />
                <Skel w="70%" h={11} />
              </div>
            </div>
            <div className="mt-gcb">
              {[0, 1, 2, 3].map((k) => (
                <div key={k}>
                  <Skel w={60} h={9} />
                  <Skel w={100} h={13} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  const cols = mode === "tablet" ? [130, 110, 200, 120, 90] : [110, 100, 200, 110, 120, 100, 90];
  return (
    <div className="mt-skrows" aria-busy="true">
      {Array.from({ length: 8 }).map((_, r) => (
        <div key={r} className="mt-skrow">
          {cols.map((w, i) => (
            <Skel key={i} w={w * (r ? 0.55 + ((r + i) % 3) * 0.15 : 0.45)} h={r ? 12 : 10} />
          ))}
        </div>
      ))}
    </div>
  );
}

// A header button that opens a filter popover (design .thf).
function HeadBtn({ k, label, aria, icon, on, open, onOpen, arrow }) {
  return (
    <button type="button" className={`mt-thf${on || open ? " on" : ""}`} data-hf={k} aria-expanded={arrow ? undefined : !!open} aria-haspopup={arrow ? undefined : "dialog"} aria-label={aria} title={aria} onClick={(e) => onOpen(k, e.currentTarget)}>
      {label}
      {arrow ? (
        <span className={`mt-th-ar${arrow === "up" ? " up" : ""}`} aria-hidden="true">
          <Svg d={IC.down} size={14} sw={2.2} />
        </span>
      ) : (
        <Svg d={icon} size={14} sw={2.2} />
      )}
    </button>
  );
}

function MetersView() {
  const { en, dir, lang, tr } = useLang();
  const mode = useMode();
  const navigate = useNavigate();
  const loc = useLocation();
  const today = useMemo(() => new Date(), []);
  const [f, setF] = useState({});
  const [sort, setSort] = useState(null);
  const [hf, setHf] = useState(null); // { k, el }
  const [adding, setAdding] = useState(false);
  const [bulk, setBulk] = useState(loc.pathname.endsWith("/bulk_readings"));
  const listQ = useQuery(["meters", "rows"], getMeterRows);
  const all = useMemo(() => (listQ.data?.results || []).map((m) => buildMeter(m, en)), [listQ.data, en]);
  const canEdit = !!listQ.data?.can_edit;
  const list = useMemo(() => filterMeters(all, f, today), [all, f, today]);
  const view = useMemo(() => sortMeters(list, sort), [list, sort]);
  const inf = useReveal(view, 12);
  const s = useMemo(() => buildSummary(all), [all]);
  const open = (m) => navigate(`/meters/${m.id}`);
  const closeBulk = () => {
    setBulk(false);
    if (loc.pathname.endsWith("/bulk_readings")) navigate("/meters", { replace: true });
  };
  const pick = (patch) => {
    setF((o) => ({ ...o, ...patch }));
    setHf(null);
  };
  const reset = () => {
    setF({});
    setSort(null);
    setHf(null);
  };
  const onOpen = (k, el) => {
    if (k === "d") {
      setSort((x) => ({ key: "d", dir: x && x.key === "d" && x.dir === "desc" ? "asc" : "desc" }));
      setHf(null);
      return;
    }
    setHf((h) => (h && h.k === k ? null : { k, el }));
  };

  const T = {
    cMeter: tr("العداد", "Meter"),
    cType: tr("النوع", "Type"),
    cProp: tr("العقار · الوحدات", "Property · units served"),
    cPropT: tr("العقار · الوحدات", "Property · units"),
    cUnits: tr("الوحدات المخدومة", "Units served"),
    cLast: tr("آخر قراءة", "Last reading"),
    cLastD: tr("تاريخ آخر قراءة", "Last reading date"),
    cCreated: tr("تاريخ الإضافة", "Created"),
    cShare: tr("مجموع النسب", "Total share"),
    noReadings: tr("لا توجد قراءات بعد", "No readings yet"),
    sort: tr("الترتيب", "Sort"),
    period: tr("الفترة", "Period"),
    filter: tr("التصفية", "Filter"),
    all: tr("الكل", "All"),
    allLoaded: tr("تم تحميل الكل", "All loaded"),
  };
  const TH = {
    n: tr("رقم العداد", "Meter number"),
    t: tr("التصفية حسب النوع", "Filter by type"),
    p: tr("التصفية حسب العقار", "Filter by property"),
    d: tr("ترتيب حسب تاريخ آخر قراءة", "Sort by last reading date"),
    s: tr("ترتيب وتصفية حسب مجموع النسب", "Sort and filter by total share"),
    c: tr("الفترة والترتيب", "Period and sort"),
    qU: tr("ابحث برقم الوحدة", "Search unit no."),
  };
  const active = {
    n: !!f.n,
    t: !!f.t,
    p: !!f.p || !!f.qU,
    d: sort?.key === "d",
    s: !!f.share || sort?.key === "s",
    c: !!f.cr || sort?.key === "c",
  };
  const clearKeys = { n: { n: "" }, t: { t: "" }, p: { p: "", qU: "" }, s: { share: "" }, c: { cr: "" } };
  const clearHf = () => {
    const k = hf && hf.k;
    if (!k) return;
    if ((k === "s" && sort?.key === "s") || (k === "c" && sort?.key === "c")) setSort(null);
    pick(clearKeys[k]);
  };
  const cnt = (fn) => all.filter(fn).length;
  const propOpts = [...new Map(all.map((m) => [String(m.propId), m.prop])).entries()];
  const setSortTo = (key, d) => {
    setSort(d ? { key, dir: d } : null);
    setHf(null);
  };
  const sortOn = (key, d) => (d ? sort?.key === key && sort.dir === d : !sort || sort.key !== key);
  const head = (k, label, icon, extra) => <HeadBtn k={k} label={label} aria={TH[k]} icon={icon} on={active[k]} open={hf && hf.k === k} onOpen={onOpen} {...extra} />;

  const popBody = () => {
    if (!hf) return null;
    const k = hf.k;
    const search = (key, ph, ltr) => (
      <div className="mt-psearch">
        <Svg d={IC.search} size={16} />
        <input className="mt-pin" type="search" dir={ltr ? "ltr" : undefined} value={f[key] || ""} placeholder={ph} aria-label={ph} autoFocus onChange={(e) => setF((o) => ({ ...o, [key]: e.target.value }))} onKeyDown={(e) => e.key === "Enter" && setHf(null)} />
      </div>
    );
    let body;
    if (k === "n") body = search("n", TH.n, true);
    else if (k === "t")
      body = [
        ["", T.all, all.length],
        ["water", tr("مياه", "Water"), s.water],
        ["electricity", tr("كهرباء", "Electricity"), s.electricity],
      ].map(([v, label, n]) => <Opt key={v || "all"} on={(f.t || "") === v} label={label} n={n} onPick={() => pick({ t: v })} />);
    else if (k === "p")
      body = (
        <>
          {search("qU", TH.qU)}
          <span className="mt-psep" />
          <Opt on={!f.p} label={T.all} n={all.length} onPick={() => pick({ p: "" })} />
          {propOpts.map(([id, name]) => (
            <Opt key={id} on={String(f.p) === id} label={name} n={cnt((m) => String(m.propId) === id)} onPick={() => pick({ p: id })} />
          ))}
        </>
      );
    else if (k === "c")
      body = (
        <>
          <span className="mt-plbl">{T.period}</span>
          {[
            ["", tr("أي وقت", "Any time")],
            ["d30", tr("آخر 30 يوماً", "Last 30 days")],
            ["year", tr("هذه السنة", "This year")],
            ["last", tr("السنة الماضية", "Last year")],
          ].map(([v, label]) => (
            <Opt key={v || "all"} on={(f.cr || "") === v} label={label} n={cnt((m) => inPeriod(m.created, v || "all", today))} onPick={() => pick({ cr: v })} />
          ))}
          <span className="mt-psep" />
          <span className="mt-plbl">{T.sort}</span>
          <Opt on={sortOn("c", "desc")} label={tr("الأحدث أولاً", "Newest first")} onPick={() => setSortTo("c", "desc")} />
          <Opt on={sortOn("c", "asc")} label={tr("الأقدم أولاً", "Oldest first")} onPick={() => setSortTo("c", "asc")} />
        </>
      );
    else if (k === "s")
      body = (
        <>
          <span className="mt-plbl">{T.sort}</span>
          <Opt on={sortOn("s")} label={tr("الترتيب الافتراضي", "Default order")} onPick={() => setSortTo("s", null)} />
          <Opt on={sortOn("s", "asc")} label={tr("الأقل أولاً", "Lowest first")} onPick={() => setSortTo("s", "asc")} />
          <Opt on={sortOn("s", "desc")} label={tr("الأعلى أولاً", "Highest first")} onPick={() => setSortTo("s", "desc")} />
          <span className="mt-psep" />
          <span className="mt-plbl">{T.filter}</span>
          <Opt on={!f.share} label={T.all} n={all.length} onPick={() => pick({ share: "" })} />
          <Opt on={f.share === "ok"} label={tr("مجموعها 100 %", "Adds up to 100 %")} n={all.length - s.off} onPick={() => pick({ share: "ok" })} />
          <Opt on={f.share === "off"} label={tr("لا تساوي 100 %", "Not 100 %")} n={s.off} onPick={() => pick({ share: "off" })} />
        </>
      );
    const w = { n: 260, t: 200, p: 260, s: 240, c: 220 }[k];
    return (
      <Pop anchor={hf.el} end={k === "s" || k === "c"} dir={dir} width={w} label={TH[k]} onClose={() => setHf(null)}>
        {body}
        {active[k] && (
          <>
            <span className="mt-psep" />
            <button type="button" className="mt-lnk mt-pclear" onClick={clearHf}>
              {tr("مسح", "Clear")}
            </button>
          </>
        )}
      </Pop>
    );
  };

  const lastD = (m) => (m.last ? fmtDate(m.last.date, en) : null);
  const tablet = mode === "tablet";
  const dArrow = sort?.key === "d" && sort.dir === "asc" ? "up" : "down";

  let body;
  if (listQ.isLoading) body = <ListSkel mode={mode} />;
  else if (listQ.isError)
    body = (
      <Empty
        big
        icon={IC.warn}
        title={tr("تعذّر تحميل العدادات", "We couldn't load your meters")}
        msg={tr("تحقق من اتصالك ثم حاول مرة أخرى.", "Check your connection, then try again.")}
        action={
          <Btn kind="outline" icon={IC.refresh} onClick={() => listQ.refetch()}>
            {tr("إعادة المحاولة", "Try again")}
          </Btn>
        }
      />
    );
  else if (!all.length)
    body = (
      <Empty
        big
        icon={IC.gauge}
        title={tr("لا توجد عدادات بعد", "No meters yet")}
        msg={tr("أضف عداد مياه أو كهرباء لتسجيل القراءات وإصدار الفواتير.", "Add a water or electricity meter to record readings and bill your tenants.")}
        action={
          canEdit && (
            <Btn icon={IC.plus} onClick={() => setAdding(true)}>
              {tr("إضافة عداد", "Add meter")}
            </Btn>
          )
        }
      />
    );
  else if (!list.length)
    body = (
      <Empty
        icon={IC.search}
        title={tr("لا توجد عدادات مطابقة", "No meters match")}
        msg={tr("جرّب كلمة بحث أو فلتراً مختلفاً.", "Try a different search or filter.")}
        action={
          <button type="button" className="mt-lnk" onClick={reset}>
            {tr("مسح البحث والفلاتر", "Clear search and filters")}
          </button>
        }
      />
    );
  else if (mode === "mobile")
    body = (
      <div className="mt-cards">
        {inf.shown.map((m) => (
          <Link key={m.id} to={`/meters/${m.id}`} className="mt-card" aria-label={`${tr("فتح العداد", "Open meter")} ${m.no}`}>
            <div className="mt-gch">
              <span className="mt-tile lg">
                <Svg d={typeIc(m.type)} size={18} />
              </span>
              <span className="mt-st">
                <span className="mt-no num">
                  <bdi dir="ltr">{m.no}</bdi>
                </span>
                <small>{m.prop}</small>
              </span>
              <TypeChip type={m.type} tr={tr} />
            </div>
            <div className="mt-gcb">
              <div>
                <span className="ov">{T.cLast}</span>
                <b className="num">{m.last ? <Reading m={m} v={m.last.value} /> : <span className="mt-faint">—</span>}</b>
              </div>
              <div>
                <span className="ov">{T.cLastD}</span>
                <b className="num">{lastD(m) || <span className="mt-mute">{T.noReadings}</span>}</b>
              </div>
              <div>
                <span className="ov">{T.cUnits}</span>
                <b className="num">{m.unitsTxt || "—"}</b>
              </div>
              <div>
                <span className="ov">{T.cShare}</span>
                <b className="num">
                  <ShareVal v={m.share} />
                </b>
              </div>
            </div>
          </Link>
        ))}
        {inf.done ? (
          <div className="mt-more">
            <Svg d={IC.tick} size={15} sw={2.2} className="ok" />
            {T.allLoaded}
          </div>
        ) : (
          <div ref={inf.sent} role="status" className="mt-inf">
            <Spin />
            {tr("جارٍ تحميل المزيد…", "Loading more…")}
          </div>
        )}
      </div>
    );
  else
    body = (
      <>
        <div className="mt-tblw">
          <table className={`mt-t${tablet ? " tb" : ""}`}>
            <thead>
              <tr>
                <th className="w-n">{head("n", T.cMeter, IC.search)}</th>
                <th className="w-t">{head("t", T.cType, IC.filter)}</th>
                <th>{head("p", tablet ? T.cPropT : T.cProp, IC.filter)}</th>
                <th className="w-l">{T.cLast}</th>
                {!tablet && <th className="kdc">{head("d", T.cLastD, null, { arrow: dArrow })}</th>}
                {/* TODO(mullak): needs backend field last_invoice_amount on /api/meters/all/ rows for the design's "Last invoice amount" column. */}
                {!tablet && <th>{head("c", T.cCreated, IC.filter)}</th>}
                <th className="w-s kdc">{head("s", T.cShare, IC.filter)}</th>
              </tr>
            </thead>
            <tbody>
              {inf.shown.map((m) => (
                <tr key={m.id} className="crow" onClick={() => open(m)}>
                  <td className="c1">
                    <Link to={`/meters/${m.id}`} className="mt-cno num" onClick={(e) => e.stopPropagation()}>
                      <bdi dir="ltr">{m.no}</bdi>
                    </Link>
                  </td>
                  <td>
                    <TypeChip type={m.type} tr={tr} />
                  </td>
                  <td>
                    <div className="mt-stk" title={`${m.prop} · ${m.unitsTxt}`}>
                      <span className="mt-strong mt-ell">{m.prop}</span>
                      <small className="num mt-ell">{m.unitsTxt || "—"}</small>
                    </div>
                  </td>
                  <td className="num mt-cl">
                    {m.last ? (
                      <span className="mt-lv">
                        <b dir="ltr">{fN(m.last.value)}</b>
                        <small>{m.unitTxt}</small>
                      </span>
                    ) : (
                      <span className="mt-faint">—</span>
                    )}
                    {tablet && <span className="mt-ld">{lastD(m) || T.noReadings}</span>}
                  </td>
                  {!tablet && <td className="num kdc">{lastD(m) ? <span className="mt-strong-c">{lastD(m)}</span> : <span className="mt-mute sm">{T.noReadings}</span>}</td>}
                  {!tablet && <td className="num mt-mute">{fmtDate(m.created, en) || "—"}</td>}
                  <td className="num kdc cl">
                    <ShareVal v={m.share} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!inf.done && (
            <div ref={inf.sent} role="status" className="mt-inf">
              <Spin />
              {tr("جارٍ تحميل المزيد…", "Loading more…")}
            </div>
          )}
        </div>
        <div className="mt-tfoot num">
          <span>{tr(`عرض ${inf.shown.length} من ${inf.total} عداد`, `Showing ${inf.shown.length} of ${inf.total} meters`)}</span>
          {inf.done && (
            <span className="mt-done">
              <Svg d={IC.tick} size={15} sw={2.2} />
              {T.allLoaded}
            </span>
          )}
        </div>
      </>
    );

  const ready = !listQ.isLoading && !listQ.isError && all.length > 0;
  const addLbl = tr("إضافة عداد", "Add meter");
  const bulkLbl = tr("إضافة قراءات متعددة", "Add bulk readings");
  const props = s.props;
  return (
    <div className={`mt is-${mode}`} dir={dir} lang={lang}>
      <main className="mt-page">
        <Crumbs tr={tr} en={en} items={[[tr("العدادات", "Meters")]]} />
        <div className="mt-phd">
          <div className="mt-phl">
            <h1 className="mt-h1">{tr("العدادات", "Meters")}</h1>
            <span className="mt-sub">{tr("عدادات المياه والكهرباء في عقاراتك", "Water and electricity meters across your properties")}</span>
          </div>
          {ready && (
            <div className="mt-pha">
              {mode === "mobile" ? (
                <AddMenu
                  label={tr("إضافة", "Add")}
                  items={[...(canEdit ? [[IC.drop, addLbl, () => setAdding(true)]] : []), [IC.gauge, tr("إضافة قراءة", "Add reading"), () => setBulk(true)]]}
                />
              ) : (
                <>
                  {canEdit && (
                    <Btn kind="outline" icon={IC.drop} onClick={() => setAdding(true)}>
                      {addLbl}
                    </Btn>
                  )}
                  <Btn icon={IC.plus} onClick={() => setBulk(true)}>
                    {bulkLbl}
                  </Btn>
                </>
              )}
            </div>
          )}
        </div>
        {listQ.isLoading && (
          <section className="mt-kpis" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <Skel key={i} h={132} r={20} />
            ))}
          </section>
        )}
        {ready && (
          <KpiRow label={tr("ملخص العدادات", "Meters at a glance")} tr={tr}>
            <Kpi navy label={tr("إجمالي العدادات", "Meters total")} icon={IC.gauge} value={String(s.total)} unit={tr("عداد", "meters")} delta={tr(`في ${props} عقارات`, `Across ${props} ${props === 1 ? "property" : "properties"}`)} />
            <Kpi label={tr("عدادات المياه", "Water meters")} icon={IC.drop} value={String(s.water)} unit={tr("عداد", "meters")} delta={tr(`${s.m3} بالمتر المكعب · ${s.gal} بالغالون`, `${s.m3} in m³ · ${s.gal} in gal`)} />
            <Kpi label={tr("عدادات الكهرباء", "Electricity meters")} icon={IC.bolt} value={String(s.electricity)} unit={tr("عداد", "meters")} delta={tr("تُقرأ بالكيلوواط ساعة", "Read in kWh")} />
            <Kpi
              label={tr("النسب لا تساوي 100 %", "Shares not 100 %")}
              icon={IC.pie}
              value={String(s.off)}
              unit={tr("عداد", "meters")}
              delta={s.off ? tr("راجع نسب الوحدات", "Check the unit shares") : tr("جميع النسب مكتملة", "All shares add up")}
              tone={s.off ? "warn" : "ok"}
            />
          </KpiRow>
        )}
        <section className={`mt-list${mode === "mobile" && ready && list.length ? " bare" : ""}`} aria-label={tr("العدادات", "Meters")}>
          {body}
        </section>
      </main>
      {popBody()}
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
