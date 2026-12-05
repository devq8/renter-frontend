const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const fromIso = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const WD_SHORT = ["ح", "ن", "ث", "ر", "خ", "ج", "س"];
function DateField({ value, onChange, label, error, prefix }) {
  const [open, setOpen] = React.useState(false);
  const sel = value ? fromIso(value) : null;
  const [view, setView] = React.useState(() => sel ? new Date(sel.getFullYear(), sel.getMonth(), 1) : new Date(2026, 10, 1));
  const ref = React.useRef();
  React.useEffect(() => {
    if (!open) return;
    const h = (ev) => { if (ref.current && !ref.current.contains(ev.target)) setOpen(false); };
    const k = (ev) => ev.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", h); document.addEventListener("keydown", k);
    return () => { document.removeEventListener("mousedown", h); document.removeEventListener("keydown", k); };
  }, [open]);
  const [pos, setPos] = React.useState(null);
  const place = () => { const r = ref.current.getBoundingClientRect(); const below = window.innerHeight - r.bottom > 340; setPos({ top: below ? r.bottom + 6 : Math.max(8, r.top - 6 - 330), right: window.innerWidth - r.right }); };
  const toggle = () => { if (!open) { place(); if (sel) setView(new Date(sel.getFullYear(), sel.getMonth(), 1)); } setOpen((o) => !o); };
  const pick = (d) => { onChange(iso(d)); setOpen(false); };
  const y = view.getFullYear(), mo = view.getMonth();
  const first = new Date(y, mo, 1).getDay(), days = new Date(y, mo + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => new Date(y, mo, i + 1))];
  const same = (a, b) => a && b && a.toDateString() === b.toDateString();
  return <div ref={ref} style={{ position: "relative", width: "100%" }}>
    <DS.Input label={label} error={error} prefix={prefix} readOnly value={sel ? fDate(sel) : ""} placeholder="اختر التاريخ" onClick={toggle} onKeyDown={(ev) => (ev.key === "Enter" || ev.key === " " || ev.key === "ArrowDown") && (ev.preventDefault(), place(), setOpen(true))} aria-haspopup="dialog" aria-expanded={open} suffix={<span style={{ display: "flex", color: open ? "var(--accent)" : "var(--text-muted)" }}><Icon name="Calendar" size={18} /></span>} className="date-in" />
    {open && pos && <div className="cal" role="dialog" aria-label="اختيار التاريخ" style={{ top: pos.top, right: pos.right }}>
      <div className="cal-h">
        <DS.IconButton name="ChevronBack" size="sm" label="الشهر السابق" style={{ transform: "scaleX(-1)" }} onClick={() => setView(new Date(y, mo - 1, 1))} />
        <b>{MONTHS[mo]} {y}</b>
        <DS.IconButton name="ChevronForward" size="sm" label="الشهر التالي" style={{ transform: "scaleX(-1)" }} onClick={() => setView(new Date(y, mo + 1, 1))} />
      </div>
      <div className="cal-g">{WD_SHORT.map((w) => <span key={w} className="cal-w">{w}</span>)}
        {cells.map((d, i) => d ? <button key={i} type="button" className={"cal-d" + (same(d, sel) ? " on" : "")} onClick={() => pick(d)}>{d.getDate()}</button> : <span key={i} />)}
      </div>
    </div>}
  </div>;
}
const sheetProps = (phone) => phone ? { "data-sheet": "1" } : {};

