// Pure data shaping for the tenant checkout, payment history and receipt.
// Inputs are the backend responses (Django: rentals/APIs/views.py
//   CheckoutDetailsView  GET /api/checkout/<uid>/
//   PaymentsListView     GET /api/payments/?uid=<uid>        (captured only)
//   checkout_response    GET /api/checkout/response/?data=… | ?payment_id=…&uid=…
// ). Money is KWD with 3 decimals; amounts arrive as strings or numbers.

export const num = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};
// Round to fils so sums of 3-decimal amounts don't drift (0.1 + 0.2 …).
export const fils = (n) => Math.round(num(n) * 1000) / 1000;
export const kd = (n) => {
  const [i, f] = fils(n).toFixed(3).split(".");
  return i.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "." + f;
};

const EPS = 0.0005;

// ---------- invoices ----------

// Invoice types come from the backend as a name ("Rent", "Water", …).
export function kindOf(type) {
  const t = String(type || "").toLowerCase();
  if (t.includes("rent") || t.includes("إيجار")) return "rent";
  if (t.includes("water") || t.includes("مياه")) return "water";
  if (t.includes("electric") || t.includes("كهرباء")) return "electricity";
  return "other";
}
export const KIND = {
  rent: { ar: "إيجار", en: "Rent", icon: "Home" },
  water: { ar: "مياه", en: "Water", icon: "Water" },
  electricity: { ar: "كهرباء", en: "Electricity", icon: "Flash" },
  other: { ar: null, en: null, icon: "Receipt" },
};
export const kindLabel = (inv, en) => {
  const k = KIND[inv.kind];
  return (en ? k.en : k.ar) || (!en && inv.typeAr) || inv.type || "";
};
// An invoice's title and description in the page language. Older invoices may have
// no Arabic text, so Arabic falls back to English.
export const invTitle = (inv, en) => (!en && inv.titleAr) || inv.title;
export const invDescription = (inv, en) => (!en && inv.descriptionAr) || inv.description;

// Backend Invoice.invoice_status: Paid | Cancelled | Overdue | Upcoming | Not Paid
export const INVOICE_STATUS = {
  Overdue: ["danger", "متأخرة", "Overdue"],
  Upcoming: ["warning", "مستحقة", "Due"],
  "Not Paid": ["neutral", "غير مدفوعة", "Not paid"],
  Paid: ["success", "مدفوعة", "Paid"],
  Cancelled: ["neutral", "ملغاة", "Cancelled"],
};

const monthKey = (date) => String(date || "").slice(0, 7);

function shapeInvoice(i) {
  const amount = fils(i.invoice_amount);
  const discount = fils(i.discount_value);
  const remaining = i.remaining_amount != null ? fils(i.remaining_amount) : fils(amount - discount);
  return {
    id: i.id,
    title: i.invoice_title || "",
    titleAr: i.invoice_title_ar || "",
    type: i.invoice_type || "",
    typeAr: i.invoice_type_ar || "",
    kind: kindOf(i.invoice_type),
    status: i.invoice_status || "",
    issued: i.invoice_date,
    due: i.due_date,
    from: i.from_date,
    to: i.to_date,
    description: i.description || "",
    descriptionAr: i.description_ar || "",
    amount,
    discount,
    // What is still owed. Lower than amount − discount when part was paid before.
    remaining,
    paidBefore: Math.max(0, fils(amount - discount - remaining)),
    month: monthKey(i.due_date),
  };
}

// ---------- contracts ----------

