function AppNav({ phone, dark, mode }) {
  return <WarbaNav base="warba/" active="invoices" lang="ar" theme={dark ? "dark" : "light"} device={phone ? "mobile" : mode === "tablet" ? "tablet" : "desktop"} />;
}

function Hint({ label, force, children, block }) {
  if (force) return <span className="hint-wrap" style={block ? { display: "flex", width: "100%" } : null}>{children}<span className="hint-bubble">{label}</span></span>;
  return <DS.Tooltip label={label} placement="bottom" style={block ? { display: "flex", width: "100%" } : null}>{children}</DS.Tooltip>;
}

function useActions(sc, open, forceTip, toast) {
  const lock = reminderLock(sc);
  const st = sc.status;
  const a = {};
  if (st === "paid" && sc.payment) {
    a.primary = { key: "receipt", label: "عرض الإيصال", icon: "Eye", on: () => open("receipt") };
    a.edit = { key: "dl", label: "تحميل الإيصال", icon: "CloudDownload", on: () => open("receipt-dl") };
  } else if (st === "cancelled") a.primary = { key: "reactivate", label: "إعادة التفعيل", icon: "Refresh", on: () => open("reactivate") };
  else if (st !== "paid") {
    a.primary = { key: "remind", label: "إرسال تذكير", icon: "Notifications", on: () => open("remind"), disabled: !!lock, reason: lock && `أُرسل تذكير ${lock.ago} — يمكن الإرسال بعد ${lock.left}` };
    a.edit = { key: "edit", label: "تعديل", icon: "Pencil", on: () => open("edit"), disabled: !!sc.payment, reason: "لا يمكن تعديل فاتورة عليها دفعة" };
    a.cancel = { key: "cancel", label: "إلغاء الفاتورة", icon: "Ban", on: () => open("cancel"), disabled: !!sc.payment, reason: "لا يمكن إلغاء فاتورة عليها دفعة" };
  }
  a.forceTip = forceTip;
  return a;
}
function ActBtn({ a, variant, size = "md", block, style, onBlockedTap }) {
  const btn = <DS.Button variant={variant} size={size} icon={a.icon} block={block} disabled={a.disabled} onClick={a.disabled ? undefined : a.on}
    style={{ ...(a.disabled ? { pointerEvents: "none", background: "var(--surface-sunken)", color: "var(--text-muted)", borderColor: "var(--border-hairline)", opacity: 1 } : null), ...style }}>{a.label}</DS.Button>;
  if (!a.disabled) return btn;
  return <span onClick={() => onBlockedTap && onBlockedTap(a.reason)} style={{ display: block ? "flex" : "inline-flex", flex: block ? 1 : "none", cursor: "not-allowed" }}><Hint label={a.reason} force={a.forceTipKey === a.key} block={block}>{btn}</Hint></span>;
}

function MoreMenu({ sc, toast, open, onClose, extra, phone, openModal, noLink }) {
  const ref = React.useRef();
  React.useEffect(() => {
    if (!open || phone) return;
    const h = (e) => { if (ref.current && !ref.current.contains(e.target) && !e.target.closest(".more-trigger")) onClose(); };
    document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h);
  }, [open]);
  if (!open) return null;
  const unpaid = sc.status === "overdue" || sc.status === "upcoming";
  const items = [
    ...(extra || []),
    unpaid && !noLink && { icon: "Link", label: "نسخ رابط الدفع", on: () => { try { navigator.clipboard.writeText("https://pay.wuc.com.kw/i/AR-20431"); } catch (e) {} toast("نُسخ رابط الدفع"); } },
    sc.payment && { icon: "Print", label: "طباعة الإيصال", on: () => openModal ? openModal("receipt-print") : null },
  ].filter(Boolean);
  const list = items.map((it, i) => it.sep ? <div key={i} className="menu-sep" /> :
    <button key={i} type="button" className={"menu-i" + (it.danger ? " danger" : "") + (it.disabled ? " dis" : "")} onClick={() => { if (it.disabled) { toast(it.reason, "info"); return; } onClose(); it.on(); }}>
      <Icon name={it.icon} size={18} /><span>{it.label}</span>{it.disabled && <small>{it.reason}</small>}
    </button>);
  if (phone) return <DS.Modal open onClose={onClose} title="إجراءات الفاتورة" dir="rtl" data-sheet="1"><div className="menu-sheet">{list}</div></DS.Modal>;
  return <div ref={ref} className="menu">{list}</div>;
}

