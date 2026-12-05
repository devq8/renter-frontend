function TenantApp({ init = {} }) {
  const [lang, setLang] = React.useState(init.lang || "en");
  const [screen, setScreen] = React.useState(init.screen || "list");
  const admin = init.role === "admin";
  const [tenants, setTenants] = React.useState(() => init.state === "empty" ? [] : admin ? TENANTS.slice() : TENANTS.filter((x) => x.manager.en === MANAGERS[0].en));
  const [state, setState] = React.useState(init.state === "empty" ? "normal" : (init.state || "normal"));
  const [tid, setTid] = React.useState(() => { const id = init.tenantId || "t1"; return admin || (TENANTS.find((x) => x.id === id) || {}).manager?.en === MANAGERS[0].en ? id : (TENANTS.find((x) => x.manager.en === MANAGERS[0].en) || {}).id; });
  const [tab, setTab] = React.useState(init.tab || "contracts");
  const [modal, setModal] = React.useState(() => init.modal ? { type: init.modal, id: init.tenantId || "t1", doc: init.doc } : null);
  const [toasts, setToasts] = React.useState(init.toast ? [{ id: 1, title: init.toast[init.lang || "en"][0], tone: "success", msg: init.toast[init.lang || "en"][1] }] : []);
  const [w, setW] = React.useState(1440);
  const rootRef = React.useRef(), scRef = React.useRef();
  React.useLayoutEffect(() => {
    const el = rootRef.current; setW(el.clientWidth);
    const ro = new ResizeObserver(() => setW(el.clientWidth)); ro.observe(el); return () => ro.disconnect();
  }, []);
  const mode = w < 640 ? "mobile" : w < 1100 ? "tablet" : "desktop";
  const rtl = lang === "ar";
  const tx = React.useCallback((en, ar) => (rtl ? ar : en), [rtl]);
  const toast = (title, tone = "success", msg) => { const id = Math.random(); setToasts((l) => [...l, { id, title, tone, msg }]); setTimeout(() => setToasts((l) => l.filter((x) => x.id !== id)), 3200); };
  const env = { lang, rtl, mode, tx, scRef, toast, setLang, admin };
  const t = tenants.find((x) => x.id === tid);
  const top = () => { if (scRef.current) scRef.current.scrollTop = 0; };
  const fakeLoad = (ms = 700) => { setState("loading"); setTimeout(() => setState("normal"), ms); };
  const open = (x) => { setTid(x.id); setTab("contracts"); setScreen("details"); top(); fakeLoad(600); };
  const back = () => { setScreen("list"); top(); setState("normal"); };
  const onSaved = (x, v) => {
    setTenants((l) => l.map((y) => y.id !== x.id ? y : { ...y, nameEn: v.nameEn.trim(), nameAr: v.nameAr.trim(), mobile: v.mobile, email: v.email, civilId: v.civilId, paci: v.paci, address: { en: v.addressEn.trim(), ar: v.addressAr.trim() }, sponsor: v.sponsorEn.trim() ? { en: v.sponsorEn.trim(), ar: v.sponsorAr.trim() } : null, docs: v.docs.map((f) => ({ ...f, nameAr: f.nameAr || f.name, isNew: false })) }));
    setModal(null); toast(tx("Tenant updated", "تم تحديث بيانات المستأجر"));
  };
  const onDeleted = (x) => { setTenants((l) => l.filter((y) => y.id !== x.id)); setModal(null); toast(tx("Tenant deleted", "تم حذف المستأجر"), "success", lang === "ar" ? x.nameAr : x.nameEn); if (screen === "details") back(); };
  const mt = modal && tenants.find((x) => x.id === modal.id);
  const doc = modal && modal.type === "preview" && t && (t.documents.find((d) => d.id === modal.doc) || t.documents[0]);
  return <Env.Provider value={env}>
    <div ref={rootRef} className={"tn is-" + mode} dir={rtl ? "rtl" : "ltr"} lang={lang} data-device={mode}>
      <div ref={scRef} className="tn-sc">
        {screen === "register" ? <Register key={lang} init={init} /> : <>
          <WarbaNav active="tenants" lang={lang} base="warba/" device={mode} />
          {screen === "list" && <TenantsList tenants={tenants} state={state} init={init} onOpen={open} onEdit={(x) => setModal({ type: "edit", id: x.id })} onDelete={(x) => setModal({ type: "delete", id: x.id })} onRetry={() => fakeLoad(900)} />}
          {screen === "details" && <TenantDetails t={t} state={t ? state : "error"} tab={tab} setTab={setTab} onBack={back} onEdit={(x) => setModal({ type: "edit", id: x.id })} onDelete={(x) => setModal({ type: "delete", id: x.id })} onRetry={() => fakeLoad(900)} onPreview={(d) => setModal({ type: "preview", id: tid, doc: d.id })} />}
        </>}
      </div>
      {mt && (modal.type === "edit" || modal.type === "edit-errors" || modal.type === "edit-saving") && <EditTenantModal t={mt} preset={modal.type === "edit-errors" ? "errors" : modal.type === "edit-saving" ? "saving" : null} onClose={() => setModal(null)} onSaved={onSaved} />}
      {mt && modal.type === "delete" && <DeleteModal t={mt} onClose={() => setModal(null)} onConfirm={onDeleted} />}
      {doc && <PreviewModal d={doc} onClose={() => setModal(null)} />}
      <div className="toasts">{toasts.map((x) => <DS.Toast key={x.id} tone={x.tone} title={x.title} message={x.msg} dir={rtl ? "rtl" : "ltr"} />)}</div>
    </div>
  </Env.Provider>;
}
window.TenantApp = TenantApp;
