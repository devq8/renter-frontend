// Tenant registration from a company's invite link (/signup/tenant/:uid): the rules and
// the request, kept apart from the screens so they can be tested. Design: "Tenant
// Registration - Frames" (src/design/Property Management Dashboard/ten/register.jsx).
//
// Backend: users/APIs (TenantCreateSerializer, POST /api/auth/signup/tenant/<uid>/,
// multipart). The company's own uid identifies who invited the tenant.

export const MB = 1024 * 1024;
export const MAX_FILE = 5 * MB;
export const MAX_FILES = 10;
export const RESEND_SECONDS = 180;

// [ar, en] pairs, read with tr(...pair).
export const STEPS = [
  { short: ["نوع المستأجر", "Tenant type"], title: ["نوع المستأجر", "Tenant type"], desc: ["اختر صفتك في الاستئجار.", "Choose how you are renting."] },
  { short: ["اسمك", "Your name"], title: ["اسمك", "Your name"], desc: ["أدخل اسمك الكامل بالإنجليزية والعربية.", "Enter your full name in English and Arabic."] },
  { short: ["تأكيد واتساب", "Verify WhatsApp"], title: ["تأكيد رقم واتساب", "Verify WhatsApp number"], desc: ["سنرسل رمزاً من 4 أرقام إلى واتساب لتأكيد رقمك.", "We'll send a 4-digit code to your WhatsApp to confirm your number."] },
  { short: ["الحساب", "Account"], title: ["الحساب", "Account"], desc: ["ستستخدم بريدك الإلكتروني وكلمة المرور لتسجيل الدخول.", "You'll use your email and password to sign in."] },
  { short: ["الهوية والعنوان", "ID and address"], title: ["الهوية والعنوان", "ID and address"], desc: ["أدخل رقمك المدني وعنوانك الحالي.", "Enter your civil ID and your current address."] },
  { short: ["المستندات", "Documents"], title: ["المستندات", "Documents"], desc: ["", ""] },
  { short: ["المراجعة", "Review"], title: ["راجع معلوماتك", "Review your information"], desc: ["تحقق من بياناتك قبل التسجيل. يمكنك تعديل أي قسم.", "Check your details before you register. You can edit any section."] },
];
export const LAST = STEPS.length; // the review step

export const EMPTY = {
  type: null, // "individual" | "company"
  coEn: "",
  coAr: "",
  nameEn: "",
  nameAr: "",
  wa: "", // 8-digit Kuwaiti number
  otp: "idle", // idle | sending | sent | checking | error | verified
  code: "",
  phoneToken: "",
  email: "",
  pw: "",
  pw2: "",
  civilId: "",
  address: "",
  sponsor: "",
  paci: "",
};

export const onlyDigits = (v, max) => String(v || "").replace(/\D/g, "").slice(0, max);

