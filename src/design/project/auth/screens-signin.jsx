const AU_PHONE = '98765432', AU_EMAIL = 'abdullah.alrashidi@gmail.com', AU_MASK = 'a•••@gmail.com', AU_PASS = 'Warba2026';
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v || '');
const Ltr = ({ children }) => <span dir="ltr" className="num" style={{ unicodeBidi: 'isolate', whiteSpace: 'nowrap' }}>{children}</span>;

function useForm(a) {
  const E = a.ui.err || {};
  const setErr = (k, v) => a.setUi({ err: { ...(a.ui.err || {}), [k]: v } });
  const check = (rules) => {
    const err = {}; let first = null;
    rules.forEach(([k, id, msg]) => { if (msg) { err[k] = msg; if (!first) first = id; } });
    a.setUi({ err });
    if (first) setTimeout(() => { const el = document.getElementById(first); el && el.focus(); }, 0);
    return !first;
  };
  return { E, setErr, check };
}
const onEnter = (fn) => (e) => { e.preventDefault(); fn(); };
const vPhone = (v, cc) => auPhoneErr(v, cc ?? '+965');;
const vEmail = (v) => !v ? tr('أدخل البريد الإلكتروني', 'Enter your email') : !isEmail(v) ? tr('صيغة البريد الإلكتروني غير صحيحة', 'Enter a valid email address') : '';
const auWrongPass = () => tr('كلمة المرور غير صحيحة', 'Incorrect password');

function SignIn({ a }) {
  const { f, ui } = a; const { E, setErr, check } = useForm(a);
  const locked = ui.alert === 'locked', busy = ui.loading;
  const submit = () => {
    if (locked || busy) return;
    if (!check([['id', 'si-id', vPhone(f.id, f.cc)], ['pass', 'si-pass', f.pass ? '' : tr('أدخل كلمة المرور', 'Enter your password')]])) return;
    a.setUi({ loading: true, alert: null });
    setTimeout(() => {
      const known = f.id === AU_PHONE && (f.cc || '+965') === '+965';
      if (!known || f.pass !== AU_PASS) { const n = (ui.tries || 0) + 1; return a.setUi({ loading: false, tries: n, alert: n >= 5 ? 'locked' : 'creds', err: {} }); }
      a.go('review', { loading: false });
    }, 1100);
  };
  const idErr = E.id;
  return (
    <Shell w={400} split>
      <Head title={tr('تسجيل الدخول', 'Sign in')}>{tr('أهلاً بعودتك', 'Welcome back')}</Head>
      <form className="au-form" onSubmit={onEnter(submit)} noValidate>
        {locked && <Alert tone="danger" title={tr('تم قفل الحساب مؤقتاً', 'Account temporarily locked')}>{tr('لقد تجاوزت عدد المحاولات المسموح بها. حاول مرة أخرى بعد', "You've reached the maximum number of attempts. Try again in")} <Ltr>10</Ltr> {tr('دقائق.', 'minutes.')}</Alert>}
        {ui.alert === 'creds' && <Alert tone="danger" title={tr('بيانات الدخول غير صحيحة', 'Incorrect sign-in details')}>{tr('تحقق من رقم الهاتف وكلمة المرور ثم حاول مرة أخرى.', 'Check your phone number and password, then try again.')}</Alert>}
        {ui.alert === 'net' && <Alert tone="danger" title={tr('حدث خطأ في الخادم', 'Server error')}>{tr('حدث خطأ غير متوقع. حاول مرة أخرى بعد قليل.', 'Something went wrong on our end. Please try again shortly.')}</Alert>}
        <PhoneField id="si-id" value={f.id} cc={f.cc} onCc={(v) => a.set({ cc: v })} err={idErr} disabled={busy || locked} onChange={(v) => a.set({ id: v })} onBlur={() => E.id && f.id && setErr('id', vPhone(f.id, f.cc))}></PhoneField>
        <PassField id="si-pass" label={tr('كلمة المرور', 'Password')} value={f.pass} err={E.pass} disabled={busy || locked} onChange={(v) => a.set({ pass: v })} onBlur={() => E.pass && f.pass && E.pass !== auWrongPass() && setErr('pass', '')}></PassField>
        <div className="au-row">
          <Checkbox id="si-rem" label={tr('تذكرني', 'Remember me')} checked={!!f.remember} disabled={busy} onChange={(e) => a.set({ remember: e.target.checked })}></Checkbox>
          <a className="au-link" onClick={() => a.go('forgot')}>{tr('نسيت كلمة المرور؟', 'Forgot password?')}</a>
        </div>
        <input type="submit" hidden></input>
      </form>
      <div className="au-acts">
        <Button size="lg" block loading={busy} disabled={locked} onClick={submit}>{tr('تسجيل الدخول', 'Sign in')}</Button>
        <div className="au-or">{tr('أو', 'or')}</div>
        <div className="au-sso"><AppleBtn busy={ui.ssoBusy === 'apple'} disabled={!!ui.ssoBusy || busy} onClick={() => auSsoStart(a, 'apple')}></AppleBtn><GoogleBtn busy={ui.ssoBusy === 'google'} disabled={!!ui.ssoBusy || busy} onClick={() => auSsoStart(a, 'google')}></GoogleBtn></div>
        <div className="au-sub">{tr('ليس لديك حساب؟', "Don't have an account?")} <a className="au-link" onClick={() => a.go('su1')}>{tr('أنشئ حساباً', 'Sign up')}</a></div>
      </div>
    </Shell>
  );
}

