// Edit / Renew contract (design: ../mullak_frontend_web/src/design/mullak/ContractDetailsBody.dc.html, mx edit modal; renew).
// Pure helpers, unit-tested. Backend: PATCH /api/contracts/<id>/terms/ and
// POST /api/contracts/<id>/renew/ (rentals/contract_terms.py).

const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s) => {
  const [y, m, d] = String(s || "").slice(0, 10).split("-").map(Number);
  return y && m && d ? new Date(y, m - 1, d) : null;
};
export const fmtD = (s) => {
  const d = parse(s);
  return d ? `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}` : "";
};

// Money as typed: digits and one dot, at most 3 decimals.
export function cleanMoney(v) {
  const s = String(v ?? "").replace(/[^\d.]/g, "");
  const [a, ...b] = s.split(".");
  return b.length ? `${a}.${b.join("").slice(0, 3)}` : a;
}
export const money = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};
export const kd3 = (n) => Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const toApi = (v) => money(v).toFixed(3);

// The renewal period: from the day after the current end, `months` long
// (same rule as the backend: start + months − 1 day).
export function renewalPeriod(endDate, months) {
  const end = parse(endDate);
  if (!end) return { start: "", end: "" };
  const start = new Date(end.getFullYear(), end.getMonth(), end.getDate() + 1);
  const target = new Date(start.getFullYear(), start.getMonth() + Number(months), 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  const next = new Date(target.getFullYear(), target.getMonth(), Math.min(start.getDate(), lastDay));
  next.setDate(next.getDate() - 1);
  return { start: iso(start), end: iso(next) };
}

// "+5.0% vs current net rent" style change (one decimal), 0 when unchanged.
export function pctChange(newNet, curNet) {
  if (!curNet) return 0;
  return Math.round(((newNet - curNet) / curNet) * 1000) / 10;
}

// What the edit dialog starts from (the contract as the API sends it).
export function editInitial(c) {
  const dep = c.deposit;
  return {
    start: c.start_date || "",
    end: c.end_date || "",
    contractDate: c.contract_date || "",
    first: c.first_payment_date || "",
    use: c.usage_purpose != null ? String(c.usage_purpose) : "",
    rent: c.rent != null ? kd3(c.rent).replace(/,/g, "") : "",
    disc: kd3(c.rent_discount || 0).replace(/,/g, ""),
    dep: dep ? String(dep.amount ?? "") : c.deposit_amount != null ? String(c.deposit_amount) : "",
    method: c.notification_method || NOTIFY_KEY[c.get_notification_method_display] || "wap",
    mobile: c.notification_mobile || "",
    email: c.notification_email || "",
    flex: !!c.flexible,
    exempt: !!c.auto_block_exempt,
  };
}
const NOTIFY_KEY = { WhatsApp: "wap", SMS: "sms", Email: "eml" };

// Field errors in the dialog's own words (the backend checks the same rules).
// Notification fields are checked only when one of them changes (as the
// backend does), so old contracts with a blank address can still be edited.
export function editErrors(f, en, init) {
  const t = (a, e) => (en ? e : a);
  const e = {};
  if (!f.start) e.start = t("أدخل تاريخ البداية", "Enter the start date");
  if (!f.end) e.end = t("أدخل تاريخ النهاية", "Enter the end date");
  if (f.start && f.end && f.end < f.start) e.end = t("النهاية قبل البداية", "The end is before the start");
  if (!f.first) e.first = t("أدخل تاريخ أول دفعة", "Enter the first payment date");
  else if ((f.start && f.first < f.start) || (f.end && f.first > f.end))
    e.first = t("يجب أن يكون ضمن مدة العقد", "Must be within the contract term");
  if (!(money(f.rent) > 0)) e.rent = t("أدخل الإيجار الشهري", "Enter the monthly rent");
  if (money(f.disc) > money(f.rent)) e.disc = t("الخصم أكبر من الإيجار", "Discount exceeds rent");
  const ntf = !init || f.method !== init.method || f.mobile.trim() !== init.mobile || f.email.trim() !== init.email;
  if (ntf) {
    if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = t("بريد إلكتروني غير صحيح", "Enter a valid email");
    if (f.method === "eml" && !f.email.trim()) e.email = t("أدخل بريد الإشعار", "Enter the notification email");
    if ((f.method === "wap" || f.method === "sms") && !f.mobile.trim()) e.mobile = t("أدخل هاتف الإشعار", "Enter the notification mobile");
  }
  return e;
}

// Only what changed, in the API's names and formats.
export function editBody(init, f, { depLocked = false } = {}) {
  const b = {};
  const date = (k, api) => f[k] !== init[k] && (b[api] = f[k] || null);
  date("start", "start_date");
  date("end", "end_date");
  date("contractDate", "contract_date");
  date("first", "first_payment_date");
  if (f.use !== init.use) b.usage_purpose = f.use ? Number(f.use) : null;
  if (money(f.rent) !== money(init.rent)) b.rent = toApi(f.rent);
  if (money(f.disc) !== money(init.disc)) b.rent_discount = toApi(f.disc);
  if (!depLocked && money(f.dep) !== money(init.dep)) b.deposit_amount = toApi(f.dep);
  if (f.method !== init.method) b.notification_method = f.method;
  if (f.mobile.trim() !== init.mobile) b.notification_mobile = f.mobile.trim();
  if (f.email.trim() !== init.email) b.notification_email = f.email.trim();
  if (f.flex !== init.flex) b.flexible = f.flex;
  if (f.exempt !== init.exempt) b.auto_block_exempt = f.exempt;
  return b;
}

// Backend 400 → {field: message} keyed like the dialog's fields.
const API_FIELD = {
  start_date: "start",
  end_date: "end",
  contract_date: "contractDate",
  first_payment_date: "first",
  usage_purpose: "use",
  rent: "rent",
  rent_discount: "disc",
  deposit_amount: "dep",
  notification_mobile: "mobile",
  notification_email: "email",
  months: "months",
};
export function apiErrors(data) {
  const out = {};
  if (!data || typeof data !== "object") return out;
  Object.entries(data).forEach(([k, v]) => {
    const msg = Array.isArray(v) ? v.join(" ") : typeof v === "string" ? v : "";
    if (msg && API_FIELD[k]) out[API_FIELD[k]] = msg;
  });
  return out;
}
export function apiMessage(err, fallback) {
  const d = err?.response?.data;
  if (d && typeof d === "object") {
    if (typeof d.message === "string") return d.message;
    const first = Object.values(d).find((v) => typeof v === "string" || (Array.isArray(v) && typeof v[0] === "string"));
    if (first) return Array.isArray(first) ? first[0] : first;
  }
  return fallback;
}
