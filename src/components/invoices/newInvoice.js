// Form logic for the "New invoice" modal (NewInvoiceModal.jsx), following
// the new-invoice modal in ../mullak_frontend_web/src/design/mullak/InvoicesBody.dc.html. Pure, tested in newInvoice.test.js.
import { fmtKD, monthLabel, MONTH_NAMES } from "./model";

export const RUNNING = ["ACTIVE", "BLOCKED"];
export const RENT_TYPE = "Rent";

const pick = (en, english, arabic) => (en ? english || arabic : arabic || english) || "";
const pad = (n) => String(n).padStart(2, "0");
export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// Dates in the form are typed day first: "dd/mm/yyyy".
export const fmtDay = (d) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;

// "dd/mm/yyyy" → Date, or null when it isn't a real calendar day.
export function parseDayText(text) {
  const m = String(text || "").replace(/\u200F/g, "").match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return null;
  const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  return d.getDate() === Number(m[1]) && d.getMonth() === Number(m[2]) - 1 ? d : null;
}

// Typing mask: keeps up to 8 digits and adds the slashes, "30112026" → "30/11/2026".
export function maskDate(input) {
  const digits = String(input || "").replace(/\D/g, "").slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join("/");
}

// What the field shows: in Arabic a right-to-left mark around each slash keeps
// day, month, year reading from the right ("30/11/2026" with the day rightmost).
export const showDate = (text, en) => (en ? text : String(text || "").split("/").join("\u200F/\u200F"));

// "2026-01-31" (or an ISO datetime) → "31/01/2026"; "" when missing.
function isoToDay(v) {
  const m = String(v || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : "";
}

// /api/contracts/ rows → the contract picker's options. Only running
// contracts, unless `keepId` names one (the contract page's locked contract).
export function contractOptions(contracts, en, keepId) {
  const t = (ar, english) => (en ? english : ar);
  return (contracts || [])
    .filter((c) => RUNNING.includes(c.status) || String(c.id) === String(keepId ?? ""))
    .map((c) => {
      const user = c.tenant?.user || {};
      const prop = c.unit?.property_fk || {};
      const tenant = pick(en, user.english_name, user.arabic_name);
      const unit = `${t("وحدة", "Unit")} ${pick(en, c.unit?.number, c.unit?.number_ar)} · ${pick(en, prop.name, prop.name_ar)}`;
      const method = c.get_notification_method_display;
      const to = method === "Email" ? c.notification_email : c.notification_mobile;
      return {
        value: String(c.id),
        label: `${unit} · ${tenant}`,
        tenant,
        unit,
        rent: c.rent != null && c.rent !== "" ? Number(c.rent) : null,
        from: isoToDay(c.start_date),
        to: isoToDay(c.end_date),
        ntf: method && to ? { label: method === "Email" ? t("البريد الإلكتروني", "email") : t("واتساب", "WhatsApp"), to } : null,
      };
    });
}

// /api/invoices/types/ → select options, Rent first.
export function typeOptions(types, en) {
  return [...(types || [])]
    .sort((a, b) => (b.name === RENT_TYPE) - (a.name === RENT_TYPE))
    .map((x) => ({ value: String(x.id), label: pick(en, x.name, x.name_ar), name: x.name, name_ar: x.name_ar }));
}

// Starting values: issued today, due in a week, covering the due month.
export function initialForm(today = new Date(), contract = "") {
  const due = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 7);
  return {
    contract: contract ? String(contract) : "",
    type: "",
    titleAr: "",
    titleEn: "",
    descAr: "",
    descEn: "",
    invoiceDate: fmtDay(today),
    dueDate: fmtDay(due),
    fromDate: fmtDay(new Date(due.getFullYear(), due.getMonth(), 1)),
    toDate: fmtDay(new Date(due.getFullYear(), due.getMonth() + 1, 0)),
    amount: "",
    discount: "",
    cancel: false,
    docs: [],
  };
}

// Keeps digits and one decimal point, at most 3 decimals (fils).
export function cleanAmount(value) {
  const s = String(value ?? "").replace(/[^0-9.]/g, "");
  const [int, ...rest] = s.split(".");
  return rest.length ? `${int}.${rest.join("").slice(0, 3)}` : int;
}

