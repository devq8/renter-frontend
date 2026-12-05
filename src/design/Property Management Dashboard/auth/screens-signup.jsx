function Su1({ a }) {
  const { f, ui } = a; const { E, setErr, check } = useForm(a);
  const submit = () => {
    if (!check([['phone', 'su-phone', vPhone(f.phone, f.scc)]])) return;
    a.setUi({ loading: true });
    setTimeout(() => f.phone === '99001122' ? a.setUi({ loading: false, err: { phone: 'taken' } }) : a.go('otp', { loading: false, otp: 'idle' }, 'signup'), 900);
  };
  const err = E.phone === 'taken' ? <span>{tr('هذا الرقم مسجّل لدينا.', 'This number is already registered.')} <a className="au-link" onClick={() => a.go('signin')}>{tr('تسجيل الدخول', 'Sign in')}</a></span> : E.phone;
  return (
    <Shell w={480} step={1} total={4} onBack={() => a.go('signin')}>
      <Head title={tr('لنبدأ برقم هاتفك', "Let's start with your phone number")}>{tr('سنرسل لك رمز تحقق عبر واتساب.', "We'll send you a verification code on WhatsApp.")}</Head>
      <form className="au-form" onSubmit={onEnter(submit)} noValidate>
        <PhoneField id="su-phone" value={f.phone} cc={f.scc} onCc={(v) => a.set({ scc: v })} err={err} disabled={ui.loading} onChange={(v) => { a.set({ phone: v }); E.phone === 'taken' && setErr('phone', ''); }} onBlur={() => f.phone && E.phone !== 'taken' && setErr('phone', vPhone(f.phone, f.scc))}></PhoneField>
        <input type="submit" hidden></input>
      </form>
      <div className="au-acts">
        <Button size="lg" block loading={ui.loading} onClick={submit}>{tr('إرسال الرمز', 'Send code')}</Button>
        <div className="au-sub">{tr('لديك حساب؟', 'Already have an account?')} <a className="au-link" onClick={() => a.go('signin')}>{tr('سجّل الدخول', 'Sign in')}</a></div>
      </div>
    </Shell>
  );
}

const AU_TAKEN_EMAILS = ['abdullah.alrashidi@gmail.com', 'info@warba.com.kw', 'info@wuc.com.kw'];
const auTaken = (v) => AU_TAKEN_EMAILS.includes((v || '').trim().toLowerCase());
const auNameErr = () => tr('أدخل الاسم الكامل', 'Enter your full name');
function AccountFields({ a, prefix }) {
  const { f, ui } = a; const { E, setErr } = useForm(a);
  return (
    <React.Fragment>
      <Field id={prefix + '-name'} label={tr('الاسم الكامل', 'Full name')} err={E.name}><Input id={prefix + '-name'} size="lg" error={!!E.name} disabled={ui.loading} value={f.name} autoComplete="name" onChange={(e) => a.set({ name: e.target.value })} onBlur={() => setErr('name', f.name ? '' : auNameErr())}></Input></Field>
      <Field id={prefix + '-email'} label={tr('البريد الإلكتروني', 'Email')} err={E.email === 'taken' ? <span>{tr('هذا البريد مسجّل لدينا.', 'This email is already registered.')} <a className="au-link" onClick={() => a.go('signin')}>{tr('تسجيل الدخول', 'Sign in')}</a></span> : E.email} hint={tr('سنرسل رابط تأكيد إلى بريدك', "We'll send a confirmation link to your email")}><Input id={prefix + '-email'} size="lg" type="email" dir="ltr" error={!!E.email} disabled={ui.loading} value={f.email} placeholder="name@example.com" autoComplete="email" onChange={(e) => { a.set({ email: e.target.value }); E.email === 'taken' && setErr('email', ''); }} onBlur={() => f.email && setErr('email', vEmail(f.email) || (auTaken(f.email) ? 'taken' : ''))}></Input></Field>
      <div className="au-fld">
        <PassField id={prefix + '-pass'} label={tr('كلمة المرور', 'Password')} autoComplete="new-password" value={f.spass} err={E.spass} disabled={ui.loading} onChange={(v) => a.set({ spass: v })} onBlur={() => E.spass && passOk(f.spass) && setErr('spass', '')}></PassField>
        <Rules value={f.spass}></Rules>
      </div>
    </React.Fragment>
  );
}
const acctRules = (f, p) => [['name', p + '-name', f.name ? '' : auNameErr()], ['email', p + '-email', vEmail(f.email) || (auTaken(f.email) ? 'taken' : '')], ['spass', p + '-pass', !f.spass ? tr('أدخل كلمة المرور', 'Enter a password') : !passOk(f.spass) ? tr('كلمة المرور لا تستوفي الشروط', "Password doesn't meet the requirements") : '']];
const Verified = ({ phone }) => <div className="au-verified"><span className="l"><span className="k">{tr('رقم الهاتف', 'Phone number')}</span><span className="v"><Ltr>+965 {phone}</Ltr></span></span><span className="au-ok"><XIcon name="checkCircle" size={16}></XIcon>{tr('تم التحقق', 'Verified')}</span></div>;