function EditModal({ sc, onClose, onSave, invalid, phone }) {
  const inv = sc.invoice;
  const [f, setF] = React.useState(() => ({ title: inv.title, type: inv.type, date: iso(inv.date), from: iso(inv.from), to: iso(inv.to), due: invalid ? "2026-10-28" : iso(inv.due), amount: kd(inv.amount), discount: invalid ? "20.000" : (inv.discount ? kd(inv.discount) : ""), desc: inv.desc, notify: true }));
  const [saving, setSaving] = React.useState(false);
  const AR = "٠١٢٣٤٥٦٧٨٩";
  const setNum = (k) => (e) => {
    let v = e.target.value.replace(/[٠-٩]/g, (c) => AR.indexOf(c)).replace(/٫/g, ".").replace(/[^0-9.]/g, "");
    const i = v.indexOf("."); if (i >= 0) v = v.slice(0, i + 1) + v.slice(i + 1).replace(/\./g, "").slice(0, 3);
    setF((s) => ({ ...s, [k]: v }));
  };
  const blockKey = (e) => { if (e.ctrlKey || e.metaKey || e.key.length > 1) return; if (!/[0-9.٠-٩٫,]/.test(e.key)) e.preventDefault(); };
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e && e.target ? (e.target.type === "checkbox" ? e.target.checked : e.target.value) : e }));
  const amt = parseFloat(String(f.amount).replace(/,/g, "")) || 0, disc = parseFloat(String(f.discount).replace(/,/g, "")) || 0;
  const err = {};
  if (!f.title.trim()) err.title = "العنوان مطلوب";
  if (f.due && f.date && f.due < f.date) err.due = "تاريخ الاستحقاق يجب أن يكون بعد تاريخ الفاتورة";
  if (f.to && f.from && f.to < f.from) err.to = "نهاية الفترة قبل بدايتها";
  if (!(amt > 0)) err.amount = "أدخل مبلغاً صحيحاً";
  if (disc > amt) err.discount = "الخصم أكبر من المبلغ";
  const fd = (s) => s ? fDate(fromIso(s), false) : "—";
  const changes = [];
  if (f.title !== inv.title) changes.push(["العنوان", inv.title, f.title]);
  if (f.type !== inv.type) changes.push(["النوع", inv.type, f.type]);
  if (f.date !== iso(inv.date)) changes.push(["تاريخ الفاتورة", fd(iso(inv.date)), fd(f.date)]);
  if (f.from !== iso(inv.from) || f.to !== iso(inv.to)) changes.push(["فترة الفاتورة", `${fd(iso(inv.from))} – ${fd(iso(inv.to))}`, `${fd(f.from)} – ${fd(f.to)}`]);
  if (f.due !== iso(inv.due)) changes.push(["تاريخ الاستحقاق", fd(iso(inv.due)), fd(f.due)]);
  if (amt !== inv.amount) changes.push(["المبلغ", kd(inv.amount), kd(amt)]);
  if (disc !== (inv.discount || 0)) changes.push(["الخصم", kd(inv.discount || 0), kd(disc)]);
  if (f.desc !== inv.desc) changes.push(["الوصف", "النص السابق", "نص جديد"]);
  const hasErr = Object.keys(err).length > 0;
  const save = () => { setSaving(true); setTimeout(() => onSave({ changes, next: { title: f.title, type: f.type, date: fromIso(f.date), from: fromIso(f.from), to: fromIso(f.to), due: fromIso(f.due), amount: amt, discount: disc, desc: f.desc }, notify: f.notify }), 900); };
  return <DS.Modal open dir="rtl" title="تعديل الفاتورة" width={680} onClose={onClose} {...sheetProps(phone)}
    footer={<><DS.Button variant="ghost" onClick={onClose}>إلغاء</DS.Button><DS.Button variant="primary" loading={saving} disabled={hasErr || !changes.length || saving} onClick={save}>{saving ? "جارٍ الحفظ…" : "حفظ"}</DS.Button></>}>
    <div className="form">
      <DS.Input label="العنوان" required value={f.title} onChange={set("title")} error={err.title} style={{ gridColumn: "1 / -1" }} />
      <DS.Select label="النوع" value={f.type} onChange={set("type")} options={["إيجار", "كهرباء", "ماء", "خدمات", "تأمين", "أخرى"]} />
      <DateField label="تاريخ الفاتورة" value={f.date} onChange={set("date")} />
      <div className="range" style={{ gridColumn: "1 / -1" }}>
        <span className="flabel">فترة الفاتورة</span>
        <div className="range-in"><DateField value={f.from} onChange={set("from")} prefix="من" /><span className="range-sep">–</span><DateField value={f.to} onChange={set("to")} prefix="إلى" error={err.to} /></div>
      </div>
      <DateField label="تاريخ الاستحقاق" value={f.due} onChange={set("due")} error={err.due} />
      <span />
      <DS.Input label="المبلغ" required inputMode="decimal" value={f.amount} onChange={setNum("amount")} onKeyDown={blockKey} onBlur={() => amt > 0 && setF((s) => ({ ...s, amount: kd(amt) }))} suffix="د.ك" error={err.amount} className="num" />
      <DS.Input label="الخصم" hint="اختياري" inputMode="decimal" value={f.discount} onChange={setNum("discount")} onKeyDown={blockKey} onBlur={() => disc > 0 && setF((s) => ({ ...s, discount: kd(disc) }))} suffix="د.ك" placeholder="0.000" error={err.discount} />
      <div className="net" style={{ gridColumn: "1 / -1" }}><span>المبلغ المستحق بعد الخصم</span><Money v={Math.max(0, amt - disc)} size={20} weight={800} style={{ color: "var(--text-strong)" }} /></div>
      <DS.Textarea label="الوصف" rows={3} value={f.desc} onChange={set("desc")} style={{ gridColumn: "1 / -1" }} />
      <p className="notify-note" style={{ gridColumn: "1 / -1" }}><Icon name="Notifications" size={16} />سيُرسل إشعار بالتعديل إلى المستأجر عبر {PAY[sc.contract.notify].label} عند الحفظ.</p>
      {changes.length > 0 && <div className="chg" style={{ gridColumn: "1 / -1" }}>
        <div className="grp-l" style={{ margin: "0 0 8px" }}>تغييرات سيتم حفظها ({changes.length})</div>
        <ul className="diff">{changes.map(([l, a, b], i) => <li key={i}><span className="muted">{l}:</span> <s>{a}</s> <span className="arr">←</span> <b>{b}</b></li>)}</ul>
      </div>}
    </div>
  </DS.Modal>;
}

