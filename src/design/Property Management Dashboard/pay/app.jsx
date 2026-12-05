const PST = { captured: ["success", "Paid", "مدفوع"], pending: ["warning", "Pending", "قيد الانتظار"], attempted: ["warning", "Pending", "قيد الانتظار"], failed: ["danger", "Failed", "فشل"], expired: ["neutral", "Expired", "منتهي"], cancelled: ["neutral", "Cancelled", "ملغي"] };
const PSTF = { paid: ["captured"], pending: ["pending", "attempted"], failed: ["failed"], expired: ["expired"], cancelled: ["cancelled"] };
const PME = { KNET: ["KNET", "كي نت", "assets/pay/knet.png"], CREDITCARD: ["Credit card", "بطاقة ائتمان", "assets/pay/visa.svg"], APPLE_PAY: ["Apple Pay", "أبل باي", "assets/pay/applepay.svg"], CASH: ["Cash", "نقداً"], DEPOSIT: ["Paid from deposit", "مدفوع من التأمين"] };
const RANGES = { "": ["Any date", "أي تاريخ"], month: ["This month", "هذا الشهر"], d7: ["Last 7 days", "آخر 7 أيام"], last: ["Last month", "الشهر الماضي"] };
const PNOW = new Date("2026-11-28T18:00");
const inRange = (d, r) => { if (!r) return true; if (r === "month") return d.getMonth() === PNOW.getMonth() && d.getFullYear() === PNOW.getFullYear(); if (r === "d7") return PNOW - d <= 7 * 864e5; if (r === "last") return d.getMonth() === (PNOW.getMonth() + 11) % 12; return true; };
const pTime = (d, lang) => { const h = d.getHours(); return `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")} ${lang === "ar" ? (h < 12 ? "ص" : "م") : (h < 12 ? "AM" : "PM")}`; };
const pDate = (d, lang) => { const h = d.getHours(), t = `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")} ${lang === "ar" ? (h < 12 ? "ص" : "م") : (h < 12 ? "AM" : "PM")}`; return lang === "ar" ? `${fNum(d, lang)}، ${t}` : `${fNum(d, lang)}, ${t}`; };

function PStatus({ s }) { const { tx, rtl } = useEnv(); const m = PST[s]; return <DS.Badge tone={m[0]} dot dir={rtl ? "rtl" : "ltr"}>{tx(m[1], m[2])}</DS.Badge>; }
function PMethodMark({ m }) {
  const x = PME[m];
  if (x[2]) return <span className="pm-ic"><img src={x[2]} alt="" /></span>;
  if (m === "DEPOSIT") return <span className="pm-ic pm-dep" aria-hidden="true"><Icon name="Lock" size={14} /></span>;
  return <span className="pm-ic pm-cash" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="1.5" /><circle cx="12" cy="12" r="2.75" /></svg></span>;
}
function PMethod({ m, mark = true }) { const { tx } = useEnv(); return <span className="pm">{mark && <PMethodMark m={m} />}{tx(PME[m][0], PME[m][1])}</span>; }
function PAmt({ p, cls = "amt" }) { const { tx } = useEnv(); const off = !["captured", "pending", "attempted"].includes(p.payment_status); return <span className={cls + (off ? " off" : "")}><span dir="ltr">{kd(p.payment_amount)}</span> {tx("KD", "د.ك")}</span>; }
function PInvoices({ p }) {
  const { lang, tx } = useEnv();
  const [f, ...rest] = p.invoices;
  return <span className="ic-n"><span className="ell">{f.invoice_title[lang]}</span>
    {rest.length > 0 && <DS.Tooltip placement={lang === "ar" ? "left" : "right"} label={<span className="tip-l">{rest.map((x, i) => <span key={i}>{x.invoice_title[lang]}<b dir="ltr">{kd(x.payable_amount)}</b></span>)}</span>}><span className="more-chip" tabIndex={0}>{tx(`+${rest.length} more`, `+${rest.length} أخرى`)}</span></DS.Tooltip>}</span>;
}
function PRef({ p }) { const { tx, mode } = useEnv(); return p.reference_token ? <small className="ref" title={p.reference_token}>{p.reference_token.slice(0, mode === "tablet" ? 8 : 12)}…</small> : <small>{tx("No gateway reference", "بدون مرجع بوابة الدفع")}</small>; }

