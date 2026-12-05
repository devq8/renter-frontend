const SC = window.WarbaDesignSystem_e413fa;
const ST_KEY = 'warba-settings-v1';
const ST_TWEAKS = /*EDITMODE-BEGIN*/{
  "lang": "Arabic",
  "section": "notifications",
  "view": "Desktop"
}/*EDITMODE-END*/;
const ST_DEF = {
  name: 'خالد عبدالله', email: 'abdullah.rashidi@outlook.com',
  ch: { email: true, wa: true },
  ev: { paid: [1, 1, 0], payout: [1, 1, 0], overdue: [1, 1, 1], expiring: [1, 1, 1], signed: [1, 0, 0], activation: [1, 1, 1], security: [1, 1, 0] },
  expDays: '60',
  rem: { on: true, before: true, beforeDays: '3', due: true, after: true, afterDays: '3', wa: true, sms: false, email: true },
};
const StLtr = ({ children }) => <span dir="ltr" style={{ unicodeBidi: 'isolate', whiteSpace: 'nowrap' }}>{children}</span>;
const stDays = (ns) => ns.map((n) => ({ value: String(n), label: n === 1 ? tr('يوم واحد', '1 day') : n + ' ' + (n <= 10 ? tr('أيام', 'days') : tr('يوماً', 'days')) }));

function StSel({ id, value, onChange, opts, label }) {
  return <span className="st-sel"><SC.Select id={id} size="sm" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} options={opts}></SC.Select></span>;
}

function StSection({ id, title, desc, action, children }) {
  return (
    <section className="ac-sec" aria-labelledby={id + '-h'}>
      <header><div><h2 id={id + '-h'}>{title}</h2>{desc && <p>{desc}</p>}</div>{action && <div className="st-sec-act">{action}</div>}</header>
      <div className="ac-body">{children}</div>
    </section>
  );
}

