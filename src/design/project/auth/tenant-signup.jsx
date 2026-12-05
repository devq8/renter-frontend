const { Input: SuInput, Icon: SuIcon, Button: SuBtn } = window.WarbaDesignSystem_e413fa;

const SU_NATS = [['Kuwaiti','كويتي'],['Saudi','سعودي'],['Emirati','إماراتي'],['Qatari','قطري'],['Bahraini','بحريني'],['Omani','عُماني'],['Egyptian','مصري'],['Jordanian','أردني'],['Lebanese','لبناني'],['Syrian','سوري'],['Palestinian','فلسطيني'],['Iraqi','عراقي'],['Yemeni','يمني'],['Sudanese','سوداني'],['Moroccan','مغربي'],['Tunisian','تونسي'],['Algerian','جزائري'],['Iranian','إيراني'],['Turkish','تركي'],['Indian','هندي'],['Pakistani','باكستاني'],['Bangladeshi','بنغلاديشي'],['Sri Lankan','سريلانكي'],['Nepali','نيبالي'],['Filipino','فلبيني'],['Indonesian','إندونيسي'],['Ethiopian','إثيوبي'],['British','بريطاني'],['American','أمريكي'],['Canadian','كندي'],['French','فرنسي'],['German','ألماني'],['Bidoon (stateless)','بدون']];
const SU_AR = /^[\u0600-\u06FF\s]+$/, SU_EN = /^[A-Za-z\s'.-]+$/;
const suDigits = (v, n) => (v || '').replace(/\D/g, '').slice(0, n);
const SU_INIT = { type: '', coEn: '', coAr: '', nameAr: '', nameEn: '', cid: '', nat: null, sponsor: '', addr: '', paci: '', cc: '+965', wa: '', otp: '', email: '', pw: '', pw2: '', files: [] };
const suNonKw = (f) => f.nat && f.nat[0] !== 'Kuwaiti';

const suCo = (f) => f.type === 'company';
const suTotal = () => 6;
const SU_SECS = (f) => suCo(f)
  ? [{ key: 'files', title: tr('مطلوب لحساب الشركة', 'Required for a company account'), req: [tr('الرخصة التجارية', 'Commercial license'), tr('عقد التأسيس', 'Establishment contract'), tr('اعتماد التوقيع', 'Authorized signature'), tr('البطاقة المدنية للمدير (الوجهان)', "Manager's civil ID (front and back)"), tr('البطاقات المدنية لجميع الشركاء (الوجهان)', 'Civil IDs of all shareholders (front and back)')] }]
  : [{ key: 'files', title: tr('مستندات الأسرة', 'Family documents'), req: [tr('البطاقات المدنية لجميع الساكنين في الوحدة (الوجهان)', 'Civil IDs of everyone living in the unit (front and back)'), tr('عقد الزواج المصدّق', 'Authorized marriage certificate')] }];

function suRules(k, f) {
  const R = [];
  const r = (key, msg) => R.push([key, 'su-' + key, msg || '']);
  if (k === 'acct') {
    r('email', vEmail(f.email));
    r('pw', !f.pw ? tr('أدخل كلمة المرور', 'Enter a password') : !passOk(f.pw) ? tr('كلمة المرور لا تستوفي الشروط', "Password doesn't meet the requirements") : '');
    r('pw2', !f.pw2 ? tr('أعد إدخال كلمة المرور', 'Re-enter your password') : f.pw2 !== f.pw ? tr('كلمتا المرور غير متطابقتين', 'Passwords do not match') : '');
  }
  if (k === 'type') {
    r('type', f.type ? '' : tr('اختر نوع الحساب', 'Choose an account type'));
    if (f.type === 'company') {
      r('coEn', f.coEn.trim() ? '' : tr('أدخل اسم الشركة بالإنجليزية', 'Enter the company name in English'));
      r('coAr', f.coAr.trim() ? '' : tr('أدخل اسم الشركة بالعربية', 'Enter the company name in Arabic'));
    }
  }
  if (k === 'details') {
    r('nameAr', !f.nameAr.trim() ? tr('أدخل الاسم بالعربية', 'Enter your name in Arabic') : !SU_AR.test(f.nameAr.trim()) ? tr('استخدم الحروف العربية فقط', 'Use Arabic letters only') : '');
    r('nameEn', !f.nameEn.trim() ? tr('أدخل الاسم بالإنجليزية', 'Enter your name in English') : !SU_EN.test(f.nameEn.trim()) ? tr('استخدم الحروف الإنجليزية فقط', 'Use English letters only') : '');
    r('cid', !f.cid ? tr('أدخل الرقم المدني', 'Enter your civil ID number') : f.cid.length !== 12 ? tr('الرقم المدني يتكوّن من 12 رقماً', 'Civil ID number is 12 digits') : '');
    r('nat', f.nat ? '' : tr('اختر الجنسية من القائمة', 'Choose a nationality from the list'));
    if (suNonKw(f)) r('sponsor', f.sponsor.trim() ? '' : tr('أدخل اسم الكفيل', 'Enter your sponsor name'));
    r('addr', f.addr.trim() ? '' : tr('أدخل العنوان كما هو في البطاقة المدنية', 'Enter the address as shown on the civil ID'));
    r('paci', !f.paci ? tr('أدخل الرقم الآلي للعنوان', 'Enter the PACI number') : f.paci.length !== 8 ? tr('الرقم الآلي يتكوّن من 8 أرقام', 'PACI number is 8 digits') : '');
  }
  if (k === 'docs') {
    SU_SECS(f).forEach(({ key }) => { const fl = f[key] || []; R.push([key, 'su-' + key, !fl.length ? tr('ارفع المستندات المطلوبة', 'Upload the required documents') : fl.some((x) => x.progress < 100) ? tr('انتظر حتى يكتمل رفع الملفات', 'Wait for the uploads to finish') : '']); });
  }
  return R;
}

function SuText({ id, label, value, onChange, err, dir, hint, ...rest }) {
  return <Field id={'su-' + id} label={label} err={err} hint={hint}><SuInput id={'su-' + id} size="lg" error={!!err} value={value} dir={dir} onChange={(e) => onChange(e.target.value)} {...rest}></SuInput></Field>;
}

function NatCombo({ value, onChange, err }) {
  const [q, setQ] = React.useState(value ? value[auEn() ? 0 : 1] : '');
  const [open, setOpen] = React.useState(false);
  const [hi, setHi] = React.useState(0);
  const s = q.trim().toLowerCase();
  const list = SU_NATS.filter(([e, a]) => !s || e.toLowerCase().includes(s) || a.includes(q.trim())).slice(0, 8);
  const pick = (n) => { onChange(n); setQ(n[auEn() ? 0 : 1]); setOpen(false); };
  const key = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setHi((hi + 1) % Math.max(list.length, 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((hi - 1 + list.length) % Math.max(list.length, 1)); }
    else if (e.key === 'Enter' && open && list[hi]) { e.preventDefault(); pick(list[hi]); }
    else if (e.key === 'Escape') setOpen(false);
  };
  return (
    <Field id="su-nat" label={tr('الجنسية', 'Nationality')} err={err}>
      <div className="su-cb">
        <SuInput id="su-nat" size="lg" error={!!err} autoComplete="off" role="combobox" aria-expanded={open} aria-controls="su-nat-list" placeholder={tr('ابدأ بالكتابة للبحث', 'Start typing to search')}
          value={q} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 120)} onKeyDown={key}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setHi(0); value && onChange(null); }}
          suffix={<SuIcon name="ChevronDown" size={18}></SuIcon>}></SuInput>
        {open && <ul id="su-nat-list" role="listbox" className="su-cb-list">
          {list.length ? list.map((n, i) => <li key={n[0]} role="option" aria-selected={i === hi} className={i === hi ? 'hi' : ''} onMouseEnter={() => setHi(i)} onMouseDown={(e) => { e.preventDefault(); pick(n); }}>{n[auEn() ? 0 : 1]}<span>{n[auEn() ? 1 : 0]}</span></li>)
            : <li className="none">{tr('لا توجد نتائج', 'No matches')}</li>}
        </ul>}
      </div>
    </Field>
  );
}

