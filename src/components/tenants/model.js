// Tenants pages: turns the API responses into what the list and the details page
// show. Pure, tested in model.test.js. Design: ../mullak_frontend_web/src/design/mullak/
// TenantsBody.dc.html and TenantDetailsBody.dc.html.
//
// A tenant can rent from several companies. Every figure here (contracts, rent,
// amount due, the rating, the tabs) comes from the caller's contracts only: the
// backend scopes /api/tenants/ figures and the ?tenant= lists (rentals/
// tenant_overview.py). Admins see all companies' contracts, and who the tenant
// rents from (`companies`).
import { NATIONALITIES } from "../../utils/nationalities";
import { fmtDate, fmtKD, parseDay } from "../invoices/model";
import brand from "../../config/brand";

const num = (v) => Number(v) || 0;
const pick = (en, english, arabic) => (en ? english || arabic : arabic || english) || "";
const DAY = 86400000;
export const RENT_TYPE = "Rent";
export const DEPOSIT_TYPE = "Security Deposit";

const MONTHS = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  ar: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
};
export const monthName = (d, en) => (d ? MONTHS[en ? "en" : "ar"][d.getMonth()] : "");

// 8-digit Kuwaiti number without +965; other numbers as stored.
export function localMobile(mobile) {
  const m = String(mobile || "").replace(/\s/g, "");
  const local = m.replace(/^(\+?965)/, "");
  return /^\d{8}$/.test(local) ? local : m;
}
export const fmtPh = (v) => String(v || "").replace(/^(\d{4})(\d)/, "$1 $2");
// "+965 9876 5432".
export function fullMobile(mobile) {
  const l = localMobile(mobile);
  return /^\d{8}$/.test(l) ? `+965 ${fmtPh(l)}` : l;
}
// wa.me / tel: number.
export function waNumber(mobile) {
  const l = localMobile(mobile);
  return /^\d{8}$/.test(l) ? `965${l}` : String(l).replace(/\D/g, "");
}