function shapeContract(c) {
  const unit = c.unit || {};
  const prop = unit.property_fk || {};
  // AreaSerializer sends an object; some payloads send just the name.
  const area = prop.area && typeof prop.area === "object" ? prop.area : { name: prop.area || "" };
  // The backend sends the party on the unit's running contract (unit.active_contract).
  // Only use it when that is this contract: after a tenant leaves, the unit's running
  // contract belongs to the next tenant.
  const own = unit.active_contract && unit.active_contract.id === c.id ? unit.active_contract : {};
  const party = {
    en: c.party_name_en || own.party_name_en || "",
    ar: c.party_name_ar || own.party_name_ar || "",
  };
  const invoices = (c.invoices || [])
    .filter((i) => i && i.id != null)
    .map(shapeInvoice)
    .filter((i) => i.remaining > EPS)
    .sort((a, b) => String(a.due).localeCompare(String(b.due)) || a.id - b.id);
  return {
    id: c.id,
    no: "#" + c.id,
    status: c.status || "",
    flexible: !!c.flexible,
    start: c.start_date,
    rent: fils(c.rent),
    unit: unit.number || "",
    unitAr: unit.number_ar || unit.number || "",
    floorEn: unit.floor_name || unit.floor || "",
    floorAr: unit.floor_name_ar || unit.floor_name || unit.floor || "",
    typeEn: (unit.unit_type && unit.unit_type.name) || "",
    typeAr: (unit.unit_type && (unit.unit_type.name_ar || unit.unit_type.name)) || "",
    propEn: prop.name || prop.name_ar || "",
    propAr: prop.name_ar || prop.name || "",
    areaEn: area.name || prop.address || "",
    areaAr: area.name_ar || prop.address_ar || area.name || prop.address || "",
    companyId: c.company_id != null ? c.company_id : null,
    companyEn: c.company_name || "",
    companyAr: c.company_name_ar || c.company_name || "",
    // The contract party (Contract.party_name_*): who the contract and receipts name.
    partyEn: party.en || party.ar,
    partyAr: party.ar || party.en,
    invoices,
  };
}

// ---------- tenant ----------

export function shapeTenant(t) {
  const u = (t && t.user) || {};
  return {
    id: u.id,
    nameEn: u.company_name_en || u.english_name || u.company_name_ar || u.arabic_name || "",
    nameAr: u.company_name_ar || u.arabic_name || u.company_name_en || u.english_name || "",
    englishName: u.english_name || "",
    civilId: (t && t.cid) || "",
    mobile: u.mobile || "",
    email: u.email || "",
  };
}

export function fmtPhone(mobile) {
  const d = String(mobile || "").replace(/\D/g, "");
  if (!d) return "";
  const local = d.length === 11 && d.startsWith("965") ? d.slice(3) : d;
  if (local.length === 8) return "+965 " + local.slice(0, 4) + " " + local.slice(4);
  return String(mobile);
}

export function initials(name, en) {
  const w = String(name || "").trim().split(/\s+/).filter(Boolean).slice(0, 2);
  return w.map((x) => [...x][0] || "").join(en ? "" : "‌").toUpperCase();
}

// ---------- checkout ----------

// The checkout response → view model. One company at a time: a tenant renting
// from several companies pays each separately (its own transfer and receipt)
// and the backend refuses a payment that mixes companies.
export function buildCheckout(data, companyId = null) {
  const d = data || {};
  const all = (d.contracts || []).map(shapeContract);
  const owing = all.filter((c) => c.invoices.length > 0);

  const seen = new Map();
  owing.forEach((c) => {
    if (c.companyId != null && !seen.has(c.companyId)) {
      seen.set(c.companyId, { id: c.companyId, nameEn: c.companyEn, nameAr: c.companyAr });
    }
  });
  const companies = [...seen.values()];
  const company =
    companies.length > 1
      ? companies.find((c) => c.id === companyId) || companies[0]
      : companies[0] || null;
  const contracts =
    companies.length > 1 ? owing.filter((c) => c.companyId === company.id) : owing;

  // Late payment: a BLOCKED contract stops payment to its own company only.
  const ids = d.blocked_company_ids;
  const blocked = Array.isArray(ids)
    ? companies.length > 1
      ? ids.includes(company.id)
      : ids.length > 0
    : !!d.is_blocked;

  // The name shown is the contract party of the company being paid, in the page
  // language; the login's account name when the contracts have no party name.
  const tenant = shapeTenant(d.tenant);
  const party = contracts.find((c) => c.partyEn) || all.find((c) => c.partyEn);
  if (party) {
    tenant.nameEn = party.partyEn;
    tenant.nameAr = party.partyAr;
  }

  const gw = d.gateway_config || {};
  return {
    tenant,
    companies,
    companyId: company ? company.id : null,
    contracts,
    blocked,
    blockedMessage: {
      en:
        d.blocked_message ||
        "Your contract has been blocked and transferred to the legal team to take action. Kindly contact the management for more information.",
      ar:
        d.blocked_message_ar ||
        "تم إيقاف عقدك وتحويله إلى الإدارة القانونية لاتخاذ الإجراءات اللازمة. يرجى التواصل مع الإدارة للمزيد من المعلومات.",
    },
    gateway: {
      myfatoorah: !!gw.myfatoorah_enabled,
      threshold: gw.myfatoorah_threshold_kwd != null ? num(gw.myfatoorah_threshold_kwd) : Infinity,
    },
  };
}

