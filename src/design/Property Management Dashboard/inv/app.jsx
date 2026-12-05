const Q = new URLSearchParams(location.search);
const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "scenario": "overdue",
  "dark": false,
  "delivery": false,
  "multiContract": false,
  "loading": false,
  "device": "desktop"
}/*EDITMODE-END*/;

function useViewportW() {
  const [w, setW] = React.useState(window.innerWidth);
  React.useEffect(() => { const h = () => setW(window.innerWidth); window.addEventListener("resize", h); return () => window.removeEventListener("resize", h); }, []);
  return w;
}
function recomputeStatus(sc) {
  const status = sc.status === "cancelled" ? "cancelled" : sc.payment ? "paid" : sc.invoice.due < sc.now ? "overdue" : "upcoming";
  return { ...sc, status };
}

function Toasts({ list }) {
  return <div className="toasts">{list.map((t) => <DS.Toast key={t.id} tone={t.tone} title={t.title} message={t.msg} dir="rtl" />)}</div>;
}

function Skeleton({ phone }) {
  const block = (rows, h = 180) => <DS.Card padding={28} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
    <div style={{ display: "flex", gap: 12, alignItems: "center" }}><Skel w={32} h={32} r={8} /><Skel w={140} h={16} /></div>
    {Array.from({ length: rows }).map((_, i) => <div key={i} style={{ display: "flex", justifyContent: "space-between" }}><Skel w={110} h={12} /><Skel w={90 + (i % 3) * 30} h={12} /></div>)}
  </DS.Card>;
  return <main className="page" aria-busy="true">
    {!phone && <Skel w={180} h={12} />}
    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 24, gap: 20 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}><Skel w={phone ? 220 : 320} h={34} r={6} /><div style={{ display: "flex", gap: 8 }}><Skel w={72} h={24} r={2} /><Skel w={56} h={24} r={2} /></div></div>
      {!phone && <div style={{ display: "flex", gap: 10 }}><Skel w={40} h={44} r={6} /><Skel w={96} h={44} r={6} /><Skel w={140} h={44} r={6} /></div>}
    </div>
    <div style={{ marginTop: 28, display: "flex", flexDirection: "column", gap: 10 }}><Skel w={90} h={12} /><Skel w={phone ? 200 : 280} h={52} r={6} /></div>
    <div className="grid">
      <div className="col">{block(3)}<DS.Card padding={28} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}><Skel w={32} h={32} r={8} /><Skel w={120} h={16} /></div>
        <div className="stats">{[0, 1, 2, 3].map((i) => <Skel key={i} h={92} r={14} />)}</div>
        {[0, 1, 2, 3].map((i) => <div key={i} style={{ display: "flex", gap: 16 }}><Skel w={36} h={36} r={18} style={{ flex: "none" }} /><div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8, paddingTop: 4 }}><Skel w="45%" h={14} /><Skel w="70%" h={12} /></div></div>)}
      </DS.Card></div>
      <div className="col">{block(5)}{block(4)}</div>
    </div>
  </main>;
}

function Closeup() {
  const sc = getScenario("overdue");
  const n = sc.events.find((e) => e.type === "notif" && e.state === "sent");
  const r = sc.events.find((e) => e.type === "reminder" && e.read);
  const f = sc.events.find((e) => e.type === "notif" && e.state === "failed");
  const col = (label, on) => <div className="cu-col">
    <div className="grp-l" style={{ marginTop: 0 }}>{label}</div>
    <DS.Card padding={24}><div className="tml" style={{ marginTop: 0 }}>{[n, r, f].map((e, i) => <EventRow key={e.id} e={e} sc={sc} delivery={on} last={i === 2} />)}</div></DS.Card>
  </div>;
  return <main className="page cu">{col("مع بيانات التسليم والقراءة (ميزة لاحقة)", true)}{col("بدون بيانات التسليم (الوضع الحالي)", false)}</main>;
}