const suNext = (a, k, to) => { const { check } = useForm(a); return () => check(suRules(k, a.f)) && a.go(to); };
const SuActs = ({ onClick, label, loading, children }) => <div className="au-acts"><SuBtn size="lg" block loading={loading} onClick={onClick}>{label || tr('التالي', 'Next')}</SuBtn>{children}</div>;

function TPhone({ a }) {
  const { f, ui } = a; const { E, setErr, check } = useForm(a);
  const submit = () => {
    if (!check([['wa', 'su-wa', vPhone(f.wa, f.cc)]])) return;
    a.setUi({ loading: true });
    setTimeout(() => f.wa === '99001122' ? a.setUi({ loading: false, err: { wa: 'taken' } }) : a.go('otp', { loading: false, otp: 'idle' }), 900);
  };
  const err = E.wa === 'taken' ? <span>{tr('هذا الرقم مسجّل لدينا.', 'This number is already registered.')} <a className="au-link" href="Auth.html">{tr('تسجيل الدخول', 'Sign in')}</a></span> : E.wa;
  return (
    <Shell w={480} step={1} total={suTotal(f)} onBack={() => (location.href = 'Auth.html')}>
      <Head title={tr('لنبدأ برقم واتساب', "Let's start with your WhatsApp number")}>{tr('سنرسل لك رمز تحقق عبر واتساب. ستستخدم هذا الرقم لتسجيل الدخول.', "We'll send you a verification code on WhatsApp. You'll use this number to sign in.")}</Head>
      <form className="au-form" onSubmit={onEnter(submit)} noValidate>
        <PhoneField id="su-wa" label={tr('رقم واتساب', 'WhatsApp number')} value={f.wa} cc={f.cc} onCc={(v) => a.set({ cc: v })} err={err} disabled={ui.loading} onChange={(v) => { a.set({ wa: v }); E.wa === 'taken' && setErr('wa', ''); }} onBlur={() => f.wa && E.wa !== 'taken' && setErr('wa', vPhone(f.wa, f.cc))}></PhoneField>
        <input type="submit" hidden></input>
      </form>
      <SuActs onClick={submit} loading={ui.loading} label={tr('إرسال الرمز', 'Send code')}>
        <div className="au-sub">{tr('لديك حساب؟', 'Already have an account?')} <a className="au-link" href="Auth.html">{tr('سجّل الدخول', 'Sign in')}</a></div>
      </SuActs>
    </Shell>
  );
}

