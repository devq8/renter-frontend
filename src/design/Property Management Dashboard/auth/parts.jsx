const { Button, Input, Checkbox, Tabs, ProgressBar, Alert, Logo, Icon, Modal, Avatar } = window.WarbaDesignSystem_e413fa;

const AU_XI = {
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" stroke-width="1.7"/><path d="m4 7.5 8 5.5 8-5.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
  time: '<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.7"/><path d="M12 7.5V12l3 2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
  hourglass: '<path d="M7 3.5h10M7 20.5h10M8 3.5v3.2c0 1.3.6 2.5 1.7 3.3L12 12l-2.3 2c-1.1.8-1.7 2-1.7 3.3v3.2M16 3.5v3.2c0 1.3-.6 2.5-1.7 3.3L12 12l2.3 2c1.1.8 1.7 2 1.7 3.3v3.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 18.5h4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  eyeOff: '<path d="M4 4l16 16" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M10.6 6.1A9.8 9.8 0 0 1 12 6c4.6 0 8 3.6 9 6-.4 1-1.2 2.2-2.3 3.3M6.6 7.6C4.8 8.8 3.6 10.5 3 12c1 2.4 4.4 6 9 6 1.6 0 3-.4 4.2-1.1" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  alert: '<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/><path d="M12 7.5v5.2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="16.3" r="1.25" fill="currentColor"/>',
  pause: '<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.7"/><path d="M10 9v6M14 9v6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  check: '<path d="M5 12.5l4.2 4.2L19 7" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  checkCircle: '<circle cx="12" cy="12" r="9" fill="currentColor"/><path d="M8 12.3l2.8 2.8L16.2 9.5" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  globe: '<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.6"/><path d="M3.5 12h17M12 3.5c2.3 2.4 3.4 5.2 3.4 8.5s-1.1 6.1-3.4 8.5c-2.3-2.4-3.4-5.2-3.4-8.5S9.7 5.9 12 3.5Z" stroke="currentColor" stroke-width="1.6"/>',
  owner: '<path d="M4 20V10.5L12 4l8 6.5V20" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="12" r="2.2" stroke="currentColor" stroke-width="1.6"/><path d="M8.5 20c.4-2.2 1.8-3.6 3.5-3.6s3.1 1.4 3.5 3.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  wa: '<path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.85 9.85 0 0 0 12.04 2Zm5.8 14.1c-.24.68-1.42 1.3-1.95 1.35-.5.05-.97.23-3.27-.68-2.77-1.09-4.52-3.93-4.66-4.11-.13-.18-1.11-1.48-1.11-2.82 0-1.34.7-2 .95-2.28.25-.27.54-.34.72-.34l.52.01c.17 0 .39-.06.61.47.24.56.79 1.92.86 2.06.07.14.11.3.02.48-.09.18-.14.3-.27.46-.14.16-.29.36-.41.48-.14.14-.28.29-.12.56.16.27.71 1.17 1.52 1.9 1.05.93 1.93 1.22 2.2 1.36.27.14.43.11.59-.07.16-.18.68-.79.86-1.06.18-.27.36-.23.61-.14.25.09 1.59.75 1.86.89.27.14.45.2.52.32.07.11.07.66-.17 1.33Z"/>',
  apple: '<path fill="currentColor" d="M16.37 12.6c-.02-2.3 1.88-3.4 1.97-3.46-1.07-1.57-2.74-1.78-3.33-1.8-1.42-.14-2.77.83-3.49.83-.72 0-1.83-.81-3.01-.79-1.55.02-2.98.9-3.78 2.29-1.61 2.8-.41 6.94 1.16 9.21.77 1.11 1.68 2.36 2.88 2.31 1.16-.05 1.6-.75 3-.75s1.79.75 3.01.73c1.24-.02 2.03-1.13 2.79-2.25.88-1.29 1.24-2.53 1.26-2.6-.03-.01-2.42-.93-2.46-3.72ZM14.08 5.84c.64-.77 1.07-1.85.95-2.92-.92.04-2.03.61-2.69 1.38-.59.68-1.11 1.78-.97 2.83 1.02.08 2.07-.52 2.71-1.29Z"/>',
};
function XIcon({ name, size = 20, style }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={style} dangerouslySetInnerHTML={{ __html: AU_XI[name] }}></svg>;
}

