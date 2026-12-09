// Owner transfers page (admin): turns /api/payments/owners/ and
// /api/payments/owners/<code>/ into what the pages show. Pure, tested in
// model.test.js. Backend: rentals/owner_transfers.py (warba_united).
//
// Per payment line: collected = kept (commission, allowance and fees we kept)
// + mf_fee (MyFatoorah's fee when the owner bears it) + share (the owner's),
// and share = transferred + waiting.
import { fmtDate, fmtKD, parseDay } from "../../invoices/model";
import { buildRow } from "../model";

const num = (v) => Number(v) || 0;
const pick = (en, english, arabic) => (en ? english || arabic : arabic || english) || "";
const countTxt = (n, en, one, many, ar) => (en ? `${n} ${n === 1 ? one : many}` : `${n} ${ar}`);
const payTxt = (n, en) => countTxt(n, en, "payment", "payments", "دفعة");

export const OWNER_RANGES = [
  ["d30", "Last 30 days", "آخر 30 يوماً"],
  ["month", "This month", "هذا الشهر"],
  ["last_month", "Last month", "الشهر الماضي"],
  ["d90", "Last 90 days", "آخر 90 يوماً"],
  ["year", "This year", "هذه السنة"],
  ["all", "All time", "كل الفترات"],
  ["custom", "Custom range", "فترة مخصصة"],
];

export const OWNER_SHOW = [
  ["", "All owners", "كل الملاك"],
  ["waiting", "With money waiting", "لديهم مبالغ بانتظار التحويل"],
  ["review", "Account under review", "حساب قيد المراجعة"],
];

export const EMPTY_OWNER_FILTERS = { range: "d30", from: "", to: "", q: "", property: "", show: "" };

