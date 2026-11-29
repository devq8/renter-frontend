const AR_RE = /^[\u0600-\u06FF\s\-'.]+$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function validateTenant(v, tx) {
  const e = {};
  if (!v.nameEn.trim()) e.nameEn = tx("Enter the English name", "أدخل الاسم بالإنجليزية");
  if (!v.nameAr.trim()) e.nameAr = tx("Enter the Arabic name", "أدخل الاسم بالعربية");
  else if (!AR_RE.test(v.nameAr.trim())) e.nameAr = tx("Use Arabic letters only", "استخدم الحروف العربية فقط");
  if (!v.mobile) e.mobile = tx("Enter the mobile number", "أدخل رقم الهاتف");
  else if (!/^[569]\d{7}$/.test(v.mobile)) e.mobile = tx("Enter an 8-digit Kuwaiti mobile number", "أدخل رقم هاتف كويتياً من 8 أرقام");
  if (v.email && !EMAIL_RE.test(v.email)) e.email = tx("Enter a valid email address", "أدخل بريداً إلكترونياً صحيحاً");
  if (!v.civilId) e.civilId = tx("Enter the civil ID", "أدخل الرقم المدني");
  else if (!/^\d{12}$/.test(v.civilId)) e.civilId = tx("Civil ID must be 12 digits", "يجب أن يتكون الرقم المدني من 12 رقماً");
  if (!v.addressEn.trim()) e.addressEn = tx("Enter the address in English", "أدخل العنوان بالإنجليزية");
  if (v.sponsorAr.trim() && !AR_RE.test(v.sponsorAr.trim())) e.sponsorAr = tx("Use Arabic letters only", "استخدم الحروف العربية فقط");
  if (!!v.sponsorEn.trim() !== !!v.sponsorAr.trim()) e[v.sponsorEn.trim() ? "sponsorAr" : "sponsorEn"] = tx("Enter the sponsor in both languages", "أدخل الكفيل باللغتين");
  if (!v.addressAr.trim()) e.addressAr = tx("Enter the address in Arabic", "أدخل العنوان بالعربية");
  return e;
}
const onlyDigits = (s, n) => s.replace(/\D/g, "").slice(0, n);

