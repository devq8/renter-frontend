/* WarbaEndContract — 3-step "End contract" modal.
   Props: open, onClose, onDone(data), lang ('ar'|'en'), device, contract: { no, tenant, unit, owed, owedN, net, deposit, endTxt, todayTxt } */
(function () {
  const CSS = `.ec-steps{display:flex;align-items:flex-start;gap:0;margin:-4px 0 4px}
.ec-step{display:flex;flex-direction:column;align-items:center;gap:8px;flex:0 0 auto;min-width:88px;text-align:center}
.ec-dot{display:flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:50%;border:1.5px solid var(--border-strong);background:var(--surface-card);color:var(--text-muted);font-size:14px;font-weight:700;transition:all .2s cubic-bezier(.2,0,0,1)}
.ec-step[data-s="cur"] .ec-dot{border-color:var(--accent);background:var(--accent);color:#fff;box-shadow:0 0 0 4px var(--accent-soft)}
.ec-step[data-s="done"] .ec-dot{border-color:var(--accent);background:var(--accent-soft);color:var(--accent)}
.ec-lbl{font-size:13px;font-weight:500;color:var(--text-muted);white-space:nowrap}.ec-step[data-s="cur"] .ec-lbl{color:var(--text-strong);font-weight:700}
.ec-bar{flex:1;height:2px;margin-top:15px;background:var(--border-hairline);border-radius:1px;min-width:16px}.ec-bar[data-on="true"]{background:var(--accent)}
.ec-slot{display:flex;align-items:center;gap:12px;padding:14px 16px;border:1px dashed var(--border-strong);border-radius:12px;background:var(--surface-card);transition:border-color .15s,background .15s}
.ec-slot[data-up="true"]{border-style:solid;border-color:var(--border-hairline);background:var(--surface-sunken)}
.ec-slot[data-err="true"]{border-color:var(--error)}
.ec-slot-b{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}.ec-slot-t{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:700;color:var(--text-strong)}
.ec-req{font-size:11px;font-weight:700;padding:2px 7px;border-radius:999px;background:color-mix(in srgb,var(--error) 10%,transparent);color:var(--error)}.ec-opt{font-size:11px;font-weight:500;padding:2px 7px;border-radius:999px;background:var(--surface-sunken);color:var(--text-muted)}
.ec-slot-s{display:flex;gap:6px;font-size:12px;color:var(--text-muted);min-width:0}
.ec-slot button{flex-shrink:0}
.ec-kv{display:flex;justify-content:space-between;align-items:baseline;gap:16px;padding:11px 0;border-bottom:1px solid var(--border-hairline);font-size:14px;color:var(--text-body)}.ec-kv:last-child{border-bottom:0}.ec-kv>b{color:var(--text-strong);font-weight:700;text-align:end;min-width:0}
.ec-sum{padding:4px 16px;border-radius:12px;background:var(--surface-sunken)}
.ec-confirm{padding:14px 16px;border:1px solid color-mix(in srgb,var(--error) 35%,transparent);border-radius:12px;background:color-mix(in srgb,var(--error) 5%,transparent)}
.ec-confirm{position:relative}.ec-confirm label{position:relative;align-items:flex-start!important;display:flex!important;width:100%;vertical-align:top}.ec-confirm label>span:first-of-type{flex:none;line-height:0}.ec-confirm label>input{inset-inline-start:0;top:0}.ec-confirm label>span:first-of-type{margin-top:2px}.ec-confirm label{font-size:14px;line-height:1.5;color:var(--text-strong)}
.ec-danger{background:var(--error)!important;border-color:var(--error)!important;color:#fff!important}
.ni[data-ni-device="mobile"] .ec-step{min-width:0}.ni[data-ni-device="mobile"] .ec-lbl{font-size:12px}
.ec input[data-date]{direction:rtl;text-align:right;letter-spacing:.02em}.ec[dir="ltr"] input[data-date]{direction:ltr;text-align:left}.ec input[data-amt]{direction:ltr;text-align:right;font-variant-numeric:tabular-nums}.ec[dir="ltr"] input[data-amt]{text-align:left}.ec-foot{justify-content:space-between!important}.ec-foot>div{display:flex;gap:10px}`;
  const T = {
    ar: { title: 'إنهاء العقد', s: ['التفاصيل', 'المستندات', 'المراجعة'], secCt: 'العقد', date: 'تاريخ الإنهاء', reason: 'سبب الإنهاء', reasonPh: 'اختر السبب', notes: 'ملاحظات (اختياري)', notesPh: 'أي تفاصيل إضافية عن الإنهاء', rs: ['طلب المستأجر', 'عدم السداد', 'اتفاق الطرفين', 'مخالفة شروط العقد', 'بيع الوحدة أو صيانتها'], datePh: 'يوم/شهر/سنة', dateErr: 'أدخل التاريخ بصيغة يوم/شهر/سنة',
      docsHint: 'ارفع المستندات المطلوبة لإتمام الإنهاء. الصيغ المقبولة: PDF أو JPG أو PNG.', docs: [['letter', 'كتاب تنازل وإخلاء', 'موقّع من المستأجر أو من الإدارة', true], ['handover', 'محضر استرداد التأمين', '', false], ['meters', 'صورة عداد الكهرباء في يوم الإخلاء', '', false], ['water', 'صورة عداد الماء في يوم الإخلاء', '', false]], req: 'مطلوب', opt: 'اختياري', upload: 'رفع', replace: 'استبدال', del: 'حذف', other: 'مستند آخر', docTitle: 'عنوان المستند', docPh: 'مثال: صور الوحدة', missing: 'يجب رفع المستندات المطلوبة للمتابعة',
      dep: 'تسوية مبلغ التأمين', depOpts: ['استرداد كامل للمستأجر', 'خصم من الرصيد المستحق واسترداد الباقي', 'استرداد جزئي', 'مصادرة التأمين'], partAmt: 'المبلغ المسترد', partErr: 'لا يمكن أن يتجاوز مبلغ التأمين', partHint: (a) => 'من أصل ' + a + ' د.ك', sum: { date: 'تاريخ الإنهاء', reason: 'السبب', cancel: 'الفواتير التي ستُلغى', owed: 'الرصيد المستحق', deposit: 'مبلغ التأمين', docs: 'المستندات المرفوعة', after: 'الرصيد بعد التسوية', applied: 'المخصوم من التأمين للرصيد المستحق', retained: 'المحتجز من التأمين', refund: 'المبلغ المسترد للمستأجر' }, inv: (n) => n === 0 ? 'لا يوجد' : n === 1 ? 'فاتورة واحدة' : n === 2 ? 'فاتورتان' : n + ' فواتير', files: (n) => n === 1 ? 'مستند واحد' : n === 2 ? 'مستندان' : n + ' مستندات',
      confirm: (no) => 'أؤكد إنهاء العقد №' + no + '. ستصبح الوحدة شاغرة ولا يمكن التراجع عن هذا الإجراء.', back: 'السابق', next: 'التالي', cancel: 'إلغاء', end: 'إنهاء العقد', kd: 'د.ك', refund: 'يُسترد للمستأجر' },
    en: { title: 'End contract', s: ['Details', 'Documents', 'Review'], secCt: 'CONTRACT', date: 'End date', reason: 'Reason', reasonPh: 'Select a reason', notes: 'Notes (optional)', notesPh: 'Any additional details about the termination', rs: ['Tenant request', 'Non-payment', 'Mutual agreement', 'Breach of contract terms', 'Unit sold or under maintenance'], datePh: 'dd/mm/yyyy', dateErr: 'Enter the date as dd/mm/yyyy',
      docsHint: 'Upload the documents required to complete the termination. Accepted formats: PDF, JPG or PNG.', docs: [['letter', 'Termination letter', 'Signed by the tenant or management', true], ['handover', 'Deposit refund report', '', false], ['meters', 'Electricity meter photo on move-out day', '', false], ['water', 'Water meter photo on move-out day', '', false]], req: 'Required', opt: 'Optional', upload: 'Upload', replace: 'Replace', del: 'Delete', other: 'Other document', docTitle: 'Document title', docPh: 'e.g. Unit photos', missing: 'Upload the required documents to continue',
      dep: 'Security deposit settlement', depOpts: ['Full refund to tenant', 'Deduct from balance, refund the rest', 'Partial refund', 'Forfeit deposit'], partAmt: 'Refund amount', partErr: 'Can’t exceed the deposit amount', partHint: (a) => 'Out of ' + a + ' KD', sum: { date: 'End date', reason: 'Reason', cancel: 'Invoices to be cancelled', owed: 'Outstanding balance', deposit: 'Security deposit', docs: 'Documents uploaded', after: 'Balance after settlement', applied: 'Deposit applied to balance', retained: 'Deposit retained', refund: 'Refund to tenant' }, inv: (n) => n === 0 ? 'None' : n === 1 ? '1 invoice' : n + ' invoices', files: (n) => n === 1 ? '1 document' : n + ' documents',
      confirm: (no) => 'I confirm ending contract №' + no + '. The unit will become vacant and this can’t be undone.', back: 'Back', next: 'Next', cancel: 'Cancel', end: 'End contract', kd: 'KD', refund: 'refunded to tenant' },
  };
  const kd = (n) => Number(n).toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  const sz = (n) => n >= 1e6 ? (n / 1048576).toFixed(1) + ' MB' : Math.round(n / 1024) + ' KB';
  const pd = (s) => { const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec((s || '').replace(/[\u200F\s]/g, '')); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; };
  const EMPTY = { step: 0, date: null, reason: '', notes: '', files: {}, extra: [], docTitle: '', dep: '0', ok: false, tried: false, busy: false };

  function WarbaEndContract(props) {
    const h = React.createElement, DS = window.WarbaDesignSystem_e413fa;
    const en = props.lang === 'en' || props.lang === 'English (LTR)', t = T[en ? 'en' : 'ar'], dir = en ? 'ltr' : 'rtl';
    const [s, setS] = React.useState(EMPTY); const set = (p) => setS((o) => ({ ...o, ...p }));
    const refs = React.useRef({}), xRef = React.useRef();
    React.useEffect(() => { if (!document.getElementById('ec-css')) { const el = document.createElement('style'); el.id = 'ec-css'; el.textContent = CSS; document.head.appendChild(el); } }, []);
    React.useEffect(() => { if (!props.open) return; const k = (e) => { if (e.key === 'Escape') close(); }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, [props.open]);
    if (!props.open) return null;
    const c = props.contract || {};
    const close = () => { setS(EMPTY); props.onClose && props.onClose(); };
    const dateV = s.date != null ? s.date : (c.todayTxt || ''), dObj = pd(dateV), cEnd = pd(c.endTxt);
    const cancelN = dObj && cEnd && dObj < cEnd ? Math.max(0, (cEnd.getFullYear() - dObj.getFullYear()) * 12 + cEnd.getMonth() - dObj.getMonth()) : 0;
    const reqMissing = t.docs.filter((d) => d[3] && !s.files[d[0]]).length;
    const nDocs = Object.keys(s.files).length + s.extra.length;
    const valid = [!!dObj && s.reason !== '', reqMissing === 0, s.ok];
    const next = () => { if (!valid[s.step]) { set({ tried: true }); return; } set({ step: s.step + 1, tried: false }); };
    const finish = () => { if (!s.ok) return; set({ busy: true }); setTimeout(() => { const d = { date: dateV.replace(/\u200F/g, ''), reason: t.rs[+s.reason], docs: nDocs }; setS(EMPTY); props.onDone && props.onDone(d); }, 900); };
    const pick = (key) => (e) => { const f = e.target.files && e.target.files[0]; if (f) set({ files: { ...s.files, [key]: { file: f.name, size: f.size } } }); e.target.value = ''; };
    const owed = c.owed || 0, dep = c.deposit || 0;
    const partV = s.part != null ? s.part : '', partN = parseFloat(partV) || 0, partBad = s.dep === '2' && partN > dep;
    const D = s.dep === '0' ? 0 : s.dep === '1' ? Math.min(dep, owed) : s.dep === '2' ? Math.max(0, dep - Math.min(partN, dep)) : dep;
    const applied = Math.min(D, owed), retained = D - applied, refundAmt = dep - D, after = owed - applied;

    const steps = h('div', { className: 'ec-steps', role: 'list' }, t.s.map((lb, i) => [
      i > 0 && h('div', { key: 'b' + i, className: 'ec-bar', 'data-on': String(s.step >= i) }),
      h('div', { key: 's' + i, className: 'ec-step', role: 'listitem', 'aria-current': s.step === i ? 'step' : undefined, 'data-s': s.step === i ? 'cur' : s.step > i ? 'done' : 'todo' },
        h('span', { className: 'ec-dot' }, s.step > i ? h(DS.Icon, { name: 'Checkmark', size: 16 }) : String(i + 1)), h('span', { className: 'ec-lbl' }, lb))]));

    const strip = h('div', { className: 'ni-strip' }, h('span', { className: 'ni-iic' }, h(DS.Icon, { name: 'DocumentText', size: 16 })),
      h('div', { style: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 } }, h('span', { style: { fontWeight: 700, color: 'var(--text-strong)', fontSize: 14 } }, h('bdi', { dir: 'ltr' }, '№' + c.no), ' · ', c.tenant), h('span', { className: 'ni-meta' }, h('span', null, c.unit))));

    const s1 = h('div', { className: 'ni-sec' }, strip,
      h('div', { className: 'ni-g2' },
        h(DS.Input, { dir, label: t.date, value: en ? dateV : dateV.replace(/\u200F/g, '').split('/').join('\u200F/\u200F'), onChange: (e) => set({ date: e.target.value }), placeholder: t.datePh, inputMode: 'numeric', icon: 'Calendar', 'data-date': '1', required: true, error: s.tried && !dObj ? t.dateErr : '' }),
        h(DS.Select, { dir, label: t.reason, placeholder: t.reasonPh, required: true, value: s.reason, onChange: (e) => set({ reason: e && e.target ? e.target.value : e }), options: t.rs.map((r, i) => ({ value: String(i), label: r })), error: s.tried && s.reason === '' ? t.reasonPh : '' })));

    const slot = (key, title, sub, req) => { const f = s.files[key]; return h('div', { key, className: 'ec-slot', 'data-up': String(!!f), 'data-err': String(s.tried && req && !f) },
      h('span', { className: 'ni-iic', style: f ? { background: 'color-mix(in srgb, var(--success) 14%, transparent)', color: 'var(--success)' } : null }, h(DS.Icon, { name: f ? 'Checkmark' : ({ meters: 'Flash', water: 'Water' })[key] || 'DocumentText', size: 16 })),
      h('div', { className: 'ec-slot-b' }, h('span', { className: 'ec-slot-t' }, title, h('span', { className: req ? 'ec-req' : 'ec-opt' }, req ? t.req : t.opt)),
        f ? h('span', { className: 'ec-slot-s' }, h('bdi', { dir: 'ltr', style: { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 } }, f.file), h('span', { style: { whiteSpace: 'nowrap' } }, '· ' + sz(f.size))) : sub ? h('span', { className: 'ec-slot-s' }, sub) : null),
      f && h('button', { type: 'button', className: 'ni-del', 'aria-label': t.del, title: t.del, onClick: () => { const n = { ...s.files }; delete n[key]; set({ files: n }); } }, h(DS.Icon, { name: 'Trash', size: 16 })),
      h(DS.Button, { dir, size: 'sm', variant: f ? 'ghost' : 'outline', icon: f ? undefined : 'CloudUpload', onClick: () => refs.current[key] && refs.current[key].click() }, f ? t.replace : t.upload),
      h('input', { ref: (el) => { refs.current[key] = el; }, type: 'file', accept: '.pdf,.jpg,.jpeg,.png', style: { display: 'none' }, onChange: pick(key) })); };

    const s2 = h('div', { style: { display: 'flex', flexDirection: 'column', gap: 20 } },
      h('div', { className: 'ni-sec' }, h('span', { style: { fontSize: 14, color: 'var(--text-muted)' } }, t.docsHint),
        h('div', { style: { display: 'flex', flexDirection: 'column', gap: 10 } }, t.docs.map((d) => slot(d[0], d[1], d[2], d[3]))),
        s.tried && reqMissing > 0 && h('span', { role: 'alert', style: { fontSize: 13, color: 'var(--error)', fontWeight: 500 } }, t.missing)),
      h('div', { className: 'ni-sec' }, h('span', { className: 'ni-ov' }, t.other),
        h('div', { className: 'ni-up' },
          h(DS.Input, { dir, label: t.docTitle, placeholder: t.docPh, value: s.docTitle, onChange: (e) => set({ docTitle: e.target.value }) }),
          h(DS.Button, { dir, variant: 'outline', icon: 'CloudUpload', disabled: !s.docTitle.trim(), onClick: () => xRef.current && xRef.current.click() }, t.upload),
          h('input', { ref: xRef, type: 'file', accept: '.pdf,.jpg,.jpeg,.png', style: { display: 'none' }, onChange: (e) => { const f = e.target.files && e.target.files[0], tt = s.docTitle.trim(); if (f && tt) set({ extra: [{ file: f.name, size: f.size, title: tt }, ...s.extra], docTitle: '' }); e.target.value = ''; } })),
        s.extra.length > 0 && h('div', null, s.extra.map((d, i) => h('div', { key: i, className: 'ni-doc' },
          h('span', { className: 'ni-iic', style: { background: 'color-mix(in srgb, var(--success) 14%, transparent)', color: 'var(--success)' } }, h(DS.Icon, { name: 'DocumentText', size: 16 })),
          h('div', { style: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, flex: 1 } }, h('span', { style: { fontWeight: 700, color: 'var(--text-strong)', fontSize: 14 } }, d.title), h('span', { className: 'ec-slot-s' }, h('bdi', { dir: 'ltr', style: { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 } }, d.file), h('span', { style: { whiteSpace: 'nowrap' } }, '· ' + sz(d.size)))),
          h('button', { type: 'button', className: 'ni-del', 'aria-label': t.del, title: t.del, onClick: () => set({ extra: s.extra.filter((_, k) => k !== i) }) }, h(DS.Icon, { name: 'Trash', size: 16 })))))));

    const money = (n) => h('span', { style: { whiteSpace: 'nowrap' } }, h('bdi', { dir: 'ltr' }, kd(n)), ' ' + t.kd);
    const kv = (k, v, style) => h('div', { className: 'ec-kv' }, h('span', null, k), h('b', { style }, v));
    const s3 = h('div', { style: { display: 'flex', flexDirection: 'column', gap: 20 } },
      h('div', { className: 'ec-sum' },
        kv(t.sum.date, h('bdi', { dir: en ? 'ltr' : 'rtl' }, en ? dateV.replace(/\u200F/g, '') : dateV.replace(/\u200F/g, '').split('/').join('\u200F/\u200F'))), kv(t.sum.reason, t.rs[+s.reason] || '—'), kv(t.sum.cancel, t.inv(cancelN)), kv(t.sum.docs, t.files(nDocs)),
        kv(t.sum.owed, money(owed), owed ? { color: 'var(--error)' } : null), kv(t.sum.deposit, money(dep))),
      h('div', { className: 'ni-sec' }, h('div', { className: 'ni-g2' }, h(DS.Select, { dir, label: t.dep, value: s.dep, onChange: (e) => set({ dep: e && e.target ? e.target.value : e }), options: t.depOpts.map((r, i) => ({ value: String(i), label: r })) }),
        s.dep === '2' ? h(DS.Input, { dir, label: t.partAmt, value: partV, placeholder: '0.000', onChange: (e) => set({ part: e.target.value.replace(/[^0-9.]/g, '') }), suffix: t.kd, inputMode: 'decimal', 'data-amt': '1', error: partBad ? t.partErr : '', hint: partBad ? '' : t.partHint(kd(dep)) }) : h('div')),
        h('div', { className: 'ec-sum' }, applied > 0 && kv(t.sum.applied, money(applied)), retained > 0 && kv(t.sum.retained, money(retained)), kv(t.sum.refund, money(refundAmt), refundAmt ? { color: 'var(--success)' } : { color: 'var(--text-muted)' }), kv(t.sum.after, money(after), { fontSize: 16, color: after ? 'var(--error)' : 'var(--success)' }))),
      h('div', { className: 'ec-confirm' }, h(DS.Checkbox, { id: 'ec-ok', checked: s.ok, onChange: () => set({ ok: !s.ok }), label: t.confirm(c.no) })));

    const foot = h('div', { className: 'ni-foot ec-foot' },
      h('div', null, s.step > 0 ? h(DS.Button, { dir, variant: 'ghost', icon: en ? 'ArrowBack' : 'ArrowForward', onClick: () => set({ step: s.step - 1, tried: false }) }, t.back) : h(DS.Button, { dir, variant: 'ghost', onClick: close }, t.cancel)),
      h('div', null, s.step < 2 ? h(DS.Button, { dir, variant: 'primary', onClick: next }, t.next)
        : h(DS.Button, { dir, variant: 'primary', icon: 'Ban', className: 'ec-danger', disabled: !s.ok || partBad || (s.dep === '2' && partV === ''), loading: s.busy, onClick: finish }, t.end)));

    const body = h('div', { className: 'ni ec', dir, 'data-ni-device': String(props.device || 'desktop').toLowerCase(), style: { display: 'flex', flexDirection: 'column', gap: 24 } },
      steps, [s1, s2, s3][s.step], foot);
    return h(DS.Modal, { open: true, title: t.title, width: 640, onClose: close, dir }, body);
  }
  window.WarbaEndContract = WarbaEndContract;
})();
