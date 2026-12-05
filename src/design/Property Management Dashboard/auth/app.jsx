const AU_FILLED = { id: '98765432', pass: 'Warba20' };
const AU_ACCT = { phone: '98765432', name: 'عبدالله الرشيدي', email: 'abdullah.rashidi@outlook.com', spass: 'Warba2026' };
const AU_CO = { ...AU_ACCT, type: 'pm', legal: 'شركة الرشيدي العقارية ذ.م.م', biz: 'شركة الرشيدي العقارية', addr: 'الشويخ، قطعة 1، شارع 10' };
const auPresets = () => ({
  signin: {}, 'signin-filled': { f: { ...AU_FILLED, remember: true } },
  'signin-wrong': { f: AU_FILLED, ui: { alert: 'creds', tries: 1 } },
  'signin-unknown': { f: { id: '55512345', pass: 'Warba2026' }, ui: { alert: 'creds', tries: 1 } },
  'signin-locked': { f: AU_FILLED, ui: { alert: 'locked', tries: 5 } },
  'signin-loading': { f: AU_FILLED, ui: { loading: true, hold: true } },
  'signin-net': { f: AU_FILLED, ui: { alert: 'net' } },
  forgot: { f: { rphone: '98765432' } },
  'forgot-sent': { ui: { cd: 59 } },
  newpass: { f: { np: 'warba20', np2: '' } }, 'newpass-strong': { scr: 'newpass', f: { np: 'Warba2026', np2: 'Warba2026' } },
  'newpass-done': {}, 'link-expired': {},
  otp: { ctx: 'reset', ui: { cd: 179, noFocus: true } },
  'otp-typing': { scr: 'otp', ctx: 'reset', f: { otp: '48' }, ui: { cd: 142 } },
  'otp-wrong': { scr: 'otp', ctx: 'reset', f: { otp: '' }, ui: { otp: 'error', cd: 121, noFocus: true } },
  'otp-expired': { scr: 'otp', ctx: 'reset', f: { otp: '4829' }, ui: { otp: 'expired', cd: 0, noFocus: true } },
  'otp-locked': { scr: 'otp', ctx: 'reset', f: { otp: '' }, ui: { otp: 'locked', noFocus: true } },
  'otp-ready': { scr: 'otp', ctx: 'reset', ui: { cd: 0, noFocus: true } },
  'otp-success': { scr: 'otp', ctx: 'reset', f: { otp: '1234' }, ui: { otp: 'success', cd: 98, noFocus: true, hold: true } },
  su1: { f: { phone: '98765432' } }, 'su1-taken': { scr: 'su1', f: { phone: '99001122' }, ui: { err: { phone: 'taken' } } },
  'su-otp': { scr: 'otp', ctx: 'signup', f: { otp: '' }, ui: { cd: 179, noFocus: true } },
  su2: { f: { ...AU_ACCT, spass: 'warba' } }, 'su2-taken': { scr: 'su2', f: { ...AU_ACCT, email: 'info@warba.com.kw', spass: 'Warba2026' }, ui: { err: { email: 'taken' } } },
  su3: { f: { ...AU_CO, files: { lic: { name: tr('الرخصة-التجارية.pdf', 'commercial-license.pdf'), size: tr('1.2 ميجابايت', '1.2 MB'), progress: 100 } } } },
  su4: { f: { ...AU_CO, plan: 'plus', agree: true } },
  'su4-terms': { scr: 'su4', f: { ...AU_CO, plan: 'plus' }, ui: { doc: 'terms' } },
  'verify-email': { ui: { cd: 47 } }, 'email-verified': {},
  'sso-welcome': { f: { sso: 'google', name: AU_SSO.google.name, email: AU_SSO.google.email }, ui: { hold: true } },
  sso: { f: { sso: 'google', name: AU_SSO.google.name, email: AU_SSO.google.email } }, 'sso-apple': { scr: 'sso', f: { sso: 'apple', name: AU_SSO.apple.name, email: AU_SSO.apple.email } },
  'sso-otp': { scr: 'otp', ctx: 'sso', f: { sso: 'google', name: AU_SSO.google.name, email: AU_SSO.google.email, phone: '98765432' }, ui: { cd: 52, noFocus: true } },
  'sso-linked': { f: { sso: 'google', name: AU_SSO.google.name, phone: '98765432' } },
  'sso-linked-apple': { scr: 'sso-linked', f: { sso: 'apple', name: AU_SSO.apple.name, phone: '98765432' } },
  'sso-welcome-apple': { scr: 'sso-welcome', f: { sso: 'apple', name: AU_SSO.apple.name, email: AU_SSO.apple.email }, ui: { hold: true } },
  'sso-new': { scr: 'su3', f: { sso: 'google', name: AU_SSO.google.name, email: AU_SSO.google.email, phone: '55512345' } },
  review: { f: { ...AU_CO, plan: 'plus' } }, 'review-verified': { scr: 'review', f: { ...AU_CO, plan: 'plus' }, ui: { emailOk: true } }, suspended: {},
  invite: {}, 'invite-otp': { scr: 'otp', ctx: 'invite', ui: { cd: 179, noFocus: true } }, 'invite-2': { f: { name: '', email: '', spass: '' } }, 'invite-done': {},
});

