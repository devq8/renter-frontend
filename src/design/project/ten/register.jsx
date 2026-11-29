const STEPS = [["Tenant type", "نوع المستأجر"], ["Your name", "اسمك"], ["Verify WhatsApp", "تأكيد واتساب"], ["Account", "الحساب"], ["ID and address", "الهوية والعنوان"], ["Documents", "المستندات"], ["Review", "المراجعة"]];
const STEP_T = [["Tenant type", "نوع المستأجر"], ["Your name", "اسمك"], ["Verify WhatsApp number", "تأكيد رقم واتساب"], ["Account", "الحساب"], ["ID and address", "الهوية والعنوان"], ["Documents", "المستندات"], ["Review your information", "راجع معلوماتك"]];
const STEP_D = [["Choose how you are renting.", "اختر صفتك في الاستئجار."], ["Enter your full name in English and Arabic.", "أدخل اسمك الكامل بالإنجليزية والعربية."], ["We'll send a 4-digit code to your WhatsApp to confirm your number.", "سنرسل رمزاً من 4 أرقام إلى واتساب لتأكيد رقمك."], ["You'll use your email and password to sign in.", "ستستخدم بريدك الإلكتروني وكلمة المرور لتسجيل الدخول."], ["Enter your civil ID and your current address.", "أدخل رقمك المدني وعنوانك الحالي."], ["", ""], ["Check your details before you register. You can edit any section.", "تحقق من بياناتك قبل التسجيل. يمكنك تعديل أي قسم."]];
const REG_MANAGER = { en: "Khaled Abdullah", ar: "خالد عبدالله" };
const MB = 1048576;
const EMPTY_REG = { type: null, coEn: "", coAr: "", nameEn: "", nameAr: "", wa: "", otp: "idle", code: ["", "", "", ""], resend: 0, email: "", pw: "", pw2: "", showPw: false, showPw2: false, civilId: "", address: "", sponsor: "", paci: "", files: [], fileErrors: [] };
function regPresets(lang) {
  const ar = lang === "ar";
  const files = [{ id: "f1", name: ar ? "البطاقة-المدنية-امام.jpg" : "civil-id-front.jpg", size: 1.2 * MB }, { id: "f2", name: ar ? "البطاقة-المدنية-خلف.jpg" : "civil-id-back.jpg", size: 1.1 * MB }, { id: "f3", name: ar ? "جواز-السفر.pdf" : "passport.pdf", size: 2.4 * MB }, { id: "f4", name: ar ? "عقد-الزواج.pdf" : "marriage-certificate.pdf", size: 0.9 * MB }];
  const a = { type: "individual", nameEn: "Fahad Al-Mutairi", nameAr: "فهد المطيري" };
  const b = { ...a, wa: "66600499", otp: "verified", code: ["4", "7", "1", "9"] };
  const c = { ...b, email: "fahad.almutairi@gmail.com", pw: "Warba2026!", pw2: "Warba2026!" };
  const dd = { ...c, civilId: "285041201234", address: ar ? "خيطان - قطعة 9 - شارع 25 - مبنى 13" : "Khaitan - Block 9 - Street 25 - Building 13", paci: "17384920" };
  return {
    start: {},
    individual: { d: { type: "individual" } },
    company: { d: { type: "company", coEn: "Gulf Line Trading Co.", coAr: "" }, touched: { coAr: true } },
    name: { step: 2, d: a },
    "name-error": { step: 2, d: { ...a, nameAr: "Fahad" }, touched: { nameAr: true } },
    "otp-idle": { step: 3, d: { ...a, wa: "66600499" } },
    "otp-sent": { step: 3, d: { ...a, wa: "66600499", otp: "sent", code: ["4", "7", "", ""], resend: 165 } },
    "otp-checking": { step: 3, d: { ...a, wa: "66600499", otp: "checking", code: ["4", "7", "1", "9"], resend: 152 } },
    "otp-error": { step: 3, d: { ...a, wa: "66600499", otp: "error", code: ["0", "0", "0", "0"], resend: 140 } },
    "otp-resend": { step: 3, d: { ...a, wa: "66600499", otp: "sent", code: ["", "", "", ""], resend: 0 } },
    "otp-verified": { step: 3, d: b },
    account: { step: 4, d: { ...b, email: "fahad.almutairi@gmail.com", pw: "Warba2026", pw2: "Warba202", showPw: true }, touched: { pw2: true } },
    id: { step: 5, d: dd },
    docs: { step: 6, d: { ...dd, files: files.slice(0, 3), fileErrors: [`${ar ? "صورة-جواز-السفر-عالية-الدقة.pdf" : "passport-scan-hd.pdf"} — ${ar ? "حجم الملف أكبر من 5 ميغابايت" : "File is larger than 5 MB"}`] } },
    "docs-empty": { step: 6, d: dd },
    review: { step: 7, d: { ...dd, files } },
    registering: { step: 7, d: { ...dd, files }, registering: true },
    success: { step: 7, d: { ...dd, files }, success: true },
  };
}