function App() {
  const [t, setTweak] = useTweaks({ ...TWEAK_DEFAULTS, ...(Q.get("s") ? { scenario: Q.get("s") } : {}), ...(Q.get("theme") === "dark" ? { dark: true } : {}), ...(Q.get("delivery") ? { delivery: true } : {}), ...(Q.get("multi") ? { multiContract: true } : {}), ...(Q.get("device") ? { device: Q.get("device") } : {}) });
  const vw = useViewportW();
  const forced = Q.get("forcephone") ? "mobile" : t.device;
  const mode = forced === "mobile" ? "phone" : forced === "tablet" ? "tablet" : vw < 760 ? "phone" : vw < 1100 ? "tablet" : "desktop";
  const phone = mode === "phone";
  const devW = forced === "mobile" && vw > 430 ? 390 : forced === "tablet" && vw > 880 ? 834 : null;
  React.useEffect(() => { document.documentElement.classList.toggle("dev-frame", !!devW); document.documentElement.style.setProperty("--dw", devW ? devW + "px" : "100vw"); }, [devW]);
  const view = Q.get("view");
  const [sc, setSc] = React.useState(() => getScenario(t.scenario));
  const [modal, setModal] = React.useState(Q.get("modal"));
  const [toasts, setToasts] = React.useState([]);
  const [stuck, setStuck] = React.useState(false);
  const headRef = React.useRef();
  React.useEffect(() => { setSc(getScenario(t.scenario)); }, [t.scenario]);
  React.useEffect(() => { document.documentElement.setAttribute("data-theme", t.dark ? "dark" : "light"); }, [t.dark]);
  React.useEffect(() => {
    const h = () => { const el = headRef.current; if (el) setStuck(el.getBoundingClientRect().bottom < 0); };
    window.addEventListener("scroll", h, { passive: true }); h(); return () => window.removeEventListener("scroll", h);
  }, [view, t.loading]);
  React.useEffect(() => {
    const target = Q.get("scroll"); if (!target) return;
    setTimeout(() => { const el = document.getElementById(target); el && window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 24 }); }, 300);
  }, []);
  const toast = (title, tone = "success", msg) => { const id = Math.random(); setToasts((l) => [...l, { id, title, tone, msg }]); setTimeout(() => setToasts((l) => l.filter((x) => x.id !== id)), 2800); };
  const push = (e) => setSc((s) => ({ ...s, events: [...s.events, { id: "x" + Date.now(), t: new Date(s.now.getTime() + 60000), fresh: true, ...e }] }));
  const ME = "خالد عبدالله";
  const toastRef = React.useRef(() => {});
  toastRef.current = toast;
  const acts = useActions(sc, setModal, Q.get("tip"), (...x) => toastRef.current(...x));
  const scrollToPay = () => { const el = document.getElementById("pay"); el && window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - (phone ? 70 : 80), behavior: "smooth" }); };

  if (view === "closeup") return <Closeup />;

  const onSave = ({ changes, next, notify }) => {
    setSc((s) => recomputeStatus({ ...s, invoice: { ...s.invoice, ...next } }));
    push({ type: "edit", actor: ME, changes });
    if (notify) push({ type: "notif", actor: ME, channel: sc.contract.notify, to: sc.tenant.mobile, state: "sent" });
    setModal(null); toast("حُفظت التعديلات", "success", notify ? "أُرسل إشعار بالتعديل إلى المستأجر." : null);
  };
  const onCancel = (reason) => { setSc((s) => ({ ...s, status: "cancelled" })); push({ type: "cancelled", actor: ME, reason }); setModal(null); toast("أُلغيت الفاتورة", "success", "عُكس القيد المحاسبي."); };
  const onReactivate = () => { setSc((s) => recomputeStatus({ ...s, status: "x" })); push({ type: "reactivated", actor: ME }); setModal(null); toast("أُعيد تفعيل الفاتورة"); };
  const onSent = (ch) => { push({ type: "reminder", actor: ME, channel: ch, to: ch === "email" ? sc.tenant.email : null, state: "sent", others: sc.recent.filter((r) => r.status === "overdue").length }); setModal(null); toast("أُرسل التذكير", "success", "يمكن إرسال التذكير التالي بعد 24 ساعة."); };
  const onResend = (e) => { push({ type: "notif", actor: ME, channel: e.channel, to: e.to, state: "sent" }); toast("أُعيد إرسال الإشعار"); };

  const loading = t.loading || view === "skeleton";
  const filter = Q.get("filter") || "all";
  let d = 0; const nd = () => (d += 60);
  const details = <InvoiceDetailsCard key="d" sc={sc} delay={nd()} />;
  const pay = sc.payment && <PaymentCard key="p" sc={sc} toast={toast} delay={nd()} />;
  const tracker = <Tracker key={"t" + sc.key} sc={sc} initialFilter={filter} delivery={t.delivery} onShowPayment={scrollToPay} onResend={onResend} delay={nd()} phone={phone} />;
  const audit = <AuditCard key="au" sc={sc} delay={nd()} onShowPayment={scrollToPay} />;
  const att = <AttachmentsCard key="a" sc={sc} toast={toast} delay={nd()} />;
  const contract = <ContractCard key="c" sc={sc} delay={nd()} />;
  const tenant = <TenantCard key="te" sc={sc} toast={toast} multi={t.multiContract} delay={nd()} />;
  const recent = <RecentCard key="r" sc={sc} toast={toast} delay={nd()} />;

  return <div key={mode} className={"is-" + mode} style={devW ? { maxWidth: devW, margin: "0 auto", background: "var(--bg-page)", minHeight: "100vh", boxShadow: "0 0 0 1px var(--border-hairline), var(--shadow-md)" } : null}>
    <AppNav phone={phone} dark={t.dark} mode={mode} />
    {loading ? <Skeleton phone={phone} /> : <>
      <StickyBar sc={sc} acts={phone ? {} : acts} show={stuck} />
      <main className="page">
        <InvoiceHeader sc={sc} acts={acts} open={setModal} toast={toast} phone={phone} headRef={headRef} />
        {phone || mode === "tablet" ? <div className="col" style={{ marginTop: phone ? 28 : 32 }}>{details}{pay}{att}{tracker}{contract}{tenant}{recent}{audit}</div> :
          <div className="grid"><div className="col">{details}{pay}{att}{tracker}{audit}</div><aside className="col">{contract}{tenant}{recent}</aside></div>}
      </main>
      {phone && <MobileBar sc={sc} acts={acts} open={setModal} toast={toast} />}
    </>}
    {!loading && modal === "edit" && <EditModal sc={sc} phone={phone} invalid={Q.get("invalid")} onClose={() => setModal(null)} onSave={onSave} />}
    {!loading && modal === "cancel" && <CancelModal sc={sc} phone={phone} onClose={() => setModal(null)} onConfirm={onCancel} />}
    {!loading && modal === "reactivate" && <ReactivateModal sc={sc} phone={phone} onClose={() => setModal(null)} onConfirm={onReactivate} />}
    {!loading && modal === "receipt" && sc.payment && <ReceiptModal sc={sc} phone={phone} toast={toast} onClose={() => setModal(null)} />}
    {!loading && modal === "receipt-print" && sc.payment && <ReceiptPrint sc={sc} onDone={() => setModal(null)} />}
    {!loading && modal === "receipt-dl" && sc.payment && <ReceiptDownload sc={sc} toast={toast} onDone={() => setModal(null)} />}
    {!loading && modal === "remind" && <ReminderModal sc={sc} phone={phone} onClose={() => setModal(null)} onSent={onSent} />}
    <Toasts list={toasts} />
    <TweaksPanel>
      <TweakSection label="الحالة" />
      <TweakSelect label="السيناريو" value={t.scenario} onChange={(v) => setTweak("scenario", v)} options={[{ value: "overdue", label: "متأخرة" }, { value: "paid", label: "مدفوعة — أبل باي (3 فواتير)" }, { value: "paid-knet", label: "مدفوعة — كي نت" }, { value: "paid-cash", label: "مدفوعة — نقداً" }, { value: "upcoming", label: "قادمة (التذكير مقفل)" }, { value: "cancelled", label: "ملغاة" }, { value: "new", label: "جديدة (حالات فارغة)" }]} />
      <TweakToggle label="تحميل (هيكل)" value={t.loading} onChange={(v) => setTweak("loading", v)} />
      <TweakSection label="العرض" />
      <TweakRadio label="الجهاز" value={t.device} onChange={(v) => setTweak("device", v)} options={[{ value: "desktop", label: "مكتب" }, { value: "tablet", label: "لوحي" }, { value: "mobile", label: "هاتف" }]} />
      <TweakToggle label="الوضع الداكن" value={t.dark} onChange={(v) => setTweak("dark", v)} />
      <TweakToggle label="للمستأجر أكثر من عقد" value={t.multiContract} onChange={(v) => setTweak("multiContract", v)} />
    </TweaksPanel>
  </div>;
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