function StNotifications({ s, set }) {
  const cols = [
    { k: 'app', t: tr('التطبيق', 'In-app'), ic: <SC.Icon name="Notifications" size={18}></SC.Icon>, on: true },
    { k: 'email', t: tr('البريد', 'Email'), ic: <XIcon name="mail" size={18}></XIcon>, on: s.ch.email },
    { k: 'wa', t: tr('واتساب', 'WhatsApp'), ic: <XIcon name="wa" size={18}></XIcon>, on: s.ch.wa },
  ];
  const groups = [
    { g: tr('المدفوعات', 'Payments'), rows: [
      { k: 'paid', t: tr('تم استلام دفعة', 'Payment received'), d: tr('عندما يدفع المستأجر فاتورة عبر رابط الدفع.', 'When a tenant pays an invoice through the payment link.') },
      { k: 'payout', t: tr('تم الإيداع في حسابك', 'Deposit to your account'), d: tr('عند تحويل المبالغ المحصّلة إلى حسابك البنكي.', 'When collected amounts are transferred to your bank account.') },
      { k: 'overdue', t: tr('فاتورة متأخرة', 'Overdue invoice'), d: tr('عندما يتجاوز المستأجر تاريخ الاستحقاق دون سداد.', 'When a tenant passes the due date without paying.') },
    ] },
    { g: tr('العقود', 'Contracts'), rows: [
      { k: 'expiring', t: tr('عقد ينتهي قريباً', 'Contract expiring soon'), d: tr('لتجديد العقد أو إنهائه في الوقت المناسب.', 'So you can renew or end the contract in time.'), exp: true },
      { k: 'signed', t: tr('توقيع عقد جديد', 'New contract signed'), d: tr('عندما يوقّع المستأجر على العقد إلكترونياً.', 'When a tenant signs a contract electronically.') },
    ] },
    { g: tr('الحساب', 'Account'), rows: [
      { k: 'activation', t: tr('حالة تفعيل الحساب', 'Account activation status'), d: tr('عند مراجعة طلب التفعيل أو الحاجة إلى مستندات إضافية.', 'When your activation request is reviewed or more documents are needed.') },
      { k: 'security', t: tr('تنبيهات الأمان', 'Security alerts'), d: tr('تسجيل دخول من جهاز جديد أو تغيير كلمة المرور.', 'Sign-ins from a new device or password changes.'), lock: [1, 1, 0] },
    ] },
  ];
  const tog = (k, i) => set({ ev: { ...s.ev, [k]: s.ev[k].map((v, j) => (j === i ? (v ? 0 : 1) : v)) } });
  const setCh = (k, v) => set({ ch: { ...s.ch, [k]: v } });
  const r = s.rem, setR = (p) => set({ rem: { ...r, ...p } });

  return (
    <React.Fragment>
      <StSection id="st-ch" title={tr('طرق الاستلام', 'Delivery channels')} desc={tr('أين نرسل تنبيهاتك.', 'Where we send your notifications.')}>
        <div className="st-rows">
          <div className="st-row">
            <span className="st-tile"><SC.Icon name="Notifications" size={20}></SC.Icon></span>
            <div className="st-tx"><b>{tr('داخل التطبيق', 'In-app')}</b><span>{tr('تظهر في قائمة التنبيهات أعلى الصفحة.', 'Shown in the notifications menu at the top of the page.')}</span></div>
            <span className="ac-st ok">{tr('مفعّل دائماً', 'Always on')}</span>
          </div>
          <div className="st-row">
            <span className="st-tile"><XIcon name="mail" size={20}></XIcon></span>
            <div className="st-tx"><b>{tr('البريد الإلكتروني', 'Email')}</b><span><bdi dir="ltr">{s.email}</bdi></span></div>
            <SC.Switch id="st-ch-email" aria-label={tr('البريد الإلكتروني', 'Email')} checked={s.ch.email} onChange={(e) => setCh('email', e.target.checked)}></SC.Switch>
          </div>
          <div className="st-row">
            <span className="st-tile"><XIcon name="wa" size={20}></XIcon></span>
            <div className="st-tx"><b>{tr('واتساب', 'WhatsApp')}</b><span><StLtr>+965 9876 5432</StLtr></span></div>
            <SC.Switch id="st-ch-wa" aria-label={tr('واتساب', 'WhatsApp')} checked={s.ch.wa} onChange={(e) => setCh('wa', e.target.checked)}></SC.Switch>
          </div>
        </div>
      </StSection>

      <StSection id="st-ev" title={tr('التنبيهات التي تصلك', 'Notifications you receive')} desc={tr('اختر طريقة الاستلام لكل نوع من التنبيهات.', 'Choose how you receive each type of notification.')}>
        <div className="st-mx" role="table" aria-labelledby="st-ev-h">
          <div className="st-mx-r st-mx-h" role="row">
            <span role="columnheader"></span>
            {cols.map((c) => <span key={c.k} role="columnheader" className={'c' + (c.on ? '' : ' off')}>{c.ic}<span className="l">{c.t}</span>{!c.on && <small>{tr('موقوف', 'Off')}</small>}</span>)}
          </div>
          {groups.map((g) => (
            <React.Fragment key={g.g}>
              <div className="st-mx-g" role="row"><span role="rowheader">{g.g}</span></div>
              {g.rows.map((row) => (
                <div key={row.k} className="st-mx-r" role="row">
                  <div className="st-tx" role="rowheader">
                    <b>{row.t}</b><span>{row.d}</span>
                    {row.exp && <span className="st-inline">{tr('نبّهني قبل الانتهاء بـ', 'Remind me')}<StSel id="st-exp" label={tr('مدة التنبيه قبل انتهاء العقد', 'Lead time before contract ends')} value={s.expDays} onChange={(v) => set({ expDays: v })} opts={stDays([30, 60, 90])}></StSel>{auEn() && 'before it ends'}</span>}
                    {row.lock && <span className="st-inline st-lock"><XIcon name="lock" size={13}></XIcon>{tr('التطبيق والبريد مطلوبان لحماية حسابك.', 'In-app and email are required to protect your account.')}</span>}
                  </div>
                  {cols.map((c, i) => {
                    const locked = row.lock && row.lock[i];
                    return <span key={c.k} className="c" role="cell"><SC.Checkbox id={'st-' + row.k + '-' + c.k} aria-label={row.t + ' · ' + c.t} checked={locked ? true : !!s.ev[row.k][i]} disabled={locked || !c.on} onChange={() => tog(row.k, i)}></SC.Checkbox></span>;
                  })}
                </div>
              ))}
            </React.Fragment>
          ))}
        </div>
      </StSection>

      <StSection id="st-rem" title={tr('تذكيرات المستأجرين', 'Tenant reminders')} desc={tr('نرسل للمستأجرين تذكيرات تلقائية برابط الدفع.', 'We send tenants automatic reminders with the payment link.')}
        action={<SC.Switch id="st-rem-on" aria-label={tr('تذكيرات المستأجرين', 'Tenant reminders')} checked={r.on} onChange={(e) => setR({ on: e.target.checked })}></SC.Switch>}>
        <div className={'st-opts' + (r.on ? '' : ' st-off')} aria-disabled={!r.on}>
          <div className="st-opt">
            <SC.Checkbox id="st-rem-before" checked={r.before} onChange={(e) => setR({ before: e.target.checked })} label={tr('قبل تاريخ الاستحقاق بـ', 'Before the due date by')}></SC.Checkbox>
            <StSel id="st-rem-bd" label={tr('عدد الأيام قبل الاستحقاق', 'Days before due date')} value={r.beforeDays} onChange={(v) => setR({ beforeDays: v })} opts={stDays([1, 3, 5, 7])}></StSel>
          </div>
          <div className="st-opt"><SC.Checkbox id="st-rem-due" checked={r.due} onChange={(e) => setR({ due: e.target.checked })} label={tr('في يوم الاستحقاق', 'On the due date')}></SC.Checkbox></div>
          <div className="st-opt">
            <SC.Checkbox id="st-rem-after" checked={r.after} onChange={(e) => setR({ after: e.target.checked })} label={tr('بعد التأخر، كل', 'When overdue, every')}></SC.Checkbox>
            <StSel id="st-rem-ad" label={tr('تكرار التذكير بعد التأخر', 'Overdue reminder frequency')} value={r.afterDays} onChange={(v) => setR({ afterDays: v })} opts={stDays([1, 3, 7])}></StSel>
            <span className="st-inline" style={{ margin: 0 }}>{tr('حتى السداد', 'until paid')}</span>
          </div>
          <div className="st-sub">
            <b>{tr('تُرسل إلى المستأجر عبر', 'Sent to the tenant by')}</b>
            <div className="st-chips">
              <SC.Checkbox id="st-rem-wa" checked={r.wa} onChange={(e) => setR({ wa: e.target.checked })} label={tr('واتساب', 'WhatsApp')}></SC.Checkbox>
              <SC.Checkbox id="st-rem-sms" checked={r.sms} onChange={(e) => setR({ sms: e.target.checked })} label={tr('رسالة نصية', 'SMS')}></SC.Checkbox>
              <SC.Checkbox id="st-rem-em" checked={r.email} onChange={(e) => setR({ email: e.target.checked })} label={tr('البريد الإلكتروني', 'Email')}></SC.Checkbox>
            </div>
          </div>
        </div>
      </StSection>
    </React.Fragment>
  );
}

