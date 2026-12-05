const fN = (n) => Number(n).toLocaleString("en-US", { maximumFractionDigits: 3 });
const uL = (m, lang) => UNIT_LBL[m.unit][lang === "ar" ? 1 : 0];
const last = (m) => m.readings[0] || null;
const shareSum = (m) => Math.round(m.units.reduce((s, u) => s + Number(u.share || 0), 0) * 100) / 100;
const dirOf = (rtl) => (rtl ? "rtl" : "ltr");
function TypeLbl({ type, size = 16 }) {
  const { tx } = useEnv();
  return <span className="mt-ty"><Icon name={type === "water" ? "Water" : "Flash"} size={size} />{type === "water" ? tx("Water", "ماء") : tx("Electricity", "كهرباء")}</span>;
}
function ShareVal({ m, v }) {
  const { rtl } = useEnv();
  const s = v != null ? v : shareSum(m);
  const t = <span className="num" dir="ltr">{fN(s)} %</span>;
  return s === 100 ? <span className="num strong">{t}</span> : <DS.Badge tone="warning" dot dir={dirOf(rtl)}>{t}</DS.Badge>;
}
function Reading({ m, v }) {
  const { lang } = useEnv();
  if (v == null) return <span className="muted">—</span>;
  return <span className="num strong" style={{ whiteSpace: "nowrap" }}><span dir="ltr">{fN(v)}</span> {uL(m, lang)}</span>;
}
function LastDate({ m }) {
  const { lang, tx } = useEnv();
  const r = last(m);
  return r ? <span className="num" style={{ whiteSpace: "nowrap" }}>{fDate(r.date, lang)}</span> : <span className="muted">{tx("No readings yet", "لا توجد قراءات")}</span>;
}
const unitsTxt = (m, lang = "en") => m.units.map((u) => unitLbl(u, lang)).join(" · ");
function MeterActions({ m, onView, onEdit, onDelete }) {
  const { tx, rtl } = useEnv();
  const s = (f) => (e) => { e.stopPropagation(); f(m); };
  return <div className="acts">
    <DS.IconButton name={rtl ? "ChevronBack" : "ChevronForward"} size="sm" label={tx("Meter details", "تفاصيل العداد")} onClick={s(onView)} />
  </div>;
}
function MeterListSkel() {
  const { mode } = useEnv();
  if (mode === "mobile") return <div className="pgrid" aria-busy="true">{[0, 1, 2].map((i) => <div key={i} className="gcard"><div className="gc-h"><div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}><Skel w="50%" h={14} /><Skel w="70%" h={11} /></div><Skel w={56} h={22} /></div><div className="gc-b">{[0, 1, 2, 3].map((k) => <div key={k} className="fact" style={{ gap: 8 }}><Skel w={60} h={9} /><Skel w={100} h={13} /></div>)}</div></div>)}</div>;
  const cols = mode === "tablet" ? [160, 120, 90, 110, 60, 90] : [110, 200, 100, 110, 100, 70, 100];
  return <div className="wcard" aria-busy="true">
    <div className="sk-row" style={{ borderTop: 0 }}>{cols.map((w, i) => <Skel key={i} w={w * 0.45} h={10} />)}</div>
    {Array.from({ length: 8 }).map((_, r) => <div key={r} className="sk-row">{cols.map((w, i) => <Skel key={i} w={w * (0.55 + ((r + i) % 3) * 0.15)} h={12} />)}</div>)}
    <div className="tfoot"><Skel w={120} h={10} /></div>
  </div>;
}
function TypeChip({ type }) {
  const { tx } = useEnv();
  return <span className="chip mchip"><Icon name={type === "water" ? "Water" : "Flash"} size={12} />{type === "water" ? tx("Water", "ماء") : tx("Electricity", "كهرباء")}</span>;
}
function FilterPop({ fields, onReset }) {
  const { tx, rtl } = useEnv();
  const ref = React.useRef();
  React.useEffect(() => { const f = (e) => { if (ref.current && ref.current.open && !ref.current.contains(e.target)) ref.current.open = false; }; document.addEventListener("mousedown", f); return () => document.removeEventListener("mousedown", f); }, []);
  const n = fields.filter((f) => f.value).length;
  const t = tx("Filters", "التصفية");
  return <details className="fltr" ref={ref}><summary aria-label={t} title={t}><span className="fbtn"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 5h18l-7 8.5V19l-4 2v-7.5L3 5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg></span>{n > 0 && <span className="fcount">{n}</span>}</summary>
    <div className="fpop"><div className="fpop-h"><b>{t}</b><DS.Button variant="ghost" size="sm" onClick={onReset} dir={dirOf(rtl)}>{tx("Reset", "إعادة تعيين")}</DS.Button></div>
      {fields.map((f) => <label key={f.label} className="ff"><span>{f.label}</span><DS.Select dir={dirOf(rtl)} value={f.value} onChange={(e) => f.onChange(e.target.value)} options={f.options} /></label>)}
    </div></details>;
}
function FilterSel({ value, onChange, options, label }) {
  const { rtl } = useEnv();
  return <div className="fsel"><DS.Select dir={dirOf(rtl)} aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} options={options} /></div>;
}
function AddMenu({ items, label }) {
  const ref = React.useRef();
  React.useEffect(() => { const f = (e) => { if (ref.current && ref.current.open && !ref.current.contains(e.target)) ref.current.open = false; }; document.addEventListener("mousedown", f); return () => document.removeEventListener("mousedown", f); }, []);
  return <details className="dd dd-add" ref={ref}><summary aria-label={label} title={label}><span className="addbtn"><Icon name="AddCircle" size={22} /></span></summary>
    <div className="acct-menu"><div className="am-g">{items.map(([ic, txt, fn]) => <button key={txt} type="button" className="acct-item" onClick={() => { ref.current.open = false; fn(); }}><span className="dd-tile"><Icon name={ic} size={16} /></span>{txt}</button>)}</div></div>
  </details>;
}
function MetKpi({ children }) {
  const { tx, mode } = useEnv();
  const ref = React.useRef(); const [i0, setI0] = React.useState(0);
  const items = React.Children.toArray(children).filter(Boolean), n = items.length;
  const on = mode === "mobile" || mode === "tablet", per = mode === "tablet" ? 2 : 1, stops = Math.max(1, n - per + 1);
  if (!on) return <div className="stats">{items}</div>;
  return <>
    <div className="stats kc" ref={ref} onScroll={(e) => { const el = e.currentTarget, f = el.firstElementChild, w = (f ? f.offsetWidth : el.clientWidth) + 12 || 1; setI0(Math.min(stops - 1, Math.round(Math.abs(el.scrollLeft) / w))); }}>{items}</div>
    <div className="kc-dots">{Array.from({ length: stops }, (_, i) => i).map((i) => <button key={i} type="button" className={"kc-dot" + (i === i0 ? " on" : "")} aria-label={tx(`Show card ${i + 1}`, `عرض البطاقة ${i + 1}`)} aria-current={i === i0 ? "true" : undefined} onClick={() => { const el = ref.current, c = el && el.children[i]; c && c.scrollIntoView({ behavior: "smooth", block: "nearest", inline: mode === "mobile" ? "center" : "start" }); }} />)}</div>
    <style>{`.stats.kc{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch}.stats.kc::-webkit-scrollbar{display:none}.stats.kc>*{flex:0 0 100%;scroll-snap-align:start;scroll-snap-stop:always;min-width:0;box-sizing:border-box}.is-tablet .stats.kc{margin-inline:-24px;padding-inline:44px;scroll-padding-inline:44px}.is-tablet .stats.kc>*{flex:0 0 calc((100% - 12px) / 2)}.is-mobile .stats.kc{gap:10px;margin-inline:-16px;padding-inline:10%}.is-mobile .stats.kc>*{flex:0 0 100%;scroll-snap-align:center}.kc-dots{display:flex;justify-content:center;gap:6px;margin-top:-4px}.kc-dot{width:8px;height:8px;padding:0;border:0;border-radius:999px;background:var(--border-strong,#c8c4bc);cursor:pointer;transition:width .2s,background .2s}.kc-dot.on{width:20px;background:var(--accent,#bd9a5f)}.kc-dot:focus-visible{outline:2px solid var(--accent,#bd9a5f);outline-offset:2px}`}</style>
  </>;
}
function MetersList({ meters, state, init, onOpen, onEdit, onDelete, onRetry, onBulk, onAdd }) {
  const { tx, mode, lang, rtl, scRef } = useEnv();
  const [q, setQ] = React.useState(init.q || "");
  const [pf, setPf] = React.useState(init.prop || "");
  const [tf, setTf] = React.useState(init.type || "");
  const [uf, setUf] = React.useState(init.unit || "");
  const [cf, setCf] = React.useState({});
  const onColF = (k, v) => k === "t" ? setType(v) : k === "p" ? setProp(v) : setCf((o) => ({ ...o, [k]: v }));
  const UOPT = { m3: tx("Cubic meters (m³)", "متر مكعب (م³)"), gal: tx("Imperial gallons (gal)", "جالون إمبراطوري (gal)"), kWh: tx("Kilowatt-hours (kWh)", "كيلوواط ساعة (ك.و.س)") };
  const unitOpts = (tf === "water" ? ["m3", "gal"] : tf === "electricity" ? ["kWh"] : ["m3", "gal", "kWh"]);
  const setProp = setPf;
  const setType = (v) => { setTf(v); if (uf && !(v === "water" ? ["m3", "gal"] : v === "electricity" ? ["kWh"] : ["m3", "gal", "kWh"]).includes(uf)) setUf(""); };
  const list = React.useMemo(() => {
    const s = q.trim().toLowerCase().replace(/[\s-]/g, "");
    const ns = (cf.n || "").trim().toLowerCase().replace(/[\s-]/g, "");
    const pi = (m) => MPROPS.findIndex((p) => p.id === m.prop.id);
    const u0 = (m) => m.units.length ? Math.min(...m.units.map((u) => Number(u.no))) : Infinity;
    return meters.filter((m) => (!pf || m.prop.id === pf) && (!tf || m.type === tf) && (!uf || m.unit === uf) && (!s || m.no.toLowerCase().replace(/-/g, "").includes(s)) && (!ns || m.no.toLowerCase().replace(/-/g, "").includes(ns))).sort((a, b) => pi(a) - pi(b) || u0(a) - u0(b) || a.no.localeCompare(b.no));
  }, [q, pf, tf, uf, cf, meters]);
  const [sort, setSort] = React.useState(null);
  const onSort = (key) => setSort((s) => s && s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "desc" });
  const SK = { l: (m) => (last(m) ? last(m).value : -1), d: (m) => (last(m) ? last(m).date.getTime() : 0), s: (m) => shareSum(m) };
  const view = React.useMemo(() => { if (!sort || !SK[sort.key]) return list; const k = sort.dir === "asc" ? 1 : -1, f = SK[sort.key]; return list.slice().sort((a, b) => (f(a) - f(b)) * k); }, [list, sort]);
  const inf = useInfinite(view, { startAll: !!init.scrollEnd, forceLoading: !!init.loadingMore });
  React.useEffect(() => { if ((init.scrollEnd || init.loadingMore) && state === "normal") setTimeout(() => { const el = scRef.current; el && (el.scrollTop = el.scrollHeight); }, 60); }, []);
  const nav = (k) => { if (k === "home") location.href = "warba/MainAR.dc.html" + (lang === "en" ? "?lang=en" : ""); };
  const what = ["meters", "العدادات"];
  const filtered = q.trim() || pf || tf || uf || (cf.n || "").trim();
  const clear = () => { setQ(""); setPf(""); setTf(""); setUf(""); setCf({}); };
  const act = { key: "a", header: <span className="sr">{tx("Actions", "الإجراءات")}</span>, align: "end", nowrap: true, w: 56, render: (m) => <MeterActions m={m} onView={onOpen} onEdit={onEdit} onDelete={onDelete} /> };
  const no = (m) => <span className="mt-no num" dir="ltr">{m.no}</span>;
  const meterCell = (m) => <div className="mcell">{no(m)}</div>;
  const typeCol = { key: "t", filter: { opts: [["water", tx("Water", "ماء")], ["electricity", tx("Electricity", "كهرباء")]] }, header: tx("Type", "النوع"), nowrap: true, w: 120, render: (m) => <TypeChip type={m.type} /> };
  const propF = { opts: MPROPS.filter((p) => meters.some((m) => m.prop.id === p.id)).map((p) => [p.id, (p[lang] || (meters.find((m) => m.prop.id === p.id) || { prop: p }).prop[lang])]) };
  const propCell = (m) => <div className="stack" style={{ minWidth: 0 }} title={m.prop[lang] + " · " + unitsTxt(m, lang)}><span className="strong ell">{m.prop[lang]}</span><small className="num ell">{unitsTxt(m, lang) || "—"}</small></div>;
  const cols = mode === "tablet" ? [
    { key: "n", search: { ph: tx("Meter number", "رقم العداد"), text: true }, header: tx("Meter", "العداد"), nowrap: true, w: 130, render: meterCell },
    typeCol,
    { key: "p", filter: propF, header: tx("Property · units", "العقار · الوحدات"), render: propCell },
    { key: "l", header: tx("Last reading", "آخر قراءة"), align: "end", w: 150, render: (m) => <div className="stack" style={{ alignItems: "flex-end" }}><Reading m={m} v={last(m) && last(m).value} /><small><LastDate m={m} /></small></div> },
    { key: "s", sort: SK.s, header: tx("Total share", "إجمالي الحصص"), align: "end", nowrap: true, w: 140, render: (m) => <ShareVal m={m} /> }, act,
  ] : [
    { key: "n", search: { ph: tx("Meter number", "رقم العداد"), text: true }, header: tx("Meter", "العداد"), nowrap: true, w: 130, render: meterCell },
    typeCol,
    { key: "p", filter: propF, header: tx("Property · units served", "العقار · الوحدات المخدومة"), render: propCell },
    { key: "l", header: tx("Last reading", "آخر قراءة"), align: "end", nowrap: true, w: 130, render: (m) => <Reading m={m} v={last(m) && last(m).value} /> },
    { key: "d", sort: SK.d, header: tx("Last reading date", "تاريخ آخر قراءة"), nowrap: true, w: 160, render: (m) => <LastDate m={m} /> },
    { key: "c", header: tx("Created", "تاريخ الإنشاء"), nowrap: true, w: 130, render: (m) => <span className="num">{fDate(m.created, lang)}</span> },
    { key: "s", sort: SK.s, header: tx("Total share", "إجمالي الحصص"), align: "end", nowrap: true, w: 140, render: (m) => <ShareVal m={m} /> }, act,
  ];
  const d = dirOf(rtl);
  let body;
  if (state === "loading") body = <MeterListSkel />;
  else if (state === "error") body = <ErrorCard title={tx("We couldn't load your meters", "تعذّر تحميل العدادات")} onRetry={onRetry} />;
  else if (!meters.length) body = <div className="wcard"><Empty icon="Water" title={tx("No meters yet", "لا توجد عدادات بعد")} msg={tx("Meters you add to your properties will appear here, with their readings and the units they serve.", "ستظهر هنا العدادات التي تضيفها لعقاراتك، مع قراءاتها والوحدات التي تخدمها.")} /></div>;
  else if (!list.length) body = <div className="wcard"><Empty icon="Search" title={q.trim() ? tx(`No meters match “${q}”`, `لا توجد عدادات تطابق «${q}»`) : tx("No meters match these filters", "لا توجد عدادات تطابق عوامل التصفية")} msg={tx("Try a different meter number, or clear the filters.", "جرّب رقم عداد مختلفاً، أو امسح عوامل التصفية.")} action={<DS.Button variant="outline" onClick={clear} dir={d}>{tx("Clear search and filters", "مسح البحث وعوامل التصفية")}</DS.Button>} /></div>;
  else if (mode === "mobile") body = <div className="pgrid">
    {inf.shown.map((m) => <GCard key={m.id} onClick={() => onOpen(m)}
      head={<><span className="ptile sm"><Icon name={m.type === "water" ? "Water" : "Flash"} size={18} /></span><div className="stack" style={{ flex: 1, minWidth: 0, alignItems: "flex-start" }}><span className="mt-no num" dir="ltr" style={{ unicodeBidi: "isolate" }}>{m.no}</span><small>{m.prop[lang]}</small></div><TypeChip type={m.type} /></>}
      facts={[[tx("Last reading", "آخر قراءة"), <Reading m={m} v={last(m) && last(m).value} />], [tx("Last reading date", "تاريخ آخر قراءة"), <LastDate m={m} />], [tx("Units served", "الوحدات المخدومة"), <span className="num">{unitsTxt(m, lang)}</span>], [tx("Total share", "إجمالي الحصص"), <ShareVal m={m} />]]} />)}
    <MoreRow inf={inf} what={what} />
  </div>;
  else body = <div className="wcard"><WTable className="fixed" cols={cols} rows={inf.shown} onRow={onOpen} sort={sort} onSort={onSort} filters={{ ...cf, t: tf, p: pf }} onFilter={onColF} /><MoreRow inf={inf} what={what} inTable /><TFoot inf={inf} /></div>;
  const ready = state === "normal" && meters.length > 0;
  const sub = tx("Water and electricity meters across your properties", "عدادات الماء والكهرباء في عقاراتك");
  const nP = new Set(meters.map((m) => m.prop.id)).size;
  const wM = meters.filter((m) => m.type === "water"), eM = meters.filter((m) => m.type === "electricity");
  const off = meters.filter((m) => shareSum(m) !== 100).length;
  return <main className="page mlist">
    <TBreadcrumb items={[{ key: "home", label: tx("Home", "الرئيسية") }, { key: "meters", label: tx("Meters", "العدادات") }]} onNav={nav} />
    <PageHead title={tx("Meters", "العدادات")} sub={sub} actions={state !== "error" && meters.length > 0 && (mode === "mobile"
      ? <AddMenu label={tx("Add", "إضافة")} items={[["Water", tx("Add meter", "إضافة عداد"), onAdd], ["StatsChart", tx("Add reading", "إضافة قراءة"), onBulk]]} />
      : <><DS.Button variant="outline" icon="Water" onClick={onAdd} dir={d}>{tx("Add meter", "إضافة عداد")}</DS.Button><DS.Button variant="primary" icon="AddCircle" onClick={onBulk} dir={d}>{tx("Add bulk readings", "إضافة قراءات متعددة")}</DS.Button></>)} />
    {state === "loading" && <StatsSkel />}
    {ready && <MetKpi>
      <AccentStat label={tx("Meters", "العدادات")} value={String(meters.length)} unit={tx("meters", "عداداً")} icon="StatsChart" delta={tx(`Across ${nP} properties`, `في ${nP} عقارات`)} />
      <DS.StatCard label={tx("Water meters", "عدادات الماء")} value={String(wM.length)} unit={tx("meters", "عداداً")} icon="Water" delta={tx(`${wM.filter((m) => m.unit === "m3").length} in m³ · ${wM.filter((m) => m.unit === "gal").length} in gal`, `${wM.filter((m) => m.unit === "m3").length} بالمتر المكعب · ${wM.filter((m) => m.unit === "gal").length} بالجالون`)} deltaDir="up" />
      <DS.StatCard label={tx("Electricity meters", "عدادات الكهرباء")} value={String(eM.length)} unit={tx("meters", "عداداً")} icon="Flash" delta={tx("Read in kWh", "تُقرأ بالكيلوواط ساعة")} deltaDir="up" />
      <DS.StatCard label={tx("Shares not 100 %", "حصص لا تساوي 100 %")} value={String(off)} unit={tx("meters", "عداداً")} icon="Flag" delta={off ? tx("Check the unit shares", "راجع حصص الوحدات") : tx("All shares add up", "كل الحصص مكتملة")} deltaDir={off ? "down" : "up"} />
    </MetKpi>}
    <section className="sec">
      {body}
    </section>
  </main>;
}
function DeleteMeterModal({ m, onClose, onConfirm }) {
  const { tx, rtl } = useEnv();
  const [busy, setBusy] = React.useState(false);
  const go = () => { setBusy(true); setTimeout(() => onConfirm(m), 900); };
  const d = dirOf(rtl);
  return <DS.Modal dir={d} width={480} title={<span className="brand">{tx("Delete this meter?", "حذف هذا العداد؟")}</span>} onClose={busy ? undefined : onClose}
    footer={<><DS.Button variant="ghost" onClick={onClose} disabled={busy} dir={d}>{tx("Cancel", "إلغاء")}</DS.Button><DS.Button variant="danger" loading={busy} onClick={go} dir={d}>{busy ? tx("Deleting…", "جارٍ الحذف…") : tx("Delete meter", "حذف العداد")}</DS.Button></>}>
    <div className="del-b"><span className="dd-tile err"><Icon name="Trash" size={18} /></span>
      <p>{tx(<>You are about to delete meter <b dir="ltr">{m.no}</b> at {m.prop.en}. Its readings history and unit shares will be removed. Invoices already created stay as they are. This cannot be undone.</>, <>أنت على وشك حذف العداد <b dir="ltr">{m.no}</b> في {m.prop.ar}. سيُحذف سجل قراءاته وحصص الوحدات. تبقى الفواتير التي أُنشئت كما هي. لا يمكن التراجع عن هذا الإجراء.</>)}</p>
    </div>
  </DS.Modal>;
}
Object.assign(window, { TypeChip, FilterPop, fN, uL, last, shareSum, dirOf, TypeLbl, ShareVal, Reading, LastDate, unitsTxt, MetersList, DeleteMeterModal, FilterSel });