export function initials(name) {
  const parts = String(name || "").replace(/^(al-|ال)/i, "").split(/[\s-]+/).filter(Boolean);
  if (!parts.length) return "—";
  const first = parts[0][0] || "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

// "Last 30 days" or "01/11/2026 – 30/11/2026".
export function periodLabel(period, en) {
  const p = period || {};
  const found = OWNER_RANGES.find(([k]) => k === p.range);
  if (found && p.range !== "custom") return en ? found[1] : found[2];
  const a = p.from ? fmtDate(parseDay(p.from), en) : "…";
  const b = p.to ? fmtDate(parseDay(p.to), en) : "…";
  return p.from || p.to ? `${a} – ${b}` : en ? "All time" : "كل الفترات";
}

function money(t) {
  const out = {};
  ["collected", "commission", "allowance", "owner_fees", "mf_fee", "kept", "share", "transferred", "waiting"].forEach((k) => {
    out[k] = num(t?.[k]);
    out[`${k}Txt`] = fmtKD(t?.[k]);
  });
  return out;
}

export function buildOwnersSummary(s, en) {
  const t = (ar, english) => (en ? english : ar);
  const m = money(s);
  const payments = num(s?.payments);
  const waitingN = num(s?.waiting_payments);
  const owners = num(s?.owners_waiting);
  return {
    collected: { value: m.collectedTxt, delta: t(`${payments} دفعة إلكترونية`, `${payTxt(payments, en)} online`) },
    share: { value: m.shareTxt, delta: t(`بعد ${fmtKD(m.kept + m.mf_fee)} د.ك رسوم`, `Net of ${fmtKD(m.kept + m.mf_fee)} KD fees`) },
    waiting: {
      value: m.waitingTxt,
      delta: waitingN
        ? t(`${waitingN} دفعة، ${owners} ${owners === 1 ? "مالك" : "ملاك"}`, `${payTxt(waitingN, en)}, ${countTxt(owners, en, "owner", "owners", "")}`.trim())
        : t("لا شيء بانتظار التحويل", "Nothing waiting"),
    },
    transferred: { value: m.transferredTxt, delta: payTxt(num(s?.transferred_payments), en) },
  };
}

export function buildOwnerRow(o, en) {
  const t = (ar, english) => (en ? english : ar);
  const name = pick(en, o.name?.en, o.name?.ar) || o.holder || `#${o.supplier_code}`;
  const tot = money(o.totals);
  const props = (o.properties || []).map((p) => pick(en, p.name, p.name_ar));
  const waitingN = num(o.totals?.waiting_payments);
  const last = o.last_transfer;
  return {
    id: o.supplier_code,
    code: o.supplier_code,
    name,
    initials: initials(o.name?.en || name),
    bank: pick(en, o.bank?.en, o.bank?.ar) || t("البنك", "Bank"),
    last4: o.iban_last4 || "",
    review: o.status === "pending",
    propsTxt: props.join(t("، ", ", ")) || "—",
    unitsTxt: countTxt(num(o.units), en, "unit", "units", num(o.units) === 1 ? "وحدة" : "وحدات"),
    ...tot,
    keptAllTxt: fmtKD(tot.kept + tot.mf_fee),
    payments: num(o.totals?.payments),
    waitingNTxt: waitingN ? payTxt(waitingN, en) : "—",
    lastTxt: last?.date ? fmtDate(parseDay(last.date), en) : "—",
    lastRef: last ? last.reference : t("لا توجد تحويلات بعد", "No transfers yet"),
  };
}

export function buildOwnersTotals(rows) {
  const sum = (k) => rows.reduce((s, r) => s + r[k], 0);
  return {
    collected: fmtKD(sum("collected")),
    kept: fmtKD(sum("kept") + sum("mf_fee")),
    share: fmtKD(sum("share")),
    transferred: fmtKD(sum("transferred")),
    waiting: fmtKD(sum("waiting")),
  };
}

// One owner's account and cards.
export function buildOwnerHead(d, en) {
  const t = (ar, english) => (en ? english : ar);
  const a = d?.account || {};
  const m = money(d?.totals);
  const payments = num(d?.totals?.payments);
  const waitingN = num(d?.totals?.waiting_payments);
  const props = (a.properties || []).map((p) => pick(en, p.name, p.name_ar));
  const name = pick(en, a.name?.en, a.name?.ar) || a.holder || "";
  const last = a.last_transfer;
  return {
    name,
    initials: initials(a.name?.en || name),
    sub: [props.join(t("، ", ", ")), countTxt(num(a.units), en, "unit", "units", num(a.units) === 1 ? "وحدة" : "وحدات")].filter(Boolean).join(" · "),
    bank: pick(en, a.bank?.en, a.bank?.ar) || "—",
    holder: a.holder || name || "—",
    iban: a.iban_masked || (a.iban_last4 ? `•••• ${a.iban_last4}` : "—"),
    status: a.status,
    properties: (a.properties || []).map((p) => [String(p.id), pick(en, p.name, p.name_ar)]),
    cards: {
      collected: { value: m.collectedTxt, delta: t(`${payments} دفعة إلكترونية`, `${payTxt(payments, en)} online`) },
      kept: {
        value: fmtKD(m.kept + m.mf_fee),
        delta: m.mf_fee > 0 ? t(`منها ${m.mf_feeTxt} رسوم ماي فاتورة`, `Incl. ${m.mf_feeTxt} MyFatoorah fee`) : t(`على ${payments} دفعة`, `On ${payTxt(payments, en)}`),
      },
      waiting: { value: m.waitingTxt, delta: waitingN ? payTxt(waitingN, en) : t("لا شيء بانتظار التحويل", "Nothing waiting") },
      transferred: {
        value: m.transferredTxt,
        delta: last?.date ? t(`آخر تحويل ${fmtDate(parseDay(last.date), en)}`, `Last transfer ${fmtDate(parseDay(last.date), en)}`) : t("لا توجد تحويلات بعد", "No transfers yet"),
      },
    },
    totals: { ...m, payments },
  };
}

// One payment of the owner: the Payments page row plus its split.
export function buildOwnerLine(x, en) {
  const t = (ar, english) => (en ? english : ar);
  const row = x.payment ? buildRow(x.payment, { en }) : null;
  const m = money(x);
  const extra = m.allowance + m.owner_fees;
  const last = (x.transfers || [])[x.transfers?.length - 1];
  return {
    id: x.payment_id,
    no: String(x.payment_id),
    row,
    dateTxt: row?.dateTxt || "—",
    methodTxt: row?.methodTxt || "",
    tenant: row?.tenant || "—",
    unitTxt: row?.unitTxt || "",
    ...m,
    keptNote: extra > 0 ? t(`منها ${fmtKD(extra)} مخصص ورسوم`, `incl. ${fmtKD(extra)} allowance and fees`) : "",
    done: x.state === "transferred",
    transferTxt: last ? [last.date ? fmtDate(parseDay(last.date), en) : "", last.reference].filter(Boolean).join(" · ") : "",
    search: [x.payment_id, row?.tenant, row?.unitTxt].join(" ").toLowerCase(),
  };
}