export const netAmount = (form) => Math.max(0, (parseFloat(form.amount) || 0) - (parseFloat(form.discount) || 0));

// Placeholder title for the chosen type and the due month, e.g. "إيجار · ديسمبر 2026".
export function titlePlaceholder(type, dueDate, en) {
  const due = parseDayText(dueDate);
  const month = due ? monthLabel(iso(due).slice(0, 7), en) : "";
  const name = type ? (en ? type.name : type.name_ar || type.name) : en ? "Invoice" : "فاتورة";
  return month ? `${name} · ${month}` : name;
}

// Field errors for the form (keys match the form fields).
export function validate(form, en) {
  const t = (ar, english) => (en ? english : ar);
  const e = {};
  const amount = parseFloat(form.amount) || 0;
  const discount = parseFloat(form.discount) || 0;
  if (!form.contract) e.contract = t("اختر العقد", "Select a contract");
  if (!form.type) e.type = t("اختر نوع الفاتورة", "Select the invoice type");
  if (!form.titleAr.trim() && !form.titleEn.trim()) e.titleAr = t("أدخل عنوان الفاتورة", "Enter the invoice title");
  if (amount <= 0) e.amount = t("أدخل مبلغاً أكبر من صفر", "Enter an amount above zero");
  if (discount > amount && amount > 0) e.discount = t("الخصم لا يمكن أن يتجاوز المبلغ", "Discount can't exceed the amount");
  ["invoiceDate", "dueDate", "fromDate", "toDate"].forEach((k) => {
    if (!parseDayText(form[k])) e[k] = form[k] ? t("أدخل تاريخاً صحيحاً (يوم/شهر/سنة)", "Enter a valid date (dd/mm/yyyy)") : t("أدخل التاريخ", "Enter the date");
  });
  const from = parseDayText(form.fromDate);
  const to = parseDayText(form.toDate);
  if (from && to && to < from) e.toDate = t("يجب أن يكون بعد تاريخ البداية", "Must be after the from date");
  return e;
}

// Form → POST /api/invoices/add/ body.
export function toPayload(form) {
  const discount = parseFloat(form.discount) || 0;
  return {
    contract: Number(form.contract),
    invoice_type: Number(form.type),
    invoice_title: form.titleEn.trim(),
    invoice_title_ar: form.titleAr.trim(),
    description: form.descEn.trim(),
    description_ar: form.descAr.trim(),
    invoice_date: iso(parseDayText(form.invoiceDate)),
    due_date: iso(parseDayText(form.dueDate)),
    from_date: iso(parseDayText(form.fromDate)),
    to_date: iso(parseDayText(form.toDate)),
    invoice_amount: (parseFloat(form.amount) || 0).toFixed(3),
    discount_value: discount > 0 ? discount.toFixed(3) : null,
    cancelled: !!form.cancel,
  };
}

// Backend field errors → form field errors.
const SERVER_FIELDS = {
  contract: "contract",
  invoice_type: "type",
  invoice_title: "titleAr",
  invoice_title_ar: "titleAr",
  invoice_amount: "amount",
  discount_value: "discount",
  invoice_date: "invoiceDate",
  due_date: "dueDate",
  from_date: "fromDate",
  to_date: "toDate",
};
export function serverErrors(data) {
  const out = {};
  if (!data || typeof data !== "object") return out;
  Object.entries(data).forEach(([k, v]) => {
    if (SERVER_FIELDS[k]) out[SERVER_FIELDS[k]] = Array.isArray(v) ? v.join(" ") : String(v);
  });
  return out;
}

export const kd = fmtKD;