function Su2({ a }) {
  const { f } = a; const { check } = useForm(a);
  const submit = () => check(acctRules(f, 'su2')) && a.go('su3');
  return (
    <Shell w={480} step={2} total={4} onBack={() => a.go('su1')}>
      <Head title={tr('حسابك', 'Your account')}>{tr('بيانات الدخول إلى حسابك في وربة.', 'Your sign-in details for Warba.')}</Head>
      <form className="au-form" onSubmit={onEnter(submit)} noValidate>
        <Verified phone={fmtPhone(f.phone || AU_PHONE)}></Verified>
        <AccountFields a={a} prefix="su2"></AccountFields>
        <input type="submit" hidden></input>
      </form>
      <div className="au-acts"><Button size="lg" block onClick={submit}>{tr('التالي', 'Next')}</Button></div>
    </Shell>
  );
}

function Su3({ a }) {
  const { f } = a; const { E, setErr, check } = useForm(a); const files = f.files || {};
  const pick = (k) => (file) => {
    const size = file.size > 1048576 ? (file.size / 1048576).toFixed(1) + tr(' ميجابايت', ' MB') : Math.max(1, Math.round(file.size / 1024)) + tr(' كيلوبايت', ' KB');
    if (file.size > 10485760) return setErr('docs', tr('حجم الملف أكبر من 10 ميجابايت', 'File is larger than 10 MB'));
    let p = 0; const tick = () => { p = Math.min(100, p + 20); a.setFile(k, { name: file.name, size, progress: p }); if (p < 100) setTimeout(tick, 300); };
    setErr('docs', ''); tick();
  };
  const legalErr = () => tr('أدخل الاسم القانوني', 'Enter the legal name');
  const bizErr = () => tr('أدخل الاسم التجاري', 'Enter the trade name'), addrErr = () => tr('أدخل العنوان', 'Enter the address');
  const submit = () => check([['type', 'su3-type', f.type ? '' : tr('اختر كيف يظهر اسمك في العقود', 'Choose how you appear on contracts')]]) && a.go('su4');
  const docs = f.type === 'owner'
    ? [['deed', tr('شهادة ملكية العقار', 'Property ownership certificate')], ['civil', tr('البطاقة المدنية للمالك', "Owner's civil ID")], ['iban', tr('شهادة IBAN من البنك', 'IBAN certificate from the bank')]]
    : [['lic', tr('الرخصة التجارية', 'Commercial license')], ['cr', tr('شهادة مستخرج السجل التجاري', 'Commercial registry extract')], ['sig', tr('اعتماد التوقيع', 'Authorized signature certificate')], ['civils', tr('البطاقات المدنية للمدير وجميع الملّاك', 'Civil IDs of the manager and all owners')], ['iban', tr('شهادة IBAN من البنك', 'IBAN certificate from the bank')]];
  return (
    <Shell w={480} step={3} total={4} onBack={() => a.go(a.f.sso ? 'sso' : 'su2')}>
      <Head title={tr('بيانات الحساب', 'Account details')}>{tr('يمكنك إكمال بقية البيانات، مثل الاسم القانوني والمستندات، لاحقاً من لوحة التحكم عند تفعيل حسابك.', 'You can complete the remaining details, such as your legal name and documents, later from your dashboard when activating your account.')}</Head>
      <form className="au-form" onSubmit={onEnter(submit)} noValidate>
        <div className="au-fld">
          <span className="au-lbl" id="su3-type-l">{tr('باسم من تُصدر العقود؟', 'Whose name appears on the contracts?')}</span>
          <span className="au-hint" style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: -2 }}>{tr('يظهر هذا الاسم كطرف مؤجّر في عقود الإيجار والفواتير.', 'This name appears as the landlord on lease contracts and invoices.')}</span>
          <div className="au-grid2" role="radiogroup" aria-labelledby="su3-type-l" id="su3-type" tabIndex={-1}>
            <Choice on={f.type === 'pm'} onClick={() => { a.set({ type: 'pm' }); setErr('type', ''); }} icon={<Icon name="Business" size={22}></Icon>} title={tr('باسم شركة', 'A company')} desc={tr('تظهر الشركة كطرف مؤجّر في العقد، وتحتاج إلى رخصة تجارية', 'The company is the landlord on the contract. Requires a commercial license')}></Choice>
            <Choice on={f.type === 'owner'} onClick={() => { a.set({ type: 'owner' }); setErr('type', ''); setErr('biz', ''); }} icon={<XIcon name="owner" size={22}></XIcon>} title={tr('باسمي كفرد', 'Me, as an individual')} desc={tr('يظهر اسمك الشخصي كطرف مؤجّر في العقد', 'Your personal name is the landlord on the contract')}></Choice>
          </div>
          {E.type && <Err>{E.type}</Err>}
        </div>
      </form>
      <div className="au-acts"><Button size="lg" block onClick={submit}>{tr('التالي', 'Next')}</Button></div>
    </Shell>
  );
}

