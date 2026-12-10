// Account activation page (design act/app.jsx): form state from the profile
// API, the five steps, validation and what to save. Backend rules live in
// warba_united rentals/company_onboarding.py; keep the two in step.
import { COUNTRY_CODES } from "../auth/flow/parts";

// Same limit the backend uses (MyFatoorah refuses bigger files).
export const MAX_FILE_BYTES = 3 * 1024 * 1024;
export const ACCEPT = ".pdf,.jpg,.jpeg,.png,.bmp,.gif";
const ACCEPT_EXT = ACCEPT.split(",").map((x) => x.slice(1));

export const ibanClean = (v) => (v || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 30);
export const ibanFmt = (v) => ibanClean(v).replace(/(.{4})/g, "$1 ").trim();
export const ibanOk = (v) => /^KW\d{2}[A-Z]{4}[A-Z0-9]{22}$/.test(ibanClean(v));

// The English legal name feeds MyFatoorah: English letters, no Arabic.
export const englishOk = (v) => /[A-Za-z]/.test(v || "") && !/[؀-ۿ]/.test(v || "");

// "+96598765432" or "98765432" -> { cc, digits } for the phone field.
export function splitPhone(mobile) {
  const m = (mobile || "").replace(/\s/g, "");
  if (!m) return { cc: "+965", digits: "" };
  if (!m.startsWith("+")) return { cc: "+965", digits: m.replace(/\D/g, "") };
  const hit = [...COUNTRY_CODES].sort((a, b) => b.c.length - a.c.length).find((x) => m.startsWith(x.c));
  return hit ? { cc: hit.c, digits: m.slice(hit.c.length) } : { cc: "+965", digits: m.slice(1) };
}

export function toForm(profile) {
  const c = profile.company || {};
  const ph = splitPhone(c.mobile);
  return {
    type: c.account_type === "personal" ? "personal" : "company",
    legal: c.legal_name || "",
    legalAr: c.legal_name_ar || "",
    biz: c.trade_name || "",
    addr: c.address || "",
    tcc: ph.cc,
    tphone: ph.digits,
    iban: ibanClean(c.payout_iban),
  };
}

// The API fields for a form, for comparing and saving.
export function apiFields(f) {
  return {
    account_type: f.type,
    legal_name: f.legal.trim(),
    legal_name_ar: f.legalAr.trim(),
    trade_name: f.biz.trim(),
    address: f.addr.trim(),
    company_mobile: f.tphone ? (f.tcc || "+965") + f.tphone : "",
    payout_iban: ibanClean(f.iban),
  };
}

// Only the fields that changed and are valid enough to save now (autosave).
export function patchFor(f, saved, bad = {}) {
  const now = apiFields(f);
  const was = apiFields(saved);
  const out = {};
  Object.keys(now).forEach((k) => {
    if (now[k] === was[k]) return;
    if (k === "payout_iban" && now[k] && !ibanOk(now[k])) return;
    if (k === "legal_name" && now[k] && !englishOk(now[k])) return;
    if (k === "company_mobile" && bad.tphone) return;
    out[k] = now[k];
  });
  return out;
}

export const docsFor = (profile) => (profile.required_documents || []).map((d) => ({ type: d.type, en: d.en, ar: d.ar }));

// The latest document of each type.
export function filesByType(profile) {
  const out = {};
  (profile.documents || []).forEach((d) => {
    if (!out[d.document_type] || d.id > out[d.document_type].id) out[d.document_type] = d;
  });
  return out;
}

export function fileSize(bytes, tr) {
  if (bytes == null) return "";
  if (bytes > 1048576) return (bytes / 1048576).toFixed(1) + tr(" ميجابايت", " MB");
  return Math.max(1, Math.round(bytes / 1024)) + tr(" كيلوبايت", " KB");
}

// A file the page can't send: wrong type or too big ("" when fine).
export function fileProblem(file, tr) {
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  if (!file.name.includes(".") || !ACCEPT_EXT.includes(ext))
    return tr("ارفع ملف PDF أو صورة (JPG أو PNG)", "Upload a PDF or an image (JPG or PNG)");
  if (file.size > MAX_FILE_BYTES) return tr("حجم الملف أكبر من 3 ميجابايت", "File is larger than 3 MB");
  return "";
}

// The five steps on the side card (design acSteps). v is 0..1.
export function steps(f, docs, files, tr) {
  const own = f.type === "personal";
  const up = docs.filter((d) => files[d.type]).length;
  return [
    { k: "phone", t: tr("رقم الهاتف", "Phone number"), v: 1 },
    { k: "legal", t: tr("الاسم القانوني", "Legal name"), v: f.legal.trim() && englishOk(f.legal) && f.legalAr.trim() ? 1 : 0 },
    { k: "details", t: own ? tr("العنوان", "Address") : tr("بيانات الشركة", "Company details"), v: (own || f.biz.trim()) && f.addr.trim() ? 1 : 0 },
    { k: "bank", t: tr("الحساب البنكي", "Bank account"), v: ibanOk(f.iban) ? 1 : 0 },
    { k: "docs", t: tr("المستندات", "Documents"), v: docs.length ? up / docs.length : 1, sub: up + " " + tr("من", "of") + " " + docs.length },
  ];
}

export const percent = (st) => Math.round((st.reduce((s, x) => s + x.v, 0) / st.length) * 100);

// Errors shown when submitting an incomplete request (design submit()).
export function submitErrors(f, st, tr) {
  const e = {};
  if (!f.legal.trim()) e.legal = tr("أدخل الاسم القانوني بالإنجليزية", "Enter the English legal name");
  else if (!englishOk(f.legal)) e.legal = tr("اكتب الاسم بالأحرف الإنجليزية", "Use English letters");
  if (!f.legalAr.trim()) e.legalAr = tr("أدخل الاسم القانوني بالعربية", "Enter the Arabic legal name");
  if (f.type !== "personal" && !f.biz.trim()) e.biz = tr("أدخل الاسم التجاري", "Enter the trade name");
  if (!f.addr.trim()) e.addr = tr("أدخل العنوان", "Enter the address");
  if (!ibanOk(f.iban)) e.iban = f.iban ? tr("رقم IBAN غير صحيح", "Enter a valid IBAN") : tr("أدخل رقم IBAN", "Enter the IBAN");
  if (st[4].v < 1) e.docs = tr("ارفع جميع المستندات المطلوبة", "Upload all required documents");
  return e;
}

// Page state: "active", "sent" (under review), "view" (not the general
// manager) or "form".
export function pageState(profile) {
  const o = profile.onboarding || {};
  if (o.approved) return "active";
  if (o.submitted) return "sent";
  if (!profile.can_edit_company) return "view";
  return "form";
}

// The nav and Settings tag: [label, tone] (design wn-acttag).
export function activationTag(onboarding, tr) {
  if (!onboarding) return null;
  if (onboarding.approved) return [tr("مفعّل", "Active"), "on"];
  if (onboarding.submitted) return [tr("قيد المراجعة", "Under review"), "sent"];
  return [tr("غير مكتمل", "Incomplete"), "todo"];
}
