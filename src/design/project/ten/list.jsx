const LOADED = window.LOADED || (window.LOADED = Date.now());
function TenantActions({ t, onView }) {
  const { tx, rtl, lang, toast } = useEnv();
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
  return <div className="acts">
    <DS.IconButton name={copied ? "Checkmark" : "Link"} size="sm" className={copied ? "ib-ok" : undefined} label={copied ? tx("Copied", "تم النسخ") : tx("Copy checkout link", "نسخ رابط الدفع")} title={copied ? tx("Copied", "تم النسخ") : tx("Copy checkout link", "نسخ رابط الدفع")} onClick={stop(copy)} />
    <span className="ib-wrap" title={rLabel} onClick={(e) => e.stopPropagation()}><DS.IconButton name="Notifications" size="sm" label={rLabel} disabled={noDue || recent} onClick={stop(remind)} /></span>
    <DS.IconButton name={rtl ? "ChevronBack" : "ChevronForward"} size="sm" label={tx("Tenant details", "تفاصيل المستأجر")} onClick={(e) => { e.stopPropagation(); onView(t); }} />
  </div>;
}
function Who({ t, sub, size = 36 }) {
  const { lang } = useEnv();
  return <div className="who"><DS.Avatar name={t.nameEn} size={size} /><span><b>{lang === "ar" ? t.nameAr : t.nameEn}</b>{sub}</span></div>;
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
  const list = React.useMemo(() => {
    const s = q.trim().toLowerCase().replace(/\s+/g, " "); if (!s) return tenants;
    const d = s.replace(/[\s+]/g, "");
    return tenants.filter((t) => t.nameEn.toLowerCase().includes(s) || t.nameAr.includes(s) || (t.email || "").toLowerCase().includes(s) || (/^\d{2,}$/.test(d) && (t.mobile.includes(d) || t.civilId.includes(d))));
  }, [q, tenants]);
  const inf = useInfinite(list, { startAll: !!init.scrollEnd, forceLoading: !!init.loadingMore });
  React.useEffect(() => { if ((init.scrollEnd || init.loadingMore) && state === "normal") setTimeout(() => { const el = scRef.current; el && (el.scrollTop = el.scrollHeight); }, 60); }, []);
  const nav = (k) => { if (k === "home") location.href = "warba/MainAR.dc.html" + (lang === "en" ? "?lang=en" : ""); };
  const what = ["tenants", "المستأجرين"];
  const tablet = mode === "tablet";
  const noMail = <small>{tx("No email", "لا يوجد بريد")}</small>;
  const mail = (t) => t.email ? <small><span dir="ltr">{t.email}</span></small> : noMail;
  const due = (t) => <Money v={t.due} due dash />;
  const nAct = (t) => t.contracts.filter((c) => c.active).length;
  const nat = (t) => t.nat ? t.nat[lang] : "—";
  const act = { key: "a", header: <span className="sr">{tx("Actions", "الإجراءات")}</span>, align: "end", nowrap: true, w: 1, render: (t) => <TenantActions t={t} onView={onOpen} onEdit={onEdit} onDelete={onDelete} /> };
  const cols = tablet ? [
    { key: "n", header: tx("Tenant", "المستأجر"), render: (t) => <Who t={t} sub={<>{mail(t)}<small>{nat(t)}{admin && <> · {t.manager[lang]}</>}</small></>} /> },
    { key: "k", header: tx("Contracts", "العقود"), nowrap: true, render: (t) => <div className="stack"><span className="num strong">{tx(`${nAct(t)} active`, `${nAct(t)} نشطة`)}</span><small className="num">{tx(`of ${t.contracts.length}`, `من ${t.contracts.length}`)}</small></div> },
    { key: "c", header: tx("Mobile · civil ID", "الهاتف · الرقم المدني"), nowrap: true, render: (t) => <div className="stack"><Ltr>{t.mobile}</Ltr><small><Ltr>{t.civilId}</Ltr></small></div> },
    { key: "d", header: tx("Amount due", "المبلغ المستحق"), align: "end", nowrap: true, render: due },
    { key: "s", header: tx("Status", "الحالة"), nowrap: true, render: (t) => <StatusBadge s={t.status} /> }, act,
  ] : [
    { key: "n", header: tx("Tenant", "المستأجر"), render: (t) => <Who t={t} sub={mail(t)} /> },
    { key: "m", header: tx("Mobile", "الهاتف"), nowrap: true, render: (t) => <Ltr>{t.mobile}</Ltr> },
    { key: "c", header: tx("Civil ID", "الرقم المدني"), nowrap: true, render: (t) => <Ltr>{t.civilId}</Ltr> },
    { key: "nt", header: tx("Nationality", "الجنسية"), nowrap: true, render: nat },
    { key: "ka", header: tx("Active contracts", "العقود النشطة"), align: "end", nowrap: true, render: (t) => <span className="num strong">{nAct(t)}</span> },
    { key: "kt", header: tx("Total contracts", "إجمالي العقود"), align: "end", nowrap: true, render: (t) => <span className="num">{t.contracts.length}</span> },
    ...(admin ? [{ key: "g", header: tx("Manager", "المدير"), nowrap: true, render: (t) => t.manager[lang] }] : []),
    { key: "d", header: tx("Amount due", "المبلغ المستحق"), align: "end", nowrap: true, render: due },
    { key: "s", header: tx("Status", "الحالة"), nowrap: true, render: (t) => <StatusBadge s={t.status} /> }, act,
  ];
  const active = tenants.filter((t) => t.status === "active").length;
  const owing = tenants.filter((t) => t.due > 0);
  const dueSum = owing.reduce((s, t) => s + t.due, 0), odSum = tenants.reduce((s, t) => s + t.overdue, 0);
  const shownDue = inf.shown.reduce((s, t) => s + t.due, 0);
  let body;
  if (state === "loading") body = <ListSkeleton />;
  else if (state === "error") body = <ErrorCard title={tx("We couldn't load your tenants", "تعذّر تحميل المستأجرين")} onRetry={onRetry} />;
  else if (!tenants.length) body = <div className="wcard"><Empty icon="Person" title={tx("No tenants yet", "لا يوجد مستأجرون بعد")} msg={tx("Tenants appear here once they register through your invite link and are linked to one of your contracts.", "يظهر المستأجرون هنا بعد تسجيلهم عبر رابط الدعوة وربطهم بأحد عقودك.")} /></div>;
  else if (!list.length) body = <div className="wcard"><Empty icon="Search" title={tx(`No tenants match “${q}”`, `لا يوجد مستأجرون يطابقون «${q}»`)} msg={tx("Try a different name, mobile, civil ID or email.", "جرّب اسماً أو رقم هاتف أو رقماً مدنياً أو بريداً مختلفاً.")} action={<DS.Button variant="outline" onClick={() => setQ("")} dir={rtl ? "rtl" : "ltr"}>{tx("Clear search", "مسح البحث")}</DS.Button>} /></div>;
  else if (mode === "mobile") body = <div className="pgrid">
    {inf.shown.map((t) => <GCard key={t.id} onClick={() => onOpen(t)}
      head={<><Who t={t} size={40} sub={mail(t)} /><StatusBadge s={t.status} /></>}
      facts={[[tx("Mobile", "الهاتف"), <Ltr>{t.mobile}</Ltr>], [tx("Civil ID", "الرقم المدني"), <Ltr>{t.civilId}</Ltr>], [tx("Nationality", "الجنسية"), nat(t)], [tx("Contracts", "العقود"), <span className="num">{tx(`${nAct(t)} active of ${t.contracts.length}`, `${nAct(t)} نشطة من ${t.contracts.length}`)}</span>], ...(admin ? [[tx("Manager", "المدير"), t.manager[lang]]] : []), [tx("Amount due", "المبلغ المستحق"), due(t)]]} />)}
    <MoreRow inf={inf} what={what} />
  </div>;
  else body = <div className="wcard">
    <WTable cols={cols} rows={inf.shown} onRow={onOpen} />
    <MoreRow inf={inf} what={what} inTable />
    <TFoot inf={inf} right={<span className="num">{tx("Amount due shown:", "إجمالي المستحق المعروض:")} <b className={shownDue > 0 ? "due" : ""}><span dir="ltr">{kd(shownDue)}</span> {tx("KD", "د.ك")}</b></span>} />
  </div>;
  const ready = state === "normal" && tenants.length > 0;
  return <main className="page">
    <TBreadcrumb items={[{ key: "home", label: tx("Home", "الرئيسية") }, { key: "tenants", label: tx("Tenants", "المستأجرون") }]} onNav={nav} />
    <PageHead title={tx("Tenants", "المستأجرون")} sub={state === "normal" ? (tenants.length ? tx(`${tenants.length} tenants linked to your contracts`, `${tenants.length} مستأجراً مرتبطين بعقودك`) : tx("Tenants linked to your contracts", "المستأجرون المرتبطون بعقودك")) : tx("Tenants linked to your contracts", "المستأجرون المرتبطون بعقودك")}  actions={state !== "error" && <DS.Button variant="primary" onClick={() => setInviting(true)} dir={rtl ? "rtl" : "ltr"}><Icon name="WhatsApp" size={18} />{tx("Send signup link", "إرسال رابط التسجيل")}</DS.Button>} />
    {state === "loading" && <StatsSkel />}
    {ready && <div className="stats">
      <AccentStat label={tx("Tenants", "المستأجرون")} value={String(tenants.length)} unit={tx("tenants", "مستأجراً")} icon="Person" delta={tx(`${active} active · ${tenants.length - active} inactive`, `${active} نشط · ${tenants.length - active} غير نشط`)} />
      <DS.StatCard label={tx("Active tenants", "المستأجرون النشطون")} value={String(active)} unit={tx(`of ${tenants.length}`, `من ${tenants.length}`)} icon="CheckmarkCircle" delta={tx("With a contract in force", "لديهم عقد ساري")} deltaDir="up" />
      <DS.StatCard label={tx("Amount due", "المبالغ المستحقة")} value={kd(dueSum)} unit={tx("KD", "د.ك")} icon="Notifications" delta={tx(`${owing.length} tenants owe rent`, `${owing.length} مستأجراً عليهم مبالغ`)} deltaDir="down" />
      <DS.StatCard label={tx("Overdue amount", "المبالغ المتأخرة")} value={kd(odSum)} unit={tx("KD", "د.ك")} icon="Flag" delta={tx("Over 30 days late", "متأخرة أكثر من 30 يوماً")} deltaDir="down" />
    </div>}
    <section className="sec">
      {ready && <div className="tool"><div className="srch"><DS.SearchBox dir={rtl ? "rtl" : "ltr"} value={q} onChange={(e) => setQ(typeof e === "string" ? e : e.target.value)} onClear={() => setQ("")} placeholder={tx("Search by name, mobile, civil ID or email", "ابحث بالاسم أو الهاتف أو الرقم المدني أو البريد")} aria-label={tx("Search tenants", "البحث في المستأجرين")} /></div>
        {q.trim() && <span className="tool-m" aria-live="polite">{tx(`${list.length} of ${tenants.length} match`, `${list.length} من ${tenants.length} مطابق`)}</span>}</div>}
      {body}
    </section>
    {inviting && <InviteModal onClose={() => setInviting(false)} />}
  </main>;
}

