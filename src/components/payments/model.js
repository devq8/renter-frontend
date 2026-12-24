// Turns the Payments page API responses into what the page shows. Pure, so it
// is tested without rendering (see model.test.js). Design:
// ../mullak_frontend_web/src/design/mullak/PaymentsBody.dc.html.
//
// Inputs:
//   payment: one row of /api/payments/all/ (AllPaymentSerializer, invoices
//            from PaymentListInvoiceSerializer).
//   summary: /api/payments/summary/ (PaymentSummaryView).
import { fmtDate, fmtKD, parseDay } from "../invoices/model";

export { fmtKD };

const num = (v) => Number(v) || 0;
const pick = (en, english, arabic) => (en ? english || arabic : arabic || english) || "";

// Backend status → badge. "attempted" is a payment still on the gateway page.
export const STATUS = {
  captured: { tone: "success", en: "Paid", ar: "مدفوعة" },
  pending: { tone: "warning", en: "Pending", ar: "قيد التأكيد" },
  // The tenant opened the payment page and didn't finish; often another
  // payment paid the same invoices afterwards.
  attempted: { tone: "neutral", en: "Attempted", ar: "محاولة" },
  failed: { tone: "danger", en: "Failed", ar: "فشلت" },
  expired: { tone: "neutral", en: "Expired", ar: "منتهية" },
  cancelled: { tone: "neutral", en: "Cancelled", ar: "ملغاة" },
};

// Status filter values (backend: paid = captured; the others match exactly).
export const STATUS_FILTERS = [
  ["paid", "Paid", "مدفوعة"],
  ["pending", "Pending", "قيد التأكيد"],
  ["attempted", "Attempted", "محاولة"],
  ["failed", "Failed", "فشلت"],
  ["expired", "Expired", "منتهية"],
  ["cancelled", "Cancelled", "ملغاة"],
];

export const METHODS = {
  KNET: { en: "KNET", ar: "كي نت", mark: "knet" },
  CREDITCARD: { en: "Credit card", ar: "بطاقة ائتمان", mark: "card" },
  APPLE_PAY: { en: "Apple Pay", ar: "أبل باي", mark: "apple" },
  CASH: { en: "Cash", ar: "نقداً", mark: "cash" },
  DEPOSIT: { en: "Paid from deposit", ar: "من التأمين", mark: "deposit" },
};

export const RANGES = [
  ["month", "This month", "هذا الشهر"],
  ["d7", "Last 7 days", "آخر 7 أيام"],
  ["last", "Last month", "الشهر الماضي"],
];

export const EMPTY_FILTERS = { search: "", no: "", who: "", property: "", unit: "", invoice: "", status: "", method: "", range: "" };

// The Property and Unit filter choices, from the summary's `properties`
// (the properties and units the user's payments are for). Without a property,
// the unit list has every unit, each with its property's name.
export function buildPlaces(list, en) {
  const props = (list || []).map((p) => ({
    id: String(p.id),
    name: pick(en, p.name, p.name_ar) || "—",
    units: (p.units || []).map((u) => ({
      id: String(u.id),
      name: [pick(en, u.type, u.type_ar), (!en && u.number_ar) || u.number].filter(Boolean).join(" "),
    })),
  }));
  const byProp = Object.fromEntries(props.map((p) => [p.id, p]));
  const allUnits = props.flatMap((p) => p.units.map((u) => ({ ...u, prop: p.id, full: `${u.name} · ${p.name}` })));
  const byUnit = Object.fromEntries(allUnits.map((u) => [u.id, u]));
  return {
    propOpts: props.map((p) => [p.id, p.name]),
    unitOpts: (propId) => (propId ? (byProp[propId]?.units || []).map((u) => [u.id, u.name]) : allUnits.map((u) => [u.id, u.full])),
    propName: (id) => byProp[id]?.name || "",
    unitName: (id) => byUnit[id]?.full || "",
    unitProp: (id) => byUnit[id]?.prop || "",
  };
}

// The invoice kinds that get their own icon; anything else shows a receipt.
const KIND_ICON = { Rent: "Receipt", Water: "Water", Electricity: "Flash" };

export function fmtTime(d, en) {
  if (!d) return "";
  const h = d.getHours();
  const am = h < 12;
  return `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")} ${en ? (am ? "AM" : "PM") : am ? "ص" : "م"}`;
}