// Everything owed is selected to start with.
export const defaultSelection = (contracts) =>
  new Set(contracts.flatMap((c) => c.invoices.map((i) => i.id)));

// Invoices of a flexible contract are paid oldest month first: ticking one
// also ticks every earlier month; unticking one also unticks every later
// month. Same-month invoices go together. Fixed and blocked contracts can't
// be changed (all their invoices are paid together).
export function toggleInvoice(sel, contract, invoice, { blocked = false } = {}) {
  if (!contract || !contract.flexible || blocked) return sel;
  const next = new Set(sel);
  const on = sel.has(invoice.id);
  contract.invoices.forEach((j) => {
    if (!on && j.month <= invoice.month) next.add(j.id);
    if (on && j.month >= invoice.month) next.delete(j.id);
  });
  return next;
}

export function totals(contracts, sel) {
  const open = contracts.flatMap((c) => c.invoices);
  const picked = open.filter((i) => sel.has(i.id));
  const sum = (list, k) => fils(list.reduce((s, i) => s + i[k], 0));
  const groups = contracts.map((c) => {
    const p = c.invoices.filter((i) => sel.has(i.id));
    return { id: c.id, contract: c, n: p.length, amount: sum(p, "remaining") };
  });
  return {
    open,
    picked,
    sub: sum(picked, "amount"),
    discount: sum(picked, "discount"),
    paidBefore: sum(picked, "paidBefore"),
    total: sum(picked, "remaining"),
    groups,
  };
}

// MyFatoorah takes over above its threshold, and it has no Apple Pay.
export const usesMyFatoorah = (gateway, total) =>
  !!gateway.myfatoorah && total >= gateway.threshold;

// Hesabe paymentType: 1 = KNET, 11 = KNET Debit Apple Pay.
export const PAYMENT_TYPE = { knet: 1, applepay: 11 };

// Body for POST /api/checkout/request/ (same fields the old page sent).
export function paymentRequest({ contracts, tenant, selected, total, method }) {
  return {
    amount: fils(total).toFixed(3),
    paymentType: PAYMENT_TYPE[method] || PAYMENT_TYPE.knet,
    orderReferenceNumber: "",
    variable1: `ContractIDs__${contracts.map((c) => `#${c.id}`).join("_")}`,
    variable2: `Tenant__#${tenant.id}-${tenant.englishName}`,
    variable3: `Building__${contracts.map((c) => (c.propEn || "").replace(/\s+/g, "_")).join("_")}`,
    variable4: "",
    variable5: "",
    invoices: [...selected],
  };
}

// ---------- payments (history and receipt) ----------

// Payment.payment_status: attempted | pending | captured | failed | expired | cancelled
export const payState = (status) => {
  const s = String(status || "").toLowerCase();
  if (s === "captured") return "ok";
  if (s === "attempted" || s === "pending") return "wait";
  return "bad";
};

export const METHOD = {
  KNET: ["كي نت", "KNET"],
  CREDITCARD: ["بطاقة ائتمان", "Card"],
  APPLE_PAY: ["Apple Pay", "Apple Pay"],
  CASH: ["نقداً", "Cash"],
};
export const methodLabel = (m, en) => {
  const hit = METHOD[String(m || "").toUpperCase()];
  return hit ? hit[en ? 1 : 0] : m || "—";
};