function StAccount({ s, set, en, setLang }) {
  return (
    <React.Fragment>
      <StSection id="st-prof" title={tr('الملف الشخصي', 'Profile')}>
        <div className="st-g2">
          <Field id="st-name" label={tr('الاسم', 'Name')}><SC.Input id="st-name" size="lg" value={s.name} onChange={(e) => set({ name: e.target.value })}></SC.Input></Field>
          <Field id="st-email" label={tr('البريد الإلكتروني', 'Email')} hint={<span className="st-ver"><XIcon name="checkCircle" size={14}></XIcon>{tr('تم التحقق', 'Verified')}</span>}><SC.Input id="st-email" size="lg" dir="ltr" value={s.email} onChange={(e) => set({ email: e.target.value })}></SC.Input></Field>
        </div>
        <div className="st-rows">
          <div className="st-row">
            <span className="st-tile"><SC.Icon name="Call" size={20}></SC.Icon></span>
            <div className="st-tx"><b>{tr('رقم الهاتف', 'Phone number')}</b><span><StLtr>+965 9876 5432</StLtr></span></div>
            <button type="button" className="st-link">{tr('تغيير', 'Change')}</button>
          </div>
        </div>
      </StSection>
      <StSection id="st-lang" title={tr('اللغة', 'Language')} desc={tr('لغة الواجهة والرسائل المرسلة إليك.', 'Language of the interface and messages sent to you.')}>
        <div className="st-chips" role="radiogroup" aria-labelledby="st-lang-h">
          <SC.Radio id="st-l-ar" name="st-lang" checked={!en} onChange={() => setLang('Arabic')} label="العربية"></SC.Radio>
          <SC.Radio id="st-l-en" name="st-lang" checked={en} onChange={() => setLang('English')} label="English"></SC.Radio>
        </div>
      </StSection>
    </React.Fragment>
  );
}