export function invoiceCount(n, en) {
  if (en) return `${n} ${n === 1 ? "invoice" : "invoices"}`;
  if (n === 1) return "فاتورة واحدة";
  if (n === 2) return "فاتورتان";
  return n >= 3 && n <= 10 ? `${n} فواتير` : `${n} فاتورة`;
}

export const countLabel = (n, en) => (en ? `${n} ${n === 1 ? "payment" : "payments"}` : `${n} دفعة`);

// "+965 9981 2244" for an 8-digit Kuwaiti mobile; anything else as stored.
export function fmtMobile(mobile) {
  const m = String(mobile || "").replace(/\s/g, "");
  if (!m) return "";
  const local = m.replace(/^(\+?965)/, "");
  return /^\d{8}$/.test(local) ? `+965 ${local.slice(0, 4)} ${local.slice(4)}` : m;
}

function unitLabel(unit, en) {
  if (!unit) return "";
  const kind = pick(en, unit.unit_type, unit.unit_type_ar);
  const no = (en ? unit.number : unit.number_ar || unit.number) || "";
  const name = kind ? `${kind} ${no}`.trim() : en ? `Unit ${no}`.trim() : `وحدة ${no}`.trim();
  const prop = unit.property ? pick(en, unit.property.name, unit.property.name_ar) : "";
  return [name, prop].filter(Boolean).join(" · ");
}

// The alert at the top of the details window, by status.
function statusNote(status, en) {
  const t = (ar, english) => (en ? english : ar);
  if (status === "failed")
    return { tone: "danger", title: t("رفض البنك عملية الدفع هذه.", "The bank declined this payment."), body: t("الفواتير أدناه لا تزال غير مدفوعة.", "The invoices below are still unpaid.") };
  if (status === "attempted")
    return {
      tone: "info",
      title: t("فتح المستأجر صفحة الدفع ولم يُكمل الدفع.", "The tenant opened the payment page but didn't finish."),
      body: t("لم يُخصم أي مبلغ في هذه المحاولة.", "Nothing was charged in this attempt."),
    };
  if (status === "pending")
    return {
      tone: "warning",
      title: t("بانتظار تأكيد بوابة الدفع.", "Awaiting confirmation from the payment gateway."),
      body: t("سيتم تسجيل الفواتير كمدفوعة عند تأكيد الدفع.", "The invoices will be marked paid once the payment is confirmed."),
    };
  if (status === "expired")
    return { tone: "info", title: t("انتهت صلاحية رابط الدفع قبل إتمام المستأجر للدفع.", "The payment link expired before the tenant completed payment."), body: null };
  if (status === "cancelled") return { tone: "info", title: t("ألغى المستأجر عملية الدفع هذه.", "The tenant cancelled this payment."), body: null };
  return null;
}