export const fileSize = (n) => (n >= 1e6 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
export const DOC_TYPES = [".pdf", ".jpg", ".jpeg", ".png"];
export const MAX_DOC_BYTES = 10 * 1024 * 1024;

// ---- Rent months (design PropertyDetailsAR.dc.html, rent-month picker) ----
// Months are "YYYY-MM" keys. `info` is GET /api/contracts/<id>/rent-months/:
// { first, last, taken, rent, due_day }. A month can be picked when it's within
// the contract and has no rent invoice yet.

const nextKey = (k) => {
  let [y, m] = k.split("-").map(Number);
  m += 1;
  if (m > 12) { m = 1; y += 1; }
  return `${y}-${pad(m)}`;
};

export const monthFree = (info, k) => !!info && k >= info.first && k <= info.last && !(info.taken || []).includes(k);

// The year the picker opens on: this year when the contract covers it, else
// the nearest end of the contract.
export function startYear(info, today = new Date()) {
  const y = today.getFullYear();
  if (!info) return y;
  return Math.min(Math.max(y, Number(info.first.slice(0, 4))), Number(info.last.slice(0, 4)));
}

// A click on month `k`: the first click starts a range, the second ends it and
// takes every free month in between (taken months are left out).
export function pickMonth(sel, k, info) {
  if (!monthFree(info, k)) return sel;
  if (!sel.start || sel.end) return { start: k, end: null, months: [k] };
  const [a, b] = k < sel.start ? [k, sel.start] : [sel.start, k];
  const months = [];
  for (let x = a, g = 0; g < 120; x = nextKey(x), g++) {
    if (monthFree(info, x)) months.push(x);
    if (x === b) break;
  }
  return { start: a, end: b, months };
}
export const NO_MONTHS = { start: null, end: null, months: [] };

// The 12 buttons of `year`.
export function monthGrid(year, sel, info, en) {
  const names = MONTH_NAMES[en ? "en" : "ar"];
  return names.map((n, i) => {
    const k = `${year}-${pad(i + 1)}`;
    const on = sel.months.includes(k);
    const taken = !!info && (info.taken || []).includes(k);
    return {
      k,
      label: en ? n.slice(0, 3) : n,
      name: `${n} ${year}`,
      on,
      edge: on && (k === sel.start || k === sel.end || sel.months.length === 1),
      taken,
      off: !monthFree(info, k),
    };
  });
}

const monthShort = (k, en) => {
  const [y, m] = k.split("-").map(Number);
  const n = MONTH_NAMES[en ? "en" : "ar"][m - 1];
  return `${en ? n.slice(0, 3) : n} ${y}`;
};

// What the picker button reads.
export function monthsText(months, en) {
  const t = (ar, english) => (en ? english : ar);
  if (!months.length) return t("اختر الأشهر", "Choose the months");
  if (months.length === 1) return monthShort(months[0], en);
  const n = months.length;
  return `${n} ${t(n <= 10 ? "أشهر" : "شهراً", "months")} · ${monthShort(months[0], en)} – ${monthShort(months[n - 1], en)}`;
}

// The invoices that will be created: one per month, the whole month, due on the due day.
export function rentRows(months, info, discount, en) {
  const rent = Number(info?.rent) || 0;
  const net = Math.max(0, rent - (parseFloat(discount) || 0));
  const due = info?.due_day || 5;
  return months.map((k) => {
    const [y, m] = k.split("-").map(Number);
    const n = MONTH_NAMES[en ? "en" : "ar"][m - 1];
    return {
      k,
      title: `${en ? "Rent" : "إيجار"} · ${n} ${y}`,
      from: fmtDay(new Date(y, m - 1, 1)),
      to: fmtDay(new Date(y, m, 0)),
      due: fmtDay(new Date(y, m - 1, due)),
      amt: net,
    };
  });
}

// Field errors for the rent-months form.
export function validateRent(form, info, en) {
  const t = (ar, english) => (en ? english : ar);
  const e = {};
  if (!form.contract) e.contract = t("اختر العقد", "Select a contract");
  if (!form.months.length) e.months = t("اختر شهراً واحداً على الأقل", "Choose at least one month");
  const rent = Number(info?.rent) || 0;
  if ((parseFloat(form.discount) || 0) > rent && rent > 0) e.discount = t("الخصم لا يمكن أن يتجاوز الإيجار", "Discount can't exceed the rent");
  return e;
}

// Backend 400 → form errors ({ months, taken, discount_value }).
export function rentServerErrors(data) {
  const out = {};
  if (!data || typeof data !== "object") return out;
  const s = (v) => (Array.isArray(v) ? v.join(" ") : String(v));
  if (data.months) out.months = s(data.months);
  if (data.discount_value) out.discount = s(data.discount_value);
  if (data.contract) out.contract = s(data.contract);
  return out;
}
