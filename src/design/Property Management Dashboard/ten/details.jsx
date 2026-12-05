const DFLAG = { Kuwaiti: "🇰🇼", Indian: "🇮🇳", Filipino: "🇵🇭", Egyptian: "🇪🇬", Pakistani: "🇵🇰", Lebanese: "🇱🇧", Syrian: "🇸🇾", Jordanian: "🇯🇴", Saudi: "🇸🇦", Bangladeshi: "🇧🇩", "Sri Lankan": "🇱🇰", Nepali: "🇳🇵" };
const TYPE = {
  rent: ["Rent", "إيجار"], water: ["Water consumption", "استهلاك الماء"], electricity: ["Electricity consumption", "استهلاك الكهرباء"],
  internet: ["Internet", "الإنترنت"], deposit: ["Security deposit", "تأمين الإيجار"], maintenance: ["Maintenance", "الصيانة"],
  govfees: ["Government fees", "الرسوم الحكومية"], municipality: ["Municipality fees", "رسوم البلدية"], service: ["Service charges", "رسوم الخدمات"],
  parking: ["Parking", "المواقف"], contract: ["Contract fees", "رسوم العقد"], late: ["Late payment fee", "غرامة تأخير"],
  cleaning: ["Cleaning", "التنظيف"], other: ["Other", "أخرى"],
};
const TYPE_IC = { rent: "Home", water: "Water", electricity: "Flash", internet: "Wifi", deposit: "Shield", maintenance: "Construct", govfees: "Flag", municipality: "Business", service: "Floor", parking: "Car", contract: "DocumentText", late: "InformationCircle", cleaning: "Sparkles", other: "Receipt" };
const METHOD = { knet: ["KNET", "كي نت"], visa: ["Visa", "فيزا"], applepay: ["Apple Pay", "أبل باي"], cash: ["Cash", "نقداً"] };