const auDark = () => document.documentElement.dataset.theme === 'dark';
const auEn = () => document.documentElement.lang === 'en';
const tr = (ar, en) => auEn() ? en : ar;
const auDir = () => auEn() ? 'ltr' : 'rtl';
const fmtPhone = (d) => (d || '').length > 4 ? d.slice(0, 4) + ' ' + d.slice(4) : (d || '');
const fmtTime = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const auToggleLang = (e) => { e && e.preventDefault(); window.__auLang && window.__auLang(auEn() ? 'Arabic' : 'English'); };
const LangLink = ({ className }) => <a href="#lang" className={className} lang={auEn() ? 'ar' : 'en'} onClick={auToggleLang}>{auEn() ? 'عربي' : 'English'}</a>;

const AU_SHOW = [
  { k: 'contract', t: ['العقود', 'Contracts'], d: ['تابع كل عقد من مكان واحد: الوحدة، قيمة الإيجار، تواريخ الدفع، وحالة كل فاتورة.', 'Track every contract in one place: the unit, rent amount, payment dates and the status of each invoice.'] },
  { k: 'invoices', t: ['الفواتير', 'Invoices'], d: ['أصدر فواتير الإيجار والماء والكهرباء، وأرسل روابط الدفع والتذكيرات للمستأجرين تلقائياً.', 'Issue rent, water and electricity invoices, and send tenants payment links and reminders automatically.'] },
  { k: 'dashboard', t: ['لوحة التحكم', 'Dashboard'], d: ['نظرة سريعة على التحصيل والمبالغ المتأخرة وأداء عقاراتك.', 'A quick view of collections, overdue amounts and how your properties are performing.'] },
  { k: 'properties', t: ['العقارات', 'Properties'], d: ['أدر العقارات والوحدات والمستأجرين من مكان واحد.', 'Manage properties, units and tenants from one place.'] },
];
function Showcase() {
  const [i, setI] = React.useState(0);
  const en = auEn(), L = en ? 1 : 0, sfx = en ? '-en' : '';
  const go = (n) => setI((n + AU_SHOW.length) % AU_SHOW.length);
  const s = AU_SHOW[i];
  return (
    <aside className="au-show" aria-label={tr('جولة في النظام', 'Product tour')}>
      <div className="au-show-top">
        <LangLink className="au-show-lang"></LangLink>
        <Button size="lg" onClick={() => window.__auGo && window.__auGo('su1')}>{tr('إنشاء حساب', 'Sign up')}</Button>
      </div>
      <div className="au-dev"><div className="au-dev-scr">
        {AU_SHOW.map((x, k) => <img key={k + sfx} src={'assets/showcase/' + x.k + sfx + '.png'} alt="" aria-hidden="true" decoding="async" className={k === i ? 'on' : ''}></img>)}
      </div></div>
      <div className="au-show-txt" key={i}>
        <div className="au-show-h"><h2>{s.t[L]}</h2><span className="num" dir="ltr">{String(i + 1).padStart(2, '0')}/{String(AU_SHOW.length).padStart(2, '0')}</span></div>
        <p>{s.d[L]}</p>
      </div>
      <div className="au-show-nav">
        <button type="button" onClick={() => go(i - 1)}><Icon name={en ? 'ChevronBack' : 'ChevronForward'} size={18}></Icon>{tr('السابق', 'Previous')}</button>
        <div className="au-dots">{AU_SHOW.map((x, k) => <button key={k} type="button" aria-label={x.t[L]} className={k === i ? 'on' : ''} onClick={() => go(k)}></button>)}</div>
        <button type="button" onClick={() => go(i + 1)}>{tr('التالي', 'Next')}<Icon name={en ? 'ChevronForward' : 'ChevronBack'} size={18}></Icon></button>
      </div>
    </aside>
  );
}