function Forgot({ a }) {
  const { f, ui } = a; const { E, setErr, check } = useForm(a);
  const submit = () => {
    if (!check([['rphone', 'fp-phone', vPhone(f.rphone, f.rcc)]])) return;
    a.setUi({ loading: true });
    setTimeout(() => a.go('otp', { loading: false }, 'reset'), 900);
  };
  return (
    <Shell w={400} onBack={() => a.go('signin')}>
      <Head title={tr('نسيت كلمة المرور؟', 'Forgot your password?')}>{tr('أدخل رقم هاتفك وسنرسل لك رمز تحقق عبر واتساب.', "Enter your phone number and we'll send you a verification code on WhatsApp.")}</Head>
      <form className="au-form" onSubmit={onEnter(submit)} noValidate>
        <PhoneField id="fp-phone" value={f.rphone} cc={f.rcc} onCc={(v) => a.set({ rcc: v })} err={E.rphone} disabled={ui.loading} onChange={(v) => a.set({ rphone: v })} onBlur={() => f.rphone && setErr('rphone', vPhone(f.rphone, f.rcc))}></PhoneField>
        <input type="submit" hidden></input>
      </form>
      <div className="au-acts">
        <Button size="lg" block loading={ui.loading} onClick={submit}>{tr('إرسال الرمز', 'Send code')}</Button>
        <div className="au-sub">{tr('تذكرت كلمة المرور؟', 'Remembered your password?')} <a className="au-link" onClick={() => a.go('signin')}>{tr('تسجيل الدخول', 'Sign in')}</a></div>
      </div>
    </Shell>
  );
}

function ForgotSent({ a }) {
  return (
    <Shell w={400} onBack={() => a.go('forgot')}>
      <Head icon={<XIcon name="mail" size={30}></XIcon>} title={tr('تحقق من بريدك', 'Check your email')}>{tr('أرسلنا رابط إعادة التعيين إلى', 'We sent a reset link to')} <b><Ltr>{AU_MASK}</Ltr></b>. {tr('الرابط صالح لمدة ساعة واحدة.', 'The link is valid for one hour.')}</Head>
      <div className="au-acts">
        <Button size="lg" block onClick={() => a.go('signin')}>{tr('العودة إلى تسجيل الدخول', 'Back to sign in')}</Button>
        <div className="au-sub">{tr('لم يصلك البريد؟', "Didn't get the email?")} <Countdown key={a.ui.resendKey} from={a.ui.cd ?? 60} done={<a className="au-link" onClick={() => a.setUi({ resendKey: Date.now(), cd: 60 })}>{tr('إعادة الإرسال', 'Resend')}</a>} wait={(t) => <button className="au-link" disabled>{tr('إعادة الإرسال بعد', 'Resend in')} <Ltr>{t}</Ltr></button>}></Countdown></div>
      </div>
    </Shell>
  );
}

