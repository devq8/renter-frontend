const LOADED = window.LOADED || (window.LOADED = Date.now());
function TenantActions({ t, onView, onEdit, onDelete }) {
  const { tx, rtl, lang, toast, mode } = useEnv();
  const nm = lang === "ar" ? t.nameAr : t.nameEn;
  const stop = (f) => (e) => { e.stopPropagation(); f(); };
  const [copied, setCopied] = React.useState(false);
  const tm = React.useRef();
  React.useEffect(() => () => clearTimeout(tm.current), []);
  const copy = () => { const u = new URL("Tenant Checkout.html?t=" + t.id, location.href).href; try { navigator.clipboard && navigator.clipboard.writeText(u).catch(() => {}); } catch (e) {} setCopied(true); clearTimeout(tm.current); tm.current = setTimeout(() => setCopied(false), 2000); toast(tx("Checkout link copied", "تم نسخ رابط الدفع"), "success", nm); };
  const [sentAt, setSentAt] = React.useState(t.lastReminder || null);
  const recent = sentAt && (NOW.getTime() + (Date.now() - LOADED) - sentAt.getTime()) < 24 * 3600000;
  const hrs = sentAt ? Math.max(0, Math.round((NOW.getTime() + (Date.now() - LOADED) - sentAt.getTime()) / 3600000)) : 0;
  const ago = hrs < 1 ? tx("just now", "قبل قليل") : tx(`${hrs} hour${hrs === 1 ? "" : "s"} ago`, hrs === 1 ? "قبل ساعة" : hrs === 2 ? "قبل ساعتين" : hrs <= 10 ? `قبل ${hrs} ساعات` : `قبل ${hrs} ساعة`);
  const remind = () => { setSentAt(new Date(NOW.getTime() + (Date.now() - LOADED))); toast(tx("Reminder sent", "تم إرسال التذكير"), "success", tx(`WhatsApp reminder sent to ${nm}`, `أُرسل تذكير عبر واتساب إلى ${nm}`)); };
  const noDue = !(t.due > 0);
  const rLabel = noDue ? tx("Nothing due to remind", "لا توجد مبالغ للتذكير") : recent ? tx(`Reminder sent ${ago}. You can send another after 24 hours.`, `أُرسل تذكير ${ago}. يمكنك إرسال تذكير آخر بعد 24 ساعة.`) : tx("Send a reminder", "إرسال تذكير");
  const editDel = [{ icon: "Pencil", label: tx("Edit tenant", "تعديل المستأجر"), on: () => onEdit && onEdit(t) }, { sep: true }, { icon: "Trash", label: tx("Delete tenant", "حذف المستأجر"), danger: true, on: () => onDelete && onDelete(t) }];
  if (mode === "tablet") return <div className="acts"><RowMenu items={[{ icon: "Link", label: tx("Copy checkout link", "نسخ رابط الدفع"), on: copy }, { icon: "Notifications", label: noDue || recent ? rLabel : tx("Send a reminder", "إرسال تذكير"), disabled: noDue || recent, on: remind }, ...editDel]} /></div>;
  return <div className="acts">
    <DS.IconButton name={copied ? "Checkmark" : "Link"} size="sm" className={copied ? "ib-ok" : undefined} label={copied ? tx("Copied", "تم النسخ") : tx("Copy checkout link", "نسخ رابط الدفع")} title={copied ? tx("Copied", "تم النسخ") : tx("Copy checkout link", "نسخ رابط الدفع")} onClick={stop(copy)} />
    <span className="ib-wrap" title={rLabel} onClick={(e) => e.stopPropagation()}><DS.IconButton name="Notifications" size="sm" label={rLabel} disabled={noDue || recent} onClick={stop(remind)} /></span>
    <RowMenu items={[{ icon: "Pencil", label: tx("Edit tenant", "تعديل المستأجر"), on: () => onEdit && onEdit(t) }, { sep: true }, { icon: "Trash", label: tx("Delete tenant", "حذف المستأجر"), danger: true, on: () => onDelete && onDelete(t) }]} />
  </div>;
}
function RowMenu({ items }) {
  const { tx, rtl } = useEnv();
  const [pos, setPos] = React.useState(null);
  const btn = React.useRef(), pop = React.useRef();
  React.useEffect(() => {
    if (!pos) return;
    const close = (e) => { if (e && e.target && ((pop.current && pop.current.contains(e.target)) || (btn.current && btn.current.contains(e.target)))) return; setPos(null); };
    const key = (e) => { if (e.key === "Escape") setPos(null); };
    document.addEventListener("pointerdown", close, true); document.addEventListener("scroll", close, true); document.addEventListener("keydown", key);
    const f = pop.current && pop.current.querySelector("button"); f && f.focus();
    return () => { document.removeEventListener("pointerdown", close, true); document.removeEventListener("scroll", close, true); document.removeEventListener("keydown", key); };
  }, [pos]);
  const toggle = (e) => { e.stopPropagation(); if (pos) { setPos(null); return; } const r = btn.current.getBoundingClientRect(), w = 200, vw = document.documentElement.clientWidth; setPos({ top: r.bottom + 6, left: Math.max(8, Math.min(rtl ? r.left : r.right - w, vw - w - 8)), width: w }); };
  return <span className="rm" onClick={(e) => e.stopPropagation()}>
    <button ref={btn} type="button" className={"rm-b" + (pos ? " on" : "")} aria-haspopup="menu" aria-expanded={!!pos} aria-label={tx("Options", "خيارات")} title={tx("Options", "خيارات")} onClick={toggle}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" /></svg>
    </button>
    {pos && ReactDOM.createPortal(<div ref={pop} className="rm-pop" role="menu" dir={rtl ? "rtl" : "ltr"} style={pos}>
      {items.map((it, i) => it.sep ? <div key={i} className="rm-div" /> : <button key={i} type="button" role="menuitem" className={"rm-o" + (it.danger ? " danger" : "")} disabled={!!it.disabled} onClick={(e) => { e.stopPropagation(); if (it.disabled) return; setPos(null); it.on(); }}><Icon name={it.icon} size={16} /><span>{it.label}</span></button>)}
    </div>, document.body)}
    <style>{`.rm-b{display:flex;align-items:center;justify-content:center;width:32px;height:32px;border:0;border-radius:8px;background:none;color:var(--text-muted);cursor:pointer}.rm-b:hover,.rm-b.on{background:var(--bg-page);color:var(--text-strong)}.rm-b:focus-visible{outline:3px solid var(--ring-focus,rgba(189,154,95,.35))}.rm-pop{position:fixed;z-index:1000;display:flex;flex-direction:column;padding:6px;background:var(--surface-card);border:1px solid var(--border-hairline);border-radius:10px;box-shadow:var(--shadow-lg);font-family:inherit;box-sizing:border-box}.rm-o{display:flex;align-items:center;gap:10px;min-height:40px;padding:0 10px;border:0;border-radius:6px;background:none;font:inherit;font-size:14px;font-weight:500;color:var(--text-body);cursor:pointer;text-align:start}.rm-o:hover,.rm-o:focus-visible{background:var(--bg-page);outline:none}.rm-o.danger{color:var(--error,#b42318)}.rm-o:disabled{color:var(--text-muted);cursor:default;background:none;white-space:normal;line-height:1.4;padding-block:8px}.rm-div{height:1px;background:var(--border-hairline);margin:4px 0}`}</style>
  </span>;
}
function tInitials(t, lang) {
  const ar = lang === "ar", w = String((ar ? t.nameAr : t.nameEn) || "").trim().split(/\s+/).filter(Boolean);
  if (!w.length) return "";
  const first = w[0], fam = w.length > 1 ? w[w.length - 1] : "";
  const clean = ar ? fam.replace(/^ال(?=.{2,})/, "") : fam.replace(/^al[-\s]?(?=.{2,})/i, "");
  const a = [...first][0] || "", b = [...clean][0] || "";
  return ar ? (b ? a + "\u200C" + b : a) : (a + b).toUpperCase();
}
function TAvatar({ t, size = 36 }) {
  const { lang } = useEnv();
  return <span aria-hidden="true" style={{ width: size, height: size, flex: "none", borderRadius: "50%", background: "var(--accent-soft)", color: "var(--accent-press)", display: "inline-flex", alignItems: "center", justifyContent: "center", overflow: "hidden", fontFamily: "var(--font-sans)", fontWeight: "var(--weight-bold)", fontSize: Math.round(size * 0.38), letterSpacing: "0.01em", lineHeight: 1 }}>{tInitials(t, lang)}</span>;
}
function Who({ t, sub, size = 36 }) {
  const { lang } = useEnv();
  return <div className="who"><TAvatar t={t} size={size} /><span><b>{lang === "ar" ? t.nameAr : t.nameEn}</b>{sub}</span></div>;
}

