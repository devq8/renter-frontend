// Invoice details page: turns /api/invoices/<id>/page/ (backend rentals/invoice_page.py)
// into what the page shows. Pure, tested in model.test.js. Design: src/design/
// Property Management Dashboard/inv/*.jsx (drawn in Arabic; English is ours).
import { fmtKD, parseDay } from "../model";
import { METHODS } from "../../payments/model";

const num = (v) => Number(v) || 0;
const pick = (en, english, arabic) => (en ? english || arabic : arabic || english) || "";
const DAY = 86400000;

const MONTHS = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  ar: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
};
const WEEKDAYS = {
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  ar: ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
};

// "5 November 2026" / "5 نوفمبر 2026".
export const fDay = (d, en, year = true) => (d ? `${d.getDate()} ${MONTHS[en ? "en" : "ar"][d.getMonth()]}${year ? ` ${d.getFullYear()}` : ""}` : "—");
export function fTime(d, en) {
  if (!d) return "";
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, "0");
  const s = h >= 12 ? (en ? "PM" : "م") : en ? "AM" : "ص";
  h = h % 12 || 12;
  return `${h}:${m} ${s}`;
}
export const fDT = (d, en) => (d ? `${fDay(d, en)} - ${fTime(d, en)}` : "—");
export function fPeriod(a, b, en) {
  if (!a || !b) return "—";
  if (a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()) return `${a.getDate()} – ${b.getDate()} ${MONTHS[en ? "en" : "ar"][b.getMonth()]} ${b.getFullYear()}`;
  return `${fDay(a, en, a.getFullYear() !== b.getFullYear())} – ${fDay(b, en)}`;
}
export const weekday = (d, en) => WEEKDAYS[en ? "en" : "ar"][d.getDay()];

// Arabic counted nouns: one / two / 3-10 / 11+.
export const countAr = (n, one, two, few, many) => (n === 1 ? one : n === 2 ? two : n <= 10 ? `${n} ${few}` : `${n} ${many}`);
export const daysTxt = (n, en) => (en ? `${n} day${n === 1 ? "" : "s"}` : countAr(n, "يوم", "يومين", "أيام", "يوماً"));
export const hoursTxt = (n, en) => (en ? `${n} hour${n === 1 ? "" : "s"}` : countAr(n, "ساعة", "ساعتين", "ساعات", "ساعة"));
export function rel(d, now, en) {
  const mins = Math.round((now - d) / 60000);
  if (mins < 1) return en ? "just now" : "الآن";
  if (mins < 60) return en ? `${mins} min ago` : `منذ ${countAr(mins, "دقيقة", "دقيقتين", "دقائق", "دقيقة")}`;
  const h = Math.floor(mins / 60);
  if (h < 24) return en ? `${hoursTxt(h, en)} ago` : `منذ ${hoursTxt(h, en)}`;
  const days = Math.floor(h / 24);
  return en ? `${daysTxt(days, en)} ago` : `منذ ${daysTxt(days, en)}`;
}
const dayDiff = (a, b) => Math.round((new Date(a.getFullYear(), a.getMonth(), a.getDate()) - new Date(b.getFullYear(), b.getMonth(), b.getDate())) / DAY);
const when = (s) => (s ? new Date(s) : null);

export const STATUS = {
  paid: { tone: "success", en: "Paid", ar: "مدفوعة" },
  upcoming: { tone: "warning", en: "Upcoming", ar: "قادمة" },
  overdue: { tone: "danger", en: "Overdue", ar: "متأخرة" },
  cancelled: { tone: "neutral", en: "Cancelled", ar: "ملغاة" },
};
export const CONTRACT_STATUS = {
  ACTIVE: { tone: "success", en: "Active", ar: "ساري" },
  BLOCKED: { tone: "warning", en: "Suspended", ar: "موقوف" },
  EXPIRED: { tone: "neutral", en: "Expired", ar: "منتهي" },
  ENDED: { tone: "danger", en: "Ended", ar: "مُنهى" },
};
export const NOTIFY = {
  wap: { en: "WhatsApp", ar: "واتساب", mark: "whatsapp" },
  sms: { en: "SMS", ar: "رسالة نصية", mark: "sms" },
  eml: { en: "Email", ar: "البريد الإلكتروني", mark: "email" },
};
export const GATEWAYS = { myfatoorah: "MyFatoorah", hesabe: "Hesabe" };
export const ATTEMPT = {
  attempted: { tone: "neutral", en: "Not completed", ar: "لم تكتمل" },
  pending: { tone: "warning", en: "Processing", ar: "قيد المعالجة" },
  failed: { tone: "danger", en: "Failed", ar: "فاشلة" },
  expired: { tone: "danger", en: "Expired", ar: "منتهية" },
  cancelled: { tone: "neutral", en: "Cancelled", ar: "ملغاة" },
};
export const methodOf = (code, en) => {
  const m = METHODS[code];
  return { txt: m ? (en ? m.en : m.ar) : code || "—", mark: m ? m.mark : null };
};