function PayFilters({ f, setF, onOpenSheet, nActive }) {
  const { tx, rtl, mode } = useEnv();
  const d = rtl ? "rtl" : "ltr";
  const opts = (M, all) => [{ value: "", label: all }, ...Object.entries(M).map(([v, l]) => ({ value: v, label: tx(l[0], l[1]) }))];
  const stO = opts({ paid: ["Paid", "مدفوع"], pending: ["Pending", "قيد الانتظار"], failed: ["Failed", "فشل"], expired: ["Expired", "منتهي"], cancelled: ["Cancelled", "ملغي"] }, tx("All statuses", "كل الحالات"));
  const meO = opts(Object.fromEntries(Object.entries(PME).map(([k, v]) => [k, v])), tx("All methods", "كل طرق الدفع"));
  const rgO = Object.entries(RANGES).map(([v, l]) => ({ value: v, label: tx(l[0], l[1]) }));
  const search = <div className="pf-q"><DS.SearchBox dir={d} value={f.q} onChange={(e) => setF({ ...f, q: typeof e === "string" ? e : e.target.value })} onClear={() => setF({ ...f, q: "" })} placeholder={tx("Search by reference, tenant name or mobile", "ابحث بالمرجع أو اسم المستأجر أو الهاتف")} aria-label={tx("Search payments", "البحث في المدفوعات")} /></div>;
  if (mode === "mobile") return <div className="pf">{search}<span className="pf-btn"><DS.Button variant="outline" dir={d} onClick={onOpenSheet} style={{ height: 44 }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 5h18l-7 8.5V19l-4 2v-7.5L3 5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>{tx("Filters", "التصفية")}{nActive > 0 && <span className="pf-n">{nActive}</span>}</DS.Button></span></div>;
  return null;
}
function FilterTags({ f, setF, clear }) {
  const { tx } = useEnv();
  const t = [];
  const S = { paid: ["Paid", "مدفوع"], pending: ["Pending", "قيد الانتظار"], failed: ["Failed", "فشل"], expired: ["Expired", "منتهي"], cancelled: ["Cancelled", "ملغي"] };
  if (f.no) t.push(["no", tx("No.: ", "الرقم: ") + f.no]);
  if (f.tn) t.push(["tn", tx("Tenant / unit: ", "المستأجر / الوحدة: ") + f.tn]);
  if (f.status) t.push(["status", tx("Status: ", "الحالة: ") + tx(...S[f.status])]);
  if (f.method) t.push(["method", tx("Method: ", "الطريقة: ") + tx(PME[f.method][0], PME[f.method][1])]);
  if (f.range) t.push(["range", tx("Date: ", "التاريخ: ") + tx(...RANGES[f.range])]);
  if (!t.length) return null;
  return <div className="pf-tags">{t.map(([k, l]) => <DS.Tag key={k} selected onRemove={() => setF({ ...f, [k]: "" })}>{l}</DS.Tag>)}<button type="button" className="lnk-b" onClick={clear}>{tx("Clear filters", "مسح عوامل التصفية")}</button></div>;
}
function FilterSheet({ f, onApply, onClose, count }) {
  const { tx, rtl } = useEnv();
  const d = rtl ? "rtl" : "ltr";
  const [v, setV] = React.useState(f);
  const S = { paid: ["Paid", "مدفوع"], pending: ["Pending", "قيد الانتظار"], failed: ["Failed", "فشل"], expired: ["Expired", "منتهي"], cancelled: ["Cancelled", "ملغي"] };
  const o = (M, all) => [{ value: "", label: all }, ...Object.entries(M).map(([k, l]) => ({ value: k, label: tx(l[0], l[1]) }))];
  const n = count(v);
  return <DS.Modal dir={d} className="bsheet" title={<span className="brand">{tx("Filter payments", "تصفية المدفوعات")}</span>} onClose={onClose}
    footer={<><DS.Button variant="outline" dir={d} onClick={() => setV({ ...v, status: "", method: "", range: "" })}>{tx("Clear", "مسح")}</DS.Button><DS.Button variant="primary" dir={d} onClick={() => onApply(v)}>{tx(`Show ${n} payments`, `عرض ${n} دفعة`)}</DS.Button></>}>
    <div className="sh-f">
      <DS.Select dir={d} label={tx("Status", "الحالة")} options={o(S, tx("All statuses", "كل الحالات"))} value={v.status} onChange={(e) => setV({ ...v, status: e.target.value })} size="lg" />
      <DS.Select dir={d} label={tx("Method", "طريقة الدفع")} options={o(PME, tx("All methods", "كل طرق الدفع"))} value={v.method} onChange={(e) => setV({ ...v, method: e.target.value })} size="lg" />
      <DS.Select dir={d} label={tx("Date range", "الفترة")} options={Object.entries(RANGES).map(([k, l]) => ({ value: k, label: tx(l[0], l[1]) }))} value={v.range} onChange={(e) => setV({ ...v, range: e.target.value })} size="lg" />
    </div>
  </DS.Modal>;
}

function PTransfer({ p, inline }) {
  const { tx, lang } = useEnv();
  const t = p.transfer;
  if (!t) { const why = p.payment_method === "CASH" ? tx("Collected in cash", "محصّل نقداً") : p.payment_method === "DEPOSIT" ? tx("Held in deposit", "من مبلغ التأمين") : p.payment_status === "captured" ? tx("Not scheduled yet", "لم يُجدول بعد") : tx("Not applicable", "لا ينطبق"); return <div className="stack"><span className="muted">—</span>{!inline && <small>{why}</small>}</div>; }
  const done = t.st === "done";
  return done ? <div className="stack"><span className="num strong">{fNum(t.on, lang)}</span><small className="num">{tx("Transferred", "تم التحويل")} · <bdi dir="ltr">{t.tr}</bdi></small></div> : <div className="stack"><span className="muted">—</span><small>{tx("Not transferred yet", "لم يُحوَّل بعد")}</small></div>;
}
const ITYPE = { Rent: ["Receipt", "Rent", "إيجار"], Water: ["Water", "Water", "مياه"], Electricity: ["Flash", "Electricity", "كهرباء"] };
function PaymentModal({ p, onClose }) {
  const { tx, rtl, lang, mode } = useEnv();
  const dd = rtl ? "rtl" : "ltr";
  const s = p.payment_status;
  const manual = !p.reference_token;
  const note = s === "failed" ? ["danger", tx("The bank declined this payment.", "رفض البنك عملية الدفع هذه."), tx("The invoices below are still unpaid.", "الفواتير أدناه لا تزال غير مدفوعة.")]
    : s === "pending" || s === "attempted" ? ["warning", tx("Awaiting confirmation from the payment gateway.", "بانتظار تأكيد بوابة الدفع."), tx("The invoices will be marked paid once the payment is confirmed.", "سيتم تسجيل الفواتير كمدفوعة عند تأكيد الدفع.")]
    : s === "expired" ? ["info", tx("The payment link expired before the tenant completed payment.", "انتهت صلاحية رابط الدفع قبل إتمام المستأجر للدفع."), null]
    : s === "cancelled" ? ["info", tx("The tenant cancelled this payment.", "ألغى المستأجر عملية الدفع هذه."), null] : null;
  const ref = (v) => v ? <span className="ltr num">{v}</span> : <span className="muted">—</span>;
  const total = p.invoices.reduce((x, i) => x + i.payable_amount, 0);
  return <DS.Modal dir={dd} width={620} className={mode === "mobile" ? "bsheet" : undefined} onClose={onClose}
    title={<span className="pd-t"><span className="brand">{tx("Payment", "الدفعة")} <bdi dir="ltr">№{p.id}</bdi></span><PStatus s={s} /></span>}
    footer={<DS.Button variant="primary" dir={dd} onClick={onClose}>{tx("Close", "إغلاق")}</DS.Button>}>
    <div className="pd">
      <div className="pd-hero">
        <span className="ov">{tx("Amount", "المبلغ")}</span>
        <span className="pd-amt"><span dir="ltr">{kd(p.payment_amount)}</span><small>{tx("KD", "د.ك")}</small></span>
        <span className="pd-sub"><span className="num">{pDate(p.payment_date, lang)}</span> · <PMethod m={p.payment_method} /></span>
      </div>
      {note && <DS.Alert tone={note[0]} dir={dd} title={note[1]}>{note[2]}</DS.Alert>}
      <section className="pd-s">
        <h3 className="ov">{tx("Details", "التفاصيل")}</h3>
        <div className="kvs pd-kv">
          <div className="kv"><span>{tx("Tenant", "المستأجر")}</span><b>{p.tenant[lang]}</b></div>
          <div className="kv"><span>{tx("Unit", "الوحدة")}</span><b>{p.unit[lang]}</b></div>
          <div className="kv"><span>{tx("Mobile", "الهاتف")}</span><b><span className="ltr num">+965 {p.tenant.mobile.replace(/(\d{4})(\d{4})/, "$1 $2")}</span></b></div>
          <div className="kv"><span>{tx("Receipt email", "إيصال البريد")}</span><b>{p.notification_sent ? tx("Sent", "تم الإرسال") : <span className="muted">{tx("Not sent", "لم يُرسل")}</span>}</b></div>
          <div className="kv"><span>{tx("Transfer", "التحويل")}</span><b><PTransfer p={p} /></b></div>
        </div>
      </section>
      <section className="pd-s">
        <h3 className="ov">{tx("Gateway references", "مراجع بوابة الدفع")}</h3>
        {manual ? <p className="help">{p.payment_method === "CASH" ? tx("Recorded manually as a cash payment. There is no gateway reference.", "سُجّلت يدوياً كدفعة نقدية. لا يوجد مرجع لبوابة الدفع.") : tx("Paid from the tenant's deposit. There is no gateway reference.", "دُفعت من مبلغ تأمين المستأجر. لا يوجد مرجع لبوابة الدفع.")}</p>
          : <div className="kvs pd-kv">
            <div className="kv"><span>{tx("Reference token", "رمز المرجع")}</span><b>{ref(p.reference_token)}</b></div>
            <div className="kv"><span>{tx("Transaction ID", "رقم العملية")}</span><b>{ref(p.transaction_id)}</b></div>
            <div className="kv"><span>{tx("Bank reference", "مرجع البنك")}</span><b>{ref(p.bank_reference)}</b></div>
            <div className="kv"><span>{tx("Authorization ID", "رقم التفويض")}</span><b>{ref(p.authorization_id)}</b></div>
          </div>}
      </section>
      <section className="pd-s">
        <h3 className="ov">{tx(`Invoices (${p.invoices.length})`, `الفواتير (${p.invoices.length})`)}</h3>
        <div className="pd-inv">
          {p.invoices.map((i) => { const t = ITYPE[i.invoice_type]; return <div key={i.no} className="pd-ir">
            <span className="dd-tile"><Icon name={t[0]} size={18} /></span>
            <span className="stack pd-in"><span className="strong">{i.invoice_title[lang]}</span><small className="num"><bdi dir="ltr">№{i.no}</bdi> · {tx(t[1], t[2])}</small></span>
            <Money v={i.payable_amount} />
          </div>; })}
          <div className="pd-tot"><span>{tx("Total", "الإجمالي")}</span><Money v={total} /></div>
        </div>
      </section>
    </div>
  </DS.Modal>;
}
function TransferModal({ t, onClose, onPayment }) {
  const { tx, rtl, lang, mode } = useEnv();
  const dd = rtl ? "rtl" : "ltr";
  const ps = t.payments || [];
  const total = ps.reduce((x, p) => x + p.payment_amount, 0);
  const nP = (n) => tx(`${n} payments`, `${n} دفعة`);
  const invL = (p) => <span className="td-inv">{p.invoices.map((x) => <a key={x.no} className="inv-a" href={`Invoice Details.html?s=paid&no=${x.no}&lang=${lang}`} target="_blank" rel="noopener" onClick={(e) => e.stopPropagation()} title={x.invoice_title[lang]}><bdi dir="ltr">№{x.no}</bdi></a>)}</span>;
  const cols = [
    { key: "no", header: tx("Payment no.", "رقم الدفعة"), nowrap: true, w: 110, render: (p) => <span className="num strong">№{p.id}</span> },
    { key: "dt", header: tx("Paid on", "تاريخ الدفع"), nowrap: true, w: 120, render: (p) => <span className="num">{fNum(p.payment_date, lang)}</span> },
    { key: "tn", header: tx("Tenant / unit", "المستأجر / الوحدة"), render: (p) => <div className="stack"><span className="strong ell">{p.tenant[lang]}</span><small className="ell">{p.unit[lang]}</small></div> },
    { key: "iv", header: tx("Invoices", "الفواتير"), w: 150, render: invL },
    { key: "am", header: tx("Amount", "المبلغ"), align: "end", nowrap: true, w: 130, render: (p) => <Money v={p.payment_amount} /> },
  ];
  return <DS.Modal dir={dd} width={820} className={mode === "mobile" ? "bsheet" : undefined} onClose={onClose}
    title={<span className="pd-t"><span className="brand">{tx("Transfer", "التحويل")} <bdi dir="ltr">{t.id}</bdi></span><DS.Badge tone="success" dot dir={dd}>{tx("Transferred", "تم التحويل")}</DS.Badge></span>}
    footer={<DS.Button variant="primary" dir={dd} onClick={onClose}>{tx("Close", "إغلاق")}</DS.Button>}>
    <div className="pd">
      <div className="pd-hero">
        <span className="ov">{tx("Amount transferred", "المبلغ المحوّل")}</span>
        <span className="pd-amt"><span dir="ltr">{kd(t.amt)}</span><small>{tx("KD", "د.ك")}</small></span>
        <span className="pd-sub"><span className="num">{fNum(t.on, lang)}</span> · <span className="num">{nP(t.n)}</span></span>
      </div>
      <section className="pd-s">
        <h3 className="ov">{tx("Details", "التفاصيل")}</h3>
        <div className="kvs pd-kv">
          <div className="kv"><span>{tx("Bank account", "الحساب البنكي")}</span><b>{BANK.bank[lang]} <span className="ltr num">•••• {BANK.acct.slice(-4)}</span></b></div>
          <div className="kv"><span>{tx("Bank reference", "مرجع البنك")}</span><b><span className="ltr num">{t.ref}</span></b></div>
          <div className="kv"><span>{tx("Transfer date", "تاريخ التحويل")}</span><b className="num">{fNum(t.on, lang)}</b></div>
          {t.from && <div className="kv"><span>{tx("Payments period", "فترة المدفوعات")}</span><b className="num">{fNum(t.from, lang)} – {fNum(t.to, lang)}</b></div>}
        </div>
      </section>
      <section className="pd-s">
        <h3 className="ov">{tx(`Payments (${ps.length})`, `المدفوعات (${ps.length})`)}</h3>
        <div className="pd-inv">
          {mode === "mobile" ? <div className="td-list">{ps.map((p) => <button type="button" key={p.id} className="td-r" onClick={() => onPayment(p)}>
              <span className="stack pd-in"><span className="strong">{p.tenant[lang]}</span><small className="num"><bdi dir="ltr">№{p.id}</bdi> · {fNum(p.payment_date, lang)}</small>{invL(p)}</span>
              <Money v={p.payment_amount} /><Icon name={rtl ? "ChevronBack" : "ChevronForward"} size={16} />
            </button>)}</div>
            : <div className="td-scroll"><WTable cols={cols} rows={ps} onRow={onPayment} className="in-card fixed" /></div>}
          <div className="pd-tot"><span>{tx("Total", "الإجمالي")}</span><Money v={total} /></div>
        </div>
      </section>
    </div>
  </DS.Modal>;
}
function BankModal({ onClose }) {
  const { tx, rtl, lang, mode, bankState } = useEnv();
  const dd = rtl ? "rtl" : "ltr";
  const [copied, setCopied] = React.useState(false);
  const B = BANK, iban = B.iban.slice(0, 4) + " •••• •••• " + B.iban.slice(-4);
  const copy = () => { try { navigator.clipboard && navigator.clipboard.writeText(B.iban).catch(() => {}); } catch (e) {} setCopied(true); setTimeout(() => setCopied(false), 2000); };
  const support = () => window.open("https://wa.me/96522000000", "_blank", "noopener");
  const title = <span className="brand">{tx("Bank account", "الحساب البنكي")}</span>;
  const cls = mode === "mobile" ? "bsheet" : undefined;
  if (bankState === "none") return <DS.Modal dir={dd} width={540} className={cls} title={title} onClose={onClose} footer={<><DS.Button variant="ghost" dir={dd} onClick={onClose}>{tx("Close", "إغلاق")}</DS.Button><DS.Button variant="primary" dir={dd} onClick={support}><Icon name="WhatsApp" size={18} />{tx("Contact support", "تواصل مع الدعم")}</DS.Button></>}>
    <Empty compact icon="Business" title={tx("No bank account linked", "لا يوجد حساب بنكي مرتبط")} msg={tx("Online payments are held until a bank account is linked. To add one, please contact the support team.", "تُحتجز المدفوعات الإلكترونية حتى يتم ربط حساب بنكي. لإضافة حساب، يجب التواصل مع فريق الدعم.")} />
  </DS.Modal>;
  const pend = bankState === "pending";
  return <DS.Modal dir={dd} width={540} className={cls} title={title} onClose={onClose} footer={<DS.Button variant="primary" dir={dd} onClick={onClose}>{tx("Done", "تم")}</DS.Button>}>
    <div className="bk">
      {pend && <DS.Alert tone="warning" dir={dd} title={tx("This account is under review", "هذا الحساب قيد المراجعة")}>{tx("Online payments are held until the account is verified.", "تُحتجز المدفوعات الإلكترونية حتى يتم التحقق من الحساب.")}</DS.Alert>}
      <div className="bk-h"><span className="dd-tile"><Icon name="Business" size={18} /></span><span className="stack"><b>{B.bank[lang]}</b><small>{tx("Payments collected online are transferred to this account.", "تُحوَّل المدفوعات الإلكترونية المحصّلة إلى هذا الحساب.")}</small></span>{pend ? <DS.Badge tone="warning" dot dir={dd}>{tx("Under review", "قيد المراجعة")}</DS.Badge> : <DS.Badge tone="success" dot dir={dd}>{tx("Verified", "موثّق")}</DS.Badge>}</div>
      <div className="kvs bk-kv">
        <div className="kv"><span>{tx("Account holder", "اسم صاحب الحساب")}</span><b>{B.holder[lang]}</b></div>
        <div className="kv"><span>IBAN</span><b className="bk-iban"><span className="ltr num">{iban}</span></b></div>
        <div className="kv"><span>{tx("Account number", "رقم الحساب")}</span><b><span className="ltr num">•••• {B.acct.slice(-4)}</span></b></div>
        <div className="kv"><span>{tx("SWIFT code", "رمز السويفت")}</span><b><span className="ltr">{B.swift}</span></b></div>
        <div className="kv"><span>{pend ? tx("Submitted on", "تاريخ الإرسال") : tx("Linked since", "مرتبط منذ")}</span><b className="num">{fNum(pend ? new Date("2026-11-26") : B.since, lang)}</b></div>
      </div>
      <p className="help">{tx("To change this account, please contact the support team.", "لتغيير هذا الحساب، يجب التواصل مع فريق الدعم.")}</p>
    </div>
  </DS.Modal>;
}
function TransfersPanel({ onOpen }) {
  const { tx, lang, mode, rtl, bankState } = useEnv();
  const dd = rtl ? "rtl" : "ltr";
  const next = TRANSFERS.find((t) => t.st === "scheduled");
  const [tsort, setTsort] = React.useState({ key: "on", dir: "desc" });
  const [tq, setTq] = React.useState({ id: "", ref: "" });
  const has = (v, q) => !q.trim() || (v || "").toLowerCase().includes(q.trim().toLowerCase());
  const done = TRANSFERS.filter((t) => t.st === "done" && has(t.id, tq.id) && has(t.ref, tq.ref)).sort((x, y) => (x.on - y.on) * (tsort.dir === "asc" ? 1 : -1));
  const stB = (t) => <DS.Badge tone={t.st === "done" ? "success" : "info"} dot dir={dd}>{t.st === "done" ? tx("Transferred", "تم التحويل") : tx("Awaiting transfer", "بانتظار التحويل")}</DS.Badge>;
  const nP = (n) => tx(`${n} payments`, `${n} دفعة`);
  const cols = [
    { key: "id", search: { ph: tx("Transfer number", "رقم التحويل"), text: true }, header: tx("Transfer", "التحويل"), nowrap: true, w: 150, render: (t) => <span className="num strong"><bdi dir="ltr">{t.id}</bdi></span> },
    { key: "on", sort: true, header: tx("Transfer date", "تاريخ التحويل"), nowrap: true, w: 150, render: (t) => t.st === "done" ? <span className="num">{fNum(t.on, lang)}</span> : <span className="muted">—</span> },
    { key: "n", header: tx("Payments", "المدفوعات"), nowrap: true, render: (t) => <span className="num">{nP(t.n)}</span> },
    ...(mode === "tablet" ? [] : [{ key: "ref", search: { ph: tx("Bank reference", "مرجع البنك"), text: true }, header: tx("Bank reference", "مرجع البنك"), nowrap: true, render: (t) => t.ref ? <span className="ltr num muted">{t.ref}</span> : <span className="muted">—</span> }]),
    { key: "amt", header: tx("Amount", "المبلغ"), align: "end", nowrap: true, w: 140, render: (t) => <Money v={t.amt} /> },
    { key: "st", header: tx("Status", "الحالة"), nowrap: true, w: 140, render: stB },
  ];
  return <>
    <div className="trf-h"><span className="stack"><h2 className="brand">{tx("Transfers to your bank account", "التحويلات إلى حسابك البنكي")}</h2>{bankState === "none" ? <small>{tx("No bank account linked yet", "لم يتم ربط حساب بنكي بعد")}</small> : bankState === "pending" ? <small>{tx("Your bank account is under review", "حسابك البنكي قيد المراجعة")}</small> : <small>{tx("Online payments are transferred daily to your account at ", "تُحوَّل المدفوعات الإلكترونية يومياً إلى حسابك في ")}{BANK.bank[lang]} <span className="ltr num">•••• {BANK.acct.slice(-4)}</span></small>}</span>
</div>
    {mode === "mobile" ? <div className="trf-m">{done.map((t) => <div key={t.id} className="trf-r" role="button" tabIndex={0} onClick={() => onOpen(t)}><span className="stack"><span className="num strong"><bdi dir="ltr">{t.id}</bdi></span><small className="num">{t.st === "done" ? fNum(t.on, lang) + " · " : ""}{nP(t.n)}</small></span><span className="trf-e"><Money v={t.amt} />{stB(t)}</span></div>)}</div>
      : <WTable cols={cols} rows={done} onRow={onOpen} className="in-card fixed" filters={tq} onFilter={(k, v) => setTq((x) => ({ ...x, [k]: v }))} sort={tsort} onSort={(k) => setTsort((x) => ({ key: k, dir: x.key === k && x.dir === "desc" ? "asc" : "desc" }))} />}
  </>;
}

function PaySkeleton() {
  const { mode, tx } = useEnv();
  if (mode === "mobile") return <div className="pcards" aria-busy="true">{[0, 1, 2, 3].map((i) => <DS.Card key={i} padding={16}><div className="pc-b"><div className="pc-t"><Skel w={130} h={22} /><Skel w={64} h={20} r={2} /></div><Skel w="70%" h={13} /><Skel w="50%" h={12} /></div></DS.Card>)}</div>;
  const cols = mode === "tablet" ? "90px 110px 1fr 90px 100px 32px" : "90px 140px 1.4fr 1fr 120px 90px 110px 32px";
  const n = cols.split(" ").length;
  return <div className="wcard" aria-busy="true"><div className="sk-t"><DS.Spinner size={18} />{tx("Loading payments…", "جارٍ تحميل المدفوعات…")}</div>
    {Array.from({ length: 8 }).map((_, r) => <div key={r} className="sk-r" style={{ gridTemplateColumns: cols }}>{Array.from({ length: n }).map((_, i) => i === n - 1 ? <Skel key={i} w={20} h={20} /> : <div key={i} style={{ display: "flex", flexDirection: "column", gap: 6 }}><Skel w={`${60 + ((r + i) % 3) * 15}%`} h={12} />{(i === 0 || i === 2) && <Skel w="50%" h={10} />}</div>)}</div>)}
  </div>;
}

function PaymentsList({ init }) {
  const { tx, mode, lang, rtl, setLang, toast } = useEnv();
  const d = rtl ? "rtl" : "ltr";
  const [state, setState] = React.useState(init.state || "normal");
  const [f, setF] = React.useState({ q: init.q || "", no: init.no || "", tn: "", inv: "", status: init.status || "", method: init.method || "", range: init.range || "" });
  const [sheet, setSheet] = React.useState(!!init.sheet);
    const [page, setPage] = React.useState(1);
  const [extra, setExtra] = React.useState(0);
  const [moreBusy, setMoreBusy] = React.useState(false);
  const [sort, setSort] = React.useState({ key: "dt", dir: "desc" });
  const [bank, setBank] = React.useState(!!init.bank);
  const [tab, setTab] = React.useState(init.tab || "payments");
  const [trf, setTrf] = React.useState(init.transfer ? TRANSFERS.find((x) => x.id === init.transfer) : null);
  const [det, setDet] = React.useState(init.detail ? PAYMENTS.find((x) => x.id === init.detail) : null);
  const { bankState } = useEnv();
  const match = (v) => (p) => {
    const s = v.q.trim().toLowerCase();
    if (s && !(p.tenant.en.toLowerCase().includes(s) || p.tenant.ar.includes(s) || p.tenant.mobile.includes(s.replace(/\s/g, "")) || [p.reference_token, p.transaction_id, p.bank_reference, String(p.id)].some((r) => r && r.toLowerCase().includes(s)))) return false;
    if (v.no && !String(p.id).includes(v.no)) return false;
    const tq = (v.tn || "").trim().toLowerCase();
    if (tq && ![p.tenant.en, p.tenant.ar, p.unit.en, p.unit.ar].some((x) => x.toLowerCase().includes(tq))) return false;
    if (v.inv && !p.invoices.some((x) => String(x.no).includes(v.inv))) return false;
    if (v.status && !PSTF[v.status].includes(p.payment_status)) return false;
    if (v.method && p.payment_method !== v.method) return false;
    return inRange(p.payment_date, v.range);
  };
  const base = React.useMemo(() => { const out = PAYMENTS.slice(); for (let k = 1; out.length < PAY_TOTAL; k++) PAYMENTS.forEach((p) => { if (out.length < PAY_TOTAL) out.push({ ...p, id: p.id - 10 * k, payment_date: new Date(p.payment_date - k * 10 * 864e5) }); }); return mode === "mobile" ? out.slice(0, 10 * (extra + 1)) : out; }, [extra, mode]);
  const rows = React.useMemo(() => base.filter(match(f)).sort((x, y) => (x.payment_date - y.payment_date) * (sort.dir === "asc" ? 1 : -1)), [base, f, sort]);
  const infl = useInfinite(rows, { page: 10 });
  const nActive = ["no", "tn", "inv", "status", "method", "range"].filter((k) => f[k]).length;
  const filtered = nActive > 0 || f.q.trim();
  const clear = () => setF({ q: "", no: "", tn: "", inv: "", status: "", method: "", range: "" });
  const retry = () => { setState("loading"); setTimeout(() => setState("normal"), 900); };
  const loadMore = () => { setMoreBusy(true); setTimeout(() => { setExtra((x) => x + 1); setMoreBusy(false); }, 800); };
  const open = (p) => setDet(p);
  const L = rtl ? 1 : 0;
  const stOpts = [["paid", tx("Paid", "مدفوع")], ["pending", tx("Pending", "قيد الانتظار")], ["failed", tx("Failed", "فشل")], ["expired", tx("Expired", "منتهي")], ["cancelled", tx("Cancelled", "ملغي")]];
  const meOpts = Object.keys(PME).map((k) => [k, PME[k][L]]);
  const noC = (p) => <span className="num strong">№{p.id}</span>;
  const invHref = (p, x) => `Invoice Details.html?s=${p.payment_status === "captured" ? (p.payment_method === "CASH" ? "paid-cash" : p.payment_method === "KNET" ? "paid-knet" : "paid") : "overdue"}&no=${x.no}&lang=${lang}`;
  const nInv = (n) => lang === "ar" ? (n === 1 ? "فاتورة واحدة" : n === 2 ? "فاتورتان" : `${n} فواتير`) : `${n} invoice${n > 1 ? "s" : ""}`;
  const cnt = (p) => <div className="stack"><span className="num">{nInv(p.invoices.length)}</span><small className="num inv-nos">{p.invoices.map((x, i) => <React.Fragment key={x.no}>{i > 0 && " · "}<a className="inv-a" href={invHref(p, x)} target="_blank" rel="noopener" onClick={(e) => e.stopPropagation()} aria-label={tx(`Open invoice №${x.no}`, `فتح الفاتورة №${x.no}`)}><bdi dir="ltr">№{x.no}</bdi></a></React.Fragment>)}</small></div>;
  const who = (p) => <div className="stack p2-tn" title={p.tenant[lang] + " · " + p.unit[lang]}><span className="strong ell">{p.tenant[lang]}</span><small className="ell">{p.unit[lang]}</small>{mode === "tablet" && <small>{PME[p.payment_method][rtl ? 1 : 0]}</small>}</div>;
  const tablet = mode === "tablet";
  const cols = [
    { key: "no", search: { ph: tx("Payment number", "رقم الدفعة") }, header: tablet ? tx("Payment", "الدفعة") : tx("Payment no.", "رقم الدفعة"), nowrap: true, w: tablet ? 130 : 110, render: (p) => tablet ? <div className="stack">{noC(p)}<small className="num">{fNum(p.payment_date, lang)}</small></div> : noC(p) },
    ...(tablet ? [] : [{ key: "dt", sort: true, header: tx("Paid on", "تاريخ الدفع"), nowrap: true, w: 116, render: (p) => <div className="stack"><span className="num">{fNum(p.payment_date, lang)}</span><small className="num">{pTime(p.payment_date, lang)}</small></div> }]),
    { key: "tn", search: { ph: tx("Name or unit", "الاسم أو الوحدة"), text: true }, header: tx("Tenant / unit", "المستأجر / الوحدة"), render: who },
    ...(tablet ? [] : [{ key: "method", filter: { opts: meOpts }, header: tx("Method", "الطريقة"), nowrap: true, w: 136, render: (p) => <PMethod m={p.payment_method} /> },
      { key: "inv", search: { ph: tx("Invoice number", "رقم الفاتورة") }, header: tx("Invoices", "الفواتير"), nowrap: true, w: 132, render: cnt }]),
    { key: "am", header: tx("Amount", "المبلغ"), w: 124, align: "end", nowrap: true, render: (p) => <Money v={p.payment_amount} /> },
    { key: "status", filter: { opts: stOpts }, header: tx("Status", "الحالة"), nowrap: true, w: 120, render: (p) => <PStatus s={p.payment_status} /> },
    { key: "trf", header: tx("Transfer", "التحويل"), nowrap: true, w: tablet ? 150 : 150, render: (p) => <PTransfer p={p} /> },
    { key: "rc", header: <span className="sr">{tx("Payment confirmation", "تأكيد الدفع")}</span>, align: "end", w: 56, render: (p) => <span className="rc-tip"><DS.IconButton name={lang === "ar" ? "ChevronBack" : "ChevronForward"} size="sm" title="" label={tx(`Open confirmation for payment №${p.id}`, `فتح تأكيد الدفعة №${p.id}`)} onClick={(e) => { e.stopPropagation(); window.open(`Tenant Checkout.html?tab=history&receipt=${p.id}&lang=${lang}`, "_blank", "noopener"); }} /></span> },
  ];
  const fv = { no: f.no, tn: f.tn, inv: f.inv, method: f.method, status: f.status };
  const onFilter = (k, v) => setF({ ...f, [k]: v });
  const onSort = (k) => setSort((x) => ({ key: k, dir: x.key === k && x.dir === "desc" ? "asc" : "desc" }));
  const inf = infl;
  const shownN = mode === "mobile" ? rows.length : infl.shown.length;
  const K = PAY_KPI;
  const empty = <Empty icon="Search" title={tx("No payments match these filters", "لا توجد مدفوعات تطابق عوامل التصفية")} msg={tx("Try a different reference, status, method or date range.", "جرّب مرجعاً أو حالة أو طريقة دفع أو فترة مختلفة.")} action={<DS.Button variant="outline" dir={d} onClick={clear}>{tx("Clear filters", "مسح عوامل التصفية")}</DS.Button>} />;
  let body;
  if (state === "loading") body = <PaySkeleton />;
  else if (state === "error") body = <div className="err-w"><DS.Alert tone="danger" dir={d} title={tx("We couldn't load payments", "تعذّر تحميل المدفوعات")} action={<DS.Button variant="outline" size="sm" dir={d} onClick={retry}><Icon name="Refresh" size={16} />{tx("Try again", "حاول مرة أخرى")}</DS.Button>}>{tx("The payments service didn't respond. Check your connection and try again.", "لم تستجب خدمة المدفوعات. تحقق من اتصالك وحاول مرة أخرى.")}</DS.Alert></div>;
  else if (!rows.length) body = empty;
  else if (mode === "mobile") body = <div className="tab-cards">
    {rows.map((p) => <GCard flat key={p.id} onClick={() => open(p)}
      head={<><div className="stack" style={{ flex: 1 }}>{noC(p)}<small className="num">{pDate(p.payment_date, lang)}</small></div><PStatus s={p.payment_status} /></>}
      facts={[[tx("Amount", "المبلغ"), <Money v={p.payment_amount} />], [tx("Method", "الطريقة"), <PMethod m={p.payment_method} />], [tx("Tenant / unit", "المستأجر / الوحدة"), who(p), "w2"], [tx("Invoices", "الفواتير"), cnt(p)], [tx("Transfer", "التحويل"), <PTransfer p={p} />]]} />)}
    <div className="pmore"><span>{filtered ? tx(`${rows.length} match these filters`, `${rows.length} مطابقة لعوامل التصفية`) : tx(`Showing ${rows.length} of ${PAY_TOTAL}`, `عرض ${rows.length} من ${PAY_TOTAL}`)}</span>
      {!filtered && rows.length < PAY_TOTAL && <DS.Button variant="outline" dir={d} loading={moreBusy} onClick={loadMore}>{moreBusy ? tx("Loading…", "جارٍ التحميل…") : tx("Load more", "تحميل المزيد")}</DS.Button>}</div>
  </div>;
  else body = <>
    <WTable cols={cols} rows={inf.shown} onRow={open} className="in-card fixed" sort={sort} onSort={onSort} filters={fv} onFilter={onFilter} />
    <MoreRow inf={inf} what={["payments", "المدفوعات"]} inTable />
    <TFoot inf={inf} />
  </>;
  const ok = state === "normal";
  if (ok) body = <div className="wcard">
    <div className="card-h tabs-h"><DS.Tabs dir={d} items={[{ key: "payments", label: tx("Payments", "المدفوعات"), count: PAY_TOTAL }, { key: "transfers", label: tx("Bank transfers", "التحويلات البنكية"), count: TRANSFERS.filter((t) => t.st === "done").length }]} active={tab} onSelect={setTab} style={{ borderBottom: "none" }} /></div>
    {tab === "payments" ? body : <TransfersPanel onOpen={setTrf} />}
  </div>;
  return <main className="page">
    <TBreadcrumb items={[{ key: "home", label: tx("Home", "الرئيسية") }, { key: "pay", label: tx("Payments", "المدفوعات") }]} onNav={(k) => { if (k === "home") location.href = "warba/MainAR.dc.html" + (lang === "en" ? "?lang=en" : ""); }} />
    <PageHead title={tx("Payments", "المدفوعات")} sub={ok ? tx(`${PAY_TOTAL} payments from your tenants`, `${PAY_TOTAL} دفعة من مستأجريك`) : tx("Payments from your tenants", "مدفوعات مستأجريك")} actions={mode === "mobile" ? <><button type="button" className="phd-ico" onClick={() => setBank(true)} aria-label={tx("Bank account", "الحساب البنكي")} title={tx("Bank account", "الحساب البنكي")}><Icon name="Business" size={20} /></button><style>{`.is-mobile .phd:has(.phd-ico){flex-wrap:nowrap;align-items:center}.is-mobile .phd-a:has(.phd-ico){width:auto;flex:0 0 auto;margin-inline-start:auto}.phd-ico{display:flex;align-items:center;justify-content:center;width:44px;height:44px;flex:0 0 auto!important;border:0;border-radius:var(--radius-md,8px);background:var(--accent,#bd9a5f);color:#fff;cursor:pointer;box-shadow:var(--shadow-sm)}.phd-ico:hover{background:var(--accent-press,#a9863f)}.phd-ico:focus-visible{outline:3px solid var(--ring-focus,rgba(189,154,95,.35));outline-offset:2px}`}</style></> : <DS.Button variant="primary" onClick={() => setBank(true)} dir={d}><Icon name="Business" size={18} />{tx("Bank account", "الحساب البنكي")}</DS.Button>} />
    {ok && bankState !== "verified" && <DS.Alert className="bank-alert" tone="warning" dir={d} title={bankState === "none" ? tx("No bank account linked", "لا يوجد حساب بنكي مرتبط") : tx("Your bank account is under review", "حسابك البنكي قيد المراجعة")}>{bankState === "none" ? tx("Online payments are held until a bank account is linked.", "تُحتجز المدفوعات الإلكترونية حتى يتم ربط حساب بنكي.") : tx("Online payments are held until the account is verified.", "تُحتجز المدفوعات الإلكترونية حتى يتم التحقق من الحساب.")}</DS.Alert>}
    {state === "loading" && <StatsSkel />}
    {ok && <PayKpi>
      <AccentStat label={tx("Collected this month", "المحصّل هذا الشهر")} value={kd(K.collected)} unit={tx("KD", "د.ك")} icon="Receipt" delta={tx("+6.2% vs last month", "+6.2% عن الشهر الماضي")} deltaDir="up" />
      <DS.StatCard label={tx("To be transferred", "بانتظار التحويل")} value={kd(K.toTrKd)} unit={tx("KD", "د.ك")} icon="Calendar" delta={tx(`${K.toTrN} payments`, `${K.toTrN} دفعة`)} deltaDir="up" />
      <DS.StatCard label={tx("Transferred this month", "المحوّل هذا الشهر")} value={kd(K.trKd)} unit={tx("KD", "د.ك")} icon="CheckmarkCircle" delta={tx(`${K.trN} payments in ${K.trCount} transfers`, `${K.trN} دفعة في ${K.trCount} تحويلات`)} deltaDir="up" />
      <DS.StatCard label={tx("Overdue to be paid", "مبالغ مستحقة الدفع")} value={kd(K.odKd)} unit={tx("KD", "د.ك")} icon="Flag" delta={tx(`${K.odN} overdue invoices`, `${K.odN} فاتورة مستحقة لم تدفع بعد`)} deltaDir="down" />
    </PayKpi>}
    <section className="sec">
      {state !== "error" && tab === "payments" && <PayFilters f={f} setF={setF} onOpenSheet={() => setSheet(true)} nActive={nActive} />}
      {state !== "error" && tab === "payments" && <FilterTags f={f} setF={setF} clear={clear} />}
      {body}
    </section>
    {bank && <BankModal onClose={() => setBank(false)} />}
    {trf && !det && <TransferModal t={trf} onClose={() => setTrf(null)} onPayment={setDet} />}
    {det && <PaymentModal p={det} onClose={() => setDet(null)} />}
    {sheet && <FilterSheet f={f} count={(v) => base.filter(match(v)).length} onClose={() => setSheet(false)} onApply={(v) => { setF(v); setSheet(false); }} />}
  </main>;
}

function PayKpi({ children }) {
  const { tx, mode } = useEnv();
  const ref = React.useRef(); const [i0, setI0] = React.useState(0);
  const items = React.Children.toArray(children).filter(Boolean), n = items.length;
  const on = mode === "mobile" || mode === "tablet", per = mode === "tablet" ? 2 : 1, stops = Math.max(1, n - per + 1);
  if (!on) return <div className="stats">{items}</div>;
  return <>
    <div className={"stats kc"} ref={ref} onScroll={(e) => { const el = e.currentTarget, f = el.firstElementChild, w = (f ? f.offsetWidth : el.clientWidth) + 12 || 1; setI0(Math.min(stops - 1, Math.round(Math.abs(el.scrollLeft) / w))); }}>{items}</div>
    <div className="kc-dots">{Array.from({ length: stops }, (_, i) => i).map((i) => <button key={i} type="button" className={"kc-dot" + (i === i0 ? " on" : "")} aria-label={tx(`Show card ${i + 1}`, `عرض البطاقة ${i + 1}`)} aria-current={i === i0 ? "true" : undefined} onClick={() => { const el = ref.current, c = el && el.children[i]; c && c.scrollIntoView({ behavior: "smooth", block: "nearest", inline: mode === "mobile" ? "center" : "start" }); }} />)}</div>
    <style>{`.stats.kc{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch}.stats.kc::-webkit-scrollbar{display:none}.stats.kc>*{flex:0 0 100%;scroll-snap-align:start;scroll-snap-stop:always;min-width:0;box-sizing:border-box}.is-tablet .stats.kc{margin-inline:-24px;padding-inline:44px;scroll-padding-inline:44px}.is-tablet .stats.kc>*{flex:0 0 calc((100% - 12px) / 2)}.is-mobile .stats.kc{gap:10px;margin-inline:-16px;padding-inline:10%}.is-mobile .stats.kc>*{flex:0 0 100%;scroll-snap-align:center}.kc-dots{display:flex;justify-content:center;gap:6px;margin-top:-4px}.kc-dot{width:8px;height:8px;padding:0;border:0;border-radius:999px;background:var(--border-strong,#c8c4bc);cursor:pointer;transition:width .2s,background .2s}.kc-dot.on{width:20px;background:var(--accent,#bd9a5f)}.kc-dot:focus-visible{outline:2px solid var(--accent,#bd9a5f);outline-offset:2px}`}</style>
  </>;
}
function PayApp({ init = {}, bankState }) {
  const [lang, setLang] = React.useState(init.lang || "en");
  const [toasts, setToasts] = React.useState([]);
  const [w, setW] = React.useState(1440);
  const rootRef = React.useRef(), scRef = React.useRef();
  React.useLayoutEffect(() => { const el = rootRef.current; setW(el.clientWidth); const ro = new ResizeObserver(() => setW(el.clientWidth)); ro.observe(el); return () => ro.disconnect(); }, []);
  const mode = w < 640 ? "mobile" : w < 1100 ? "tablet" : "desktop";
  const rtl = lang === "ar";
  const tx = React.useCallback((en, ar) => (rtl ? ar : en), [rtl]);
  const toast = (title, tone = "success", msg) => { const id = Math.random(); setToasts((l) => [...l, { id, title, tone, msg }]); setTimeout(() => setToasts((l) => l.filter((x) => x.id !== id)), 3200); };
  const env = { lang, rtl, mode, tx, scRef, toast, setLang, bankState: bankState || init.bankState || "verified" };
  return <Env.Provider value={env}>
    <div ref={rootRef} className={"tn pay is-" + mode} dir={rtl ? "rtl" : "ltr"} lang={lang} data-device={mode} data-theme={init.theme || undefined}>
      <div ref={scRef} className="tn-sc">
        <WarbaNav active="payments" lang={lang} base="warba/" device={mode} theme={init.theme} />
        <PaymentsList key={lang} init={init} />
      </div>
      <div className="toasts">{toasts.map((x) => <DS.Toast key={x.id} tone={x.tone} title={x.title} message={x.msg} dir={rtl ? "rtl" : "ltr"} />)}</div>
    </div>
  </Env.Provider>;
}
window.PayApp = PayApp;
