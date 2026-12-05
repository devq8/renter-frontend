const CO_TWEAKS = /*EDITMODE-BEGIN*/{
  "lang": "Arabic",
  "scenario": "Normal",
  "applePay": true,
  "outcome": "Success",
  "device": "Auto"
}/*EDITMODE-END*/;
const CO_SCN = { Normal: 'normal', Loading: 'loading', Submitting: 'submitting', 'Nothing to pay': 'empty', Blocked: 'blocked', 'Paid (result)': 'success', 'Failed (result)': 'failed', 'Gateway error': 'error', 'No history': 'nohistory' };
const coQs = new URLSearchParams(location.search);
const CO_FRAME = coQs.get('frame') === '1';
const CO_DEV = { Desktop: 1440, Tablet: 768, Mobile: 375 };
function CoStage({ w, src }) {
  const [vp, setVp] = React.useState({ w: window.innerWidth, h: window.innerHeight });
  React.useEffect(() => { const f = () => setVp({ w: window.innerWidth, h: window.innerHeight }); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  const pad = 24, s = Math.min(1, (vp.w - pad * 2) / w), h = (vp.h - pad * 2) / s;
  return (
    <div className="co-stage">
      <div style={{ width: w * s, height: h * s }}>
        <iframe key={src} src={src} title="Preview" style={{ width: w, height: h, transform: 'scale(' + s + ')', transformOrigin: '0 0' }}></iframe>
      </div>
    </div>
  );
}
const coMk = (i) => i.due.slice(0, 7);
const coAll = () => CO_CONTRACTS.flatMap((c) => c.invoices);
const coSetLang = (en) => { const h = document.documentElement; h.lang = en ? 'en' : 'ar'; h.dir = en ? 'ltr' : 'rtl'; };

function coMakeResult(ok, method, invs, seed) {
  const items = invs.map((i) => ({ c: CO_CONTRACTS.find((c) => c.invoices.includes(i)).id, title: [i.kind, i.kind === 'rent' ? i.from.slice(0, 7) : i.issued.slice(0, 7)], no: i.no, amount: i.amount, meter: i.meter, range: [i.from, i.to], desc: i.kind === 'rent' && i.descEn ? [i.descAr, i.descEn] : null }));
  const discount = invs.reduce((s, i) => s + (i.discount || 0), 0), amount = items.reduce((s, i) => s + i.amount, 0) - discount;
  return { ok, method, at: '2026-11-26T14:32', amount, discount, items, status: ok ? 'CAPTURED' : 'FAILED', trackId: String(7731024 + seed), ...coRefs(seed) };
}

function CoApp() {
  const [tw, setTweak] = useTweaks(CO_TWEAKS);
  const urlS = coQs.get('s');
  const scn = urlS || CO_SCN[tw.scenario] || 'normal';
  const applePay = coQs.get('apple') ? coQs.get('apple') === '1' : tw.applePay;
  const outcome = coQs.get('out') || tw.outcome;
  const en = coQs.get('lang') ? coQs.get('lang') === 'en' : tw.lang === 'English';
  coSetLang(en);
  React.useEffect(() => { document.title = en ? 'Checkout · Warba United Co.' : 'الدفع · وربة المتحدة العقارية'; }, [en]);

  const init = () => {
    const paid = new Set(), hist = scn === 'nohistory' ? [] : [...CO_HISTORY];
    let result = null;
    if (scn === 'empty') coAll().forEach((i) => paid.add(i.id));
    if (scn === 'success') { const inv = coAll().filter((i) => ['i1', 'i2', 'i3'].includes(i.id)); inv.forEach((i) => paid.add(i.id)); result = coMakeResult(true, 'knet', inv, 80); hist.unshift(result); }
    if (scn === 'failed') { result = coMakeResult(false, 'knet', coAll(), 79); hist.unshift(result); }
    return { paid, hist, result, sel: new Set(coAll().filter((i) => !paid.has(i.id)).map((i) => i.id)) };
  };
  const [st, setSt] = React.useState(init);
  const [tab, setTab] = React.useState(coQs.get('tab') === 'history' ? 'history' : 'checkout');
  const [busy, setBusy] = React.useState(scn === 'submitting' ? 'knet' : null);
  const [toast, setToast] = React.useState(scn === 'error');
  const [warn, setWarn] = React.useState(false);
  const [rcpt, setRcpt] = React.useState(() => { const r = coQs.get('receipt'); if (!r) return st.result || null; return st.hist.find((x) => x.paymentNo === r) || st.hist[+r - 1] || st.hist[0]; });
  const [page, setPage] = React.useState(1);
  const openRcpt = (p, from) => { setRcFrom(from || 'history'); const u = new URL(location.href); if (from !== 'checkout') u.searchParams.set('tab', 'history'); u.searchParams.set('receipt', p.paymentNo); history.pushState({ rc: p.paymentNo }, '', u); setRcpt(p); };
  const closeRcpt = () => { setTab(rcFrom); if (history.state && history.state.rc) history.back(); else { const u = new URL(location.href); u.searchParams.delete('receipt'); history.replaceState(null, '', u); setRcpt(null); } };
  React.useEffect(() => { const f = () => { const no = new URLSearchParams(location.search).get('receipt'); setRcpt(no ? st.hist.find((x) => x.paymentNo === no) || null : null); }; window.addEventListener('popstate', f); return () => window.removeEventListener('popstate', f); }, [st.hist]);
  const [sheet, setSheet] = React.useState(coQs.get('sheet') === '1');
  const [tnOpen, setTnOpen] = React.useState(false);
  const [rcFrom, setRcFrom] = React.useState(st.result && !coQs.get('receipt') ? 'checkout' : 'history');
  const coFirst = React.useRef(true);
  React.useEffect(() => { if (coFirst.current) { coFirst.current = false; return; } const s0 = init(); setSt(s0); setRcpt(s0.result || null); setRcFrom('checkout'); setBusy(scn === 'submitting' ? 'knet' : null); setToast(scn === 'error'); setWarn(false); setPage(1); }, [scn]);
  React.useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(false), 6000); return () => clearTimeout(t); }, [toast]);

  const blocked = scn === 'blocked', loading = scn === 'loading';
  const contracts = CO_CONTRACTS.map((c) => ({ ...c, invoices: c.invoices.filter((i) => !st.paid.has(i.id)).sort((a, b) => a.due.localeCompare(b.due)) })).filter((c) => c.invoices.reduce((s, i) => s + i.amount, 0) > 0);
  const open = contracts.flatMap((c) => c.invoices), picked = open.filter((i) => st.sel.has(i.id));
  const sub = picked.reduce((s, i) => s + i.amount, 0), discount = picked.reduce((s, i) => s + (i.discount || 0), 0), total = sub - discount;
  const none = !contracts.length;
  const groups = contracts.map((c) => { const p = c.invoices.filter((i) => st.sel.has(i.id)); return { id: c.id, no: c.no, name: t2(c.propAr, c.propEn) + ' · ' + c.unit, n: p.length, amt: p.reduce((s, i) => s + i.amount, 0) }; });
  const apple = applePay && total < CO_MF_THRESHOLD;
  const payOff = loading || total <= 0 || blocked || none;

  const toggle = (inv) => {
    const c = contracts.find((x) => x.invoices.includes(inv)); if (!c || !c.flexible || blocked) return;
    const on = st.sel.has(inv.id), n = new Set(st.sel);
    c.invoices.forEach((j) => { if (!on && coMk(j) <= coMk(inv)) n.add(j.id); if (on && coMk(j) >= coMk(inv)) n.delete(j.id); });
    setSt({ ...st, sel: n }); setWarn(false);
  };
  const top = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const pay = (method) => {
    if (busy) return;
    if (total <= 0) return setWarn(true);
    setBusy(method); setToast(false);
    setTimeout(() => {
      setBusy(null);
      if (outcome === 'Error') return setToast(true);
      const ok = outcome === 'Success', r = coMakeResult(ok, method, picked, 81 + st.hist.length);
      const paid = new Set(st.paid); if (ok) picked.forEach((i) => paid.add(i.id));
      setSt({ ...st, paid, result: r, hist: [r, ...st.hist] }); setSheet(false); openRcpt(r, 'checkout');
    }, 1600);
  };
  const retry = () => { setTab('checkout'); setTimeout(() => { const el = document.querySelector('.co-ct'); el && window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 140, behavior: 'smooth' }); }, 30); };

  const Notice = () => blocked ? <CD.Alert tone="danger" title={t2('الدفع موقوف', 'Payment is on hold')}>{t2(CO_BLOCK_MSG.ar, CO_BLOCK_MSG.en)}</CD.Alert>
    : none ? <CD.Alert tone="success">{t2('لا توجد فواتير مستحقة عليك.', 'You have no invoices to pay.')}</CD.Alert>
    : <CD.Alert tone="info">{t2('اختر الفواتير التي تريد دفعها.', 'Select the invoices you want to pay.')}</CD.Alert>;
  const count = <span>{t2('تم اختيار', 'Selected')} <CoLtr>{picked.length}</CoLtr> {t2('من', 'of')} <CoLtr>{open.length}</CoLtr> {t2('فواتير', 'invoices')}</span>;
  const warnEl = (warn || (total <= 0 && !none && !blocked)) && <p className="co-warn" role="alert"><CD.Icon name="InformationCircle" size={15}></CD.Icon>{t2('اختر فاتورة واحدة على الأقل.', 'Select at least one invoice.')}</p>;

  const panelEl = (
      <TweaksPanel>
        <TweakSection label="View"></TweakSection>
        <TweakSelect label="Device" value={tw.device} options={['Auto', 'Desktop', 'Tablet', 'Mobile']} onChange={(v) => setTweak('device', v)}></TweakSelect>
        <TweakSection label="Content"></TweakSection>
        <TweakRadio label="Language" value={tw.lang} options={['Arabic', 'English']} onChange={(v) => setTweak('lang', v)}></TweakRadio>
        <TweakSelect label="State" value={tw.scenario} options={Object.keys(CO_SCN)} onChange={(v) => setTweak('scenario', v)}></TweakSelect>
        <TweakSection label="Payment"></TweakSection>
        <TweakToggle label="Device supports Apple Pay" value={tw.applePay} onChange={(v) => setTweak('applePay', v)}></TweakToggle>
        <TweakRadio label="Gateway response" value={tw.outcome} options={['Success', 'Failed', 'Error']} onChange={(v) => setTweak('outcome', v)}></TweakRadio>
      </TweaksPanel>
  );
  const staged = !CO_FRAME && tw.device !== 'Auto';
  let stageSrc = '';
  if (staged) { const q = new URLSearchParams({ frame: '1', lang: en ? 'en' : 'ar', s: scn, apple: applePay ? '1' : '0', out: outcome }); if (coQs.get('tab')) q.set('tab', coQs.get('tab')); stageSrc = location.pathname + '?' + q.toString(); }
  return (
    <React.Fragment>
      {staged ? <CoStage w={CO_DEV[tw.device]} src={stageSrc}></CoStage> : <React.Fragment>
      <header className="co-hd">
        <div className="co-wrap co-hd-in">
          <img className="co-logo" src={en ? 'warba/ds/warba/assets/logos/logo-en-color-h.png' : 'warba/assets/cfee962543d9a603722b7f484b1cda39.png'} alt={t2('وربة المتحدة العقارية', 'Warba United Co.')}></img>
          <span style={{ flex: 1 }}></span>
          <button type="button" className="co-lang" lang={en ? 'ar' : 'en'} aria-label={en ? 'عربي' : 'English'} title={en ? 'عربي' : 'English'} onClick={() => setTweak('lang', en ? 'Arabic' : 'English')}><CoX name="globe" size={20}></CoX></button>
        </div>
        <div className={'co-wrap co-tenant' + (tnOpen ? ' open' : '')}>
          <span className="co-av" aria-hidden="true"><CD.Avatar name="" size={40}></CD.Avatar><span>{(en ? CO_TENANT.nameEn : CO_TENANT.nameAr).split(/\s+/).slice(0, 2).map((w) => w[0]).join(en ? '' : '\u200C')}</span></span>
          <div className="co-tn"><span className="ov">{t2('المستأجر', 'Tenant')}</span><b title={coTenantName(CO_TENANT)}>{coTenantName(CO_TENANT)}</b></div>
          <button type="button" className="co-tn-tg" aria-expanded={tnOpen} aria-controls="co-tn-dl" aria-label={tnOpen ? t2('إخفاء بيانات المستأجر', 'Hide tenant details') : t2('عرض بيانات المستأجر', 'Show tenant details')} onClick={() => setTnOpen(!tnOpen)}><CD.Icon name="CaretDown" size={14}></CD.Icon></button>
          <CoDl className="co-tn-dl" id="co-tn-dl" rows={[
            [t2('الرقم المدني', 'Civil ID'), <CoLtr>{CO_TENANT.civilId}</CoLtr>],
            [t2('رقم الهاتف', 'Phone'), <CoLtr>{CO_TENANT.phone}</CoLtr>],
            [t2('البريد الإلكتروني', 'Email'), <CoLtr>{CO_TENANT.email}</CoLtr>],
          ]}></CoDl>
        </div>
        {!rcpt && <div className="co-wrap co-tabs">
          <CD.Tabs dir={en ? 'ltr' : 'rtl'} active={tab} onSelect={(k) => { setTab(k); window.scrollTo({ top: 0 }); }} items={[
            { key: 'checkout', label: t2('الدفع', 'Checkout'), icon: 'Receipt', count: loading ? null : open.length },
            { key: 'history', label: t2('سجل المدفوعات', 'Payment history'), icon: 'List' },
          ]}></CD.Tabs>
        </div>}
      </header>

      {rcpt ? <main className="co-wrap co-main"><CoReceipt page p={rcpt} onClose={closeRcpt} backLabel={rcFrom === 'checkout' ? t2('العودة إلى الدفع', 'Back to checkout') : null} onRetry={rcpt.status !== 'CAPTURED' && rcFrom === 'checkout' ? () => { closeRcpt(); retry(); } : null}></CoReceipt></main> : <React.Fragment>
      <main className={'co-wrap co-main' + (tab === 'checkout' && !none && !loading ? ' has-bar' : '')}>

        {tab === 'checkout' ? (loading ? <CoSkeleton></CoSkeleton> : (
          <div className={'co-grid' + (none ? ' none' : '')}>
            <div className="co-col">
              <Notice></Notice>
              {none ? <div className="co-card"><CD.EmptyState icon="CheckmarkCircle" title={t2('لا توجد فواتير مستحقة', 'All caught up')} message={t2('ستظهر هنا الفواتير الجديدة عند إصدارها.', 'New invoices will appear here when they are issued.')} action={<CD.Button variant="outline" icon="List" onClick={() => setTab('history')}>{t2('عرض سجل المدفوعات', 'View payment history')}</CD.Button>}></CD.EmptyState></div>
                : contracts.map((c) => <CoContract key={c.id} c={c} sel={st.sel} onToggle={toggle} blocked={blocked}></CoContract>)}
            </div>
            {!none && <aside className="co-side">
              <div className="co-sum">
                <span className="co-sum-n">{count}</span>
                <CoBreakdown sub={sub} discount={discount} groups={groups}></CoBreakdown>
                <div className="co-sum-tot">
                  <span className="ov">{t2('المبلغ الإجمالي', 'Total to pay')}</span>
                  <CoMoney v={total} className="co-total"></CoMoney>
                </div>
                <CoPayButtons total={total} disabled={payOff} busy={busy} apple={apple} onPay={pay}></CoPayButtons>
                {warnEl}
                <p className="co-sec"><CoX name="lock" size={14}></CoX>{t2('سيتم تحويلك إلى صفحة الدفع الآمنة.', "You'll be redirected to the secure payment page.")}</p>
              </div>
            </aside>}
          </div>
        )) : <CoHistory list={st.hist} onOpen={openRcpt}></CoHistory>}
      </main>

      {tab === 'checkout' && !none && !loading && sheet && <div className="co-bar-bk" aria-hidden="true" onClick={() => setSheet(false)}></div>}
      {tab === 'checkout' && !none && !loading && (
        <div className={'co-bar' + (sheet ? ' open' : '')}>
          <button type="button" className="co-bar-tot" aria-expanded={sheet} onClick={() => setSheet(!sheet)}>
            <span className="l"><span className="ov">{t2('المبلغ الإجمالي', 'Total to pay')}</span><span className="n">{count}</span></span>
            <CoMoney v={total} className="co-total-s"></CoMoney>
            <CD.Icon name={sheet ? 'CaretDown' : 'CaretUp'} size={16}></CD.Icon>
          </button>
          {sheet && <CoBreakdown sub={sub} discount={discount} groups={groups}></CoBreakdown>}
          {warnEl}
          <CoPayButtons total={total} disabled={payOff} busy={busy} apple={apple} onPay={pay} compact></CoPayButtons>
        </div>
      )}

      </React.Fragment>}
      {toast && <div className="co-toasts"><CD.Toast tone="danger" title={t2('تعذّر بدء عملية الدفع', "Payment couldn't start")} message={t2('يرجى المحاولة لاحقاً.', 'Please try again later.')} onClose={() => setToast(false)}></CD.Toast></div>}
      

      </React.Fragment>}
      {!CO_FRAME && panelEl}
    </React.Fragment>
  );
}

coSetLang(coQs.get('lang') === 'en');
ReactDOM.createRoot(document.getElementById('root')).render(<CoApp></CoApp>);