function InviteModal({ onClose }) {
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
  return <DS.Modal dir={d} width={520} className={mode === "mobile" ? "sheet" : undefined} title={<span className="brand">{tx("Send signup link", "إرسال رابط التسجيل")}</span>} onClose={busy ? undefined : onClose}
    footer={<><DS.Button variant="ghost" onClick={onClose} disabled={busy} dir={d}>{tx("Cancel", "إلغاء")}</DS.Button><DS.Button variant="primary" loading={busy} onClick={send} dir={d}><Icon name="WhatsApp" size={18} />{busy ? tx("Sending…", "جارٍ الإرسال…") : tx("Send on WhatsApp", "إرسال عبر واتساب")}</DS.Button></>}>
    <form className="inv-f" noValidate onSubmit={(e) => { e.preventDefault(); send(); }}>
      <p className="help">{tx("The new tenant gets a link to the signup form. Once they register, they are linked to your account and appear in your tenants.", "يصل المستأجر الجديد رابط نموذج التسجيل. بعد تسجيله يُربط بحسابك ويظهر ضمن مستأجريك.")}</p>
      <DS.Input id="inv-mob" dir={d} label={tx("Tenant's WhatsApp number", "رقم واتساب المستأجر")} required type="tel" inputMode="numeric" size="lg" autoComplete="tel-national" placeholder={hit ? hit.ex : ""} prefix={<CcPrefix cc={cc} onCc={(v) => { setCc(v); const h = ccFind(v); if (h && mob.length > h.n) setMob(mob.slice(0, h.n)); }} disabled={busy} />} value={fmtPh(mob)} onChange={(e) => setMob(e.target.value.replace(/\D/g, "").slice(0, max))} onBlur={() => setTouched(true)} error={(touched && err) || undefined} hint={tx("We'll send the signup link to this number on WhatsApp", "سنرسل رابط التسجيل إلى هذا الرقم عبر واتساب")} disabled={busy} />
      <div className="inv-l"><span className="ov">{tx("Or copy the link", "أو انسخ الرابط")}</span>
        <div className="inv-row"><span className="inv-url" dir="ltr" title={link}>{link}</span><DS.Button variant="outline" size="sm" icon={copied ? "Checkmark" : "Link"} onClick={copy} dir={d}>{copied ? tx("Copied", "تم النسخ") : tx("Copy", "نسخ")}</DS.Button></div>
      </div>
    </form>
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
Object.assign(window, { TenantsList, DeleteModal, Who });
