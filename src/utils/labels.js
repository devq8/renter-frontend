/**
 * Bilingual display labels for subscription plans and company member roles.
 *
 * Names are kept in sync with the backend choices:
 *   rentals/models.py  SUBSCRIPTION_PLAN_CHOICES
 *   rentals/models.py  CompanyMember.ROLE_CHOICES
 */

export const PLAN_NAMES = {
  company_owned:   { en: "Company owned",   ar: "ملك الشركة" },
  rc_basic:        { en: "Basic Plan",      ar: "الباقة الأساسية" },
  rc_plus:         { en: "Plus Plan",       ar: "باقة بلس" },
  full_management: { en: "Full Management", ar: "إدارة كاملة" },
};

export const ROLE_NAMES = {
  general_manager:  { en: "General Manager",  ar: "المدير العام" },
  accountant:       { en: "Accountant",       ar: "المحاسب" },
  property_manager: { en: "Property Manager", ar: "مدير العقار" },
  viewer:           { en: "Viewer",           ar: "مشاهد" },
};

/**
 * Returns the localized plan name for `code`.
 *
 * Falls back to splitting the backend's bilingual `display` string
 * ("Basic Plan / الباقة الأساسية") when `code` is unknown, so future
 * plans added on the backend still show something sensible.
 *
 * @param {string|null|undefined} code  – e.g. "rc_basic"
 * @param {boolean} en                  – true for English, false for Arabic
 * @param {string} [display]            – raw backend display string
 * @returns {string}
 */
export function planName(code, en, display) {
  if (code && PLAN_NAMES[code]) {
    return en ? PLAN_NAMES[code].en : PLAN_NAMES[code].ar;
  }
  // Fallback: split the bilingual backend label on " / "
  if (display) {
    const parts = display.split(" / ");
    if (parts.length === 2) {
      return en ? parts[0].trim() : parts[1].trim();
    }
    return display;
  }
  return "";
}

/**
 * Returns the localized account type label.
 *
 * Priority:
 *  1. Admin → "مدير النظام" / "Admin"
 *  2. Known company role → that role's localized name
 *  3. Fallback → "حساب مالك" / "Owner account"
 *
 * @param {{ isAdmin?: boolean, role?: string|null }} opts
 * @param {boolean} en  – true for English, false for Arabic
 * @returns {string}
 */
export function accountLabel({ isAdmin, role } = {}, en) {
  if (isAdmin) {
    return en ? "Admin" : "مدير النظام";
  }
  if (role && ROLE_NAMES[role]) {
    return en ? ROLE_NAMES[role].en : ROLE_NAMES[role].ar;
  }
  return en ? "Owner account" : "حساب مالك";
}