const auPlans = () => [
  { k: 'demo', tone: 'demo', chip: 'Demo', t: tr('تجريبي', 'Demo'), sub: tr('استكشف النظام قبل التفعيل', 'Explore before activation'), price: tr('مجاناً', 'Free'), unit: '',
    f: [tr('لوحة تحكم ببيانات تجريبية', 'Dashboard with sample data'), tr('جرّب إصدار العقود والفواتير', 'Try creating contracts and invoices'), tr('بدون تحصيل فعلي حتى التفعيل', 'No real collection until activation')] },
  { k: 'basic', tone: 'light', chip: 'Basic', t: tr('أساسي', 'Basic'), sub: tr('تحصيل الإيجار', 'Rent collection'), price: '1', unit: tr('د.ك لكل فاتورة', 'KD per invoice'),
    f: [tr('إصدار فواتير الإيجار تلقائياً', 'Automatic rent invoices'), tr('روابط دفع كي نت للمستأجرين', 'KNET payment links for tenants'), tr('تذكيرات الاستحقاق عبر واتساب', 'Due-date reminders on WhatsApp'), tr('تقارير التحصيل الشهرية', 'Monthly collection reports'), tr('إيداع المبالغ في حسابك البنكي في يوم العمل التالي', 'Deposits to your bank account the next working day')] },
  { k: 'plus', tone: 'camel', chip: 'Plus', t: tr('بلس', 'Plus'), sub: tr('تحصيل الإيجار والخدمات', 'Rent and utilities collection'), price: '2.5', unit: tr('د.ك لكل فاتورة', 'KD per invoice'),
    f: [tr('كل ما في الباقة الأساسية', 'Everything in Basic'), tr('وكيل ذكي يرد على المستأجرين في واتساب', 'AI agent that answers tenants on WhatsApp'), tr('فواتير الماء والكهرباء', 'Water and electricity invoices'), tr('حسابات لفريق العمل وصلاحيات', 'Team accounts and permissions')] },
  { k: 'full', tone: 'navy', chip: 'Full Management', t: tr('الإدارة الكاملة', 'Full management'), sub: tr('نتولى إدارة عقارك بالكامل', 'We manage your property end to end'), price: '5%', unit: tr('من المبالغ المحصّلة', 'of collected amounts'), badge: tr('خدمة متكاملة', 'All-inclusive'),
    f: [tr('كل ما في باقة بلس', 'Everything in Plus'), tr('إصدار وتجديد جميع الشهادات الحكومية: البلدية، المطافي، الهيئة العامة للصناعة وجميع جهات الدولة', 'All government certificates and renewals: Municipality, Fire Force, Public Authority for Industry and all state entities'), tr('الصيانة', 'Maintenance'), tr('الشؤون القانونية', 'Legal affairs')] },
];
const AU_PGLYPH = {
  demo: <svg aria-hidden="true" viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M12 3 L21 12 L12 21 L3 12 Z" strokeDasharray="3 3"></path></svg>,
  basic: <svg aria-hidden="true" viewBox="0 0 24 24" width="11" height="11" fill="currentColor"><path fillRule="evenodd" d="M12 2 L22 12 L12 22 L2 12 Z M12 6.6 L6.6 12 L12 17.4 L17.4 12 Z"></path></svg>,
  plus: <svg aria-hidden="true" viewBox="0 0 24 24" width="11" height="11" fill="currentColor"><path d="M12 2 L21 11 L17.5 14.5 L12 9 L6.5 14.5 L3 11 Z"></path><path d="M12 15 L15.5 18.5 L12 22 L8.5 18.5 Z"></path></svg>,
  full: <svg aria-hidden="true" viewBox="0 0 24 24" width="11" height="11" fill="currentColor"><path d="M2.5 7 L7.5 11.5 L12 3.5 L16.5 11.5 L21.5 7 L19.5 17.5 L4.5 17.5 Z"></path><path d="M4.5 19 L19.5 19 L19.5 21.5 L4.5 21.5 Z"></path></svg>,
};
const AU_CHEV = <svg className="pat" aria-hidden="true"><defs><pattern id="au-chev" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M24 4 L42 22 L35 29 L24 18 L13 29 L6 22 Z" fill="#bd9a5f"></path><path d="M24 30 L31 37 L24 44 L17 37 Z" fill="#bd9a5f"></path></pattern><linearGradient id="au-chev-f" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="1"></stop><stop offset="0.55" stop-color="#fff" stop-opacity="0"></stop></linearGradient><mask id="au-chev-m"><rect width="100%" height="100%" fill="url(#au-chev-f)"></rect></mask></defs><rect width="100%" height="100%" fill="url(#au-chev)" mask="url(#au-chev-m)"></rect></svg>;