export function buildRow(p, { en }) {
  const t = (ar, english) => (en ? english : ar);
  const st = STATUS[p.payment_status] || STATUS.pending;
  const method = METHODS[p.payment_method] || null;
  const date = p.payment_date ? new Date(p.payment_date) : null;
  const invoices = (p.invoices || []).map((inv) => {
    const kind = inv.invoice_type || "";
    return {
      id: inv.id,
      href: `/invoices/${inv.id}`,
      title: pick(en, inv.invoice_title, inv.invoice_title_ar) || pick(en, inv.invoice_type, inv.invoice_type_ar) || t("فاتورة", "Invoice"),
      kindTxt: pick(en, inv.invoice_type, inv.invoice_type_ar),
      icon: KIND_ICON[kind] || "Receipt",
      amount: num(inv.payable_amount),
      amtTxt: fmtKD(inv.payable_amount),
    };
  });
  // A payment covers one tenant's invoices; take the first that names one.
  const contract = (p.invoices || []).map((i) => i.contract).find((c) => c && c.tenant) || {};
  const tenant = contract.tenant || {};
  const units = [...new Set((p.invoices || []).map((i) => unitLabel(i.contract?.unit, en)).filter(Boolean))];
  const uid = tenant.unique_payment_identifier;
  const live = ["captured", "pending"].includes(p.payment_status);
  const manual = !p.reference_token;

  return {
    id: p.id,
    no: String(p.id),
    date,
    dateTxt: fmtDate(date, en),
    timeTxt: fmtTime(date, en),
    dateTimeTxt: date ? `${fmtDate(date, en)}${en ? ", " : "، "}${fmtTime(date, en)}` : "",
    status: p.payment_status,
    tone: st.tone,
    stLabel: en ? st.en : st.ar,
    off: !live,
    method: p.payment_method || "",
    methodTxt: method ? (en ? method.en : method.ar) : p.payment_method || "—",
    mark: method ? method.mark : null,
    amount: num(p.payment_amount),
    amtTxt: fmtKD(p.payment_amount),
    tenant: pick(en, tenant.english_name, tenant.arabic_name) || "—",
    avatarName: tenant.english_name || tenant.arabic_name || "",
    mobile: fmtMobile(tenant.mobile),
    unitTxt: units.join("، "),
    invoices,
    invCount: invoiceCount(invoices.length, en),
    invTotal: fmtKD(invoices.reduce((s, i) => s + i.amount, 0)),
    refs: {
      token: p.reference_token || "",
      transaction: p.transaction_id || "",
      bank: p.bank_reference || "",
      auth: p.authorization_id || "",
    },
    refShort: p.reference_token ? `${p.reference_token.slice(0, 12)}${p.reference_token.length > 12 ? "…" : ""}` : "",
    manual,
    manualNote: manual
      ? p.payment_method === "DEPOSIT"
        ? t("دُفعت من مبلغ تأمين المستأجر. لا يوجد مرجع لبوابة الدفع.", "Paid from the tenant's deposit. There is no gateway reference.")
        : p.payment_method === "CASH"
          ? t("سُجّلت يدوياً كدفعة نقدية. لا يوجد مرجع لبوابة الدفع.", "Recorded manually as a cash payment. There is no gateway reference.")
          : t("لا يوجد مرجع لبوابة الدفع.", "There is no gateway reference.")
      : "",
    emailSent: !!p.notification_sent,
    // The tenant's own receipt page (public, by their payment link).
    receiptHref: p.payment_status === "captured" && uid ? `/payments/${uid}/${p.id}` : null,
    note: statusNote(p.payment_status, en),
    transfer: transferCell(p, en),
  };
}

// Stat cards from the summary.
export function buildSummary(summary, en) {
  const s = summary || {};
  const t = (ar, english) => (en ? english : ar);
  const coll = s.collected || {};
  const over = s.overdue || {};
  const pct = coll.change_pct;
  let delta;
  if (pct === null || pct === undefined) delta = t(`${num(coll.count)} دفعة هذا الشهر`, `${num(coll.count)} ${num(coll.count) === 1 ? "payment" : "payments"} this month`);
  else {
    const sign = pct > 0 ? "+" : pct < 0 ? "−" : "";
    const v = `${sign}${Math.abs(pct)}%`;
    delta = t(`${v} عن نفس الأيام من الشهر الماضي`, `${v} vs the same days last month`);
  }
  const wait = s.to_transfer || {};
  const sent = s.transferred || {};
  const nP = (n) => t(`${num(n)} دفعة`, `${num(n)} ${num(n) === 1 ? "payment" : "payments"}`);
  return {
    total: num(s.total),
    toTransfer: { value: fmtKD(wait.amount), delta: nP(wait.count) },
    transferred: {
      value: fmtKD(sent.amount),
      delta: t(
        `${num(sent.payments)} دفعة في ${num(sent.transfers)} ${num(sent.transfers) === 1 ? "تحويل" : "تحويلات"}`,
        `${nP(sent.payments)} in ${num(sent.transfers)} ${num(sent.transfers) === 1 ? "transfer" : "transfers"}`,
      ),
    },
    collected: { value: fmtKD(coll.amount), delta, dir: pct < 0 ? "down" : "up" },
    overdue: {
      value: fmtKD(over.amount),
      delta: t(`${num(over.count)} فاتورة مستحقة لم تُدفع بعد`, `${num(over.count)} overdue ${num(over.count) === 1 ? "invoice" : "invoices"}`),
    },
  };
}