const AuLogo = ({ height }) => <Logo variant={auDark() ? 'reverse-h' : 'horizontal'} lang={auEn() ? 'en' : 'ar'} basePath="warba/ds/warba/assets/logos" height={height} alt={tr('وربة المتحدة العقارية', 'Warba United Co.')}></Logo>;
const FootLinks = () => (
  <React.Fragment>
    <a href="#terms" target="_blank" rel="noopener noreferrer">{tr('الشروط والأحكام', 'Terms & conditions')}</a><span aria-hidden="true">·</span>
    <a href="#privacy" target="_blank" rel="noopener noreferrer">{tr('سياسة الخصوصية', 'Privacy policy')}</a><span aria-hidden="true">·</span>
    <a href="#contact" target="_blank" rel="noopener noreferrer">{tr('تواصل معنا', 'Contact us')}</a>
  </React.Fragment>
);

function SplitShell({ children }) {
  return (
    <div className="au-split">
      <section className="au-pane">
        <header className="au-pane-top"><AuLogo height={52}></AuLogo></header>
        <main className="au-pane-main"><div className="au-pane-form">{children}</div></main>
        <footer className="au-foot au-pane-foot"><FootLinks></FootLinks></footer>
      </section>
      <Showcase></Showcase>
    </div>
  );
}

function Shell({ w = 400, step, total, onBack, split, children }) {
  if (split) return <SplitShell>{children}</SplitShell>;
  return (
    <div className="au-page">
      <header className="au-top"><AuLogo height={56}></AuLogo></header>
      <main className="au-main">
        <div className="au-card" style={{ '--w': w + 'px' }}>
          {(step || onBack) && (
            <div className="au-prog">
              <div className="au-prog-row">
                {onBack && <button type="button" className="au-back" aria-label={tr('رجوع', 'Back')} onClick={onBack}><Icon name={auEn() ? 'ArrowBack' : 'ArrowForward'} size={20}></Icon></button>}
                {step && <span className="au-step">{tr('الخطوة', 'Step')} <span className="num">{step}</span> {tr('من', 'of')} <span className="num">{total}</span></span>}
              </div>
              {step && <ProgressBar value={(step / total) * 100} height={4}></ProgressBar>}
            </div>
          )}
          {children}
        </div>
      </main>
      <footer className="au-foot">
        <FootLinks></FootLinks><span aria-hidden="true">·</span>
        <span className="au-lang"><XIcon name="globe" size={14}></XIcon><LangLink></LangLink></span>
      </footer>
    </div>
  );
}

function Head({ icon, tone, lg, center, title, children }) {
  return (
    <div className={'au-head' + (center || icon ? ' c' : '')}>
      {icon && <div className={'au-ico ' + (tone || '') + (lg ? ' lg' : '')}>{icon}</div>}
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </div>
  );
}

const Err = ({ children }) => <span className="au-err" role="alert"><XIcon name="alert" size={14}></XIcon><span>{children}</span></span>;

function Field({ id, label, err, hint, ltr, children }) {
  return (
    <div className="au-fld">
      <label className="au-lbl" htmlFor={id}>{label}</label>
      <div dir={ltr ? 'ltr' : undefined}>{children}</div>
      {err ? <Err>{err}</Err> : hint ? <span className="au-hint">{hint}</span> : null}
    </div>
  );
}

