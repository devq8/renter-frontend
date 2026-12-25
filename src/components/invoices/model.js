// Turns the invoices API responses into what the invoices page shows. Pure,
// so it is tested without rendering (see model.test.js).
//
// Inputs:
//   invoice: one row of /api/invoices/ (InvoiceSerializer).
//   summary: /api/invoices/summary/ (InvoiceSummaryView).

const num = (v) => Number(v) || 0;

export const fmtKD = (n) =>
  num(n).toLocaleString("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 });

export const MONTH_NAMES = {
  ar: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};

export const DEPOSIT_TYPE = "Security Deposit";
const RENT_TYPE = "Rent";

// "2026-11-01" (or an ISO datetime) → a local Date at midnight.
export function parseDay(value) {
  if (!value) return null;
  const m = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

const dayDiff = (a, b) => Math.round((a - b) / 86400000);

// dd/mm/yyyy in both languages, as the design writes dates. No direction
// marks: a plain date reads the same inside Arabic text and inside the
// left-to-right number spans (<bdi dir="ltr">, .num) that many screens wrap it in,
// where marks would scramble its parts.
export function fmtDate(d, en) {
  if (!d) return "";
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

// "2026-11" → "نوفمبر 2026" / "November 2026".
export function monthLabel(key, en, withYear = true) {
  const m = String(key || "").match(/^(\d{4})-(\d{2})$/);
  if (!m) return "";
  const name = MONTH_NAMES[en ? "en" : "ar"][Number(m[2]) - 1];
  return withYear ? `${name} ${m[1]}` : name;
}

// Row badges (design contracts-data.js IST); the status filter keeps its own labels.
const STATUS = {
  Paid: { key: "paid", tone: "success", ar: "مدفوع", en: "Paid" },
  Overdue: { key: "overdue", tone: "danger", ar: "متأخر", en: "Overdue" },
  Upcoming: { key: "upcoming", tone: "warning", ar: "قادم", en: "Upcoming" },
  Cancelled: { key: "cancelled", tone: "neutral", ar: "ملغي", en: "Cancelled" },
  "Not Paid": { key: "unpaid", tone: "danger", ar: "غير مدفوعة", en: "Not paid" },
};

const SUB_COLOR = { overdue: "var(--error-fg)", upcoming: "var(--warning-fg)" };
// The due-date line's colour class on the page (invoices.css .ib-sub.bad / .warn).
const SUB_TONE = { overdue: "bad", upcoming: "warn" };

function dueSubOf(status, due, paidOn, today, en) {
  const t = (ar, english) => (en ? english : ar);
  if (status === "overdue") {
    const n = Math.max(1, dayDiff(today, due));
    return t(`متأخرة ${n} يوماً`, `${n} ${n === 1 ? "day" : "days"} overdue`);
  }
  if (status === "paid") return paidOn ? t(`دُفعت ${fmtDate(paidOn, en)}`, `Paid ${fmtDate(paidOn, en)}`) : "";
  if (status === "upcoming") {
    const n = dayDiff(due, today);
    if (n <= 0) return t("تستحق اليوم", "Due today");
    if (n === 1) return t("تستحق غداً", "Due tomorrow");
    return t(`تستحق خلال ${n} يوماً`, `Due in ${n} days`);
  }
  return "";
}

// Date of the latest captured payment against the invoice.
function paidDate(payments = []) {
  const dates = payments
    .filter((p) => p.payment_status === "captured")
    .map((p) => parseDay(p.payment_date))
    .filter(Boolean)
    .sort((a, b) => b - a);
  return dates[0] || null;
}

const pick = (en, english, arabic) => (en ? english || arabic : arabic || english) || "";

export function buildRow(inv, { en, today = new Date() }) {
  const day = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const st = STATUS[inv.invoice_status] || STATUS["Not Paid"];
  const contract = inv.contract || {};
  const user = contract.tenant?.user || {};
  const unit = contract.unit || {};
  const prop = unit.property_fk || {};
  const due = parseDay(inv.due_date);
  const issued = parseDay(inv.invoice_date);
  const t = (ar, english) => (en ? english : ar);

  return {
    id: inv.id,
    href: `/invoices/${inv.id}`,
    no: String(inv.id),
    kindTxt: pick(en, inv.invoice_type, inv.invoice_type_ar),
    kindMain: inv.invoice_type === RENT_TYPE,
    tenant: pick(en, user.english_name, user.arabic_name) || "—",
    avatarName: user.english_name || user.arabic_name || "",
    ctr: t(`عقد №${contract.id}`, `Contract №${contract.id}`),
    prop: pick(en, prop.name, prop.name_ar),
    unitTxt: t(`وحدة ${unit.number ?? ""}`, `Unit ${unit.number ?? ""}`).trim(),
    typeTxt: pick(en, unit.unit_type?.name, unit.unit_type?.name_ar),
    desc: pick(en, inv.invoice_title, inv.invoice_title_ar) || pick(en, inv.invoice_type, inv.invoice_type_ar),
    sub: issued ? t(`صدرت ${fmtDate(issued, en)}`, `Issued ${fmtDate(issued, en)}`) : "",
    dueTxt: fmtDate(due, en),
    dueSub: due ? dueSubOf(st.key, due, paidDate(inv.payments), day, en) : "",
    dueSubC: SUB_COLOR[st.key] || "var(--text-muted)",
    dueTone: SUB_TONE[st.key] || "",
    amount: num(inv.payable_amount),
    amtTxt: fmtKD(inv.payable_amount),
    tone: st.tone,
    stLabel: en ? st.en : st.ar,
  };
}

export const STATUS_FILTERS = [
  ["", "الكل", "All", "all"],
  ["upcoming", "مستحقة", "Due", "upcoming"],
  ["overdue", "متأخرة", "Overdue", "overdue"],
  ["paid", "مدفوعة", "Paid", "paid"],
  ["cancelled", "ملغاة", "Cancelled", "cancelled"],
];

// Stat cards and filter options from the summary.
export function buildSummary(summary, en) {
  const s = summary || {};
  const t = (ar, english) => (en ? english : ar);
  const over = s.overdue || {};
  const coll = s.collected || {};
  const up = s.upcoming || {};
  const rate = s.rate || {};
  const counts = s.statuses || {};

  const stats = {
    owed: {
      label: t("الرصيد المستحق", "Outstanding balance"),
      value: fmtKD(over.amount),
      delta: t(`${num(over.count)} فواتير متأخرة · ${num(over.contracts)} عقود`, `${num(over.count)} overdue invoices · ${num(over.contracts)} contracts`),
    },
    coll: {
      label: coll.month ? t(`المحصّل في ${monthLabel(coll.month, en, false)}`, `Collected in ${monthLabel(coll.month, en, false)}`) : t("المحصّل هذا الشهر", "Collected this month"),
      value: fmtKD(coll.amount),
      delta: t(`${num(coll.paid)} من ${num(coll.total)} فاتورة مدفوعة`, `${num(coll.paid)} of ${num(coll.total)} invoices paid`),
    },
    due: {
      label: up.month ? t(`مستحق في ${monthLabel(up.month, en, false)}`, `Due in ${monthLabel(up.month, en, false)}`) : t("المستحق القادم", "Due next"),
      value: fmtKD(up.amount),
      delta: t(`${num(up.count)} فاتورة صادرة`, `${num(up.count)} invoices issued`),
    },
    rate: {
      label: t("نسبة التحصيل", "Collection rate"),
      value: rate.pct == null ? "—" : String(rate.pct),
      delta: rate.year ? t(`منذ بداية ${rate.year}`, `${rate.year} year to date`) : null,
    },
  };

  const statusOpts = STATUS_FILTERS.filter(([v, , , k]) => !v || v !== "cancelled" || num(counts[k]) > 0).map(
    ([value, ar, english, k]) => ({ value, label: `${en ? english : ar} (${num(counts[k])})` }),
  );
  const types = s.types || [];
  const typeOpts = [
    { value: "", label: `${t("جميع الأنواع", "All types")} (${num(counts.all)})` },
    ...types.map((x) => ({ value: x.name, label: `${pick(en, x.name, x.name_ar)} (${num(x.count)})` })),
  ];
  const monthOpts = [
    { value: "", label: t("جميع الأشهر", "All months") },
    ...(s.months || []).map((m) => ({ value: m, label: monthLabel(m, en) })),
  ];
  const propOpts = [
    { value: "", label: t("جميع العقارات", "All properties") },
    ...(s.properties || []).map((p) => ({ value: String(p.id), label: pick(en, p.name, p.name_ar) })),
  ];

  // The column-header filters: the same options as radio rows with their
  // counts beside them (no count when the backend doesn't send one).
  const monthCounts = s.month_counts || null;
  const statusChoices = STATUS_FILTERS.filter(([v, , , k]) => !v || v !== "cancelled" || num(counts[k]) > 0).map(
    ([value, ar, english, k]) => ({ value, label: en ? english : ar, count: num(counts[k]) }),
  );
  const typeChoices = [
    { value: "", label: t("جميع الأنواع", "All types"), count: num(counts.all) },
    ...types.map((x) => ({ value: x.name, label: pick(en, x.name, x.name_ar), count: num(x.count) })),
  ];
  const monthChoices = [
    { value: "", label: t("جميع الأشهر", "All months"), count: num(counts.all) },
    ...(s.months || []).map((m) => ({ value: m, label: monthLabel(m, en), count: monthCounts ? num(monthCounts[m]) : null })),
  ];
  const propChoices = [
    { value: "", label: t("جميع العقارات", "All properties"), count: num(counts.all) },
    ...(s.properties || []).map((p) => ({ value: String(p.id), label: pick(en, p.name, p.name_ar), count: p.count == null ? null : num(p.count) })),
  ];

  return {
    stats,
    statusOpts,
    typeOpts,
    monthOpts,
    propOpts,
    statusChoices,
    typeChoices,
    monthChoices,
    propChoices,
    shownAmt: fmtKD(s.filtered?.amount),
  };
}

export const countLabel = (n, en) => (en ? `${n} ${n === 1 ? "invoice" : "invoices"}` : `${n} فاتورة`);