const CANCEL_REASONS = ["فاتورة مكررة", "صدرت بالخطأ", "إعفاء متفق عليه", "انتهاء العقد", "سبب آخر"];
function CancelModal({ sc, onClose, onConfirm, phone }) {
  const [r, setR] = React.useState(null), [txt, setTxt] = React.useState(""), [tried, setTried] = React.useState(false), [busy, setBusy] = React.useState(false);
  const missing = !r || (r === "سبب آخر" && !txt.trim());
  const go = () => { setBusy(true); setTimeout(() => onConfirm(null), 800); };
  const inv = sc.invoice;
  return <DS.Modal open dir="rtl" title={`إلغاء الفاتورة رقم ${inv.no}؟`} width={480} onClose={onClose} {...sheetProps(phone)}
    footer={<><DS.Button variant="ghost" onClick={onClose}>تراجع</DS.Button><DS.Button variant="danger" icon="Ban" loading={busy} onClick={go}>إلغاء الفاتورة</DS.Button></>}>
    <div className="alert-b">
      <span className="alert-ic err"><Icon name="Warning" size={24} /></span>
      <div>
        <p className="alert-lead">سيتم إلغاء الفاتورة ولن تظهر للمستأجر</p>
        <ul className="bul"><li>سيُعكس القيد المحاسبي للفاتورة.</li><li>لن تُحتسب الفاتورة ضمن رصيد المستأجر.</li><li>يمكن إعادة تفعيلها لاحقاً.</li></ul>
      </div>
    </div>
  </DS.Modal>;
}