function ListSkeleton() {
  const { mode } = useEnv();
  if (mode === "mobile") return <div className="pgrid" aria-busy="true">{[0, 1, 2].map((i) => <div key={i} className="gcard">
    <div className="gc-h"><Skel w={40} h={40} r={20} /><div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}><Skel w="60%" h={14} /><Skel w="80%" h={11} /></div></div>
    <div className="gc-b">{[0, 1, 2, 3].map((k) => <div key={k} className="fact" style={{ gap: 8 }}><Skel w={60} h={9} /><Skel w={100} h={13} /></div>)}</div>
  </div>)}</div>;
  const cols = mode === "tablet" ? [200, 120, 90, 70, 100] : [240, 100, 120, 120, 100, 70, 100];
  return <div className="wcard" aria-busy="true">
    <div className="sk-row" style={{ borderTop: 0 }}>{cols.map((w, i) => <Skel key={i} w={w * 0.4} h={10} />)}</div>
    {Array.from({ length: 8 }).map((_, r) => <div key={r} className="sk-row">{cols.map((w, i) => i === 0 ? <div key={i} style={{ display: "flex", gap: 10, alignItems: "center", width: w }}><Skel w={36} h={36} r={18} /><div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 7 }}><Skel w="75%" h={12} /><Skel w="90%" h={10} /></div></div> : <Skel key={i} w={w * (0.55 + ((r + i) % 3) * 0.15)} h={12} />)}</div>)}
    <div className="tfoot"><Skel w={120} h={10} /><Skel w={160} h={10} /></div>
  </div>;
}

