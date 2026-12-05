function Empty({ icon, title, message, action, compact = true }) {
  const ext = !!window.__EXT_ICON_NAMES && window.__EXT_ICON_NAMES.includes(icon);
  return <div style={{ position: "relative" }}>
    <DS.EmptyState icon={ext ? "__none" : icon} title={title} message={message} action={action} compact={compact} />
    {ext && <Icon name={icon} size={30} style={{ position: "absolute", top: (compact ? 28 : 56) + 17, left: "calc(50% - 15px)", color: "var(--accent)" }} />}
  </div>;
}

function InvoiceDetailsCard({ sc, delay }) {
  const inv = sc.invoice;
  const sameMonth = inv.from.getMonth() === inv.to.getMonth();
  const due = inv.amount - (inv.discount || 0);
  const label = sc.status === "paid" ? "الصافي المدفوع" : sc.status === "cancelled" ? "الصافي الملغى" : "الصافي المستحق";
  return <SectionCard icon="Receipt" title="تفاصيل الفاتورة" delay={delay}>
    <div className="amt3">
      <div className="amt3-c"><span className="ov">مبلغ الفاتورة</span><Money v={inv.amount} size={22} weight={800} strike={sc.status === "cancelled"} style={{ color: "var(--text-strong)" }} /></div>
      <div className="amt3-c"><span className="ov">الخصم</span><Money v={inv.discount || 0} size={22} weight={800} strike={sc.status === "cancelled"} style={{ color: inv.discount ? "var(--text-strong)" : "var(--text-muted)" }} /></div>
      <div className="amt3-c net3"><span className="ov">{label}</span><span className="amt-v"><Money v={due} size={30} weight={900} unitSize={15} strike={sc.status === "cancelled"} style={{ color: sc.status === "cancelled" ? "var(--text-muted)" : "var(--text-strong)", letterSpacing: "-0.02em", lineHeight: 1 }} />{sc.status === "paid" && <span className="amt-ok" title="مدفوعة بالكامل"><Icon name="Check" size={14} /></span>}</span></div>
    </div>
    <Rows>
      <Row label="نوع الفاتورة"><DS.Tag>{inv.type}</DS.Tag></Row>
      <Row label="تاريخ الفاتورة">{fDate(inv.date)}</Row>
      <Row label="فترة الفاتورة">{fPeriod(inv.from, inv.to)}</Row>
      <Row label="تاريخ الاستحقاق">{fDate(inv.due)}</Row>
      {inv.desc && <Row label="الوصف"><span className="row-text">{inv.desc}</span></Row>}
    </Rows>
  </SectionCard>;
}

function PaymentCard({ sc, toast, delay }) {
  const p = sc.payment;
  const gw = !!p.gateway;
  const short = (s) => s.length > 14 ? s.slice(0, 8) + "…" + s.slice(-4) : s;
  return <SectionCard id="pay" icon="Card" title="تفاصيل الدفع" delay={delay}>
    <div className="pay-top">
      <div className="pay-mark"><PayMark id={p.method} h={52} /></div>
      <Money v={p.total} size={36} weight={900} unitSize={16} style={{ color: "var(--text-strong)", letterSpacing: "-0.02em" }} />
      <span className="pay-ok"><Icon name="CheckmarkCircle" size={17} />تمت العملية بنجاح</span>
    </div>
    <div className="grp-l">العملية</div>
    <Rows>
      <Row label="رقم الدفعة"><Ltr>{p.no}</Ltr></Row>
      <Row label="تاريخ ووقت الدفع">{fDT(p.at)}</Row>
      <Row label="طريقة الدفع"><span className="iv">{PAY[p.method].label}<PayMark id={p.method} h={22} /></span></Row>
      {gw && <Row label="بوابة الدفع"><span className="iv">{PAY[p.gateway].label}<PayMark id={p.gateway} h={22} /></span></Row>}
      {p.recordedBy && <Row label="سجّلها">{p.recordedBy}</Row>}
    </Rows>
    {gw && <><div className="grp-l">المراجع</div>
      <Rows>
        <Row label="رقم العملية" mono><Ltr>{p.txn}</Ltr><CopyBtn text={p.txn} /></Row>
        <Row label="الرقم المرجعي" mono><Ltr>{p.ref}</Ltr><CopyBtn text={p.ref} /></Row>
        <Row label="مرجع البنك" mono><Ltr>{p.bankRef}</Ltr><CopyBtn text={p.bankRef} /></Row>
        <Row label="رقم التفويض" mono><Ltr>{p.auth}</Ltr><CopyBtn text={p.auth} /></Row>
        <Row label="رمز الدفع" mono><Ltr>{short(p.token)}</Ltr><CopyBtn text={p.token} /></Row>
        <Row label="رابط الدفع"><TextLink icon="ExternalLink" href={p.link}>فتح الرابط</TextLink></Row>
        
      </Rows></>}
    
    {p.others.length > 0 && <div className="others">
      <div className="others-h"><b>فواتير أخرى في هذه الدفعة</b><span>حصة هذه الفاتورة: <Money v={p.share} /></span></div>
      <div className="olist">{p.others.map((o) => <a key={o.no} href="#" className="orow" onClick={(e) => { e.preventDefault(); toast(`فتح الفاتورة ${o.no}`, "info"); }}>
        <span className="orow-m"><b>{o.title}</b><small>رقم <Ltr>{o.no}</Ltr> · {o.from ? fPeriod(o.from, o.to) : o.period}</small></span>
        <Money v={o.alloc} />
        <Icon name="ChevronBack" size={16} style={{ color: "var(--text-muted)" }} />
      </a>)}</div>
    </div>}
  </SectionCard>;
}

