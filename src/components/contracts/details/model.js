// Turns the contract and its invoices into what the contract details page
// shows. Pure, so it is tested without rendering (see model.test.js).
//
// Inputs:
//   contract: /api/contracts/:id/ (rentals ContractSerializer) — tenant.user,
//     unit.property_fk, unit.unit_type, documents, deposit summary and the
//     pending/overdue totals.
//   invoices: /api/invoices/?contract=:id — flat list (InvoiceSerializer),
//     with invoice_status Paid | Overdue | Upcoming | Cancelled and payments.
import { fmtKD, monthName } from "../../dashboard/home/model";

const num = (v) => Number(v) || 0;
const DAY = 86400000;
const DEPOSIT = "Security Deposit";
// Same threshold as the contracts list in the design (contracts-data.js).
export const EXPIRING_DAYS = 60;

const day = (v) => {
  if (!v) return null;
  const d = new Date(String(v).length <= 10 ? `${v}T00:00:00` : v);
  return isNaN(d) ? null : d;
};
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

export const fmtDate = (v) => {
  const d = day(v);
  if (!d) return "—";
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
};

export const STATUS = {
  active: { ar: "ساري", en: "Active", tone: "success" },
  expiring: { ar: "ينتهي قريباً", en: "Expiring soon", tone: "warning" },
  expired: { ar: "منتهي الصلاحية", en: "Expired", tone: "neutral" },
  ended: { ar: "منتهي", en: "Ended", tone: "neutral" },
  blocked: { ar: "محظور", en: "Blocked", tone: "danger" },
};

export function statusOf(contract) {
  const s = String(contract?.status || "").toUpperCase();
  if (s === "BLOCKED") return "blocked";
  if (s === "ENDED") return "ended";
  if (s === "EXPIRED") return "expired";
  const left = contract?.days_to_expire;
  if (left != null && left < 0) return "expired";
  if (left != null && left <= EXPIRING_DAYS) return "expiring";
  return "active";
}

const INV_STATUS = {
  Paid: { key: "paid", tone: "success", ar: "مدفوع", en: "Paid" },
  Overdue: { key: "overdue", tone: "danger", ar: "متأخر", en: "Overdue" },
  Upcoming: { key: "upcoming", tone: "warning", ar: "قادم", en: "Upcoming" },
  Cancelled: { key: "cancelled", tone: "neutral", ar: "ملغي", en: "Cancelled" },
};
const invStatus = (s) => INV_STATUS[s] || { key: "unpaid", tone: "warning", ar: "غير مدفوع", en: "Not paid" };

const isDeposit = (inv) => inv.invoice_type === DEPOSIT;

// Date of the captured payment that settled the invoice (latest one).
function paidOn(inv) {
  const ds = (inv.payments || [])
    .filter((p) => !p.payment_status || p.payment_status === "captured")
    .map((p) => day(p.payment_date || p.created_at))
    .filter(Boolean)
    .sort((a, b) => b - a);
  return ds[0] || null;
}

// Whole months between start and end (a 1 Jan – 31 Dec lease is 12).
export function monthsBetween(start, end) {
  const s = day(start), e = day(end);
  if (!s || !e) return 0;
  const next = new Date(e.getFullYear(), e.getMonth(), e.getDate() + 1);
  return Math.max(1, Math.round((next - s) / (DAY * 30.4375)));
}

// Kuwaiti 8-digit numbers get the country code for wa.me links.
export function waNumber(phone) {
  const d = String(phone || "").replace(/\D/g, "");
  return d.length === 8 ? `965${d}` : d;
}

const FILE_NAME = (url) => {
  try {
    return decodeURIComponent(String(url).split("?")[0].split("/").pop() || "");
  } catch (e) {
    return "";
  }
};