function TOtp({ a }) {
  const { f, ui } = a; const st = ui.otp || 'idle';
  const verify = (v) => {
    if (st === 'locked' || st === 'success') return;
    a.setUi({ otp: 'checking' });
    setTimeout(() => {
      if (v === '1234') { a.setUi({ otp: 'success' }); setTimeout(() => a.go('acct', { otp: 'idle' }), 900); return; }
      const n = (ui.otpTries || 0) + 1;
      a.set({ otp: '' }); a.setUi({ otp: n >= 5 ? 'locked' : 'error', otpTries: n, shake: Date.now() });
    }, 700);
  };
  const msg = {
    error: <Err>{tr('الرمز غير صحيح. تحقق من الرمز وحاول مرة أخرى.', 'Incorrect code. Check the code and try again.')}</Err>,
    locked: <Err>{tr('محاولات كثيرة، حاول مرة أخرى بعد', 'Too many attempts. Try again in')} <Ltr>3</Ltr> {tr('دقائق.', 'minutes.')}</Err>,
    success: <span className="au-otp-ok"><XIcon name="checkCircle" size={16}></XIcon>{tr('تم التحقق', 'Verified')}</span>,
  }[st];
  const back = () => a.go('phone', { otp: 'idle' });
  return (
    <Shell w={400} step={1} total={suTotal(f)} onBack={back}>
      <Head title={tr('أدخل رمز التحقق', 'Enter verification code')}>{tr('أرسلنا رمزاً من', 'We sent a')} <Ltr>4</Ltr> {tr('أرقام عبر واتساب إلى', '-digit code on WhatsApp to')} <b><Ltr>{f.cc} {fmtPhone(f.wa || AU_PHONE)}</Ltr></b> <a className="au-link" onClick={back}>{tr('تعديل الرقم', 'Change number')}</a></Head>
      <form className="au-form" style={{ gap: 12 }} onSubmit={onEnter(() => (f.otp || '').length === 4 && verify(f.otp))}>
        <Otp value={f.otp} shake={ui.shake} state={st} disabled={st === 'locked' || st === 'checking' || st === 'success'} autoFocus
          onChange={(v) => { a.set({ otp: v }); if (st === 'error') a.setUi({ otp: 'idle' }); }} onComplete={verify}></Otp>
        <div className="au-otp-msg">{msg}</div>
      </form>
      <SuActs onClick={() => verify(f.otp)} loading={st === 'checking'} label={tr('تحقق', 'Verify')}>
        <div className="au-resend"><Countdown key={ui.resendKey} from={ui.cd ?? 179} done={<a className="au-link" onClick={() => a.setUi({ otp: 'idle', cd: 179, resendKey: Date.now() })}>{tr('إعادة إرسال الرمز', 'Resend code')}</a>} wait={(t) => <span>{tr('إعادة الإرسال بعد', 'Resend in')} <Ltr>{t}</Ltr></span>}></Countdown></div>
      </SuActs>
    </Shell>
  );
}