function TenantsList({ tenants, state, init, onOpen, onEdit, onDelete, onRetry }) {
  const { tx, mode, lang, rtl, scRef, admin } = useEnv();
  const [q, setQ] = React.useState(init.q || "");
  const [inviting, setInviting] = React.useState(init.modal === "invite");
  const kcRef = React.useRef(); const [kci, setKci] = React.useState(0);
  const kcOn = mode === "mobile" || mode === "tablet", kcPer = mode === "tablet" ? 2 : 1, kcPages = 4 - kcPer + 1;
  const [cf, setCf] = React.useState({});
  const onFilter = (k, v) => setCf((o) => ({ ...o, [k]: v }));
  const list = React.useMemo(() => {
    const dg = (v) => String(v || "").replace(/\D/g, "");
    const fnt = cf.nt || "", fn = (cf.n || "").trim().toLowerCase().replace(/\s+/g, " "), fm = dg(cf.m), fc = dg(cf.c), fmc = dg(cf.mc);
    const base = tenants.filter((t) => (!fn || t.nameEn.toLowerCase().includes(fn) || t.nameAr.includes(fn) || (dg(fn).length >= 2 && dg(t.civilId).includes(dg(fn)))) && (!fm || dg(t.mobile).includes(fm)) && (!fc || dg(t.civilId).includes(fc)) && (!fmc || dg(t.mobile).includes(fmc) || dg(t.civilId).includes(fmc)) && (!fnt || (t.nat ? t.nat[lang] : "—") === fnt) && (!cf.s || t.status === cf.s));
    const s = q.trim().toLowerCase().replace(/\s+/g, " "); if (!s) return base;
    const d = s.replace(/[\s+]/g, "");
    return base.filter((t) => t.nameEn.toLowerCase().includes(s) || t.nameAr.includes(s) || (t.email || "").toLowerCase().includes(s) || (/^\d{2,}$/.test(d) && (t.mobile.includes(d) || t.civilId.includes(d))));
  }, [q, tenants, cf, lang]);
  const [sort, setSort] = React.useState(null);
  const onSort = (k) => setSort((o) => o && o.key === k ? (o.dir === "desc" ? { key: k, dir: "asc" } : null) : { key: k, dir: "desc" });
  const sorted = React.useMemo(() => {
    const nm = (t) => (lang === "ar" ? t.nameAr : t.nameEn) || "";
    const abc = list.slice().sort((a, b) => nm(a).localeCompare(nm(b), lang === "ar" ? "ar" : "en", { sensitivity: "base" }));
    if (!sort) return abc;
    const val = { ka: (t) => t.contracts.filter((c) => c.active).length, kt: (t) => t.contracts.length, r: (t) => t.contracts.filter((c) => c.active).reduce((a, c) => a + (c.rent || 0), 0), d: (t) => t.due || 0 }[sort.key];
    if (!val) return abc;
    return abc.sort((a, b) => (sort.dir === "asc" ? 1 : -1) * (val(a) - val(b)));
  }, [list, sort, lang]);
  const inf = useInfinite(sorted, { startAll: !!init.scrollEnd, forceLoading: !!init.loadingMore });
  React.useEffect(() => { if ((init.scrollEnd || init.loadingMore) && state === "normal") setTimeout(() => { const el = scRef.current; el && (el.scrollTop = el.scrollHeight); }, 60); }, []);
  const nav = (k) => { if (k === "home") location.href = "warba/MainAR.dc.html" + (lang === "en" ? "?lang=en" : ""); };
  const what = ["tenants", "المستأجرين"];
  const tablet = mode === "tablet";
  const noMail = <small>{tx("No email", "لا يوجد بريد")}</small>;
  const civ = (t) => <small className="num"><Ltr>{t.civilId}</Ltr></small>;
  const mail = (t) => t.email ? <small><span dir="ltr">{t.email}</span></small> : noMail;
  const due = (t) => <Money v={t.due} due dash />;
  const nAct = (t) => t.contracts.filter((c) => c.active).length;
  const nat = (t) => t.nat ? t.nat[lang] : "—";
  const FLAG = { Kuwaiti: "🇰🇼", Indian: "🇮🇳", Filipino: "🇵🇭", Egyptian: "🇪🇬", Pakistani: "🇵🇰", Lebanese: "🇱🇧", Syrian: "🇸🇾", Jordanian: "🇯🇴", Saudi: "🇸🇦", Bangladeshi: "🇧🇩", "Sri Lankan": "🇱🇰", Nepali: "🇳🇵" };
  const natF = (t) => t.nat ? <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>{FLAG[t.nat.en] && <span aria-hidden="true" style={{ fontSize: 16, lineHeight: 1 }}>{FLAG[t.nat.en]}</span>}{t.nat[lang]}</span> : "—";
  const act = { key: "a", header: <span className="sr">{tx("Actions", "الإجراءات")}</span>, align: "end", nowrap: true, w: 1, render: (t) => <TenantActions t={t} onView={onOpen} onEdit={onEdit} onDelete={onDelete} /> };
  const cols = tablet ? [
    { key: "n", header: tx("Tenant", "المستأجر"), search: { text: true, ph: tx("Name or civil ID", "الاسم أو الرقم المدني") }, render: (t) => <Who t={t} sub={<>{civ(t)}<small>{natF(t)}{admin && <> · {t.manager[lang]}</>}</small></>} /> },
    { key: "k", header: tx("Contracts", "العقود"), nowrap: true, render: (t) => <div className="stack"><span className="num strong">{tx(`${nAct(t)} active`, `${nAct(t)} نشطة`)}</span><small className="num">{tx(`of ${t.contracts.length}`, `من ${t.contracts.length}`)}</small></div> },
    { key: "mc", header: tx("Mobile", "الهاتف"), search: { ph: tx("Mobile number", "رقم الهاتف") }, nowrap: true, render: (t) => <Ltr>{t.mobile}</Ltr> },
    { key: "d", header: tx("Amount due", "المبلغ المستحق"), sort: true, align: "end", nowrap: true, render: due },
    { key: "s", header: tx("Status", "الحالة"), filter: { opts: [...new Set(tenants.map((t) => t.status))].map((k) => [k, ({ active: tx("Active", "نشط"), inactive: tx("Inactive", "غير نشط"), expired: tx("Expired", "منتهٍ") })[k] || k]) }, nowrap: true, render: (t) => <StatusBadge s={t.status} /> }, act,
  ] : [
    { key: "n", header: tx("Tenant", "المستأجر"), search: { text: true, ph: tx("Name or civil ID", "الاسم أو الرقم المدني") }, render: (t) => <Who t={t} sub={civ(t)} /> },
    { key: "m", header: tx("Mobile", "الهاتف"), search: { ph: tx("Mobile number", "رقم الهاتف") }, nowrap: true, render: (t) => <Ltr>{t.mobile}</Ltr> },
    { key: "nt", header: tx("Nationality", "الجنسية"), filter: { opts: [...new Set(tenants.map(nat))].sort((a, b) => a.localeCompare(b, lang)).map((v) => [v, v]) }, nowrap: true, render: natF },
    { key: "ka", header: tx("Active contracts", "العقود النشطة"), sort: true, align: "end", nowrap: true, render: (t) => <span className="num strong">{nAct(t)}</span> },
    { key: "kt", header: tx("Total contracts", "إجمالي العقود"), sort: true, align: "end", nowrap: true, render: (t) => <span className="num">{t.contracts.length}</span> },
    { key: "r", header: tx("Total monthly rent", "إجمالي الإيجار الشهري"), sort: true, align: "end", nowrap: true, render: (t) => <Money v={t.contracts.filter((c) => c.active).reduce((a, c) => a + (c.rent || 0), 0)} dash /> },
    ...(admin ? [{ key: "g", header: tx("Manager", "المدير"), nowrap: true, render: (t) => t.manager[lang] }] : []),
    { key: "d", header: tx("Amount due", "المبلغ المستحق"), sort: true, align: "end", nowrap: true, render: due },
    { key: "s", header: tx("Status", "الحالة"), filter: { opts: [...new Set(tenants.map((t) => t.status))].map((k) => [k, ({ active: tx("Active", "نشط"), inactive: tx("Inactive", "غير نشط"), expired: tx("Expired", "منتهٍ") })[k] || k]) }, nowrap: true, render: (t) => <StatusBadge s={t.status} /> }, act,
  ];
  const COLW = tablet ? { k: 92, mc: 130, d: 120, s: 100, a: 52 } : { m: 140, nt: 120, ka: 120, kt: 120, r: 160, g: 130, d: 140, s: 120, a: 132 };
  const active = tenants.filter((t) => t.status === "active").length;
  const owing = tenants.filter((t) => t.due > 0);
  const dueSum = owing.reduce((s, t) => s + t.due, 0), odSum = tenants.reduce((s, t) => s + t.overdue, 0);
  const shownDue = inf.shown.reduce((s, t) => s + t.due, 0);
  let body;
  if (state === "loading") body = <ListSkeleton />;
  else if (state === "error") body = <ErrorCard title={tx("We couldn't load your tenants", "تعذّر تحميل المستأجرين")} onRetry={onRetry} />;
  else if (!tenants.length) body = <div className="wcard"><Empty icon="Person" title={tx("No tenants yet", "لا يوجد مستأجرون بعد")} msg={tx("Tenants appear here once they register through your invite link and are linked to one of your contracts.", "يظهر المستأجرون هنا بعد تسجيلهم عبر رابط الدعوة وربطهم بأحد عقودك.")} /></div>;
  else if (!list.length && !Object.values(cf).some((v) => v)) body = <div className="wcard"><Empty icon="Search" title={tx(`No tenants match “${q}”`, `لا يوجد مستأجرون يطابقون «${q}»`)} msg={tx("Try a different name, mobile, civil ID or email.", "جرّب اسماً أو رقم هاتف أو رقماً مدنياً أو بريداً مختلفاً.")} action={<DS.Button variant="outline" onClick={() => setQ("")} dir={rtl ? "rtl" : "ltr"}>{tx("Clear search", "مسح البحث")}</DS.Button>} /></div>;
  else if (mode === "mobile") body = <div className="pgrid">
    {inf.shown.map((t) => <GCard key={t.id} onClick={() => onOpen(t)}
      head={<><Who t={t} size={40} sub={mail(t)} /><StatusBadge s={t.status} /></>}
      facts={[[tx("Mobile", "الهاتف"), <Ltr>{t.mobile}</Ltr>], [tx("Civil ID", "الرقم المدني"), <Ltr>{t.civilId}</Ltr>], [tx("Nationality", "الجنسية"), natF(t)], [tx("Contracts", "العقود"), <span className="num">{tx(`${nAct(t)} active of ${t.contracts.length}`, `${nAct(t)} نشطة من ${t.contracts.length}`)}</span>], ...(admin ? [[tx("Manager", "المدير"), t.manager[lang]]] : []), [tx("Amount due", "المبلغ المستحق"), due(t)]]} />)}
    <MoreRow inf={inf} what={what} />
  </div>;
  else body = <div className="wcard">
    <WTable className="wt-fix" cols={cols.map((c) => ({ ...c, w: COLW[c.key] }))} rows={inf.shown} onRow={onOpen} filters={cf} onFilter={onFilter} sort={sort} onSort={onSort} />
    <style>{`.wt.wt-fix{table-layout:fixed;width:100%}.is-tablet .wt.wt-fix{min-width:700px}.wt.wt-fix td{overflow:hidden;text-overflow:ellipsis}.wt.wt-fix th{white-space:nowrap}`}</style>
    <MoreRow inf={inf} what={what} inTable />
    {(() => { const rentOf = (t) => t.contracts.filter((c) => c.active).reduce((a, c) => a + (c.rent || 0), 0);
      const SUM = { r: inf.shown.reduce((a, t) => a + rentOf(t), 0), d: shownDue };
      const first = Math.max(1, cols.findIndex((c) => c.key in SUM));
      return <div className="wt-s"><table className="wt wt-fix tf-tbl"><colgroup>{cols.map((c) => <col key={c.key} style={{ width: COLW[c.key] }} />)}</colgroup><tbody><tr>
        <td colSpan={first}><span className="tf-m">{tx(`Showing ${Math.min(inf.shown.length, inf.total)} of ${inf.total} ${inf.total === 1 ? "tenant" : "tenants"}`, `عرض ${Math.min(inf.shown.length, inf.total)} من ${inf.total} مستأجر`)}{inf.done && <span className="tf-done"><Icon name="CheckmarkCircle" size={14} />{tx("All loaded", "تم تحميل الكل")}</span>}</span></td>
        {cols.slice(first).map((c) => <td key={c.key} style={{ textAlign: c.align === "end" ? "end" : "start" }}>{c.key in SUM ? <span className="num tf-amt"><b className={c.key === "d" && SUM.d > 0 ? "due" : ""}><span dir="ltr">{kd(SUM[c.key])}</span> {tx("KD", "د.ك")}</b></span> : null}</td>)}
      </tr></tbody></table></div>; })()}
    <style>{`.tf-tbl td{background:var(--surface-sunken);border-bottom:0;border-top:1px solid var(--border-hairline);font-size:13px;color:var(--text-muted);padding-block:12px;white-space:nowrap;overflow:visible!important}.tf-tbl .tf-m{display:inline-flex;align-items:center;gap:10px;flex-wrap:nowrap;white-space:nowrap}.tf-tbl .tf-done{white-space:nowrap}.tf-tbl .tf-amt b{white-space:nowrap}.tf-tbl .tf-done{display:inline-flex;align-items:center;gap:4px}.tf-tbl .tf-row{display:flex;align-items:center;justify-content:space-between;gap:16px;min-width:0}.tf-tbl .tf-lbl{white-space:nowrap;flex-shrink:0}.tf-tbl .tf-m{min-width:0}.tf-tbl td:first-child{padding-inline-end:8px}.tf-tbl td.tf-d{padding-inline-start:4px}.tf-tbl .tf-amt{display:inline-flex;align-items:center}.tf-tbl .tf-amt b{color:var(--text-strong);font-size:14px}.tf-tbl .tf-amt b.due{color:var(--error)}`}</style>
  </div>;
  const ready = state === "normal" && tenants.length > 0;
  return <main className="page">
    <TBreadcrumb items={[{ key: "home", label: tx("Home", "الرئيسية") }, { key: "tenants", label: tx("Tenants", "المستأجرون") }]} onNav={nav} />
    <PageHead title={tx("Tenants", "المستأجرون")} sub={state === "normal" ? (tenants.length ? tx(`${tenants.length} tenants linked to your contracts`, `${tenants.length} مستأجراً مرتبطين بعقودك`) : tx("Tenants linked to your contracts", "المستأجرون المرتبطون بعقودك")) : tx("Tenants linked to your contracts", "المستأجرون المرتبطون بعقودك")}  actions={state !== "error" && (mode === "mobile" ? <><button type="button" className="phd-ico" onClick={() => setInviting(true)} aria-label={tx("Send signup link", "إرسال رابط التسجيل")} title={tx("Send signup link", "إرسال رابط التسجيل")}><Icon name="WhatsApp" size={20} /></button><style>{`.is-mobile .phd:has(.phd-ico){flex-wrap:nowrap;align-items:center}.is-mobile .phd-a:has(.phd-ico){width:auto;flex:0 0 auto;margin-inline-start:auto}.phd-ico{display:flex;align-items:center;justify-content:center;width:44px;height:44px;flex:0 0 auto!important;border:0;border-radius:var(--radius-md,8px);background:var(--accent,#bd9a5f);color:#fff;cursor:pointer;box-shadow:var(--shadow-sm)}.phd-ico:hover{background:var(--accent-press,#a9863f)}.phd-ico:focus-visible{outline:3px solid var(--ring-focus,rgba(189,154,95,.35));outline-offset:2px}`}</style></> : <DS.Button variant="primary" onClick={() => setInviting(true)} dir={rtl ? "rtl" : "ltr"}><Icon name="WhatsApp" size={18} />{tx("Send signup link", "إرسال رابط التسجيل")}</DS.Button>)} />
    {state === "loading" && <StatsSkel />}
    {ready && <div className={"stats" + (kcOn ? " kc" : "")} ref={kcRef} onScroll={kcOn ? (e) => { const el = e.currentTarget, f = el.firstElementChild, w = (f ? f.offsetWidth : el.clientWidth) + 12 || 1; setKci(Math.min(kcPages - 1, Math.round(Math.abs(el.scrollLeft) / w))); } : undefined}>
      <AccentStat label={tx("Tenants", "المستأجرون")} value={String(tenants.length)} unit={tx("tenants", "مستأجراً")} icon="Person" delta={tx(`${active} active · ${tenants.length - active} inactive`, `${active} نشط · ${tenants.length - active} غير نشط`)} />
      <DS.StatCard label={tx("Active tenants", "المستأجرون النشطون")} value={String(active)} unit={tx(`of ${tenants.length}`, `من ${tenants.length}`)} icon="CheckmarkCircle" delta={tx("With a contract in force", "لديهم عقد ساري")} deltaDir="up" />
      <DS.StatCard label={tx("Amount due", "المبالغ المستحقة")} value={kd(dueSum)} unit={tx("KD", "د.ك")} icon="Notifications" delta={tx(`${owing.length} tenants owe rent`, `${owing.length} مستأجراً عليهم مبالغ`)} deltaDir="down" />
      <DS.StatCard label={tx("Overdue amount", "المبالغ المتأخرة")} value={kd(odSum)} unit={tx("KD", "د.ك")} icon="Flag" delta={tx("Over 30 days late", "متأخرة أكثر من 30 يوماً")} deltaDir="down" />
    </div>}
    {ready && kcOn && <div className="kc-dots">{Array.from({ length: kcPages }, (_, i) => i).map((i) => <button key={i} type="button" className={"kc-dot" + (i === kci ? " on" : "")} aria-label={tx(`Show card ${i + 1}`, `عرض البطاقة ${i + 1}`)} aria-current={i === kci ? "true" : undefined} onClick={() => { const el = kcRef.current, c = el && el.children[i]; c && c.scrollIntoView({ behavior: "smooth", block: "nearest", inline: mode === "mobile" ? "center" : "start" }); }} />)}</div>}
    {ready && kcOn && <style>{`.stats.kc{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch}.stats.kc::-webkit-scrollbar{display:none}.stats.kc>*{flex:0 0 100%;scroll-snap-align:start;scroll-snap-stop:always;min-width:0;box-sizing:border-box}.is-tablet .stats.kc{margin-inline:-24px;padding-inline:44px;scroll-padding-inline:44px}.is-tablet .stats.kc>*{flex:0 0 calc((100% - 12px) / 2)}.is-mobile .stats.kc{gap:10px;margin-inline:-16px;padding-inline:10%}.is-mobile .stats.kc>*{flex:0 0 100%;scroll-snap-align:center}.kc-dots{display:flex;justify-content:center;gap:6px;margin-top:-4px}.kc-dot{width:8px;height:8px;padding:0;border:0;border-radius:999px;background:var(--border-strong,#c8c4bc);cursor:pointer;transition:width .2s,background .2s}.kc-dot.on{width:20px;background:var(--accent,#bd9a5f)}.kc-dot:focus-visible{outline:2px solid var(--accent,#bd9a5f);outline-offset:2px}`}</style>}
    <section className="sec">
      {ready && mode === "mobile" && <div className="tool"><div className="srch"><DS.SearchBox dir={rtl ? "rtl" : "ltr"} value={q} onChange={(e) => setQ(typeof e === "string" ? e : e.target.value)} onClear={() => setQ("")} placeholder={tx("Search by name, mobile, civil ID or email", "ابحث بالاسم أو الهاتف أو الرقم المدني أو البريد")} aria-label={tx("Search tenants", "البحث في المستأجرين")} /></div>
        {q.trim() && <span className="tool-m" aria-live="polite">{tx(`${list.length} of ${tenants.length} match`, `${list.length} من ${tenants.length} مطابق`)}</span>}</div>}
      {body}
    </section>
    {inviting && <InviteModal onClose={() => setInviting(false)} />}
  </main>;
}

