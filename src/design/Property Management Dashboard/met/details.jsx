function MTabList({ items, cols, card, what, empty, defSort }) {
  const { mode } = useEnv();
  const [sort, setSort] = React.useState(defSort || null);
  const sorted = React.useMemo(() => { const c = sort && cols.find((x) => x.key === sort.key); if (!c || !c.sort) return items; const k = sort.dir === "asc" ? 1 : -1; return items.slice().sort((a, b) => (c.sort(a) > c.sort(b) ? 1 : c.sort(a) < c.sort(b) ? -1 : 0) * k); }, [items, sort]);
  const onSort = (key) => setSort((s) => s && s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "desc" });
  const inf = useInfinite(sorted, { page: 10 });
  if (!items.length) return empty;
  if (mode === "mobile") return <div className="tab-cards">{inf.shown.map((r) => <React.Fragment key={r.id}>{card(r)}</React.Fragment>)}<MoreRow inf={inf} what={what} /></div>;
  return <><WTable cols={cols} rows={inf.shown} className="in-card" sort={sort} onSort={onSort} /><MoreRow inf={inf} what={what} inTable /><TFoot inf={inf} /></>;
}
const invLink = (no) => <a href="Invoice Details.html" className="num strong" style={{ color: "var(--text-link)" }} onClick={(e) => e.stopPropagation()}>№{no}</a>;