function TAcct({ a }) {
  const { f } = a; const { E } = useForm(a); const go = suNext(a, 'acct', 'type');
  return (
    <Shell w={480} step={2} total={suTotal(f)} onBack={() => a.go('phone')}>
      <Head title={tr('حسابك', 'Your account')}>{tr('بيانات الدخول إلى حسابك في وربة.', 'Your sign-in details for Warba.')}</Head>
      <form className="au-form" onSubmit={onEnter(go)} noValidate>
        <div className="au-verified"><span className="l"><span className="k">{tr('رقم واتساب', 'WhatsApp number')}</span><span className="v"><Ltr>{f.cc} {fmtPhone(f.wa || AU_PHONE)}</Ltr></span></span><span className="au-ok"><XIcon name="checkCircle" size={16}></XIcon>{tr('تم التحقق', 'Verified')}</span></div>
        <SuText id="email" label={tr('البريد الإلكتروني', 'Email')} type="email" dir="ltr" autoComplete="email" placeholder="name@example.com" hint={tr('سنرسل رابط تأكيد إلى بريدك', "We'll send a confirmation link to your email")} value={f.email} onChange={(v) => a.set({ email: v.trim() })} err={E.email}></SuText>
        <div className="au-fld">
          <PassField id="su-pw" label={tr('كلمة المرور', 'Password')} autoComplete="new-password" value={f.pw} onChange={(v) => a.set({ pw: v })} err={E.pw}></PassField>
          <Rules value={f.pw}></Rules>
        </div>
        <PassField id="su-pw2" label={tr('تأكيد كلمة المرور', 'Confirm password')} autoComplete="new-password" value={f.pw2} onChange={(v) => a.set({ pw2: v })} err={E.pw2}></PassField>
        <input type="submit" hidden></input>
      </form>
      <SuActs onClick={go}></SuActs>
    </Shell>
  );
}

function TType({ a }) {
  const { f } = a; const { E, setErr } = useForm(a); const go = suNext(a, 'type', 'details');
  const co = f.type === 'company';
  const pickInd = () => { a.set({ type: 'individual' }); setErr('type', ''); };
  const pickCo = () => { a.set({ type: 'company' }); setErr('type', ''); };
  return (
    <Shell w={480} step={3} total={suTotal(f)} onBack={() => a.go('acct')}>
      <Head title={tr('نوع الحساب', 'Account type')}>{tr('يُكتب عقد الإيجار بناءً على نوع الحساب الذي تختاره.', 'Your lease contract is written based on the account type you choose.')}</Head>
      <form className="au-form" onSubmit={onEnter(go)} noValidate>
        <div className="au-fld">
          <div className="au-grid2" role="radiogroup" aria-label={tr('نوع الحساب', 'Account type')} id="su-type" tabIndex={-1}>
            <Choice on={f.type === 'individual'} onClick={pickInd} icon={<SuIcon name="Person" size={22}></SuIcon>} title={tr('فرد', 'Individual')} desc={tr('يُكتب العقد باسمك الشخصي', 'The contract is written in your name')}></Choice>
            <Choice on={co} onClick={pickCo} icon={<SuIcon name="Business" size={22}></SuIcon>} title={tr('شركة', 'Company')} desc={tr('يُكتب العقد باسم الشركة', "The contract is written in the company's name")}></Choice>
          </div>
          {E.type && <Err>{E.type}</Err>}
        </div>
        {co && <div className="su-grp">
          <p>{tr('يظهر اسم الشركة في المستندات الرسمية مثل العقود والفواتير.', 'The company name appears on official documents such as contracts and invoices.')}</p>
          <SuText id="coAr" label={tr('اسم الشركة بالعربية', 'Company name (Arabic)')} dir="rtl" value={f.coAr} onChange={(v) => a.set({ coAr: v })} err={E.coAr}></SuText>
          <SuText id="coEn" label={tr('اسم الشركة بالإنجليزية', 'Company name (English)')} dir="ltr" value={f.coEn} onChange={(v) => a.set({ coEn: v })} err={E.coEn}></SuText>
        </div>}
        <input type="submit" hidden></input>
      </form>
      <SuActs onClick={go}></SuActs>
    </Shell>
  );
}