function ContractCard({ sc, delay }) {
  const c = sc.contract; const left = dayDiff(c.end, sc.now);
  const tone = { "ساري": "success", "موقوف": "warning", "منتهي": "neutral", "مُنهى": "danger" }[c.status];
  return <SectionCard icon="DocumentText" title="ملخص العقد" delay={delay} action={<TextLink iconEnd="ChevronBack">التفاصيل</TextLink>}>
    <Rows>
      <Row label="العقار">{c.property}</Row>
      <Row label="الوحدة">{c.unit}</Row>
      <Row label="حالة العقد"><DS.Badge tone={tone}>{c.status}</DS.Badge></Row>
      <Row label="مدة العقد"><span className="vstack"><span>{fDate(c.start, false)} – {fDate(c.end)}</span><small className={left <= 60 ? "warn" : ""}>ينتهي خلال {daysAr(left)}</small></span></Row>
      <Row label="الإيجار الشهري"><Money v={c.rent} /></Row>
      <Row label="مبلغ التأمين"><Money v={c.deposit} /></Row>
      <Row label="طريقة الإشعار"><span className="iv"><ChannelMark id={c.notify} />{PAY[c.notify].label}</span></Row>
      <Row label="جوال الإشعارات"><Ltr>{c.notifyMobile}</Ltr></Row>
      <Row label="بريد الإشعارات"><Ltr>{c.notifyEmail}</Ltr></Row>
      <Row label="الرصيد المتأخر">{c.overdue ? <span className="vstack"><Money v={c.overdue} style={{ color: "var(--error)" }} /><small>{countAr(c.overdueCount, "فاتورة واحدة", "فاتورتان", "فواتير", "فاتورة")}</small></span> : <span className="muted">لا يوجد</span>}</Row>
    </Rows>
  </SectionCard>;
}

function Ring({ v, of, size = 52 }) {
  const r = (size - 6) / 2, c = 2 * Math.PI * r;
  return <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ flex: "none", transform: "rotate(-90deg)" }}>
    <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-sunken)" strokeWidth="6" />
    <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--success)" strokeWidth="6" strokeDasharray={`${(v / of) * c} ${c}`} />
  </svg>;
}

function TenantCard({ sc, toast, multi, delay }) {
  const t = sc.tenant; const [show, setShow] = React.useState(false);
  return <SectionCard icon="Person" title="المستأجر" delay={delay} action={<TextLink iconEnd="ChevronBack">التفاصيل</TextLink>}>
    <div className="ten">
      
      <span className="ten-t"><b>{t.name}</b></span>
    </div>
    <Rows>
      <Row label="الجنسية">{t.nationality}</Row>
      <Row label="الجوال"><span className="iv"><Ltr>{t.mobile}</Ltr>
        <a className="mini" href="tel:+96598765432" title="اتصال"><Icon name="Call" size={15} /></a>
        <a className="mini" href="#" title="واتساب" onClick={(e) => e.preventDefault()}><ChannelMark id="whatsapp" size={16} /></a></span></Row>
      <Row label="البريد الإلكتروني"><Ltr>{t.email}</Ltr></Row>
      <Row label="الرقم المدني"><span className="iv"><Ltr>{show ? t.civil : "•••• " + t.civilLast}</Ltr>
        <button type="button" className="copyb" title={show ? "إخفاء" : "إظهار"} onClick={() => setShow((s) => !s)}><Icon name={show ? "Lock" : "Eye"} size={15} /></button></span></Row>
    </Rows>
    <div className="comp">
      <span className="comp-ic"><Icon name="Calendar" size={22} /></span>
      <span><small>متوسط تاريخ الدفع</small><b>اليوم {t.avgPayDay} من كل شهر</b>{(() => { const n = t.avgPayDay - sc.invoice.due.getDate(), a = Math.abs(n), by = a === 1 ? "بيوم واحد" : a === 2 ? "بيومين" : `بـ${daysAr(a)}`; return <small>{n === 0 ? "في يوم الاستحقاق" : `${n > 0 ? "بعد" : "قبل"} الاستحقاق ${by}`}</small>; })()}</span>
    </div>
    {multi && <div className="multi">
      <div className="grp-l" style={{ marginTop: 0 }}>كل العقود (2)</div>
      <Rows>
        <Row label="الرصيد الكلي"><Money v={sc.contract.overdue + sc.contract.pending + 180} /></Row>
        <Row label="الفواتير المتأخرة">{countAr(sc.contract.overdueCount + 1, "فاتورة واحدة", "فاتورتان", "فواتير", "فاتورة")}</Row>
      </Rows>
    </div>}
    <DS.Button variant="outline" block onClick={() => toast("فُتحت محادثة واتساب مع المستأجر", "info")} style={{ marginTop: 20 }}><ChannelMark id="whatsapp" size={18} />مراسلة عبر واتساب</DS.Button>
  </SectionCard>;
}