function Register({ init }) {
  const { tx, lang, rtl, mode, toast, scRef, setLang } = useEnv();
  const P = React.useMemo(() => regPresets(lang)[init.reg || "start"] || {}, []);
  const [link] = React.useState(init.state === "loading" ? "checking" : init.state === "error" ? "invalid" : "ok");
  const [step, setStep] = React.useState(P.step || 1);
  const [max, setMax] = React.useState(P.step || 1);
  const [d, setD] = React.useState({ ...EMPTY_REG, ...P.d });
  const [touched, setTouched] = React.useState(P.touched || {});
  const [done, setDone] = React.useState(!!P.success);
  const [busy, setBusy] = React.useState(!!P.registering);
  const [over, setOver] = React.useState(false);
  const otpRefs = [React.useRef(), React.useRef(), React.useRef(), React.useRef()];
  const fileRef = React.useRef();
  const up = (o) => setD((s) => ({ ...s, ...(typeof o === "function" ? o(s) : o) }));
  const touch = (k) => () => setTouched((s) => ({ ...s, [k]: true }));
  const m = mode === "mobile";

  React.useEffect(() => {
    if (!(d.resend > 0) || d.otp === "verified" || d.otp === "idle") return;
    const iv = setInterval(() => setD((s) => ({ ...s, resend: Math.max(0, s.resend - 1) })), 1000);
    return () => clearInterval(iv);
  }, [d.otp, d.resend > 0]);

  const E = {};
  if (d.type === "company") { if (!d.coEn.trim()) E.coEn = tx("Enter the company name in English", "أدخل اسم الشركة بالإنجليزية"); if (!d.coAr.trim()) E.coAr = tx("Enter the company name in Arabic", "أدخل اسم الشركة بالعربية"); else if (!AR_RE.test(d.coAr.trim())) E.coAr = tx("Use Arabic letters only", "استخدم الحروف العربية فقط"); }
  if (!d.nameEn.trim()) E.nameEn = tx("Enter your name in English", "أدخل اسمك بالإنجليزية");
  if (!d.nameAr.trim()) E.nameAr = tx("Enter your name in Arabic", "أدخل اسمك بالعربية"); else if (!AR_RE.test(d.nameAr.trim())) E.nameAr = tx("Use Arabic letters only", "استخدم الحروف العربية فقط");
  if (!/^[569]\d{7}$/.test(d.wa)) E.wa = d.wa ? tx("Enter an 8-digit Kuwaiti mobile number", "أدخل رقم هاتف كويتياً من 8 أرقام") : tx("Enter your WhatsApp number", "أدخل رقم واتساب");
  if (!d.email) E.email = tx("Enter your email", "أدخل بريدك الإلكتروني"); else if (!EMAIL_RE.test(d.email)) E.email = tx("Enter a valid email address", "أدخل بريداً إلكترونياً صحيحاً");
  if (d.pw.length < 8) E.pw = d.pw ? tx("Use at least 8 characters", "استخدم 8 أحرف على الأقل") : tx("Enter a password", "أدخل كلمة المرور");
  if (!d.pw2) E.pw2 = tx("Confirm your password", "أكّد كلمة المرور"); else if (d.pw2 !== d.pw) E.pw2 = tx("Passwords don't match", "كلمتا المرور غير متطابقتين");
  if (!d.civilId) E.civilId = tx("Enter your civil ID", "أدخل رقمك المدني"); else if (!/^\d{12}$/.test(d.civilId)) E.civilId = tx("Civil ID must be 12 digits", "يجب أن يتكون الرقم المدني من 12 رقماً");
  if (!d.address.trim()) E.address = tx("Enter your address", "أدخل عنوانك");
  const valid = [null, !!d.type && !E.coEn && !E.coAr, !E.nameEn && !E.nameAr, d.otp === "verified", !E.email && !E.pw && !E.pw2, !E.civilId && !E.address, d.files.length > 0, true];
  const err = (k) => touched[k] && E[k] ? E[k] : undefined;

  const goto = (n) => { setStep(n); setMax((x) => Math.max(x, n)); if (scRef.current) scRef.current.scrollTop = 0; };
  const next = () => valid[step] && goto(step + 1);
  const register = () => { setBusy(true); setTimeout(() => { setBusy(false); setDone(true); if (scRef.current) scRef.current.scrollTop = 0; }, 1500); };

  const send = () => {
    if (E.wa) { setTouched((s) => ({ ...s, wa: true })); return; }
    up({ otp: "sending" });
    setTimeout(() => { up({ otp: "sent", code: ["", "", "", ""], resend: 180 }); toast(tx("Code sent. Please check your WhatsApp.", "تم إرسال الرمز. يرجى التحقق من واتساب."), "success"); setTimeout(() => otpRefs[0].current && otpRefs[0].current.focus(), 60); }, 900);
  };
  const verify = (code) => { up({ otp: "checking" }); setTimeout(() => up({ otp: code.join("") === "0000" ? "error" : "verified" }), 1100); };
  const setDigit = (i, raw) => {
    const ch = raw.replace(/\D/g, "");
    let code = d.code.slice();
    if (ch.length > 1) { const a = ch.slice(-4).split(""); code = ch.length >= 4 ? a : code.map((x, k) => k >= i && a[k - i] ? a[k - i] : x); }
    else code[i] = ch;
    up({ code, otp: "sent" });
    if (ch && i < 3) otpRefs[Math.min(3, i + ch.length)].current.focus();
    if (code.every(Boolean)) { otpRefs.forEach((r) => r.current && r.current.blur()); verify(code); }
  };
  const resend = () => { up({ resend: 180, code: ["", "", "", ""], otp: "sent" }); toast(tx("Code sent. Please check your WhatsApp.", "تم إرسال الرمز. يرجى التحقق من واتساب."), "success"); };

  const addFiles = (list) => {
    const errs = []; const files = d.files.slice();
    for (const f of Array.from(list)) {
      if (f.size > 5 * MB) { errs.push(`${f.name} — ${tx("File is larger than 5 MB", "حجم الملف أكبر من 5 ميغابايت")}`); continue; }
      if (files.length >= 10) { errs.push(tx("You can upload up to 10 files", "يمكنك رفع 10 ملفات كحد أقصى")); break; }
      files.push({ id: Math.random().toString(36).slice(2), name: f.name, size: f.size });
    }
    up({ files, fileErrors: errs });
  };

  const arrow = (n) => <Icon name={n} size={18} className={rtl ? "flip" : undefined} />;
  const pwToggle = (k) => <button type="button" className="pw-t" aria-label={d[k] ? tx("Hide password", "إخفاء كلمة المرور") : tx("Show password", "إظهار كلمة المرور")} aria-pressed={d[k]} onClick={() => up((s) => ({ [k]: !s[k] }))}><Icon name={d[k] ? "EyeOff" : "Eye"} size={18} /></button>;
  const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const opt = tx("Optional", "اختياري");

  const top = <header className="rg-top">
    <img src={lang === "ar" ? "assets/logos/logo-ar-color-h.png" : "assets/logos/logo-en-color-h.png"} alt={tx("Warba United Co.", "وربة المتحدة العقارية")} />
    <DS.Tabs variant="segmented" dir={rtl ? "rtl" : "ltr"} items={[{ key: "en", label: "EN" }, { key: "ar", label: "عربي" }]} active={lang} onSelect={setLang} aria-label={tx("Language", "اللغة")} />
  </header>;

  let content;
  if (link === "checking") content = <DS.Card padding={m ? 20 : 32} aria-busy="true" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
    <Skel w={m ? "80%" : 320} h={14} />
    {!m && <div style={{ display: "flex", justifyContent: "space-between" }}>{[0, 1, 2, 3, 4, 5, 6].map((i) => <Skel key={i} w={40} h={40} r={20} />)}</div>}
    <Skel w={200} h={22} r={6} /><Skel w="70%" h={12} />
    <div className="rc-g"><Skel h={84} r={10} /><Skel h={84} r={10} /></div>
    <div style={{ display: "flex", justifyContent: "flex-end" }}><Skel w={120} h={44} r={6} /></div>
  </DS.Card>;
  else if (link === "invalid") content = <div className="tcard"><Empty icon="Link" title={tx("This invite link is invalid or has expired", "رابط الدعوة غير صالح أو منتهي الصلاحية")} msg={tx("Ask your property manager to send you a new registration link.", "اطلب من مدير العقار إرسال رابط تسجيل جديد إليك.")} /></div>;
  else if (done) content = <DS.Card padding={0}><div className="done-c" role="status">
    <span className="done-ic"><Icon name="CheckmarkCircle" size={40} /></span>
    <h2>{tx("Your information has been submitted successfully.", "تم إرسال معلوماتك بنجاح.")}</h2>
    <DS.Button variant="primary" size="lg" onClick={() => { location.href = "Auth.html"; }}>{tx("Go to home", "الذهاب إلى الرئيسية")}</DS.Button>
  </div></DS.Card>;
  else {
    let body;
    if (step === 1) body = <div className="rg-f">
      <div className="rc-g" role="radiogroup" aria-label={tx("Tenant type", "نوع المستأجر")}>
        {[["individual", "Person", tx("Individual", "فرد"), tx("You are renting for yourself and your family.", "تستأجر لنفسك ولعائلتك.")], ["company", "Business", tx("Company", "شركة"), tx("You are renting under a company name.", "تستأجر باسم شركة.")]].map(([k, ic, t1, t2]) =>
          <div key={k} className={"rc" + (d.type === k ? " on" : "")} onClick={() => up({ type: k })}>
            <span className="rc-ic"><Icon name={ic} size={22} /></span>
            <span className="rc-t"><b>{t1}</b><small>{t2}</small></span>
            <DS.Radio name="ttype" value={k} checked={d.type === k} onChange={() => up({ type: k })} aria-label={t1} />
          </div>)}
      </div>
      {d.type === "company" && <div className="fg" style={{ animation: "wb-rise var(--duration) var(--ease-out)" }}>
        <DS.Input id="r-coEn" label={tx("Company name in English", "اسم الشركة بالإنجليزية")} required value={d.coEn} onChange={(e) => up({ coEn: e.target.value })} onBlur={touch("coEn")} error={err("coEn")} hint={tx("This will be shown in all receipts", "سيظهر هذا الاسم في جميع الإيصالات")} />
        <DS.Input id="r-coAr" label={tx("Company name in Arabic", "اسم الشركة بالعربية")} required lang="ar" value={d.coAr} onChange={(e) => up({ coAr: e.target.value })} onBlur={touch("coAr")} error={err("coAr")} hint={tx("This will be shown in all receipts", "سيظهر هذا الاسم في جميع الإيصالات")} />
      </div>}
    </div>;
    else if (step === 2) body = <div className="fg">
      <DS.Input id="r-nameEn" label={tx("English name", "الاسم بالإنجليزية")} required autoComplete="name" value={d.nameEn} onChange={(e) => up({ nameEn: e.target.value })} onBlur={touch("nameEn")} error={err("nameEn")} hint={tx("As written in your Civil ID", "كما هو مكتوب في البطاقة المدنية")} />
      <DS.Input id="r-nameAr" label={tx("Arabic name", "الاسم بالعربية")} required lang="ar" value={d.nameAr} onChange={(e) => up({ nameAr: e.target.value })} onBlur={touch("nameAr")} error={err("nameAr")} hint={tx("As written in your Civil ID", "كما هو مكتوب في البطاقة المدنية")} />
    </div>;
    else if (step === 3) {
      const locked = d.otp === "verified";
      const sentish = ["sent", "checking", "error"].includes(d.otp);
      body = <div className="rg-f">
        <div className="wa-row">
          <DS.Input id="r-wa" label={tx("WhatsApp number", "رقم واتساب")} required type="tel" inputMode="numeric" autoComplete="tel-national" value={d.wa} disabled={locked || sentish || d.otp === "sending"} prefix={<span className="ltr">+965</span>} suffix={locked ? <Icon name="Lock" size={16} /> : undefined}
            onChange={(e) => up({ wa: onlyDigits(e.target.value, 8) })} onBlur={touch("wa")} error={!locked ? err("wa") : undefined} hint={!locked ? tx("8 digits, Kuwaiti number", "8 أرقام، رقم كويتي") : undefined} />
          {!locked && !sentish && <DS.Button variant="primary" loading={d.otp === "sending"} onClick={send}><Icon name="WhatsApp" size={18} />{d.otp === "sending" ? tx("Sending…", "جارٍ الإرسال…") : tx("Send code", "إرسال الرمز")}</DS.Button>}
        </div>
        {locked && <div className="verified" role="status"><Icon name="CheckmarkCircle" size={20} />{tx("Number verified", "تم تأكيد الرقم")}</div>}
        {sentish && <div className="otp-w">
          <span className="otp-l" id="otp-l">{tx(`Enter the 4-digit code sent to +965 ${d.wa}`, `أدخل الرمز المكوّن من 4 أرقام المرسل إلى ‎+965 ${d.wa}`)}</span>
          <div className={"otp" + (d.otp === "error" ? " err" : "")} role="group" aria-labelledby="otp-l">
            {d.code.map((c, i) => <input key={i} ref={otpRefs[i]} value={c} inputMode="numeric" autoComplete={i === 0 ? "one-time-code" : "off"} maxLength={4} aria-label={tx(`Digit ${i + 1}`, `الرقم ${i + 1}`)} disabled={d.otp === "checking"}
              onFocus={(e) => e.target.select()} onChange={(e) => setDigit(i, e.target.value)} onKeyDown={(e) => { if (e.key === "Backspace" && !c && i > 0) otpRefs[i - 1].current.focus(); }} />)}
          </div>
          <div className={"otp-s" + (d.otp === "error" ? " err" : d.otp === "checking" ? " chk" : "")} aria-live="polite">
            {d.otp === "checking" && <><DS.Spinner size={16} />{tx("Checking the code…", "جارٍ التحقق من الرمز…")}</>}
            {d.otp === "error" && <><Icon name="Warning" size={16} />{tx("Verification failed. Please try again.", "فشل التحقق. يرجى المحاولة مرة أخرى.")}</>}
          </div>
          <div className="otp-r">{d.resend > 0 ? <span className="num">{tx("Resend in ", "إعادة الإرسال خلال ")}<span className="ltr">{mmss(d.resend)}</span></span> : <button type="button" className="lnk" onClick={resend}>{tx("Resend code", "إعادة إرسال الرمز")}</button>}</div>
        </div>}
      </div>;
    }
    else if (step === 4) body = <div className="fg">
      <div className="full"><DS.Input id="r-email" label={tx("Email", "البريد الإلكتروني")} required type="email" autoComplete="email" value={d.email} onChange={(e) => up({ email: e.target.value.trim() })} onBlur={touch("email")} error={err("email")} /></div>
      <DS.Input id="r-pw" label={tx("Password", "كلمة المرور")} required type={d.showPw ? "text" : "password"} autoComplete="new-password" value={d.pw} onChange={(e) => up({ pw: e.target.value })} onBlur={touch("pw")} error={err("pw")} hint={tx("At least 8 characters", "8 أحرف على الأقل")} suffix={pwToggle("showPw")} />
      <DS.Input id="r-pw2" label={tx("Confirm password", "تأكيد كلمة المرور")} required type={d.showPw2 ? "text" : "password"} autoComplete="new-password" value={d.pw2} onChange={(e) => up({ pw2: e.target.value })} onBlur={touch("pw2")} error={err("pw2")} suffix={pwToggle("showPw2")} />
    </div>;
    else if (step === 5) body = <div className="fg">
      <div className="full"><DS.Input id="r-civ" label={tx("Civil ID", "الرقم المدني")} required inputMode="numeric" value={d.civilId} onChange={(e) => up({ civilId: onlyDigits(e.target.value, 12) })} onBlur={touch("civilId")} error={err("civilId")} hint={tx("12 digits", "12 رقماً")} /></div>
      <div className="full"><DS.Input id="r-adr" label={tx("Address", "العنوان")} required value={d.address} onChange={(e) => up({ address: e.target.value })} onBlur={touch("address")} error={err("address")} hint={tx("e.g. Khaitan - Block 9 - Street 25 - Building 13", "مثال: خيطان - قطعة 9 - شارع 25 - مبنى 13")} /></div>
      <DS.Input id="r-sp" label={tx("Sponsor", "الكفيل")} value={d.sponsor} onChange={(e) => up({ sponsor: e.target.value })} suffix={opt} />
      <DS.Input id="r-paci" label={tx("PACI", "الرقم الآلي (PACI)")} inputMode="numeric" value={d.paci} onChange={(e) => up({ paci: onlyDigits(e.target.value, 12) })} suffix={opt} />
    </div>;
    else if (step === 6) body = <div className="rg-f">
      <p className="help">{tx("Upload Civil IDs, passports and marriage certificate for you and your family (wife and children).", "ارفع البطاقات المدنية وجوازات السفر وعقد الزواج لك ولعائلتك (الزوجة والأبناء).")}</p>
      <div className={"drop" + (over ? " over" : "")} role="button" tabIndex={0} onClick={() => fileRef.current.click()} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), fileRef.current.click())}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); addFiles(e.dataTransfer.files); }}>
        <span className="drop-ic"><Icon name="CloudUpload" size={24} /></span>
        <span>{tx(<>Drag and drop files here, or <b>browse</b></>, <>اسحب الملفات وأفلتها هنا، أو <b>تصفّح</b></>)}</span>
        <small>{tx("JPG, PNG or PDF · up to 10 files · max 5 MB each", "JPG أو PNG أو PDF · حتى 10 ملفات · 5 ميغابايت كحد أقصى لكل ملف")}</small>
        <input ref={fileRef} type="file" multiple accept="image/*,.pdf" hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
      </div>
      {d.fileErrors.length > 0 && <div className="errs" role="alert">{d.fileErrors.map((x, i) => <span key={i} className="err-l"><Icon name="Warning" size={14} />{x}</span>)}</div>}
      {d.files.length > 0 && <>
        <div className="fcount"><span>{tx("Uploaded files", "الملفات المرفوعة")}</span><span className="num">{tx(`${d.files.length} of 10`, `${d.files.length} من 10`)}</span></div>
        <div className="flist">{d.files.map((f) => <div key={f.id} className="frow">
          <span className="frow-ic"><Icon name={/\.pdf$/i.test(f.name) ? "DocumentText" : "Image"} size={16} /></span>
          <span><b title={f.name}>{f.name}</b><small className="num">{fSize(f.size)}</small></span>
          <DS.IconButton name="Close" label={tx("Remove ", "إزالة ") + f.name} onClick={() => up((s) => ({ files: s.files.filter((x) => x.id !== f.id), fileErrors: [] }))} />
        </div>)}</div>
      </>}
      {d.files.length === 0 && <span className="muted" style={{ fontSize: 13 }}>{tx("Upload at least 1 file to continue.", "ارفع ملفاً واحداً على الأقل للمتابعة.")}</span>}
    </div>;
    else {
      const S = (n, title, rows) => <section className="rv-s"><div className="rv-h"><b>{title}</b><button type="button" className="lnk" onClick={() => goto(n)} disabled={busy}><span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Icon name="Pencil" size={14} />{tx("Edit", "تعديل")}</span></button></div>
        <dl className="rv-dl">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v || <span className="muted">—</span>}</dd></div>)}</dl></section>;
      body = <div className="rv">
        {S(1, STEP_T[0][rtl ? 1 : 0], [[tx("Type", "النوع"), d.type === "company" ? tx("Company", "شركة") : tx("Individual", "فرد")], ...(d.type === "company" ? [[tx("Company name in English", "اسم الشركة بالإنجليزية"), d.coEn], [tx("Company name in Arabic", "اسم الشركة بالعربية"), d.coAr]] : [])])}
        {S(2, STEP_T[1][rtl ? 1 : 0], [[tx("English name", "الاسم بالإنجليزية"), d.nameEn], [tx("Arabic name", "الاسم بالعربية"), d.nameAr]])}
        {S(3, tx("WhatsApp number", "رقم واتساب"), [[tx("Number", "الرقم"), <><Ltr>{fMobile(d.wa)}</Ltr><Icon name="CheckmarkCircle" size={16} /></>]])}
        {S(4, STEP_T[3][rtl ? 1 : 0], [[tx("Email", "البريد الإلكتروني"), <span className="ltr">{d.email}</span>], [tx("Password", "كلمة المرور"), "••••••••"]])}
        {S(5, STEP_T[4][rtl ? 1 : 0], [[tx("Civil ID", "الرقم المدني"), <Ltr>{d.civilId}</Ltr>], [tx("Address", "العنوان"), d.address], [tx("Sponsor", "الكفيل"), d.sponsor], [tx("PACI", "الرقم الآلي (PACI)"), d.paci && <Ltr>{d.paci}</Ltr>]])}
        {S(6, STEP_T[5][rtl ? 1 : 0], [[tx("Files", "الملفات"), <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>{d.files.map((f) => <span key={f.id}>{f.name}</span>)}</span>]])}
      </div>;
    }
    const L = rtl ? 1 : 0;
    content = <>
      {m ? <div className="stp-m">
        <div className="stp-m-r"><b>{step <= 6 ? tx(`Step ${step} of 6`, `الخطوة ${step} من 6`) : tx("Final step", "الخطوة الأخيرة")}</b><span>{STEPS[step - 1][L]}</span></div>
        <DS.ProgressBar value={step <= 6 ? (step / 6) * 100 : 100} height={6} aria-label={tx("Progress", "التقدم")} />
      </div> : <ol className="stp" aria-label={tx("Registration steps", "خطوات التسجيل")}>
        {STEPS.map((s, i) => { const n = i + 1, isDone = n < step || (n <= max && n !== step && valid[n]), cur = n === step;
          return <li key={n} className={(cur ? "cur" : "") + (isDone ? " done" : "")}>
            <button type="button" className="stp-btn" disabled={!isDone || busy} aria-current={cur ? "step" : undefined} onClick={() => goto(n)}>
              <span className="stp-b num">{isDone ? <Icon name="Checkmark" size={18} /> : n}</span><span className="stp-l">{s[L]}</span>
            </button></li>; })}
      </ol>}
      <DS.Card padding={0}><div className="rg-card">
        <div className="rg-h"><h2>{STEP_T[step - 1][L]}</h2>{STEP_D[step - 1][L] && <p>{STEP_D[step - 1][L]}</p>}</div>
        {body}
        <div className="rg-nav">
          {step > 1 ? <DS.Button variant="ghost" onClick={() => goto(step - 1)} disabled={busy}>{arrow("ArrowBack")}{tx("Back", "السابق")}</DS.Button> : <span />}
          {step < 7 ? <DS.Button variant="primary" disabled={!valid[step]} onClick={next}>{tx("Next", "التالي")}{arrow("ArrowForward")}</DS.Button>
            : <DS.Button variant="primary" loading={busy} onClick={register}>{busy ? tx("Registering…", "جارٍ التسجيل…") : tx("Register", "تسجيل")}</DS.Button>}
        </div>
      </div></DS.Card>
    </>;
  }
  return <div className="rg">
    {top}
    <main className="rg-main">
      {link === "ok" && !done && <p className="rg-with"><DS.Avatar name={REG_MANAGER.en} size={36} /><span>{tx(<>You are registering with <b>{REG_MANAGER.en}</b>.</>, <>أنت تسجّل لدى <b>{REG_MANAGER.ar}</b>.</>)}</span></p>}
      {content}
    </main>
  </div>;
}
Object.assign(window, { Register });