const PAY_IMG = { knet: "assets/pay/knet.png", visa: "assets/pay/visa.svg", applepay: "assets/pay/applepay.svg" };
function PayIcon({ k }) {
  if (PAY_IMG[k]) return <span className="pm-ic"><img src={PAY_IMG[k]} alt="" /></span>;
  return <span className="pm-ic pm-cash" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2" /><circle cx="12" cy="12" r="2.6" /><path d="M6 9.5v5M18 9.5v5" strokeLinecap="round" /></svg></span>;
}
function Gauge({ idx, label }) {
  const { rtl } = useEnv();
  const cx = 50, cy = 50, r = 38, segs = ["var(--success)", "var(--warning)", "color-mix(in srgb, var(--warning) 45%, var(--error))", "var(--error)"];
  const pt = (deg, rr = r) => { const a = Math.PI * (1 - deg / 180); return [cx + rr * Math.cos(a), cy - rr * Math.sin(a)]; };
  const arc = (a0, a1) => { const [x0, y0] = pt(a0), [x1, y1] = pt(a1); return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`; };
  const ang = 22.5 + idx * 45;
  const [nx, ny] = pt(ang, r - 10);
  return <svg className="gauge" viewBox="0 0 100 56" width="64" height="36" role="img" aria-label={label} style={rtl ? { transform: "scaleX(-1)" } : undefined}>
    {segs.map((c, k) => <path key={k} d={arc(k * 45 + 2, (k + 1) * 45 - 2)} stroke={c} strokeWidth="12" fill="none" opacity={k === idx ? 1 : 0.35} />)}
    <line x1={cx} y1={cy} x2={nx.toFixed(2)} y2={ny.toFixed(2)} stroke="var(--text-strong)" strokeWidth="3.5" strokeLinecap="round" />
    <circle cx={cx} cy={cy} r="5" fill="var(--text-strong)" />
  </svg>;
}
function riskOf(t) {
  const DAY = 86400000, now = window.NOW.getTime();
  const nextIssue = (v) => new Date(v.month.getFullYear(), v.month.getMonth() + 1, 1).getTime();
  const byNo = {}; t.invoices.forEach((v) => (byNo[v.no] = v));
  let best = { lv: 0, why: "ontime" };
  const bump = (lv, why) => { if (lv > best.lv) best = { lv, why }; };
  t.payments.filter((p) => p.status === "ppaid").forEach((p) => {
    const rents = (p.invNos || []).map((n) => byNo[n]).filter((v) => v && v.type === "rent");
    if (!rents.length) return;
    let lv = 0, why = "ontime";
    rents.forEach((v) => { const on = p.on.getTime(); const l = on <= v.due.getTime() ? 0 : on < nextIssue(v) ? 1 : 2; if (l > lv) { lv = l; why = l === 1 ? "late" : "afterNext"; } });
    if (rents.length >= 3) { lv = 3; why = "three"; } else if (rents.length === 2 && lv < 2) { lv = 2; why = "two"; }
    if (now - p.on.getTime() > 182 * DAY && lv > 0) lv -= 1;
    bump(lv, why);
  });
  const openRent = t.invoices.filter((v) => v.type === "rent" && v.status === "overdue");
  if (openRent.length >= 3) bump(3, "unpaid3");
  else if (openRent.length === 2 || openRent.some((v) => now >= nextIssue(v))) bump(2, "unpaidNext");
  else if (openRent.length === 1) bump(1, "late");
  const obl = t.contracts.filter((c) => c.active).reduce((s, c) => s + c.rent, 0) || (t.contracts[0] ? t.contracts[0].rent : 0);
  if (obl && (t.overdue / obl) * 100 > 200) bump(3, "pct");
  const paid = t.payments.filter((p) => p.status === "ppaid").sort((x, y) => y.on - x.on)[0];
  const ageM = paid ? (now - paid.on) / (30 * DAY) : 0;
  if (ageM > 6) bump(3, "age6"); else if (ageM > 2) bump(2, "age2");
  if (t.legal) best = { lv: 3, why: "legal" };
  return best;
}
function StandingCard({ t }) {
  const { tx, lang } = useEnv();
  const r = riskOf(t), idx = r.lv;
  const LV = [tx("Pays on time", "السداد بالوقت"), tx("Regular payer", "منتظم بالسداد"), tx("Medium risk", "متوسط المخاطر"), tx("High risk", "مخاطر عالية")][idx];
  const WHY = {
    ontime: tx("Pays before the due date", "يسدد قبل تاريخ الاستحقاق"),
    late: tx("Pays before the next invoice", "يسدد قبل الفاتورة التالية"),
    afterNext: tx("Late, but pays", "يتأخر ولكن يدفع"), two: tx("Late, but pays", "يتأخر ولكن يدفع"), unpaidNext: tx("Late, but pays", "يتأخر ولكن يدفع"),
    three: tx("Pays 3 months at once", "يدفع 3 أشهر دفعة واحدة"), unpaid3: tx("3 months unpaid", "3 أشهر غير مدفوعة"),
    pct: tx("Overdue is over twice the rent", "المتأخر يتجاوز ضعف الإيجار"), age2: tx("No payment in 2 months", "لا دفعات منذ شهرين"), age6: tx("No payment in 6 months", "لا دفعات منذ 6 أشهر"),
    legal: tx("Open legal case", "قضية قائمة"),
  }[r.why];
  const note = t.legal ? tx(`Case ${t.legal.no} · ${t.legal.stage.en}`, `قضية ${t.legal.no} · ${t.legal.stage.ar}`) : t.overdue > 0 ? tx(`${kd(t.overdue)} KD overdue`, `${kd(t.overdue)} د.ك متأخر`) : tx("Nothing overdue", "لا توجد مبالغ متأخرة");
  return <div className={"stand lv-" + ["good", "watch", "risk", "legal"][idx]}>
    <div className="stand-h"><span className="stand-l">{tx("Tenant rating", "معيار المستأجر")}</span></div>
    <div className="stand-g"><Gauge idx={idx} label={LV} /><span className="stand-lv">{LV}</span></div>
    <div className="stand-v" title={WHY}>{WHY}</div>
    <div className="stand-n" title={note}>{note}</div>
    <style>{`.stand{container-type:inline-size}.stand .stand-v{font-size:clamp(15px,7.5cqi,22px);white-space:normal;overflow:hidden;text-overflow:clip;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;overflow-wrap:anywhere}.stand .stand-n{font-size:clamp(12.5px,5.5cqi,14.5px);white-space:normal;overflow:hidden;text-overflow:clip;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;line-height:1.4}.stand .stand-g .stand-lv{font-size:clamp(11.5px,4.5cqi,13px);white-space:normal;max-width:100%}.stand .stand-l{font-size:clamp(13px,5.5cqi,15px)}`}</style>
  </div>;
}
function PayLinkModal({ t, onClose }) {
  const { tx, lang, rtl, mode, toast } = useEnv();
  const dd = rtl ? "rtl" : "ltr";
  const [busy, setBusy] = React.useState(false);
  const L = lang === "ar" ? 1 : 0;
  const nm = lang === "ar" ? t.nameAr : t.nameEn;
  const open = t.invoices.filter((v) => v.status === "due" || v.status === "overdue").sort((a, b) => a.due - b.due);
  const total = open.reduce((s, v) => s + v.amount, 0);
  const link = "https://wuc.com.kw/pay/" + t.id;
  const ct = t.contracts.find((c) => c.active) || t.contracts[0];
  const unit = ct ? `${ct.prop[lang]} · ${(UKIND_T[ct.kind] || UKIND_T.apt)[L]} ${ct.unit}` : "—";
  const lines = open.map((v) => `• ${(TYPE[v.type] || TYPE.other)[L]} ${MONL[lang][v.month.getMonth()]} ${v.month.getFullYear()}: ${kd(v.amount)} ${tx("KD", "د.ك")}`);
  const msg = lang === "ar"
    ? [`عزيزي ${t.nameAr}،`, `نود تذكيرك بأن المبلغ المستحق عليك هو ${kd(total)} د.ك عن الفواتير التالية:`, ...lines, `يمكنك الدفع عبر كي نت من خلال الرابط:`, link, "شكراً لك،", "وربة المتحدة العقارية"]
    : [`Dear ${t.nameEn},`, `This is a reminder that your amount due is ${kd(total)} KD for the following invoices:`, ...lines, "You can pay with KNET using this link:", link, "Thank you,", "Warba United Co."];
  const send = () => { setBusy(true); setTimeout(() => { window.open(`https://wa.me/965${t.mobile}?text=${encodeURIComponent(msg.join("\n"))}`, "_blank", "noopener"); onClose(); toast(tx("Payment link sent", "تم إرسال رابط الدفع"), "success", tx(`Sent on WhatsApp to ${nm}`, `أُرسل عبر واتساب إلى ${nm}`)); }, 700); };
  const kv = [[tx("Tenant", "المستأجر"), nm], [tx("WhatsApp number", "رقم واتساب"), <span className="pl-ph" dir="ltr"><span className="kw-flag"><img src="assets/flags/kw.svg" alt="KW" width="20" height="15" /></span>+965 {fmtPh(t.mobile)}</span>], [tx("Civil ID", "الرقم المدني"), <Ltr>{t.civilId}</Ltr>], [tx("Unit", "الوحدة"), unit]];
  return <DS.Modal dir={dd} width={640} className={mode === "mobile" ? "sheet" : undefined} title={<span className="brand">{tx("Send payment link", "إرسال رابط الدفع")}</span>} onClose={busy ? undefined : onClose}
    footer={<><DS.Button variant="ghost" onClick={onClose} disabled={busy} dir={dd}>{tx("Cancel", "إلغاء")}</DS.Button><DS.Button variant="primary" loading={busy} onClick={send} dir={dd}><Icon name="WhatsApp" size={18} />{busy ? tx("Sending…", "جارٍ الإرسال…") : tx("Send on WhatsApp", "إرسال عبر واتساب")}</DS.Button></>}>
    <div className="pl-b">
      <p className="help" style={{ margin: 0 }}>{tx("Check the details and the message before you send it. The tenant will get it on WhatsApp.", "راجع البيانات والرسالة قبل الإرسال. ستصل الرسالة إلى المستأجر عبر واتساب.")}</p>
      <div className="pl-card"><div className="kvs">{kv.map(([k, v]) => <div key={k} className="kv"><span>{k}</span><b>{v}</b></div>)}</div></div>
      <div className="pl-card">
        <div className="pl-h"><span className="ov">{tx("Invoices included", "الفواتير المشمولة")}</span><span className="num muted">{tx(`${open.length} invoices`, `${open.length} فواتير`)}</span></div>
        <div className="pl-inv">{open.map((v) => <div key={v.id} className="pl-r"><span className="stack"><span className="strong">{(TYPE[v.type] || TYPE.other)[L]} · {MONL[lang][v.month.getMonth()]} {v.month.getFullYear()}</span><small className="num"><bdi dir="ltr">№{v.no}</bdi> · {tx("Due", "الاستحقاق")} {fDate(v.due, lang)}</small></span><span className="pl-a"><StatusBadge s={v.status} /><Money v={v.amount} /></span></div>)}</div>
        <div className="pl-t"><span>{tx("Total due", "إجمالي المستحق")}</span><b><Money v={total} /></b></div>
      </div>
      <div className="pl-m">
        <span className="ov">{tx("Message preview", "معاينة الرسالة")}</span>
        <div className="pl-msg" dir={dd} lang={lang}>{msg.map((l, i) => <span key={i} className={l === link ? "pl-link" : undefined} dir={l === link ? "ltr" : undefined}>{l}</span>)}</div>
      </div>
    </div>
  </DS.Modal>;
}
function TabList({ items, cols, card, onRow, what, empty, right, defSort, fixed, sums }) {
  const { mode, tx } = useEnv();
  const [sort, setSort] = React.useState(defSort || null);
  const [filters, setFilters] = React.useState({});
  const onFilter = (k, v) => setFilters((f) => ({ ...f, [k]: v }));
  const base = React.useMemo(() => items.filter((it) => cols.every((c) => !filters[c.key] || (c.search ? c.search.get(it).some((s) => String(s).includes(filters[c.key])) : !c.filter || c.filter.get(it) === filters[c.key]))), [items, filters]);
  const sorted = React.useMemo(() => { const c = sort && cols.find((x) => x.key === sort.key); if (!c || !c.sort) return base; const k = sort.dir === "asc" ? 1 : -1; return base.slice().sort((a, b) => (c.sort(a) > c.sort(b) ? 1 : c.sort(a) < c.sort(b) ? -1 : 0) * k); }, [base, sort]);
  const onSort = (key) => setSort((s) => s && s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "desc" });
  const inf = useInfinite(sorted, { page: 10 });
  if (!items.length) return empty;
  const cnt = tx(`Showing ${Math.min(inf.shown.length, inf.total)} of ${inf.total} ${what[0]}`, `عرض ${Math.min(inf.shown.length, inf.total)} من ${inf.total} ${what[2] || what[1]}`);
  const foot = sums && sorted.length ? { ...Object.fromEntries(cols.map((c) => [c.key, sums[c.key] ? sums[c.key](sorted) : null])), [cols[0].key]: <span className="wt-ftc">{cnt}</span> } : null;
  if (mode === "mobile") return <div className="tab-cards">{inf.shown.map((r) => <React.Fragment key={r.id}>{card(r)}</React.Fragment>)}<MoreRow inf={inf} what={what} />{sums && sums.mobile && <div className="tfoot tf-mob">{sums.mobile(sorted, cnt)}</div>}</div>;
  return <><WTable cols={cols} rows={inf.shown} onRow={onRow} className={"in-card" + (fixed ? " fixed" : "")} sort={sort} onSort={onSort} filters={filters} onFilter={onFilter} foot={foot} />{!sorted.length && <Empty compact icon="Search" title={tx("Nothing matches this filter", "لا توجد نتائج تطابق هذه التصفية")} action={<DS.Button variant="outline" size="sm" onClick={() => setFilters({})}>{tx("Clear filter", "مسح التصفية")}</DS.Button>} />}<MoreRow inf={inf} what={what} inTable />{!foot && <TFoot inf={inf} right={right && right(inf)} />}</>;
}
function Term({ c, compact }) {
  const { lang, tx } = useEnv();
  const total = c.end - c.start, el = Math.min(1, Math.max(0, (NOW - c.start) / total));
  const n = Math.ceil((c.end - NOW) / 86400000);
  const soon = c.active && n <= 30;
  const left = !c.active ? tx(`Ended ${fDate(c.end, lang)}`, `انتهى في ${fDate(c.end, lang)}`) : tx(`${daysTx(n, lang)} left`, `متبقٍ ${daysTx(n, lang)}`);
  return <div className="term">
    <span className="num tm-d"><bdi dir="ltr">{fNum(c.start, lang)}</bdi> {tx("to", "إلى")} <bdi dir="ltr">{fNum(c.end, lang)}</bdi></span>
    {!compact && <div className="bar"><span style={{ width: el * 100 + "%", background: !c.active ? "var(--border-strong)" : soon ? "var(--warning)" : "var(--raisin-black)" }} /></div>}
    <span className="tm-l" style={{ color: soon ? "#9A6A14" : undefined }}>{left}</span>
  </div>;
}
const FlexChip = () => { const { tx } = useEnv(); return <span className="chip flex">{tx("Flexible", "مرن")}</span>; };