const AU_TWEAKS = /*EDITMODE-BEGIN*/{
  "device": "Desktop",
  "lang": "Arabic"
}/*EDITMODE-END*/;
const AU_DEV_W = { Desktop: null, Tablet: 834, Mobile: 390 };

const AU_EMBED = new URLSearchParams(location.search).get('embed') === '1';
function AuthApp() {
  const [twRaw, setTweak] = useTweaks(AU_TWEAKS);
  const qlang = new URLSearchParams(location.search).get('lang');
  const tw = AU_EMBED ? { ...twRaw, device: 'Desktop', lang: qlang === 'en' ? 'English' : 'Arabic' } : twRaw;
  const dev = AU_DEV_W[tw.device] ? tw.device.toLowerCase() : 'desktop';
  React.useEffect(() => { document.documentElement.dataset.device = dev; }, [dev]);
  const en = tw.lang === 'English';
  const h = document.documentElement; h.lang = en ? 'en' : 'ar'; h.dir = en ? 'ltr' : 'rtl';
  React.useEffect(() => { document.title = en ? 'Sign in · Warba United Co.' : 'تسجيل الدخول · وربة المتحدة العقارية'; setUiS((o) => ({ ...o, err: {} })); }, [en]);
  window.__auLang = (v) => setTweak('lang', v);
  const qs = new URLSearchParams(location.search);
  const key = qs.get('s') || 'signin'; const P = React.useMemo(() => auPresets()[key] || {}, []);
  const [scr, setScr] = React.useState(P.scr || key);
  const [ctx, setCtx] = React.useState(P.ctx || 'reset');
  const [f, setF] = React.useState(P.f || {});
  const [ui, setUiS] = React.useState(P.ui || {});
  const a = {
    f, ui, ctx,
    set: (p) => setF((o) => ({ ...o, ...p })),
    setUi: (p) => setUiS((o) => ({ ...o, ...p, hold: false })),
    setFile: (k, v) => setF((o) => ({ ...o, files: { ...(o.files || {}), [k]: v } })),
    go: (s, uiPatch, c) => { if (c) setCtx(c); setScr(s); setUiS({ ...(uiPatch || {}), err: {}, loading: false, alert: null, cd: undefined, resendKey: Date.now() }); if (s === 'otp') setF((o) => ({ ...o, otp: '' })); window.scrollTo(0, 0); },
  };
  const S = {
    signin: SignIn, forgot: Forgot, 'forgot-sent': ForgotSent, newpass: NewPass, otp: OtpScreen,
    'newpass-done': () => <Done a={a} title={tr('تم تغيير كلمة المرور', 'Password changed')} text={tr('يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة.', 'You can now sign in with your new password.')} btn={tr('تسجيل الدخول', 'Sign in')} to="signin"></Done>,
    'link-expired': () => <Done a={a} icon="time" tone="warning" title={tr('انتهت صلاحية الرابط', 'This link has expired')} text={tr('روابط إعادة التعيين صالحة لمدة ساعة واحدة. اطلب رابطاً جديداً للمتابعة.', 'Reset links are valid for one hour. Request a new link to continue.')} btn={tr('طلب رابط جديد', 'Request a new link')} to={() => { a.set({ method: 'email' }); a.go('forgot'); }}></Done>,
    'email-verified': () => <Done a={a} title={tr('تم تأكيد بريدك الإلكتروني', 'Your email is confirmed')} text={tr('شكراً، اكتمل التحقق من بيانات التواصل.', 'Thank you. Your contact details are verified.')} btn={tr('متابعة', 'Continue')} to={() => a.go('review', { emailOk: true })}></Done>,
    'invite-done': () => <Done a={a} title={tr('أهلاً بك في الفريق', 'Welcome to the team')} text={tr('انضممت إلى شركة الرشيدي العقارية بدور المحاسب.', 'You joined Al-Rashidi Real Estate Co. as Accountant.')} btn={tr('متابعة', 'Continue')} to={() => (location.href = 'warba/MainAR.dc.html')}></Done>,
    sso: SsoPhone, 'sso-linked': SsoLinked, 'sso-welcome': SsoWelcome, su1: Su1, su2: Su2, su3: Su3, su4: Su4, 'verify-email': VerifyEmail, review: Review, suspended: Suspended, invite: Invite, 'invite-2': Invite2,
  };
  window.__auGo = a.go;
  const C = S[scr] || SignIn;
  return (
    <React.Fragment>
      {dev === 'desktop' ? <C key={h.lang} a={a}></C> : (
        <div className="au-frame" style={{ width: AU_DEV_W[tw.device] }}>
          <iframe key={tw.device + h.lang} className="au-frame-if" title={tw.device} src={'Auth.html?embed=1&s=' + encodeURIComponent(key === scr ? key : scr) + '&lang=' + (en ? 'en' : 'ar') + (document.documentElement.dataset.theme === 'dark' ? '&theme=dark' : '')}></iframe>
        </div>
      )}
      {!AU_EMBED && <TweaksPanel>
        <TweakSection label="Layout"></TweakSection>
        <TweakRadio label="Device" value={tw.device} options={['Desktop', 'Tablet', 'Mobile']} onChange={(v) => setTweak('device', v)}></TweakRadio>
        <TweakSection label="Content"></TweakSection>
        <TweakRadio label="Language" value={tw.lang} options={['Arabic', 'English']} onChange={(v) => setTweak('lang', v)}></TweakRadio>
        <TweakSection label="Jump to screen"></TweakSection>
        <TweakSelect label="Screen" value={key} options={[['signin', 'Sign in'], ['forgot', 'Forgot password'], ['sso-welcome', 'Google · sign in (linked)'], ['sso-welcome-apple', 'Apple · sign in (linked)'], ['sso', 'Google · first time'], ['sso-apple', 'Apple · first time'], ['sso-linked', 'Google · just linked'], ['sso-linked-apple', 'Apple · just linked'], ['su1', 'Sign up · 1 Phone'], ['su2', 'Sign up · 2 Account'], ['su3', 'Sign up · 3 Account type'], ['su4', 'Sign up · 4 Plans'], ['review', 'Sign up · Done']].map(([value, label]) => ({ value, label }))}
          onChange={(v) => { const q = new URLSearchParams(location.search); q.set('s', v); location.search = q.toString(); }}></TweakSelect>
      </TweaksPanel>}
    </React.Fragment>
  );
}

(function () {
  const qs = new URLSearchParams(location.search);
  document.documentElement.dataset.theme = qs.get('theme') === 'dark' ? 'dark' : 'light';
  ReactDOM.createRoot(document.getElementById('root')).render(<AuthApp></AuthApp>);
})();