function Su4({ a }) {
  const tiersRef = React.useRef(null);
  const mounted = React.useRef(false);
  const [peek, setPeek] = React.useState(a.f.plan || 'demo');
  React.useEffect(() => {
    const el = tiersRef.current; if (!el) return;
    let raf = 0;
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect(), mid = r.left + r.width / 2; let best = null, bd = Infinity;
      el.querySelectorAll('[data-k]').forEach((n) => { const c = n.getBoundingClientRect(), d = Math.abs(c.left + c.width / 2 - mid); if (d < bd) { bd = d; best = n.dataset.k; } });
      best && setPeek(best);
    }); };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => { el.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);
  const centerPlan = (smooth) => {
    const el = tiersRef.current; if (!el || el.scrollWidth <= el.clientWidth + 1) return;
    const card = el.querySelector('[data-k="' + (a.f.plan || 'demo') + '"]'); if (!card) return;
    const r = el.getBoundingClientRect(), c = card.getBoundingClientRect();
    const from = el.scrollLeft, to = from + (c.left + c.width / 2) - (r.left + r.width / 2);
    cancelAnimationFrame(el.__raf);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.style.scrollSnapType = 'none';
    if (!smooth || reduce) { el.scrollLeft = to; el.style.scrollSnapType = ''; return; }
    const t0 = performance.now(), dur = 380, ease = (t) => 1 - Math.pow(1 - t, 3);
    const step = (now) => { const t = Math.min(1, (now - t0) / dur); el.scrollLeft = from + (to - from) * ease(t); if (t < 1) el.__raf = requestAnimationFrame(step); else el.style.scrollSnapType = ''; };
    el.__raf = requestAnimationFrame(step);
  };
  React.useEffect(() => {
    if (!mounted.current) { mounted.current = true; let r2; const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => centerPlan(false)); }); return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); }; }
    centerPlan(true);
  }, [a.f.plan]);
  React.useEffect(() => { const on = () => centerPlan(false); window.addEventListener('resize', on); return () => window.removeEventListener('resize', on); }, [a.f.plan]);
  const { f, ui } = a; const [doc, setDoc] = React.useState(a.ui.doc || null);
  const submit = () => { if (!f.agree) return; a.setUi({ loading: true }); setTimeout(() => a.go('review', { loading: false }), 1100); };
  const en = auEn();
  return (
    <Shell w={1160} step={4} total={4} onBack={() => a.go('su3')}>
      <Head title={tr('اختر باقتك', 'Choose your plan')}>{tr('اختر الباقة التي تناسب طريقة إدارتك لعقاراتك.', 'Choose the plan that fits how you manage your properties.')}</Head>
      <div className="au-form">
        <div className="au-demo">
          <span className="ic"><XIcon name="time" size={20}></XIcon></span>
          <div><b>{tr('تبدأ جميع الحسابات بالباقة التجريبية', 'Every account starts on the demo plan')}</b><span>{tr('تُفعَّل الباقة التي تختارها بعد تفعيل حسابك، ويمكنك تغييرها لاحقاً في أي وقت.', 'The plan you choose starts once your account is activated. You can change it later at any time.')}</span></div>
        </div>
        <div className="au-tiers" ref={tiersRef} role="radiogroup" aria-label={tr('الباقة', 'Plan')}>
          {auPlans().map((p) => {
            const on = (f.plan || 'demo') === p.k;
            return (
              <div key={p.k} data-k={p.k} className={'au-tier t-' + p.tone + (on ? ' on' : '')} onClick={() => a.set({ plan: p.k })}>
                {p.tone === 'navy' && AU_CHEV}
                <span className="hd"><span className="ttl"><b>{p.t}</b><span className="chips"><span className={'au-pchip c-' + p.tone} dir="ltr">{AU_PGLYPH[p.k]}{p.chip}</span>{p.badge && <span className="rib">{p.badge}</span>}</span></span><span>{p.sub}</span></span>
                <span className="pr"><b dir="ltr">{p.price}</b>{p.unit && <span>{p.unit}</span>}</span>
                <ul>{p.f.map((x, i) => <li key={i}><Icon name="Checkmark" size={16}></Icon><span>{x}</span></li>)}</ul>
                <button type="button" role="radio" aria-checked={on} className="au-tier-btn" onClick={(e) => { e.stopPropagation(); a.set({ plan: p.k }); }}>
                  {on ? <React.Fragment><Icon name="Checkmark" size={16}></Icon>{tr('تم الاختيار', 'Selected')}</React.Fragment> : tr('اختر الباقة', 'Select plan')}
                </button>
              </div>
            );
          })}
        </div>
        <div className="au-tdots" aria-hidden="true">{auPlans().map((p) => <span key={p.k} className={peek === p.k ? 'on' : ''}></span>)}</div>
        <Checkbox id="su4-agree" checked={!!f.agree} disabled={ui.loading} onChange={(e) => a.set({ agree: e.target.checked })}
          label={<span style={{ fontSize: 'var(--fs-body-sm)' }}>{tr('أوافق على ', 'I agree to the ')}<a className="au-link" onClick={(e) => { e.preventDefault(); setDoc('terms'); }}>{tr('الشروط والأحكام', 'Terms & conditions')}</a>{tr(' و', ' and ')}<a className="au-link" onClick={(e) => { e.preventDefault(); setDoc('privacy'); }}>{tr('سياسة الخصوصية', 'Privacy policy')}</a></span>}></Checkbox>
      </div>
      <div className="au-acts au-acts-narrow"><Button size="lg" block disabled={!f.agree} loading={ui.loading} onClick={submit}>{tr('إنشاء الحساب', 'Create account')}</Button></div>
      <Modal open={!!doc} dir={auDir()} width={560} title={doc === 'privacy' ? tr('سياسة الخصوصية', 'Privacy policy') : tr('الشروط والأحكام', 'Terms & conditions')} onClose={() => setDoc(null)}
        footer={<Button onClick={() => { a.set({ agree: true }); setDoc(null); }}>{tr('موافق', 'Agree')}</Button>}>
        {en ? (
          <div className="au-terms">
            <p>Last updated: <Ltr>1/11/2026</Ltr></p>
            <h3>Using the service</h3><p>The platform is used to manage properties and collect rent in Kuwait. The account holder is responsible for the accuracy of the data and documents provided.</p>
            <h3>Data and documents</h3><p>Warba keeps uploaded documents only to verify your account and does not share them with any third party without your consent.</p>
            <h3>Payments</h3><p>Payments are processed through the KNET gateway and are subject to the plan fees Warba confirms when your request is approved.</p>
          </div>
        ) : (
          <div className="au-terms">
            <p>آخر تحديث: <Ltr>1/11/2026</Ltr></p>
            <h3>استخدام الخدمة</h3><p>تُستخدم المنصة لإدارة العقارات وتحصيل الإيجارات في دولة الكويت، ويتحمل صاحب الحساب مسؤولية صحة البيانات والمستندات المقدمة.</p>
            <h3>البيانات والمستندات</h3><p>تحتفظ وربة بالمستندات المرفوعة لغرض التحقق من الحساب فقط، ولا تشاركها مع أي طرف آخر دون موافقتك.</p>
            <h3>المدفوعات</h3><p>تتم المدفوعات عبر بوابة كي نت، وتخضع لرسوم الباقة التي تؤكدها وربة عند الموافقة على الطلب.</p>
          </div>
        )}
      </Modal>
    </Shell>
  );
}