function ContractsTab({ t }) {
  const { tx, lang } = useEnv();
  const open = () => { location.href = "warba/ContractDetailsAR.dc.html" + (lang === "en" ? "?lang=en" : ""); };
  const st = (c) => <StatusBadge s={c.active ? "active" : "expired"} />;
  const prop = (c) => <div className="stack"><span className="pn">{c.prop[lang]}{c.flexible && <FlexChip />}</span><small className="num">{(UKIND_T[c.kind] || UKIND_T.apt)[lang === "ar" ? 1 : 0]} {c.unit}</small></div>;
  const pend = (c) => <Money v={c.pending} due dash />;
  const cols = [
    { key: "p", header: tx("Property · unit", "العقار · الوحدة"), render: prop },
    { key: "d", header: tx("Term", "مدة العقد"), w: 230, render: (c) => <Term c={c} /> },
    { key: "r", header: tx("Rent", "الإيجار"), align: "end", nowrap: true, render: (c) => <Money v={c.rent} /> },
    { key: "x", header: tx("Amount due", "المبلغ المستحق"), align: "end", nowrap: true, render: pend },
    { key: "s", header: tx("Status", "الحالة"), nowrap: true, render: st },
  ];
  const sumOf = (rs, k) => rs.reduce((a, c) => a + (c[k] || 0), 0);
  const sums = {
    r: (rs) => <b><Money v={sumOf(rs, "rent")} /></b>,
    x: (rs) => <b><Money v={sumOf(rs, "pending")} due /></b>,
    mobile: (rs, cnt) => <><span>{cnt}</span><span>{tx("Rent", "الإيجار")}: <b><Money v={sumOf(rs, "rent")} /></b></span><span>{tx("Amount due", "المبلغ المستحق")}: <b><Money v={sumOf(rs, "pending")} due /></b></span></>,
  };
  return <TabList items={t.contracts} cols={cols} onRow={open} what={["contracts", "العقود", "عقد"]} sums={sums}
    empty={<Empty compact icon="DocumentText" title={tx("No contracts yet", "لا توجد عقود بعد")} msg={tx("Contracts linked to this tenant will appear here.", "ستظهر هنا العقود المرتبطة بهذا المستأجر.")} />}
    card={(c) => <GCard flat onClick={open} head={<><div style={{ flex: 1, minWidth: 0 }}>{prop(c)}</div>{st(c)}</>}
      facts={[[tx("Rent", "الإيجار"), <Money v={c.rent} />], [tx("Amount due", "المبلغ المستحق"), pend(c)], [tx("Term", "مدة العقد"), <Term c={c} />, "w2"]]} />} />;
}

