// Security deposit card on the contract page: follows the deposit refund after
// the contract ends. Input is contract.deposit, the backend's
// rentals/deposits.py deposit_summary (owner_fees only for staff). Statuses:
//   draft → approved → processing (sent to MyFatoorah) → paid; or cancelled.
// An approved refund may wait for a MyFatoorah balance (pending_reason):
//   owner_balance — the owner's wallet must hold the whole refund first;
//   our_balance   — MyFatoorah refused for lack of our balance.
import brand from "../../../config/brand";
import { fmtKD } from "../../dashboard/home/model";
import { fmtDate } from "./model";

const num = (v) => Number(v) || 0;
const DAY = 24 * 60 * 60 * 1000;

export const METHODS = ["bank_transfer", "cash", "cheque"];

function texts(en) {
  const kd = en ? "KD" : "د.ك";
  const money = (v) => `${fmtKD(v)} ${kd}`;
  const days = (n) => (en ? (n === 1 ? "1 day" : `${n} days`) : n === 1 ? "يوم واحد" : n === 2 ? "يومين" : n <= 10 ? `${n} أيام` : `${n} يوماً`);
  return en
    ? {
        money,
        draft: "Draft",
        waitOwner: "Waiting for the owner's wallet",
        waitOurs: "Waiting for our balance",
        approved: "Approved",
        manual: "To pay manually",
        processing: "Sent to MyFatoorah",
        paid: "Refunded",
        cancelled: "Cancelled",
        deposit: "Deposit",
        kept: "Kept",
        refund: "Refund to the tenant",
        heldBy: "Held by",
        company: brand.name.en,
        owner: "The owner",
        refundDate: "Refunded on",
        method: "Method",
        reference: "Reference",
        methods: { bank_transfer: "Bank transfer", cash: "Cash", cheque: "Cheque", gateway: "Card (MyFatoorah)" },
        nWaitOwner: (n) => (n == null ? "Waiting for the owner's wallet" : n < 1 ? "Waiting for the owner's wallet since today" : `Waiting ${days(n)} for the owner's wallet`),
        nWaitOwnerB: (amt) =>
          `Goes back to the tenant's card in one payment once the owner's MyFatoorah wallet holds ${amt}. The wallet is checked every morning and after the owner's tenants pay.`,
        nWaitOurs: "Waiting for our MyFatoorah balance",
        nWaitOursB: "MyFatoorah refused it for lack of balance. It is sent again the day after a tenant pays through MyFatoorah.",
        nOwnerPays: "The owner refunds the tenant",
        nOwnerPaysB: "This deposit isn't in MyFatoorah, so the owner pays the tenant directly. Mark the refund paid once they have.",
        nManual: "Pay the tenant manually",
        nManualB: "This refund can't go to the card. Pay it by bank transfer, cash or cheque, then mark it paid.",
        nError: "MyFatoorah refused the refund",
        nSent: "Waiting for MyFatoorah",
        nSentB: (ref) => `Sent${ref ? ` (refund ${ref})` : ""}. It turns to Refunded when MyFatoorah confirms.`,
        nDraft: "Not approved yet",
        nDraftB: "Approve the refund to send it.",
        fees: "Our fees owed by the owner",
        feesS: (taken) => `${taken} taken so far from their tenants' next payments`,
        send: "Refund via MyFatoorah",
        retry: "Try again now",
        markPaid: "Mark paid",
        check: "Check status",
        approve: "Approve refund",
        topup: "Send the owner a payment link",
        tuPending: (amt) => `Payment link sent to the owner: ${amt}`,
        tuSent: (d) => `Sent ${d}`,
        tuPaid: (amt, d) => `The owner paid ${amt}${d ? ` on ${d}` : ""}`,
        tuPaidS: "It's in their wallet; the refund goes as soon as MyFatoorah shows it.",
      }
    : {
        money,
        draft: "مسودة",
        waitOwner: "بانتظار محفظة المالك",
        waitOurs: "بانتظار رصيدنا",
        approved: "معتمد",
        manual: "يُدفع يدوياً",
        processing: "أُرسل إلى ماي فاتورة",
        paid: "تم الاسترداد",
        cancelled: "ملغي",
        deposit: "مبلغ التأمين",
        kept: "المخصوم",
        refund: "المسترد للمستأجر",
        heldBy: "لدى",
        company: brand.name.ar,
        owner: "المالك",
        refundDate: "تاريخ الاسترداد",
        method: "الطريقة",
        reference: "المرجع",
        methods: { bank_transfer: "تحويل بنكي", cash: "نقداً", cheque: "شيك", gateway: "البطاقة (ماي فاتورة)" },
        nWaitOwner: (n) => (n == null ? "بانتظار محفظة المالك" : n < 1 ? "بانتظار محفظة المالك منذ اليوم" : `بانتظار محفظة المالك منذ ${days(n)}`),
        nWaitOwnerB: (amt) =>
          `يعود إلى بطاقة المستأجر دفعة واحدة عندما يصبح في محفظة المالك على ماي فاتورة ${amt}. يُفحص رصيد المحفظة كل صباح وبعد كل دفعة من مستأجري المالك.`,
        nWaitOurs: "بانتظار رصيدنا في ماي فاتورة",
        nWaitOursB: "رفضته ماي فاتورة لعدم كفاية الرصيد. يُرسل مجدداً في اليوم التالي لأي دفعة عبر ماي فاتورة.",
        nOwnerPays: "يرد المالك المبلغ للمستأجر",
        nOwnerPaysB: "هذا التأمين ليس في ماي فاتورة، لذا يدفعه المالك للمستأجر مباشرة. سجّل الاسترداد كمدفوع بعد ذلك.",
        nManual: "ادفع للمستأجر يدوياً",
        nManualB: "لا يمكن رد هذا المبلغ إلى البطاقة. ادفعه بتحويل بنكي أو نقداً أو بشيك، ثم سجّله كمدفوع.",
        nError: "رفضت ماي فاتورة الاسترداد",
        nSent: "بانتظار ماي فاتورة",
        nSentB: (ref) => `تم الإرسال${ref ? ` (استرداد ${ref})` : ""}. تتحول الحالة إلى "تم الاسترداد" عند تأكيد ماي فاتورة.`,
        nDraft: "لم يُعتمد بعد",
        nDraftB: "اعتمد الاسترداد لإرساله.",
        fees: "رسومنا المستحقة على المالك",
        feesS: (taken) => `حُصّل منها ${taken} من دفعات مستأجريه التالية`,
        send: "استرداد عبر ماي فاتورة",
        retry: "حاول الآن",
        markPaid: "تسجيل كمدفوع",
        check: "تحديث الحالة",
        approve: "اعتماد الاسترداد",
        topup: "إرسال رابط دفع للمالك",
        tuPending: (amt) => `أُرسل رابط دفع للمالك: ${amt}`,
        tuSent: (d) => `أُرسل ${d}`,
        tuPaid: (amt, d) => `دفع المالك ${amt}${d ? ` بتاريخ ${d}` : ""}`,
        tuPaidS: "المبلغ في محفظته، ويُرسل الاسترداد فور ظهوره في ماي فاتورة.",
      };
}

