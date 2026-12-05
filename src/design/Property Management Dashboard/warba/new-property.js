/* WarbaNewProperty — "New property" modal. Props: open, onClose, onCreate(data), lang ('ar'|'en'), device */
(function () {
  const CSS = `.np-sec{display:flex;flex-direction:column;gap:14px}.np-sec+.np-sec{padding-top:20px;border-top:1px solid var(--border-hairline)}
.np-ov{font-size:12px;font-weight:700;color:var(--text-muted)}
.np-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 16px}.np-g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 16px}
.np-g2>*,.np-g3>*{min-width:0}.np input,.np textarea{box-sizing:border-box;max-width:100%}.np select{padding-inline-start:12px!important;padding-inline-end:36px!important}
.np[data-np-device="mobile"] .np-g2,.np[data-np-device="mobile"] .np-g3{grid-template-columns:minmax(0,1fr)}
.np-addr{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,.7fr) minmax(0,1.2fr) minmax(0,1fr) minmax(0,.8fr);gap:14px 12px}.np-addr>*{min-width:0}
.np[data-np-device="tablet"] .np-addr{grid-template-columns:repeat(4,minmax(0,1fr))}.np[data-np-device="tablet"] .np-addr .a{grid-column:1/-1}
.np[data-np-device="mobile"] .np-addr{grid-template-columns:repeat(2,minmax(0,1fr))}.np[data-np-device="mobile"] .np-addr .a{grid-column:1/-1}
.np input[data-ltr]{direction:ltr;text-align:left}.np input[data-rtl]{direction:rtl}
.np-types{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.np[data-np-device="mobile"] .np-types{grid-template-columns:minmax(0,1fr)}
.np-type{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding:16px;padding-inline-end:44px;border:1px solid var(--border-hairline);border-radius:12px;background:var(--surface-card);color:inherit;font:inherit;text-align:start;cursor:pointer;transition:border-color .15s cubic-bezier(.2,0,0,1),background .15s cubic-bezier(.2,0,0,1)}
.np-type:hover{border-color:var(--border-strong)}
.np-type:focus-visible{outline:none;box-shadow:0 0 0 3px var(--ring-focus)}
.np-type[aria-checked="true"]{border:2px solid var(--accent);padding:15px;padding-inline-end:43px;background:color-mix(in srgb,var(--accent-soft) 45%,var(--surface-card))}
.np-type .ic{display:flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:10px;background:var(--surface-sunken);color:var(--text-strong)}
.np-type[aria-checked="true"] .ic{background:var(--accent-soft);color:var(--accent-press)}
.np-type b{font-size:15px;color:var(--text-strong)}.np-type span.d{font-size:12px;color:var(--text-muted);line-height:1.55}
.np-type .rad,.np-type .tick{position:absolute;top:12px;inset-inline-end:12px;width:22px;height:22px;border-radius:50%;box-sizing:border-box}
.np-type .rad{border:1.5px solid var(--border-strong)}
.np-type .tick{display:flex;align-items:center;justify-content:center;background:var(--accent);color:#fff}
.np-sum{display:flex;flex-wrap:wrap;gap:10px 28px;padding:14px 16px;border-radius:12px;background:var(--surface-sunken)}
.np-sum>div{display:flex;flex-direction:column;gap:2px}.np-sum span{font-size:12px;color:var(--text-muted)}.np-sum b{font-size:16px;font-weight:800;color:var(--text-strong);font-variant-numeric:tabular-nums}
.np-up{display:flex;align-items:flex-end;gap:10px}.np-up>:first-child{flex:1;min-width:0}.np-up button{height:44px!important;flex-shrink:0}
.np-doc{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--border-hairline)}.np-doc:last-child{border-bottom:0}
.np-iic{display:flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:9px;background:var(--accent-soft);color:var(--accent);flex-shrink:0}
.np-del{display:flex;align-items:center;justify-content:center;width:32px;height:32px;border:0;border-radius:8px;background:transparent;color:var(--text-muted);cursor:pointer}.np-del:hover{background:var(--error-tint);color:var(--error)}
.np-foot{display:flex;align-items:center;justify-content:flex-end;gap:10px;margin:0 -22px -22px;padding:16px 22px;border-top:1px solid var(--border-hairline);background:var(--bg-raised);position:sticky;bottom:-22px}
.np-foot .hint{flex:1;min-width:0;margin-inline-end:auto;font-size:12px;color:var(--text-muted)}
.np[data-np-device="mobile"] .np-foot{flex-wrap:wrap}.np[data-np-device="mobile"] .np-foot .hint{flex-basis:100%}.np[data-np-device="mobile"] .np-foot>button{flex:1;justify-content:center}
@keyframes npSheetUp{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}
[role="dialog"]:has(.np[data-np-device="mobile"]){align-items:flex-end!important;padding:0!important}
[role="dialog"]:has(.np[data-np-device="mobile"])>div{width:100%!important;max-width:390px!important;border-radius:20px 20px 0 0!important;max-height:92vh!important;animation:npSheetUp .28s cubic-bezier(.2,0,0,1)!important}
[role="dialog"]:has(.np)>div>div:nth-child(2){overflow-x:hidden}`;
  const T = {
    ar: { title: 'عقار جديد', secType: 'نوع العقار', secInfo: 'بيانات العقار', nameAr: 'اسم العقار (عربي)', nameEn: 'اسم العقار (إنجليزي)', nameArPh: 'مثال: خيطان ١٣', nameEnPh: 'e.g. Khaitan 13', offAr: 'الاسم الرسمي (عربي)', offEn: 'الاسم الرسمي (إنجليزي)', offArPh: 'خالد علي بصفتي وكيلاً عن عبدالله محمد خالد بموجب توكيل', offEnPh: 'Khaled Ali, as attorney for Abdullah Mohammed Khaled under a power of attorney', offHint: 'كما سيظهر في العقود، إذا لم يتم تعبئة هذه الخانة سيتم استخدام اسم المالك',
      secLoc: 'العنوان', gov: 'المحافظة', govPh: 'اختر المحافظة', area: 'المنطقة', areaPh: 'اختر المنطقة', addrAr: 'العنوان (عربي)', addrEn: 'العنوان (إنجليزي)', addrArPh: 'القطعة، الشارع، الجادة، رقم المبنى', addrEnPh: 'Block, street, avenue, building no.', block: 'القطعة', street: 'الشارع', avenue: 'الجادة', plot: 'رقم المبنى', paci: 'الرقم الآلي للعنوان', paciHint: 'من الهيئة العامة للمعلومات المدنية',
      secUnits: 'الوحدات', floors: 'عدد الأدوار', units: 'عدد الوحدات', basement: 'السرداب', parking: 'مواقف السيارات', sumUnits: 'إجمالي الوحدات', sumFloors: 'الأدوار',
      secDocs: 'المستندات', docTitle: 'عنوان المستند', docPh: 'مثال: وثيقة الملكية', upload: 'رفع', none: 'لم يتم رفع أي مستندات بعد.', del: 'حذف',
      close: 'إلغاء', create: 'إضافة العقار', hint: 'يمكنك إضافة الأدوار والوحدات من صفحة تفاصيل العقار بعد إنشائه.', req: 'الحقول المعلّمة بـ * مطلوبة.', yes: 'نعم', no: 'لا' },
    en: { title: 'New property', secType: 'PROPERTY TYPE', secInfo: 'PROPERTY DETAILS', nameAr: 'Property name (Arabic)', nameEn: 'Property name (English)', nameArPh: 'مثال: خيطان ١٣', nameEnPh: 'e.g. Khaitan 13', offAr: 'Official name (Arabic)', offEn: 'Official name (English)', offArPh: 'خالد علي بصفتي وكيلاً عن عبدالله محمد خالد بموجب توكيل', offEnPh: 'Khaled Ali, as attorney for Abdullah Mohammed Khaled under a power of attorney', offHint: "As it will appear on contracts. If left empty, the owner's name will be used.",
      secLoc: 'ADDRESS', gov: 'Governorate', govPh: 'Select a governorate', area: 'Area', areaPh: 'Select an area', addrAr: 'Address (Arabic)', addrEn: 'Address (English)', addrArPh: 'القطعة، الشارع، الجادة، رقم المبنى', addrEnPh: 'Block, street, avenue, building no.', block: 'Block', street: 'Street', avenue: 'Avenue', plot: 'Building no.', paci: 'PACI address number', paciHint: 'From the Public Authority for Civil Information',
      secUnits: 'UNITS', floors: 'Number of floors', units: 'Number of units', basement: 'Basement', parking: 'Parking spaces', sumUnits: 'Total units', sumFloors: 'Floors',
      secDocs: 'DOCUMENTS', docTitle: 'Document title', docPh: 'e.g. Ownership deed', upload: 'Upload', none: 'No documents uploaded yet.', del: 'Delete',
      close: 'Cancel', create: 'Add property', hint: 'You can add floors and units from the property details page after it is created.', req: 'Fields marked * are required.', yes: 'Yes', no: 'No' },
  };
  const TYPES = [['res', 'Home', 'سكني', 'Residential', 'شقق وبنايات سكنية', 'Apartment buildings'], ['com', 'Business', 'تجاري', 'Commercial', 'محلات ومكاتب', 'Shops and offices'], ['ind', 'factory', 'صناعي', 'Industrial', 'مخازن وورش', 'Warehouses and workshops']];
  const GOV = [['cap', 'العاصمة', 'Capital'], ['haw', 'حولي', 'Hawalli'], ['far', 'الفروانية', 'Farwaniya'], ['ahm', 'الأحمدي', 'Ahmadi'], ['jah', 'الجهراء', 'Jahra'], ['mub', 'مبارك الكبير', 'Mubarak Al-Kabeer']];
  const AREAS = [['sharq', 'شرق', 'Sharq'], ['khaitan', 'خيطان', 'Khaitan'], ['shuwaikh', 'الشويخ', 'Shuwaikh'], ['farwaniya', 'الفروانية', 'Farwaniya'], ['salmiya', 'السالمية', 'Salmiya'], ['hawalli', 'حولي', 'Hawalli'], ['jabriya', 'الجابرية', 'Jabriya'], ['mangaf', 'المنقف', 'Mangaf'], ['fintas', 'الفنطاس', 'Fintas'], ['mahboula', 'المهبولة', 'Mahboula']];
  const FACTORY = '<path d="M3 20.5V10.5l5 3v-3l5 3v-3l5 3V4.5h3v16H3Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M7 17h2M11 17h2M15 17h2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>';
  const sz = (n) => n >= 1e6 ? (n / 1048576).toFixed(1) + ' MB' : Math.round(n / 1024) + ' KB';
  const EMPTY = { type: 'res', nameAr: '', nameEn: '', offAr: '', offEn: '', gov: '', area: '', addrAr: '', addrEn: '', paci: '', floors: '', units: '', basement: false, parking: '', docs: [], docTitle: '' };

  function WarbaNewProperty(props) {
    const h = React.createElement, DS = window.WarbaDesignSystem_e413fa;
    const en = props.lang === 'en' || props.lang === 'English (LTR)', t = T[en ? 'en' : 'ar'], dir = en ? 'ltr' : 'rtl';
    const [s, setS] = React.useState(EMPTY); const set = (p) => setS((o) => ({ ...o, ...p }));
    const fileRef = React.useRef();
    React.useEffect(() => { if (!document.getElementById('np-css')) { const el = document.createElement('style'); el.id = 'np-css'; el.textContent = CSS; document.head.appendChild(el); } }, []);
    React.useEffect(() => { if (!props.open) return; const k = (e) => { if (e.key === 'Escape') close(); }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, [props.open]);
    if (!props.open) return null;
    const int = (v) => v.replace(/[^0-9]/g, '').slice(0, 4);
    const close = () => { setS(EMPTY); props.onClose && props.onClose(); };
    const units = parseInt(s.units, 10) || 0, floors = parseInt(s.floors, 10) || 0;
    const ok = s.nameAr.trim() && s.area;
    const create = () => { props.onCreate && props.onCreate({ ...s, units, floors }); close(); };
    const In = (p) => h(DS.Input, { dir, ...p });
    const body = h('div', { className: 'np', dir, 'data-np-device': String(props.device || 'desktop').toLowerCase(), style: { display: 'flex', flexDirection: 'column', gap: 24 } },
      h('div', { className: 'np-sec' }, h('span', { className: 'np-ov' }, t.secType),
        h('div', { className: 'np-types', role: 'radiogroup', 'aria-label': t.secType }, TYPES.map((x) => h('button', { key: x[0], type: 'button', role: 'radio', 'aria-checked': s.type === x[0], className: 'np-type', onClick: () => set({ type: x[0] }) },
          s.type === x[0] ? h('span', { className: 'tick' }, h(DS.Icon, { name: 'Checkmark', size: 14 })) : h('span', { className: 'rad' }),
          h('span', { className: 'ic' }, x[1] === 'factory' ? h('svg', { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true', dangerouslySetInnerHTML: { __html: FACTORY } }) : h(DS.Icon, { name: x[1], size: 22 })),
          h('span', { style: { display: 'flex', flexDirection: 'column', gap: 2 } }, h('b', null, en ? x[3] : x[2]), h('span', { className: 'd' }, en ? x[5] : x[4])))))),
      h('div', { className: 'np-sec' }, h('span', { className: 'np-ov' }, t.secInfo),
        h('div', { className: 'np-g2' },
          In({ label: t.nameAr, placeholder: t.nameArPh, value: s.nameAr, onChange: (e) => set({ nameAr: e.target.value }), required: true, 'data-rtl': '1' }),
          In({ label: t.nameEn, placeholder: t.nameEnPh, value: s.nameEn, onChange: (e) => set({ nameEn: e.target.value }), 'data-ltr': '1' }),
          In({ label: t.offAr, placeholder: t.offArPh, hint: t.offHint, value: s.offAr, onChange: (e) => set({ offAr: e.target.value }), 'data-rtl': '1' }),
          In({ label: t.offEn, placeholder: t.offEnPh, hint: t.offHint, value: s.offEn, onChange: (e) => set({ offEn: e.target.value }), 'data-ltr': '1' }))),
      h('div', { className: 'np-sec' }, h('span', { className: 'np-ov' }, t.secLoc),
        h('div', { className: 'np-g2' },
          h(DS.Select, { dir, label: t.area, placeholder: t.areaPh, required: true, value: s.area, options: AREAS.map((a) => ({ value: a[0], label: en ? a[2] : a[1] })), onChange: (e) => set({ area: e.target.value }) }),
          In({ label: t.paci, hint: t.paciHint, value: s.paci, inputMode: 'numeric', maxLength: 8, onChange: (e) => set({ paci: e.target.value.replace(/[^0-9]/g, '').slice(0, 8) }), 'data-ltr': '1' })),
        h('div', { className: 'np-g2' },
          In({ label: t.addrAr, placeholder: t.addrArPh, value: s.addrAr, onChange: (e) => set({ addrAr: e.target.value }), 'data-rtl': '1' }),
          In({ label: t.addrEn, placeholder: t.addrEnPh, value: s.addrEn, onChange: (e) => set({ addrEn: e.target.value }), 'data-ltr': '1' })),),
      h('div', { className: 'np-sec' }, h('span', { className: 'np-ov' }, t.secDocs),
        h('div', { className: 'np-up' },
          In({ label: t.docTitle, placeholder: t.docPh, value: s.docTitle, onChange: (e) => set({ docTitle: e.target.value }) }),
          h(DS.Button, { dir, variant: 'outline', icon: 'CloudUpload', onClick: () => fileRef.current && fileRef.current.click() }, t.upload),
          h('input', { ref: fileRef, type: 'file', accept: '.pdf,.jpg,.jpeg,.png', style: { display: 'none' }, onChange: (e) => { const f = e.target.files && e.target.files[0]; if (f) set({ docs: [{ file: f.name, size: f.size, title: s.docTitle.trim() || f.name.replace(/\.[^.]+$/, '') }, ...s.docs], docTitle: '' }); e.target.value = ''; } })),
        s.docs.length ? h('div', null, s.docs.map((d, i) => h('div', { key: i, className: 'np-doc' },
          h('span', { className: 'np-iic' }, h(DS.Icon, { name: 'DocumentText', size: 16 })),
          h('div', { style: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, flex: 1 } }, h('span', { style: { fontWeight: 700, color: 'var(--text-strong)', fontSize: 14 } }, d.title), h('span', { style: { display: 'flex', gap: 6, fontSize: 12, color: 'var(--text-muted)', minWidth: 0 } }, h('bdi', { dir: 'ltr', style: { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 } }, d.file), h('span', { style: { whiteSpace: 'nowrap' } }, '· ' + sz(d.size)))),
          h('button', { type: 'button', className: 'np-del', 'aria-label': t.del, title: t.del, onClick: () => set({ docs: s.docs.filter((_, k) => k !== i) }) }, h(DS.Icon, { name: 'Trash', size: 16 })))))
          : h('div', { style: { padding: '4px 0 8px', fontSize: 14, color: 'var(--text-muted)' } }, t.none)),
      h('div', { className: 'np-foot' },
        h('span', { className: 'hint' }, ok ? t.hint : t.req),
        h(DS.Button, { dir, variant: 'ghost', onClick: close }, t.close),
        h(DS.Button, { dir, variant: 'primary', disabled: !ok, onClick: create }, t.create)));
    return h(DS.Modal, { open: true, title: t.title, width: 820, onClose: close, dir }, body);
  }
  window.WarbaNewProperty = WarbaNewProperty;
})();