function InvoicesTab({ t }) {
  const { tx, lang, mode } = useEnv();
  const L = lang === "ar" ? 1 : 0;
  const title = (v) => `${(TYPE[v.type] || TYPE.other)[L]} · ${MONL[lang][v.month.getMonth()]} ${v.month.getFullYear()}`;
  const no = (v) => <span className="num strong">№{v.no}</span>;
  const type = (v) => { const T = TYPE[v.type] || TYPE.other, ic = TYPE_IC[v.type] || "Receipt"; return <span className="ty"><XIcon name={ic} size={14} />{T[L]}</span>; };
  const per = (v) => <span className="num">{fPeriod(v.period[0], v.period[1], lang)}</span>;
  const open = () => { location.href = "Invoice Details.html"; };
  const issued = (v) => v.issued || new Date(v.due.getFullYear(), v.due.getMonth(), v.due.getDate() - 4);
  const tablet = mode === "tablet";
  const cols = [
    { key: "n", sort: (v) => v.no, header: tx("Invoice #", "رقم الفاتورة"), nowrap: true, w: 100, render: no },
    { key: "ti", filter: { get: (v) => v.type, opts: Object.keys(TYPE).filter((k) => t.invoices.some((v) => v.type === k)).map((k) => [k, TYPE[k][L]]) }, header: tx("Title", "العنوان"), render: (v) => <div className="stack"><span className="strong">{title(v)}</span><small>{type(v)}{tablet && <> · {per(v)}</>}</small></div> },
    { key: "id", header: tx("Invoice date", "تاريخ الفاتورة"), nowrap: true, w: 120, sort: (v) => issued(v).getTime(), render: (v) => <span className="num">{fDate(issued(v), lang)}</span> },
    { key: "d", header: tx("Due date", "تاريخ الاستحقاق"), nowrap: true, w: 125, sort: (v) => v.due.getTime(), render: (v) => <span className="num">{fDate(v.due, lang)}</span> },
    { key: "a", header: tx("Payable amount", "المبلغ المستحق الدفع"), align: "end", nowrap: true, w: 140, render: (v) => <Money v={v.amount} /> },
    { key: "s", header: tx("Status", "الحالة"), nowrap: true, w: 115, filter: { get: (v) => v.status, opts: [["paid", tx("Paid", "مدفوعة")], ["due", tx("Not paid", "غير مدفوعة")], ["overdue", tx("Overdue", "متأخرة")], ["pending", tx("Upcoming", "قادمة")], ["cancelled", tx("Cancelled", "ملغاة")]] }, render: (v) => <StatusBadge s={v.status} /> },
  ];
  return <TabList fixed defSort={{ key: "id", dir: "desc" }} items={t.invoices} cols={cols} onRow={open} what={["invoices", "الفواتير"]}
    empty={<Empty compact icon="Receipt" title={tx("No invoices yet", "لا توجد فواتير بعد")} msg={tx("Invoices for this tenant's contracts will appear here.", "ستظهر هنا فواتير عقود هذا المستأجر.")} />}
    card={(v) => <GCard flat onClick={open} head={<><div className="stack" style={{ flex: 1, minWidth: 0 }}><span className="strong">{title(v)}</span><small>{no(v)}</small></div><StatusBadge s={v.status} /></>}
      facts={[[tx("Payable amount", "المبلغ المستحق الدفع"), <Money v={v.amount} />], [tx("Invoice date", "تاريخ الفاتورة"), <span className="num">{fDate(issued(v), lang)}</span>], [tx("Due date", "تاريخ الاستحقاق"), <span className="num">{fDate(v.due, lang)}</span>], [tx("Type", "النوع"), type(v)], [tx("Period", "الفترة"), per(v)]]} />} />;
}