// Flag emoji from the ISO code ("KW" → 🇰🇼).
export function flagOf(code) {
  if (!/^[A-Za-z]{2}$/.test(code || "")) return "";
  return String.fromCodePoint(...code.toUpperCase().split("").map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}
export function nationality(code, en) {
  const n = NATIONALITIES.find((x) => x.value === code);
  return n ? { code, txt: en ? n.en : n.ar, flag: flagOf(code) } : null;
}

// Hours since `at` (a Date), and whether the 24-hour reminder gap is still running.
export function reminderState(at, now = new Date(), en = true) {
  if (!at) return { recent: false, ago: "" };
  const hrs = Math.max(0, Math.round((now - at) / 3600000));
  const recent = now - at < 24 * 3600000;
  const ago =
    hrs < 1
      ? en ? "just now" : "قبل قليل"
      : en ? `${hrs} hour${hrs === 1 ? "" : "s"} ago` : hrs === 1 ? "قبل ساعة" : hrs === 2 ? "قبل ساعتين" : hrs <= 10 ? `قبل ${hrs} ساعات` : `قبل ${hrs} ساعة`;
  return { recent, ago };
}

// One tenant (a row of /api/tenants/ or /api/tenants/<id>/).
export function buildTenant(t, en) {
  const u = t.user || {};
  const f = t.figures || {};
  const nameEn = u.english_name || "";
  const nameAr = u.arabic_name || "";
  const companies = (t.companies || []).map((c) => pick(en, c.name, c.name_ar)).filter(Boolean);
  const isCompany = !!t.is_company;
  return {
    id: u.id ?? t.user,
    nameEn,
    nameAr,
    name: pick(en, nameEn, nameAr) || "—",
    avatarName: en ? nameEn || nameAr : nameAr || nameEn,
    civilId: t.cid || "",
    mobile: localMobile(u.mobile),
    mobileFull: fullMobile(u.mobile),
    email: u.email || "",
    nat: nationality(t.nationality, en),
    natCode: t.nationality || "",
    status: f.status || (num(t.active_contracts) ? "active" : "inactive"),
    contracts: num(f.contracts ?? t.all_contracts),
    active: num(f.active ?? t.active_contracts),
    rent: num(f.rent),
    due: num(f.due ?? t.amount_due),
    overdue: num(f.overdue),
    since: parseDay(f.since),
    lastReminder: f.last_reminder ? new Date(f.last_reminder) : null,
    companies,
    companiesTxt: companies.length > 1 ? `${companies[0]} +${companies.length - 1}` : companies[0] || "",
    linked: num(t.linked_companies) || 1,
    upi: t.unique_payment_identifier || "",
    address: { en: t.address || "", ar: t.address_ar || "" },
    addressTxt: pick(en, t.address, t.address_ar),
    sponsor: { en: t.sponsor || "", ar: t.sponsor_ar || "" },
    sponsorTxt: pick(en, t.sponsor, t.sponsor_ar),
    paci: t.paci || "",
    isCompany,
    company: isCompany ? { en: u.company_name_en || u.company_name_ar || "", ar: u.company_name_ar || u.company_name_en || "" } : null,
    verified: { mobile: !!t.verified?.mobile, email: !!t.verified?.email },
    documents: num(t.documents),
    search: [nameEn, nameAr, u.email, localMobile(u.mobile), t.cid].join(" ").toLowerCase(),
  };
}

export function checkoutUrl(upi, origin = typeof window !== "undefined" ? window.location.origin : "") {
  return upi ? `${origin}/checkout/${upi}` : "";
}

// The list's four cards.
export function buildSummary(rows) {
  const active = rows.filter((r) => r.status === "active").length;
  const owing = rows.filter((r) => r.due > 0);
  return {
    total: rows.length,
    active,
    inactive: rows.length - active,
    owing: owing.length,
    due: owing.reduce((s, r) => s + r.due, 0),
    overdue: rows.reduce((s, r) => s + r.overdue, 0),
  };
}

const digits = (v) => String(v || "").replace(/\D/g, "");

// The list's column filters (n: name or civil ID, m / mc: mobile, nt: nationality,
// s: status, d: amount due — "yes" owes, "over" has overdue, "none" owes nothing)
// and the phone search box (q: name, email, mobile or civil ID).
export function filterTenants(rows, cf = {}, q = "") {
  const fn = (cf.n || "").trim().toLowerCase().replace(/\s+/g, " ");
  const fm = digits(cf.m || cf.mc);
  const base = rows.filter(
    (t) =>
      (!fn || t.nameEn.toLowerCase().includes(fn) || t.nameAr.includes(fn) || (digits(fn).length >= 2 && t.civilId.includes(digits(fn)))) &&
      (!fm || t.mobile.includes(fm) || (cf.mc && t.civilId.includes(fm))) &&
      (!cf.nt || t.natCode === cf.nt) &&
      (!cf.s || t.status === cf.s) &&
      (!cf.d || (cf.d === "yes" ? t.due > 0 : cf.d === "over" ? t.overdue > 0 : !(t.due > 0))),
  );
  const s = q.trim().toLowerCase().replace(/\s+/g, " ");
  if (!s) return base;
  const d = s.replace(/[\s+]/g, "");
  return base.filter(
    (t) => t.nameEn.toLowerCase().includes(s) || t.nameAr.includes(s) || t.email.toLowerCase().includes(s) || (/^\d{2,}$/.test(d) && (t.mobile.includes(d) || t.civilId.includes(d))),
  );
}

// Alphabetical, or by a numeric column (ka active, kt total, r rent, d due).
export function sortTenants(rows, sort, en) {
  const abc = rows.slice().sort((a, b) => a.name.localeCompare(b.name, en ? "en" : "ar", { sensitivity: "base" }));
  const val = { ka: (t) => t.active, kt: (t) => t.contracts, r: (t) => t.rent, d: (t) => t.due }[sort?.key];
  if (!val) return abc;
  return abc.sort((a, b) => (sort.dir === "asc" ? 1 : -1) * (val(a) - val(b)));
}

// ---------- Details ----------

const RUNNING = ["ACTIVE", "BLOCKED"];

// Per-contract amount due today, from the invoices.
function dueByContract(invoices) {
  const m = {};
  invoices.forEach((v) => {
    if (v.status === "due" || v.status === "overdue") m[v.contractId] = (m[v.contractId] || 0) + v.left;
  });
  return m;
}

export function buildContracts(list, invoices, en) {
  const due = dueByContract(invoices);
  return (list || [])
    .map((c) => {
      const unit = c.unit || {};
      const prop = unit.property_fk || {};
      const kind = pick(en, unit.unit_type?.name, unit.unit_type?.name_ar);
      return {
        id: c.id,
        prop: pick(en, prop.name, prop.name_ar) || "—",
        unitTxt: [kind, unit.number].filter(Boolean).join(" "),
        start: parseDay(c.start_date),
        end: parseDay(c.end_date),
        rent: num(c.rent),
        active: RUNNING.includes(c.status),
        blocked: c.status === "BLOCKED",
        flexible: !!c.flexible,
        pending: due[c.id] || 0,
      };
    })
    .sort((a, b) => (b.start || 0) - (a.start || 0));
}

// "3 days left" / "Ended 31/12/2025", and how far through the term.
export function termOf(c, today, en) {
  const t = (ar, english) => (en ? english : ar);
  const total = c.end && c.start ? c.end - c.start : 0;
  const elapsed = total > 0 ? Math.min(1, Math.max(0, (today - c.start) / total)) : 0;
  const n = c.end ? Math.ceil((c.end - today) / DAY) : 0;
  const soon = c.active && n <= 30;
  const days = (k) => (en ? `${k} day${k === 1 ? "" : "s"}` : k === 1 ? "يوم واحد" : k === 2 ? "يومان" : k <= 10 ? `${k} أيام` : `${k} يوماً`);
  const left = !c.active ? t(`انتهى في ${fmtDate(c.end, en)}`, `Ended ${fmtDate(c.end, en)}`) : n >= 0 ? t(`متبقٍ ${days(n)}`, `${days(n)} left`) : t("انتهت المدة", "Term ended");
  return { elapsed, soon, left, range: [fmtDate(c.start, en), fmtDate(c.end, en)] };
}

// Invoice type → design icon (details.jsx TYPE_IC), from the backend type name.
export function typeIcon(name) {
  const n = String(name || "").toLowerCase();
  const pairs = [
    ["deposit", "Shield"], ["rent", "Home"], ["water", "Water"], ["electric", "Flash"], ["internet", "Wifi"],
    ["mainten", "Construct"], ["government", "Flag"], ["municipal", "Business"], ["service", "Floor"],
    ["parking", "Car"], ["contract", "DocumentText"], ["late", "InformationCircle"], ["clean", "Sparkles"],
  ];
  const hit = pairs.find(([k]) => n.includes(k));
  return hit ? hit[1] : "Receipt";
}

// Backend status → the design's: paid, due (not paid, due today), overdue,
// pending (upcoming), cancelled.
function invoiceStatus(v, today) {
  if (v.invoice_status === "Paid") return "paid";
  if (v.invoice_status === "Cancelled") return "cancelled";
  if (v.invoice_status === "Overdue") return "overdue";
  const due = parseDay(v.due_date);
  return due && due <= today ? "due" : "pending";
}

export function buildInvoices(list, en, today = new Date()) {
  const day = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return (list || [])
    .map((v) => {
      const from = parseDay(v.from_date);
      const status = invoiceStatus(v, day);
      return {
        id: v.id,
        no: String(v.id),
        contractId: v.contract?.id ?? v.contract,
        type: v.invoice_type || "",
        typeTxt: pick(en, v.invoice_type, v.invoice_type_ar) || (en ? "Other" : "أخرى"),
        icon: typeIcon(v.invoice_type),
        isRent: v.invoice_type === RENT_TYPE,
        isDeposit: v.invoice_type === DEPOSIT_TYPE,
        title: pick(en, v.invoice_title, v.invoice_title_ar),
        month: from,
        monthTxt: from ? `${monthName(from, en)} ${from.getFullYear()}` : "",
        period: [from, parseDay(v.to_date)],
        issued: parseDay(v.invoice_date),
        due: parseDay(v.due_date),
        amount: num(v.payable_amount),
        left: Math.max(0, num(v.remaining_amount)),
        status,
        paymentIds: (v.payments || []).filter((p) => p.payment_status === "captured").map((p) => p.id),
      };
    })
    .sort((a, b) => (b.issued || 0) - (a.issued || 0) || b.id - a.id);
}

// The tenant rating (details.jsx riskOf), from the caller's invoices and
// payments: 0 pays on time, 1 regular, 2 medium risk, 3 high risk.
export function ratingOf({ invoices, payments, contracts, overdue }, today = new Date()) {
  const now = today.getTime();
  const nextIssue = (v) => new Date(v.month.getFullYear(), v.month.getMonth() + 1, 1).getTime();
  const byId = {};
  invoices.forEach((v) => (byId[v.id] = v));
  let best = { lv: 0, why: "ontime" };
  const bump = (lv, why) => {
    if (lv > best.lv) best = { lv, why };
  };
  const paid = payments.filter((p) => p.status === "captured" && p.date);
  paid.forEach((p) => {
    const rents = p.invoiceIds.map((id) => byId[id]).filter((v) => v && v.isRent && v.due && v.month);
    if (!rents.length) return;
    let lv = 0;
    let why = "ontime";
    rents.forEach((v) => {
      const on = p.date.getTime();
      const l = on <= v.due.getTime() + DAY - 1 ? 0 : on < nextIssue(v) ? 1 : 2;
      if (l > lv) {
        lv = l;
        why = l === 1 ? "late" : "afterNext";
      }
    });
    if (rents.length >= 3) {
      lv = 3;
      why = "three";
    } else if (rents.length === 2 && lv < 2) {
      lv = 2;
      why = "two";
    }
    if (now - p.date.getTime() > 182 * DAY && lv > 0) lv -= 1;
    bump(lv, why);
  });
  const openRent = invoices.filter((v) => v.isRent && v.status === "overdue");
  if (openRent.length >= 3) bump(3, "unpaid3");
  else if (openRent.length === 2 || openRent.some((v) => v.month && now >= nextIssue(v))) bump(2, "unpaidNext");
  else if (openRent.length === 1) bump(1, "late");
  const obl = contracts.filter((c) => c.active).reduce((s, c) => s + c.rent, 0) || (contracts[0] ? contracts[0].rent : 0);
  if (obl && (overdue / obl) * 100 > 200) bump(3, "pct");
  const last = paid.slice().sort((x, y) => y.date - x.date)[0];
  const ageM = last ? (now - last.date) / (30 * DAY) : 0;
  if (ageM > 6) bump(3, "age6");
  else if (ageM > 2) bump(2, "age2");
  return best;
}

export const RATING = {
  lv: [["السداد بالوقت", "Pays on time"], ["منتظم بالسداد", "Regular payer"], ["متوسط المخاطر", "Medium risk"], ["مخاطر عالية", "High risk"]],
  why: {
    ontime: ["يسدد قبل تاريخ الاستحقاق", "Pays before the due date"],
    late: ["يسدد قبل الفاتورة التالية", "Pays before the next invoice"],
    afterNext: ["يتأخر ولكن يدفع", "Late, but pays"],
    two: ["يتأخر ولكن يدفع", "Late, but pays"],
    unpaidNext: ["يتأخر ولكن يدفع", "Late, but pays"],
    three: ["يدفع 3 أشهر دفعة واحدة", "Pays 3 months at once"],
    unpaid3: ["3 أشهر غير مدفوعة", "3 months unpaid"],
    pct: ["المتأخر يتجاوز ضعف الإيجار", "Overdue is over twice the rent"],
    age2: ["لا دفعات منذ شهرين", "No payment in 2 months"],
    age6: ["لا دفعات منذ 6 أشهر", "No payment in 6 months"],
  },
};

// The payment rows the rating and the cards need: status, date, invoices.
export function paymentFacts(list) {
  return (list || []).map((p) => ({
    id: p.id,
    status: p.payment_status,
    date: p.payment_date ? new Date(p.payment_date) : null,
    invoiceIds: (p.invoices || []).map((i) => i.id),
  }));
}

// "Last month paid": the latest paid rent invoice's month, and when it was paid.
export function lastRentPaid(invoices, payments) {
  const rent = invoices.filter((v) => v.isRent && v.status === "paid" && v.month).sort((a, b) => b.month - a.month)[0];
  if (!rent) return null;
  const pay = payments
    .filter((p) => p.status === "captured" && p.date && p.invoiceIds.includes(rent.id))
    .sort((a, b) => b.date - a.date)[0];
  return { month: rent.month, paidOn: pay ? pay.date : null };
}

// The WhatsApp message of "Send payment link" (details.jsx PayLinkModal).
export function payLinkMessage({ tenant, invoices, link, en }) {
  const open = invoices.filter((v) => v.status === "due" || v.status === "overdue").sort((a, b) => a.due - b.due);
  const total = open.reduce((s, v) => s + v.left, 0);
  const kd = en ? "KD" : "د.ك";
  const lines = open.map((v) => `• ${v.typeTxt} ${v.month ? `${monthName(v.month, en)} ${v.month.getFullYear()}` : ""}: ${fmtKD(v.left)} ${kd}`.replace(/ :/, ":"));
  const msg = en
    ? [`Dear ${tenant.nameEn || tenant.name},`, `This is a reminder that your amount due is ${fmtKD(total)} KD for the following invoices:`, ...lines, "You can pay with KNET using this link:", link, "Thank you,", brand.name.en]
    : [`عزيزي ${tenant.nameAr || tenant.name}،`, `نود تذكيرك بأن المبلغ المستحق عليك هو ${fmtKD(total)} د.ك عن الفواتير التالية:`, ...lines, "يمكنك الدفع عبر كي نت من خلال الرابط:", link, "شكراً لك،", brand.name.ar];
  return { open, total, msg };
}

// File size: "1.2 MB" / "350 KB".
export const fSize = (b) => (b == null ? "" : b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

export function buildDocuments(list, en) {
  return (list || []).map((d) => ({
    id: d.id,
    title: d.description || d.name,
    name: d.name,
    ext: (d.ext || "").toUpperCase(),
    pdf: d.ext === "pdf",
    image: ["jpg", "jpeg", "png", "gif", "webp", "heic"].includes(d.ext),
    size: fSize(d.size),
    dateTxt: fmtDate(parseDay(d.created_at), en),
    url: d.url,
  }));
}

// ---------- Edit (edit.jsx validateTenant) ----------

const AR_RE = /^[؀-ۿ\s\-'.]+$/;

export function validateTenant(v, en) {
  const t = (ar, english) => (en ? english : ar);
  const e = {};
  if (!v.nameEn.trim()) e.nameEn = t("أدخل الاسم بالإنجليزية", "Enter the English name");
  if (!v.nameAr.trim()) e.nameAr = t("أدخل الاسم بالعربية", "Enter the Arabic name");
  else if (!AR_RE.test(v.nameAr.trim())) e.nameAr = t("استخدم الحروف العربية فقط", "Use Arabic letters only");
  if (!v.civilId) e.civilId = t("أدخل الرقم المدني", "Enter the civil ID");
  else if (!/^\d{12}$/.test(v.civilId)) e.civilId = t("يجب أن يتكون الرقم المدني من 12 رقماً", "Civil ID must be 12 digits");
  if (v.paci && !/^\d{8}$/.test(v.paci)) e.paci = t("يتكون الرقم الآلي من 8 أرقام", "PACI is 8 digits");
  if (!v.addressEn.trim()) e.addressEn = t("أدخل العنوان بالإنجليزية", "Enter the address in English");
  if (!v.addressAr.trim()) e.addressAr = t("أدخل العنوان بالعربية", "Enter the address in Arabic");
  if (v.sponsorAr.trim() && !AR_RE.test(v.sponsorAr.trim())) e.sponsorAr = t("استخدم الحروف العربية فقط", "Use Arabic letters only");
  if (!!v.sponsorEn.trim() !== !!v.sponsorAr.trim()) e[v.sponsorEn.trim() ? "sponsorAr" : "sponsorEn"] = t("أدخل الكفيل باللغتين", "Enter the sponsor in both languages");
  return e;
}

export function editValues(t) {
  return {
    nameEn: t.nameEn,
    nameAr: t.nameAr,
    civilId: t.civilId,
    paci: t.paci,
    addressEn: t.address.en,
    addressAr: t.address.ar,
    sponsorEn: t.sponsor.en,
    sponsorAr: t.sponsor.ar,
  };
}

// PATCH /api/tenants/<id>/update/ body.
export function editPayload(v) {
  return {
    user: { english_name: v.nameEn.trim(), arabic_name: v.nameAr.trim() },
    cid: v.civilId,
    paci: v.paci,
    address: v.addressEn.trim(),
    address_ar: v.addressAr.trim(),
    sponsor: v.sponsorEn.trim(),
    sponsor_ar: v.sponsorAr.trim(),
  };
}