function VerifyEmail({ a }) {
  return (
    <Shell w={400}>
      <Head icon={<XIcon name="mail" size={30}></XIcon>} title={tr('تحقق من بريدك', 'Check your email')}>{tr('أرسلنا رابط التأكيد إلى', 'We sent a confirmation link to')} <b><Ltr>{AU_MASK}</Ltr></b>. {tr('افتح الرابط لتأكيد بريدك.', 'Open the link to confirm your email.')}</Head>
      <div className="au-acts">
        <Button size="lg" block onClick={() => a.go('email-verified')}>{tr('فتح البريد', 'Open email')}</Button>
        <div className="au-sub"><Countdown key={a.ui.resendKey} from={a.ui.cd ?? 60} done={<span>{tr('لم يصلك البريد؟', "Didn't get the email?")} <a className="au-link" onClick={() => a.setUi({ resendKey: Date.now(), cd: 60 })}>{tr('إعادة الإرسال', 'Resend')}</a></span>} wait={(t) => <button className="au-link" disabled>{tr('إعادة الإرسال بعد', 'Resend in')} <Ltr>{t}</Ltr></button>}></Countdown></div>
        <div className="au-sub"><a className="au-link" style={{ fontWeight: 500 }} onClick={() => a.go('su2')}>{tr('تغيير البريد', 'Change email')}</a></div>
      </div>
    </Shell>
  );
}