function PaymentsTab({ t }) {
  const { tx, lang, mode } = useEnv();
  const m = (p) => <span className="pm"><PayIcon k={p.method} />{METHOD[p.method][lang === "ar" ? 1 : 0]}</span>;
  const cnt = (p) => <div className="stack"><span className="num">{lang === "ar" ? (p.count === 1 ? "فاتورة واحدة" : p.count === 2 ? "فاتورتان" : `${p.count} فواتير`) : `${p.count} invoice${p.count > 1 ? "s" : ""}`}</span>{p.invNos && <small className="num inv-nos">{p.invNos.map((n, i) => <React.Fragment key={n}>{i > 0 && " · "}<bdi dir="ltr">№{n}</bdi></React.Fragment>)}</small>}</div>;
  const no = (p) => <span className="num strong">{p.no}</span>;
  const tablet = mode === "tablet";
  const cols = [
    { key: "n", header: tablet ? tx("Payment", "الدفعة") : tx("Payment no.", "رقم الدفعة"), nowrap: true, w: tablet ? 130 : 120, render: (p) => tablet ? <div className="stack">{no(p)}<small className="num">{fNum(p.on, lang)}</small></div> : no(p) },
    ...(tablet ? [] : [{ key: "o", sort: (p) => p.on.getTime(), header: tx("Paid on", "تاريخ الدفع"), nowrap: true, w: 120, render: (p) => <span className="num">{fNum(p.on, lang)}</span> }]),
    { filter: { get: (p) => p.method, opts: Object.keys(METHOD).filter((x) => t.payments.some((p) => p.method === x)).map((x) => [x, METHOD[x][lang === "ar" ? 1 : 0]]) }, key: "m", header: tx("Method", "الطريقة"), nowrap: true, w: 120, render: m },
    { search: { get: (p) => p.invNos || [], ph: tx("Invoice number", "رقم الفاتورة") }, key: "c", header: tx("Invoices", "الفواتير"), nowrap: true, render: cnt },
    { key: "a", header: tx("Amount", "المبلغ"), w: 130, align: "end", nowrap: true, render: (p) => <Money v={p.amount} /> },
    { key: "s", filter: { get: (p) => p.status, opts: [["ppaid", tx("Successful", "ناجحة")], ["pfailed", tx("Failed", "فاشلة")], ["ppending", tx("Processing", "قيد المعالجة")]].filter(([k]) => t.payments.some((p) => p.status === k)) }, header: tx("Status", "الحالة"), nowrap: true, w: 110, render: (p) => <StatusBadge s={p.status} /> },
  ];
  return <TabList fixed defSort={{ key: "o", dir: "desc" }} items={t.payments} cols={cols} what={["payments", "المدفوعات"]}
    empty={<Empty compact icon="Receipt" title={tx("No payments yet", "لا توجد مدفوعات بعد")} msg={tx("Payments made by this tenant will appear here.", "ستظهر هنا المدفوعات التي يسددها هذا المستأجر.")} />}
    card={(p) => <GCard flat head={<><div className="stack" style={{ flex: 1 }}>{no(p)}<small className="num">{fNum(p.on, lang)}</small></div><StatusBadge s={p.status} /></>}
      facts={[[tx("Amount", "المبلغ"), <Money v={p.amount} />], [tx("Method", "الطريقة"), m(p)], [tx("Invoices", "الفواتير"), cnt(p)]]} />} />;
}