function ReadingsTab({ m, onPhoto }) {
  const { tx, lang } = useEnv();
  const date = (r) => <span className="num" style={{ whiteSpace: "nowrap" }}>{fDate(r.date, lang)}</span>;
  const use = (r) => r.usage == null ? <span className="muted">{tx("First reading", "أول قراءة")}</span> : <Reading m={m} v={r.usage} />;
  const photo = (r) => r.photo ? <button type="button" className="thumb" onClick={() => onPhoto(r)} aria-label={tx("View meter photo", "عرض صورة العداد")}><Icon name="Image" size={20} /></button> : <span className="muted">—</span>;
  const inv = (r) => r.invoice ? invLink(r.invoice) : <span className="muted">{tx("Not created yet", "لم تُنشأ بعد")}</span>;
  const cols = [
    { key: "d", header: tx("Date", "التاريخ"), nowrap: true, sort: (r) => r.date.getTime(), render: date },
    { key: "r", header: tx("Reading", "القراءة"), align: "end", sort: (r) => r.value, render: (r) => <Reading m={m} v={r.value} /> },
    { key: "u", header: tx("Usage since last reading", "الاستهلاك منذ آخر قراءة"), align: "end", render: use },
    { key: "f", header: tx("Municipality fee", "رسوم البلدية"), align: "end", nowrap: true, render: (r) => <Money v={r.fee} /> },
    { key: "p", header: tx("Photo", "الصورة"), w: 80, render: photo },
    { key: "i", header: tx("Invoice created", "الفاتورة المُنشأة"), nowrap: true, render: inv },
  ];
  return <MTabList defSort={{ key: "d", dir: "desc" }} items={m.readings} cols={cols} what={["readings", "القراءات"]}
    empty={<Empty compact icon="StatsChart" title={tx("No readings yet", "لا توجد قراءات بعد")} msg={tx("Readings you add for this meter will appear here.", "ستظهر هنا القراءات التي تضيفها لهذا العداد.")} />}
    card={(r) => <GCard flat head={<><div className="stack" style={{ flex: 1 }}><Reading m={m} v={r.value} /><small>{date(r)}</small></div>{photo(r)}</>}
      facts={[[tx("Usage", "الاستهلاك"), use(r)], [tx("Municipality fee", "رسوم البلدية"), <Money v={r.fee} />], [tx("Invoice created", "الفاتورة المُنشأة"), inv(r), "w2"]]} />} />;
}
function UnitsTab({ m }) {
  const { tx, lang } = useEnv();
  const rows = m.units.map((u) => ({ ...u, id: u.no }));
  const ten = (u) => u.tenant ? <span className="strong">{u.tenant[lang]}</span> : <span className="muted">{tx("Vacant", "شاغرة")}</span>;
  const ct = (u) => u.contract ? <span className="num">№{u.contract}</span> : <span className="muted">—</span>;
  const st = (u) => u.status ? <StatusBadge s={u.status} /> : <span className="muted">—</span>;
  const sh = (u) => <span className="num strong" dir="ltr">{fN(u.share)} %</span>;
  const cols = [
    { key: "u", header: tx("Unit", "الوحدة"), nowrap: true, render: (u) => <span className="num strong">{unitLbl(u, lang)}</span> },
    { key: "t", header: tx("Tenant", "المستأجر"), render: ten },
    { key: "c", header: tx("Contract #", "رقم العقد"), nowrap: true, render: ct },
    { key: "s", header: tx("Share", "الحصة"), align: "end", nowrap: true, sort: (u) => u.share, render: sh },
    { key: "x", header: tx("Contract status", "حالة العقد"), nowrap: true, render: st },
  ];
  return <MTabList items={rows} cols={cols} what={["units", "الوحدات"]}
    empty={<Empty compact icon="Home" title={tx("No units linked", "لا توجد وحدات مرتبطة")} msg={tx("Edit this meter to choose the units it serves.", "عدّل هذا العداد لاختيار الوحدات التي يخدمها.")} />}
    card={(u) => <GCard flat head={<><div className="stack" style={{ flex: 1 }}><span className="num strong">{unitLbl(u, lang)}</span><small>{u.tenant ? u.tenant[lang] : tx("Vacant", "شاغرة")}</small></div>{st(u)}</>}
      facts={[[tx("Contract #", "رقم العقد"), ct(u)], [tx("Share", "الحصة"), sh(u)]]} />} />;
}
function MInvoicesTab({ m }) {
  const { tx, lang, mode } = useEnv();
  const per = (v) => <span className="num" style={{ whiteSpace: "nowrap" }}>{fPeriod(v.period[0], v.period[1], lang)}</span>;
  const ten = (v) => <div className="stack"><span className="strong">{v.tenant[lang]}</span><small className="num">{unitLbl({ kind: v.kind, no: v.unit }, lang)}</small></div>;
  const cols = [
    { key: "n", header: tx("Invoice #", "رقم الفاتورة"), nowrap: true, w: 110, sort: (v) => v.no, render: (v) => invLink(v.no) },
    { key: "t", header: tx("Tenant", "المستأجر"), render: ten },
    { key: "p", header: tx("Period", "الفترة"), render: per },
    { key: "a", header: tx("Amount", "المبلغ"), align: "end", nowrap: true, sort: (v) => v.amount, render: (v) => <Money v={v.amount} /> },
    { key: "s", header: tx("Status", "الحالة"), nowrap: true, render: (v) => <StatusBadge s={v.status} /> },
  ];
  return <MTabList defSort={{ key: "n", dir: "desc" }} items={m.invoices} cols={cols} what={["invoices", "الفواتير"]}
    empty={<Empty compact icon="Receipt" title={tx("No invoices yet", "لا توجد فواتير بعد")} msg={tx("Invoices created from this meter's readings will appear here.", "ستظهر هنا الفواتير المُنشأة من قراءات هذا العداد.")} />}
    card={(v) => <GCard flat head={<><div className="stack" style={{ flex: 1 }}>{invLink(v.no)}<small>{v.tenant[lang]} · {unitLbl({ kind: v.kind, no: v.unit }, lang)}</small></div><StatusBadge s={v.status} /></>}
      facts={[[tx("Amount", "المبلغ"), <Money v={v.amount} />], [tx("Period", "الفترة"), per(v)]]} />} />;
}
function PhotoModal({ m, r, onClose }) {
  const { tx, lang, rtl, mode } = useEnv();
  const d = dirOf(rtl);
  return <DS.Modal dir={d} width={560} className={mode === "mobile" ? "sheet" : undefined} title={<span className="brand">{tx("Meter photo", "صورة العداد")}</span>} onClose={onClose}
    footer={<DS.Button variant="ghost" onClick={onClose} dir={d}>{tx("Close", "إغلاق")}</DS.Button>}>
    <div className="ph-big"><Icon name="Image" size={56} /><span className="num"><span dir="ltr">{m.no}</span> · {fDate(r.date, lang)} · <span dir="ltr">{fN(r.value)}</span> {uL(m, lang)}</span></div>
  </DS.Modal>;
}
function MMoreMenu({ items, label }) {
  const ref = React.useRef();
  React.useEffect(() => { const f = (e) => { if (ref.current && ref.current.open && !ref.current.contains(e.target)) ref.current.open = false; }; document.addEventListener("click", f); return () => document.removeEventListener("click", f); }, []);
  return <details className="dd" ref={ref}><summary aria-label={label} title={label}><DS.IconButton name="EllipsisHorizontal" variant="outline" label={label} tabIndex={-1} /></summary>
    <div className="acct-menu"><div className="am-g">{items.map(([ic, txt, fn, danger]) => <button key={txt} type="button" className={"acct-item" + (danger ? " danger" : "")} onClick={() => { ref.current.open = false; fn(); }}>{txt}</button>)}</div></div>
  </details>;
}
function MDetailsSkel() {
  const { mode } = useEnv();
  const mb = mode === "mobile";
  return <div aria-busy="true" style={{ display: "contents" }}>
    <div className="phd"><div className="phd-l"><Skel w={56} h={56} r={14} /><div style={{ display: "flex", flexDirection: "column", gap: 10 }}><Skel w={mb ? 160 : 260} h={28} r={6} /><Skel w={mb ? 200 : 320} h={13} /></div></div>{!mb && <div className="phd-a"><Skel w={44} h={44} r={6} /><Skel w={90} h={44} r={6} /><Skel w={140} h={44} r={6} /></div>}</div>
    <StatsSkel />
    <div className="cols"><section className="mcol"><div className="wcard"><div className="sk-row" style={{ borderTop: 0, gap: 28, padding: "18px 20px" }}>{[120, 140, 80].map((w, i) => <Skel key={i} w={w} h={14} />)}</div>{[0, 1, 2, 3, 4].map((r) => <div key={r} className="sk-row" style={{ padding: "16px 20px" }}>{[90, 80, 90, 70, 44, 70].map((w, i) => <Skel key={i} w={w} h={12} />)}</div>)}</div></section>
      <aside className="side"><div className="wcard"><div className="card-h"><Skel w={140} h={16} /></div><div style={{ padding: "8px 20px 12px" }}>{[0, 1, 2, 3, 4].map((i) => <div key={i} className="kv"><Skel w={70} h={11} /><Skel w={110} h={12} /></div>)}</div></div></aside></div>
  </div>;
}
function MeterDetails({ m, state, tab, setTab, onBack, onEdit, onDelete, onAdd, onRetry, onPhoto }) {
  const { tx, lang, rtl } = useEnv();
  const d = dirOf(rtl);
  const nav = (k) => { if (k === "home") location.href = "warba/MainAR.dc.html" + (lang === "en" ? "?lang=en" : ""); if (k === "list") onBack(); };
  const crumbs = [{ key: "home", label: tx("Home", "الرئيسية") }, { key: "list", label: tx("Meters", "العدادات") }, { key: "me", label: state === "normal" && m ? m.no : "…" }];
  let body;
  if (state === "loading") body = <MDetailsSkel />;
  else if (state === "error" || !m) body = <ErrorCard title={tx("We couldn't load this meter", "تعذّر تحميل بيانات العداد")} onRetry={onRetry} extra={<DS.Button variant="ghost" onClick={onBack} dir={d}>{tx("Back to meters", "العودة إلى العدادات")}</DS.Button>} />;
  else {
    const r = last(m), sum = shareSum(m);
    const tabs = [{ key: "readings", label: tx("Readings history", "سجل القراءات"), count: m.readings.length }, { key: "units", label: tx("Units and contracts", "الوحدات والعقود"), count: m.units.length }, { key: "invoices", label: tx("Invoices", "الفواتير"), count: m.invoices.length }];
    const wu = m.type === "water" ? (m.unit === "gal" ? tx("Imperial gallons (gal)", "جالون إمبراطوري (gal)") : tx("Cubic meters (m³)", "متر مكعب (م³)")) : null;
    const kv = [
      [tx("Meter number", "رقم العداد"), <span className="num" dir="ltr">{m.no}</span>],
      [tx("Type", "النوع"), <TypeLbl type={m.type} />],
      [tx("Property", "العقار"), m.prop[lang]],
      ...(wu ? [[tx("Water unit", "وحدة الماء"), wu]] : []),
      [tx("Units served", "الوحدات المخدومة"), m.units.length ? <span className="ulist">{m.units.map((u) => <span key={u.no} className="chip uchip num">{unitLbl(u, lang)}</span>)}</span> : <span className="muted">—</span>],
      [tx("Total share", "إجمالي الحصص"), <ShareVal m={m} />],
      [tx("Added on", "تاريخ الإضافة"), <span className="num">{fDate(m.created, lang)}</span>],
    ];
    body = <>
      <PageHead lead={<span className="ptile"><Icon name={m.type === "water" ? "Water" : "Flash"} size={28} /></span>}
        title={<span className="htrow"><bdi>{m.no}</bdi><TypeChip type={m.type} /></span>}
        sub={<>{m.prop[lang]} · <span className="num">{unitsTxt(m, lang) || "—"}</span>{wu && <> · {wu}</>}</>}
        actions={<>
          <MMoreMenu label={tx("More actions", "إجراءات أخرى")} items={[["Pencil", tx("Edit meter", "تعديل العداد"), () => onEdit(m)], ["Trash", tx("Delete meter", "حذف العداد"), () => onDelete(m), true]]} />
          <DS.Button variant="outline" onClick={() => onEdit(m)} dir={d}>{tx("Edit", "تعديل")}</DS.Button>
          <DS.Button variant="primary" icon="AddCircle" onClick={() => onAdd(m)} dir={d}>{tx("Add reading", "إضافة قراءة")}</DS.Button>
        </>} />
      <div className="stats">
        <AccentStat label={tx("Last reading", "آخر قراءة")} value={r ? fN(r.value) : "—"} unit={r ? uL(m, lang) : ""} icon={m.type === "water" ? "Water" : "Flash"} delta={r && r.usage != null ? tx(`${fN(r.usage)} ${uL(m, lang)} since previous`, `${fN(r.usage)} ${uL(m, lang)} منذ القراءة السابقة`) : tx("No readings yet", "لا توجد قراءات بعد")} />
        <DS.StatCard label={tx("Last reading date", "تاريخ آخر قراءة")} value={r ? fDate(r.date, lang) : "—"} icon="Calendar" />
        <DS.StatCard label={tx("Units served", "الوحدات المربوطة")} value={String(m.units.length)} unit={tx(m.units.length === 1 ? "unit" : "units", "وحدات")} icon="Home" />
        <DS.StatCard label={tx("Total share", "إجمالي الحصص")} value={fN(sum)} unit="%" icon="StatsChart" delta={sum === 100 ? tx("Shares add up to 100 %", "مجموع الحصص 100 %") : tx("Shares should add up to 100 %", "يجب أن يكون مجموع الحصص 100 %")} deltaDir={sum === 100 ? "up" : "down"} />
      </div>
      <div className="cols"><section className="mcol"><div className="wcard">
        <div className="card-h tabs-h"><DS.Tabs dir={d} items={tabs} active={tab} onSelect={setTab} style={{ borderBottom: "none" }} /></div>
        {tab === "readings" && <ReadingsTab key={m.id} m={m} onPhoto={onPhoto} />}
        {tab === "units" && <UnitsTab key={m.id} m={m} />}
        {tab === "invoices" && <MInvoicesTab key={m.id} m={m} />}
      </div></section>
        <aside className="side"><div className="wcard">
          <div className="card-h"><h2 className="brand">{tx("Meter information", "بيانات العداد")}</h2><span className="dd-tile"><Icon name={m.type === "water" ? "Water" : "Flash"} size={16} /></span></div>
          <div className="kvs">{kv.map(([k, v]) => <div key={k} className="kv"><span>{k}</span><b>{v}</b></div>)}</div>
        </div></aside>
      </div>
    </>;
  }
  return <main className="page"><TBreadcrumb items={crumbs} onNav={nav} />{body}</main>;
}
Object.assign(window, { MeterDetails, PhotoModal });