function ReactivateModal({ sc, onClose, onConfirm, phone }) {
  const c = [...sc.events].reverse().find((e) => e.type === "cancelled");
  const [busy, setBusy] = React.useState(false);
  return <DS.Modal open dir="rtl" title={`إعادة تفعيل الفاتورة رقم ${sc.invoice.no}؟`} width={460} onClose={onClose} {...sheetProps(phone)}
    footer={<><DS.Button variant="ghost" onClick={onClose}>تراجع</DS.Button><DS.Button variant="primary" icon="Refresh" loading={busy} onClick={() => { setBusy(true); setTimeout(onConfirm, 800); }}>إعادة التفعيل</DS.Button></>}>
    <div className="alert-b">
      <span className="alert-ic acc"><Icon name="Refresh" size={22} /></span>
      <div>{c && <p className="alert-lead">ألغاها {c.actor} في {fDT(c.t)}.</p>}<p className="muted" style={{ margin: 0 }}>سيُعاد القيد المحاسبي وتعود الفاتورة إلى رصيد المستأجر.</p></div>
    </div>
  </DS.Modal>;
}

function ReminderModal({ sc, onClose, onSent, phone }) {
  const [ch, setCh] = React.useState(sc.contract.notify);
  const [busy, setBusy] = React.useState(false);
  const unpaid = [{ no: sc.invoice.no, title: sc.invoice.title, amount: sc.invoice.amount - (sc.invoice.discount || 0), cur: true }, ...sc.recent.filter((r) => r.status === "overdue")];
  const total = unpaid.reduce((s, x) => s + x.amount, 0);
  const to = ch === "email" ? sc.tenant.email : sc.tenant.mobile;
  return <DS.Modal open dir="rtl" title="إرسال تذكير" width={540} onClose={onClose} {...sheetProps(phone)}
    footer={<><DS.Button variant="ghost" onClick={onClose}>إلغاء</DS.Button><DS.Button variant="primary" icon="Notifications" loading={busy} onClick={() => { setBusy(true); setTimeout(() => onSent(ch), 900); }}>إرسال التذكير</DS.Button></>}>
    <div className="rem">
      <div className="rem-ch"><span className="flabel">القناة</span>
        <DS.Tabs variant="segmented" dir="rtl" active={ch} onSelect={setCh} items={[{ key: "whatsapp", label: "واتساب" }, { key: "sms", label: "رسالة نصية" }, { key: "email", label: "البريد" }]} />
        <span className="rem-to"><ChannelMark id={ch} size={16} />إلى <Ltr>{to}</Ltr>{ch === sc.contract.notify && <small>(طريقة الإشعار في العقد)</small>}</span>
      </div>
      <div className="chat">
        <div className="bubble">
          <p>عزيزي {sc.tenant.name}،</p>
          <p>نذكّركم بوجود رصيد مستحق بقيمة <b className="num">{kd(total)} د.ك</b> على {sc.contract.unit.split("،")[0]} — {sc.contract.property}، ويشمل {countAr(unpaid.length, "فاتورة واحدة", "فاتورتين", "فواتير", "فاتورة")}.</p>
          <p>للدفع: <Ltr style={{ color: "var(--text-link)" }}>pay.wuc.com.kw/i/{sc.tenant.code}</Ltr></p>
          <p className="muted">وربة المتحدة العقارية</p>
          <span className="bubble-t">{fTime(sc.now)}</span>
        </div>
      </div>
      <div className="rem-note">
        <div className="rem-note-h"><Icon name="InformationCircle" size={16} />يشمل التذكير كامل الرصيد المستحق على المستأجر</div>
        <ul>{unpaid.map((u) => <li key={u.no}><span>{u.title} <small className="muted">· <Ltr>{u.no}</Ltr>{u.cur && " · هذه الفاتورة"}</small></span><Money v={u.amount} /></li>)}</ul>
      </div>
    </div>
  </DS.Modal>;
}