function DocumentsTab({ t, onPreview }) {
  const { tx, lang, toast } = useEnv();
  if (!t.documents.length) return <Empty compact icon="CloudUpload" title={tx("No documents uploaded", "لم تُرفع أي مستندات")} msg={tx("Documents the tenant uploads during registration will appear here.", "ستظهر هنا المستندات التي يرفعها المستأجر أثناء التسجيل.")} />;
  return <div className="docs">{t.documents.map((d) => <div key={d.id} className="doc">
    <button type="button" className="doc-pv" onClick={() => onPreview(d)} aria-label={tx("Preview ", "معاينة ") + d[lang]}><span className="doc-x">{d.ext.toUpperCase()}</span><Icon name={d.ext === "pdf" ? "DocumentText" : "Image"} size={32} /></button>
    <div className="doc-t"><span><b title={d[lang]}>{d[lang]}</b><small className="num">{fDate(d.on, lang)}</small></span>
      <span className="doc-dl"><DS.IconButton name="CloudDownload" size="sm" label={tx("Download", "تنزيل")} onClick={() => toast(tx("Download started", "بدأ التنزيل"), "success", d[lang])} /><small className="num" dir="ltr">{fSize(d.size)}</small></span></div>
  </div>)}</div>;
}
function PreviewModal({ d, onClose }) {
  const { tx, lang, rtl, mode, toast } = useEnv();
  const dr = rtl ? "rtl" : "ltr";
  return <DS.Modal dir={dr} width={640} title={<span className="brand">{d[lang]}</span>} onClose={onClose} className={mode === "mobile" ? "sheet" : undefined}
    footer={<><DS.Button variant="ghost" onClick={onClose} dir={dr}>{tx("Close", "إغلاق")}</DS.Button><DS.Button icon="CloudDownload" onClick={() => { toast(tx("Download started", "بدأ التنزيل"), "success", d[lang]); onClose(); }} dir={dr}>{tx("Download", "تنزيل")}</DS.Button></>}>
    <div className="pv-big"><Icon name={d.ext === "pdf" ? "DocumentText" : "Image"} size={56} /><span className="num">{d.ext.toUpperCase()} · {fSize(d.size)}</span></div>
  </DS.Modal>;
}

function MoreMenu({ items, label }) {
  const ref = React.useRef();
  React.useEffect(() => { const f = (e) => { if (ref.current && ref.current.open && !ref.current.contains(e.target)) ref.current.open = false; }; document.addEventListener("click", f); return () => document.removeEventListener("click", f); }, []);
  return <details className="dd" ref={ref}><summary aria-label={label} title={label}><DS.IconButton name="EllipsisHorizontal" variant="outline" label={label} tabIndex={-1} /></summary>
    <div className="acct-menu">{(Array.isArray(items[0][0]) ? items : [items]).map((g, gi) => <div key={gi} className={"am-g" + (gi ? " bt" : "")}>{g.map(([ic, txt, fn, danger, off, note]) => <button key={txt} type="button" disabled={!!off} title={note || undefined} className={"acct-item" + (danger ? " danger" : "") + (off ? " off" : "")} onClick={() => { if (off) return; ref.current.open = false; fn(); }}><span className={"dd-tile" + (danger ? " err" : "")}><Icon name={ic} size={16} /></span><span className="am-t">{txt}{note && <small>{note}</small>}</span></button>)}</div>)}</div>
  </details>;
}

function DetailsSkeleton() {
  const { mode } = useEnv();
  const m = mode === "mobile";
  return <div aria-busy="true" style={{ display: "contents" }}>
    <div className="phd"><div className="phd-l"><Skel w={56} h={56} r={28} /><div style={{ display: "flex", flexDirection: "column", gap: 10 }}><Skel w={m ? 180 : 300} h={28} r={6} /><Skel w={m ? 140 : 220} h={13} /></div></div>{!m && <div className="phd-a"><Skel w={44} h={44} r={6} /><Skel w={210} h={44} r={6} /><Skel w={120} h={44} r={6} /></div>}</div>
    <StatsSkel />
    <div className="cols">
      <section className="mcol"><div className="wcard"><div className="sk-row" style={{ borderTop: 0, gap: 28, padding: "18px 20px" }}>{[90, 80, 90, 100].map((w, i) => <Skel key={i} w={w} h={14} />)}</div>{[0, 1, 2, 3, 4].map((r) => <div key={r} className="sk-row" style={{ padding: "16px 20px" }}>{[140, 150, 80, 80, 70].map((w, i) => <Skel key={i} w={w} h={12} />)}</div>)}</div></section>
      <aside className="side"><div className="wcard"><div className="card-h"><Skel w={140} h={16} /></div><div style={{ padding: "8px 20px 12px" }}>{[0, 1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="kv"><Skel w={70} h={11} /><Skel w={120} h={12} /></div>)}</div></div></aside>
    </div>
  </div>;
}