function NewPass({ a }) {
  const { f, ui } = a; const { E, setErr, check } = useForm(a);
  const mism = () => tr('كلمتا المرور غير متطابقتين', "Passwords don't match");
  const submit = () => {
    if (!check([['np', 'np-1', !f.np ? tr('أدخل كلمة المرور الجديدة', 'Enter a new password') : !passOk(f.np) ? tr('كلمة المرور لا تستوفي الشروط', "Password doesn't meet the requirements") : ''], ['np2', 'np-2', f.np2 !== f.np || !f.np2 ? mism() : '']])) return;
    a.setUi({ loading: true }); setTimeout(() => a.go('newpass-done', { loading: false }), 900);
  };
  return (
    <Shell w={400}>
      <Head title={tr('كلمة مرور جديدة', 'New password')}>{tr('اختر كلمة مرور لم تستخدمها من قبل.', "Choose a password you haven't used before.")}</Head>
      <form className="au-form" onSubmit={onEnter(submit)} noValidate>
        <div className="au-fld">
          <PassField id="np-1" label={tr('كلمة المرور الجديدة', 'New password')} autoComplete="new-password" value={f.np} err={E.np} disabled={ui.loading} onChange={(v) => a.set({ np: v })} onBlur={() => E.np && passOk(f.np) && setErr('np', '')}></PassField>
          <Rules value={f.np}></Rules>
        </div>
        <PassField id="np-2" label={tr('تأكيد كلمة المرور', 'Confirm password')} autoComplete="new-password" value={f.np2} err={E.np2} disabled={ui.loading} onChange={(v) => a.set({ np2: v })} onBlur={() => f.np2 && setErr('np2', f.np2 !== f.np ? mism() : '')}></PassField>
        <input type="submit" hidden></input>
      </form>
      <div className="au-acts"><Button size="lg" block loading={ui.loading} onClick={submit}>{tr('حفظ كلمة المرور', 'Save password')}</Button></div>
    </Shell>
  );
}

function Done({ a, icon = 'checkCircle', tone = 'success', title, text, btn, to }) {
  return (
    <Shell w={400}>
      <Head lg tone={tone} icon={<XIcon name={icon} size={icon === 'checkCircle' ? 44 : 36}></XIcon>} title={title}>{text}</Head>
      <div className="au-acts"><Button size="lg" block onClick={() => typeof to === 'function' ? to() : a.go(to)}>{btn}</Button></div>
    </Shell>
  );
}