const AU_CC = [
  { c: '+965', iso: 'KW', n: 8, s: ['41', '5', '6', '9'], ex: '9876 5432', ar: 'الكويت', en: 'Kuwait' },
  { c: '+966', iso: 'SA', n: 9, s: '5', ex: '5123 45678', ar: 'السعودية', en: 'Saudi Arabia' },
  { c: '+971', iso: 'AE', n: 9, s: '5', ex: '5012 34567', ar: 'الإمارات', en: 'the UAE' },
  { c: '+974', iso: 'QA', n: 8, s: '3567', ex: '3312 3456', ar: 'قطر', en: 'Qatar' },
  { c: '+973', iso: 'BH', n: 8, s: '3', ex: '3600 1234', ar: 'البحرين', en: 'Bahrain' },
  { c: '+968', iso: 'OM', n: 8, s: '79', ex: '9212 3456', ar: 'عُمان', en: 'Oman' },
  { c: '+20', iso: 'EG', n: 10, s: '1', ex: '1001 234567', ar: 'مصر', en: 'Egypt' },
  { c: '+962', iso: 'JO', n: 9, s: '7', ex: '7901 23456', ar: 'الأردن', en: 'Jordan' },
  { c: '+961', iso: 'LB', n: 8, s: '378', ex: '7112 3456', ar: 'لبنان', en: 'Lebanon' },
  { c: '+964', iso: 'IQ', n: 10, s: '7', ex: '7912 345678', ar: 'العراق', en: 'Iraq' },
  { c: '+963', iso: 'SY', n: 9, s: '9', ex: '9441 23456', ar: 'سوريا', en: 'Syria' },
  { c: '+970', iso: 'PS', n: 9, s: '5', ex: '5991 23456', ar: 'فلسطين', en: 'Palestine' },
  { c: '+212', iso: 'MA', n: 9, s: '67', ex: '6501 23456', ar: 'المغرب', en: 'Morocco' },
  { c: '+213', iso: 'DZ', n: 9, s: '567', ex: '5512 34567', ar: 'الجزائر', en: 'Algeria' },
  { c: '+216', iso: 'TN', n: 8, s: '2459', ex: '2012 3456', ar: 'تونس', en: 'Tunisia' },
  { c: '+249', iso: 'SD', n: 9, s: '19', ex: '9112 31234', ar: 'السودان', en: 'Sudan' },
  { c: '+967', iso: 'YE', n: 9, s: '7', ex: '7123 45678', ar: 'اليمن', en: 'Yemen' },
  { c: '+91', iso: 'IN', n: 10, s: '6789', ex: '9123 456789', ar: 'الهند', en: 'India' },
  { c: '+92', iso: 'PK', n: 10, s: '3', ex: '3012 345678', ar: 'باكستان', en: 'Pakistan' },
  { c: '+63', iso: 'PH', n: 10, s: '9', ex: '9051 234567', ar: 'الفلبين', en: 'the Philippines' },
  { c: '+880', iso: 'BD', n: 10, s: '1', ex: '1812 345678', ar: 'بنغلاديش', en: 'Bangladesh' },
  { c: '+94', iso: 'LK', n: 9, s: '7', ex: '7123 45678', ar: 'سريلانكا', en: 'Sri Lanka' },
  { c: '+977', iso: 'NP', n: 10, s: '9', ex: '9841 234567', ar: 'نيبال', en: 'Nepal' },
  { c: '+44', iso: 'GB', n: 10, s: '7', ex: '7400 123456', ar: 'المملكة المتحدة', en: 'the UK' },
  { c: '+1', iso: 'US', n: 10, s: '23456789', ex: '2015 550123', ar: 'الولايات المتحدة', en: 'the US' },
  { c: '+90', iso: 'TR', n: 10, s: '5', ex: '5012 345678', ar: 'تركيا', en: 'Turkey' },
  { c: '+98', iso: 'IR', n: 10, s: '9', ex: '9121 234567', ar: 'إيران', en: 'Iran' },
];
const auPre = (s) => Array.isArray(s) ? s : s.split('');
const auStarts = (s) => { const d = auPre(s); return d.length === 1 ? d[0] : d.slice(0, -1).join(tr('، ', ', ')) + tr(' أو ', ' or ') + d[d.length - 1]; };
const auPhoneErr = (v, cc) => {
  const k = AU_CC.find((x) => x.c === cc);
  if (!v) return tr('أدخل رقم الهاتف', 'Enter your phone number');
  if (!cc || cc === '+') return tr('أدخل رمز الدولة', 'Enter the country code');
  if (!k) return v.length < 6 ? tr('رقم الهاتف قصير جداً', 'Phone number is too short') : '';
  if (v.length !== k.n || !auPre(k.s).some((x) => v.startsWith(x))) return tr('رقم الهاتف في ' + k.ar + ' يتكوّن من ' + k.n + ' أرقام ويبدأ بـ ' + auStarts(k.s), 'Mobile numbers in ' + k.en + ' are ' + k.n + ' digits and start with ' + auStarts(k.s));
  return '';
};
const auCcFind = (cc) => AU_CC.find((x) => x.c === cc);
const auCcLen = (cc) => (auCcFind(cc) || { n: 15 }).n;
function PhoneField({ id = 'phone', label, hint, value, onChange, err, onBlur, disabled, autoFocus, cc, onCc }) {
  const [own, setOwn] = React.useState('+965');
  const code = cc ?? own, hit = auCcFind(code), max = auCcLen(code);
  const set = (raw) => {
    const v = '+' + raw.replace(/\D/g, '').slice(0, 4);
    onCc ? onCc(v) : setOwn(v);
    const n = auCcLen(v); if ((value || '').length > n) onChange((value || '').slice(0, n));
  };
  const pfx = (
    <span className="au-cc">
      <span className="au-flag">{hit ? <img src={(hit.iso === 'KW' ? 'assets/flags/kw.svg' : 'https://cdn.jsdelivr.net/gh/lipis/flag-icons@7.2.3/flags/4x3/' + hit.iso.toLowerCase() + '.svg')} alt={hit.iso} width="20" height="15"></img> : <span className="au-flag-x" aria-hidden="true"></span>}</span>
      <input className="au-cc-in" type="text" inputMode="tel" autoComplete="tel-country-code" aria-label={tr('رمز الدولة', 'Country code')} dir="ltr" disabled={disabled} value={code} onChange={(e) => set(e.target.value)} style={{ width: Math.max(3, code.length) + 'ch' }}></input>
    </span>
  );
  return (
    <Field id={id} label={label || tr('رقم الهاتف', 'Phone number')} err={err} hint={hint} ltr>
      <Input id={id} size="lg" error={!!err} disabled={disabled} autoFocus={autoFocus} prefix={pfx} inputMode="numeric" autoComplete="tel-national" placeholder={hit ? hit.ex : ''}
        value={fmtPhone(value)} onBlur={onBlur} onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, max))}></Input>
    </Field>
  );
}

