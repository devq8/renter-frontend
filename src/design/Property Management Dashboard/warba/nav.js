/* WarbaNav — universal app header (source of truth: MainAR.dc.html).
   Props: active ('home'|'properties'|'contracts'|'tenants'|'invoices'|'payments'|'meters'), lang ('ar'|'en'),
   theme ('light'|'dark') or dark (bool), device ('desktop'|'tablet'|'mobile'|'phone'; auto if omitted),
   base (path prefix to the warba/ folder, e.g. '' inside warba/, 'warba/' from the project root),
   plan ('Basic'|'Plus'|'Gold' — shown in the profile menu),
   footer (false to suppress the shared page footer, which auto-mounts after the page's <main>). */
(function () {
  const CSS = `.stats [style*="--fs-caption"]{font-size:15px!important;letter-spacing:.02em!important}.stats [style*="font-size: 34px"]{font-size:clamp(24px,2.4vw,38px)!important}.stats [style*="font-size: 34px"]+*,.stats [style*="font-size: 34px"]{min-width:0}.stats [style*="font-size: var(--fs-body);"]{font-size:17px!important}.stats [style*="--fs-body-sm"]{font-size:14.5px!important}.dkpi-h>*:first-child{font-size:15px!important;letter-spacing:.02em!important}.dkpi-s{font-size:14px!important}
.wn{background:var(--surface-card);border-bottom:1px solid var(--border-hairline);box-shadow:var(--shadow-xs);position:relative;z-index:30}
.wn *{box-sizing:border-box}
.wn-in{max-width:1360px;margin:0 auto;padding:0 40px;display:flex;flex-wrap:nowrap;align-items:center;gap:32px;min-height:64px}
.wn a{text-decoration:none}
.wn .wn-logo{display:flex;align-items:center;height:64px;flex-shrink:0}.wn-logo img{height:64px;width:auto;display:block}
.wn-nav{display:flex;flex-wrap:nowrap;gap:28px;flex:1 1 0;min-width:0;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;align-self:stretch;align-items:stretch;overscroll-behavior-x:contain;scroll-behavior:smooth}.wn-nav::-webkit-scrollbar{display:none}.wn-nav>a{flex-shrink:0;white-space:nowrap}
.wn a.wn-link{display:flex;align-items:center;gap:8px;height:64px;padding:0 4px;font-weight:500;color:var(--text-body);border-bottom:2px solid transparent}
.wn a.wn-link:hover{color:var(--text-strong)}
.wn a.wn-link.on{color:var(--camel,#bd9a5f);border-bottom-color:var(--camel,#bd9a5f);font-weight:700}
.wn-icons{display:flex;align-items:center;gap:12px;position:relative;flex-shrink:0}
.wn details{position:relative}.wn summary{list-style:none;cursor:pointer;display:flex;align-items:center}.wn summary::-webkit-details-marker{display:none}
.wn-bell>summary{border-radius:8px}.wn-bell>summary button{pointer-events:none}.wn-bell>summary:hover,.wn-bell[open]>summary{background:var(--accent-soft)}
.wn-badge{position:absolute;top:-4px;right:-6px;min-width:20px;height:20px;padding:0 4px;border-radius:10px;background:#d92d20;color:#fff;font-size:12px;font-weight:700;line-height:1;border:2px solid var(--surface-card);font-variant-numeric:tabular-nums;display:flex;align-items:center;justify-content:center;pointer-events:none}
.wn-av{position:relative;display:flex}.wn-av .wn-badge{top:-4px;right:-6px}[dir="rtl"] .wn-av .wn-badge{right:auto;left:-6px}
.wn-caret.up{transform:rotate(180deg)}.wn-cnt{min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#d92d20;color:#fff;font-size:12px;font-weight:700;line-height:20px;text-align:center;font-variant-numeric:tabular-nums}
.wn-nl{display:flex;flex-direction:column;gap:2px;margin:2px 0 4px;border-radius:8px;background:var(--bg-page)}.wn-nl a.wn-ntf:hover{background:var(--surface-card)}.wn-nl a.wn-all{border-top:1px solid var(--border-hairline);min-height:40px}
.wn-acct>summary{gap:10px;padding:4px;padding-inline-end:10px;border-radius:999px;border:1px solid transparent;transition:background .15s cubic-bezier(.2,0,0,1),border-color .15s}
.wn-acct>summary:hover,.wn-acct[open]>summary{background:var(--bg-page);border-color:var(--border-hairline)}
.wn-name{display:flex;flex-direction:column;line-height:1.3}.wn-name b{font-weight:700;color:var(--text-strong);font-size:14px}.wn-name small{font-size:12px;color:var(--text-muted)}
.wn-caret{display:flex;color:var(--text-muted);transition:transform .2s cubic-bezier(.2,0,0,1)}.wn-acct[open]>summary .wn-caret{transform:rotate(180deg)}
.wn-menu{position:absolute;top:56px;inset-inline-end:0;z-index:10;width:280px;background:var(--surface-card);border:1px solid var(--border-hairline);border-radius:14px;box-shadow:var(--shadow-lg);overflow:hidden;animation:wnIn .18s cubic-bezier(.2,0,0,1)}
.wn-bell .wn-menu{width:360px}
@keyframes wnIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
.wn-mh{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border-bottom:1px solid var(--border-hairline)}.wn-mh>span:first-child{font-weight:700;color:var(--text-strong);font-size:15px}
.wn-new{padding:1px 8px;border-radius:2px;background:var(--error);color:#fff;font-size:11px;font-weight:700}
.wn-g{display:flex;flex-direction:column;gap:2px;padding:6px}.wn-g.bt{border-top:1px solid var(--border-hairline)}
.wn a.wn-ntf{display:flex;align-items:flex-start;gap:12px;padding:12px;border-radius:8px;color:var(--text-body)}.wn a.wn-ntf:hover{background:var(--bg-page)}
.wn-ntf-t{display:flex;flex-direction:column;gap:2px;flex:1;min-width:0}.wn-ntf-t b{font-size:14px;font-weight:700;color:var(--text-strong)}.wn-ntf-t small{font-size:13px;color:var(--text-muted)}
.wn-tile{display:flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:8px;flex-shrink:0}
.wn-tile.err{background:color-mix(in srgb,var(--error) 12%,transparent);color:var(--error)}.wn-tile.warn{background:color-mix(in srgb,var(--warning) 14%,transparent);color:var(--warning)}
.wn-dot{width:8px;height:8px;border-radius:50%;background:var(--camel,#bd9a5f);flex-shrink:0;margin-top:6px}
.wn a.wn-all{display:flex;align-items:center;justify-content:center;min-height:44px;border-top:1px solid var(--border-hairline);font-size:13px;font-weight:700;color:var(--camel,#bd9a5f)}
.wn-prof{display:flex;align-items:center;gap:12px;padding:16px;background:#1c1f2a;position:relative;overflow:hidden}.wn-prof>*{position:relative}.wn-prof::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.16;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'><path d='M24 4 L42 22 L35 29 L24 18 L13 29 L6 22 Z' fill='%23bd9a5f'/><path d='M24 30 L31 37 L24 44 L17 37 Z' fill='%23bd9a5f'/></svg>");background-size:48px 48px;-webkit-mask-image:linear-gradient(to right,transparent 35%,#000);mask-image:linear-gradient(to right,transparent 35%,#000)}[dir="rtl"] .wn-prof::before,.wn-prof:dir(rtl)::before{-webkit-mask-image:linear-gradient(to left,transparent 35%,#000);mask-image:linear-gradient(to left,transparent 35%,#000)}.wn-prof>div{display:flex;flex-direction:column;gap:6px;min-width:0}.wn-prof b{font-weight:700;color:#fff;font-size:15px;line-height:1.2}
.wn-tags{display:flex;flex-wrap:wrap;gap:6px}.wn-tags span{padding:1px 8px;border-radius:2px;font-size:11px;font-weight:700}.wn-tags .t1{border:1px solid rgba(255,255,255,.28);color:#fff}.wn-tags .t2{background:var(--camel,#bd9a5f);color:#1c1f2a;display:inline-flex;align-items:center;gap:4px}.wn-tags .t2 svg{flex-shrink:0}
.wn a.wn-item{display:flex;align-items:center;gap:12px;min-height:44px;padding:0 12px;border-radius:8px;font-size:14px;font-weight:500;color:var(--text-body)}
.wn a.wn-item:hover{background:var(--bg-page)}.wn-item .ic{display:flex;color:var(--text-muted)}.wn-grow{flex:1;min-width:0}.wn-acttag{flex:none;font-size:11px;font-weight:700;line-height:1.5;padding:1px 8px;border-radius:2px;white-space:nowrap}.wn-acttag.todo{background:var(--warning-tint,#fbf1de);color:#9a6a12}.wn-acttag.sent{background:var(--accent-soft,#f2ebd8);color:var(--accent-press,#957435)}.wn-acttag.on{background:var(--success-tint,#eaf6e4);color:#3d8a22}.wn a.wn-item.cur{background:var(--bg-page);color:var(--text-strong);font-weight:700}
.wn a.wn-item.danger,.wn a.wn-item.danger .ic{color:var(--error)}.wn a.wn-item.danger:hover{background:color-mix(in srgb,var(--error) 8%,transparent)}
.wn-mgrp{display:none}
.wn-item .ic.wn-wa{color:#25a244}.wn-help{display:flex;flex-direction:column;padding:6px 0}.wn-help small{font-size:12px;color:var(--text-muted)}
.wn-mbtn{width:44px;height:44px;display:flex;align-items:center;justify-content:center;border-radius:8px;border:1px solid var(--border-hairline);color:var(--text-strong);transition:background .15s cubic-bezier(.2,0,0,1)}
.wn-mnav>summary{position:relative}.wn-mnav>summary:hover .wn-mbtn,.wn-mnav[open] .wn-mbtn{background:var(--accent-soft)}
.wn-mbtn path{transition:transform .2s cubic-bezier(.2,0,0,1),opacity .15s;transform-origin:12px 12px}
.wn-mnav[open] .l1{transform:translateY(5px) rotate(45deg)}.wn-mnav[open] .l2{opacity:0}.wn-mnav[open] .l3{transform:translateY(-5px) rotate(-45deg)}
.wn-mnav .wn-badge{top:-6px}.wn-mnav[open] .wn-badge{display:none}
.wn-mnav{position:static!important}
.wn-panel{position:absolute;inset-inline:0;top:56px;z-index:40;background:var(--surface-card);border-bottom:1px solid var(--border-hairline);box-shadow:var(--shadow-lg);max-height:calc(100vh - 56px);overflow-y:auto;animation:wnIn .2s cubic-bezier(.2,0,0,1)}
.wn-panel .wn-g{padding:8px}
.wn-ph{display:flex;align-items:center;justify-content:space-between;padding:8px 12px}.wn-ph>span:first-child{font-weight:700;font-size:13px;color:var(--text-muted)}
.wn a.wn-mitem{display:flex;align-items:center;gap:12px;min-height:48px;padding:0 12px;border-radius:8px;font-size:15px;font-weight:500;color:var(--text-body)}
.wn a.wn-mitem:hover{background:var(--bg-page)}.wn a.wn-mitem.on{background:var(--accent-soft);color:var(--accent-press);font-weight:700}
.wn[data-device="tablet"] .wn-in{padding:0 24px;gap:20px;flex-wrap:nowrap}
.wn[data-device="tablet"] .wn-nav{gap:20px;flex:1 1 0;min-width:0;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;align-self:stretch;align-items:stretch}.wn[data-device="tablet"] .wn-nav::-webkit-scrollbar{display:none}
.wn[data-device="tablet"] .wn-nav>a{flex-shrink:0;white-space:nowrap}.wn[data-device="tablet"] .wn-nav>a>svg{display:none}
.wn[data-device="tablet"] .wn-name,.wn[data-device="mobile"] .wn-name{display:none}
.wn[data-device="mobile"] .wn-in{padding:0 16px;gap:0 12px;flex-wrap:nowrap;justify-content:space-between}
.wn[data-device="mobile"] .wn-logo{height:56px}.wn[data-device="mobile"] .wn-logo img{height:48px}
.wn[data-device="mobile"] .wn-nav,.wn[data-device="mobile"] .wn-icons{display:none}
.wn[data-device="mobile"] .wn-mgrp{display:flex;align-items:center;gap:8px}
.wf{margin-top:auto;background:#1c1f2a;color:#c4beb6;font-size:13px}
.wf *{box-sizing:border-box}.wf a{text-decoration:none}
.wf-in{max-width:1360px;margin:0 auto;padding:28px 40px;display:flex;flex-wrap:nowrap;align-items:center;justify-content:space-between;gap:16px 32px}
.wf-logo{display:flex;flex-shrink:0}.wf-logo img{height:36px;width:auto;display:block}
.wf-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px 24px}
.wf a.wf-c{display:inline-flex;align-items:center;gap:8px;min-height:36px;color:#fff;font-weight:500}.wf a.wf-c:hover{color:#d7c293}
.wf-c .ic{display:flex;color:#bd9a5f}
.wf-soc{display:flex;align-items:center;gap:4px}
.wf a.wf-s{width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:6px;color:#c4beb6;transition:background .15s cubic-bezier(.2,0,0,1),color .15s}
.wf a.wf-s:hover{background:rgba(255,255,255,.08);color:#bd9a5f}
.wf a:focus-visible{outline:3px solid rgba(189,154,95,.45);outline-offset:2px;border-radius:6px}
.wf-bot{display:flex;flex-wrap:nowrap;align-items:center;gap:8px 20px;color:#a4a5aa;margin-inline-end:auto;min-width:0;flex:1 1 auto}.wf-copy{min-width:0;white-space:nowrap}.wf-copy>span:last-child{overflow:hidden;text-overflow:ellipsis}.wf-legal{flex-shrink:0;white-space:nowrap}.wf-soc{flex-shrink:0}.wf-sep{width:1px;height:20px;background:#3a3d47}
.wf-copy{display:flex;align-items:center;gap:6px}.wf-copy svg{flex-shrink:0}
.wf-legal{display:flex;gap:20px}.wf a.wf-l{color:#a4a5aa}.wf a.wf-l:hover{color:#fff}
.wf[data-device="tablet"] .wf-in{padding:24px;gap:16px}.wf[data-device="tablet"] .wf-logo img{height:32px}.wf[data-device="tablet"] .wf-bot{gap:12px}.wf[data-device="tablet"] .wf-legal{gap:12px}.wf[data-device="tablet"] a.wf-s{width:32px;height:32px}
.wf[data-device="mobile"] .wf-in{padding:16px;flex-direction:column;align-items:flex-start}.wf[data-device="mobile"] .wf-bot{flex-direction:column;align-items:flex-start;margin:0;flex:none}.wf[data-device="mobile"] .wf-copy{white-space:normal}.wf[data-device="mobile"] .wf-sep{display:none}
.wf[data-device="mobile"] a.wf-s{width:44px;height:44px}.wf[data-device="mobile"] a.wf-c{min-height:44px}
@media (prefers-reduced-motion: reduce){.wn-menu,.wn-panel{animation:none}.wn-mbtn path{transition:none}}`;
  const PLAN_IC = {"Basic":"<path fill-rule=\"evenodd\" d=\"M12 2 L22 12 L12 22 L2 12 Z M12 6.6 L6.6 12 L12 17.4 L17.4 12 Z\"></path>","Plus":"<path d=\"M12 2 L21 11 L17.5 14.5 L12 9 L6.5 14.5 L3 11 Z\"></path><path d=\"M12 15 L15.5 18.5 L12 22 L8.5 18.5 Z\"></path>","Gold":"<path d=\"M2.5 7 L7.5 11.5 L12 3.5 L16.5 11.5 L21.5 7 L19.5 17.5 L4.5 17.5 Z\"></path><path d=\"M4.5 19 L19.5 19 L19.5 21.5 L4.5 21.5 Z\"></path>"};
  const T = {
    ar: { home: "الرئيسية", properties: "العقارات", contracts: "العقود", tenants: "المستأجرون", invoices: "الفواتير", payments: "المدفوعات", meters: "العدادات", nav: "التنقل الرئيسي", homeAria: "وربة المتحدة — الرئيسية", brand: "وربة المتحدة العقارية", ntf: "التنبيهات", nnew: "3 جديدة", all: "عرض كل التنبيهات", acct: "قائمة الحساب", name: "خالد عبدالله", role: "مالك", type: "حساب مالك", plan: "الباقة الأساسية", settings: "الإعدادات", help: "المساعدة عبر واتساب", helpSub: "تواصل مع فريق الدعم", out: "تسجيل الخروج", act: "تفعيل الحساب", actTodo: "غير مكتمل", actSent: "قيد المراجعة", actOn: "مفعّل", alerts: "3 تنبيهات تحتاج انتباهك", menu: "القائمة", fSup: "الدعم والتواصل", fCall: "اتصل بنا", fMail: "راسلنا", fWa: "واتساب", fSoc: "تابعنا", fRights: "وربة المتحدة العقارية. جميع الحقوق محفوظة.", fPriv: "سياسة الخصوصية", fTerms: "الشروط والأحكام", fAria: "تذييل الصفحة",
      items: [["err", "Receipt", "فاتورة متأخرة", "تحتاج إلى متابعة المستأجر"], ["err", "Receipt", "فاتورة متأخرة", "أرسل تذكيراً للمستأجر"], ["warn", "DocumentText", "عقد ينتهي قريباً", "راجع العقد وجدّده"]] },
    en: { home: "Home", properties: "Properties", contracts: "Contracts", tenants: "Tenants", invoices: "Invoices", payments: "Payments", meters: "Meters", nav: "Main navigation", homeAria: "Warba United — Home", brand: "Warba United Co.", ntf: "Notifications", nnew: "3 new", all: "View all notifications", acct: "Account menu", name: "Khaled Abdullah", role: "Owner", type: "Owner account", plan: "Basic plan", settings: "Settings", help: "Help on WhatsApp", helpSub: "Contact the support team", out: "Log out", act: "Account activation", actTodo: "Incomplete", actSent: "Under review", actOn: "Active", alerts: "3 alerts need your attention", menu: "Menu", fSup: "Support", fCall: "Call us", fMail: "Email us", fWa: "WhatsApp", fSoc: "Follow us", fRights: "Warba United Co. All rights reserved.", fPriv: "Privacy policy", fTerms: "Terms of use", fAria: "Site footer",
      items: [["err", "Receipt", "Overdue invoice", "Needs tenant follow-up"], ["err", "Receipt", "Overdue invoice", "Send the tenant a reminder"], ["warn", "DocumentText", "Contract expiring soon", "Review and renew the contract"]] },
  };
  const EXT = {"Mail":"<path fill=\"currentColor\" fill-rule=\"evenodd\" d=\"M2 4.5h20v15H2Zm2.2 2 7.8 6.1 7.8-6.1Zm15.8 1.9-8 6.27-8-6.27V17.5h16Z\"/>","Instagram":"<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\"/><circle cx=\"12\" cy=\"12\" r=\"4.1\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\"/><circle cx=\"17.4\" cy=\"6.6\" r=\"1.25\" fill=\"currentColor\"/>","X":"<path fill=\"currentColor\" d=\"M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.78Zm-1.08 16.2h1.7L7.4 4.73H5.58Z\"/>","LinkedIn":"<path fill=\"currentColor\" d=\"M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3Zm6.5 0h3.83v1.54h.06c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13V21h-4v-5.02c0-1.2-.02-2.74-1.67-2.74-1.67 0-1.93 1.3-1.93 2.65V21h-4Z\"/>","Copyright":"<circle cx=\"12\" cy=\"12\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"/><path d=\"M15 9.6a3.6 3.6 0 1 0 0 4.8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"/>","Cash":"<path fill=\"currentColor\" fill-rule=\"evenodd\" d=\"M1.5 5.5h21v13h-21Zm1.75 1.75v9.5h17.5v-9.5ZM12 8.75a3.25 3.25 0 1 1 0 6.5 3.25 3.25 0 0 1 0-6.5ZM4.5 9h2v1.75h-2Zm13 4.25h2V15h-2Z\"/>","WhatsApp":"<path fill=\"currentColor\" d=\"M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.85 9.85 0 0 0 12.04 2Zm5.8 14.1c-.24.68-1.42 1.3-1.95 1.35-.5.05-.97.23-3.27-.68-2.77-1.09-4.52-3.93-4.66-4.11-.13-.18-1.11-1.48-1.11-2.82 0-1.34.7-2 .95-2.28.25-.27.54-.34.72-.34l.52.01c.17 0 .39-.06.61.47.24.56.79 1.92.86 2.06.07.14.11.3.02.48-.09.18-.14.3-.27.46-.14.16-.29.36-.41.48-.14.14-.28.29-.12.56.16.27.71 1.17 1.52 1.9 1.05.93 1.93 1.22 2.2 1.36.27.14.43.11.59-.07.16-.18.68-.79.86-1.06.18-.27.36-.23.61-.14.25.09 1.59.75 1.86.89.27.14.45.2.52.32.07.11.07.66-.17 1.33Z\"/>","Settings":"<path fill=\"currentColor\" fill-rule=\"evenodd\" d=\"M10.2 1.5h3.6l.55 2.9 1.5.62 2.44-1.67 2.55 2.55-1.67 2.44.62 1.5 2.9.55v3.6l-2.9.55-.62 1.5 1.67 2.44-2.55 2.55-2.44-1.67-1.5.62-.55 2.9h-3.6l-.55-2.9-1.5-.62-2.44 1.67-2.55-2.55 1.67-2.44-.62-1.5-2.9-.55v-3.6l2.9-.55.62-1.5L3.3 5.9l2.55-2.55L8.15 5l1.5-.62ZM12 8.25a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 1 0 0-7.5Z\"/>","LogOut":"<path fill=\"currentColor\" d=\"M3 3h10.5v4.5h-2V5H5v14h6.5v-2.5h2V21H3Z\"/><path fill=\"currentColor\" d=\"M15.6 7.4 20.2 12l-4.6 4.6-1.4-1.4 2.2-2.2H8.5v-2h7.9l-2.2-2.2Z\"/>"};
  const LINKS = [["home", "MainAR.dc.html", "StatsChart"], ["properties", "PropertiesAR.dc.html", "Business"], ["contracts", "ContractsAR.dc.html", "DocumentText"], ["tenants", "../Tenants.html", "Person"], ["invoices", "InvoicesAR.dc.html", "Receipt"], ["payments", "../Payments.html", "Cash"], ["meters", "../Meters.html", "Water"]];
  function injectCSS() { if (document.getElementById("wn-css")) return; const s = document.createElement("style"); s.id = "wn-css"; s.textContent = CSS; document.head.appendChild(s); }
  function autoDevice() { const w = window.innerWidth; return w < 640 ? "mobile" : w < 1024 ? "tablet" : "desktop"; }

  function WarbaNav(props) {
    const h = React.createElement, DS = window.WarbaDesignSystem_e413fa;
    const en = props.lang === "en" || props.lang === "English (LTR)";
    const t = T[en ? "en" : "ar"], base = props.base || "", q = en ? "?lang=en" : "";
    const dark = props.dark === true || props.dark === "true" || props.theme === "dark";
    const [auto, setAuto] = React.useState(autoDevice);
    const [nOpen, setNOpen] = React.useState(false);
    const ref = React.useRef();
    const [ctx, setCtx] = React.useState(null);
    const [fHost, setFHost] = React.useState(null);
    React.useEffect(() => {
      if (props.footer === false || props.footer === "false") return;
      let el = null, tm;
      const mount = (n) => { const hd = ref.current; if (!hd) return; let a = hd.parentElement; while (a && a !== document.body && !a.querySelector("main")) a = a.parentElement; if ((!a || a === document.body) && n < 10) { tm = setTimeout(() => mount(n + 1), 80); return; } if (!a) a = hd.parentElement; el = document.createElement("div"); el.className = "wf-host"; el.style.display = "contents"; a.appendChild(el); setFHost(el); };
      mount(0); return () => { clearTimeout(tm); el && el.remove(); };
    }, []);
    React.useEffect(() => {
      const host = ref.current && ref.current.parentElement && ref.current.parentElement.closest("[data-device]");
      if (!host) return; const u = () => setCtx(host.getAttribute("data-device") || null); u();
      const mo = new MutationObserver(u); mo.observe(host, { attributes: true, attributeFilter: ["data-device"] }); return () => mo.disconnect();
    }, []);
    let device = String(ctx || props.device || auto).toLowerCase(); if (device === "phone") device = "mobile";
    if (device === "desktop" && auto !== "desktop") device = auto;
    React.useEffect(() => { injectCSS(); }, []);
    React.useEffect(() => { const nv = ref.current && ref.current.querySelector(".wn-nav"); if (!nv) return; const w = (e) => { if (nv.scrollWidth <= nv.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault(); nv.scrollLeft += (getComputedStyle(nv).direction === "rtl" ? -1 : 1) * e.deltaY; }; nv.addEventListener("wheel", w, { passive: false }); return () => nv.removeEventListener("wheel", w); }, []);
    React.useEffect(() => { const fit = () => { const nv = ref.current && ref.current.querySelector(".wn-nav"), on = nv && nv.querySelector(".on"); if (!on || nv.scrollWidth <= nv.clientWidth) return; const a = on.getBoundingClientRect(), r = nv.getBoundingClientRect(); if (a.right > r.right) nv.scrollLeft += a.right - r.right + 8; else if (a.left < r.left) nv.scrollLeft -= r.left - a.left + 8; }; const t1 = setTimeout(fit, 60), t2 = setTimeout(fit, 400); document.fonts && document.fonts.ready.then(fit); return () => { clearTimeout(t1); clearTimeout(t2); }; }, [device]);
    React.useEffect(() => { const r = () => setAuto(autoDevice()); window.addEventListener("resize", r); return () => window.removeEventListener("resize", r); }, []);
    React.useEffect(() => {
      const f = (ev) => ref.current && ref.current.querySelectorAll("details[open]").forEach((d) => { if (!d.contains(ev.target)) d.removeAttribute("open"); });
      document.addEventListener("mousedown", f); return () => document.removeEventListener("mousedown", f);
    }, []);
    const exclusive = (ev) => { const d = ev.currentTarget; if (d.open && ref.current) ref.current.querySelectorAll("details[open]").forEach((o) => { if (o !== d) o.open = false; }); };
    const stop = (e) => e.preventDefault();
    const logo = en ? base + (dark ? "ds/warba/assets/logos/logo-en-reverse-h.png" : "ds/warba/assets/logos/logo-en-color-h.png") : base + (dark ? "assets/36603d0804671dc998a7ccf3f8e48532.png" : "assets/cfee962543d9a603722b7f484b1cda39.png");
    const avatar = base + "assets/7816a690bdfc50b5bb24ea4114e1e2a8.svg";
    const Ic = (name, size) => EXT[name] ? h("svg", { width: size, height: size, viewBox: "0 0 24 24", "aria-hidden": "true", dangerouslySetInnerHTML: { __html: EXT[name] } }) : h(DS.Icon, { name, size });
    const ntfList = t.items.map(([tone, ic, a, b], i) => h("a", { key: i, href: "#", className: "wn-ntf", onClick: stop }, h("span", { className: "wn-tile " + tone }, Ic(ic, 18)), h("span", { className: "wn-ntf-t" }, h("b", null, a), h("small", null, b)), h("span", { className: "wn-dot" })));
    const prof = h("div", { className: "wn-prof" }, h(DS.Avatar, { name: t.name, src: avatar, size: 40 }), h("div", null, h("b", null, t.name), h("div", { className: "wn-tags" }, h("span", { className: "t1" }, t.type), h("span", { className: "t2" }, PLAN_IC[props.plan] && h("svg", { viewBox: "0 0 24 24", width: 11, height: 11, fill: "currentColor", "aria-hidden": "true", dangerouslySetInnerHTML: { __html: PLAN_IC[props.plan] } }), ({ Basic: en ? "Basic plan" : "الباقة الأساسية", Plus: en ? "Plus plan" : "باقة بلس", Gold: en ? "Gold plan" : "الباقة الذهبية" })[props.plan] || t.plan))));
    let actSt = "todo"; try { const s = JSON.parse(localStorage.getItem("warba-activation-v1") || "null"); if (s && s.sent) actSt = "sent"; } catch (e) {}
    if (props.activation) actSt = props.activation;
    const actTag = { todo: [t.actTodo, "todo"], sent: [t.actSent, "sent"], active: [t.actOn, "on"] }[actSt] || [t.actTodo, "todo"];
    const acctItems = [h("a", { key: "s", href: base + "../Settings.html" + q, className: "wn-item" + (props.active === "settings" ? " cur" : ""), "aria-current": props.active === "settings" ? "page" : undefined }, h("span", { className: "ic" }, Ic("Settings", 18)), t.settings), h("a", { key: "w", href: "https://wa.me/96522000000?text=" + encodeURIComponent(t.help), target: "_blank", rel: "noopener", className: "wn-item" }, h("span", { className: "ic wn-wa" }, Ic("WhatsApp", 18)), h("span", { className: "wn-grow wn-help" }, h("span", null, t.help), h("small", null, t.helpSub))), h("a", { key: "o", href: "#", className: "wn-item danger", onClick: stop }, h("span", { className: "ic" }, Ic("LogOut", 18)), t.out)];
    const link = (cls) => LINKS.map(([k, f, ic]) => h("a", { key: k, className: cls + (props.active === k ? " on" : ""), href: base + f + q, "aria-current": props.active === k ? "page" : undefined }, Ic(ic, 20), t[k]));
    const burger = h("svg", { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true" }, ["l1", "l2", "l3"].map((c, i) => h("path", { key: c, className: c, d: "M4 " + (7 + i * 5) + "h16", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" })));
    const yr = new Date().getFullYear(), fdev = device;
    const soc = [["Instagram", "Instagram", "https://instagram.com/"], ["X", "X", "https://x.com/"], ["LinkedIn", "LinkedIn", "https://linkedin.com/"], ["WhatsApp", "WhatsApp", "https://wa.me/96522000000"]];
    const flogo = base + (en ? "ds/warba/assets/logos/logo-en-reverse-h.png" : "assets/36603d0804671dc998a7ccf3f8e48532.png");
    const footer = fHost && ReactDOM.createPortal(h("footer", { className: "wf", "data-device": fdev, dir: en ? "ltr" : "rtl", "aria-label": t.fAria },
      h("div", { className: "wf-in" },
        h("a", { href: base + "MainAR.dc.html" + q, className: "wf-logo", "aria-label": t.homeAria }, h("img", { src: flogo, alt: t.brand })),
        h("div", { className: "wf-bot" },
          h("span", { className: "wf-copy" }, Ic("Copyright", 14), h("span", { dir: "ltr" }, String(yr)), h("span", null, t.fRights)),
          h("nav", { className: "wf-legal", "aria-label": t.fAria }, h("a", { href: "#", className: "wf-l", onClick: stop }, t.fPriv), h("a", { href: "#", className: "wf-l", onClick: stop }, t.fTerms))),
        h("div", { className: "wf-soc", "aria-label": t.fSup + " · " + t.fSoc },
          h("a", { className: "wf-s", href: "tel:+96522000000", "aria-label": t.fCall, title: t.fCall }, Ic("Call", 18)),
          h("a", { className: "wf-s", href: "mailto:support@wuc.com.kw", "aria-label": t.fMail, title: t.fMail }, Ic("Mail", 18)),
          soc.map(([k, label, url]) => h("a", { key: k, className: "wf-s", href: url, target: "_blank", rel: "noopener", "aria-label": label, title: label }, Ic(k, 18)))))), fHost);
    return h(React.Fragment, null, footer, h("header", { ref, className: "wn", "data-device": device === "tablet" ? "mobile" : device, "data-host-device": device, dir: en ? "ltr" : "rtl" },
      h("div", { className: "wn-in" },
        h("a", { href: base + "MainAR.dc.html" + q, "aria-label": t.homeAria, className: "wn-logo" }, h("img", { src: logo, alt: t.brand })),
        h("nav", { className: "wn-nav", "aria-label": t.nav }, link("wn-link")),
        h("div", { className: "wn-icons" },
          h("details", { className: "wn-acct", onToggle: exclusive },
            h("summary", { "aria-label": t.acct + " · " + t.alerts }, h("span", { className: "wn-av" }, h(DS.Avatar, { name: t.name, src: avatar, size: 40 }), h("span", { className: "wn-badge", title: t.alerts }, "3")), h("div", { className: "wn-name" }, h("b", null, t.name), h("small", null, t.role)), h("span", { className: "wn-caret" }, Ic("CaretDown", 14))),
            h("div", { className: "wn-menu" }, prof,
              h("div", { className: "wn-g" }, h("a", { href: "#", className: "wn-item", "aria-expanded": nOpen, onClick: (e) => { e.preventDefault(); setNOpen((v) => !v); } }, h("span", { className: "ic" }, Ic("Notifications", 18)), h("span", { className: "wn-grow" }, t.ntf), h("span", { className: "wn-cnt", title: t.alerts }, "3"), h("span", { className: "wn-caret" + (nOpen ? " up" : "") }, Ic("CaretDown", 14))),
                nOpen && h("div", { className: "wn-nl" }, ntfList, h("a", { href: "#", className: "wn-all", onClick: stop }, t.all))),
              h("div", { className: "wn-g bt" }, acctItems.slice(0, -1)), h("div", { className: "wn-g bt" }, acctItems[acctItems.length - 1])))),
        h("div", { className: "wn-mgrp" },
          h("details", { className: "wn-mnav", onToggle: exclusive },
            h("summary", { "aria-label": t.ntf }, h("span", { className: "wn-mbtn" }, Ic("Notifications", 22)), h("span", { className: "wn-badge" }, "3")),
            h("div", { className: "wn-panel" }, h("div", { className: "wn-g" }, h("div", { className: "wn-ph" }, h("span", null, t.ntf), h("span", { className: "wn-new" }, t.nnew)), ntfList))),
          h("details", { className: "wn-mnav", onToggle: exclusive },
            h("summary", { "aria-label": t.menu }, h("span", { className: "wn-mbtn" }, burger)),
            h("div", { className: "wn-panel" }, prof, h("nav", { className: "wn-g", "aria-label": t.nav }, link("wn-mitem")), h("div", { className: "wn-g bt" }, acctItems)))))));
  }
  window.WarbaNav = WarbaNav;
})();
