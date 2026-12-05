const STAFF = "فهد المطيري";
const TENANT = { name: "عبدالله الرشيدي", mobile: "+965 9876 5432", email: "a.alrashidi@gmail.com", civilLast: "1234", civil: "287051201234", nationality: "كويتي", code: "AR-20431", onTime: 9, of: 12, avgPayDay: 6 };
const INVOICE = { no: 10482, title: "إيجار نوفمبر 2026", type: "إيجار", date: D(11, 1), from: D(11, 1), to: D(11, 30), due: D(11, 5), amount: 350, discount: 50, desc: "إيجار الوحدة 12 عن شهر نوفمبر 2026 وفق العقد." };

function rawJson(p) {
  return JSON.stringify({ IsSuccess: true, Message: "", Data: { InvoiceId: 4820193, InvoiceStatus: "Paid", InvoiceValue: p.total, CustomerReference: TENANT.code, InvoiceTransactions: [{ TransactionDate: "2026-11-23T20:14:07+03:00", PaymentGateway: p.method === "applepay" ? "Apple Pay" : "KNET", ReferenceId: p.ref, TrackId: "23-11-2026_" + p.no, TransactionId: p.txn, PaymentId: "0707261540012345", AuthorizationId: p.auth, TransactionStatus: "Succss", TransationValue: kd(p.total), Currency: "KWD", Error: null, ErrorCode: "" }] } }, null, 2);
}