// "Due in 3 days" / "Overdue 12 days" / "Due today".
export function statusNote(status, due, now, en) {
  if (!due) return null;
  if (status === "upcoming") {
    const n = dayDiff(due, now);
    return n <= 0 ? (en ? "Due today" : "تستحق اليوم") : en ? `Due in ${daysTxt(n, en)}` : `تستحق خلال ${daysTxt(n, en)}`;
  }
  if (status === "overdue") {
    const n = Math.max(1, dayDiff(now, due));
    return en ? `Overdue ${daysTxt(n, en)}` : `متأخرة ${daysTxt(n, en)}`;
  }
  return null;
}

const unitLabel = (u, en) => {
  if (!u) return "";
  const kind = pick(en, u.type, u.type_ar);
  return [kind || (en ? "Unit" : "وحدة"), u.number].filter(Boolean).join(" ");
};

function line(i, en) {
  return {
    id: i.id,
    title: pick(en, i.title, i.title_ar) || pick(en, i.type, i.type_ar),
    type: pick(en, i.type, i.type_ar),
    date: parseDay(i.date),
    from: parseDay(i.from),
    to: parseDay(i.to),
    due: parseDay(i.due),
    amount: num(i.amount),
    alloc: i.alloc == null ? null : num(i.alloc),
    desc: pick(en, i.description, i.description_ar),
    contract: i.contract,
    place: i.place ? `${pick(en, i.place.property, i.place.property_ar)} · ${unitLabel({ number: i.place.unit, type: i.place.unit_type, type_ar: i.place.unit_type_ar }, en)}` : "",
  };
}

// Reminders can go once every 24 hours (Tenants page rule).
export function reminderLock(last, now, en) {
  if (!last) return null;
  const h = (now - last) / 3600000;
  if (h >= 24) return null;
  const left = Math.max(1, Math.ceil(24 - h));
  return { ago: rel(last, now, en), left: hoursTxt(left, en) };
}