function NumDate({ d }) {
  const p = [d.getDate(), String(d.getMonth() + 1).padStart(2, "0"), d.getFullYear()];
  return <span dir="rtl" className="num" style={{ unicodeBidi: "isolate", whiteSpace: "nowrap" }}>{p.map((x, i) => <React.Fragment key={i}>{i > 0 && "/"}<bdi>{x}</bdi></React.Fragment>)}</span>;
}
function printReceipt(title) {
  const src = document.querySelector(".rcpt"); if (!src) return;
  let root = document.getElementById("print-root"); if (root) root.remove();
  root = document.createElement("div"); root.id = "print-root"; root.dir = "rtl"; root.setAttribute("data-theme", "light");
  root.innerHTML = '<table class="pr-wrap"><thead><tr><td><div class="pr-sp"></div></td></tr></thead><tbody><tr><td class="pr-body"></td></tr></tbody><tfoot><tr><td><div class="pr-sp"></div></td></tr></tfoot></table>';
  const body = root.querySelector(".pr-body");
  body.appendChild(src.cloneNode(true)); root.querySelectorAll("img").forEach((i) => { if (i.src.includes("logo-ar-reverse-h")) i.src = i.src.replace("logo-ar-reverse-h", "logo-ar-color-h"); }); document.body.appendChild(root);
  document.body.classList.add("printing");
  const done = () => { document.body.classList.remove("printing"); root.remove(); window.removeEventListener("afterprint", done); };
  window.addEventListener("afterprint", done);
  const imgs = [...root.querySelectorAll("img")].filter((i) => !i.complete);
  Promise.all(imgs.map((i) => new Promise((r) => { i.onload = i.onerror = r; }))).then(() => setTimeout(() => window.print(), 50));
}
function loadScript(src) { return new Promise((res, rej) => { if (document.querySelector(`script[src="${src}"]`)) return res(); const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
async function downloadReceiptPdf(no, toast) {
  const src = document.querySelector(".rcpt"); if (!src) return;
  toast("جارٍ تجهيز ملف الإيصال…", "info");
  try {
    await loadScript("https://unpkg.com/html-to-image@1.11.11/dist/html-to-image.js");
    await loadScript("https://unpkg.com/jspdf@2.5.1/dist/jspdf.umd.min.js");
    let root = document.getElementById("print-root"); if (root) root.remove();
    root = document.createElement("div"); root.id = "print-root"; root.className = "pdf-mode"; root.dir = "rtl"; root.setAttribute("data-theme", "light");
    root.appendChild(src.cloneNode(true)); root.querySelectorAll("img").forEach((i) => { if (i.src.includes("logo-ar-reverse-h")) i.src = i.src.replace("logo-ar-reverse-h", "logo-ar-color-h"); }); document.body.appendChild(root);
    await document.fonts.ready;
    await Promise.all([...root.querySelectorAll("img")].filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; })));
    await Promise.all([...root.querySelectorAll("img")].map(async (i) => { try { await i.decode(); const c = document.createElement("canvas"); const s = 3; c.width = (i.naturalWidth || i.width) * s / (i.naturalWidth > 600 ? s : 1); c.height = (i.naturalHeight || i.height) * s / (i.naturalWidth > 600 ? s : 1); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); i.src = c.toDataURL("image/png"); await i.decode(); } catch (e) {} }));
    const W = root.offsetWidth, H = root.offsetHeight, PAD = 60, PR = 2;
    const rt = root.getBoundingClientRect().top;
    const breaks = [...root.querySelectorAll(".rcpt-h,.rcpt-amt,.rcpt-sec,.rcpt-st2,.rcpt-cg,.rcpt-gh,.rcpt-t tr,.rcpt-tot")].map((el) => Math.round(el.getBoundingClientRect().top - rt)).concat([H - PAD]).sort((x, y) => x - y);
    const canvas = await window.htmlToImage.toCanvas(root, { pixelRatio: PR, backgroundColor: "#ffffff", style: { left: "0", position: "static" } });
    root.remove();
    const pdf = new window.jspdf.jsPDF({ orientation: "p", unit: "mm", format: "a4" });
    const mm = W / 210, pageH = Math.floor((297 * mm) - 2 * PAD);
    let y0 = PAD, first = true;
    while (y0 < H - PAD - 2) {
      let y1 = breaks.filter((v) => v > y0 && v <= y0 + pageH).pop();
      if (!y1 || y1 <= y0) y1 = Math.min(y0 + pageH, H - PAD);
      const pc = document.createElement("canvas"); pc.width = canvas.width; pc.height = Math.round((y1 - y0) * PR);
      const ctx = pc.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, pc.width, pc.height);
      ctx.drawImage(canvas, 0, Math.round(y0 * PR), canvas.width, pc.height, 0, 0, pc.width, pc.height);
      if (!first) pdf.addPage(); first = false;
      pdf.addImage(pc.toDataURL("image/png"), "PNG", 0, PAD / mm, 210, (y1 - y0) / mm);
      y0 = y1;
    }
    pdf.save(`إيصال-الدفع-${no}.pdf`);
    toast("تم تحميل الإيصال"); window.__pdfResult = "ok";
  } catch (e) { window.__pdfResult = "err:" + (e && e.message); const r = document.getElementById("print-root"); r && r.remove(); toast("تعذّر تجهيز الملف، حاول مرة أخرى", "danger"); }
}
function ReceiptBody({ sc }) {
  const p = sc.payment, inv = sc.invoice;
  const lines = [{ ...inv, alloc: p.share, contract: sc.contract.no }, ...p.others];
  const groups = [];
  lines.forEach((l) => { let g = groups.find((x) => x.no === l.contract); if (!g) { g = { no: l.contract, c: CONTRACTS[l.contract] || sc.contract, items: [] }; groups.push(g); } g.items.push(l); });
  const multi = groups.length > 1;
  return (
    <div className="rcpt">
      <div className="rcpt-h">
        <DS.Logo variant={document.documentElement.getAttribute("data-theme") === "dark" ? "reverse-h" : "horizontal"} lang="ar" basePath="assets/logos" height={40} />
        <span className="rcpt-st"><Icon name="CheckmarkCircle" size={22} />مدفوع</span>
      </div>
      <div className="rcpt-amt"><span className="ov">المبلغ المدفوع</span><Money v={p.total} size={36} weight={900} unitSize={16} style={{ color: "var(--text-strong)", letterSpacing: "-0.02em" }} /><div className="rcpt-line"><span>إيصال الدفع رقم <Ltr>{p.no}</Ltr></span><i /><span><NumDate d={p.at} /> - {fTime(p.at)}</span><i /><span className="rcpt-pm"><PayMark id={p.method} h={22} />{PAY[p.method].label}</span></div><div className="rcpt-ten"><Icon name="Person" size={15} /><span>{sc.tenant.name}</span></div></div>
      <div className="rcpt-sec" style={{ containerType: "inline-size" }}>
        <div className="rcpt-st2">بيانات الدفع</div>
        <div className="rcpt-meta">
          {p.gateway && <div><small>بوابة الدفع</small><b>{PAY[p.gateway].label}</b></div>}
          {p.recordedBy && <div><small>سجّلها</small><b>{p.recordedBy}</b></div>}
          {p.txn && <div><small>رقم العملية</small><b><Ltr>{p.txn}</Ltr></b></div>}
          {p.ref && <div><small>الرقم المرجعي</small><b><Ltr>{p.ref}</Ltr></b></div>}
          {p.bankRef && <div><small>مرجع البنك</small><b><Ltr>{p.bankRef}</Ltr></b></div>}
          {p.auth && <div><small>رقم التفويض</small><b><Ltr>{p.auth}</Ltr></b></div>}
          {p.token && <div><small>رمز الدفع</small><b><Ltr>{((s) => s.length > 14 ? s.slice(0, 8) + "…" + s.slice(-4) : s)(p.token)}</Ltr></b></div>}
        </div>
      </div>
      <div className="rcpt-st2 rcpt-st-gap">الفواتير المسددة · {countAr(lines.length, "فاتورة واحدة", "فاتورتان", "فواتير", "فاتورة")}{multi && ` · ${countAr(groups.length, "عقد واحد", "عقدان", "عقود", "عقداً")}`}</div>
      {groups.map((g) => { const sub = g.items.reduce((s, x) => s + x.alloc, 0); return <section key={g.no} className="rcpt-cg">
        <div className="rcpt-gh"><span className="rcpt-gi"><Icon name="Business" size={15} /></span><span className="rcpt-gt"><b>{g.c.property} · {g.c.unit}</b><small>عقد <Ltr>{g.no}</Ltr>{g.c.address ? " · " + g.c.address : ""}{g.c.paci && <> · الرقم الآلي للعنوان <Ltr>{g.c.paci}</Ltr></>}</small></span></div>
        <div className="rcpt-tw">
          <table className="rcpt-t">
            <thead><tr><th>رقم الفاتورة</th><th>الفاتورة</th><th>تاريخ الفاتورة</th><th>الفترة</th><th>تاريخ الاستحقاق</th><th className="amt-c">المبلغ (د.ك)</th></tr></thead>
            <tbody>{g.items.map((l) => <tr key={l.no}>
              <td data-l="رقم الفاتورة"><Ltr>{l.no}</Ltr></td>
              <td data-l="الفاتورة"><span className="rcpt-it"><span className="iv"><b>{l.title}</b><DS.Tag>{l.type}</DS.Tag></span>{l.desc && <small>{l.desc}</small>}</span></td>
              <td data-l="تاريخ الفاتورة"><NumDate d={l.date} /></td>
              <td data-l="الفترة"><NumDate d={l.from} /> – <NumDate d={l.to} /></td>
              <td data-l="تاريخ الاستحقاق"><NumDate d={l.due} /></td>
              <td data-l="المبلغ (د.ك)" className="amt-c"><Money v={l.alloc} weight={700} noUnit /></td>
            </tr>)}</tbody>
            {multi && <tfoot><tr className="rcpt-sub"><td colSpan={5}><b>المجموع الفرعي</b></td><td className="amt-c"><Money v={sub} weight={900} noUnit style={{ color: "var(--text-strong)" }} /></td></tr></tfoot>}
          </table>
        </div>
      </section>; })}
      <div className="rcpt-tot"><b>الإجمالي</b><Money v={p.total} size={18} weight={900} style={{ color: "var(--text-strong)" }} /></div>
    </div>
  );
}
function ReceiptModal({ sc, onClose, toast, phone }) {
  const p = sc.payment;
  return <DS.Modal open dir="rtl" title={`إيصال الدفع رقم ${p.no}`} width={920} onClose={onClose} {...sheetProps(phone)}
    footer={<><DS.IconButton name="CloudDownload" variant="outline" label="تحميل الإيصال" onClick={() => downloadReceiptPdf(p.no, toast)} style={{ width: 44, height: 44, flex: "none" }} /><DS.Button variant="primary" icon="Print" onClick={() => printReceipt()}>طباعة</DS.Button></>}>
    <ReceiptBody sc={sc} />
  </DS.Modal>;
}
function ReceiptPrint({ sc, onDone }) {
  React.useEffect(() => { const t = setTimeout(() => { printReceipt(); setTimeout(onDone, 300); }, 80); return () => clearTimeout(t); }, []);
  return <div aria-hidden="true" style={{ position: "fixed", left: -10000, top: 0, width: 880 }}><ReceiptBody sc={sc} /></div>;
}
function ReceiptDownload({ sc, toast, onDone }) {
  React.useEffect(() => { const t = setTimeout(() => downloadReceiptPdf(sc.payment.no, toast).finally(onDone), 60); return () => clearTimeout(t); }, []);
  return <div aria-hidden="true" style={{ position: "fixed", left: -10000, top: 0, width: 880 }}><ReceiptBody sc={sc} /></div>;
}

Object.assign(window, { ReceiptPrint, ReceiptDownload, ReceiptBody, ReceiptModal, EditModal, CancelModal, ReactivateModal, ReminderModal });