function TDetails({ a }) {
  const { f } = a; const { E } = useForm(a); const go = suNext(a, 'details', 'docs');
  const co = f.type === 'company';
  return (
    <Shell w={480} step={4} total={suTotal(f)} onBack={() => a.go('type')}>
      <Head title={co ? tr('بيانات المدير', "Manager's details") : tr('بياناتك الشخصية', 'Your details')}>{tr('أدخل البيانات كما هي مدوّنة في البطاقة المدنية.', 'Enter the details exactly as they appear on the civil ID.')}</Head>
      <form className="au-form" onSubmit={onEnter(go)} noValidate>
        <SuText id="nameAr" label={tr('الاسم الكامل بالعربية', 'Full name (Arabic)')} dir="rtl" autoComplete="off" value={f.nameAr} onChange={(v) => a.set({ nameAr: v })} err={E.nameAr}></SuText>
        <SuText id="nameEn" label={tr('الاسم الكامل بالإنجليزية', 'Full name (English)')} dir="ltr" autoComplete="name" value={f.nameEn} onChange={(v) => a.set({ nameEn: v })} err={E.nameEn}></SuText>
        <Field id="su-cid" label={tr('الرقم المدني', 'Civil ID number')} err={E.cid} hint={tr('12 رقماً', '12 digits')} ltr>
          <SuInput id="su-cid" size="lg" error={!!E.cid} inputMode="numeric" value={f.cid} onChange={(e) => a.set({ cid: suDigits(e.target.value, 12) })}></SuInput>
        </Field>
        <NatCombo value={f.nat} onChange={(n) => a.set({ nat: n })} err={E.nat}></NatCombo>
        {suNonKw(f) && <SuText id="sponsor" label={tr('الكفيل', 'Sponsor')} hint={tr('كما هو مدوّن في البطاقة المدنية', 'As shown on the civil ID')} value={f.sponsor} onChange={(v) => a.set({ sponsor: v })} err={E.sponsor}></SuText>}
        <SuText id="addr" label={tr('العنوان حسب البطاقة المدنية', 'Address as per civil ID')} placeholder={tr('المنطقة، القطعة، الشارع، المبنى', 'Area, block, street, building')} value={f.addr} onChange={(v) => a.set({ addr: v })} err={E.addr}></SuText>
        <Field id="su-paci" label={tr('الرقم الآلي للعنوان (PACI)', 'PACI number')} err={E.paci} hint={tr('8 أرقام، في ظهر البطاقة المدنية', '8 digits, on the back of the civil ID')} ltr>
          <SuInput id="su-paci" size="lg" error={!!E.paci} inputMode="numeric" value={f.paci} onChange={(e) => a.set({ paci: suDigits(e.target.value, 8) })}></SuInput>
        </Field>
        <input type="submit" hidden></input>
      </form>
      <SuActs onClick={go}></SuActs>
    </Shell>
  );
}

function DocSection({ a, sec, err, setErr }) {
  const K = sec.key, files = a.f[K] || [];
  const upload = (list) => {
    [...list].forEach((file) => {
      if (file.size > 10485760) return setErr(K, tr('حجم الملف أكبر من 10 ميجابايت', 'File is larger than 10 MB'));
      const id = Date.now() + Math.random();
      const size = file.size > 1048576 ? (file.size / 1048576).toFixed(1) + tr(' ميجابايت', ' MB') : Math.max(1, Math.round(file.size / 1024)) + tr(' كيلوبايت', ' KB');
      let p = 0; const tick = () => { p = Math.min(100, p + 20); a.set((o) => { const cur = o[K] || []; const x = { id, name: file.name, size, progress: p }; return { [K]: cur.some((y) => y.id === id) ? cur.map((y) => y.id === id ? x : y) : [...cur, x] }; }); if (p < 100) setTimeout(tick, 300); };
      setErr(K, ''); tick();
    });
  };
  return (
    <section className="au-fld su-dsec" id={'su-' + K} tabIndex={-1}>
      <span className="au-lbl">{sec.title}</span>
      <ul className="su-req">{sec.req.map((t, i) => <li key={i}><SuIcon name="DocumentText" size={16}></SuIcon><span>{t}</span></li>)}</ul>
      <label className={'su-drop' + (err ? ' err' : '')} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); upload(e.dataTransfer.files); }}>
        <input type="file" multiple accept=".pdf,image/*" aria-label={sec.title} onChange={(e) => { upload(e.target.files); e.target.value = ''; }}></input>
        <span className="ti"><SuIcon name="CloudUpload" size={24}></SuIcon></span>
        <b>{tr('اسحب الملفات هنا أو ', 'Drag files here or ')}<u>{tr('اختر ملفات', 'choose files')}</u></b>
        <span>{tr('PDF أو صورة، حتى 10 ميجابايت لكل ملف', 'PDF or image, up to 10 MB per file')}</span>
      </label>
      {files.length > 0 && <ul className="au-docs">{files.map((x) => <DocRow key={x.id} label={x.name} file={x} onRemove={() => a.set((o) => ({ [K]: o[K].filter((y) => y.id !== x.id) }))}></DocRow>)}</ul>}
      {err && <Err>{err}</Err>}
    </section>
  );
}