function OtpScreen({ a }) {
  const { f, ui, ctx } = a; const st = ui.otp || 'idle';
  const phone = ctx === 'invite' ? '66123344' : ctx === 'reset' ? (f.rphone || AU_PHONE) : (f.phone || AU_PHONE);
  const nav = ctx === 'signup' ? { step: 1, total: 4, back: 'su1' } : ctx === 'invite' ? { step: 1, total: 2, back: 'invite' } : ctx === 'sso' ? { back: 'sso' } : { back: 'forgot' };
  const next = ctx === 'signup' ? 'su2' : ctx === 'invite' ? 'invite-2' : ctx === 'sso' ? (f.phone === AU_PHONE && (f.scc || '+965') === '+965' ? 'sso-linked' : 'su3') : 'newpass';
  const verify = (v) => {
    if (st === 'locked' || st === 'success') return;
    a.setUi({ otp: 'checking' });
    setTimeout(() => {
      if (v === '1234') { a.setUi({ otp: 'success' }); setTimeout(() => a.go(next, { otp: 'idle' }), 900); return; }
      const n = (ui.otpTries || 0) + 1;
      a.set({ otp: '' }); a.setUi({ otp: n >= 5 ? 'locked' : 'error', otpTries: n, shake: Date.now(), noFocus: false });
    }, 700);
  };
  const msg = {
    error: <Err>{tr('الرمز غير صحيح. تحقق من الرمز وحاول مرة أخرى.', 'Incorrect code. Check the code and try again.')}</Err>,
    expired: <Err>{tr('انتهت صلاحية الرمز. اطلب رمزاً جديداً.', 'This code has expired. Request a new one.')}</Err>,
    locked: <Err>{tr('محاولات كثيرة، حاول مرة أخرى بعد', 'Too many attempts. Try again in')} <Ltr>3</Ltr> {tr('دقائق.', 'minutes.')}</Err>,
    success: <span className="au-otp-ok"><XIcon name="checkCircle" size={16}></XIcon>{tr('تم التحقق', 'Verified')}</span>,
  }[st];
  const resend = () => a.setUi({ otp: 'idle', cd: 179, resendKey: Date.now() });
  return (
    <Shell w={400} step={nav.step} total={nav.total} onBack={() => a.go(nav.back, { otp: 'idle' })}>
      <Head title={tr('أدخل رمز التحقق', 'Enter verification code')}>{tr('أرسلنا رمزاً من', 'We sent a')} <Ltr>4</Ltr> {tr('أرقام عبر واتساب إلى', '-digit code on WhatsApp to')} <b><Ltr>+965 {fmtPhone(phone)}</Ltr></b> <a className="au-link" onClick={() => a.go(nav.back, { otp: 'idle' })}>{tr('تعديل الرقم', 'Change number')}</a></Head>
      <form className="au-form" style={{ gap: 12 }} onSubmit={onEnter(() => (f.otp || '').length === 4 && verify(f.otp))}>
        <Otp value={f.otp} shake={ui.shake} state={st} disabled={st === 'locked' || st === 'checking' || st === 'success'} autoFocus={!ui.noFocus}
          onChange={(v) => { a.set({ otp: v }); if (st === 'error' || st === 'expired') a.setUi({ otp: 'idle' }); }} onComplete={verify}></Otp>
        <div className="au-otp-msg">{msg}</div>
      </form>
      <div className="au-acts">
        <Button size="lg" block loading={st === 'checking'} disabled={(f.otp || '').length < 4 || st === 'locked' || st === 'expired'} onClick={() => verify(f.otp)}>{tr('تحقق', 'Verify')}</Button>
        <div className="au-resend">
          {st === 'locked' ? <span>{tr('يمكنك إعادة المحاولة بعد', 'You can try again in')} <Ltr>3:00</Ltr></span>
            : <Countdown key={ui.resendKey} from={ui.cd ?? 179} done={<span>{tr('لم يصلك الرمز؟', "Didn't get the code?")} <a className="au-link" onClick={resend}>{tr('إعادة إرسال الرمز', 'Resend code')}</a></span>} wait={(t) => <button className="au-link" disabled>{tr('إعادة إرسال الرمز بعد', 'Resend code in')} <Ltr>{t}</Ltr></button>}></Countdown>}
        </div>
      </div>
    </Shell>
  );
}

Object.assign(window, { SignIn, Forgot, ForgotSent, NewPass, Done, OtpScreen, useForm, onEnter, vPhone, vEmail, Ltr, AU_PHONE, AU_EMAIL, AU_MASK, isEmail });


function auSsoStart(a, prov) {
  if (a.ui.ssoBusy) return;
  a.setUi({ ssoBusy: prov });
  const d = AU_SSO[prov];
  setTimeout(() => { a.set({ sso: prov, name: d.name, email: d.email, phone: '' }); a.go(d.linked ? 'sso-welcome' : 'sso'); }, 700);
}