function Review({ a }) {
  const { f, ui } = a;
  const plan = auPlans().find((p) => p.k === (f.plan || 'demo')) || auPlans()[0];
  const ev = ui.emailOk;
  const rows = [
    [tr('الاسم', 'Name'), f.name || 'عبدالله الرشيدي'],
    [tr('رقم الهاتف', 'Phone number'), <Ltr>{(f.scc || '+965') + ' ' + fmtPhone(f.phone || '98765432')}</Ltr>],
    [tr('البريد الإلكتروني', 'Email'), <span className="au-sum-em"><Ltr>{f.email || 'abdullah.rashidi@outlook.com'}</Ltr>{ev ? <span className="au-sum-tag ok">{tr('تم التأكيد', 'Confirmed')}</span> : <span className="au-sum-tag">{tr('بانتظار التأكيد', 'Awaiting confirmation')}</span>}</span>],
    [tr('نوع الحساب', 'Account type'), f.type === 'owner' ? tr('ملكية شخصية', 'Personally owned') : tr('حساب شركة', 'Company account')],
  ];
  return (
    <Shell w={480}>
      <Head icon={<XIcon name="check" size={30}></XIcon>} title={tr('تم إنشاء حسابك', 'Your account is created')}>{tr('سيتواصل معك أحد موظفينا قريباً لتفعيل حسابك.', 'One of our team will contact you shortly to activate your account.')}</Head>
      <div className="au-form">
        <section className="au-sum" aria-label={tr('ملخص الحساب', 'Account summary')}>
          <h2>{tr('ملخص الحساب', 'Account summary')}</h2>
          <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <div className="au-sum-planwrap">
            <span className="au-sum-ov">{tr('الباقة المختارة', 'Selected plan')}</span>
            <div className={'au-tier au-tier-static t-' + plan.tone}>
              {plan.tone === 'navy' && AU_CHEV}
              <span className="hd"><span className="ttl"><b>{plan.t}</b><span className="chips"><span className={'au-pchip c-' + plan.tone} dir="ltr">{AU_PGLYPH[plan.k]}{plan.chip}</span>{plan.badge && <span className="rib">{plan.badge}</span>}</span></span><span>{plan.sub}</span></span>
              <span className="pr"><b dir="ltr">{plan.price}</b>{plan.unit && <span>{plan.unit}</span>}</span>
              <ul>{plan.f.map((x, i) => <li key={i}><Icon name="Checkmark" size={16}></Icon><span>{x}</span></li>)}</ul>
            </div>
          </div>
          {plan.k !== 'demo' && <p className="au-sum-note">{tr('تبدأ الباقة بعد تفعيل الحساب، ويمكنك تغييرها لاحقاً.', 'The plan starts once your account is activated. You can change it later.')}</p>}
        </section>
        <div className="au-demo">
          <span className="ic"><XIcon name="time" size={20}></XIcon></span>
          <div><b>{tr('استكشف النظام بالحساب التجريبي', 'Explore with the demo account')}</b><span>{tr('حتى يتم التفعيل، جرّب النظام ببيانات تجريبية، وأكمل بيانات حسابك ومستنداته من لوحة التحكم.', 'Until activation, try the system with sample data, and complete your account details and documents from the dashboard.')}</span></div>
        </div>
      </div>
      <div className="au-acts">
        <Button size="lg" block onClick={() => (location.href = 'warba/MainAR.dc.html' + (auEn() ? '?lang=en' : ''))}>{tr('الذهاب إلى لوحة التحكم', 'Go to demo account')}</Button>
        <div className="au-sub"><a className="au-link" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><XIcon name="wa" size={16}></XIcon>{tr('تواصل معنا عبر واتساب', 'Contact us on WhatsApp')}</a></div>
      </div>
    </Shell>
  );
}