function getScenario(key) {
  const k = key || "overdue";
  const now = { upcoming: D(11, 2, 13, 15), new: D(11, 1, 7, 30) }[k] || D(11, 25, 14, 32);
  const gw = k === "paid-knet" ? "hesabe" : "myfatoorah";
  const E = [];
  const ev = (o) => E.push({ id: "e" + E.length, ...o });
  ev({ type: "created", t: D(11, 1, 7, 0), actor: null, detail: "فاتورة شهرية تلقائية من العقد" });
  if (k !== "new") {
    ev({ type: "notif", t: D(11, 1, 9, 0), actor: null, channel: "whatsapp", to: TENANT.mobile, state: "failed", reason: "خارج نافذة 24 ساعة" });
    ev({ type: "notif", t: D(11, 1, 9, 20), actor: STAFF, channel: "whatsapp", to: TENANT.mobile, state: "sent", delivered: D(11, 1, 9, 20), read: D(11, 1, 13, 27), resend: true });
    ev({ type: "edit", t: D(11, 2, 10, 0), actor: STAFF, changes: [["تاريخ الاستحقاق", "3 نوفمبر", "5 نوفمبر"]] });
  }
  if (k === "upcoming") ev({ type: "reminder", t: D(11, 2, 10, 15), actor: STAFF, channel: "whatsapp", state: "sent", others: 2 });
  if (["overdue", "paid", "cancelled"].includes(k) && k !== "cancelled") {
    ev({ type: "overdue", t: D(11, 6, 0, 0) });
    ev({ type: "reminder", t: D(11, 8, 10, 0), actor: null, channel: "whatsapp", state: "sent", others: 2, delivered: D(11, 8, 10, 0), read: D(11, 8, 18, 42) });
    ev({ type: "reminder", t: D(11, 15, 10, 0), actor: null, channel: "whatsapp", state: "sent", others: 2, delivered: D(11, 15, 10, 1) });
    ev({ type: "attempt", t: D(11, 18, 21, 2), method: "knet", gateway: gw, state: "فاشلة", reason: "رفض البنك المُصدر العملية" });
    ev({ type: "attempt", t: D(11, 18, 21, 5), method: "knet", gateway: gw, state: "فاشلة", reason: "تجاوز حد السحب اليومي" });
    ev({ type: "reminder", t: D(11, 22, 16, 45), actor: STAFF, channel: "whatsapp", state: "sent", others: 2 });
  }
  if (k === "cancelled") ev({ type: "cancelled", t: D(11, 3, 11, 40), actor: STAFF, reason: "إعفاء متفق عليه مع المستأجر — الوحدة تحت الصيانة طوال الشهر" });

  let payment = null;
  if (k === "paid") {
    payment = { no: 8821, at: D(11, 23, 20, 14), method: "applepay", gateway: "myfatoorah", txn: "07072615400", ref: "2026112300881", bankRef: "633212003456", auth: "B7T2Q9", token: "tok_7f3a9c21e84b4d0fa6b2c19e", link: "https://pay.wuc.com.kw/i/AR-20431", confirmSent: true, created: D(11, 23, 20, 14), updated: D(11, 23, 20, 15), total: 1018.5, share: 300,
      others: [
        { no: 10481, title: "إيجار أكتوبر 2026", type: "إيجار", date: D(10, 1), from: D(10, 1), to: D(10, 31), due: D(10, 5), desc: "إيجار الوحدة 12 عن شهر أكتوبر 2026 وفق العقد.", period: "1 – 31 أكتوبر 2026", alloc: 350, contract: "C-0412" },
        { no: 10480, title: "إيجار سبتمبر 2026", type: "إيجار", date: D(9, 1), from: D(9, 1), to: D(9, 30), due: D(9, 5), desc: "إيجار الوحدة 12 عن شهر سبتمبر 2026 وفق العقد.", period: "1 – 30 سبتمبر 2026", alloc: 350, contract: "C-0412" },
        { no: 10611, title: "كهرباء أكتوبر 2026", type: "كهرباء", date: D(11, 3), from: D(9, 15), to: D(10, 14), due: D(11, 10), desc: "استهلاك الكهرباء حسب قراءة العداد: 41250 ← 41620 كيلوواط ساعة.", period: "15 سبتمبر – 14 أكتوبر 2026", alloc: 18.5, contract: "C-0587" },
      ] };
  }
  if (k === "paid-knet") payment = { no: 8807, at: D(11, 4, 19, 41), method: "knet", gateway: "hesabe", txn: "60400213378", ref: "2026110400417", bankRef: "530819004477", auth: "K5521P", token: "hsb_2c81d07e4a9f45b3", link: "https://pay.wuc.com.kw/i/AR-20431", confirmSent: true, created: D(11, 4, 19, 41), updated: D(11, 4, 19, 41), total: 300, share: 300, others: [] };
  if (k === "paid-cash") payment = { no: 8810, at: D(11, 4, 11, 20), method: "cash", recordedBy: STAFF, confirmSent: false, created: D(11, 4, 11, 22), updated: D(11, 4, 11, 22), total: 300, share: 300, others: [] };
  if (payment) {
    payment.raw = payment.gateway ? rawJson(payment) : null;
    ev({ type: "paid", t: payment.at });
  }
  E.sort((a, b) => a.t - b.t);

  const paidBefore = k === "paid-knet" || k === "paid-cash";
  const oct = k === "paid" ? { paid: D(11, 23, 20, 14), method: "applepay" } : paidBefore ? { paid: D(10, 6, 18, 2), method: "knet" } : null;
  const sep = k === "paid" ? { paid: D(11, 23, 20, 14), method: "applepay" } : paidBefore ? { paid: D(9, 4, 9, 30), method: "knet" } : null;
  const recent = [
    { no: 10481, title: "إيجار أكتوبر 2026", amount: 350, due: D(10, 5), ...(oct || { status: "overdue" }) },
    { no: 10480, title: "إيجار سبتمبر 2026", amount: 350, due: D(9, 5), ...(sep || { status: "overdue" }) },
    { no: 10479, title: "إيجار أغسطس 2026", amount: 350, due: D(8, 5), paid: D(8, 4, 20, 11), method: "knet" },
    { no: 10478, title: "رسوم خدمات يوليو 2026", amount: 25, due: D(7, 15), paid: D(7, 12, 12, 5), method: "visa" },
    { no: 10477, title: "إيجار يوليو 2026", amount: 350, due: D(7, 5), paid: D(7, 3, 22, 40), method: "applepay" },
    { no: 10476, title: "إيجار يونيو 2026", amount: 350, due: D(6, 5), paid: D(6, 9, 10, 15), method: "cash" },
    { no: 10475, title: "إيجار مايو 2026", amount: 350, due: D(5, 5), paid: D(5, 4, 19, 30), method: "knet" },
    { no: 10474, title: "إيجار أبريل 2026", amount: 350, due: D(4, 5), paid: D(4, 5, 9, 12), method: "applepay" },
    { no: 10473, title: "إيجار مارس 2026", amount: 350, due: D(3, 5), paid: D(3, 2, 21, 4), method: "mastercard" },
    { no: 10472, title: "رسوم خدمات فبراير 2026", amount: 25, due: D(2, 15), paid: D(2, 14, 13, 40), method: "knet" },
  ].map((r) => ({ ...r, status: r.paid ? "paid" : "overdue" }));

  const otherOverdue = recent.filter((r) => r.status === "overdue").reduce((s, r) => s + r.amount, 0);
  const NET = INVOICE.amount - INVOICE.discount;
  const thisOpen = !payment && k !== "cancelled";
  const thisOverdue = thisOpen && INVOICE.due < now;
  const contract = { no: "C-0412", property: "برج السالمية", address: "السالمية، قطعة 10، شارع سالم المبارك، مبنى 24", unit: "وحدة 12، الدور 3", status: "ساري", start: D(1, 1), end: D(12, 31), rent: 350, deposit: 350, notify: "whatsapp", notifyMobile: TENANT.mobile, notifyEmail: TENANT.email,
    pending: thisOpen && !thisOverdue ? NET : 0, overdue: otherOverdue + (thisOverdue ? NET : 0), overdueCount: recent.filter((r) => r.status === "overdue").length + (thisOverdue ? 1 : 0) };

  const attachments = k === "new" ? [] : [
    { id: "a1", kind: "pdf", title: "كشف حساب المستأجر — نوفمبر", desc: "أُرفق مع إشعار الفاتورة", size: "184 ك.ب", at: D(11, 1, 9, 18), by: STAFF },
    { id: "a2", kind: "img", title: "مراسلة المستأجر بشأن الدفع", desc: "لقطة من محادثة واتساب", size: "412 ك.ب", at: D(11, 19, 11, 5), by: STAFF },
  ].filter((a) => a.at <= now);

  const status = k === "cancelled" ? "cancelled" : payment ? "paid" : INVOICE.due < now ? "overdue" : "upcoming";
  return { key: k, now, status, invoice: { ...INVOICE }, events: E, payment, contract, tenant: { ...TENANT }, recent, attachments };
}