function PassField({ id, label, value, onChange, err, onBlur, disabled, autoComplete = 'current-password' }) {
  const [show, setShow] = React.useState(false);
  return (
    <Field id={id} label={label} err={err}>
      <div className={'au-pass' + (auEn() ? '' : ' rtl')}><Input id={id} size="lg" type={show ? 'text' : 'password'} error={!!err} disabled={disabled} value={value} onBlur={onBlur} autoComplete={autoComplete} dir="ltr" style={{ textAlign: auEn() ? 'left' : 'right' }}
        onChange={(e) => onChange(e.target.value)}
        suffix={<button type="button" className="au-eye" aria-label={show ? tr('إخفاء كلمة المرور', 'Hide password') : tr('إظهار كلمة المرور', 'Show password')} onClick={() => setShow(!show)}>{show ? <XIcon name="eyeOff" size={20}></XIcon> : <Icon name="Eye" size={20}></Icon>}</button>}></Input></div>
    </Field>
  );
}

const AU_RULES = [[['8 خانات على الأقل', 'At least 8 characters']], [['حرف أبجدي واحد على الأقل', 'At least one letter']], [['رقم واحد على الأقل', 'At least one number']]];
const AU_TESTS = [(v) => v.length >= 8, (v) => /[A-Za-z\u0600-\u06FF]/.test(v), (v) => /\d/.test(v)];
const passOk = (v) => AU_TESTS.every((t) => t(v || ''));
function Rules({ value }) {
  if (passOk(value)) return <span className="au-strong"><XIcon name="check" size={14}></XIcon>{tr('كلمة مرور قوية', 'Strong password')}</span>;
  return (
    <ul className="au-rules" aria-live="polite">
      {AU_RULES.map(([[ar, en]], k) => { const ok = AU_TESTS[k](value || ''); return <li key={k} className={ok ? 'ok' : ''}>{ok ? <XIcon name="checkCircle" size={14}></XIcon> : <span className="dot"></span>}{tr(ar, en)}</li>; })}
    </ul>
  );
}

function Countdown({ from, done, wait }) {
  const [s, setS] = React.useState(from);
  React.useEffect(() => { setS(from); }, [from]);
  React.useEffect(() => { if (s <= 0) return; const t = setTimeout(() => setS(s - 1), 1000); return () => clearTimeout(t); }, [s]);
  return s > 0 ? wait(fmtTime(s)) : done;
}

