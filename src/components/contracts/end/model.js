// Pure logic for the End contract modal (design: ../mullak_frontend_web/src/design/mullak/ContractDetailsBody.dc.html, modal=endContract), built on
// the backend preview (GET /api/contracts/<id>/end/preview/, rentals/ending.py).
// Money is KWD with 3 decimals; dates are yyyy-mm-dd strings.

export const r3 = (n) => Math.round((Number(n) || 0) * 1000) / 1000;
export const num = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};

const DAY = 864e5;
const toDate = (s) => (s ? new Date(`${String(s).slice(0, 10)}T00:00:00`) : null);
export const daysBetween = (a, b) => {
  const x = toDate(a);
  const y = toDate(b);
  return x && y ? Math.round((y - x) / DAY) : null;
};

// Which deposit actions the backend accepts (rentals/ending.py DEPOSIT_ACTIONS).
export const DEPOSIT_ACTIONS = ["refund_all", "deduct", "partial", "keep_all"];

// Date step: the backend refuses a move-out in the future or before the start.
export function dateProblem(date, { today, start }) {
  if (!date) return "required";
  if (today && date > today) return "future";
  if (start && date < String(start).slice(0, 10)) return "beforeStart";
  return null;
}

// One meter on the contract, with what the entered reading will bill.
// `input` is { reading: "123", fee: "1.5" } as typed.
export function meterView(m, input, moveOut) {
  const raw = input && input.reading != null ? String(input.reading) : "";
  const feeRaw = input && input.fee != null ? String(input.fee) : "";
  const last = Number(m.last_reading) || 0;
  const value = raw === "" ? null : parseInt(raw, 10);
  const low = value != null && value < last;
  const use = value != null && !low ? value - last : null;
  const rate = num(m.rate);
  const fee = r3(num(feeRaw));
  const share = m.percentage == null ? 100 : Number(m.percentage);
  const others = m.shared_with || [];
  const sharesTotal = share + others.reduce((a, o) => a + (Number(o.percentage) || 0), 0);
  const bills = (use || 0) > 0 || fee > 0;
  // What this contract's invoice will be (its share of usage and of the fee).
  const usageAmt = r3(((use || 0) * rate * share) / 100);
  const feeAmt = r3((fee * share) / 100);
  const total = r3(usageAmt + feeAmt);
  // Usual use for the days since the last reading, to flag a reading that looks wrong.
  const days = m.last_reading_date ? daysBetween(m.last_reading_date, moveOut) : null;
  const expected = m.average_per_day != null && days > 0 ? Number(m.average_per_day) * days : null;
  let unusual = null;
  if (use != null && use > 0 && expected > 0) {
    const k = use / expected;
    if (k > 1.5) unusual = { kind: "high", k, expected };
    else if (k < 0.5) unusual = { kind: "low", k, expected };
  }
  // A reading that moved on a meter already read on or after the move-out day.
  const dateClash = value != null && value > last && !!m.last_reading_date && moveOut && moveOut <= String(m.last_reading_date).slice(0, 10);
  return {
    ...m,
    raw,
    feeRaw,
    value,
    low,
    use,
    fee,
    share,
    others,
    shared: others.length > 0,
    sharesTotal,
    sharesBad: bills && sharesTotal !== 100,
    bills,
    usageAmt,
    feeAmt,
    total,
    days,
    expected,
    unusual,
    dateClash,
  };
}

export function metersValid(views) {
  return views.every((m) => m.value != null && !m.low && !m.dateClash && !m.sharesBad);
}

// Shared meters that will bill other contracts too: the manager must confirm.
export const sharedBilling = (views) => views.filter((m) => m.shared && m.bills);

// Invoices step: the current unpaid invoices plus this contract's new meter invoices.
export function invoiceList(preview, views) {
  const current = (preview && preview.invoices) || [];
  const fresh = views
    .filter((m) => m.total > 0)
    .map((m) => ({ key: `m${m.id}`, isNew: true, meter: m, amount: m.total }));
  const rows = [...current.map((i) => ({ key: `i${i.id}`, isNew: false, inv: i, amount: num(i.amount) })), ...fresh];
  return { rows, total: r3(rows.reduce((a, r) => a + r.amount, 0)), needDecision: rows.length > 0 };
}

// What the deposit step can do. `deposit` is preview.deposit.
export function depositMode(deposit) {
  if (!deposit || deposit.status === "none") return "none";
  if (deposit.existing_refund) return "existing";
  if (deposit.status === "unpaid") return "unpaid";
  return "settle";
}

// The amounts the deposit step and summary show, as the backend will settle them.
export function depositMath({ deposit, action, partial, owed }) {
  const amount = r3(num(deposit && deposit.paid));
  const p = r3(num(partial));
  let applied = 0;
  let kept = 0;
  if (action === "deduct") applied = r3(Math.min(amount, owed));
  else if (action === "partial") kept = r3(Math.max(0, amount - Math.min(p, amount)));
  else if (action === "keep_all") kept = amount;
  const refund = r3(amount - applied - kept);
  return { amount, applied, kept, refund, after: r3(Math.max(0, owed - applied)), partialBad: action === "partial" && p > amount };
}

// The backend says (can_deduct): company-held, or in the owner's MyFatoorah wallet.
export function canDeduct(deposit) {
  if (!deposit) return false;
  return deposit.can_deduct != null ? !!deposit.can_deduct : deposit.held_by === "company";
}

// The request body for POST /end/. Photos turn it into FormData (meters and
// deposit then go as JSON strings, which the backend accepts).
export function buildPayload({ date, views, decision, confirmShared, deposit, action, partial, photos }) {
  const body = {
    move_out_date: date,
    meters: views.map((m) => ({ meter_id: m.id, reading: m.value, municipality_fee: m.fee ? m.fee.toFixed(3) : "0" })),
    invoices: decision || "keep",
    confirm_shared_meters: !!confirmShared,
  };
  if (depositMode(deposit) === "settle") {
    body.deposit = { action };
    if (action === "partial") body.deposit.refund_amount = r3(num(partial)).toFixed(3);
  }
  const files = Object.entries(photos || {}).filter(([, f]) => f);
  if (!files.length) return body;
  const fd = new FormData();
  Object.entries(body).forEach(([k, v]) => fd.append(k, typeof v === "object" ? JSON.stringify(v) : String(v)));
  files.forEach(([id, f]) => fd.append(`photo_${id}`, f));
  return fd;
}

// Which step a backend error belongs to (EndingError.field).
export function stepForError(field, code) {
  const f = String(field || "");
  if (f === "move_out_date" || code === "move_out_date") return 0;
  if (f.startsWith("meters") || f === "confirm_shared_meters" || /^reading_|^meter_shares$|^shared_meters$/.test(code || "")) return 1;
  if (f === "invoices") return 2;
  if (f.startsWith("deposit")) return 3;
  return 4;
}
