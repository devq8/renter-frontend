/* WarbaNewInvoice — universal "New invoice" modal (source of truth: PropertyDetailsAR.dc.html).
   Props: open, onClose, contract (preselect), lockContract (show contract as a disabled text field), noCancel (hide the cancel-invoice switch), onCreate(data), lang ('ar'|'en'), device, contracts: [{ value, tenant, unit, rent (number), pay }] */
(function () {
  const CSS = `.ni-sec{display:flex;flex-direction:column;gap:14px}.ni-sec+.ni-sec{padding-top:20px;border-top:1px solid var(--border-hairline)}
.ni-ov{font-size:12px;font-weight:700;color:var(--text-muted)}
.ni-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 16px}.ni-g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 16px;align-items:end}
.ni[data-ni-device="mobile"] .ni-g2,.ni[data-ni-device="mobile"] .ni-g3{grid-template-columns:minmax(0,1fr)}
[role="dialog"]:has(.ni)>div>div:nth-child(2){overflow-x:hidden}.ni textarea{resize:none!important;height:96px!important;width:100%!important}
@keyframes niSheetUp{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}
[role="dialog"]:has(.ni[data-ni-device="mobile"]){align-items:flex-end!important;padding:0!important}
[role="dialog"]:has(.ni[data-ni-device="mobile"])>div{width:100%!important;max-width:390px!important;border-radius:20px 20px 0 0!important;max-height:92vh!important;animation:niSheetUp .28s cubic-bezier(.2,0,0,1)!important}
[role="dialog"]:has(.ni[data-ni-device="mobile"])>div::before{content:"";width:36px;height:4px;border-radius:2px;background:var(--border-strong);margin:8px auto 0;display:block;flex:none}
.ni[data-ni-device="mobile"] .ni-foot>*{flex:1}.ni[data-ni-device="mobile"] .ni-foot button{width:100%;justify-content:center}
.ni-g2>*,.ni-g3>*{min-width:0}.ni select{padding-inline-start:12px!important;padding-inline-end:36px!important}.ni textarea,.ni input{box-sizing:border-box;max-width:100%}
.ni-lock{display:flex;flex-direction:column;gap:12px;padding:14px 16px;border-radius:12px;background:var(--surface-sunken)}.ni-lock-h{display:flex;align-items:center;gap:12px}.ni-lock-g{display:flex;flex-wrap:wrap;gap:10px 32px;padding-top:12px;border-top:1px solid var(--border-hairline)}.ni-lock-g>div{display:flex;flex-direction:column;gap:2px}.ni-lock-g span{font-size:12px;color:var(--text-muted)}.ni-lock-g b{font-size:14px;color:var(--text-strong)}
.ni-strip{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:12px;background:var(--surface-sunken)}
.ni-iic{display:flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:9px;background:var(--accent-soft);color:var(--accent);flex-shrink:0}
.ni-meta{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13px;color:var(--text-muted)}.ni-meta>span{white-space:nowrap}
.ni-tg{display:flex;align-items:center;gap:16px;padding:14px 16px;border:1px solid var(--border-hairline);border-radius:12px;background:var(--surface-card)}
.ni-tg.on{border-color:color-mix(in srgb,var(--error) 45%,transparent);background:color-mix(in srgb,var(--error) 6%,transparent)}
.ni-up{display:flex;align-items:flex-end;gap:10px}.ni-up>:first-child{flex:1;min-width:0}.ni-up button{height:44px!important;flex-shrink:0}
.ni-doc{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--border-hairline)}.ni-doc:last-child{border-bottom:0}
.ni-del{display:flex;align-items:center;justify-content:center;width:32px;height:32px;border:0;border-radius:8px;background:transparent;color:var(--text-muted);cursor:pointer}.ni-del:hover{background:color-mix(in srgb,var(--error) 10%,transparent);color:var(--error)}
.ni-inform{display:flex;align-items:flex-start;gap:8px;flex:1;min-width:0;margin-inline-end:auto;font-size:12px;line-height:1.5;color:var(--text-muted)}.ni-inform>span:first-child{display:flex;color:var(--info,#3b7bd8);flex-shrink:0;margin-top:1px}.ni[data-ni-device="mobile"] .ni-foot{flex-wrap:wrap}.ni[data-ni-device="mobile"] .ni-foot>.ni-inform{flex-basis:100%}
.ni-foot{display:flex;align-items:center;justify-content:flex-end;gap:10px;margin:0 -22px -22px;padding:16px 22px;border-top:1px solid var(--border-hairline);background:var(--bg-raised);position:sticky;bottom:-22px}
.ni input[data-ltr],.ni textarea[data-ltr]{direction:ltr;text-align:left}.ni input[data-rtl],.ni textarea[data-rtl]{direction:rtl}
.ni input[data-date]{direction:rtl;text-align:right;letter-spacing:.02em}.ni[dir="ltr"] input[data-date]{direction:ltr;text-align:left}
.ni div:has(>input[data-net]){background:var(--surface-sunken)!important}.ni input[data-net]{font-weight:800;color:var(--text-strong);cursor:default}`;
  const T = {
    ar: { title: 'فاتورة جديدة', secCt: 'العقد', contract: 'العقد', contractPh: 'اختر العقد', type: 'نوع الفاتورة', secDet: 'تفاصيل الفاتورة', titleAr: 'العنوان (عربي)', titleEn: 'العنوان (إنجليزي)', descAr: 'الوصف (عربي)', descEn: 'الوصف (إنجليزي)', date: 'تاريخ الفاتورة', due: 'تاريخ الاستحقاق', from: 'من تاريخ', to: 'إلى تاريخ', amount: 'المبلغ', disc: 'الخصم', net: 'صافي المبلغ', discErr: 'الخصم لا يمكن أن يتجاوز المبلغ', cancel: 'إلغاء الفاتورة', cancelD: 'الفاتورة الملغاة لا تُحتسب ضمن المستحقات ولا تظهر للمستأجر كمبلغ مطلوب.', secDocs: 'مستندات الفاتورة', docTitle: 'عنوان المستند', docPh: 'مثال: قراءة عداد الكهرباء', upload: 'رفع', none: 'لم يتم رفع أي مستندات بعد.', del: 'حذف', close: 'إلغاء', create: 'إنشاء الفاتورة', rent: 'الإيجار', pay: 'الدفع', kd: 'د.ك', datePh: 'يوم/شهر/سنة', mon: 'نوفمبر 2026', inform: 'سيتم إشعار المستأجر بالفاتورة.', informVia: (l) => 'سيتم إشعار المستأجر بالفاتورة عبر ' + l + ' على' },
    en: { title: 'New invoice', secCt: 'CONTRACT', contract: 'Contract', contractPh: 'Select a contract', type: 'Invoice type', secDet: 'INVOICE DETAILS', titleAr: 'Title (Arabic)', titleEn: 'Title (English)', descAr: 'Description (Arabic)', descEn: 'Description (English)', date: 'Invoice date', due: 'Due date', from: 'From date', to: 'To date', amount: 'Amount', disc: 'Discount', net: 'Net amount', discErr: "Discount can't exceed the amount", cancel: 'Cancel invoice', cancelD: "A cancelled invoice isn't counted as due and isn't shown to the tenant as payable.", secDocs: 'INVOICE DOCUMENTS', docTitle: 'Document title', docPh: 'e.g. Electricity meter reading', upload: 'Upload', none: 'No documents uploaded yet.', del: 'Delete', close: 'Cancel', create: 'Create invoice', rent: 'Rent', pay: 'Payment', kd: 'KD', datePh: 'dd/mm/yyyy', mon: 'November 2026', inform: 'The tenant will be notified of this invoice.', informVia: (l) => 'The tenant will be notified of this invoice via ' + l + ' at' },
  };
  const TY = [['rent', 'إيجار', 'Rent'], ['elec', 'كهرباء', 'Electricity'], ['water', 'ماء', 'Water'], ['maint', 'صيانة', 'Maintenance'], ['net', 'إنترنت', 'Internet'], ['dep', 'تأمين', 'Security deposit'], ['other', 'أخرى', 'Other']];
  const kd = (n) => Number(n).toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  const sz = (n) => n >= 1e6 ? (n / 1048576).toFixed(1) + ' MB' : Math.round(n / 1024) + ' KB';
  const D = (s, en) => en ? s : s.split('/').join('\u200F/\u200F');
  const EMPTY = { ct: '', type: 'rent', titleAr: '', amt: '', disc: '', cancel: false, docs: [], docTitle: '' };

  function WarbaNewInvoice(props) {
    const h = React.createElement, DS = window.WarbaDesignSystem_e413fa;
    const en = props.lang === 'en' || props.lang === 'English (LTR)', t = T[en ? 'en' : 'ar'], dir = en ? 'ltr' : 'rtl';
    const [s, setS] = React.useState(EMPTY); const set = (p) => setS((o) => ({ ...o, ...p }));
    const fileRef = React.useRef();
    React.useEffect(() => { if (!document.getElementById('ni-css')) { const el = document.createElement('style'); el.id = 'ni-css'; el.textContent = CSS; document.head.appendChild(el); } }, []);
    React.useEffect(() => { if (!props.open) return; const k = (e) => { if (e.key === 'Escape') props.onClose && props.onClose(); }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, [props.open]);
    React.useEffect(() => { if (props.open && props.contract != null && !s.ct) set({ ct: String(props.contract) }); }, [props.open, props.contract]);
    React.useEffect(() => { if (props.open && props.type) set({ type: props.type }); }, [props.open, props.type]);
    if (!props.open) return null;
    const cts = props.contracts || [], ct = cts.find((c) => String(c.value) === s.ct), ty = TY.find((q) => q[0] === s.type) || TY[0];
    const amt = parseFloat(s.amt) || 0, disc = parseFloat(s.disc) || 0, discBad = disc > amt && amt > 0;
    const num = (v) => v.replace(/[^0-9.]/g, '');
    const close = () => { setS(EMPTY); props.onClose && props.onClose(); };
    const create = () => { props.onCreate && props.onCreate({ ...s, net: Math.max(0, amt - disc) }); close(); };
    const In = (p) => h(DS.Input, { dir, ...p }), dt = (label, v) => In({ label, defaultValue: D(v, en), placeholder: t.datePh, 'data-date': '1', inputMode: 'numeric', maxLength: 14, icon: 'Calendar', required: true });
    const body = h('div', { className: 'ni', dir, 'data-ni-device': String(props.device || 'desktop').toLowerCase(), style: { display: 'flex', flexDirection: 'column', gap: 24 } },
props.lockContract && ct ? h('div', { className: 'ni-sec' }, h('span', { className: 'ni-ov' }, t.secCt),
        h('div', { className: 'ni-lock' },
          h('div', { className: 'ni-lock-h' }, h('span', { className: 'ni-iic' }, h(DS.Icon, { name: 'DocumentText', size: 16 })), h('div', { style: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 } }, h('span', { style: { fontWeight: 700, color: 'var(--text-strong)', fontSize: 14 } }, ct.tenant), h('span', { style: { fontSize: 12, color: 'var(--text-muted)' } }, h('bdi', { dir: 'ltr' }, '№' + ct.value), ' · ', ct.unit))),
          h('div', { className: 'ni-lock-g' },
            ct.rent != null && h('div', null, h('span', null, t.rent), h('b', { className: 'num' }, h('bdi', { dir: 'ltr' }, kd(ct.rent)), ' ' + t.kd)),
            ct.pay && h('div', null, h('span', null, t.pay), h('b', null, ct.pay)))),
        h('div', { className: 'ni-g2' }, h(DS.Select, { dir, label: t.type, required: true, value: s.type, options: TY.map((q) => ({ value: q[0], label: en ? q[2] : q[1] })), onChange: (e) => { const v = e.target.value; set({ type: v, amt: v === 'rent' && ct && !s.amt && ct.rent ? Number(ct.rent).toFixed(3) : s.amt }); } }), h('div')))
      :       h('div', { className: 'ni-sec' }, h('span', { className: 'ni-ov' }, t.secCt),
        h('div', { className: 'ni-g2' },
          props.lockContract && props.contract != null ? h(DS.Input, { dir, label: t.contract, value: (cts.find((c) => String(c.value) === String(props.contract)) || {}).label || '', readOnly: true, disabled: true, tabIndex: -1 }) : h(DS.Select, { dir, label: t.contract, placeholder: t.contractPh, required: true, value: s.ct, options: cts.map((c) => ({ value: String(c.value), label: c.label })), onChange: (e) => { const v = e.target.value, c = cts.find((q) => String(q.value) === v); set({ ct: v, amt: s.type === 'rent' && c && !s.amt && c.rent ? Number(c.rent).toFixed(3) : s.amt }); } }),
          h(DS.Select, { dir, label: t.type, required: true, value: s.type, options: TY.map((q) => ({ value: q[0], label: en ? q[2] : q[1] })), onChange: (e) => { const v = e.target.value; set({ type: v, amt: v === 'rent' && ct && !s.amt && ct.rent ? Number(ct.rent).toFixed(3) : s.amt }); } })),
        ct && h('div', { className: 'ni-strip' }, h('span', { className: 'ni-iic' }, h(DS.Icon, { name: 'DocumentText', size: 16 })),
          h('div', { className: 'ni-meta' }, h('span', { style: { fontWeight: 700, color: 'var(--text-strong)' } }, ct.tenant), h('span', null, ct.unit), ct.rent != null && h('span', null, t.rent + ': ', h('b', { className: 'num', style: { color: 'var(--text-strong)' } }, h('span', { dir: 'ltr' }, kd(ct.rent)), ' ' + t.kd)), ct.pay && h('span', null, t.pay + ': ' + ct.pay)))),
      h('div', { className: 'ni-sec' }, h('span', { className: 'ni-ov' }, t.secDet),
        h('div', { className: 'ni-g2' },
          In({ label: t.titleAr, placeholder: ty[1] + ' · نوفمبر 2026', value: s.titleAr, onChange: (e) => set({ titleAr: e.target.value }), 'data-rtl': '1', required: true }),
          In({ label: t.titleEn, placeholder: ty[2] + ' · November 2026', 'data-ltr': '1' }),
          h(DS.Textarea, { dir, label: t.descAr, rows: 3, 'data-rtl': '1' }),
          h(DS.Textarea, { dir, label: t.descEn, rows: 3, 'data-ltr': '1' })),
        h('div', { className: 'ni-g2' }, dt(t.date, '31/10/2026'), dt(t.due, '07/11/2026'), dt(t.from, '01/11/2026'), dt(t.to, '30/11/2026')),
        h('div', { className: 'ni-g3' },
          In({ label: t.amount, placeholder: '0.000', value: s.amt, onChange: (e) => set({ amt: num(e.target.value) }), suffix: t.kd, inputMode: 'decimal', 'data-ltr': '1', required: true }),
          In({ label: t.disc, placeholder: '0.000', value: s.disc, onChange: (e) => set({ disc: num(e.target.value) }), suffix: t.kd, error: discBad ? t.discErr : '', inputMode: 'decimal', 'data-ltr': '1' }),
          In({ label: t.net, value: kd(Math.max(0, amt - disc)), suffix: t.kd, readOnly: true, tabIndex: -1, 'data-ltr': '1', 'data-net': '1' })),
        !props.noCancel && h('div', { className: 'ni-tg' + (s.cancel ? ' on' : '') },
          h('div', { style: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, flex: 1 } }, h('span', { style: { fontWeight: 700, fontSize: 14, color: s.cancel ? 'var(--error)' : 'var(--text-strong)' } }, t.cancel), h('span', { style: { fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 } }, t.cancelD)),
          h(DS.Switch, { checked: s.cancel, onChange: () => set({ cancel: !s.cancel }), 'aria-label': t.cancel }))),
      h('div', { className: 'ni-sec' }, h('span', { className: 'ni-ov' }, t.secDocs),
        h('div', { className: 'ni-up' },
          In({ label: t.docTitle, placeholder: t.docPh, value: s.docTitle, onChange: (e) => set({ docTitle: e.target.value }) }),
          h(DS.Button, { dir, variant: 'outline', icon: 'CloudUpload', onClick: () => fileRef.current && fileRef.current.click() }, t.upload),
          h('input', { ref: fileRef, type: 'file', accept: '.pdf,.jpg,.jpeg,.png', style: { display: 'none' }, onChange: (e) => { const f = e.target.files && e.target.files[0], tt = s.docTitle.trim() || (f ? f.name.replace(/\.[^.]+$/, '') : ''); if (f) set({ docs: [{ file: f.name, size: f.size, title: tt }, ...s.docs], docTitle: '' }); e.target.value = ''; } })),
        s.docs.length ? h('div', null, s.docs.map((d, i) => h('div', { key: i, className: 'ni-doc' },
          h('span', { className: 'ni-iic', style: { background: 'color-mix(in srgb, var(--success) 14%, transparent)', color: 'var(--success)' } }, h(DS.Icon, { name: 'DocumentText', size: 16 })),
          h('div', { style: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, flex: 1 } }, h('span', { style: { fontWeight: 700, color: 'var(--text-strong)', fontSize: 14 } }, d.title), h('span', { style: { display: 'flex', gap: 6, fontSize: 12, color: 'var(--text-muted)', minWidth: 0 } }, h('bdi', { dir: 'ltr', style: { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 } }, d.file), h('span', { style: { whiteSpace: 'nowrap' } }, '· ' + sz(d.size)))),
          h('button', { type: 'button', className: 'ni-del', 'aria-label': t.del, title: t.del, onClick: () => set({ docs: s.docs.filter((_, k) => k !== i) }) }, h(DS.Icon, { name: 'Trash', size: 16 })))))
          : h('div', { style: { padding: '4px 0 8px', fontSize: 14, color: 'var(--text-muted)' } }, t.none)),
      h('div', { className: 'ni-foot' },
        h('div', { className: 'ni-inform' }, h('span', null, h(DS.Icon, { name: 'Notifications', size: 16 })), ct && ct.ntf ? h('span', null, t.informVia(ct.ntf.l) + ' ', h('bdi', { dir: 'ltr', style: { fontWeight: 500, color: 'var(--text-strong)', whiteSpace: 'nowrap' } }, ct.ntf.to), '.') : h('span', null, t.inform)),
        h(DS.Button, { dir, variant: 'ghost', onClick: close }, t.close),
        h(DS.Button, { dir, variant: 'primary', disabled: !s.ct || amt <= 0 || !s.titleAr.trim() || discBad, onClick: create }, t.create)));
    return h(DS.Modal, { open: true, title: t.title, width: 820, onClose: close, dir }, body);
  }
  window.WarbaNewInvoice = WarbaNewInvoice;
})();