function Otp({ value, onChange, state, shake, disabled, onComplete, autoFocus }) {
  const ref = React.useRef(null);
  const [foc, setFoc] = React.useState(false);
  const d = (value || '').split('');
  const focus = () => { const el = ref.current; if (!el) return; el.focus(); const n = el.value.length; try { el.setSelectionRange(n, n); } catch (e) {} };
  React.useEffect(() => { if (autoFocus && !disabled) focus(); }, []);
  React.useEffect(() => { if (shake && state === 'error') { const t = setTimeout(focus, 0); return () => clearTimeout(t); } }, [shake]);
  React.useEffect(() => {
    if (!('OTPCredential' in window) || disabled) return;
    const ac = new AbortController();
    navigator.credentials.get({ otp: { transport: ['sms'] }, signal: ac.signal }).then((o) => { if (o && o.code) { const v = o.code.replace(/\D/g, '').slice(0, 4); onChange(v); v.length === 4 && onComplete && onComplete(v); } }).catch(() => {});
    return () => ac.abort();
  }, [disabled]);
  const put = (raw) => { const v = raw.replace(/\D/g, '').slice(0, 4); onChange(v); if (v.length === 4) onComplete && onComplete(v); };
  const cur = Math.min(d.length, 3);
  return (
    <div key={shake} className={'au-otp' + (state === 'error' || state === 'expired' ? ' err' : '') + (state === 'success' ? ' ok' : '') + (shake && state === 'error' ? ' shake' : '') + (disabled ? ' dis' : '')} dir="ltr" onClick={focus}>
      <input ref={ref} className="au-otp-in" type="text" name="one-time-code" inputMode="numeric" pattern="[0-9]*" autoComplete="one-time-code" maxLength={4} value={value || ''} disabled={disabled}
        aria-label={tr('رمز التحقق', 'Verification code')} data-1p-ignore="true" data-lpignore="true" data-form-type="other"
        onFocus={() => setFoc(true)} onBlur={() => setFoc(false)} onChange={(e) => put(e.target.value)}
        onPaste={(e) => { e.preventDefault(); put(e.clipboardData.getData('text') || ''); }}></input>
      {Array.from({ length: 4 }, (_, i) => <span key={i} className={'b' + (foc && i === cur ? ' cur' : '') + (d[i] ? ' on' : '')} aria-hidden="true">{d[i] || ''}</span>)}
    </div>
  );
}

function Choice({ on, onClick, icon, title, desc, children, className }) {
  return (
    <button type="button" role="radio" aria-checked={on} className={'au-choice ' + (on ? 'on ' : '') + (className || '')} onClick={onClick}>
      {on ? <span className="tick"><XIcon name="check" size={14}></XIcon></span> : <span className="rad"></span>}
      {icon && <span className="ci">{icon}</span>}
      <b>{title}</b>
      {desc && <span className="d">{desc}</span>}
      {children}
    </button>
  );
}

function DocRow({ label, file, onPick, onRemove }) {
  const done = file && file.progress >= 100;
  return (
    <li className={'au-doc' + (done ? ' ok' : '')}>
      <span className="ic">{done ? <XIcon name="checkCircle" size={18}></XIcon> : <Icon name="DocumentText" size={18}></Icon>}</span>
      <span className="tx"><b>{label}</b>{file && (done ? <span title={file.name}><bdi dir="ltr">{file.name}</bdi> · {file.size}</span> : <span>{tr('جارٍ الرفع…', 'Uploading…')} <span className="num">{file.progress}%</span></span>)}</span>
      {file
        ? <button type="button" className="au-doc-x" aria-label={tr('إزالة ', 'Remove ') + file.name} onClick={onRemove}><Icon name="Close" size={16}></Icon></button>
        : <label className="au-doc-up"><input type="file" accept=".pdf,image/*" aria-label={label} onChange={(e) => { const f = e.target.files[0]; f && onPick(f); e.target.value = ''; }}></input><Icon name="CloudUpload" size={16}></Icon>{tr('رفع', 'Upload')}</label>}
      {file && !done && <span className="bar"><ProgressBar value={file.progress} height={3}></ProgressBar></span>}
    </li>
  );
}