function StSecurity({ toast }) {
  const [pw, setPw] = React.useState({ cur: '', nw: '' });
  const [err, setErr] = React.useState({});
  const [busy, setBusy] = React.useState(false);
  const save = () => {
    const e = {};
    if (!pw.cur) e.cur = tr('أدخل كلمة المرور الحالية', 'Enter your current password');
    if (!passOk(pw.nw)) e.nw = tr('كلمة المرور الجديدة لا تستوفي الشروط', "The new password doesn't meet the requirements");
    setErr(e); if (Object.keys(e).length) return;
    setBusy(true); setTimeout(() => { setBusy(false); setPw({ cur: '', nw: '' }); toast(tr('تم تغيير كلمة المرور', 'Password changed')); }, 900);
  };
  return (
    <React.Fragment>
      <StSection id="st-pw" title={tr('كلمة المرور', 'Password')}>
        <div className="st-pw">
          <PassField id="st-pw-cur" label={tr('كلمة المرور الحالية', 'Current password')} value={pw.cur} err={err.cur} onChange={(v) => { setPw({ ...pw, cur: v }); setErr({ ...err, cur: '' }); }}></PassField>
          <div className="au-fld" style={{ gap: 8 }}>
            <PassField id="st-pw-new" label={tr('كلمة المرور الجديدة', 'New password')} autoComplete="new-password" value={pw.nw} err={err.nw} onChange={(v) => { setPw({ ...pw, nw: v }); setErr({ ...err, nw: '' }); }}></PassField>
            <Rules value={pw.nw}></Rules>
          </div>
          <div className="st-pw-act"><SC.Button loading={busy} onClick={save}>{tr('تغيير كلمة المرور', 'Change password')}</SC.Button></div>
        </div>
      </StSection>
      <StSection id="st-sso" title={tr('طرق تسجيل الدخول', 'Sign-in methods')}>
        <div className="st-rows">
          <div className="st-row">
            <span className="st-sso"><SsoMark p="google"></SsoMark></span>
            <div className="st-tx"><b>Google</b><span><bdi dir="ltr">abdullah.rashidi@gmail.com</bdi></span></div>
            <button type="button" className="st-link danger">{tr('إلغاء الربط', 'Unlink')}</button>
          </div>
          <div className="st-row">
            <span className="st-sso"><SsoMark p="apple"></SsoMark></span>
            <div className="st-tx"><b>Apple</b><span>{tr('غير مرتبط', 'Not linked')}</span></div>
            <button type="button" className="st-link">{tr('ربط', 'Link')}</button>
          </div>
        </div>
      </StSection>
    </React.Fragment>
  );
}

const ST_QS = new URLSearchParams(location.search);
const ST_FRAME = ST_QS.get('frame') === '1';
const ST_VW = { Tablet: [820, 1180], Mobile: [390, 844] };