// Arabic letters (with harakat and tatweel), spaces and a few separators.
const AR_RE = /^[؀-ۿݐ-ݿ\s.\-'()]+$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const KW_MOBILE_RE = /^[4569]\d{7}$/;

// Field errors for the whole form, in the page language. tr(ar, en).
export function validate(d, tr) {
  const E = {};
  if (d.type === "company") {
    if (!d.coEn.trim()) E.coEn = tr("أدخل اسم الشركة بالإنجليزية", "Enter the company name in English");
    if (!d.coAr.trim()) E.coAr = tr("أدخل اسم الشركة بالعربية", "Enter the company name in Arabic");
    else if (!AR_RE.test(d.coAr.trim())) E.coAr = tr("استخدم الحروف العربية فقط", "Use Arabic letters only");
  }
  if (!d.nameEn.trim()) E.nameEn = tr("أدخل اسمك بالإنجليزية", "Enter your name in English");
  if (!d.nameAr.trim()) E.nameAr = tr("أدخل اسمك بالعربية", "Enter your name in Arabic");
  else if (!AR_RE.test(d.nameAr.trim())) E.nameAr = tr("استخدم الحروف العربية فقط", "Use Arabic letters only");
  if (!KW_MOBILE_RE.test(d.wa))
    E.wa = d.wa ? tr("أدخل رقم هاتف كويتياً من 8 أرقام", "Enter an 8-digit Kuwaiti mobile number") : tr("أدخل رقم واتساب", "Enter your WhatsApp number");
  if (!d.email) E.email = tr("أدخل بريدك الإلكتروني", "Enter your email");
  else if (!EMAIL_RE.test(d.email)) E.email = tr("أدخل بريداً إلكترونياً صحيحاً", "Enter a valid email address");
  if (d.pw.length < 8) E.pw = d.pw ? tr("استخدم 8 أحرف على الأقل", "Use at least 8 characters") : tr("أدخل كلمة المرور", "Enter a password");
  if (!d.pw2) E.pw2 = tr("أكّد كلمة المرور", "Confirm your password");
  else if (d.pw2 !== d.pw) E.pw2 = tr("كلمتا المرور غير متطابقتين", "Passwords don't match");
  if (!d.civilId) E.civilId = tr("أدخل رقمك المدني", "Enter your civil ID");
  else if (!/^\d{12}$/.test(d.civilId)) E.civilId = tr("يجب أن يتكون الرقم المدني من 12 رقماً", "Civil ID must be 12 digits");
  if (!d.address.trim()) E.address = tr("أدخل عنوانك", "Enter your address");
  return E;
}

// Whether step n (1..LAST) is complete.
export function stepValid(n, d, E, files) {
  switch (n) {
    case 1:
      return !!d.type && !E.coEn && !E.coAr;
    case 2:
      return !E.nameEn && !E.nameAr;
    case 3:
      return d.otp === "verified";
    case 4:
      return !E.email && !E.pw && !E.pw2;
    case 5:
      return !E.civilId && !E.address;
    case 6:
      return files.length > 0;
    default:
      return true;
  }
}

// Add picked or dropped files: over-size files and files past the limit are refused
// with a message each; the rest are kept.
export function addFiles(current, picked, tr) {
  const files = current.slice();
  const errors = [];
  for (const f of Array.from(picked || [])) {
    if (f.size > MAX_FILE) {
      errors.push(`${f.name} — ${tr("حجم الملف أكبر من 5 ميغابايت", "File is larger than 5 MB")}`);
      continue;
    }
    if (files.length >= MAX_FILES) {
      errors.push(tr("يمكنك رفع 10 ملفات كحد أقصى", "You can upload up to 10 files"));
      break;
    }
    files.push(f);
  }
  return { files, errors };
}

export function fileSize(bytes) {
  if (bytes >= MB) return (bytes / MB).toFixed(1) + " MB";
  return Math.max(1, Math.round(bytes / 1024)) + " KB";
}

// The multipart body TenantCreateSerializer reads; files go as files[0], files[1], ...
// The phone token proves the WhatsApp code check (verify_code) passed.
export function signupForm(d, files) {
  const fd = new FormData();
  const company = d.type === "company";
  const put = (k, v) => fd.append(k, v == null ? "" : v);
  put("english_name", d.nameEn.trim());
  put("arabic_name", d.nameAr.trim());
  put("company_name_en", company ? d.coEn.trim() : "");
  put("company_name_ar", company ? d.coAr.trim() : "");
  put("mobile", d.wa);
  put("email", d.email.trim());
  put("password", d.pw);
  put("cid", d.civilId);
  put("address", d.address.trim());
  put("sponsor", d.sponsor.trim());
  put("paci", d.paci);
  put("mobile_verified", "true");
  if (d.phoneToken) put("phone_token", d.phoneToken);
  files.forEach((f, i) => fd.append(`files[${i}]`, f));
  return fd;
}

// The company behind the invite link (GET /api/managers/<uid>/, CompanySerializer):
// its legal name, else the account holder's name in the page language.
export function managerName(data, en) {
  if (!data) return "";
  const u = data.user || {};
  const person = en ? u.english_name || u.arabic_name : u.arabic_name || u.english_name;
  return (data.legal_name || "").trim() || (person || "").trim();
}

// Backend messages: some are "English / Arabic" in one string (DUPLICATE_*_MESSAGE);
// show the half for the page language.
export function pickLang(message, en) {
  const s = String(message || "");
  const i = s.indexOf(" / ");
  if (i < 0 || !/[؀-ۿ]/.test(s.slice(i + 3))) return s;
  return en ? s.slice(0, i).trim() : s.slice(i + 3).trim();
}

// The backend refused the phone_token (missing, expired after 30 min, or for another
// number): the tenant has to verify the WhatsApp number again.
export function needsReverify(err) {
  const data = err && err.response && err.response.data;
  return !!(data && typeof data === "object" && data.phone_token);
}

// The message to show for a failed registration request.
export function signupError(err, tr, en) {
  const data = err && err.response && err.response.data;
  if (data && typeof data === "object") {
    const first = (v) => (Array.isArray(v) ? v[0] : v);
    if (data.error) return pickLang(first(data.error), en);
    if (data.cid) return tr("الرقم المدني غير صحيح أو مسجل مسبقاً.", "The civil ID is not valid or is already registered.");
    if (data.email) return tr("البريد الإلكتروني غير صحيح.", "The email address is not valid.");
    if (data.mobile) return tr("رقم الهاتف غير صحيح.", "The mobile number is not valid.");
  }
  if (err && err.response && err.response.status === 404)
    return tr("رابط الدعوة غير صالح. اطلب رابطاً جديداً من مدير العقار.", "This invite link is not valid. Ask your property manager for a new one.");
  return tr("تعذّر التسجيل. يرجى المحاولة مرة أخرى أو التواصل مع مدير العقار.", "We couldn't register you. Please try again or contact your property manager.");
}

// The message for a failed "send code" request.
export function sendCodeError(err, tr, en) {
  const res = err && err.response;
  if (res && res.status === 409)
    return tr("هذا الرقم مسجل بحساب آخر. سجّل الدخول أو استخدم رقماً آخر.", "This number is already registered. Sign in, or use another number.");
  if (res && res.status === 429) return tr("طلبات كثيرة. حاول مرة أخرى بعد 3 دقائق.", "Too many requests. Please try again in 3 minutes.");
  if (res && res.data && res.data.error) return pickLang(res.data.error, en);
  return tr("تعذّر إرسال الرمز. حاول مرة أخرى لاحقاً.", "We couldn't send the code. Please try again later.");
}