function InvoiceHeader({ sc, acts, open, toast, phone, headRef }) {
  const [menu, setMenu] = React.useState(false);
  const inv = sc.invoice, st = STATUS[sc.status], note = statusNote(sc);
  return <section ref={headRef} className="ihead">
    {!phone && <DS.Breadcrumb dir="rtl" items={[{ key: "l", label: "الفواتير" }, { key: "c", label: `فاتورة رقم ${inv.no}` }]} />}
    <div className="ihead-row">
      <div className="ihead-main">
        <div className="ihead-title">
          <h1>{inv.title}</h1>
          <span className="inum">رقم <Ltr>{inv.no}</Ltr><CopyBtn text={String(inv.no)} label="نسخ رقم الفاتورة" /></span>
        </div>
        <div className="ihead-meta">
          <DS.Badge tone={st.tone} dot>{st.label}</DS.Badge>
          {note && <span className={"inote " + sc.status}>{note}</span>}
        </div>
      </div>
      {!phone && <div className="ihead-acts">
        {sc.status === "cancelled" ? null : sc.payment ? <DS.IconButton name="Print" variant="outline" label="طباعة الإيصال" onClick={() => open("receipt-print")} style={{ width: 44, height: 44 }} />
          : <>
            <span style={{ position: "relative" }}>
              <DS.IconButton className="more-trigger" name="EllipsisHorizontal" variant="outline" label="المزيد" active={menu} onClick={() => setMenu((m) => !m)} style={{ width: 44, height: 44 }} />
              <MoreMenu sc={sc} toast={toast} open={menu} onClose={() => setMenu(false)} openModal={open} noLink extra={[acts.edit && { ...acts.edit, label: "تعديل الفاتورة" }, acts.cancel && { ...acts.cancel, danger: !acts.cancel.disabled }].filter(Boolean)} />
            </span>
            <DS.IconButton name="Link" variant="outline" label="نسخ رابط الدفع" onClick={() => { try { navigator.clipboard.writeText("https://pay.wuc.com.kw/i/AR-20431"); } catch (e) {} toast("نُسخ رابط الدفع"); }} style={{ width: 44, height: 44 }} />
          </>}
        
        {acts.edit && (acts.edit.key === "dl" ? <DS.IconButton name="CloudDownload" variant="outline" label={acts.edit.label} onClick={acts.edit.on} style={{ width: 44, height: 44 }} /> : null)}
        {acts.primary && <ActBtn a={{ ...acts.primary, forceTipKey: acts.forceTip }} variant="primary" />}
      </div>}
    </div>
  </section>;
}

function StickyBar({ sc, acts, show }) {
  const inv = sc.invoice, st = STATUS[sc.status];
  return <div className={"sticky" + (show ? " on" : "")} aria-hidden={!show}>
    <div className="sticky-in">
      <div className="sticky-id"><b>فاتورة <Ltr>{inv.no}</Ltr></b><span>{inv.title}</span><span className="sticky-st"><DS.Badge tone={st.tone} dot>{st.label}</DS.Badge></span><Money v={inv.amount - (inv.discount || 0)} size={15} weight={800} strike={sc.status === "cancelled"} style={{ color: sc.status === "cancelled" ? "var(--text-muted)" : "var(--text-strong)" }} /></div>
      {acts.primary && <ActBtn a={acts.primary} variant="primary" size="sm" />}
    </div>
  </div>;
}

function MobileBar({ sc, acts, open, toast }) {
  const [menu, setMenu] = React.useState(false);
  const extra = [];
  if (acts.edit) extra.push({ ...acts.edit, label: acts.edit.key === "edit" ? "تعديل الفاتورة" : acts.edit.label });
  if (acts.cancel) extra.push({ ...acts.cancel, danger: !acts.cancel.disabled });
  if (extra.length) extra.push({ sep: true });
  return <>
    <div className="mbar">
      {sc.status !== "cancelled" && <DS.IconButton className="more-trigger" name="EllipsisHorizontal" variant="outline" size="lg" label="المزيد" onClick={() => setMenu(true)} />}
      {acts.primary && <ActBtn a={acts.primary} variant="primary" size="lg" block onBlockedTap={(r) => toast(r, "info")} />}
    </div>
    <MoreMenu sc={sc} toast={toast} open={menu} onClose={() => setMenu(false)} extra={extra} phone openModal={open} />
  </>;
}

Object.assign(window, { AppNav, InvoiceHeader, StickyBar, MobileBar, useActions, ActBtn, Hint, MoreMenu });