function UploadTile({ label, file, onPick, onRemove }) {
  const [drag, setDrag] = React.useState(false);
  if (file) {
    const img = /\.(jpe?g|png|heic)$/i.test(file.name);
    return (
      <div className="au-file">
        <span className="h">{label}</span>
        <div className="r">
          <span className="th">{img ? <Icon name="Image" size={20}></Icon> : <Icon name="DocumentText" size={20}></Icon>}<span>{img ? 'JPG' : 'PDF'}</span></span>
          <span className="nm"><b title={file.name}>{file.name}</b><span>{file.size}</span></span>
          <button type="button" className="x" aria-label={tr('إزالة ', 'Remove ') + file.name} onClick={onRemove}><Icon name="Close" size={18}></Icon></button>
        </div>
        {file.progress < 100
          ? <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}><ProgressBar value={file.progress} height={4}></ProgressBar><span className="au-hint">{tr('جارٍ الرفع…', 'Uploading…')} <span className="num">{file.progress}%</span></span></div>
          : <span className="st ok"><XIcon name="checkCircle" size={14}></XIcon>{tr('تم الرفع', 'Uploaded')}</span>}
      </div>
    );
  }
  return (
    <label className={'au-tile' + (drag ? ' drag' : '')} onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; f && onPick(f); }}>
      <input type="file" accept=".pdf,image/*" aria-label={label} onChange={(e) => { const f = e.target.files[0]; f && onPick(f); e.target.value = ''; }}></input>
      <span className="ti"><Icon name="CloudUpload" size={28}></Icon></span>
      <b>{label}</b>
      <span>{tr('اسحب الملف هنا أو ', 'Drag a file here or ')}<u>{tr('اختر ملفاً', 'choose a file')}</u></span>
      <span>{tr('PDF أو صورة، حتى 10 ميجابايت', 'PDF or image, up to 10 MB')}</span>
    </label>
  );
}

function AppleBtn({ onClick, busy, disabled }) {
  return <button type="button" className="au-apple" aria-busy={busy || undefined} disabled={disabled} onClick={onClick}>{busy ? <span className="au-spin au-spin-sm" role="status" aria-label={tr('جارٍ التحميل', 'Loading')}></span> : <React.Fragment><XIcon name="apple" size={20}></XIcon><span className="lg">{tr('تسجيل الدخول باستخدام Apple', 'Sign in with Apple')}</span><span className="sm">Apple</span></React.Fragment>}</button>;
}
const AU_G = '<path fill="#4285F4" d="M21.6 12.23c0-.7-.06-1.37-.18-2.02H12v3.83h5.38a4.6 4.6 0 0 1-2 3.02v2.5h3.24c1.9-1.75 2.98-4.32 2.98-7.33Z"/><path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.43l-3.24-2.5c-.9.6-2.04.96-3.38.96-2.6 0-4.8-1.76-5.59-4.12H3.07v2.58A10 10 0 0 0 12 22Z"/><path fill="#FBBC05" d="M6.41 13.91a6 6 0 0 1 0-3.82V7.51H3.07a10 10 0 0 0 0 8.98l3.34-2.58Z"/><path fill="#EA4335" d="M12 5.98c1.47 0 2.79.5 3.83 1.5l2.87-2.88A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.93 5.51l3.34 2.58C7.2 7.74 9.4 5.98 12 5.98Z"/>';
const AU_SSO = {
  apple: { label: 'Apple', name: 'عبدالله الرشيدي', email: 'k7x2m9q4@privaterelay.appleid.com', linked: false },
  google: { label: 'Google', name: 'عبدالله الرشيدي', email: 'abdullah.rashidi@gmail.com', linked: true },
};
const SsoMark = ({ p, size = 20 }) => p === 'apple' ? <XIcon name="apple" size={size}></XIcon> : <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: AU_G }}></svg>;
function GoogleBtn({ onClick, busy, disabled }) {
  return <button type="button" className="au-google" aria-busy={busy || undefined} disabled={disabled} onClick={onClick}>{busy ? <span className="au-spin au-spin-sm" role="status" aria-label={tr('جارٍ التحميل', 'Loading')}></span> : <React.Fragment><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: AU_G }}></svg><span className="lg">{tr('تسجيل الدخول باستخدام Google', 'Sign in with Google')}</span><span className="sm">Google</span></React.Fragment>}</button>;
}

Object.assign(window, { XIcon, Shell, SplitShell, Showcase, Head, Err, Field, PhoneField, PassField, AU_CC, auCcLen, auCcFind, auPhoneErr, Rules, passOk, Countdown, Otp, Choice, UploadTile, DocRow, AppleBtn, GoogleBtn, AU_SSO, SsoMark, fmtPhone, fmtTime, auDark, auEn, tr, auDir });