function Suspended({ a }) {
  return (
    <Shell w={400}>
      <Head tone="neutral" icon={<XIcon name="pause" size={32}></XIcon>} title={tr('تم إيقاف الحساب مؤقتاً', 'Account temporarily suspended')}>{tr('لا يمكنك إدارة عقاراتك أو إصدار الفواتير حالياً. تواصل معنا لمعرفة السبب وإعادة تفعيل الحساب.', "You can't manage your properties or issue invoices right now. Contact us to find out why and reactivate your account.")}</Head>
      <div className="au-acts">
        <Button size="lg" block variant="secondary">{tr('تواصل معنا', 'Contact us')}</Button>
        <div className="au-sub"><a className="au-link" onClick={() => a.go('signin')}>{tr('تسجيل الخروج', 'Sign out')}</a></div>
      </div>
    </Shell>
  );
}

const auCo = () => tr('شركة الرشيدي العقارية', 'Al-Rashidi Real Estate Co.'), auRole = () => tr('المحاسب', 'Accountant');
function Invite({ a }) {
  const { ui } = a; const who = tr('فهد المطيري', 'Fahad Al-Mutairi');
  return (
    <Shell w={440}>
      <Head title={tr('دعوة للانضمام', 'Invitation to join')}>{tr('انضم إلى فريق شركتك على وربة.', "Join your company's team on Warba.")}</Head>
      <div className="au-inv">
        <div className="who"><Avatar name={who} size={44}></Avatar><div><b>{who}</b><span>{tr('دعاك للانضمام إلى الفريق', 'invited you to join the team')}</span></div></div>
        <dl><dt>{tr('الشركة', 'Company')}</dt><dd>{auCo()}</dd><dt>{tr('الدور', 'Role')}</dt><dd><span className="au-role">{auRole()}</span></dd><dt>{tr('رقم الهاتف', 'Phone number')}</dt><dd><Ltr>+965 6612 3344</Ltr></dd></dl>
      </div>
      <div className="au-acts">
        <Button size="lg" block loading={ui.loading} onClick={() => { a.setUi({ loading: true }); setTimeout(() => a.go('otp', { loading: false, otp: 'idle' }, 'invite'), 800); }}>{tr('قبول الدعوة', 'Accept invitation')}</Button>
        <div className="au-sub">{tr('سنرسل رمز تحقق عبر واتساب إلى رقمك.', "We'll send a verification code to your number on WhatsApp.")}</div>
      </div>
    </Shell>
  );
}

function Invite2({ a }) {
  const { f, ui } = a; const { check } = useForm(a);
  const submit = () => { if (!check(acctRules(f, 'inv'))) return; a.setUi({ loading: true }); setTimeout(() => a.go('invite-done', { loading: false }), 1000); };
  return (
    <Shell w={480} step={2} total={2} onBack={() => a.go('otp', {}, 'invite')}>
      <Head title={tr('أكمل بياناتك', 'Complete your details')}>{tr('ستنضم إلى ', "You'll join ")}<b>{auCo()}</b>{tr(' بدور ', ' as ')}<b>{auRole()}</b>.</Head>
      <form className="au-form" onSubmit={onEnter(submit)} noValidate>
        <Verified phone="6612 3344"></Verified>
        <AccountFields a={a} prefix="inv"></AccountFields>
        <input type="submit" hidden></input>
      </form>
      <div className="au-acts"><Button size="lg" block loading={ui.loading} onClick={submit}>{tr('انضمام', 'Join')}</Button></div>
    </Shell>
  );
}

Object.assign(window, { Su1, Su2, Su3, Su4, VerifyEmail, Review, Suspended, Invite, Invite2 });