// Removable tags for the filters in use: [[key, label]].
export function filterTags(f, en, places) {
  const t = (ar, english) => (en ? english : ar);
  const tags = [];
  if (f.no) tags.push(["no", t("الرقم: ", "No.: ") + f.no]);
  if (f.who) tags.push(["who", t("المستأجر / الوحدة: ", "Tenant / unit: ") + f.who]);
  if (f.property) tags.push(["property", t("العقار: ", "Property: ") + (places?.propName(f.property) || "…")]);
  if (f.unit) tags.push(["unit", t("الوحدة: ", "Unit: ") + (places?.unitName(f.unit) || "…")]);
  if (f.invoice) tags.push(["invoice", t("الفاتورة: ", "Invoice: ") + f.invoice]);
  const st = STATUS_FILTERS.find(([v]) => v === f.status);
  if (st) tags.push(["status", t("الحالة: ", "Status: ") + (en ? st[1] : st[2])]);
  const m = METHODS[f.method];
  if (m) tags.push(["method", t("الطريقة: ", "Method: ") + (en ? m.en : m.ar)]);
  const r = RANGES.find(([v]) => v === f.range);
  if (r) tags.push(["range", t("التاريخ: ", "Date: ") + (en ? r[1] : r[2])]);
  return tags;
}

// Transfer column and the details window's Transfer row (design PTransfer),
// from the backend's payment.transfer (rentals/supplier_transfers.py):
// { main, sub, done, ids }. `main` is the transfer date when it was
// transferred, otherwise a dash with the reason under it.
export function transferCell(p, en) {
  const t = (ar, english) => (en ? english : ar);
  const info = p.transfer || {};
  const list = info.transfers || [];
  if (info.state === "transferred" && list.length) {
    const last = list[list.length - 1];
    const refs = list.map((x) => x.reference).join(", ");
    return { done: true, main: fmtDate(parseDay(last.date), en) || "—", sub: t("تم التحويل", "Transferred"), refs, ids: list.map((x) => x.id) };
  }
  const why = {
    waiting: t("لم يُحوَّل بعد", "Not transferred yet"),
    company: t("يبقى لدى الشركة", "Stays with the company"),
    cash: t("محصّل نقداً", "Collected in cash"),
    deposit: t("من مبلغ التأمين", "Held in deposit"),
    na: t("لا ينطبق", "Not applicable"),
  };
  // Older rows without the backend's field: the reasons the page can tell itself.
  const state = info.state || (p.payment_method === "CASH" ? "cash" : p.payment_method === "DEPOSIT" ? "deposit" : p.payment_status !== "captured" ? "na" : "");
  return { done: false, main: "—", sub: why[state] || "", refs: "", ids: [] };
}

// One transfer (a MyFatoorah deposit to an owner's bank) for the Bank transfers tab.
export function buildTransfer(x, en) {
  const t = (ar, english) => (en ? english : ar);
  const a = x.account || {};
  return {
    id: x.id,
    reference: x.reference,
    dateTxt: fmtDate(parseDay(x.date), en) || "—",
    amount: num(x.amount),
    amtTxt: fmtKD(x.amount),
    // Filtered by property / unit: `amount` is only its part of the transfer.
    part: x.total != null && num(x.total) > num(x.amount),
    totalTxt: fmtKD(x.total),
    payments: num(x.payments),
    paymentsTxt: t(`${num(x.payments)} دفعة`, `${num(x.payments)} ${num(x.payments) === 1 ? "payment" : "payments"}`),
    account: a.supplier_code ? accountLabel(a, en) : "—",
    holder: a.holder || pick(en, a.owner?.en, a.owner?.ar) || "",
    last4: a.iban_last4 || "",
  };
}

const accountLabel = (a, en) =>
  [a.holder || pick(en, a.owner?.en, a.owner?.ar), a.iban_last4 ? `•••• ${a.iban_last4}` : ""].filter(Boolean).join(" · ");

// One owner's bank account for the Bank account window.
export function buildAccount(a, en) {
  const t = (ar, english) => (en ? english : ar);
  return {
    code: a.supplier_code,
    holder: a.holder || pick(en, a.owner?.en, a.owner?.ar) || "—",
    owner: pick(en, a.owner?.en, a.owner?.ar),
    bank: pick(en, a.bank?.en, a.bank?.ar) || t("البنك", "Bank"),
    iban: a.iban_masked || (a.iban_last4 ? `•••• ${a.iban_last4}` : "—"),
    last4: a.iban_last4 || "",
    since: a.since ? fmtDate(parseDay(a.since), en) : "",
    status: a.status, // "verified" | "pending" | null (MyFatoorah didn't answer)
    properties: (a.properties || []).map((p) => pick(en, p.name, p.name_ar)).join(t("، ", ", ")),
  };
}