function EditTenantModal({ t, preset, onClose, onSaved }) {
  const { tx, lang, rtl, mode, toast } = useEnv();
  const [v, setV] = React.useState(() => {
    const base = { nameEn: t.nameEn, nameAr: t.nameAr, mobile: t.mobile, email: t.email || "", civilId: t.civilId, addressEn: t.address.en, addressAr: t.address.ar, sponsorEn: t.sponsor ? t.sponsor.en : "", sponsorAr: t.sponsor ? t.sponsor.ar : "", paci: t.paci || "" };
    return preset === "errors" ? { ...base, nameAr: "", mobile: "6660049", email: "fahad.mutairi@", civilId: "28504120" } : base;
  });
  const [touched, setTouched] = React.useState(preset === "errors" ? { all: true } : {});
  const [mobReq, setMobReq] = React.useState(false);
  const [mailReq, setMailReq] = React.useState(false);
  const [ask, setAsk] = React.useState(null);
  const confirmAsk = () => {
    if (ask === "mob") { setMobReq(true); toast(tx("Request sent to the tenant", "تم إرسال الطلب إلى المستأجر"), "success", tx("We asked the tenant on WhatsApp to update their notification number.", "طلبنا من المستأجر عبر واتساب تحديث رقم الإشعارات.")); }
    else { setMailReq(true); toast(tx("Request sent to the tenant", "تم إرسال الطلب إلى المستأجر"), "success", tx(`We emailed ${t.email} asking the tenant to update their notification email.`, `أرسلنا بريداً إلى ${t.email} نطلب فيه من المستأجر تحديث بريد الإشعارات.`)); }
    setAsk(null);
  };
  const AskBox = ({ k }) => ask !== k ? null : <div className="ask-box" role="alertdialog" aria-live="polite">
    <p>{k === "mob" ? tx(<>The tenant will get a WhatsApp message on <bdi dir="ltr">+965 {fmtPh(t.mobile)}</bdi> asking them to update their notification number from their account. Send the request?</>, <>سيصل المستأجر رسالة واتساب على <bdi dir="ltr">+965 {fmtPh(t.mobile)}</bdi> تطلب منه تحديث رقم الإشعارات من حسابه. هل تريد إرسال الطلب؟</>)
      : tx(<>The tenant will get an email at <bdi dir="ltr">{t.email}</bdi> asking them to update their notification email from their account. Send the request?</>, <>سيصل المستأجر بريد إلكتروني على <bdi dir="ltr">{t.email}</bdi> يطلب منه تحديث بريد الإشعارات من حسابه. هل تريد إرسال الطلب؟</>)}</p>
    <div className="ask-a"><DS.Button variant="ghost" size="sm" onClick={() => setAsk(null)} dir={rtl ? "rtl" : "ltr"}>{tx("Cancel", "إلغاء")}</DS.Button><DS.Button variant="primary" size="sm" onClick={confirmAsk} dir={rtl ? "rtl" : "ltr"}>{tx("Send request", "إرسال الطلب")}</DS.Button></div>
  </div>;
  const [files, setFiles] = React.useState(() => (t.docs || []).map((x) => ({ ...x, name: lang === "ar" ? x.nameAr : x.name })));
  const [fErr, setFErr] = React.useState([]);
  const [over, setOver] = React.useState(false);
  const fileRef = React.useRef();
  const addFiles = (list) => {
    const errs = [], nx = files.slice();
    for (const f of Array.from(list)) {
      if (f.size > 5 * 1048576) { errs.push(`${f.name} — ${tx("File is larger than 5 MB", "حجم الملف أكبر من 5 ميغابايت")}`); continue; }
      if (nx.length >= 10) { errs.push(tx("You can upload up to 10 files", "يمكنك رفع 10 ملفات كحد أقصى")); break; }
      nx.push({ id: Math.random().toString(36).slice(2), name: f.name, size: f.size, isNew: true });
    }
    setFiles(nx); setFErr(errs);
  };
  const [saving, setSaving] = React.useState(preset === "saving");
  const err = validateTenant(v, tx);
  const show = (k) => (touched.all || touched[k]) && err[k];
  const set = (k, fn) => (e) => setV((s) => ({ ...s, [k]: fn ? fn(e.target.value) : e.target.value }));
  const blur = (k) => () => setTouched((s) => ({ ...s, [k]: true }));
  const save = () => {
    setTouched({ all: true });
    if (Object.keys(err).length) return;
    setSaving(true);
    setTimeout(() => onSaved(t, { ...v, docs: files }), 1200);
  };
  const vState = (k) => { const ok = k === "mobile" ? t.mobileOk && v.mobile === t.mobile : t.emailOk && v.email === t.email; if (k === "email" && !v.email) return null; return ok ? "ok" : (k === "mobile" ? v.mobile !== t.mobile : v.email !== t.email) ? "changed" : "no"; };
  const VLabel = ({ k, label }) => { const s = vState(k); return <span className="vlab">{label}{s && <span className={"vtag " + s}><Icon name={s === "ok" ? "CheckmarkCircle" : "InformationCircle"} size={13} />{s === "ok" ? tx("Verified", "موثّق") : s === "changed" ? tx("Needs verification", "يحتاج إلى توثيق") : tx("Not verified", "غير موثّق")}</span>}</span>; };
  const f = (k, label, extra = {}) => <DS.Input key={k} id={"ed-" + k + t.id} label={label} value={v[k]} onChange={set(k, extra.fn)} onBlur={blur(k)} error={show(k) || undefined} disabled={saving} {...extra.p} />;
  const sheet = mode === "mobile";
  const n = Object.keys(err).length;
  return <DS.Modal dir={rtl ? "rtl" : "ltr"} width={720} className={sheet ? "sheet" : undefined} title={<span className="mh">{tx("Edit tenant", "تعديل بيانات المستأجر")}</span>} onClose={saving ? undefined : onClose}
    footer={<><DS.Button variant="ghost" onClick={onClose} disabled={saving}>{tx("Cancel", "إلغاء")}</DS.Button><DS.Button variant="primary" loading={saving} onClick={save}>{saving ? tx("Saving…", "جارٍ الحفظ…") : tx("Save changes", "حفظ التغييرات")}</DS.Button></>}>
    <form className="fg" noValidate onSubmit={(e) => { e.preventDefault(); save(); }}>
      {touched.all && n > 0 && <div className="full"><DS.Alert tone="danger" title={tx(`Fix ${n} field${n > 1 ? "s" : ""} to save`, `صحّح ${n === 1 ? "حقلاً واحداً" : n === 2 ? "حقلين" : n + " حقول"} للحفظ`)} /></div>}
      {(() => { const en = f("nameEn", tx("English name", "الاسم بالإنجليزية"), { p: { required: true, autoComplete: "name", hint: tx("Shown to the tenant on English rent and payment receipts", "يظهر للمستأجر في إيصالات الإيجار والدفع باللغة الإنجليزية") } }); const ar = f("nameAr", tx("Arabic name", "الاسم بالعربية"), { p: { required: true, lang: "ar", hint: tx("Shown to the tenant on Arabic rent and payment receipts", "يظهر للمستأجر في إيصالات الإيجار والدفع باللغة العربية") } }); return rtl ? <>{ar}{en}</> : <>{en}{ar}</>; })()}
      <div className="mob-lock">
        <DS.Input id={"ed-mobile" + t.id} label={<VLabel k="mobile" label={tx("Mobile", "رقم الهاتف")} />} value={fmtPh(t.mobile)} disabled type="tel" prefix={<KwPrefix />} hint={tx("Only the tenant can change this number from their account.", "لا يمكن تغيير هذا الرقم إلا من قِبل المستأجر من حسابه.")} />
      </div>
      <div className="mob-lock">
        <DS.Input id={"ed-email" + t.id} label={<VLabel k="email" label={tx("Email", "البريد الإلكتروني")} />} value={t.email || ""} placeholder={tx("Not provided", "غير مُدخل")} disabled type="email" hint={tx("Only the tenant can change this email from their account.", "لا يمكن تغيير البريد الإلكتروني إلا من قِبل المستأجر من حسابه.")} />
      </div>
      {f("civilId", tx("Civil ID", "الرقم المدني"), { fn: (s) => onlyDigits(s, 12), p: { required: true, inputMode: "numeric", hint: tx("12 digits", "12 رقماً") } })}
      {f("paci", tx("PACI", "الرقم الآلي (PACI)"), { fn: (s) => onlyDigits(s, 12), p: { inputMode: "numeric", suffix: tx("Optional", "اختياري") } })}
      {(() => { const en = f("addressEn", tx("Address in English", "العنوان بالإنجليزية"), { p: { required: true, lang: "en", hint: tx("e.g. Khaitan - Block 9 - Street 25 - Building 13", "مثال: Khaitan - Block 9 - Street 25 - Building 13") } }); const ar = f("addressAr", tx("Address in Arabic", "العنوان بالعربية"), { p: { required: true, lang: "ar", hint: tx("e.g. خيطان - قطعة 9 - شارع 25 - مبنى 13", "مثال: خيطان - قطعة 9 - شارع 25 - مبنى 13") } }); return rtl ? <>{ar}{en}</> : <>{en}{ar}</>; })()}
      {(() => { const en = f("sponsorEn", tx("Sponsor in English", "الكفيل بالإنجليزية"), { p: { lang: "en", suffix: tx("Optional", "اختياري") } }); const ar = f("sponsorAr", tx("Sponsor in Arabic", "الكفيل بالعربية"), { p: { lang: "ar", suffix: tx("Optional", "اختياري") } }); return rtl ? <>{ar}{en}</> : <>{en}{ar}</>; })()}
      <div className="full ed-docs">
        <div className="ed-docs-h"><span className="lbl">{tx("Documents", "المستندات")}</span><span className="num muted">{tx(`${files.length} of 10`, `${files.length} من 10`)}</span></div>
        <p className="help">{tx("Civil IDs, passports and marriage certificate for the tenant and family.", "البطاقات المدنية وجوازات السفر وعقد الزواج للمستأجر وعائلته.")}</p>
        <div className={"drop" + (over ? " over" : "") + (saving ? " off" : "")} role="button" tabIndex={saving ? -1 : 0} aria-disabled={saving} onClick={() => !saving && fileRef.current.click()} onKeyDown={(e) => !saving && (e.key === "Enter" || e.key === " ") && (e.preventDefault(), fileRef.current.click())}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); !saving && addFiles(e.dataTransfer.files); }}>
          <span className="drop-ic"><Icon name="CloudUpload" size={24} /></span>
          <span>{tx(<>Drag and drop files here, or <b>browse</b></>, <>اسحب الملفات وأفلتها هنا، أو <b>تصفّح</b></>)}</span>
          <small>{tx("JPG, PNG or PDF · up to 10 files · max 5 MB each", "JPG أو PNG أو PDF · حتى 10 ملفات · 5 ميغابايت كحد أقصى لكل ملف")}</small>
          <input ref={fileRef} type="file" multiple accept="image/*,.pdf" hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
        </div>
        {fErr.length > 0 && <div className="errs" role="alert">{fErr.map((x, i) => <span key={i} className="err-l"><Icon name="Warning" size={14} />{x}</span>)}</div>}
        {files.length > 0 ? <div className="flist">{files.map((f) => <div key={f.id} className="frow">
          <span className="frow-ic"><Icon name={/\.pdf$/i.test(f.name) ? "DocumentText" : "Image"} size={16} /></span>
          <span><b title={f.name}>{f.name}</b><small className="num">{fSize(f.size)}{f.isNew && <> · {tx("New", "جديد")}</>}</small></span>
          <DS.IconButton name="Close" label={tx("Remove ", "إزالة ") + f.name} disabled={saving} onClick={() => { setFiles((l) => l.filter((x) => x.id !== f.id)); setFErr([]); }} />
        </div>)}</div> : <span className="muted" style={{ fontSize: 13 }}>{tx("No documents uploaded yet.", "لم تُرفع أي مستندات بعد.")}</span>}
      </div>
    </form>
  </DS.Modal>;
}
Object.assign(window, { EditTenantModal, validateTenant, AR_RE, EMAIL_RE, onlyDigits });