function InviteModal({ onClose: onCloseRaw }) {
  const [closing, setClosing] = React.useState(false);
  const onClose = () => { if (closing) return; setClosing(true); setTimeout(onCloseRaw, 220); };
  const { tx, rtl, mode, toast } = useEnv();
  const d = rtl ? "rtl" : "ltr";
  const link = "https://wuc.com.kw/signup/tenant/oGljRy";
  const [mob, setMob] = React.useState("");
  const [cc, setCc] = React.useState("+965");
  const hit = ccFind(cc), max = hit ? hit.n : 12;
  const [touched, setTouched] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const err = ccPhoneErr(mob, cc, tx);
  const copy = () => { try { navigator.clipboard && navigator.clipboard.writeText(link).catch(() => {}); } catch (e) {} setCopied(true); setTimeout(() => setCopied(false), 2000); };
  const send = () => { setTouched(true); if (err) return; setBusy(true); setTimeout(() => { onClose(); toast(tx("Signup link sent", "تم إرسال رابط التسجيل"), "success", tx(`Sent on WhatsApp to ${cc} ${mob}`, `أُرسل عبر واتساب إلى ‎${cc} ${mob}`)); }, 900); };
  return <DS.Modal dir={d} width={520} className={(mode === "mobile" ? "sheet " : "") + "inv-m" + (closing ? " inv-closing" : "")} title={<span className="brand">{tx("Send signup link", "إرسال رابط التسجيل")}</span>} onClose={busy ? undefined : onClose}
    footer={<><DS.Button variant="ghost" onClick={onClose} disabled={busy} dir={d}>{tx("Cancel", "إلغاء")}</DS.Button><DS.Button variant="primary" loading={busy} onClick={send} dir={d}><Icon name="WhatsApp" size={18} />{busy ? tx("Sending…", "جارٍ الإرسال…") : tx("Send on WhatsApp", "إرسال عبر واتساب")}</DS.Button></>}>
    <form className="inv-f" noValidate onSubmit={(e) => { e.preventDefault(); send(); }}>
      <p className="help">{tx("The new tenant gets a link to the signup form. Once they register, they are linked to your account and appear in your tenants.", "يصل المستأجر الجديد رابط نموذج التسجيل. بعد تسجيله يُربط بحسابك ويظهر ضمن مستأجريك.")}</p>
      <DS.Input id="inv-mob" dir={d} label={tx("Tenant's WhatsApp number", "رقم واتساب المستأجر")} required type="tel" inputMode="numeric" size="lg" autoComplete="tel-national" placeholder={hit ? hit.ex : ""} prefix={<CcPrefix cc={cc} onCc={(v) => { setCc(v); const h = ccFind(v); if (h && mob.length > h.n) setMob(mob.slice(0, h.n)); }} disabled={busy} />} value={fmtPh(mob)} onChange={(e) => setMob(e.target.value.replace(/\D/g, "").slice(0, max))} onBlur={() => setTouched(true)} error={(touched && err) || undefined} hint={tx("We'll send the signup link to this number on WhatsApp", "سنرسل رابط التسجيل إلى هذا الرقم عبر واتساب")} disabled={busy} />
      <div className="inv-l"><span className="ov">{tx("Or copy the link", "أو انسخ الرابط")}</span>
        <div className="inv-row"><span className="inv-url" dir="ltr" title={link}>{link}</span><DS.Button variant="outline" size="sm" icon={copied ? "Checkmark" : "Link"} onClick={copy} dir={d}>{copied ? tx("Copied", "تم النسخ") : tx("Copy", "نسخ")}</DS.Button></div>
      </div>
    </form>
  <style>{`@keyframes invOut{to{opacity:0}}@keyframes invSink{to{opacity:0;transform:translateY(12px) scale(.98)}}[role="dialog"]:has(>.inv-closing){animation:invOut .22s var(--ease-standard,ease) forwards!important;pointer-events:none}.inv-m.inv-closing{animation:invSink .22s var(--ease-standard,ease) forwards!important}@media (prefers-reduced-motion:reduce){[role="dialog"]:has(>.inv-closing),.inv-m.inv-closing{animation-duration:.01s!important}}`}</style>
  </DS.Modal>;
}
function DeleteModal({ t, onClose, onConfirm }) {
  const { tx, rtl } = useEnv();
  const [busy, setBusy] = React.useState(false);
  const go = () => { setBusy(true); setTimeout(() => onConfirm(t), 900); };
  const d = rtl ? "rtl" : "ltr";
  return <DS.Modal dir={d} width={480} title={<span className="brand">{tx("Delete this tenant?", "حذف هذا المستأجر؟")}</span>} onClose={busy ? undefined : onClose}
    footer={<><DS.Button variant="ghost" onClick={onClose} disabled={busy} dir={d}>{tx("Cancel", "إلغاء")}</DS.Button><DS.Button variant="danger" icon="Trash" loading={busy} onClick={go} dir={d}>{busy ? tx("Deleting…", "جارٍ الحذف…") : tx("Delete tenant", "حذف المستأجر")}</DS.Button></>}>
    <div className="del-b"><span className="dd-tile err"><Icon name="Trash" size={18} /></span>
      <p>{tx(<>You are about to delete <b>{t.nameEn}</b>. Their profile, contact details and uploaded documents will be removed from your tenants. This cannot be undone.</>, <>أنت على وشك حذف <b>{t.nameAr}</b>. ستُزال بياناته ومعلومات التواصل والمستندات المرفوعة من قائمة المستأجرين. لا يمكن التراجع عن هذا الإجراء.</>)}</p>
    </div>
  </DS.Modal>;
}
Object.assign(window, { TenantsList, DeleteModal, Who, TAvatar, tInitials });