function StStage({ tw, setTweak, en }) {
  const [w, h] = ST_VW[tw.view];
  const ref = React.useRef(null);
  const [sc, setSc] = React.useState(1);
  React.useEffect(() => {
    const fit = () => { const el = ref.current; if (!el) return; setSc(Math.min(1, (el.clientWidth - 48) / w, (el.clientHeight - 48) / h)); };
    fit(); window.addEventListener('resize', fit); return () => window.removeEventListener('resize', fit);
  }, [w, h]);
  const src = 'Settings.html?frame=1&tab=' + tw.section + (en ? '&lang=en' : '');
  return (
    <React.Fragment>
      <div ref={ref} className="st-stage">
        <div className="st-dev" style={{ width: w * sc, height: h * sc }}>
          <iframe key={src + w} title={tw.view} src={src} style={{ width: w, height: h, transform: 'scale(' + sc + ')' }}></iframe>
        </div>
        <span className="st-dev-l">{tw.view} · {w}×{h}</span>
      </div>
    </React.Fragment>
  );
}

function StTweaks({ tw, setTweak }) {
  return (
    <TweaksPanel>
      <TweakSection label="Viewport"></TweakSection>
      <TweakRadio label="Device" value={tw.view} options={['Desktop', 'Tablet', 'Mobile']} onChange={(v) => setTweak('view', v)}></TweakRadio>
      <TweakSection label="Content"></TweakSection>
      <TweakRadio label="Language" value={tw.lang} options={['Arabic', 'English']} onChange={(v) => setTweak('lang', v)}></TweakRadio>
      <TweakSelect label="Section" value={tw.section} options={['account', 'activation', 'notifications', 'security']} onChange={(v) => setTweak('section', v)}></TweakSelect>
    </TweaksPanel>
  );
}

function StApp() {
  const [tw, setTweak] = useTweaks(ST_TWEAKS);
  const en = ST_FRAME ? ST_QS.get('lang') === 'en' : tw.lang === 'English';
  return (
    <React.Fragment>
      {!ST_FRAME && tw.view !== 'Desktop' ? <StStage tw={tw} setTweak={setTweak} en={en}></StStage> : <StPage tw={tw} setTweak={setTweak} en={en}></StPage>}
      {!ST_FRAME && <StTweaks tw={tw} setTweak={setTweak}></StTweaks>}
    </React.Fragment>
  );
}