export function buildPage(d, en, now = new Date()) {
  const i = d.invoice;
  const inv = {
    ...line({ ...i, alloc: null }, en),
    no: String(i.id),
    amount: num(i.amount),
    discount: num(i.discount),
    payable: num(i.payable),
    paid: num(i.paid),
    remaining: num(i.remaining),
    status: i.status,
  };
  const c = d.contract;
  const contract = {
    id: c.id,
    status: CONTRACT_STATUS[c.status] || CONTRACT_STATUS.EXPIRED,
    property: pick(en, c.property.en, c.property.ar),
    address: pick(en, c.property.address, c.property.address_ar),
    unit: [unitLabel(c.unit, en), pick(en, c.unit.floor, c.unit.floor_ar)].filter(Boolean).join(en ? ", " : "، "),
    start: parseDay(c.start),
    end: parseDay(c.end),
    daysLeft: c.end ? dayDiff(parseDay(c.end), now) : null,
    rent: num(c.rent),
    deposit: num(c.deposit),
    notify: NOTIFY[c.notify] || NOTIFY.wap,
    notifyCode: c.notify,
    notifyMobile: c.notify_mobile,
    notifyEmail: c.notify_email,
    overdue: num(c.overdue),
    overdueCount: num(c.overdue_count),
  };
  const t = d.tenant;
  const tenant = {
    id: t.id,
    name: pick(en, t.en, t.ar),
    mobile: t.mobile,
    email: t.email,
    cid: t.cid,
    cidLast: String(t.cid || "").slice(-4),
    nationality: t.nationality,
    upi: t.upi,
    avgPayDay: t.avg_pay_day,
  };
  const p = d.payment;
  const payment = p
    ? {
        id: p.id,
        no: String(p.id),
        at: when(p.date),
        method: methodOf(p.method, en),
        methodCode: p.method,
        gateway: GATEWAYS[p.gateway] || p.gateway || "",
        total: num(p.amount),
        share: num(p.share),
        refs: [
          ["transaction_id", p.transaction_id],
          ["reference_id", p.reference_id],
          ["bank_reference", p.bank_reference],
          ["authorization_id", p.authorization_id],
          ["reference_token", p.reference_token],
        ].filter(([, v]) => v),
        others: (p.others || []).map((o) => line(o, en)),
        online: !["CASH", "DEPOSIT"].includes(p.method),
      }
    : null;
  const docs = (d.documents || []).map((x) => ({
    id: x.id,
    title: x.title || x.name,
    name: x.name,
    image: ["jpg", "jpeg", "png", "gif", "webp", "heic"].includes(x.ext),
    size: x.size == null ? "" : x.size >= 1048576 ? `${(x.size / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(x.size / 1024))} KB`,
    at: when(x.created_at),
    url: x.url,
  }));
  const recent = (d.recent || []).map((r) => ({ ...line(r, en), status: r.status, paidOn: when(r.paid_on), method: methodOf(r.method, en) }));
  const events = (d.events || []).map((e) => ({ ...e, at: when(e.at) }));
  const lastReminder = when(d.last_reminder);
  return {
    inv,
    status: STATUS[inv.status] || STATUS.upcoming,
    note: statusNote(inv.status, inv.due, now, en),
    contract,
    tenant,
    payment,
    attempts: (d.attempts || []).map((a) => ({ id: a.id, at: when(a.date), status: a.status, method: methodOf(a.method, en), gateway: GATEWAYS[a.gateway] || a.gateway || "" })),
    docs,
    recent,
    events,
    lastReminder,
    lock: reminderLock(lastReminder, now, en),
    can: d.can || {},
    checkoutUrl: tenant.upi ? `${typeof window !== "undefined" ? window.location.origin : ""}/checkout/${tenant.upi}` : "",
  };
}

// The tracker's steps (design inv/tracker.jsx Tracker).
export function trackerSteps(vm) {
  const ev = vm.events;
  const created = ev.find((e) => e.type === "created");
  const rems = ev.filter((e) => e.type === "reminder");
  const atts = ev.filter((e) => e.type === "attempt");
  const canc = vm.inv.status === "cancelled" && [...ev].reverse().find((e) => e.type === "cancelled");
  const paid = [...ev].reverse().find((e) => e.type === "paid");
  const steps = [
    { k: "c", icon: "Receipt", tone: "done", title: ["أُنشئت الفاتورة", "Invoice created"], at: created && created.at },
    rems.length
      ? { k: "r", icon: "Notifications", tone: "done", title: ["آخر تذكير للمستأجر", "Last reminder to the tenant"], at: rems[rems.length - 1].at, channel: true }
      : { k: "r", icon: "Notifications", tone: "pending", title: ["آخر تذكير للمستأجر", "Last reminder to the tenant"], note: ["لم يُرسل تذكير بعد", "No reminder sent yet"] },
    atts.length ? { k: "a", icon: "Card", tone: "err", title: ["آخر محاولة دفع", "Last payment attempt"], at: atts[atts.length - 1].at, attempt: atts[atts.length - 1] } : null,
    canc
      ? { k: "x", icon: "Ban", tone: "mut", title: ["أُلغيت الفاتورة", "Invoice cancelled"], at: canc.at }
      : paid && vm.inv.status === "paid"
        ? { k: "p", icon: "Check", tone: "ok", title: ["تم الدفع", "Paid"], at: paid.at }
        : { k: "p", icon: "Card", tone: "pending", title: ["الدفع", "Payment"], note: ["لم تُدفع بعد", "Not paid yet"] },
  ].filter(Boolean);
  return steps.map((s, i) => ({ ...s, nextDone: !!steps[i + 1] && steps[i + 1].tone !== "pending" }));
}

// The History card: created, edited, cancelled, reactivated, paid — newest first.
export const auditEvents = (vm) => vm.events.filter((e) => ["created", "edited", "cancelled", "reactivated", "paid"].includes(e.type)).slice().sort((a, b) => b.at - a.at);