function SsoPhone({ a }) {
  const { f, ui } = a; const { E, setErr, check } = useForm(a);
  const prov = f.sso || 'google', d = AU_SSO[prov];
  const submit = () => {
    if (!check([['phone', 'sso-phone', vPhone(f.phone, f.scc)]])) return;
    a.setUi({ loading: true });
    setTimeout(() => a.go('otp', { loading: false }, 'sso'), 900);
  };
  return (
    <Shell w={400} onBack={() => a.go('signin')}>
      <Head title={tr('أدخل رقم هاتفك', 'Enter your phone number')}>{tr('حسابات وربة مرتبطة برقم الهاتف. إذا كان لديك حساب بهذا الرقم سنربطه بحساب ' + d.label + '، وإلا سننشئ لك حساباً جديداً.', 'Warba accounts are tied to a phone number. If you have an account with this number we will link it to ' + d.label + '. Otherwise we will create a new account.')}</Head>
      <div className="au-ssoid">
        <span className={'mk ' + prov}><SsoMark p={prov} size={18}></SsoMark></span>
        <span className="tx"><b>{f.name || d.name}</b><span><Ltr>{f.email || d.email}</Ltr></span></span>
        <a className="au-link" onClick={() => a.go('signin')}>{tr('تغيير', 'Change')}</a>
      </div>
      <form className="au-form" onSubmit={onEnter(submit)} noValidate>
        <PhoneField id="sso-phone" autoFocus value={f.phone} cc={f.scc} onCc={(v) => a.set({ scc: v })} err={E.phone} disabled={ui.loading} onChange={(v) => a.set({ phone: v })} onBlur={() => f.phone && setErr('phone', vPhone(f.phone, f.scc))}></PhoneField>
        <input type="submit" hidden></input>
      </form>
      <div className="au-acts">
        <Button size="lg" block loading={ui.loading} onClick={submit}>{tr('إرسال الرمز', 'Send code')}</Button>
        <div className="au-sub">{tr('سنرسل رمز تحقق عبر واتساب.', "We'll send a verification code on WhatsApp.")}</div>
      </div>
    </Shell>
  );
}

function SsoLinked({ a }) {
  const prov = a.f.sso || 'google', d = AU_SSO[prov];
  return (
    <Shell w={400}>
      <Head icon={<SsoMark p={prov} size={30}></SsoMark>} title={tr('تم ربط حساب ' + d.label, d.label + ' account linked')}>{tr('يمكنك الآن تسجيل الدخول إلى وربة باستخدام ' + d.label + ' أو برقم هاتفك وكلمة المرور.', 'You can now sign in to Warba with ' + d.label + ' or with your phone number and password.')}</Head>
      <div className="au-ssoid">
        <span className={'mk ' + prov}><SsoMark p={prov} size={18}></SsoMark></span>
        <span className="tx"><b>{a.f.name || d.name}</b><span><Ltr>{'+965 ' + fmtPhone(a.f.phone || AU_PHONE)}</Ltr></span></span>
        <span className="au-sum-tag ok">{tr('مرتبط', 'Linked')}</span>
      </div>
      <div className="au-acts">
        <Button size="lg" block onClick={() => (location.href = 'warba/MainAR.dc.html' + (auEn() ? '?lang=en' : ''))}>{tr('الذهاب إلى لوحة التحكم', 'Go to dashboard')}</Button>
      </div>
    </Shell>
  );
}

function SsoWelcome({ a }) {
  const prov = a.f.sso || 'google', d = AU_SSO[prov];
  const first = (a.f.name || d.name).split(' ')[0];
  React.useEffect(() => { if (a.ui.hold) return; const t = setTimeout(() => (location.href = 'warba/MainAR.dc.html' + (auEn() ? '?lang=en' : '')), 1800); return () => clearTimeout(t); }, []);
  return (
    <Shell w={400}>
      <Head icon={<SsoMark p={prov} size={30}></SsoMark>} title={tr('أهلاً بعودتك، ' + first, 'Welcome back, ' + first)}>{tr('تم التحقق عبر ' + d.label + '. جارٍ فتح لوحة التحكم…', 'Verified with ' + d.label + '. Opening your dashboard…')}</Head>
      <div className="au-ssoid">
        <span className={'mk ' + prov}><SsoMark p={prov} size={18}></SsoMark></span>
        <span className="tx"><b>{a.f.name || d.name}</b><span><Ltr>{a.f.email || d.email}</Ltr></span></span>
        <span className="au-spin" aria-hidden="true"></span>
      </div>
      <div className="au-acts">
        <div className="au-sub">{tr('لست أنت؟', 'Not you?')} <a className="au-link" onClick={() => a.go('signin')}>{tr('استخدم حساباً آخر', 'Use another account')}</a></div>
      </div>
    </Shell>
  );
}

Object.assign(window, { SsoPhone, SsoLinked, SsoWelcome, auSsoStart });