// The card's view model, or null when there is no refund to follow.
export function buildDeposit({ deposit, en, isAdmin = false, now = new Date() }) {
  const r = deposit?.refund;
  if (!r) return null;
  const t = texts(en);
  const st = r.status;
  const approved = st === "approved";
  const owner = (r.held_by || deposit.held_by) === "owner";

  let tone = "neutral";
  let label = t[st] || r.status_display || st;
  if (approved) {
    if (r.pending_reason === "owner_balance") [tone, label] = ["warning", t.waitOwner];
    else if (r.pending_reason === "our_balance") [tone, label] = ["warning", t.waitOurs];
    else if (r.can_gateway_refund) [tone, label] = ["info", t.approved];
    else [tone, label] = ["warning", t.manual];
  } else if (st === "processing") tone = "info";
  else if (st === "paid") tone = "success";

  // Money rows carry the figure (n) alone; the card adds the currency.
  const deductions = (r.deductions || []).map((d) => ({ id: d.id, label: d.description || d.reason_display, n: fmtKD(d.amount) }));
  const rows = [{ k: t.deposit, n: fmtKD(r.deposit_amount) }];
  if (num(r.deductions_total) > 0) rows.push({ k: t.kept, n: fmtKD(r.deductions_total), items: deductions });
  rows.push({ k: t.refund, n: fmtKD(r.refund_amount), strong: true });
  rows.push({ k: t.heldBy, v: owner ? t.owner : t.company });
  if (st === "paid") {
    if (r.refund_date) rows.push({ k: t.refundDate, v: fmtDate(r.refund_date), ltr: true });
    if (r.refund_method) rows.push({ k: t.method, v: t.methods[r.refund_method] || r.refund_method });
    const ref = r.reference || r.gateway_reference;
    if (ref) rows.push({ k: t.reference, v: ref, ltr: true });
  }

  let note = null;
  if (st === "draft") note = { tone: "info", title: t.nDraft, body: t.nDraftB };
  else if (approved && r.pending_reason === "owner_balance") {
    const at = r.approved_at ? new Date(r.approved_at) : null;
    const n = at && !isNaN(at) ? Math.max(0, Math.floor((now - at) / DAY)) : null;
    note = { tone: "warning", title: t.nWaitOwner(n), body: t.nWaitOwnerB(t.money(r.refund_amount)) };
  } else if (approved && r.pending_reason === "our_balance") note = { tone: "warning", title: t.nWaitOurs, body: t.nWaitOursB };
  else if (approved && r.gateway_error) note = { tone: "danger", title: t.nError, body: r.gateway_error };
  else if (approved && !r.can_gateway_refund && num(r.refund_amount) > 0)
    note = owner ? { tone: "info", title: t.nOwnerPays, body: t.nOwnerPaysB } : { tone: "info", title: t.nManual, body: t.nManualB };
  else if (st === "processing") note = { tone: "info", title: t.nSent, body: t.nSentB(r.gateway_reference) };

  const f = r.owner_fees;
  const fees = f && num(f.total) > 0 ? { k: t.fees, n: fmtKD(f.left), s: t.feesS(t.money(f.collected)), done: num(f.left) <= 0 } : null;

  // The owner's wallet top-up link (staff only field, backend rentals/owner_topups.py).
  const tu = r.topup;
  let topup = null;
  if (tu && tu.status === "pending") topup = { status: "pending", title: t.tuPending(t.money(tu.amount)), sub: tu.sent_at ? t.tuSent(fmtDate(tu.sent_at)) : "", link: tu.link };
  else if (tu && tu.status === "paid" && approved) topup = { status: "paid", title: t.tuPaid(t.money(tu.amount), tu.paid_at ? fmtDate(tu.paid_at) : ""), sub: t.tuPaidS };

  const actions = [];
  if (isAdmin) {
    if (st === "draft") actions.push({ key: "approve", label: t.approve, variant: "primary" });
    if (approved && r.pending_reason === "owner_balance" && !(tu && tu.status === "pending"))
      actions.push({ key: "topup_quote", label: t.topup, variant: "primary" });
    if (approved && r.can_gateway_refund) actions.push({ key: "gateway_refund", label: r.pending_reason ? t.retry : t.send, variant: r.pending_reason ? "outline" : "primary" });
    if (approved) actions.push({ key: "mark_paid", label: t.markPaid, variant: r.can_gateway_refund ? "outline" : "primary" });
    if (st === "processing") actions.push({ key: "check_gateway", label: t.check, variant: "outline" });
  }

  return { status: st, tone, label, rows, note, fees, topup, actions };
}