export const FIELD_LABELS = {
  invoice_title: ["العنوان بالإنجليزية", "English title"],
  invoice_title_ar: ["العنوان بالعربية", "Arabic title"],
  invoice_date: ["تاريخ الفاتورة", "Invoice date"],
  from_date: ["بداية الفترة", "Period start"],
  to_date: ["نهاية الفترة", "Period end"],
  due_date: ["تاريخ الاستحقاق", "Due date"],
  invoice_amount: ["المبلغ", "Amount"],
  discount_value: ["الخصم", "Discount"],
  description: ["الوصف بالإنجليزية", "English description"],
  description_ar: ["الوصف بالعربية", "Arabic description"],
};

// One change, ready to show: [label, before, after].
export function changeRow(c, en) {
  const label = (FIELD_LABELS[c.field] || [c.field, c.field])[en ? 1 : 0];
  const fmt = (v) => {
    if (v == null || v === "") return "—";
    if (/_date$/.test(c.field)) return fDay(parseDay(v), en);
    if (c.field === "invoice_amount" || c.field === "discount_value") return fmtKD(v);
    if (/^description/.test(c.field)) return en ? "Text" : "نص";
    return v;
  };
  if (/^description/.test(c.field)) return [label, en ? "previous text" : "النص السابق", en ? "new text" : "نص جديد"];
  return [label, fmt(c.before), fmt(c.after)];
}

// ---------- Edit ----------

export function editValues(d) {
  const i = d.invoice;
  return {
    invoice_title: i.title || "",
    invoice_title_ar: i.title_ar || "",
    invoice_date: i.date || "",
    from_date: i.from || "",
    to_date: i.to || "",
    due_date: i.due || "",
    invoice_amount: fmtKD(i.amount).replace(/,/g, ""),
    discount_value: num(i.discount) ? fmtKD(i.discount).replace(/,/g, "") : "",
    description: i.description || "",
    description_ar: i.description_ar || "",
  };
}

// `base`: the saved values; the due date / invoice date order is only checked
// when one of them changes (older invoices may already have them reversed).
export function validateEdit(v, en, base) {
  const t = (ar, english) => (en ? english : ar);
  const e = {};
  const amt = parseFloat(v.invoice_amount) || 0;
  const disc = parseFloat(v.discount_value) || 0;
  if (!v.invoice_title.trim() && !v.invoice_title_ar.trim()) e.invoice_title = t("العنوان مطلوب", "A title is required");
  if (!(amt > 0)) e.invoice_amount = t("أدخل مبلغاً صحيحاً", "Enter a valid amount");
  if (disc < 0 || disc > amt) e.discount_value = t("الخصم أكبر من المبلغ", "The discount is more than the amount");
  ["invoice_date", "from_date", "to_date", "due_date"].forEach((k) => {
    if (!v[k]) e[k] = t("اختر التاريخ", "Choose a date");
  });
  if (v.from_date && v.to_date && v.to_date < v.from_date) e.to_date = t("نهاية الفترة قبل بدايتها", "The period ends before it starts");
  const datesChanged = !base || v.due_date !== base.due_date || v.invoice_date !== base.invoice_date;
  if (datesChanged && v.invoice_date && v.due_date && v.due_date < v.invoice_date) e.due_date = t("تاريخ الاستحقاق يجب أن يكون بعد تاريخ الفاتورة", "The due date must be after the invoice date");
  return e;
}

// Only what changed, as the backend wants it.
export function editPayload(v, base) {
  const out = {};
  Object.keys(v).forEach((k) => {
    const a = String(v[k] ?? "").trim();
    const b = String(base[k] ?? "").trim();
    if (k === "invoice_amount" || k === "discount_value") {
      if ((parseFloat(a) || 0) !== (parseFloat(b) || 0)) out[k] = a === "" ? null : a;
    } else if (a !== b) out[k] = a;
  });
  return out;
}

export function editChanges(payload, base, en) {
  return Object.keys(payload).map((k) => changeRow({ field: k, before: base[k], after: payload[k] }, en));
}

// The reminder preview: everything unpaid on the tenant's contracts with the caller.
export function unpaidForReminder(vm) {
  const cur = vm.inv.status === "overdue" || vm.inv.status === "upcoming" ? [{ id: vm.inv.id, title: vm.inv.title, amount: vm.inv.remaining, cur: true }] : [];
  const rest = vm.recent.filter((r) => r.status === "overdue").map((r) => ({ id: r.id, title: r.title, amount: r.amount }));
  const list = [...cur, ...rest];
  return { list, total: list.reduce((s, x) => s + x.amount, 0) };
}
