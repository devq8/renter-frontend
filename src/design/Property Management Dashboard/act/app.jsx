const AC = window.WarbaDesignSystem_e413fa;
const AcLtr = ({ children }) => <span dir="ltr" className="num" style={{ unicodeBidi: 'isolate', whiteSpace: 'nowrap' }}>{children}</span>;
const AC_KEY = 'warba-activation-v1';
const AC_EMAIL = 'abdullah.rashidi@outlook.com';
const AC_TWEAKS = /*EDITMODE-BEGIN*/{
  "lang": "Arabic",
  "state": "Live"
}/*EDITMODE-END*/;

const acIbanClean = (v) => (v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 30);
const acIbanFmt = (v) => acIbanClean(v).replace(/(.{4})/g, '$1 ').trim();
const acIbanOk = (v) => /^KW\d{2}[A-Z]{4}[A-Z0-9]{22}$/.test(acIbanClean(v));
const acDocs = (type) => type === 'owner'
  ? [['deed', tr('شهادة ملكية العقار', 'Property ownership certificate')], ['civil', tr('البطاقة المدنية للمالك', "Owner's civil ID")], ['iban', tr('شهادة IBAN من البنك', 'IBAN certificate from the bank')]]
  : [['lic', tr('الرخصة التجارية', 'Commercial license')], ['cr', tr('شهادة مستخرج السجل التجاري', 'Commercial registry extract')], ['sig', tr('اعتماد التوقيع', 'Authorized signature certificate')], ['civils', tr('البطاقات المدنية للمدير وجميع الملّاك', 'Civil IDs of the manager and all owners')], ['iban', tr('شهادة IBAN من البنك', 'IBAN certificate from the bank')]];
const acFile = (n) => ({ name: n, size: tr('1.2 ميجابايت', '1.2 MB'), progress: 100 });
const AC_PRESETS = {
  Empty: { type: 'pm', files: {} },
  Partial: { type: 'pm', legal: 'شركة الرشيدي العقارية ذ.م.م', biz: 'شركة الرشيدي العقارية', files: { lic: acFile('commercial-license.pdf'), cr: acFile('cr-extract.pdf') } },
  Ready: { type: 'pm', legal: 'شركة الرشيدي العقارية ذ.م.م', biz: 'شركة الرشيدي العقارية', addr: 'الشويخ، قطعة 1، شارع 10', iban: 'KW81CBKU0000000000001234560101', files: { lic: acFile('commercial-license.pdf'), cr: acFile('cr-extract.pdf'), sig: acFile('signature.pdf'), civils: acFile('civil-ids.pdf'), iban: acFile('iban-certificate.pdf') } },
};

function acSteps(f) {
  const docs = acDocs(f.type), up = docs.filter(([k]) => f.files && f.files[k] && f.files[k].progress >= 100).length;
  const own = f.type === 'owner';
  return [
    { k: 'phone', t: tr('رقم الهاتف', 'Phone number'), v: 1 },
    { k: 'legal', t: tr('الاسم القانوني', 'Legal name'), v: f.legal && f.legal.trim() ? 1 : 0 },
    { k: 'details', t: own ? tr('العنوان', 'Address') : tr('بيانات الشركة', 'Company details'), v: (own || (f.biz && f.biz.trim())) && f.addr && f.addr.trim() ? 1 : 0 },
    { k: 'bank', t: tr('الحساب البنكي', 'Bank account'), v: acIbanOk(f.iban) ? 1 : 0 },
    { k: 'docs', t: tr('المستندات', 'Documents'), v: up / docs.length, sub: up + ' ' + tr('من', 'of') + ' ' + docs.length },
  ];
}

function AcRing({ pct, size = 88 }) {
  return (
    <span className="ac-ring" style={{ width: size, height: size, background: 'conic-gradient(var(--camel) ' + pct * 3.6 + 'deg, var(--border-hairline) 0)' }}>
      <span><AcLtr>{pct}%</AcLtr></span>
    </span>
  );
}