const DOC_TYPES = {
  CONTRACT_DRAFT: ["العقد (مسودة)", "Contract (draft)"],
  CONTRACT_SIGNED: ["عقد الإيجار الموقّع", "Signed lease contract"],
  CID: ["صورة البطاقة المدنية", "Civil ID copy"],
  COMMERCIAL_LICENSE: ["الرخصة التجارية", "Commercial licence"],
  POA: ["وكالة", "Power of attorney"],
  SIGNATURE_AUTHORIZATION: ["اعتماد التوقيع", "Signature authorization"],
  MARRIAGE_CERTIFICATE: ["عقد الزواج", "Marriage certificate"],
  FAMILY_CID: ["البطاقات المدنية لأفراد العائلة", "Family members' civil IDs"],
  CLEARANCE_CERTIFICATE: ["شهادة براءة ذمة", "Clearance certificate"],
  COMMITMENT_LETTER: ["كتاب تعهد", "Commitment letter"],
  OTHER: ["مستند", "Document"],
};

const NOTIFY = {
  WhatsApp: { key: "wa", ar: "واتساب", en: "WhatsApp" },
  SMS: { key: "sms", ar: "رسالة نصية", en: "SMS" },
  Email: { key: "em", ar: "البريد الإلكتروني", en: "Email" },
};

export function texts(en) {
  return en
    ? {
        kd: "KD",
        months: (n) => `${n}-month contract`,
        mo: (n) => `${n} months`,
        month: (a, b) => `Month ${a} of ${b}`,
        flex: "Flexible",
        fixed: "Fixed",
        flexT: "Flexible · tenant can choose which invoices to pay",
        fixedT: "Fixed · tenant must pay all outstanding invoices",
        paidOn: (d) => `Paid ${d}`,
        late: (n) => `Overdue by ${n} ${n === 1 ? "day" : "days"}`,
        dueIn: (n) => (n === 0 ? "Due today" : `Due in ${n} ${n === 1 ? "day" : "days"}`),
        cancelled: "Cancelled",
        invN: (n) => (n === 1 ? "1 paid invoice" : `${n} paid invoices`),
        owedN: (n) => (n === 1 ? "1 overdue invoice" : `${n} overdue invoices`),
        noOwed: "No overdue invoices",
        days: "days",
        leftEnded: "Ended",
        ago: (n) => `Expired ${n} days ago`,
        endsOn: (d) => `Ends ${d}`,
        depPaid: (d) => (d ? `Paid ${d}` : "Paid"),
        depDue: "Not paid yet",
        depNone: "Not invoiced",
        none: "None",
        firstS: "First rent invoice due",
        since: (m) => `Tenant since ${m}`,
        alOwed: (n) => `${n === 1 ? "1 invoice is" : `${n} invoices are`} overdue on this contract`,
        alOwedB: (a) => `Outstanding balance: ${a} KD`,
        alBlock: "The tenant has been blocked",
        alBlockB: (a) => `Payments are blocked on this contract. Outstanding balance: ${a} KD.`,
        alExp: (n) => `This contract expires in ${n} ${n === 1 ? "day" : "days"}`,
        alExpB: "Review the terms and renew it before the end date.",
        alGone: "This contract has expired",
        alGoneB: "The unit is no longer covered by an active contract.",
        aCreated: "Contract created",
        aPaid: (t) => `${t} paid`,
        aSigned: "Signed contract uploaded",
        aBlock: "Tenant blocked",
        aEnded: "Contract ended",
        aExpired: "Contract expired",
        unit: (n) => `Unit ${n}`,
      }
    : {
        kd: "د.ك",
        months: (n) => `عقد لمدة ${n} ${n <= 10 && n > 2 ? "أشهر" : "شهراً"}`,
        mo: (n) => (n <= 10 && n > 2 ? `${n} أشهر` : `${n} شهراً`),
        month: (a, b) => `الشهر ${a} من ${b}`,
        flex: "مرن",
        fixed: "ثابت",
        flexT: "مرن · يمكن للمستأجر اختيار الفواتير التي يدفعها",
        fixedT: "ثابت · يجب دفع جميع الفواتير المستحقة",
        paidOn: (d) => `دُفعت ${d}`,
        late: (n) => `متأخرة ${n} يوماً`,
        dueIn: (n) => (n === 0 ? "تستحق اليوم" : `تستحق خلال ${n} يوماً`),
        cancelled: "ملغاة",
        invN: (n) => (n === 1 ? "فاتورة مدفوعة" : `${n} فواتير مدفوعة`),
        owedN: (n) => (n === 1 ? "فاتورة متأخرة" : `${n} فواتير متأخرة`),
        noOwed: "لا توجد فواتير متأخرة",
        days: "يوم",
        leftEnded: "منتهي",
        ago: (n) => `انتهى منذ ${n} يوماً`,
        endsOn: (d) => `ينتهي ${d}`,
        depPaid: (d) => (d ? `مدفوع ${d}` : "مدفوع"),
        depDue: "لم يُدفع بعد",
        depNone: "لم تصدر فاتورة",
        none: "لا يوجد",
        firstS: "استحقاق أول فاتورة إيجار",
        since: (m) => `مستأجر منذ ${m}`,
        alOwed: (n) => `${n === 1 ? "توجد فاتورة متأخرة" : `توجد ${n} فواتير متأخرة`} على هذا العقد`,
        alOwedB: (a) => `الرصيد المستحق: ${a} د.ك`,
        alBlock: "تم حظر المستأجر",
        alBlockB: (a) => `الدفع موقوف على هذا العقد. الرصيد المستحق: ${a} د.ك.`,
        alExp: (n) => `ينتهي هذا العقد خلال ${n} يوماً`,
        alExpB: "راجع الشروط وجدّد العقد قبل تاريخ النهاية.",
        alGone: "انتهت صلاحية هذا العقد",
        alGoneB: "الوحدة لم تعد مشمولة بعقد ساري.",
        aCreated: "تم إنشاء العقد",
        aPaid: (t) => `تم دفع ${t}`,
        aSigned: "تم رفع العقد الموقّع",
        aBlock: "تم حظر المستأجر",
        aEnded: "تم إنهاء العقد",
        aExpired: "انتهت صلاحية العقد",
        unit: (n) => `وحدة ${n}`,
      };
}

