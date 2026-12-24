// Settings page (design ../mullak_frontend_web/src/design/mullak/SettingsBody.dc.html): tabs, the editable state of the Account
// and Notifications tabs, what changed, and the API payloads. Backend:
// /api/profile/ and /api/settings/notifications/ (rentals/notification_settings.py).

export const TABS = ["account", "activation", "notifications", "security", "late-payment"];

// Events in the order and groups of the design. lock: channels that can't be
// turned off. note: what the event means today, where it differs from the design.
export const EVENT_GROUPS = [
  {
    g: ["المدفوعات", "Payments"],
    rows: [
      { k: "paid", t: ["تم استلام دفعة", "Payment received"], d: ["عندما يدفع المستأجر فاتورة عبر رابط الدفع.", "When a tenant pays an invoice through the payment link."] },
      { k: "payout", t: ["تم الإيداع في حسابك", "Deposit to your account"], d: ["عند تحويل المبالغ المحصّلة إلى حسابك البنكي.", "When collected amounts are transferred to your bank account."] },
      { k: "overdue", t: ["فاتورة متأخرة", "Overdue invoice"], d: ["عندما يتجاوز المستأجر تاريخ الاستحقاق دون سداد.", "When a tenant passes the due date without paying."] },
    ],
  },
  {
    g: ["العقود", "Contracts"],
    rows: [
      { k: "expiring", t: ["عقد ينتهي قريباً", "Contract expiring soon"], d: ["لتجديد العقد أو إنهائه في الوقت المناسب.", "So you can renew or end the contract in time."], exp: true },
      { k: "signed", t: ["عقد جديد", "New contract"], d: ["نسخة من رسالة العقد الجديد المرسلة إلى المستأجر.", "A copy of the new-contract email sent to the tenant."] },
    ],
  },
  {
    g: ["الحساب", "Account"],
    rows: [
      { k: "activation", t: ["حالة تفعيل الحساب", "Account activation status"], d: ["عند مراجعة طلب التفعيل أو الحاجة إلى مستندات إضافية.", "When your activation request is reviewed or more documents are needed."] },
      { k: "security", t: ["تنبيهات الأمان", "Security alerts"], d: ["عند تغيير كلمة المرور.", "When your password is changed."], lock: [1, 1, 0] },
    ],
  },
];

export const days = (ns, tr) =>
  ns.map((n) => ({ value: String(n), label: n === 1 ? tr("يوم واحد", "1 day") : n + " " + (n <= 10 ? tr("أيام", "days") : tr("يوماً", "days")) }));

// Editable state of the Account and Notifications tabs.
export function toState(profile, ns) {
  const u = profile?.user || {};
  const r = ns?.reminders;
  return {
    nameEn: u.english_name || "",
    nameAr: u.arabic_name || "",
    email: u.email || "",
    ch: { email: ns ? !!ns.email_on : true, wa: ns ? !!ns.whatsapp_on : true },
    ev: ns?.events ? JSON.parse(JSON.stringify(ns.events)) : {},
    expDays: ns ? String(ns.expiring_days) : "60",
    rem: r
      ? {
          on: r.enabled, before: r.before, beforeDays: String(r.before_days), due: r.on_due,
          after: r.overdue, afterDays: String(r.overdue_every), wa: r.whatsapp, sms: r.sms, email: r.email,
        }
      : null,
  };
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export const isDirty = (s, saved) => !same(s, saved);

// { profile, settings } PATCH bodies with only what changed (null = nothing).
export function payloads(s, saved) {
  const profile = {};
  if (s.nameEn.trim() !== saved.nameEn) profile.english_name = s.nameEn.trim();
  if (s.nameAr.trim() !== saved.nameAr) profile.arabic_name = s.nameAr.trim();
  if (s.email.trim() !== saved.email) profile.email = s.email.trim();
  const settings = {};
  if (s.ch.email !== saved.ch.email) settings.email_on = s.ch.email;
  if (s.ch.wa !== saved.ch.wa) settings.whatsapp_on = s.ch.wa;
  if (!same(s.ev, saved.ev)) settings.events = s.ev;
  if (s.expDays !== saved.expDays) settings.expiring_days = Number(s.expDays);
  if (s.rem && !same(s.rem, saved.rem)) {
    const r = s.rem;
    settings.reminders = {
      enabled: r.on, before: r.before, before_days: Number(r.beforeDays), on_due: r.due,
      overdue: r.after, overdue_every: Number(r.afterDays), whatsapp: r.wa, sms: r.sms, email: r.email,
    };
  }
  return { profile: Object.keys(profile).length ? profile : null, settings: Object.keys(settings).length ? settings : null };
}

// Client checks before saving (the API checks the same).
export function validate(s, tr) {
  const e = {};
  if (!s.nameEn.trim()) e.nameEn = tr("أدخل الاسم بالإنجليزية", "Enter your name in English");
  if (!s.nameAr.trim()) e.nameAr = tr("أدخل الاسم بالعربية", "Enter your name in Arabic");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email.trim())) e.email = tr("أدخل بريداً إلكترونياً صحيحاً", "Enter a valid email");
  if (s.rem && s.rem.on && !s.rem.wa && !s.rem.sms && !s.rem.email)
    e.rem = tr("اختر طريقة واحدة على الأقل لإرسال التذكير", "Choose at least one way to send reminders");
  return e;
}

// Does the manager want this event in the app (the nav's notifications menu)?
export const wantsInApp = (ns, k) => !ns || !ns.events || !ns.events[k] || !!ns.events[k][0];

// Account status as the design names it (pending / ready / sent / active), from
// /api/profile/'s onboarding: drives the tag on the Account activation tab.
export function acctStatus(onboarding) {
  if (!onboarding) return null;
  if (onboarding.approved) return "active";
  if (onboarding.submitted) return "sent";
  if (onboarding.profile_complete && !(onboarding.missing || []).length) return "ready";
  return "pending";
}