function StPage({ tw, setTweak, en }) {
  const h = document.documentElement; h.lang = en ? 'en' : 'ar'; h.dir = en ? 'ltr' : 'rtl';
  React.useEffect(() => { document.title = en ? 'Settings · Warba United Co.' : 'الإعدادات · وربة المتحدة العقارية'; }, [en]);
  const load = () => { try { const v = JSON.parse(localStorage.getItem(ST_KEY)); return v ? { ...ST_DEF, ...v } : ST_DEF; } catch (e) { return ST_DEF; } };
  const [saved, setSaved] = React.useState(load);
  const [s, setS] = React.useState(saved);
  const qTab = new URLSearchParams(location.search).get('tab');
  const [sec, setSec] = React.useState(qTab || tw.section);
  const firstSec = React.useRef(true);
  React.useEffect(() => { if (firstSec.current) { firstSec.current = false; return; } setSec(tw.section); }, [tw.section]);
  const [msg, setMsg] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const toast = (m) => { setMsg(m); clearTimeout(window.__stT); window.__stT = setTimeout(() => setMsg(''), 2600); };
  const set = (p) => setS((o) => ({ ...o, ...p }));
  const dirty = JSON.stringify(s) !== JSON.stringify(saved);
  const save = () => { setBusy(true); setTimeout(() => { localStorage.setItem(ST_KEY, JSON.stringify(s)); setSaved(s); setBusy(false); toast(tr('تم حفظ الإعدادات', 'Settings saved')); }, 700); };
  const tabs = [
    ['account', tr('الحساب', 'Account'), <SC.Icon name="Person" size={18}></SC.Icon>],
    ['activation', tr('تفعيل الحساب', 'Account activation'), <SC.Icon name="CheckmarkCircle" size={18}></SC.Icon>],
    ['notifications', tr('التنبيهات', 'Notifications'), <SC.Icon name="Notifications" size={18}></SC.Icon>],
    ['security', tr('الأمان', 'Security'), <XIcon name="lock" size={18}></XIcon>],
  ];
  const [actSent, setActSent] = React.useState(() => { try { const v = JSON.parse(localStorage.getItem('warba-activation-v1') || 'null'); return !!(v && v.sent); } catch (e) { return false; } });
  const actSt = actSent ? 'sent' : 'todo';
  const act = { todo: [tr('غير مكتمل', 'Incomplete'), 'todo'], sent: [tr('قيد المراجعة', 'Under review'), 'sent'] }[actSt];
  const dash = 'warba/MainAR.dc.html' + (en ? '?lang=en' : '');
  return (
    <React.Fragment>
      <WarbaNav base="warba/" lang={en ? 'en' : 'ar'} active="settings"></WarbaNav>
      <main className={'ac-main st-main' + (sec === 'activation' ? ' wide' : '')} style={{ paddingBottom: dirty ? 120 : undefined }}>
        <SC.Breadcrumb dir={en ? 'ltr' : 'rtl'} items={[{ key: 'home', label: tr('الرئيسية', 'Home') }, { key: 'settings', label: tr('الإعدادات', 'Settings') }]} onNavigate={(k) => { if (k === 'home') location.href = dash; }} style={{ marginBottom: 12 }}></SC.Breadcrumb>
        <div className="ac-hd"><h1>{tr('الإعدادات', 'Settings')}</h1></div>
        <div className="st-grid">
          <nav className="st-side" aria-label={tr('أقسام الإعدادات', 'Settings sections')}>
            {tabs.map(([k, l, ic]) => <button key={k} type="button" className={'st-tab' + (sec === k ? ' on' : '')} aria-current={sec === k ? 'page' : undefined} onClick={() => { setSec(k); window.scrollTo({ top: 0 }); }}><span className="ic">{ic}</span><span className="st-grow">{l}</span>{k === 'activation' && <span className={'wn-acttag ' + act[1]}>{act[0]}</span>}</button>)}
          </nav>
          <div className="st-panel" data-screen-label={sec}>
            {sec === 'account' && <StAccount s={s} set={set} en={en} setLang={(v) => { if (ST_FRAME) { const q = new URLSearchParams(location.search); v === 'English' ? q.set('lang', 'en') : q.delete('lang'); location.search = q.toString(); } else setTweak('lang', v); }}></StAccount>}
            {sec === 'activation' && <AcApp embed={{ lang: tw.lang, onSent: setActSent }}></AcApp>}
            {sec === 'notifications' && <StNotifications s={s} set={set}></StNotifications>}
            {sec === 'security' && <StSecurity toast={toast}></StSecurity>}
          </div>
        </div>
      </main>
      {dirty ? (
        <div className="st-bar" role="region" aria-label={tr('تغييرات غير محفوظة', 'Unsaved changes')}>
          <span>{tr('لديك تغييرات غير محفوظة', 'You have unsaved changes')}</span>
          <button type="button" className="ghost" onClick={() => setS(saved)}>{tr('تجاهل', 'Discard')}</button>
          <SC.Button loading={busy} onClick={save}>{tr('حفظ التغييرات', 'Save changes')}</SC.Button>
        </div>
      ) : msg ? <div className="st-toast" role="status"><XIcon name="checkCircle" size={18}></XIcon>{msg}</div> : null}
    </React.Fragment>
  );
}

(function () {
  const qs = new URLSearchParams(location.search);
  if (qs.get('lang') === 'en') { document.documentElement.lang = 'en'; document.documentElement.dir = 'ltr'; }
  if (ST_FRAME) document.documentElement.classList.add('st-framed');
  ReactDOM.createRoot(document.getElementById('root')).render(<StApp></StApp>);
})();