export function buildInvoice(inv, en, now = new Date()) {
  const t = texts(en);
  const st = invStatus(inv.invoice_status);
  const due = day(inv.due_date);
  const today = startOfDay(now);
  const paid = st.key === "paid" ? paidOn(inv) : null;
  const diff = due ? Math.round((startOfDay(due) - today) / DAY) : 0;
  const sub =
    st.key === "paid"
      ? t.paidOn(paid ? fmtDate(paid) : fmtDate(inv.modified_at))
      : st.key === "overdue"
      ? t.late(Math.max(1, -diff))
      : st.key === "cancelled"
      ? t.cancelled
      : t.dueIn(Math.max(0, diff));
  return {
    id: inv.id,
    title: (en ? inv.invoice_title : inv.invoice_title_ar || inv.invoice_title) || (en ? inv.invoice_type : inv.invoice_type_ar || inv.invoice_type) || "—",
    sub,
    due: fmtDate(inv.due_date),
    dueAt: due,
    amount: num(inv.payable_amount ?? inv.invoice_amount),
    owed: num(inv.remaining_amount),
    status: st.key,
    tone: st.tone,
    label: en ? st.en : st.ar,
    paidAt: paid,
    deposit: isDeposit(inv),
  };
}

export function buildContract({ contract, invoices = [], en, now = new Date() }) {
  const t = texts(en);
  const c = contract || {};
  const user = c.tenant?.user || {};
  const unit = c.unit || {};
  const prop = unit.property_fk || {};
  const status = statusOf(c);
  const done = status === "ended" || status === "expired";
  const start = day(c.start_date), end = day(c.end_date);
  const months = monthsBetween(c.start_date, c.end_date);
  const today = startOfDay(now);

  let elapsed = 0;
  if (start && end && end > start) elapsed = Math.round(Math.min(1, Math.max(0, (today - start) / (end - start))) * 100);
  if (done) elapsed = 100;
  const monthIx = Math.min(months, Math.max(1, Math.ceil((elapsed / 100) * months)));

  const tenant = (en ? user.english_name : user.arabic_name || user.english_name) || user.english_name || "—";
  const unitNo = en ? unit.number : unit.number_ar || unit.number;
  const propName = (en ? prop.name : prop.name_ar || prop.name) || "—";
  const area = prop.area ? (en ? prop.area.name : prop.area.name_ar || prop.area.name) : "";

  const list = invoices
    .map((v) => buildInvoice(v, en, now))
    .sort((a, b) => (b.dueAt || 0) - (a.dueAt || 0) || b.id - a.id);
  const live = list.filter((v) => v.status !== "cancelled");
  const paid = live.filter((v) => v.status === "paid");
  const unpaid = live.filter((v) => v.status !== "paid");
  const overdue = live.filter((v) => v.status === "overdue" && !v.deposit);
  const paidRent = paid.filter((v) => !v.deposit);
  const paidSum = paidRent.reduce((a, v) => a + v.amount, 0);
  const owed = num(c.total_overdue_amount);
  const left = c.days_to_expire ?? (end ? Math.round((end - today) / DAY) : 0);

  let alert = null;
  if (status === "blocked") alert = { tone: "danger", title: t.alBlock, body: t.alBlockB(fmtKD(c.total_pending_amount)) };
  else if (owed > 0) alert = { tone: overdue.length > 1 ? "danger" : "warning", title: t.alOwed(Math.max(1, overdue.length)), body: t.alOwedB(fmtKD(owed)) };
  else if (status === "expiring") alert = { tone: "warning", title: t.alExp(left), body: t.alExpB };
  else if (status === "expired") alert = { tone: "info", title: t.alGone, body: t.alGoneB };

  const dep = c.deposit;
  const depPaid = dep && dep.status === "Paid";
  const depInv = dep?.invoice_id ? list.find((v) => v.id === dep.invoice_id) : null;
  const flex = !!c.flexible;
  const rentDisc = num(c.rent_discount);
  const netRent = Math.max(0, num(c.rent) - rentDisc);
  const discNote = rentDisc
    ? en
      ? `Rent ${fmtKD(c.rent)} − discount ${fmtKD(rentDisc)}`
      : `الإيجار ${fmtKD(c.rent)} − خصم ${fmtKD(rentDisc)}`
    : "";

  const facts = [
    { k: en ? "Duration" : "المدة", v: t.mo(months), s: t.months(months) },
    { k: en ? "First payment date" : "تاريخ أول دفعة", v: fmtDate(c.first_payment_date), s: t.firstS, ltr: true },
    { k: en ? "Payment type" : "نوع الدفع", v: flex ? t.flex : t.fixed, s: "" },
    { k: en ? "Monthly rent" : "الإيجار الشهري", v: `${fmtKD(netRent)} ${t.kd}`, s: discNote, accent: true },
    {
      k: en ? "Security deposit" : "مبلغ التأمين",
      v: dep || num(c.deposit_amount) ? `${fmtKD(dep ? dep.amount : c.deposit_amount)} ${t.kd}` : t.none,
      s: !dep ? "" : depPaid ? t.depPaid(depInv?.paidAt ? fmtDate(depInv.paidAt) : "") : dep.invoice_id ? t.depDue : t.depNone,
      muted: !dep && !num(c.deposit_amount),
    },
  ];

  const nm = NOTIFY[c.get_notification_method_display] || null;

  const docs = (c.documents || []).map((d) => {
    const dt = DOC_TYPES[d.document_type];
    return {
      id: d.id,
      title: d.title || (dt ? dt[en ? 1 : 0] : FILE_NAME(d.file)) || (en ? "Document" : "مستند"),
      file: FILE_NAME(d.file),
      url: d.file,
      date: fmtDate(d.created_at),
      signed: d.document_type === "CONTRACT_SIGNED",
    };
  });

  const acts = [];
  if (status === "blocked") acts.push({ t: t.aBlock, d: fmtDate(c.modified_at), at: day(c.modified_at), dot: "var(--error)" });
  if (status === "ended") acts.push({ t: t.aEnded, d: fmtDate(c.move_out_date || c.modified_at), at: day(c.move_out_date || c.modified_at), dot: "var(--text-muted)" });
  if (status === "expired") acts.push({ t: t.aExpired, d: fmtDate(c.end_date), at: end, dot: "var(--text-muted)" });
  paidRent
    .filter((v) => v.paidAt)
    .sort((a, b) => b.paidAt - a.paidAt)
    .slice(0, 3)
    .forEach((v) => acts.push({ t: t.aPaid(v.title), d: fmtDate(v.paidAt), s: ` · ${fmtKD(v.amount)} ${t.kd}`, at: v.paidAt, dot: "var(--success)" }));
  docs
    .filter((d) => d.signed)
    .slice(0, 1)
    .forEach((d) => acts.push({ t: t.aSigned, d: d.date, at: day((c.documents || []).find((x) => x.id === d.id)?.created_at), ring: "var(--accent)" }));
  if (c.created_at) acts.push({ t: t.aCreated, d: fmtDate(c.created_at), at: day(c.created_at), ring: "var(--border-strong)" });
  acts.sort((a, b) => (b.at || 0) - (a.at || 0));

  return {
    id: c.id,
    status,
    statusLabel: STATUS[status][en ? "en" : "ar"],
    tone: STATUS[status].tone,
    done,
    flex,
    tenant,
    tenantEn: user.english_name || tenant,
    since: start ? t.since(`${monthName(start, en)} ${start.getFullYear()}`) : "",
    civil: c.tenant?.cid || "—",
    phone: user.mobile || "",
    email: user.email || "",
    propId: prop.id,
    propName,
    area,
    unitTxt: unitNo ? t.unit(unitNo) : "",
    unitType: unit.unit_type ? (en ? unit.unit_type.name : unit.unit_type.name_ar || unit.unit_type.name) : "—",
    floor: (en ? unit.floor_name : unit.floor_name_ar || unit.floor_name) || unit.floor || "—",
    startTxt: fmtDate(c.start_date),
    endTxt: fmtDate(c.end_date),
    elapsed,
    termMid: done ? STATUS[status][en ? "en" : "ar"] : t.month(monthIx, months),
    barColor:
      status === "blocked" ? "var(--error)" : status === "expiring" ? "var(--warning)" : done ? "var(--border-strong)" : "var(--raisin-black)",
    payLong: flex ? t.flexT : t.fixedT,
    alert,
    stats: {
      rent: fmtKD(netRent),
      rentD: t.months(months),
      paid: fmtKD(paidSum),
      paidD: t.invN(paidRent.length),
      owed: fmtKD(owed),
      owedD: overdue.length ? t.owedN(overdue.length) : t.noOwed,
      left: done ? "—" : String(Math.max(0, left)),
      leftU: done ? "" : t.days,
      leftD: status === "ended" ? t.leftEnded : left < 0 ? t.ago(-left) : t.endsOn(fmtDate(c.end_date)),
      leftDir: status === "expiring" || done ? "down" : "up",
    },
    facts,
    notify: {
      key: nm?.key || "",
      label: nm ? nm[en ? "en" : "ar"] : "—",
      phone: c.notification_mobile || "",
      email: c.notification_email || "",
    },
    depPaidAt: depPaid && depInv?.paidAt ? fmtDate(depInv.paidAt) : "",
    pending: num(c.total_pending_amount),
    payId: c.tenant?.unique_payment_identifier || "",
    docs,
    acts,
    invoices: { all: list, unpaid, paid },
  };
}