// A payment from PaymentsListSerializer or SimplePaymentSerializer.
export function shapePayment(p) {
  const contracts = (p.contracts || []).map((c) => {
    const base = shapeContract({ ...c, invoices: [] });
    const items = (c.invoices || []).map((i) => {
      const inv = shapeInvoice({ ...i, remaining_amount: i.amount_allocated != null ? i.amount_allocated : i.payable_amount });
      return { ...inv, paid: inv.remaining };
    });
    return { ...base, items };
  });
  const items = contracts.flatMap((c) => c.items);
  const sub = fils(items.reduce((s, i) => s + i.amount, 0));
  const discount = fils(items.reduce((s, i) => s + i.discount, 0));
  return {
    id: p.id,
    no: String(p.id),
    at: p.payment_date || p.created_at || "",
    method: p.payment_method || "",
    status: p.payment_status || "",
    state: payState(p.payment_status),
    amount: fils(p.payment_amount),
    sub,
    discount,
    contracts,
    count: items.length,
    upi: p.unique_payment_identifier || "",
    // The contract party the payment was for; the account name for older responses.
    tenantEn:
      (contracts[0] && contracts[0].partyEn) ||
      p.tenant_name_company || p.tenant_name || p.tenant_name_company_ar || p.tenant_name_ar || "",
    tenantAr:
      (contracts[0] && contracts[0].partyAr) ||
      p.tenant_name_company_ar || p.tenant_name_ar || p.tenant_name_company || p.tenant_name || "",
    refs: {
      token: p.reference_token || "",
      paymentId: p.reference_id || "",
      authId: p.authorization_id || "",
      transId: p.transaction_id || "",
      bankRef: p.bank_reference || "",
    },
  };
}

// ---------- payment history filters ----------

// Filters on the history page: month (YYYY-MM), method (METHOD key), status
// (payState) and sort by date. Empty values mean "all".
export const EMPTY_HISTORY_FILTER = { month: "", method: "", st: "", sort: "desc" };
export const payMonth = (p) => String((p && p.at) || "").slice(0, 7);
export const historyMonths = (list) =>
  [...new Set(list.map(payMonth).filter((m) => /^\d{4}-\d{2}$/.test(m)))].sort().reverse();
export const historyMethods = (list) =>
  [...new Set(list.map((p) => String(p.method || "").toUpperCase()).filter(Boolean))];
export const activeFilters = (f) => ["month", "method", "st"].filter((k) => f[k]).length;

export function filterHistory(list, f = EMPTY_HISTORY_FILTER) {
  const dir = f.sort === "asc" ? 1 : -1;
  return list
    .filter(
      (p) =>
        (!f.month || payMonth(p) === f.month) &&
        (!f.method || String(p.method || "").toUpperCase() === f.method) &&
        (!f.st || p.state === f.st)
    )
    .sort((a, b) => dir * (String(a.at).localeCompare(String(b.at)) || num(a.id) - num(b.id)));
}

const MONTHS = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  ar: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
};
export function monthLabel(ym, en) {
  const [y, m] = String(ym || "").split("-");
  const name = MONTHS[en ? "en" : "ar"][Number(m) - 1];
  return name ? `${name} ${y}` : String(ym || "");
}

// ---------- dates ----------

const pad = (n) => String(n).padStart(2, "0");
export function fmtDate(s, en) {
  if (!s) return "";
  const [y, m, d] = String(s).slice(0, 10).split("-");
  if (!d) return String(s);
  // Plain dd/mm/yyyy in both languages (see invoices/model.js fmtDate).
  return `${d}/${m}/${y}`;
}
export function fmtDateTime(s, en) {
  if (!s) return "";
  const dt = new Date(s);
  if (Number.isNaN(dt.getTime())) return fmtDate(s, en);
  const date = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
  let h = dt.getHours();
  const pm = h >= 12;
  h = h % 12 || 12;
  const time = `${h}:${pad(dt.getMinutes())} ${en ? (pm ? "PM" : "AM") : pm ? "م" : "ص"}`;
  return fmtDate(date, en) + (en ? " · " : "‏ · ") + time;
}