const CONTRACTS = {
  "C-0412": { no: "C-0412", property: "برج السالمية", unit: "وحدة 12، الدور 3", address: "السالمية، قطعة 10، شارع سالم المبارك، مبنى 24", paci: "18456237" },
  "C-0587": { no: "C-0587", property: "مجمع الفنطاس التجاري", unit: "محل 4، الدور الأرضي", address: "الفنطاس، قطعة 3، شارع 20، مبنى 7", paci: "21903418" },
};
const STATUS = {
  paid: { label: "مدفوعة", tone: "success" },
  upcoming: { label: "قادمة", tone: "warning" },
  overdue: { label: "متأخرة", tone: "danger" },
  cancelled: { label: "ملغاة", tone: "neutral" },
};
const dayDiff = (a, b) => Math.round((new Date(a.getFullYear(), a.getMonth(), a.getDate()) - new Date(b.getFullYear(), b.getMonth(), b.getDate())) / 86400000);
function statusNote(sc) {
  if (sc.status === "upcoming") { const n = dayDiff(sc.invoice.due, sc.now); return n <= 0 ? "تستحق اليوم" : "تستحق خلال " + daysAr(n); }
  if (sc.status === "overdue") { const n = dayDiff(sc.now, sc.invoice.due); return "متأخرة " + daysAr(n); }
  return null;
}
const COOLDOWN_H = 24;
function reminderLock(sc) {
  const last = [...sc.events].reverse().find((e) => e.type === "reminder" && e.state === "sent");
  if (!last) return null;
  const h = (sc.now - last.t) / 3600000;
  if (h >= COOLDOWN_H) return null;
  const left = Math.ceil(COOLDOWN_H - h);
  return { ago: rel(last.t, sc.now), left: countAr(left, "ساعة", "ساعتين", "ساعات", "ساعة") };
}

Object.assign(window, { CONTRACTS, STAFF, getScenario, STATUS, statusNote, reminderLock, dayDiff });