function KpiCarousel({ children }) {
  const { tx, mode } = useEnv();
  const ref = React.useRef(); const [i0, setI0] = React.useState(0);
  const items = React.Children.toArray(children).filter(Boolean), n = items.length;
  const on = mode === "mobile" || mode === "tablet", per = mode === "tablet" ? 2 : 1, stops = Math.max(1, n - per + 1);
  if (!on) return <div className="stats">{items}</div>;
  return <>
    <div className={"stats kc"} ref={ref} onScroll={(e) => { const el = e.currentTarget, f = el.firstElementChild, w = (f ? f.offsetWidth : el.clientWidth) + 12 || 1; setI0(Math.min(stops - 1, Math.round(Math.abs(el.scrollLeft) / w))); }}>{items}</div>
    <div className="kc-dots">{Array.from({ length: stops }, (_, i) => i).map((i) => <button key={i} type="button" className={"kc-dot" + (i === i0 ? " on" : "")} aria-label={tx(`Show card ${i + 1}`, `عرض البطاقة ${i + 1}`)} aria-current={i === i0 ? "true" : undefined} onClick={() => { const el = ref.current, c = el && el.children[i]; c && c.scrollIntoView({ behavior: "smooth", block: "nearest", inline: mode === "mobile" ? "center" : "start" }); }} />)}</div>
    <style>{`.stats.kc{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch}.stats.kc::-webkit-scrollbar{display:none}.stats.kc>*{flex:0 0 100%;scroll-snap-align:start;scroll-snap-stop:always;min-width:0;box-sizing:border-box}.is-tablet .stats.kc{margin-inline:-24px;padding-inline:44px;scroll-padding-inline:44px}.is-tablet .stats.kc>*{flex:0 0 calc((100% - 12px) / 2)}.is-mobile .stats.kc{gap:10px;margin-inline:-16px;padding-inline:10%}.is-mobile .stats.kc>*{flex:0 0 100%;scroll-snap-align:center}.kc-dots{display:flex;justify-content:center;gap:6px;margin-top:-4px}.kc-dot{width:8px;height:8px;padding:0;border:0;border-radius:999px;background:var(--border-strong,#c8c4bc);cursor:pointer;transition:width .2s,background .2s}.kc-dot.on{width:20px;background:var(--accent,#bd9a5f)}.kc-dot:focus-visible{outline:2px solid var(--accent,#bd9a5f);outline-offset:2px}`}</style>
  </>;
}
function TenantDetails({ t, state, tab, setTab, onBack, onEdit, onDelete, onRetry, onPreview }) {
  const { tx, lang, rtl, mode, admin, toast } = useEnv();
  const [remindAt, setRemindAt] = React.useState({});
  const [copiedPay, setCopiedPay] = React.useState(false);
  const [payOpen, setPayOpen] = React.useState(false);
  const m = mode === "mobile", d = rtl ? "rtl" : "ltr";
  const name = t ? (lang === "ar" ? t.nameAr : t.nameEn) : "";
  const nav = (k) => { if (k === "home") location.href = "warba/MainAR.dc.html" + (lang === "en" ? "?lang=en" : ""); if (k === "list") onBack(); };
  const crumbs = [{ key: "home", label: tx("Home", "الرئيسية") }, { key: "list", label: tx("Tenants", "المستأجرون") }, { key: "me", label: state === "normal" && t ? name : "…" }];
  let body;
  if (state === "loading") body = <DetailsSkeleton />;
  else if (state === "error") body = <ErrorCard title={tx("We couldn't load this tenant", "تعذّر تحميل بيانات المستأجر")} onRetry={onRetry} extra={<DS.Button variant="ghost" onClick={onBack} dir={d}>{tx("Back to tenants", "العودة إلى المستأجرين")}</DS.Button>} />;
  else {
    const wa = () => window.open(`https://wa.me/965${t.mobile}`, "_blank", "noopener");
    const nm = lang === "ar" ? t.nameAr : t.nameEn;
    const nowT = window.NOW.getTime() + (Date.now() - window.LOADED);
    const sentAt = remindAt[t.id] || t.lastReminder;
    const hrs = sentAt ? Math.max(0, Math.round((nowT - sentAt.getTime()) / 3600000)) : 0;
    const recent = sentAt && nowT - sentAt.getTime() < 24 * 3600000;
    const ago = hrs < 1 ? tx("just now", "قبل قليل") : tx(`${hrs} hour${hrs === 1 ? "" : "s"} ago`, hrs === 1 ? "قبل ساعة" : hrs === 2 ? "قبل ساعتين" : hrs <= 10 ? `قبل ${hrs} ساعات` : `قبل ${hrs} ساعة`);
    const noDue = !(t.due > 0);
    const rNote = noDue ? tx("Nothing due", "لا توجد مبالغ مستحقة") : recent ? tx(`Sent ${ago}`, `أُرسل ${ago}`) : null;
    const remind = () => { setRemindAt((m) => ({ ...m, [t.id]: new Date(nowT) })); toast(tx("Reminder sent", "تم إرسال التذكير"), "success", tx(`WhatsApp reminder sent to ${nm}`, `أُرسل تذكير عبر واتساب إلى ${nm}`)); };
    const sendPay = () => setPayOpen(true);
    const copyLink = () => { setCopiedPay(true); clearTimeout(window.__cpT); window.__cpT = setTimeout(() => setCopiedPay(false), 2000); const u = new URL("Tenant Checkout.html?t=" + t.id, location.href).href; try { navigator.clipboard && navigator.clipboard.writeText(u).catch(() => {}); } catch (e) {} toast(tx("Checkout link copied", "تم نسخ رابط الدفع"), "success", nm); };
    const active = t.contracts.filter((c) => c.active).length;
    const unpaid = t.invoices.filter((v) => v.status === "due" || v.status === "overdue");
    const od = unpaid.filter((v) => v.status === "overdue").length;
    const alt = lang === "ar" ? t.nameEn : t.nameAr;
    const kv = [
      [tx("Mobile", "الهاتف"), <Ltr>{fMobile(t.mobile)}</Ltr>],
      [tx("Email", "البريد الإلكتروني"), t.email ? <span dir="ltr">{t.email}</span> : <span className="muted">{tx("Not provided", "غير مُدخل")}</span>],
      [tx("Civil ID", "الرقم المدني"), <Ltr>{t.civilId}</Ltr>],
      [tx("Address", "العنوان"), t.address[lang]],
      ...(t.sponsor ? [[tx("Sponsor", "الكفيل"), t.sponsor[lang]]] : []),
      [tx("PACI", "الرقم الآلي للعنوان"), t.paci ? <Ltr>{t.paci}</Ltr> : <span className="muted">—</span>],
      ...(admin ? [[tx("Manager", "المدير"), t.manager[lang]]] : []),
    ];
    const tabs = [{ key: "contracts", label: tx("Contracts", "العقود"), count: t.contracts.length }, { key: "invoices", label: tx("Invoices", "الفواتير"), count: t.invoices.length }, { key: "payments", label: tx("Payments", "المدفوعات"), count: t.payments.length }, { key: "documents", label: tx("Documents", "المستندات"), count: t.documents.length }];
    body = <>
      <PageHead lead={<TAvatar t={t} size={56} />}
        title={<span className="htrow">{name}<StatusBadge s={t.status} /></span>}
        sub={<>{t.nat && <span className="phd-nat">{DFLAG[t.nat.en] && <span aria-hidden="true" style={{ fontSize: 16, lineHeight: 1, marginInlineEnd: 6, verticalAlign: "-2px" }}>{DFLAG[t.nat.en]}</span>}{t.nat[lang]}</span>}{t.company && <>{t.nat && " · "}<Icon name="Business" size={14} style={{ verticalAlign: "-2px" }} /> {t.company[lang]}</>}</>}
        actions={<>
          <MoreMenu label={tx("More actions", "إجراءات أخرى")} items={[[["Pencil", tx("Edit tenant", "تعديل بيانات المستأجر"), () => onEdit(t)]], [["Trash", tx("Delete tenant", "حذف المستأجر"), () => onDelete(t), true]]]} />
          <span title={copiedPay ? tx("Copied", "تم النسخ") : tx("Copy payment link", "نسخ رابط الدفع")} style={{ display: "inline-flex" }}><DS.IconButton name={copiedPay ? "Checkmark" : "Link"} variant="outline" className={copiedPay ? "ib-ok" : undefined} label={copiedPay ? tx("Copied", "تم النسخ") : tx("Copy payment link", "نسخ رابط الدفع")} onClick={copyLink} /></span>
          <span title={noDue ? tx("Nothing due to pay", "لا توجد مبالغ مستحقة") : undefined} style={{ display: "inline-flex" }}><DS.Button variant="primary" disabled={noDue} onClick={sendPay} dir={d}><Icon name="WhatsApp" size={18} />{tx("Send payment link", "إرسال رابط الدفع")}</DS.Button></span>
        </>} />
      <KpiCarousel>
        {(() => { const lr = t.invoices.filter((v) => v.type === "rent" && v.status === "paid").sort((x, y) => y.month - x.month)[0]; const lp = lr && t.payments.filter((p) => p.status === "ppaid" && (p.invNos || []).includes(lr.no))[0]; return <AccentStat label={tx("Last month paid", "آخر شهر مدفوع")} value={lr ? MONL[lang][lr.month.getMonth()] : "—"} unit={lr ? String(lr.month.getFullYear()) : ""} icon="Calendar" delta={lp ? tx(`Paid on ${fDate(lp.on, lang)}`, `دُفع في ${fDate(lp.on, lang)}`) : tx("No rent paid yet", "لم يُدفع أي إيجار بعد")} />; })()}
        <DS.StatCard label={tx("Contracts", "العقود")} value={String(active)} unit={tx(`active of ${t.contracts.length}`, `نشطة من ${t.contracts.length}`)} icon="DocumentText" delta={tx(`${active ? "In force today" : "No contract in force"} · since ${MONL[lang][t.contracts[t.contracts.length - 1].start.getMonth()]} ${t.contracts[t.contracts.length - 1].start.getFullYear()}`, `${active ? "سارية اليوم" : "لا يوجد عقد ساري"} · منذ ${MONL[lang][t.contracts[t.contracts.length - 1].start.getMonth()]} ${t.contracts[t.contracts.length - 1].start.getFullYear()}`)} />
        <DS.StatCard label={tx("Amount due", "المبلغ المستحق")} value={kd(t.due)} unit={tx("KD", "د.ك")} icon="Notifications" delta={<>{unpaid.length ? tx(`${unpaid.length} unpaid invoices`, `${unpaid.length} فواتير غير مدفوعة`) : tx("Nothing due", "لا توجد مستحقات")}</>} deltaDir={unpaid.length ? "down" : "up"} />
        
        <StandingCard t={t} />
      </KpiCarousel>
      <div className="cols">
        <section className="mcol"><div className="wcard">
          <div className="card-h tabs-h"><DS.Tabs dir={d} items={tabs} active={tab} onSelect={setTab} style={{ borderBottom: "none" }} /></div>
          <div className="tab-b">
            {tab === "contracts" && <ContractsTab key={t.id} t={t} />}
            {tab === "invoices" && <InvoicesTab key={t.id} t={t} />}
            {tab === "payments" && <PaymentsTab key={t.id} t={t} />}
            {tab === "documents" && <DocumentsTab t={t} onPreview={onPreview} />}
          </div>
        </div></section>
        <aside className="side">
          <div className="wcard">
            <div className="card-h"><h2 className="brand">{tx("Tenant information", "بيانات المستأجر")}</h2><div className="cbtns">
              <button type="button" className="cbtn" onClick={wa} aria-label={tx("WhatsApp", "واتساب")} title={tx("WhatsApp", "واتساب")}><Icon name="WhatsApp" size={18} style={{ color: "#25D366" }} /></button>
              <a className="cbtn" href={`tel:+965${t.mobile}`} aria-label={tx("Call", "اتصال")} title={tx("Call", "اتصال")}><Icon name="Call" size={18} /></a>
            </div></div>
            <div className="kvs">{kv.map(([k, v]) => <div key={k} className="kv"><span>{k}</span><b>{v}</b></div>)}</div>
          </div>
          {t.company && <div className="wcard">
            <div className="card-h"><h2 className="brand">{tx("Company", "الشركة")}</h2><span className="dd-tile"><Icon name="Business" size={16} /></span></div>
            <div className="kvs"><div className="kv"><span>{tx("Name in English", "الاسم بالإنجليزية")}</span><b>{t.company.en}</b></div><div className="kv"><span>{tx("Name in Arabic", "الاسم بالعربية")}</span><b>{t.company.ar}</b></div></div>
          </div>}
        </aside>
      </div>
    </>;
  }
  return <main className="page">
    <TBreadcrumb items={crumbs} onNav={nav} />
    {body}
  {payOpen && t && <PayLinkModal t={t} onClose={() => setPayOpen(false)} />}</main>;
}
Object.assign(window, { TenantDetails, PreviewModal });