function RecentCard({ sc, toast, delay }) {
  const ref = React.useRef(); const [mh, setMh] = React.useState(null);
  React.useLayoutEffect(() => { const el = ref.current; if (!el) return; const rows = el.children; if (rows.length > 3) setMh(rows[3].offsetTop - rows[0].offsetTop); });
  return <SectionCard icon="List" title="آخر الفواتير" delay={delay} action={<TextLink iconEnd="ChevronBack">الكل</TextLink>} bodyStyle={{ paddingInline: 16, paddingBottom: 16 }}>
    <div className="rlist" ref={ref} style={mh ? { maxHeight: mh, overflowY: "auto", overflowX: "hidden" } : null}>{sc.recent.slice(0, 10).map((r) => { const st = STATUS[r.status]; return <a key={r.no} href="#" className="rrow" onClick={(e) => { e.preventDefault(); toast(`فتح الفاتورة ${r.no}`, "info"); }}>
      <span className="rrow-a"><b>{r.title}</b><Money v={r.amount} /></span>
      <span className="rrow-b"><small>رقم <Ltr>{r.no}</Ltr> · تستحق {fDate(r.due, false)}</small><DS.Badge tone={st.tone} style={{ padding: "2px 8px", fontSize: 12, minWidth: 64, justifyContent: "center" }}>{st.label}</DS.Badge></span>
      <span className="rrow-c">{r.paid ? <><PayMark id={r.method} h={22} /><small>دُفعت {fDate(r.paid, false)}</small></> : <small>الدفع: —</small>}</span>
    </a>; })}</div>
  </SectionCard>;
}

function AttachmentsCard({ sc, toast, delay }) {
  const [files, setFiles] = React.useState(sc.attachments);
  const [over, setOver] = React.useState(false);
  const inp = React.useRef();
  React.useEffect(() => setFiles(sc.attachments), [sc.key]);
  const add = (list) => {
    const arr = Array.from(list || []); if (!arr.length) return;
    setFiles((f) => [...f, ...arr.map((x, i) => ({ id: "n" + Date.now() + i, kind: /image/.test(x.type) ? "img" : "pdf", title: x.name.replace(/\.[^.]+$/, ""), desc: "رُفع الآن", size: Math.max(1, Math.round(x.size / 1024)) + " ك.ب", at: sc.now, by: "خالد عبدالله" }))]);
    toast(arr.length === 1 ? "أُضيف المرفق" : `أُضيفت ${arr.length} مرفقات`);
  };
  return <SectionCard icon="Attach" title="المرفقات" delay={delay} action={files.length > 0 && <TextLink icon="AddCircle" onClick={() => inp.current.click()}>إضافة ملف</TextLink>}>
    <input ref={inp} type="file" multiple hidden onChange={(e) => add(e.target.files)} />
    <p className="att-note"><Icon name="Eye" size={15} />المرفقات تظهر للمستأجر في تطبيقه مع الفاتورة.</p>
    {files.length === 0 ? <div className={"drop drop-empty" + (over ? " over" : "")} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}>
      <Empty icon="Attach" title="لا توجد مرفقات" message="اسحب الملفات هنا لإرفاقها بالفاتورة، أو اخترها من جهازك." action={<DS.Button variant="outline" size="sm" icon="CloudUpload" onClick={() => inp.current.click()}>اختيار ملف</DS.Button>} />
    </div> : <>
      <div className="files">{files.map((f) => <div key={f.id} className="file">
        <span className="file-ic"><Icon name={f.kind === "img" ? "ImageFile" : "DocumentText"} size={22} /></span>
        <span className="file-t"><b>{f.title}</b><small>{f.desc}</small><small className="num">{fDate(f.at)} · {f.size}</small></span>
        <span className="file-acts"><DS.IconButton name="Eye" size="sm" variant="soft" label="معاينة" onClick={() => toast("معاينة: " + f.title, "info")} /><DS.IconButton name="CloudDownload" size="sm" variant="soft" label="تحميل" onClick={() => toast("جارٍ التحميل")} /></span>
      </div>)}</div>
      <div className={"drop" + (over ? " over" : "")} onClick={() => inp.current.click()} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}>
        <Icon name="CloudUpload" size={20} /><span>اسحب الملفات هنا أو <u>اختر ملفاً</u></span><small>مستندات أو صور حتى 10 ميغابايت</small>
      </div>
    </>}
  </SectionCard>;
}

Object.assign(window, { Empty, InvoiceDetailsCard, PaymentCard, ContractCard, TenantCard, RecentCard, AttachmentsCard });