function TDocs({ a }) {
  const { f } = a; const { E, setErr } = useForm(a); const go = suNext(a, 'docs', 'review');
  return (
    <Shell w={480} step={5} total={suTotal(f)} onBack={() => a.go('details')}>
      <Head title={suCo(f) ? tr('مستندات الشركة', 'Company documents') : tr('المستندات المطلوبة', 'Required documents')}>{suCo(f) ? tr('ارفع المستندات الرسمية للشركة والبطاقات المدنية للمدير وجميع الشركاء.', "Upload the company's official documents and the civil IDs of the manager and all shareholders.") : tr('ارفع المستندات التالية. يمكنك رفع عدة ملفات مرة واحدة.', 'Upload the documents below. You can upload several files at once.')}</Head>
      <form className="au-form su-docsf" onSubmit={onEnter(go)} noValidate>
        {SU_SECS(f).map((sec) => <DocSection key={sec.key} a={a} sec={sec} err={E[sec.key]} setErr={setErr}></DocSection>)}
      </form>
      <SuActs onClick={go}></SuActs>
    </Shell>
  );
}

function TReview({ a }) {
  const { f, ui } = a; const co = f.type === 'company', en = auEn();
  const submit = () => { a.setUi({ loading: true, alert: null }); setTimeout(() => window.__suFail ? a.setUi({ loading: false, alert: 'taken' }) : a.go('done'), 1400); };
  const S = ({ t, to, rows }) => (
    <section className="su-rev">
      <div className="su-rev-h"><h2>{t}</h2><a className="au-link" onClick={() => a.go(to)}>{tr('تعديل', 'Edit')}</a></div>
      <div className="au-sum"><dl>{rows.filter(Boolean).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>
    </section>
  );
  const ok = (c) => <span className="su-ok"><XIcon name="checkCircle" size={14}></XIcon>{c}</span>;
  return (
    <Shell w={480} step={suTotal(f)} total={suTotal(f)} onBack={() => a.go('docs')}>
      <Head title={tr('مراجعة البيانات', 'Review your details')}>{tr('تأكد من صحة البيانات قبل إنشاء الحساب.', 'Check that everything is correct before you create your account.')}</Head>
      <div className="au-form">
        {ui.alert === 'taken' && <Err>{tr('هذا البريد الإلكتروني مسجّل مسبقاً. استخدم بريداً آخر أو سجّل الدخول.', 'This email is already registered. Use another email or sign in.')}</Err>}
        <S t={tr('الحساب', 'Account')} to="acct" rows={[
          [tr('واتساب', 'WhatsApp'), <Ltr>{f.cc} {fmtPhone(f.wa)}</Ltr>],
          [tr('البريد الإلكتروني', 'Email'), <bdi dir="ltr">{f.email}</bdi>],
          [tr('كلمة المرور', 'Password'), '••••••••'],
        ]}></S>
        <S t={tr('نوع الحساب', 'Account type')} to="type" rows={[
          [tr('النوع', 'Type'), co ? tr('شركة', 'Company') : tr('فرد', 'Individual')],
          co && [tr('اسم الشركة', 'Company name'), <span className="su-2l"><bdi dir="rtl">{f.coAr}</bdi><bdi dir="ltr">{f.coEn}</bdi></span>],
        ]}></S>
        <S t={co ? tr('بيانات المدير', "Manager's details") : tr('البيانات الشخصية', 'Personal details')} to="details" rows={[
          [tr('الاسم', 'Name'), <span className="su-2l"><bdi dir="rtl">{f.nameAr}</bdi><bdi dir="ltr">{f.nameEn}</bdi></span>],
          [tr('الرقم المدني', 'Civil ID'), <Ltr>{f.cid}</Ltr>],
          [tr('الجنسية', 'Nationality'), f.nat && f.nat[en ? 0 : 1]],
          suNonKw(f) && [tr('الكفيل', 'Sponsor'), f.sponsor],
          [tr('العنوان', 'Address'), f.addr],
          [tr('الرقم الآلي', 'PACI number'), <Ltr>{f.paci}</Ltr>],
        ]}></S>
        <S t={tr('المستندات', 'Documents')} to="docs" rows={(f.files || []).map((x) => [<bdi dir="ltr">{x.name}</bdi>, ok(tr('تم الرفع', 'Uploaded'))])}></S>
      </div>
      <SuActs onClick={submit} loading={ui.loading} label={tr('إنشاء الحساب', 'Create account')}></SuActs>
    </Shell>
  );
}

function TDone() {
  return (
    <Shell w={400}>
      <Head lg tone="success" icon={<XIcon name="checkCircle" size={44}></XIcon>} title={tr('تم إنشاء الحساب', 'Account created')}>{tr('سيتواصل معك مدير العقار لتفعيل حسابك. ستصلك رسالة تأكيد عند إنشاء العقد.', 'Your property manager will reach out to you to activate your account. You will receive a confirmation message when your contract is created.')}</Head>
      <div className="au-acts"><SuBtn size="lg" block onClick={() => (location.href = 'warba/MainAR.dc.html')}>{tr('الذهاب إلى الصفحة الرئيسية', 'Go to home page')}</SuBtn></div>
    </Shell>
  );
}

const SU_DONE_FILE = (n) => ({ name: n, size: tr('1.2 ميجابايت', '1.2 MB'), progress: 100 });
const SU_FILLED = { ...SU_INIT, wa: '98765432', email: 'abdullah.rashidi@outlook.com', pw: 'Warba2026', pw2: 'Warba2026', type: 'individual', nameAr: 'عبدالله فهد الرشيدي', nameEn: 'Abdullah Fahad Al-Rashidi', cid: '289031501234', nat: ['Kuwaiti', 'كويتي'], addr: 'Salmiya, Block 10, Baghdad St, Building 24', paci: '18452930' };
const SU_FULL = { ...SU_FILLED, files: ['civil-id-front.jpg', 'civil-id-back.jpg', 'spouse-civil-id.pdf', 'marriage-certificate.pdf'].map((n, i) => ({ id: i + 1, ...SU_DONE_FILE(n) })) };
const SU_CO_FULL = { ...SU_FILLED, type: 'company', coAr: 'شركة الرشيدي العقارية ذ.م.م', coEn: 'Al-Rashidi Real Estate Co. W.L.L.', files: ['commercial-license.pdf', 'establishment-contract.pdf', 'authorized-signature.pdf', 'manager-civil-id.pdf', 'shareholder-1-civil-id.pdf', 'shareholder-2-civil-id.pdf'].map((n, i) => ({ id: i + 1, ...SU_DONE_FILE(n) })) };
const SU_PRESETS = { phone: { f: SU_INIT }, otp: { f: { ...SU_INIT, wa: '98765432' } }, acct: { f: { ...SU_INIT, wa: '98765432' } }, type: { f: { ...SU_FILLED, type: '' } }, 'type-co': { scr: 'type', f: { ...SU_FILLED, type: 'company' } }, details: { f: { ...SU_FILLED, nameAr: '', nameEn: '', cid: '', nat: null, addr: '', paci: '' } }, docs: { f: SU_FILLED }, review: { f: SU_FULL }, 'docs-co': { scr: 'docs', f: { ...SU_CO_FULL, files: [] } }, 'review-co': { scr: 'review', f: SU_CO_FULL }, done: { f: SU_FULL } };

const SU_TWEAKS = /*EDITMODE-BEGIN*/{"device":"Mobile","lang":"Arabic","failEmail":false}/*EDITMODE-END*/;
const SU_DEV_W = { Desktop: null, Tablet: 834, Mobile: 390 };
const SU_EMBED = new URLSearchParams(location.search).get('embed') === '1';

function TenantSignupApp() {
  const [twRaw, setTweak] = useTweaks(SU_TWEAKS);
  const qs = new URLSearchParams(location.search);
  const tw = SU_EMBED ? { ...twRaw, device: 'Desktop', lang: qs.get('lang') === 'en' ? 'English' : 'Arabic', failEmail: qs.get('fail') === '1' } : twRaw;
  const dev = SU_DEV_W[tw.device] ? tw.device.toLowerCase() : 'desktop';
  React.useEffect(() => { document.documentElement.dataset.device = dev; }, [dev]);
  const en = tw.lang === 'English';
  const h = document.documentElement; h.lang = en ? 'en' : 'ar'; h.dir = en ? 'ltr' : 'rtl';
  React.useEffect(() => { document.title = en ? 'Create account · Warba United Co.' : 'إنشاء حساب · وربة المتحدة العقارية'; }, [en]);
  window.__auLang = (v) => setTweak('lang', v);
  window.__suFail = tw.failEmail;
  const key = qs.get('s') || 'phone'; const P = React.useMemo(() => SU_PRESETS[key] || SU_PRESETS.phone, []);
  const [scr, setScr] = React.useState(P.scr || key);
  const [f, setF] = React.useState(P.f);
  const [ui, setUiS] = React.useState({});
  const ref = React.useRef(f); ref.current = f;
  const a = {
    f, ui, ref,
    set: (p) => setF((o) => ({ ...o, ...(typeof p === 'function' ? p(o) : p) })),
    setUi: (p) => setUiS((o) => ({ ...o, ...p })),
    go: (s, uiPatch) => { setScr(s); setUiS({ ...(uiPatch || {}), err: {}, loading: false, alert: null, resendKey: Date.now() }); if (s === 'otp') setF((o) => ({ ...o, otp: '' })); window.scrollTo(0, 0); },
  };
  a.set = (p) => setF((o) => ({ ...o, ...(typeof p === 'function' ? p(o) : p) }));
  const S = { phone: TPhone, otp: TOtp, acct: TAcct, type: TType, details: TDetails, docs: TDocs, review: TReview, done: TDone };
  const C = S[scr] || TPhone;
  return (
    <React.Fragment>
      {dev === 'desktop' ? <C key={h.lang} a={a}></C> : (
        <div className="au-frame" style={{ width: SU_DEV_W[tw.device] }}>
          <iframe key={tw.device + h.lang + tw.failEmail} className="au-frame-if" title={tw.device} src={'Tenant Signup.html?embed=1&s=' + encodeURIComponent(scr) + '&lang=' + (en ? 'en' : 'ar') + (tw.failEmail ? '&fail=1' : '')}></iframe>
        </div>
      )}
      {!SU_EMBED && <TweaksPanel>
        <TweakSection label="Layout"></TweakSection>
        <TweakRadio label="Device" value={tw.device} options={['Desktop', 'Tablet', 'Mobile']} onChange={(v) => setTweak('device', v)}></TweakRadio>
        <TweakSection label="Content"></TweakSection>
        <TweakRadio label="Language" value={tw.lang} options={['Arabic', 'English']} onChange={(v) => setTweak('lang', v)}></TweakRadio>
        <TweakToggle label="Simulate email taken" value={tw.failEmail} onChange={(v) => setTweak('failEmail', v)}></TweakToggle>
        <TweakSection label="Jump to screen"></TweakSection>
        <TweakSelect label="Screen" value={key} options={[['phone', '1 · WhatsApp number'], ['otp', '1 · Verify code'], ['acct', '2 · Account'], ['type', '3 · Account type'], ['type-co', '3 · Company selected'], ['details', '4 · Civil ID details'], ['docs', '5 · Documents (individual)'], ['review', '6 · Review (individual)'], ['docs-co', '5 · Documents (company)'], ['review-co', '6 · Review (company)'], ['done', 'Account created']].map(([value, label]) => ({ value, label }))}
          onChange={(v) => { const q = new URLSearchParams(location.search); q.set('s', v); location.search = q.toString(); }}></TweakSelect>
      </TweaksPanel>}
    </React.Fragment>
  );
}
ReactDOM.createRoot(document.getElementById('root')).render(<TenantSignupApp></TenantSignupApp>);
