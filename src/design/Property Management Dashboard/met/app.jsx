function MeterApp({ init = {} }) {
  const [lang, setLang] = React.useState(init.lang || "en");
  const [screen, setScreen] = React.useState(init.screen === "bulk" ? "list" : (init.screen || "list"));
  const [bOpen, setBOpen] = React.useState(init.screen === "bulk");
  const [meters, setMeters] = React.useState(() => {
    if (init.state === "empty") return [];
    if (!init.justSaved) return METERS.slice();
    const pick = METERS.filter((y) => y.prop.id === "p1" && y.readings.length >= 2).sort((x, z) => Math.min(...x.units.map((u) => +u.no)) - Math.min(...z.units.map((u) => +u.no))).slice(0, 3).map((y) => y.id);
    return METERS.map((y) => {
      const i = pick.indexOf(y.id);
      if (i < 0) return y;
      const p = y.readings[0], q = y.readings[y.readings.length - 1], days = Math.max(1, Math.round((MNOW - p.date) / 86400000));
      const avg = (p.value - q.value) / Math.max(1, (p.date - q.date) / 86400000), use = Math.max(1, Math.round(avg * days));
      return { ...y, readings: [{ id: "n" + i, date: new Date(MNOW), value: p.value + use, usage: use, fee: [0.75, 0, 1.25][i], photo: false, invoice: null }, ...y.readings] };
    });
  });
  const [state, setState] = React.useState(init.state === "empty" ? "normal" : (init.state || "normal"));
  const [mid, setMid] = React.useState(init.meterId || "m1");
  const [tab, setTab] = React.useState(init.tab || "readings");
  const [bInit, setBInit] = React.useState({ ...init, n: 0 });
  const [modal, setModal] = React.useState(() => init.modal ? { type: init.modal, id: init.meterId || "m1", r: init.photo } : null);
  const L0 = init.lang || "en";
  const [toasts, setToasts] = React.useState(init.toast ? [{ id: 1, title: init.toast[L0][0], tone: init.toast.tone || "success", msg: init.toast[L0][1] }] : []);
  const [w, setW] = React.useState(1440);
  const rootRef = React.useRef(), scRef = React.useRef();
  React.useLayoutEffect(() => { const el = rootRef.current; setW(el.clientWidth); const ro = new ResizeObserver(() => setW(el.clientWidth)); ro.observe(el); return () => ro.disconnect(); }, []);
  window.METERS_BY_ID = React.useMemo(() => Object.fromEntries(meters.map((m) => [m.id, m])), [meters]);
  const mode = w < 640 ? "mobile" : w < 1100 ? "tablet" : "desktop";
  const rtl = lang === "ar";
  const tx = React.useCallback((en, ar) => (rtl ? ar : en), [rtl]);
  const toast = (title, tone = "success", msg) => { const id = Math.random(); setToasts((l) => [...l, { id, title, tone, msg }]); setTimeout(() => setToasts((l) => l.filter((x) => x.id !== id)), 3600); };
  const env = { lang, rtl, mode, tx, scRef, toast, setLang };
  const m = meters.find((x) => x.id === mid);
  const top = () => { if (scRef.current) scRef.current.scrollTop = 0; };
  const fakeLoad = (ms = 700) => { setState("loading"); setTimeout(() => setState("normal"), ms); };
  const open = (x) => { setMid(x.id); setTab("readings"); setScreen("details"); top(); fakeLoad(600); };
  const back = () => { setScreen("list"); top(); setState("normal"); };
  const bulk = (x) => { setBInit({ pre: x && x.id, n: bInit.n + 1 }); setBOpen(true); };
  const fade = (fn) => { const ds = rootRef.current ? rootRef.current.querySelectorAll('[role="dialog"]') : []; if (!ds.length) return fn(); ds.forEach((x) => x.classList.add("m-closing")); setTimeout(fn, 220); };
  const closeM = () => fade(() => setModal(null));
  const closeBulk = () => fade(() => setBOpen(false));
  const onSaved = (x, v) => {
    const pu = PUNITS[v.prop];
    if (!x.id) {
      const nm = { id: "m" + Date.now(), no: v.no.trim(), type: v.type, unit: v.type === "water" ? v.unit : "kWh", prop: MPROPS.find((p) => p.id === v.prop), units: v.units.map((u) => ({ ...pu.find((p) => p.no === u.no), share: parseFloat(u.share) })), readings: [], invoices: [], created: new Date(MNOW) };
      setMeters((l) => [nm, ...l]); closeM(); toast(tx("Meter added", "تمت إضافة العداد"), "success", nm.no); return;
    }
    setMeters((l) => l.map((y) => y.id !== x.id ? y : { ...y, no: v.no.trim(), type: v.type, unit: v.type === "water" ? v.unit : "kWh", prop: MPROPS.find((p) => p.id === v.prop), units: v.units.map((u) => ({ ...pu.find((p) => p.no === u.no), share: parseFloat(u.share) })) }));
    closeM(); toast(tx("Meter updated", "تم تحديث العداد"), "success", v.no.trim());
  };
  const onDeleted = (x) => { setMeters((l) => l.filter((y) => y.id !== x.id)); closeM(); toast(tx("Meter deleted", "تم حذف العداد"), "success", x.no); if (screen === "details") back(); };
  const onBulkDone = (rows, partial) => {
    setMeters((l) => l.map((y) => { const r = rows.find((z) => z.meterId === y.id); if (!r) return y; const v = parseFloat(r.reading), p = last(y); return { ...y, readings: [{ id: "n" + Math.random(), date: new Date(MNOW), value: v, usage: p ? Math.round((v - p.value) * 1000) / 1000 : null, fee: parseFloat(r.fee) || 0, photo: false, invoice: null }, ...y.readings] }; }));
    if (!partial) closeBulk();
  };
  const mm = modal && (modal.type === "add" ? { id: null, no: "", type: "water", unit: "m3", prop: MPROPS[0], units: [] } : meters.find((x) => x.id === modal.id));
  const pr = modal && modal.type === "photo" && mm && (mm.readings.find((r) => r.id === modal.r) || mm.readings.find((r) => r.photo));
  return <Env.Provider value={env}>
    <div ref={rootRef} className={"tn is-" + mode} dir={rtl ? "rtl" : "ltr"} lang={lang} data-device={mode}>
      <div ref={scRef} className="tn-sc">
        <WarbaNav active="meters" lang={lang} base="warba/" device={mode} />
        {screen === "list" && <MetersList meters={meters} state={state} init={init} onOpen={open} onEdit={(x) => setModal({ type: "edit", id: x.id })} onDelete={(x) => setModal({ type: "delete", id: x.id })} onRetry={() => fakeLoad(900)} onBulk={() => bulk()} onAdd={() => setModal({ type: "add" })} />}
        {screen === "details" && <MeterDetails m={m} state={m ? state : "error"} tab={tab} setTab={setTab} onBack={back} onEdit={(x) => setModal({ type: "edit", id: x.id })} onDelete={(x) => setModal({ type: "delete", id: x.id })} onAdd={bulk} onRetry={() => fakeLoad(900)} onPhoto={(r) => setModal({ type: "photo", id: mid, r: r.id })} />}
      </div>
      {bOpen && <BulkReadings key={bInit.n} meters={meters} state="normal" init={bInit} onBack={closeBulk} onDone={onBulkDone} onRetry={() => {}} />}
      {mm && (modal.type === "edit" || modal.type === "edit-saving" || modal.type === "add") && <EditMeterModal m={mm} preset={modal.type === "edit-saving" ? "saving" : null} onClose={() => closeM()} onSaved={onSaved} />}
      {mm && modal.type === "delete" && <DeleteMeterModal m={mm} onClose={() => closeM()} onConfirm={onDeleted} />}
      {pr && <PhotoModal m={mm} r={pr} onClose={() => closeM()} />}
      <style>{`@keyframes mOut{to{opacity:0}}@keyframes mSink{to{opacity:0;transform:translateY(12px) scale(.98)}}@keyframes mDrop{to{transform:translateY(100%)}}.tn [role="dialog"].m-closing{animation:mOut .22s ease forwards!important;pointer-events:none}.tn [role="dialog"].m-closing>*{animation:mSink .22s ease forwards!important}.tn [role="dialog"].m-closing>.sheet{animation:mDrop .22s ease forwards!important}@media (prefers-reduced-motion:reduce){.tn [role="dialog"].m-closing,.tn [role="dialog"].m-closing>*{animation-duration:.01s!important}}`}</style>
      <div className="toasts">{toasts.map((x) => <DS.Toast key={x.id} tone={x.tone} title={x.title} message={x.msg} dir={rtl ? "rtl" : "ltr"} />)}</div>
    </div>
  </Env.Provider>;
}
window.MeterApp = MeterApp;