function AcSection({ n, id, title, desc, done, partial, children }) {
  return (
    <section className="ac-sec" id={id} aria-labelledby={id + '-h'}>
      <header>
        <span className={'ac-n' + (done ? ' ok' : '')}>{done ? <XIcon name="check" size={14}></XIcon> : <AcLtr>{n}</AcLtr>}</span>
        <div><h2 id={id + '-h'}>{title}</h2>{desc && <p>{desc}</p>}</div>
        <span className={'ac-st' + (done ? ' ok' : partial ? ' part' : '')}>{done ? tr('مكتمل', 'Complete') : partial ? partial : tr('غير مكتمل', 'Incomplete')}</span>
      </header>
      <div className="ac-body">{children}</div>
    </section>
  );
}

function AcReadOnly({ f }) {
  const own = f.type === 'owner', files = f.files || {};
  const rows = [
    [tr('نوع الحساب', 'Account type'), own ? tr('ملكية شخصية', 'Personally owned') : tr('حساب شركة', 'Company account')],
    [tr('الاسم القانوني', 'Legal name'), f.legal],
    !own && [tr('الاسم التجاري', 'Trade name'), f.biz],
    [tr('العنوان', 'Address'), f.addr],
    [tr('رقم التواصل مع المستأجرين', 'Contact number for tenants'), <AcLtr>{(f.tcc || '+965') + ' ' + fmtPhone(f.tphone || '98765432')}</AcLtr>],
    [tr('رقم IBAN', 'IBAN'), <AcLtr>{acIbanFmt(f.iban)}</AcLtr>],
  ].filter(Boolean);
  return (
    <section className="ac-sec ac-ro" aria-labelledby="ac-ro-h">
      <header>
        <span className="ac-n"><XIcon name="lock" size={15}></XIcon></span>
        <div><h2 id="ac-ro-h">{tr('البيانات المرسلة', 'Submitted details')}</h2><p>{tr('لا يمكن تعديل البيانات بعد الإرسال.', "Details can't be edited after submission.")}</p></div>
      </header>
      <div className="ac-body">
        <dl className="ac-dl">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v || '—'}</dd></div>)}</dl>
        <div className="ac-ro-docs">
          <span className="au-lbl">{tr('المستندات', 'Documents')}</span>
          <ul className="au-docs">{acDocs(f.type).map(([k, l]) => (
            <li key={k} className={'au-doc' + (files[k] ? ' ok' : '')}>
              <span className="ic">{files[k] ? <XIcon name="checkCircle" size={18}></XIcon> : <AC.Icon name="DocumentText" size={18}></AC.Icon>}</span>
              <span className="tx"><b>{l}</b>{files[k] && <span><bdi dir="ltr">{files[k].name}</bdi> · {files[k].size}</span>}</span>
              {files[k] && <a className="au-doc-up" href="#view" onClick={(e) => e.preventDefault()}><AC.Icon name="Eye" size={16}></AC.Icon>{tr('عرض', 'View')}</a>}
            </li>
          ))}</ul>
        </div>
        <div className="ac-mail">
          <span className="ic"><XIcon name="mail" size={20}></XIcon></span>
          <div>
            <b>{tr('هل تريد تعديل أي من هذه البيانات؟', 'Need to change any of these details?')}</b>
            <span>{tr('أرسل بريداً إلكترونياً من بريدك المسجّل', 'Send an email from your registered email')} <bdi dir="ltr">{AC_EMAIL}</bdi> {tr('إلى', 'to')} <a href={'mailto:info@wuc.com.kw?subject=' + encodeURIComponent(tr('طلب تعديل بيانات الحساب', 'Account details change request'))}><bdi dir="ltr">info@wuc.com.kw</bdi></a> {tr('مع توضيح التعديلات المطلوبة.', 'describing the changes you need.')}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function AcApp({ embed }) {
  const [tw0, setTweak] = useTweaks(AC_TWEAKS);
  const tw = embed ? { lang: embed.lang, state: 'Live' } : tw0;
  const en = tw.lang === 'English';
  const h = document.documentElement; h.lang = en ? 'en' : 'ar'; h.dir = en ? 'ltr' : 'rtl';
  React.useEffect(() => { if (!embed) document.title = en ? 'Account activation · Warba United Co.' : 'تفعيل الحساب · وربة المتحدة العقارية'; }, [en]);
  const load = () => { if (tw.state !== 'Live') return { ...(AC_PRESETS[tw.state] || AC_PRESETS.Ready) }; try { return JSON.parse(localStorage.getItem(AC_KEY)) || AC_PRESETS.Empty; } catch (e) { return AC_PRESETS.Empty; } };
  const [f, setF] = React.useState(load);
  const [err, setErrS] = React.useState({});
  const [sent, setSent] = React.useState(tw.state === 'Submitted' || tw.state === 'Activated' || (tw.state === 'Live' && !!load().sent));
  const active = tw.state === 'Activated';
  const [busy, setBusy] = React.useState(false);
  React.useEffect(() => { setF(load()); setSent(tw.state === 'Submitted' || tw.state === 'Activated' || (tw.state === 'Live' && !!load().sent)); setErrS({}); }, [tw.state]);
  React.useEffect(() => { if (tw.state === 'Live') localStorage.setItem(AC_KEY, JSON.stringify({ ...f, sent })); }, [f, sent, tw.state]);
  React.useEffect(() => { embed && embed.onSent && embed.onSent(sent); }, [sent]);
  const set = (p) => setF((o) => ({ ...o, ...p }));
  const setErr = (k, v) => setErrS((o) => ({ ...o, [k]: v }));
  const steps = acSteps(f), pct = Math.round(steps.reduce((s, x) => s + x.v, 0) / steps.length * 100), ready = pct === 100;
  const docs = acDocs(f.type), files = f.files || {};
  const pick = (k) => (file) => {
    if (file.size > 10485760) return setErr('docs', tr('حجم الملف أكبر من 10 ميجابايت', 'File is larger than 10 MB'));
    setErr('docs', '');
    const size = file.size > 1048576 ? (file.size / 1048576).toFixed(1) + tr(' ميجابايت', ' MB') : Math.max(1, Math.round(file.size / 1024)) + tr(' كيلوبايت', ' KB');
    let p = 0; const tick = () => { p = Math.min(100, p + 20 + Math.random() * 25); setF((o) => ({ ...o, files: { ...(o.files || {}), [k]: { name: file.name, size, progress: Math.round(p) } } })); if (p < 100) setTimeout(tick, 220); };
    tick();
  };
  const rm = (k) => setF((o) => { const n = { ...(o.files || {}) }; delete n[k]; return { ...o, files: n }; });
  const submit = () => {
    if (!ready) {
      const first = steps.find((s) => s.v < 1 && s.k !== 'phone');
      const e = {};
      if (!f.legal) e.legal = tr('أدخل الاسم القانوني', 'Enter the legal name');
      if (f.type !== 'owner' && !f.biz) e.biz = tr('أدخل الاسم التجاري', 'Enter the trade name');
      if (!f.addr) e.addr = tr('أدخل العنوان', 'Enter the address');
      if (!acIbanOk(f.iban)) e.iban = f.iban ? tr('رقم IBAN غير صحيح', 'Enter a valid IBAN') : tr('أدخل رقم IBAN', 'Enter the IBAN');
      if (steps[4].v < 1) e.docs = tr('ارفع جميع المستندات المطلوبة', 'Upload all required documents');
      setErrS(e);
      const el = first && document.getElementById('ac-' + first.k);
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 96, behavior: 'smooth' });
      return;
    }
    setBusy(true); setTimeout(() => { setBusy(false); setSent(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }, 1100);
  };
  const dash = 'warba/MainAR.dc.html' + (en ? '?lang=en' : '');
  const SubmitBtn = ({ cls }) => <div className={cls}><AC.Button size="lg" block loading={busy} onClick={submit}>{tr('إرسال طلب التفعيل', 'Submit for activation')}</AC.Button></div>;

  return (
    <React.Fragment>
      {!embed && <WarbaNav base="warba/" lang={en ? 'en' : 'ar'} active="activation" activation={tw.state === 'Activated' ? 'active' : sent ? 'sent' : 'todo'}></WarbaNav>}
      <main className={embed ? 'ac-embed' : 'ac-main'}>
        {!embed && <a className="ac-back" href={dash}><AC.Icon name={en ? 'ChevronBack' : 'ChevronForward'} size={16}></AC.Icon>{tr('لوحة التحكم', 'Dashboard')}</a>}
        <div className="ac-hd">
          {!embed && <h1>{tr('تفعيل الحساب', 'Account activation')}</h1>}
          <p>{active ? tr('حسابك مفعّل. بياناتك أدناه للاطلاع فقط.', 'Your account is active. Your details below are view-only.') : sent ? tr('استلمنا طلبك وهو الآن قيد المراجعة.', 'We received your request and it is now under review.') : tr('أكمل البيانات التالية لتراجعها وربة وتفعّل حسابك. تُحفظ التغييرات تلقائياً.', 'Complete the details below so Warba can review and activate your account. Changes are saved automatically.')}</p>
        </div>
        {sent ? (
          <div className="ac-locked">
            {active ? (
              <section className="ac-active" role="status">
                <span className="ic"><XIcon name="check" size={22}></XIcon></span>
                <div><b>{tr('تم تفعيل حسابك', 'Your account is activated')}</b><span>{tr('يمكنك الآن إصدار العقود والفواتير وتحصيل الإيجارات عبر باقتك.', 'You can now issue contracts and invoices and collect rent on your plan.')}</span></div>
                <span className="ac-st ok">{tr('مفعّل', 'Active')}</span>
              </section>
            ) : (
              <section className="ac-done">
                <span className="ic">{active ? <XIcon name="check" size={30}></XIcon> : <XIcon name="hourglass" size={30}></XIcon>}</span>
                <h2>{active ? tr('تم تفعيل حسابك', 'Your account is activated') : tr('تم إرسال طلب التفعيل', 'Activation request submitted')}</h2>
                <p>{active ? tr('يمكنك الآن إصدار العقود والفواتير وتحصيل الإيجارات عبر باقتك.', 'You can now issue contracts and invoices and collect rent on your plan.') : tr('سيتواصل معك أحد موظفينا خلال يوم عمل لمراجعة بياناتك وتفعيل حسابك. يمكنك متابعة استخدام الحساب التجريبي حتى ذلك الحين.', 'One of our team will contact you within one working day to review your details and activate your account. You can keep using the demo account until then.')}</p>
                <ul className="ac-list">
                  {steps.map((s2) => <li key={s2.k} className="ok"><span className="mk"><XIcon name="check" size={12}></XIcon></span>{s2.t}</li>)}
                  <li className={active ? 'ok' : 'wait'}><span className="mk">{active ? <XIcon name="check" size={12}></XIcon> : <XIcon name="time" size={14}></XIcon>}</span>{tr('مراجعة وربة', 'Warba review')}<span className={'ac-st ' + (active ? 'ok' : 'part')}>{active ? tr('تم التفعيل', 'Activated') : tr('قيد المراجعة', 'Under review')}</span></li>
                </ul>
                <div className="ac-done-acts"><AC.Button size="lg" onClick={() => (location.href = dash)}>{tr('الذهاب إلى لوحة التحكم', 'Go to dashboard')}</AC.Button></div>
              </section>
              )}
            <AcReadOnly f={f} steps={steps}></AcReadOnly>
          </div>
        ) : (
          <div className="ac-grid">
            <aside className="ac-side">
              <div className="ac-prog">
                <AcRing pct={pct}></AcRing>
                <div><b>{ready ? tr('جاهز للإرسال', 'Ready to submit') : tr('نسبة الاكتمال', 'Completion')}</b><span>{ready ? tr('راجع البيانات ثم أرسل الطلب.', 'Review your details, then submit.') : tr('أكمل الخطوات المتبقية لإرسال الطلب.', 'Complete the remaining steps to submit.')}</span></div>
              </div>
              <ul className="ac-list">
                {steps.map((s) => (
                  <li key={s.k} className={s.v >= 1 ? 'ok' : ''}>
                    <span className="mk">{s.v >= 1 && <XIcon name="check" size={12}></XIcon>}</span>
                    {s.k === 'phone' ? s.t : <a href={'#ac-' + s.k} onClick={(e) => { e.preventDefault(); const el = document.getElementById('ac-' + s.k); el && window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 96, behavior: 'smooth' }); }}>{s.t}</a>}
                    {s.sub && <span className="sub">{s.sub}</span>}
                  </li>
                ))}
              </ul>
              <SubmitBtn cls="ac-submit"></SubmitBtn>
              <p className="ac-note">{tr('بعد الإرسال سيتواصل معك أحد موظفينا لتفعيل الحساب.', 'After you submit, one of our team will contact you to activate the account.')}</p>
            </aside>

            <div className="ac-form">
              <AcSection n="1" id="ac-type" title={tr('نوع الحساب', 'Account type')} done>
                <div className="au-grid2" role="radiogroup" aria-label={tr('نوع الحساب', 'Account type')}>
                  <Choice on={f.type !== 'owner'} onClick={() => set({ type: 'pm' })} icon={<AC.Icon name="Business" size={22}></AC.Icon>} title={tr('حساب شركة', 'Company account')} desc={tr('العقارات مملوكة لشركة أو لديك ترخيص تجاري لإدارة العقارات', 'Properties are owned by a company, or you hold a commercial license to manage properties')}></Choice>
                  <Choice on={f.type === 'owner'} onClick={() => set({ type: 'owner' })} icon={<XIcon name="owner" size={22}></XIcon>} title={tr('ملكية شخصية', 'Personally owned')} desc={tr('العقارات مملوكة لك شخصياً', 'The properties are owned by you personally')}></Choice>
                </div>
              </AcSection>

              <AcSection n="2" id="ac-legal" title={tr('الاسم القانوني', 'Legal name')} desc={tr('سيُستخدم في العقود والفواتير الصادرة للمستأجرين.', 'Used on contracts and invoices issued to tenants.')} done={steps[1].v === 1}>
                <Field id="ac-legal-in" label={f.type === 'owner' ? tr('الاسم الكامل كما في البطاقة المدنية', 'Full name as on your civil ID') : tr('الاسم كما في الرخصة التجارية', 'Name as on the commercial license')} err={err.legal}>
                  <AC.Input id="ac-legal-in" size="lg" error={!!err.legal} value={f.legal || ''} onChange={(e) => { set({ legal: e.target.value }); err.legal && setErr('legal', ''); }}></AC.Input>
                </Field>
              </AcSection>

              <AcSection n="3" id="ac-details" title={steps[2].t} done={steps[2].v === 1}>
                {f.type !== 'owner' && <Field id="ac-biz" label={tr('الاسم التجاري', 'Trade name')} err={err.biz}><AC.Input id="ac-biz" size="lg" error={!!err.biz} value={f.biz || ''} onChange={(e) => { set({ biz: e.target.value }); err.biz && setErr('biz', ''); }}></AC.Input></Field>}
                <Field id="ac-addr" label={tr('العنوان', 'Address')} err={err.addr}><AC.Input id="ac-addr" size="lg" error={!!err.addr} placeholder={tr('المنطقة، القطعة، الشارع', 'Area, block, street')} value={f.addr || ''} onChange={(e) => { set({ addr: e.target.value }); err.addr && setErr('addr', ''); }}></AC.Input></Field>
                <PhoneField id="ac-tphone" label={tr('رقم التواصل مع المستأجرين (اختياري)', 'Contact number for tenants (optional)')} hint={<span>{tr('إذا تركته فارغاً، سنستخدم رقم التسجيل', "If left empty, we'll use your registration number")} <AcLtr>+965 9876 5432</AcLtr></span>} value={f.tphone || ''} cc={f.tcc} onCc={(v) => set({ tcc: v })} err={err.tphone} onChange={(v) => { set({ tphone: v }); setErr('tphone', ''); }} onBlur={() => f.tphone && setErr('tphone', auPhoneErr(f.tphone, f.tcc ?? '+965'))}></PhoneField>
              </AcSection>

              <AcSection n="4" id="ac-bank" title={tr('الحساب البنكي', 'Bank account')} desc={tr('نودع المبالغ المحصّلة في هذا الحساب في يوم العمل التالي.', 'Collected amounts are deposited to this account the next working day.')} done={steps[3].v === 1}>
                <Field id="ac-iban" label={tr('رقم IBAN', 'IBAN')} err={err.iban} hint={tr('يجب أن يكون الحساب باسم ' + (f.legal || 'الاسم القانوني') + '.', 'The account must be in the name of ' + (f.legal || 'the legal name') + '.')} ltr>
                  <AC.Input id="ac-iban" size="lg" error={!!err.iban} dir="ltr" placeholder="KW00 XXXX 0000 0000 0000 0000 0000 00" value={acIbanFmt(f.iban)} onChange={(e) => { set({ iban: acIbanClean(e.target.value) }); err.iban && setErr('iban', ''); }} onBlur={() => f.iban && setErr('iban', acIbanOk(f.iban) ? '' : tr('رقم IBAN الكويتي يتكوّن من 30 خانة ويبدأ بـ KW', 'A Kuwaiti IBAN is 30 characters and starts with KW'))} style={{ fontVariantNumeric: 'tabular-nums', letterSpacing: '.02em' }}></AC.Input>
                </Field>
              </AcSection>

              <AcSection n="5" id="ac-docs" title={tr('المستندات', 'Documents')} desc={tr('PDF أو صورة، بحد أقصى 10 ميجابايت لكل ملف.', 'PDF or image, up to 10 MB each.')} done={steps[4].v === 1} partial={steps[4].v > 0 && steps[4].v < 1 ? steps[4].sub : null}>
                <ul className="au-docs">{docs.map(([k, l]) => <DocRow key={k} label={l} file={files[k]} onPick={pick(k)} onRemove={() => rm(k)}></DocRow>)}</ul>
                {err.docs && <Err>{err.docs}</Err>}
              </AcSection>

              <SubmitBtn cls="ac-submit ac-submit-m"></SubmitBtn>
            </div>
          </div>
        )}
      </main>
      {!embed && <TweaksPanel>
        <TweakSection label="Content"></TweakSection>
        <TweakRadio label="Language" value={tw.lang} options={['Arabic', 'English']} onChange={(v) => setTweak('lang', v)}></TweakRadio>
        <TweakSelect label="State" value={tw.state} options={['Live', 'Empty', 'Partial', 'Ready', 'Submitted', 'Activated']} onChange={(v) => setTweak('state', v)}></TweakSelect>
      </TweaksPanel>}
    </React.Fragment>
  );
}

window.AcApp = AcApp;
if (!window.__acEmbed) (function () {
  const qs = new URLSearchParams(location.search);
  if (qs.get('lang') === 'en') { document.documentElement.lang = 'en'; document.documentElement.dir = 'ltr'; }
  ReactDOM.createRoot(document.getElementById('root')).render(<AcApp></AcApp>);
})();
