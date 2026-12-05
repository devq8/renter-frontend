/* WarbaEndContract — 5-step "End contract" modal: date (+ waiver form download), meter readings (+ optional photos, usage invoices), invoices decision (keep / cancel), deposit settlement, summary.
   Props: open, onClose, onDone(data), lang ('ar'|'en'), device, contract: { no, tenant, unit, owed, owedN, net, deposit, endTxt, todayTxt, overdue?: [{title,due,late,amt}], meters?: [{k,name,icon,unit,no,prev}] } */
(function () {
  const NI_CSS = `.ni-sec{display:flex;flex-direction:column;gap:14px}.ni-sec+.ni-sec{padding-top:20px;border-top:1px solid var(--border-hairline)}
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
.ec input[data-date]{direction:rtl;text-align:right;letter-spacing:.02em}.ec[dir="ltr"] input[data-date]{direction:ltr;text-align:left}.ec input[data-amt]{direction:ltr;text-align:right;font-variant-numeric:tabular-nums}.ec[dir="ltr"] input[data-amt]{text-align:left}
.ec-body{display:flex;flex-direction:column;gap:18px}
.ec-foot{justify-content:space-between!important;flex-wrap:nowrap!important}.ec-foot>*{flex:0 0 auto!important;width:auto!important}
.ni[data-ni-device="mobile"] .ec-foot>*{flex:1 1 0!important}
.ec-form{display:flex;align-items:center;gap:12px;padding:14px 16px;border:1px solid var(--border-hairline);border-radius:12px;background:var(--surface-sunken)}
.ec-form-b{display:flex;flex-direction:column;gap:2px;flex:1;min-width:0}.ec-form-b b{font-size:14px;color:var(--text-strong)}.ec-form-b span{font-size:12px;color:var(--text-muted);line-height:1.5}
.ni[data-ni-device="mobile"] .ec-form{flex-wrap:wrap}.ni[data-ni-device="mobile"] .ec-form>button{width:100%;justify-content:center}
.ec-meter{display:flex;flex-direction:column;gap:14px;padding:14px 16px;border:1px solid var(--border-hairline);border-radius:12px;background:var(--surface-card)}.ec-meter[data-err="true"]{border-color:color-mix(in srgb,var(--error) 45%,transparent)}
.ec-meter-h{display:flex;align-items:center;gap:10px}.ec-meter-h b{font-size:14px;color:var(--text-strong)}.ec-meter-no{margin-inline-start:auto;font-size:12px;color:var(--text-muted)}
.ec-ro{display:flex;flex-direction:column;justify-content:flex-end;gap:6px;padding-bottom:10px}.ec-ro span{font-size:13px;color:var(--text-muted)}.ec-ro b{font-size:15px;color:var(--text-strong)}
.ni[data-ni-device="mobile"] .ec-ro{padding-bottom:0;flex-direction:row;justify-content:space-between}
.ec-mv{display:flex;flex-direction:column;align-items:flex-end;gap:2px}
.ec-od{display:flex;flex-direction:column;border:1px solid var(--border-hairline);border-radius:12px;overflow:hidden}
.ec-od-r{display:flex;align-items:center;gap:12px;padding:12px 14px;border-bottom:1px solid var(--border-hairline);font-size:14px}.ec-od-r:last-child{border-bottom:0}
.ec-od-b{display:flex;flex-direction:column;gap:2px;flex:1;min-width:0}.ec-od-b b{color:var(--text-strong)}.ec-od-b span{font-size:12px;color:var(--text-muted)}
.ec-od-t{justify-content:space-between;background:var(--surface-sunken)}.ec-od-t b{color:var(--text-strong)}
.ec input[data-amt]{direction:ltr}
.ec-minv{display:flex;align-items:center;flex-wrap:wrap;gap:6px 8px;padding:10px 12px;border-radius:10px;font-size:13px;background:var(--surface-sunken);color:var(--text-muted)}.ec-minv[data-on="true"]{background:var(--accent-soft);color:var(--accent-press);font-weight:600}.ec-minv small{margin-inline-start:auto;font-weight:400;font-size:12px;color:var(--text-muted)}
.ec-mm{gap:12px;padding:12px 14px}.ec-mno{font-size:12px;color:var(--text-muted)}
.ec-phb{margin-inline-start:auto;display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 10px;border:1px solid var(--border-hairline);border-radius:8px;background:transparent;color:var(--text-muted);font:inherit;font-size:12px;cursor:pointer}.ec-phb:hover{color:var(--accent-press);border-color:var(--accent)}
.ec-mg{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr) minmax(0,1.1fr) minmax(0,1fr);gap:12px;align-items:start}.ni[data-ni-device="mobile"] .ec-mg{grid-template-columns:repeat(2,minmax(0,1fr))}
.ec-c{display:flex;flex-direction:column;gap:4px;min-width:0}.ec-cl{font-size:13px;font-weight:500;color:var(--text-strong);line-height:20px;margin-bottom:4px}.ec-c b{font-size:14px;color:var(--text-strong);white-space:nowrap}.ec-c small{font-size:12px;color:var(--text-muted)}
.ec-mw{display:flex;gap:8px;align-items:flex-start;padding:8px 12px;border-radius:10px;font-size:12.5px;line-height:1.6;background:color-mix(in srgb,var(--warning) 14%,transparent);color:#9A6A14}
.ec-minv .ec-fee-n{flex-basis:100%;margin-inline-start:0;font-weight:500;color:var(--accent-press)}
.ec-fee{display:flex;flex-direction:column;gap:8px;padding-top:12px;border-top:1px dashed var(--border-hairline)}
.ec-ph{display:flex;align-items:center;gap:10px;padding-top:12px;border-top:1px dashed var(--border-hairline)}.ec-ph-l{display:flex;align-items:center;gap:8px;flex:1;font-size:13px;font-weight:600;color:var(--text-body)}
.ec-decs{display:flex;flex-direction:column;gap:10px}
.ec-dec{position:relative;display:flex;align-items:flex-start;gap:12px;padding:14px 16px;border:1px solid var(--border-hairline);border-radius:12px;background:var(--surface-card);cursor:pointer;transition:border-color .15s,background .15s}
.ec-dec input{position:absolute;opacity:0;pointer-events:none}.ec-dec:has(input:focus-visible){outline:3px solid var(--ring-focus,rgba(189,154,95,.35))}
.ec-dec-r{flex:none;width:18px;height:18px;margin-top:2px;border-radius:50%;border:1.5px solid var(--border-strong);box-sizing:border-box}
.ec-dec[data-on="true"]{border-color:var(--accent);background:var(--accent-soft)}.ec-dec[data-on="true"] .ec-dec-r{border:5px solid var(--accent)}
.ec-dec[data-k="cancel"][data-on="true"]{border-color:color-mix(in srgb,var(--error) 45%,transparent);background:color-mix(in srgb,var(--error) 5%,transparent)}.ec-dec[data-k="cancel"][data-on="true"] .ec-dec-r{border-color:var(--error)}
.ec-dec-b{display:flex;flex-direction:column;gap:3px}.ec-dec-b b{font-size:14px;color:var(--text-strong)}.ec-dec-b span{font-size:13px;line-height:1.55;color:var(--text-muted)}
.ec-err{font-size:13px;color:var(--error);font-weight:500}
.ec-new{display:inline-flex;margin-inline-start:8px;padding:1px 8px;border-radius:999px;font-size:11px;font-weight:700;background:var(--accent-soft);color:var(--accent-press);vertical-align:2px}
.ec-steps .ec-step{min-width:64px}`;
  const T = {
    ar: { title: 'إنهاء العقد', s: ['التاريخ', 'العدادات', 'الفواتير', 'التأمين', 'الملخص'], date: 'تاريخ الإنهاء', datePh: 'يوم/شهر/سنة', dateErr: 'أدخل التاريخ بصيغة يوم/شهر/سنة',
      formT: 'تنازل وإخلاء الوحدة المؤجرة', formD: 'نموذج جاهز بتفاصيل هذا العقد، للطباعة والتوقيع من المستأجر.', formBtn: 'تنزيل النموذج',
      mHint: 'أدخل قراءة كل عداد يوم الإخلاء. تصدر فاتورة بالاستهلاك لكل عداد، وتُضاف إليها رسوم البلدية إن وُجدت.', mAvg: 'متوسط الاستهلاك', perDay: 'يوم', per30: 'كل 30 يوماً', mOn: 'في', mRes: (u, un, a) => ['الاستهلاك ', u, ' ' + un + ' · فاتورة ', a, ' د.ك'], feeAdd: (a, n) => 'تُضاف رسوم البلدية (' + a + ' د.ك) إلى فاتورة استهلاك ' + n, feeOnly: (a, n) => 'تصدر فاتورة ' + n + ' برسوم البلدية فقط (' + a + ' د.ك)', wHi: (u, k, e, un) => 'الاستهلاك أعلى من المعتاد: ' + u + ' ' + un + '، أي نحو ' + k + ' ضعف المعتاد (' + e + ' ' + un + '). تحقق من القراءة.', wLo: (u, e, un) => 'الاستهلاك أقل من المعتاد: ' + u + ' ' + un + ' بينما المعتاد نحو ' + e + ' ' + un + '. تحقق من القراءة.', mNew: 'القراءة الجديدة', mPrev: 'آخر قراءة', mNow: 'القراءة عند الإخلاء', mUse: 'الاستهلاك', mErr: 'يجب ألا تقل عن آخر قراءة', mReq: 'أدخل القراءة', mNo: 'رقم العداد', mRate: (r, u) => 'السعر ' + r + ' د.ك لكل ' + u,
      mInv: (a) => 'ستصدر فاتورة بمبلغ ' + a + ' د.ك وتُرسل للمستأجر', mNoInv: 'لا يوجد استهلاك، لن تصدر فاتورة', mPhoto: 'صورة العداد', upload: 'رفع', opt: 'اختياري', del: 'حذف',
      meters: [['elec', 'عداد الكهرباء', 'Flash', 'ك.و.س', 0.005, 'ك.و.س'], ['water', 'عداد الماء', 'Water', 'م³', 0.44, 'م³']], mInvT: (n) => 'فاتورة ' + n + ' · الإخلاء', feeT: 'رسوم البلدية', feeD: 'أدخل مبلغ رسوم البلدية المستحقة على الوحدة حتى يوم الإخلاء، إن وُجدت.', feeAmt: 'المبلغ', feeInv: 'رسوم البلدية · الإخلاء', feeNone: 'لا توجد رسوم',
      secInv: 'فواتير العقد', invHint: 'هذه كل الفواتير غير المدفوعة على العقد، ومعها فواتير العدادات من الخطوة السابقة.', invNone: 'لا توجد فواتير غير مدفوعة على هذا العقد.', invTot: 'الإجمالي', newTag: 'جديدة',
      rentOf: (m) => 'إيجار · ' + m, dueOn: (d) => 'استحقت في ' + d, late: (n) => 'متأخرة ' + n + ' يوماً', dueNow: 'تُرسل للمستأجر الآن',
      decQ: 'ماذا تريد أن تفعل بهذه الفواتير؟', decKeep: 'إبقاؤها للدفع لاحقاً', decKeepD: 'تبقى الفواتير مستحقة على المستأجر، ويبقى رابط الدفع صالحاً ويمكنه الدفع في أي وقت.', decCancel: 'إلغاء الفواتير', decCancelD: 'تُلغى كل الفواتير أعلاه ولا تُحتسب على المستأجر.', decErr: 'اختر ماذا تريد أن تفعل بالفواتير',
      cancelOk: (n, a) => 'أؤكد إلغاء ' + n + ' بمبلغ ' + a + ' د.ك. لا يمكن التراجع عن هذا الإجراء.', cancelErr: 'أكّد إلغاء الفواتير للمتابعة',
      dep: 'تسوية مبلغ التأمين', depHint: 'اختر ماذا تريد أن تفعل بمبلغ التأمين.', depOpts: ['استرداد كامل للمستأجر', 'خصم من الرصيد المستحق واسترداد الباقي', 'استرداد جزئي', 'مصادرة التأمين'], partAmt: 'المبلغ المسترد', partErr: 'لا يمكن أن يتجاوز مبلغ التأمين', partHint: (a) => 'من أصل ' + a + ' د.ك',
      sum: { date: 'تاريخ الإنهاء', meters: 'قراءات العدادات', photos: 'صور العدادات', inv: 'الفواتير غير المدفوعة', dec: 'القرار', cancel: 'الفواتير القادمة التي ستُلغى', owed: 'الرصيد المستحق', deposit: 'مبلغ التأمين', depAct: 'تسوية التأمين', after: 'الرصيد بعد التسوية', applied: 'المخصوم من التأمين للرصيد المستحق', retained: 'المحتجز من التأمين', refund: 'المبلغ المسترد للمستأجر' },
      secM: 'العدادات', secI: 'الفواتير', secD: 'التأمين', secC: 'العقد', inv: (n) => n === 0 ? 'لا يوجد' : n === 1 ? 'فاتورة واحدة' : n === 2 ? 'فاتورتان' : n + ' فواتير', files: (n) => n === 0 ? 'لا يوجد' : n === 1 ? 'صورة واحدة' : n === 2 ? 'صورتان' : n + ' صور',
      confirm: (no) => 'أؤكد إنهاء العقد №' + no + '. ستصبح الوحدة شاغرة ولا يمكن التراجع عن هذا الإجراء.', back: 'السابق', next: 'التالي', cancel: 'إلغاء', end: 'إنهاء العقد', kd: 'د.ك',
      mon: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'] },
    en: { title: 'End contract', s: ['Date', 'Meters', 'Invoices', 'Deposit', 'Summary'], date: 'End date', datePh: 'dd/mm/yyyy', dateErr: 'Enter the date as dd/mm/yyyy',
      formT: 'Waiver and vacating of the leased unit', formD: 'A ready form with this contract’s details, to print and have the tenant sign.', formBtn: 'Download form',
      mHint: 'Enter each meter’s reading on the move-out day. One usage invoice is issued for each meter, and the municipality fee is added to it, if any.', mAvg: 'Average consumption', perDay: 'day', per30: 'per 30 days', mOn: 'on', mRes: (u, un, a) => ['Usage ', u, ' ' + un + ' · invoice ', a, ' KD'], feeAdd: (a, n) => 'The municipality fee (' + a + ' KD) is added to the ' + n + ' usage invoice', feeOnly: (a, n) => 'A ' + n + ' invoice is issued for the municipality fee only (' + a + ' KD)', wHi: (u, k, e, un) => 'Usage looks high: ' + u + ' ' + un + ', about ' + k + '× the usual ' + e + ' ' + un + '. Check the reading.', wLo: (u, e, un) => 'Usage looks low: ' + u + ' ' + un + ', while the usual is about ' + e + ' ' + un + '. Check the reading.', mNew: 'New reading', mPrev: 'Last reading', mNow: 'Reading at move-out', mUse: 'Usage', mErr: 'Can’t be less than the last reading', mReq: 'Enter the reading', mNo: 'Meter no.', mRate: (r, u) => 'Rate ' + r + ' KD per ' + u,
      mInv: (a) => 'An invoice of ' + a + ' KD will be issued and sent to the tenant', mNoInv: 'No usage, no invoice will be issued', mPhoto: 'Meter photo', upload: 'Upload', opt: 'Optional', del: 'Delete',
      meters: [['elec', 'Electricity meter', 'Flash', 'kWh', 0.005, 'kWh'], ['water', 'Water meter', 'Water', 'm³', 0.44, 'm³']], mInvT: (n) => n + ' bill · move-out', feeT: 'Municipality fees', feeD: 'Enter the municipality fees due on the unit up to the move-out day, if any.', feeAmt: 'Amount', feeInv: 'Municipality fees · move-out', feeNone: 'No fees',
      secInv: 'CONTRACT INVOICES', invHint: 'These are all unpaid invoices on the contract, plus the meter invoices from the previous step.', invNone: 'This contract has no unpaid invoices.', invTot: 'Total', newTag: 'New',
      rentOf: (m) => 'Rent · ' + m, dueOn: (d) => 'Due ' + d, late: (n) => n + ' days late', dueNow: 'Sent to the tenant now',
      decQ: 'What do you want to do with these invoices?', decKeep: 'Keep them for later payment', decKeepD: 'The invoices stay due. The payment link stays valid and the tenant can pay any time.', decCancel: 'Cancel the invoices', decCancelD: 'All invoices above are cancelled and not charged to the tenant.', decErr: 'Choose what to do with the invoices',
      cancelOk: (n, a) => 'I confirm cancelling ' + n + ' totalling ' + a + ' KD. This can’t be undone.', cancelErr: 'Confirm cancelling the invoices to continue',
      dep: 'Security deposit settlement', depHint: 'Choose what to do with the security deposit.', depOpts: ['Full refund to tenant', 'Deduct from balance, refund the rest', 'Partial refund', 'Forfeit deposit'], partAmt: 'Refund amount', partErr: 'Can’t exceed the deposit amount', partHint: (a) => 'Out of ' + a + ' KD',
      sum: { date: 'End date', meters: 'Meter readings', photos: 'Meter photos', inv: 'Unpaid invoices', dec: 'Decision', cancel: 'Upcoming invoices to be cancelled', owed: 'Outstanding balance', deposit: 'Security deposit', depAct: 'Deposit settlement', after: 'Balance after settlement', applied: 'Deposit applied to balance', retained: 'Deposit retained', refund: 'Refund to tenant' },
      secM: 'METERS', secI: 'INVOICES', secD: 'DEPOSIT', secC: 'CONTRACT', inv: (n) => n === 0 ? 'None' : n === 1 ? '1 invoice' : n + ' invoices', files: (n) => n === 0 ? 'None' : n === 1 ? '1 photo' : n + ' photos',
      confirm: (no) => 'I confirm ending contract №' + no + '. The unit will become vacant and this can’t be undone.', back: 'Back', next: 'Next', cancel: 'Cancel', end: 'End contract', kd: 'KD',
      mon: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] },
  };
  const kd = (n) => Number(n).toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  const sz = (n) => n >= 1e6 ? (n / 1048576).toFixed(1) + ' MB' : Math.round(n / 1024) + ' KB';
  const pd = (s) => { const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec((s || '').replace(/[‏\s]/g, '')); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; };
  const fd = (d) => String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
  const EMPTY = { step: 0, date: null, rd: {}, ph: {}, fee: {}, dec: '', cOk: false, dep: '0', ok: false, tried: false, busy: false };
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);

  function formHtml(c, en, dateTxt, owed, t) {
    const L = en ? { h: 'Waiver and Vacating of the Leased Unit', intro: 'I, the undersigned tenant, confirm that I waive the lease of the unit below and have vacated it and handed it over to the landlord in its condition on the date shown.', k: [['Contract no.', '№' + c.no], ['Tenant', c.tenant], ['Unit', c.unit], ['Contract end date', c.endTxt], ['Vacating date', dateTxt], ['Outstanding balance', kd(owed) + ' KD'], ['Security deposit', kd(c.deposit || 0) + ' KD']], note: 'The tenant remains responsible for any outstanding amounts and utility bills up to the vacating date.', sT: 'Tenant', sL: 'Landlord / management', n: 'Name', sg: 'Signature', d: 'Date', co: 'Warba United Co.' }
      : { h: 'تنازل وإخلاء الوحدة المؤجرة', intro: 'أقر أنا المستأجر الموقّع أدناه بأنني تنازلت عن عقد إيجار الوحدة المبيّنة أدناه، وقمت بإخلائها وتسليمها للمؤجر بحالتها في التاريخ المذكور.', k: [['رقم العقد', '№' + c.no], ['المستأجر', c.tenant], ['الوحدة', c.unit], ['تاريخ انتهاء العقد', c.endTxt], ['تاريخ الإخلاء', dateTxt], ['الرصيد المستحق', kd(owed) + ' د.ك'], ['مبلغ التأمين', kd(c.deposit || 0) + ' د.ك']], note: 'يبقى المستأجر مسؤولاً عن أي مبالغ مستحقة وفواتير خدمات حتى تاريخ الإخلاء.', sT: 'المستأجر', sL: 'المؤجر / الإدارة', n: 'الاسم', sg: 'التوقيع', d: 'التاريخ', co: 'وربة المتحدة العقارية' };
    const rows = L.k.map((r) => '<tr><th>' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>').join('');
    const sig = (who) => '<div class="sig"><b>' + esc(who) + '</b><p>' + L.n + ': ____________________</p><p>' + L.sg + ': ____________________</p><p>' + L.d + ': ____________________</p></div>';
    return '<!DOCTYPE html><html lang="' + (en ? 'en' : 'ar') + '" dir="' + (en ? 'ltr' : 'rtl') + '"><head><meta charset="utf-8"><title>' + esc(L.h) + ' №' + esc(c.no) + '</title><style>body{font-family:"IBM Plex Sans Arabic",Tahoma,Arial,sans-serif;color:#1c1f2a;max-width:720px;margin:40px auto;padding:0 24px;line-height:1.7}h1{font-size:24px;margin:0 0 4px}.co{color:#8a7a5c;font-weight:700;margin-bottom:24px}table{width:100%;border-collapse:collapse;margin:20px 0}th,td{border:1px solid #d9d4ca;padding:10px 12px;text-align:start}th{background:#f4f1eb;width:38%}.note{font-size:14px;color:#555}.sigs{display:flex;gap:32px;margin-top:40px}.sig{flex:1}.sig p{margin:14px 0}@media print{body{margin:0}}</style></head><body><div class="co">' + L.co + '</div><h1>' + esc(L.h) + '</h1><p>' + L.intro + '</p><table>' + rows + '</table><p class="note">' + L.note + '</p><div class="sigs">' + sig(L.sT) + sig(L.sL) + '</div></body></html>';
  }

  function WarbaEndContract(props) {
    const h = React.createElement, DS = window.WarbaDesignSystem_e413fa;
    const en = props.lang === 'en' || props.lang === 'English (LTR)', t = T[en ? 'en' : 'ar'], dir = en ? 'ltr' : 'rtl';
    const [s, setS] = React.useState(EMPTY); const set = (p) => setS((o) => ({ ...o, ...p }));
    const phRefs = React.useRef({}), topRef = React.useRef();
    React.useEffect(() => { ['ni-css', 'ec-css'].forEach((id) => { if (!document.getElementById(id)) { const el = document.createElement('style'); el.id = id; el.textContent = id === 'ni-css' ? NI_CSS : CSS; document.head.appendChild(el); } }); }, []);
    React.useEffect(() => { if (!props.open) return; const k = (e) => { if (e.key === 'Escape') close(); }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, [props.open]);
    React.useEffect(() => { let el = topRef.current && topRef.current.parentElement; while (el && el !== document.body) { const o = getComputedStyle(el).overflowY; if ((o === 'auto' || o === 'scroll') && el.scrollHeight > el.clientHeight) { el.scrollTo({ top: 0, behavior: 'smooth' }); break; } el = el.parentElement; } }, [s.step]);
    if (!props.open) return null;
    const c = props.contract || {};
    const close = () => { setS(EMPTY); props.onClose && props.onClose(); };
    const dateV = s.date != null ? s.date : (c.todayTxt || ''), dObj = pd(dateV), cEnd = pd(c.endTxt), today = pd(c.todayTxt) || new Date();
    const cancelN = dObj && cEnd && dObj < cEnd ? Math.max(0, (cEnd.getFullYear() - dObj.getFullYear()) * 12 + cEnd.getMonth() - dObj.getMonth()) : 0;
    const owed = c.owed || 0, dep = c.deposit || 0, net = c.net || 0;
    const odN = Math.max(0, c.owedN != null ? c.owedN : (net ? Math.round(owed / net) : 0));
    const od = (c.overdue || [...Array(odN).keys()].map((k) => { const due = new Date(today.getFullYear(), today.getMonth() - (odN - 1 - k), 1); return { title: t.rentOf(t.mon[due.getMonth()] + ' ' + due.getFullYear()), due: fd(due), late: Math.max(1, Math.round((today - due) / 864e5)), amt: odN ? owed / odN : 0 }; })).filter((v) => v.amt > 0);
    const seed = (parseInt(String(c.no).replace(/\D/g, ''), 10) || 7) % 97;
    const meters = (c.meters || t.meters.map((m, i) => ({ k: m[0], name: m[1], icon: m[2], unit: m[3], rate: m[4], per: m[5], no: (i ? 'W-' : 'E-') + (40210 + seed * 13 + i * 7), prev: i ? 1180 + seed * 9 : 24650 + seed * 137 }))).map((m) => { const raw = s.rd[m.k] != null ? s.rd[m.k] : '', v = raw === '' ? null : parseFloat(raw); const use = v != null && v >= m.prev ? v - m.prev : null; const feeRaw = s.fee[m.k] != null ? s.fee[m.k] : ''; const isW = /^W|water/i.test(m.k + m.no), avg = m.avg != null ? m.avg : (isW ? 0.6 + (seed % 9) / 10 : 18 + (seed % 12)), days = m.days != null ? m.days : 20 + (seed + (isW ? 7 : 0)) % 25, lastD = new Date((dObj || today).getTime() - days * 864e5); return { ...m, raw, v, bad: v != null && v < m.prev, use, amt: use ? Math.round(use * m.rate * 1000) / 1000 : 0, feeRaw, fee: Math.round((parseFloat(feeRaw) || 0) * 1000) / 1000, avg, days, lastD, exp: avg * days }; }).map((m) => ({ ...m, tot: Math.round((m.amt + m.fee) * 1000) / 1000, short: m.name.replace(/^عداد\s+|\s+meter$/g, '') }));
    const mInv = meters.filter((m) => m.tot > 0).map((m) => ({ title: t.mInvT(m.short), amt: m.tot, isNew: true }));
    const feeN = meters.reduce((a, m) => a + m.fee, 0);
    const allInv = [...od, ...mInv], invTot = allInv.reduce((a, v) => a + v.amt, 0), hasInv = allInv.length > 0;
    const owedEff = s.dec === 'cancel' ? 0 : invTot;
    const photos = Object.keys(s.ph).length;
    const partV = s.part != null ? s.part : '', partN = parseFloat(partV) || 0, partBad = s.dep === '2' && partN > dep;
    const Dd = s.dep === '0' ? 0 : s.dep === '1' ? Math.min(dep, owedEff) : s.dep === '2' ? Math.max(0, dep - Math.min(partN, dep)) : dep;
    const applied = Math.min(Dd, owedEff), retained = Dd - applied, refundAmt = dep - Dd, after = owedEff - applied;
    const valid = [!!dObj, meters.every((m) => m.v != null && !m.bad), !hasInv || (s.dec === 'keep' || (s.dec === 'cancel' && s.cOk)), !partBad && !(s.dep === '2' && partV === ''), s.ok];
    const last = t.s.length - 1;
    const next = () => { if (!valid[s.step]) { set({ tried: true }); return; } set({ step: s.step + 1, tried: false }); };
    const finish = () => { if (!s.ok) return; set({ busy: true }); setTimeout(() => { const d = { date: dateV.replace(/‏/g, ''), meters: meters.map((m) => ({ k: m.k, reading: m.v, invoice: m.amt, fee: m.fee })), invoices: s.dec || 'none', deposit: t.depOpts[+s.dep] }; setS(EMPTY); props.onDone && props.onDone(d); }, 900); };
    const dateShow = (v) => en ? v.replace(/‏/g, '') : v.replace(/‏/g, '').split('/').join('‏/‏');
    const money = (n, st) => h('span', { style: { whiteSpace: 'nowrap', ...(st || {}) } }, h('bdi', { dir: 'ltr' }, kd(n)), ' ' + t.kd);
    const kv = (k, v, style) => h('div', { className: 'ec-kv' }, h('span', null, k), h('b', { style }, v));
    const download = () => { const html = formHtml(c, en, dateV.replace(/‏/g, ''), owed, t); const blob = new Blob(['﻿' + html], { type: 'text/html;charset=utf-8' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = (en ? 'Waiver-and-vacating-' : 'تنازل-وإخلاء-') + c.no + '.html'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); };
    const fileRow = (f, onDel) => h('div', { className: 'ni-doc', style: { padding: '8px 0 0', borderBottom: 0 } },
      h('span', { className: 'ni-iic', style: { background: 'color-mix(in srgb, var(--success) 14%, transparent)', color: 'var(--success)' } }, h(DS.Icon, { name: 'Image', size: 16 })),
      h('div', { style: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, flex: 1 } }, h('span', { style: { fontWeight: 700, color: 'var(--text-strong)', fontSize: 14 } }, f.title), h('span', { style: { display: 'flex', gap: 6, fontSize: 12, color: 'var(--text-muted)', minWidth: 0 } }, h('bdi', { dir: 'ltr', style: { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 } }, f.file), h('span', { style: { whiteSpace: 'nowrap' } }, '· ' + sz(f.size)))),
      h('button', { type: 'button', className: 'ni-del', 'aria-label': t.del, title: t.del, onClick: onDel }, h(DS.Icon, { name: 'Trash', size: 16 })));

    const steps = h('div', { className: 'ec-steps', role: 'list', ref: topRef }, t.s.map((lb, i) => [
      i > 0 && h('div', { key: 'b' + i, className: 'ec-bar', 'data-on': String(s.step >= i) }),
      h('div', { key: 's' + i, className: 'ec-step', role: 'listitem', 'aria-current': s.step === i ? 'step' : undefined, 'data-s': s.step === i ? 'cur' : s.step > i ? 'done' : 'todo' },
        h('span', { className: 'ec-dot' }, s.step > i ? h(DS.Icon, { name: 'Checkmark', size: 16 }) : String(i + 1)), h('span', { className: 'ec-lbl' }, lb))]));

    const strip = h('div', { className: 'ni-strip' }, h('span', { className: 'ni-iic' }, h(DS.Icon, { name: 'DocumentText', size: 16 })),
      h('div', { style: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 } }, h('span', { style: { fontWeight: 700, color: 'var(--text-strong)', fontSize: 14 } }, h('bdi', { dir: 'ltr' }, '№' + c.no), ' · ', c.tenant), h('span', { className: 'ni-meta' }, h('span', null, c.unit))));

    // 1. date + form
    const s1 = h('div', { className: 'ec-body' }, strip,
      h(DS.Input, { dir, label: t.date, value: dateShow(dateV), onChange: (e) => set({ date: e.target.value }), placeholder: t.datePh, inputMode: 'numeric', icon: 'Calendar', 'data-date': '1', required: true, error: s.tried && !dObj ? t.dateErr : '' }),
      h('div', { className: 'ec-form' }, h('span', { className: 'ni-iic' }, h(DS.Icon, { name: 'DocumentText', size: 16 })),
        h('div', { className: 'ec-form-b' }, h('b', null, t.formT), h('span', null, t.formD)),
        h(DS.Button, { dir, variant: 'outline', icon: 'CloudDownload', onClick: download }, t.formBtn)));

    // 2. meters (minimal rows: last reading, average, new reading, municipality fee)
    const fmtN = (x) => (+x.toFixed(x < 10 ? 2 : x < 100 ? 1 : 0)).toLocaleString('en-US');
    const cell = (lb, main, sub) => h('div', { className: 'ec-c' }, h('span', { className: 'ec-cl' }, lb), h('b', null, main), sub && h('small', null, sub));
    const s2 = h('div', { className: 'ec-body' }, h('span', { style: { fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6 } }, t.mHint),
      meters.map((m) => { const f = s.ph[m.k]; const k = m.use != null && m.exp > 0 ? m.use / m.exp : null;
        const warn = m.use != null && m.use > 0 && k != null && (k > 1.5 || k < 0.5) ? (k > 1.5 ? t.wHi(fmtN(m.use), fmtN(k), fmtN(m.exp), m.unit) : t.wLo(fmtN(m.use), fmtN(m.exp), m.unit)) : null;
        return h('div', { key: m.k, className: 'ec-meter ec-mm', 'data-err': String(!!(m.bad || (s.tried && m.v == null))) },
        h('div', { className: 'ec-meter-h' }, h('span', { className: 'ni-iic' }, h(DS.Icon, { name: m.icon, size: 16 })), h('b', null, m.name), h('bdi', { dir: 'ltr', className: 'ec-mno' }, m.no),
          h('button', { type: 'button', className: 'ec-phb', title: t.mPhoto, 'aria-label': t.mPhoto, onClick: () => phRefs.current[m.k] && phRefs.current[m.k].click() }, h(DS.Icon, { name: f ? 'CheckmarkCircle' : 'CloudUpload', size: 16 }), h('span', null, t.mPhoto)),
          h('input', { ref: (el) => { phRefs.current[m.k] = el; }, type: 'file', accept: '.jpg,.jpeg,.png,.pdf', style: { display: 'none' }, onChange: (e) => { const fl = e.target.files && e.target.files[0]; if (fl) set({ ph: { ...s.ph, [m.k]: { file: fl.name, size: fl.size, title: t.mPhoto + ' · ' + m.name } } }); e.target.value = ''; } })),
        h('div', { className: 'ec-mg' },
          cell(t.mPrev, h('span', null, h('bdi', { dir: 'ltr' }, m.prev.toLocaleString('en-US')), ' ' + m.unit), t.mOn + ' ' + fd(m.lastD)),
          cell(t.mAvg, h('span', null, h('bdi', { dir: 'ltr' }, fmtN(m.avg)), ' ' + m.unit + ' / ' + t.perDay), h('span', null, '≈ ', h('bdi', { dir: 'ltr' }, fmtN(Math.round(m.avg * 30))), ' ' + m.unit + ' ' + t.per30)),
          h(DS.Input, { dir, label: t.mNew, value: m.raw, placeholder: '0', inputMode: 'decimal', 'data-amt': '1', suffix: m.unit, required: true, onChange: (e) => set({ rd: { ...s.rd, [m.k]: e.target.value.replace(/[^0-9.]/g, '') } }), error: m.bad ? t.mErr : (s.tried && m.v == null ? t.mReq : '') }),
          h(DS.Input, { dir, label: t.feeT, value: m.feeRaw, placeholder: '0.000', inputMode: 'decimal', 'data-amt': '1', suffix: t.kd, onChange: (e) => set({ fee: { ...s.fee, [m.k]: e.target.value.replace(/[^0-9.]/g, '') } }) })),
        warn && h('div', { className: 'ec-mw', role: 'status' }, h(DS.Icon, { name: 'Flag', size: 14 }), h('span', null, warn)),
        (m.v != null && !m.bad || m.fee > 0) && h('div', { className: 'ec-minv', 'data-on': String(m.tot > 0) }, h(DS.Icon, { name: m.tot > 0 ? 'Receipt' : 'CheckmarkCircle', size: 16 }),
          h('span', null, m.v != null && !m.bad ? (m.tot > 0 ? t.mRes(h('bdi', { key: 'u', dir: 'ltr' }, (m.use || 0).toLocaleString('en-US')), m.unit, h('bdi', { key: 'a', dir: 'ltr' }, kd(m.tot))) : t.mNoInv) : t.feeOnly(kd(m.fee), m.short)),
          m.v != null && !m.bad && m.fee > 0 && h('small', { className: 'ec-fee-n' }, t.feeAdd(kd(m.fee), m.short))),
        f && fileRow(f, () => { const n = { ...s.ph }; delete n[m.k]; set({ ph: n }); })); }));

    // 3. invoices + decision
    const decOpt = (k, lb, d) => h('label', { className: 'ec-dec', 'data-on': String(s.dec === k), 'data-k': k },
      h('input', { type: 'radio', name: 'ec-dec', checked: s.dec === k, onChange: () => set({ dec: k, cOk: false }) }), h('span', { className: 'ec-dec-r' }),
      h('span', { className: 'ec-dec-b' }, h('b', null, lb), h('span', null, d)));
    const s3 = h('div', { className: 'ec-body' },
      h('div', { className: 'ni-sec' }, h('span', { className: 'ni-ov' }, t.secInv), hasInv && h('span', { style: { fontSize: 13, color: 'var(--text-muted)' } }, t.invHint),
        hasInv ? h('div', { className: 'ec-od' }, allInv.map((v, i) => h('div', { key: i, className: 'ec-od-r' },
          h('span', { className: 'ni-iic', style: v.isNew ? null : { background: 'color-mix(in srgb, var(--error) 10%, transparent)', color: 'var(--error)' } }, h(DS.Icon, { name: 'Receipt', size: 16 })),
          h('div', { className: 'ec-od-b' }, h('b', null, v.title, v.isNew && h('span', { className: 'ec-new' }, t.newTag)), h('span', null, v.isNew ? t.dueNow : (en ? t.dueOn(v.due) : t.dueOn(dateShow(v.due))) + ' · ' + t.late(v.late))),
          money(v.amt, { fontWeight: 700, color: v.isNew ? 'var(--text-strong)' : 'var(--error)' }))),
          h('div', { className: 'ec-od-r ec-od-t' }, h('b', null, t.invTot), money(invTot, { fontWeight: 800, color: 'var(--error)' })))
          : h('div', { style: { fontSize: 14, color: 'var(--text-muted)' } }, t.invNone)),
      hasInv && h('div', { className: 'ni-sec' }, h('b', { style: { fontSize: 14, color: 'var(--text-strong)' } }, t.decQ),
        h('div', { className: 'ec-decs', role: 'radiogroup' }, decOpt('keep', t.decKeep, t.decKeepD), decOpt('cancel', t.decCancel, t.decCancelD)),
        s.tried && !s.dec && h('span', { role: 'alert', className: 'ec-err' }, t.decErr),
        s.dec === 'cancel' && h('div', { className: 'ec-confirm' }, h(DS.Checkbox, { id: 'ec-cok', checked: s.cOk, onChange: () => set({ cOk: !s.cOk }), label: t.cancelOk(t.inv(allInv.length), kd(invTot)) })),
        s.dec === 'cancel' && s.tried && !s.cOk && h('span', { role: 'alert', className: 'ec-err' }, t.cancelErr)));

    // 4. deposit
    const s4 = h('div', { className: 'ec-body' },
      h('div', { className: 'ec-sum' }, kv(t.sum.deposit, money(dep)), kv(t.sum.owed, money(owedEff), owedEff ? { color: 'var(--error)' } : null)),
      h('div', { className: 'ni-sec' }, h('span', { style: { fontSize: 13, color: 'var(--text-muted)' } }, t.depHint),
        h('div', { className: 'ni-g2' }, h(DS.Select, { dir, label: t.dep, value: s.dep, onChange: (e) => set({ dep: e && e.target ? e.target.value : e }), options: t.depOpts.map((r, i) => ({ value: String(i), label: r })) }),
          s.dep === '2' ? h(DS.Input, { dir, label: t.partAmt, value: partV, placeholder: '0.000', onChange: (e) => set({ part: e.target.value.replace(/[^0-9.]/g, '') }), suffix: t.kd, inputMode: 'decimal', 'data-amt': '1', error: partBad ? t.partErr : (s.tried && partV === '' ? t.partAmt : ''), hint: partBad ? '' : t.partHint(kd(dep)) }) : h('div')),
        h('div', { className: 'ec-sum' }, applied > 0 && kv(t.sum.applied, money(applied)), retained > 0 && kv(t.sum.retained, money(retained)), kv(t.sum.refund, money(refundAmt), refundAmt ? { color: 'var(--success)' } : { color: 'var(--text-muted)' }), kv(t.sum.after, money(after), { fontSize: 16, color: after ? 'var(--error)' : 'var(--success)' }))));

    // 5. summary
    const grp = (lb, ...rows) => h('div', { className: 'ni-sec' }, h('span', { className: 'ni-ov' }, lb), h('div', { className: 'ec-sum' }, ...rows));
    const s5 = h('div', { className: 'ec-body' },
      grp(t.secC, kv(t.sum.date, h('bdi', { dir: en ? 'ltr' : 'rtl' }, dateShow(dateV))), kv(t.sum.cancel, t.inv(cancelN))),
      grp(t.secM, kv(t.sum.meters, h('span', { className: 'ec-mv' }, meters.map((m) => h('span', { key: m.k }, m.name + ': ', h('bdi', { dir: 'ltr' }, (m.v != null ? m.v : 0).toLocaleString('en-US')), ' ' + m.unit, m.amt > 0 ? ' · ' : '', m.amt > 0 ? money(m.amt) : null)))), kv(t.feeT, feeN > 0 ? h('span', { className: 'ec-mv' }, meters.filter((m) => m.fee > 0).map((m) => h('span', { key: m.k }, m.name + ': ', money(m.fee)))) : t.feeNone), kv(t.sum.photos, t.files(photos))),
      grp(t.secI, kv(t.sum.inv, hasInv ? h('span', null, t.inv(allInv.length), ' · ', money(invTot)) : t.inv(0)), hasInv && kv(t.sum.dec, s.dec === 'cancel' ? t.decCancel : t.decKeep, { color: s.dec === 'cancel' ? 'var(--error)' : 'var(--text-strong)' })),
      grp(t.secD, kv(t.sum.deposit, money(dep)), kv(t.sum.depAct, t.depOpts[+s.dep]), kv(t.sum.refund, money(refundAmt), refundAmt ? { color: 'var(--success)' } : null), kv(t.sum.after, money(after), { fontSize: 16, color: after ? 'var(--error)' : 'var(--success)' })),
      h('div', { className: 'ec-confirm' }, h(DS.Checkbox, { id: 'ec-ok', checked: s.ok, onChange: () => set({ ok: !s.ok }), label: t.confirm(c.no) })));

    const foot = h('div', { className: 'ni-foot ec-foot' },
      s.step > 0 ? h(DS.Button, { dir, variant: 'ghost', icon: en ? 'ArrowBack' : 'ArrowForward', onClick: () => set({ step: s.step - 1, tried: false }) }, t.back) : h(DS.Button, { dir, variant: 'ghost', onClick: close }, t.cancel),
      s.step < last ? h(DS.Button, { dir, variant: 'primary', onClick: next }, t.next)
        : h(DS.Button, { dir, variant: 'primary', icon: 'Ban', className: 'ec-danger', disabled: !s.ok, loading: s.busy, onClick: finish }, t.end));

    const body = h('div', { className: 'ni ec', dir, 'data-ni-device': String(props.device || 'desktop').toLowerCase(), style: { display: 'flex', flexDirection: 'column', gap: 24 } },
      steps, [s1, s2, s3, s4, s5][s.step], foot);
    return h(DS.Modal, { open: true, title: t.title, width: 680, onClose: close, dir }, body);
  }
  window.WarbaEndContract = WarbaEndContract;
})();
