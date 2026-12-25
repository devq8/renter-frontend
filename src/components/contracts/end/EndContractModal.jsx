// "End contract" wizard in 5 steps (design: ../mullak_frontend_web/src/design/mullak/ContractDetailsBody.dc.html,
// modal=endContract): move-out date (and the waiver form), meter readings,
// unpaid invoices, deposit, summary. Everything comes from the backend preview
// and is sent in one request (rentals/ending.py): nothing is saved unless the
// whole ending succeeds.
// Not ported: the design's "what to do with the rest" choice under a partial
// refund. TODO(mullak): needs backend field deposit.partial_rest.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import "../../../utils/form/wf.css";
import "../ui.css";
import "./end-contract.css";
import { DateField, AffixField } from "../../../utils/form/wf";
import { getEndingPreview, endContractNow } from "../../../utils/api/contracts";
import brand from "../../../config/brand";
import { CtModal, Btn, Check, Ico, IC, chevBack, chevFwd } from "../ui";
import {
  num,
  dateProblem,
  meterView,
  metersValid,
  sharedBilling,
  invoiceList,
  depositMode,
  depositMath,
  canDeduct,
  buildPayload,
  stepForError,
} from "./model";

// A tinted message box (design info / error rows).
function Note({ tone = "info", title, children, role }) {
  return (
    <div className={`ec-al ${tone}`} role={role || (tone === "error" ? "alert" : undefined)}>
      <Ico d={tone === "error" || tone === "warn" ? IC.alert : IC.info} size={16} />
      <div className="ec-al-b">
        {title && <b>{title}</b>}
        {children}
      </div>
    </div>
  );
}

const kd = (n) => Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const intTxt = (n) => Number(n || 0).toLocaleString("en-US");
const fmtN = (x) => (+Number(x).toFixed(x < 10 ? 2 : x < 100 ? 1 : 0)).toLocaleString("en-US");
const dmy = (iso) => {
  if (!iso) return "";
  const [y, m, d] = String(iso).slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
};
const sizeTxt = (n) => (n >= 1e6 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const MAX_PHOTO = 5 * 1048576;

const T = {
  ar: {
    title: "إنهاء العقد", steps: ["التاريخ", "العدادات", "الفواتير", "التأمين", "الملخص"], kd: "د.ك",
    date: "تاريخ الإخلاء", dateErr: { required: "أدخل تاريخ الإخلاء", future: "لا يمكن أن يكون تاريخ الإخلاء في المستقبل", beforeStart: "لا يمكن أن يكون قبل بداية العقد" },
    dateHint: (d) => "تاريخ انتهاء العقد " + d,
    formT: "تنازل وإخلاء الوحدة المؤجرة", formD: "نموذج جاهز بتفاصيل هذا العقد، للطباعة والتوقيع من المستأجر.", formBtn: "تنزيل النموذج",
    mHint: "أدخل قراءة كل عداد يوم الإخلاء. تصدر فاتورة بالاستهلاك لكل عداد، وتُضاف إليها رسوم البلدية إن وُجدت.",
    noMeters: "لا توجد عدادات مرتبطة بهذا العقد.", elec: "عداد الكهرباء", water: "عداد الماء",
    mPrev: "آخر قراءة", mOn: "في", mNever: "لا توجد قراءة سابقة", mAvg: "متوسط الاستهلاك", perDay: "يوم", per30: "كل 30 يوماً", mAvgNone: "غير متوفر",
    mNew: "القراءة عند الإخلاء", fee: "رسوم البلدية", mReq: "أدخل القراءة", mLow: (l) => "يجب ألا تقل عن آخر قراءة (" + l + ")",
    mDate: (d) => "لهذا العداد قراءة بتاريخ " + d + "، ويجب أن يكون الإخلاء بعده. إن لم يتغير العداد أدخل نفس القراءة.",
    mShares: (p) => "مجموع حصص العقود على هذا العداد " + p + "% وليس 100%. صحّح الحصص من لوحة الإدارة أولاً.",
    mRes: (u, un, a) => "الاستهلاك " + u + " " + un + " · فاتورة " + a + " د.ك",
    mShare: (p) => "حصة هذا العقد " + p + "%",
    mNoInv: "لا يوجد استهلاك، لن تصدر فاتورة", feeOnly: (a) => "تصدر فاتورة برسوم البلدية فقط (" + a + " د.ك)", feeAdd: (a, sh) => (sh < 100 ? "تُضاف حصة هذا العقد من رسوم البلدية (" : "تُضاف رسوم البلدية (") + a + " د.ك) إلى الفاتورة",
    wHi: (u, k, e, un) => "الاستهلاك أعلى من المعتاد: " + u + " " + un + "، أي نحو " + k + " ضعف المعتاد (" + e + " " + un + "). تحقق من القراءة.",
    wLo: (u, e, un) => "الاستهلاك أقل من المعتاد: " + u + " " + un + " بينما المعتاد نحو " + e + " " + un + ". تحقق من القراءة.",
    photo: "صورة العداد", del: "حذف", photoBig: "الحد الأقصى لحجم الصورة 5 ميغابايت",
    sharedT: "عدادات مشتركة مع عقود أخرى", sharedD: "قراءة الإخلاء تصدر فواتير لكل العقود على العداد حسب حصصها:",
    sharedRow: (n, u, t, p) => "العداد " + n + ": الوحدة " + u + " · " + t + " (" + p + "%)",
    sharedAfter: "بعد الإنهاء تُحذف حصة هذا العقد، ولن يقبل العداد أي قراءة جديدة حتى تُعدَّل حصص العقود الباقية لتصبح 100% من لوحة الإدارة.",
    sharedOk: "أؤكد إصدار فواتير للعقود الأخرى على العدادات المشتركة.", sharedErr: "أكّد إصدار فواتير العقود الأخرى للمتابعة",
    secInv: "فواتير العقد", invHint: "هذه كل الفواتير غير المدفوعة على العقد، ومعها فواتير العدادات من الخطوة السابقة.", invNone: "لا توجد فواتير غير مدفوعة على هذا العقد.", invTot: "الإجمالي", newTag: "جديدة",
    meterInv: (n) => "فاتورة " + n + " · الإخلاء", dueOn: (d) => "استحقت في " + d, late: (n) => "متأخرة " + n + " يوماً", dueNow: "تُرسل للمستأجر الآن",
    upcoming: (n, a) => (n === 1 ? "فاتورة واحدة" : n === 2 ? "فاتورتان" : n + " فواتير") + " لما بعد الإخلاء (" + a + " د.ك) ستُلغى تلقائياً.",
    prepaid: (n) => (n === 1 ? "فاتورة مدفوعة" : n + " فواتير مدفوعة") + " لما بعد الإخلاء. لا تُسترد تلقائياً؛ راجعها بعد الإنهاء.",
    decQ: "ماذا تريد أن تفعل بهذه الفواتير؟", decKeep: "إبقاؤها للدفع لاحقاً", decKeepD: "تبقى الفواتير مستحقة على المستأجر، ويبقى رابط الدفع صالحاً ويمكنه الدفع في أي وقت.",
    decCancel: "إلغاء الفواتير", decCancelD: "تُلغى كل الفواتير أعلاه، ومعها فواتير العدادات الجديدة، وتُعكس قيودها المحاسبية.", decErr: "اختر ماذا تريد أن تفعل بالفواتير",
    cancelOk: (n, a) => "أؤكد إلغاء " + n + " بمبلغ " + a + " د.ك. لا يمكن التراجع عن هذا الإجراء.", cancelErr: "أكّد إلغاء الفواتير للمتابعة",
    dep: "تسوية مبلغ التأمين", depHint: "اختر ماذا تريد أن تفعل بمبلغ التأمين.",
    depOpts: { refund_all: "استرداد كامل للمستأجر", deduct: "خصم من الرصيد المستحق واسترداد الباقي", partial: "استرداد جزئي", keep_all: "مصادرة التأمين" },
    depDesc: { refund_all: "إعادة كامل التأمين", deduct: "سداد الرصيد أولاً", partial: "اختر المبلغ المسترد", keep_all: "يحتفظ المالك بالتأمين ولن يتم سداد المبالغ المستحقة من هذا المبلغ" },
    depNone: "لا يوجد مبلغ تأمين على هذا العقد.", depUnpaid: (a) => "فاتورة التأمين (" + a + " د.ك) غير مدفوعة، وستُلغى مع إنهاء العقد.",
    depExisting: "يوجد طلب استرداد لتأمين هذا العقد بالفعل.",
    depOwnerDeduct: "التأمين لدى المالك ولم يُدفع إلى محفظته في ماي فاتورة، لذا لا يمكن خصم الفواتير منه.",
    routeWallet: "التأمين في محفظة المالك في ماي فاتورة. يبقى الاسترداد قيد الانتظار حتى يكفي رصيد المحفظة، ثم يُعاد كاملاً إلى بطاقة المستأجر دفعة واحدة.",
    walletFees: "رسومنا على الفواتير التي يدفعها التأمين تُخصم من حصة المالك في دفعات مستأجريه القادمة.",
    partAmt: "المبلغ المسترد", partErr: "لا يمكن أن يتجاوز مبلغ التأمين", partReq: "أدخل المبلغ المسترد", partHint: (a) => "من أصل " + a + " د.ك",
    depErr: "اختر ماذا تريد أن تفعل بمبلغ التأمين",
    routeCard: "يُعاد المبلغ إلى بطاقة المستأجر عبر ماي فاتورة فور الإنهاء. إن لم يكفِ الرصيد ينتظر الاسترداد ويُعاد إرساله في اليوم التالي لأول دفعة تصل.",
    routeManual: "بعد تسليم المبلغ للمستأجر، سجّل الاسترداد كمدفوع.",
    sum: { date: "تاريخ الإخلاء", upcoming: "فواتير ما بعد الإخلاء التي ستُلغى", meters: "قراءات العدادات", fee: "رسوم البلدية", photos: "صور العدادات", inv: "الفواتير غير المدفوعة", dec: "القرار", owed: "الرصيد المستحق", deposit: "مبلغ التأمين", depAct: "تسوية التأمين", after: "الرصيد بعد التسوية", applied: "المخصوم من التأمين للرصيد المستحق", kept: "المحتجز من التأمين", refund: "المبلغ المسترد للمستأجر" },
    secC: "العقد", secM: "العدادات", secI: "الفواتير", secD: "التأمين", none: "لا يوجد", noFee: "لا توجد رسوم",
    inv: (n) => (n === 0 ? "لا يوجد" : n === 1 ? "فاتورة واحدة" : n === 2 ? "فاتورتان" : n + " فواتير"),
    files: (n) => (n === 0 ? "لا يوجد" : n === 1 ? "صورة واحدة" : n === 2 ? "صورتان" : n + " صور"),
    confirm: (no) => "أؤكد إنهاء العقد №" + no + ". ستصبح الوحدة شاغرة ولا يمكن التراجع عن هذا الإجراء.",
    back: "السابق", next: "التالي", cancel: "إلغاء", end: "إنهاء العقد", close: "إغلاق", edit: "تعديل", stepsLbl: "خطوات إنهاء العقد",
    loadErr: "تعذّر تحميل بيانات الإنهاء.", retry: "إعادة المحاولة", cantEnd: "لا يمكن إنهاء هذا العقد",
    done: "تم إنهاء العقد", doneRefund: (a) => "أُرسل استرداد " + a + " د.ك إلى بطاقة المستأجر.", doneWait: "الاسترداد بانتظار رصيد ماي فاتورة، وسيُعاد إرساله تلقائياً بعد أول دفعة.",
    doneRefErr: (e) => "لم يُرسل الاسترداد: " + e, doneManual: (a) => "سجّل استرداد " + a + " د.ك كمدفوع بعد تسليمه للمستأجر.", doneOwnerWait: (a) => "استرداد " + a + " د.ك قيد الانتظار حتى يكفي رصيد محفظة المالك، ثم يُرسل تلقائياً إلى بطاقة المستأجر.", failed: "تعذّر إنهاء العقد",
    mon: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
  },
  en: {
    title: "End contract", steps: ["Date", "Meters", "Invoices", "Deposit", "Summary"], kd: "KD",
    date: "Move-out date", dateErr: { required: "Enter the move-out date", future: "The move-out date can’t be in the future", beforeStart: "It can’t be before the contract start" },
    dateHint: (d) => "The contract ends on " + d,
    formT: "Waiver and vacating of the leased unit", formD: "A ready form with this contract’s details, to print and have the tenant sign.", formBtn: "Download form",
    mHint: "Enter each meter’s reading on the move-out day. One usage invoice is issued for each meter, and the municipality fee is added to it, if any.",
    noMeters: "No meters are linked to this contract.", elec: "Electricity meter", water: "Water meter",
    mPrev: "Last reading", mOn: "on", mNever: "No reading yet", mAvg: "Average consumption", perDay: "day", per30: "per 30 days", mAvgNone: "Not available",
    mNew: "Reading at move-out", fee: "Municipality fee", mReq: "Enter the reading", mLow: (l) => "Can’t be less than the last reading (" + l + ")",
    mDate: (d) => "This meter was read on " + d + "; the move-out must be after it. If the meter didn’t move, enter the same reading.",
    mShares: (p) => "The contracts’ shares on this meter add up to " + p + "%, not 100%. Fix the shares in the admin first.",
    mRes: (u, un, a) => "Usage " + u + " " + un + " · invoice " + a + " KD",
    mShare: (p) => "This contract’s share is " + p + "%",
    mNoInv: "No usage, no invoice will be issued", feeOnly: (a) => "An invoice is issued for the municipality fee only (" + a + " KD)", feeAdd: (a, sh) => (sh < 100 ? "This contract’s share of the municipality fee (" : "The municipality fee (") + a + " KD) is added to the invoice",
    wHi: (u, k, e, un) => "Usage looks high: " + u + " " + un + ", about " + k + "× the usual " + e + " " + un + ". Check the reading.",
    wLo: (u, e, un) => "Usage looks low: " + u + " " + un + ", while the usual is about " + e + " " + un + ". Check the reading.",
    photo: "Meter photo", del: "Delete", photoBig: "The photo can be up to 5 MB",
    sharedT: "Meters shared with other contracts", sharedD: "The move-out reading bills every contract on the meter by its share:",
    sharedRow: (n, u, t, p) => "Meter " + n + ": unit " + u + " · " + t + " (" + p + "%)",
    sharedAfter: "After ending, this contract’s share is removed and the meter takes no new readings until the remaining shares are set to 100% in the admin.",
    sharedOk: "I confirm billing the other contracts on the shared meters.", sharedErr: "Confirm billing the other contracts to continue",
    secInv: "CONTRACT INVOICES", invHint: "These are all unpaid invoices on the contract, plus the meter invoices from the previous step.", invNone: "This contract has no unpaid invoices.", invTot: "Total", newTag: "New",
    meterInv: (n) => n + " bill · move-out", dueOn: (d) => "Due " + d, late: (n) => n + " days late", dueNow: "Sent to the tenant now",
    upcoming: (n, a) => (n === 1 ? "1 invoice" : n + " invoices") + " for after the move-out (" + a + " KD) will be cancelled automatically.",
    prepaid: (n) => (n === 1 ? "1 paid invoice is" : n + " paid invoices are") + " for after the move-out. They aren’t refunded automatically; review them after ending.",
    decQ: "What do you want to do with these invoices?", decKeep: "Keep them for later payment", decKeepD: "The invoices stay due. The payment link stays valid and the tenant can pay any time.",
    decCancel: "Cancel the invoices", decCancelD: "All invoices above, including the new meter invoices, are cancelled and their accounting entries reversed.", decErr: "Choose what to do with the invoices",
    cancelOk: (n, a) => "I confirm cancelling " + n + " totalling " + a + " KD. This can’t be undone.", cancelErr: "Confirm cancelling the invoices to continue",
    dep: "Security deposit settlement", depHint: "Choose what to do with the security deposit.",
    depOpts: { refund_all: "Full refund to tenant", deduct: "Deduct from balance, refund the rest", partial: "Partial refund", keep_all: "Forfeit deposit" },
    depDesc: { refund_all: "Return the whole deposit", deduct: "Pay the balance first", partial: "Choose how much to return", keep_all: "The owner keeps the deposit. It is not used to pay the balance due." },
    depNone: "This contract has no security deposit.", depUnpaid: (a) => "The deposit invoice (" + a + " KD) is unpaid and will be cancelled when the contract ends.",
    depExisting: "A deposit refund already exists for this contract.",
    depOwnerDeduct: "The owner holds this deposit and it wasn’t paid to their MyFatoorah wallet, so it can’t pay invoices.",
    routeWallet: "The deposit is in the owner’s MyFatoorah wallet. The refund stays pending until the wallet holds enough, then goes back to the tenant’s card in one payment.",
    walletFees: "Our fees on the invoices the deposit pays come out of the owner’s share of their tenants’ next payments.",
    partAmt: "Refund amount", partErr: "Can’t exceed the deposit amount", partReq: "Enter the refund amount", partHint: (a) => "Out of " + a + " KD",
    depErr: "Choose what to do with the security deposit",
    routeCard: "The refund goes back to the tenant’s card through MyFatoorah right after ending. If the balance isn’t enough, it waits and is sent again the day after the next payment arrives.",
    routeManual: "Once the tenant has the money, record the refund as paid.",
    sum: { date: "Move-out date", upcoming: "Invoices after move-out to be cancelled", meters: "Meter readings", fee: "Municipality fees", photos: "Meter photos", inv: "Unpaid invoices", dec: "Decision", owed: "Outstanding balance", deposit: "Security deposit", depAct: "Deposit settlement", after: "Balance after settlement", applied: "Deposit applied to balance", kept: "Deposit retained", refund: "Refund to tenant" },
    secC: "CONTRACT", secM: "METERS", secI: "INVOICES", secD: "DEPOSIT", none: "None", noFee: "No fees",
    inv: (n) => (n === 0 ? "None" : n === 1 ? "1 invoice" : n + " invoices"),
    files: (n) => (n === 0 ? "None" : n === 1 ? "1 photo" : n + " photos"),
    confirm: (no) => "I confirm ending contract №" + no + ". The unit will become vacant and this can’t be undone.",
    back: "Back", next: "Next", cancel: "Cancel", end: "End contract", close: "Close", edit: "Edit", stepsLbl: "End contract steps",
    loadErr: "Couldn’t load the contract’s ending details.", retry: "Try again", cantEnd: "This contract can’t be ended",
    done: "Contract ended", doneRefund: (a) => "A refund of " + a + " KD was sent to the tenant’s card.", doneWait: "The refund is waiting for MyFatoorah balance and will be sent again after the next payment.",
    doneRefErr: (e) => "The refund wasn’t sent: " + e, doneManual: (a) => "Record the " + a + " KD refund as paid once the tenant has the money.", doneOwnerWait: (a) => "The " + a + " KD refund is pending until the owner’s wallet holds enough, then it goes to the tenant’s card automatically.", failed: "Couldn’t end the contract",
    mon: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  },
};


const esc = (v) => String(v == null ? "" : v).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);

// The waiver form (design dlForm): a printable Warba page with this contract's details.
function downloadWaiver({ en, c, date, owed, deposit }) {
  const co = en ? brand.name.en : brand.name.ar;
  const L = en
    ? { h: "Waiver and Vacating of the Leased Unit", intro: "I, the undersigned tenant, confirm that I waive the lease of the unit below and have vacated it and handed it over to the landlord in its condition on the date shown.", k: [["Contract no.", "№" + c.id], ["Tenant", c.tenant], ["Unit", `${c.unit} · ${c.property}`], ["Contract end date", dmy(c.end_date)], ["Vacating date", dmy(date)], ["Outstanding balance", "KD " + kd(owed)], ["Security deposit", "KD " + kd(deposit)]], note: "The tenant remains responsible for any outstanding amounts and utility bills up to the vacating date.", sT: "Tenant", sL: "Landlord / management", n: "Name", sg: "Signature", d: "Date", by: "Issued through " + co }
    : { h: "تنازل وإخلاء الوحدة المؤجرة", intro: "أقر أنا المستأجر الموقّع أدناه بأنني تنازلت عن عقد إيجار الوحدة المبيّنة أدناه، وقمت بإخلائها وتسليمها للمؤجر بحالتها في التاريخ المذكور.", k: [["رقم العقد", "№" + c.id], ["المستأجر", c.tenant_ar || c.tenant], ["الوحدة", `${c.unit_ar || c.unit} · ${c.property_ar || c.property}`], ["تاريخ انتهاء العقد", dmy(c.end_date)], ["تاريخ الإخلاء", dmy(date)], ["الرصيد المستحق", kd(owed) + " د.ك"], ["مبلغ التأمين", kd(deposit) + " د.ك"]], note: "يبقى المستأجر مسؤولاً عن أي مبالغ مستحقة وفواتير خدمات حتى تاريخ الإخلاء.", sT: "المستأجر", sL: "المؤجر / الإدارة", n: "الاسم", sg: "التوقيع", d: "التاريخ", by: "صادر عبر " + co };
  const rows = L.k.map((r) => `<tr><th>${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join("");
  const sig = (who) => `<div class="sig"><b>${esc(who)}</b><p>${L.n}: ____________________</p><p>${L.sg}: ____________________</p><p>${L.d}: ____________________</p></div>`;
  const css =
    'body{font-family:"Loew Next Arabic",Tahoma,Arial,sans-serif;color:#2A2D38;max-width:720px;margin:40px auto;padding:0 24px;line-height:1.7}' +
    ".co{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-bottom:14px;margin-bottom:24px;border-bottom:2px solid #E6E2DA}" +
    ".co b{font-size:18px;font-weight:700;color:#1C1F2A}.co span{font-size:13px;color:#7A7D85}" +
    "h1{font-size:24px;font-weight:600;color:#1C1F2A;margin:0 0 8px}" +
    "table{width:100%;border-collapse:separate;border-spacing:0;margin:20px 0;border:2px solid #E6E2DA;border-radius:12px;overflow:hidden}" +
    "th,td{padding:10px 14px;text-align:start;border-top:2px solid #E6E2DA}tr:first-child th,tr:first-child td{border-top:0}" +
    "th{background:#F7F6F2;width:38%;font-weight:500;color:#7A7D85}td{font-weight:600;color:#1C1F2A}" +
    ".note{font-size:14px;color:#7A7D85}.sigs{display:flex;gap:32px;margin-top:40px}.sig{flex:1}.sig b{color:#1C1F2A}.sig p{margin:14px 0}" +
    ".acc{height:4px;width:48px;border-radius:999px;background:#BD9A5F;margin:0 0 16px}@media print{body{margin:0}}";
  const html = `<!DOCTYPE html><html lang="${en ? "en" : "ar"}" dir="${en ? "ltr" : "rtl"}"><head><meta charset="utf-8"><title>${esc(L.h)} №${esc(c.id)}</title><style>${css}</style></head><body><div class="co"><b>${esc(co)}</b><span>№${esc(c.id)}</span></div><div class="acc"></div><h1>${esc(L.h)}</h1><p>${L.intro}</p><table>${rows}</table><p class="note">${L.note}</p><div class="sigs">${sig(L.sT)}${sig(L.sL)}</div><p class="note">${esc(L.by)}</p></body></html>`;
  const blob = new Blob(["﻿" + html], { type: "text/html;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${en ? "Waiver-and-vacating-" : "تنازل-وإخلاء-"}${c.id}.html`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 1000);
}

const BLANK = { step: 0, date: "", rd: {}, ph: {}, dec: "", cOk: false, shOk: false, dep: "refund_all", part: "", ok: false, tried: false, serverErr: null };

export default function EndContractModal({ open, contractId, onClose, onDone, en, dir }) {
  const t = en ? T.en : T.ar;
  const qc = useQueryClient();
  const [s, setS] = useState(BLANK);
  const set = (p) => setS((o) => ({ ...o, ...p }));
  const photoRefs = useRef({});
  const topRef = useRef(null);

  useEffect(() => {
    if (open) setS(BLANK);
  }, [open, contractId]);

  // The preview follows the move-out date (upcoming invoices depend on it).
  const previewQ = useQuery(["contractEndPreview", contractId, s.date || null], () => getEndingPreview(contractId, s.date || undefined), {
    enabled: !!open && !!contractId,
    keepPreviousData: true,
    staleTime: 30000,
    refetchOnWindowFocus: false,
  });
  const p = previewQ.data;


  useEffect(() => {
    let el = topRef.current && topRef.current.parentElement;
    while (el && el !== document.body) {
      const o = getComputedStyle(el).overflowY;
      if ((o === "auto" || o === "scroll") && el.scrollHeight > el.clientHeight) {
        el.scrollTo({ top: 0, behavior: "smooth" });
        break;
      }
      el = el.parentElement;
    }
  }, [s.step]);

  // Until the manager picks one, the backend's default (today, or the contract end if earlier).
  const date = s.date || (p?.move_out_date ? String(p.move_out_date).slice(0, 10) : "");
  const c = p?.contract || {};
  const dateErr = p ? dateProblem(date, { today: String(p.today || "").slice(0, 10), start: c.start_date }) : null;
  const views = useMemo(() => (p?.meters || []).map((m) => meterView(m, s.rd[m.id], date)), [p, s.rd, date]);
  const shared = sharedBilling(views);
  const invs = invoiceList(p, views);
  const deposit = p?.deposit;
  const mode = depositMode(deposit);
  const owed = s.dec === "cancel" ? 0 : invs.total;
  const dm = depositMath({ deposit, action: mode === "settle" ? s.dep : null, partial: s.part, owed });
  const upcoming = p?.upcoming_invoices || [];
  const prepaid = p?.prepaid_after_move_out || [];
  const photoCount = Object.values(s.ph).filter(Boolean).length;
  const feeViews = views.filter((m) => m.fee > 0);

  const valid = [
    !!p && !dateErr,
    metersValid(views) && (shared.length === 0 || s.shOk),
    !invs.needDecision || s.dec === "keep" || (s.dec === "cancel" && s.cOk),
    mode !== "settle" || (s.dep && !(s.dep === "deduct" && !canDeduct(deposit)) && !dm.partialBad && !(s.dep === "partial" && s.part === "")),
    s.ok,
  ];

  const end = useMutation(
    () => endContractNow(contractId, buildPayload({ date, views, decision: invs.needDecision ? s.dec : "keep", confirmShared: s.shOk, deposit, action: s.dep, partial: s.part, photos: s.ph })),
    {
      onSuccess: (res) => {
        qc.invalidateQueries(["contract", String(contractId)]);
        qc.invalidateQueries(["contract", contractId]);
        qc.invalidateQueries(["invoices"]);
        qc.invalidateQueries(["contracts"]);
        qc.invalidateQueries(["propertyOverview"]);
        qc.invalidateQueries(["units"]);
        qc.invalidateQueries(["contractEndPreview", contractId]);
        const r = res?.refund;
        let extra = "";
        if (r && num(r.refund_amount) > 0) {
          if (r.status === "processing" || r.status === "paid") extra = t.doneRefund(kd(r.refund_amount));
          else if (r.pending_reason === "owner_balance") extra = t.doneOwnerWait(kd(r.refund_amount));
          else if (r.waiting_for_balance) extra = t.doneWait;
          else if (r.error) extra = t.doneRefErr(r.error);
          else if (r.route !== "card") extra = t.doneManual(kd(r.refund_amount));
        }
        toast.success(extra ? `${t.done}. ${extra}` : t.done, { autoClose: extra ? 9000 : 5000 });
        onDone && onDone(res);
      },
      onError: (err) => {
        const data = err?.response?.data || {};
        const msg = (en ? data.error : data.error_ar || data.error) || data.detail || t.failed;
        const step = stepForError(data.field, data.code);
        set({ serverErr: msg, step: Math.min(step, 4), tried: true });
        toast.error(msg);
      },
    }
  );

  if (!open) return null;

  const close = () => {
    if (end.isLoading) return;
    onClose && onClose();
  };
  const next = () => {
    if (!valid[s.step]) return set({ tried: true });
    set({ step: s.step + 1, tried: false, serverErr: null });
  };
  const back = () => set({ step: s.step - 1, tried: false, serverErr: null });

  const money = (n, cls) => (
    <span className={`ec-money num${cls ? ` ${cls}` : ""}`}>
      {en ? <>{t.kd} <bdi dir="ltr">{kd(n)}</bdi></> : <><bdi dir="ltr">{kd(n)}</bdi> {t.kd}</>}
    </span>
  );
  // tone: ok | bad | mute (+ " big" for the balance-after line)
  const kv = (k, v, tone) => (
    <div className="ec-kv" key={k}>
      <span>{k}</span>
      <b className={tone || undefined}>{v}</b>
    </div>
  );
  const meterName = (m) => (m.meter_type === "water" ? t.water : t.elec);
  const meterShort = (m) => (m.meter_type === "water" ? (en ? "Water" : "الماء") : en ? "Electricity" : "الكهرباء");
  const unitOf = (m) => (en ? m.unit : m.unit_ar || m.unit);
  const pick = (a, b) => (en ? a || b : b || a);
  // ── Steps header (design cx-steps) ───────────────────────────────────────
  const steps = (
    <ol className="ec-steps" aria-label={t.stepsLbl}>
      {t.steps.map((lb, i) => (
        <li key={lb} className="ec-step" aria-current={s.step === i ? "step" : undefined} data-s={s.step === i ? "cur" : s.step > i ? "done" : "todo"}>
          <span className="ec-dot">{s.step > i ? <Ico d={IC.tick} size={14} sw={3} /> : String(i + 1)}</span>
          <span className="ec-lbl">{lb}</span>
          {i < t.steps.length - 1 && <span className="ec-bar" aria-hidden="true" />}
        </li>
      ))}
    </ol>
  );

  const ready = !!p && p.can_end;
  const strip = ready && (
    <div className="ec-strip">
      <span className="ec-sic" aria-hidden="true">
        <Ico d={IC.doc} size={18} />
      </span>
      <div className="ec-col">
        <b className="num">
          <bdi dir="ltr">№{c.id}</bdi> · {pick(c.tenant, c.tenant_ar)}
        </b>
        <span>
          {pick(c.unit, c.unit_ar)} · {pick(c.property, c.property_ar)}
        </span>
      </div>
    </div>
  );

  // A design np-type radio card.
  const radio = (k, on, lb, d, onPick, disabled) => (
    <button key={k} type="button" className="ec-type" role="radio" aria-checked={on} data-k={k} disabled={disabled} onClick={onPick}>
      <span className="rd" aria-hidden="true" />
      <b>{lb}</b>
      {d && <span>{d}</span>}
    </button>
  );

  let content;
  if (previewQ.isLoading || (!p && previewQ.isFetching)) {
    content = <div className="ec-skel" aria-busy="true" />;
  } else if (previewQ.isError || !p) {
    content = (
      <Note tone="error" title={t.loadErr}>
        <Btn variant="outline" size="sm" className="ec-retry" onClick={() => previewQ.refetch()}>
          {t.retry}
        </Btn>
      </Note>
    );
  } else if (!p.can_end) {
    content = (
      <Note tone="error" title={t.cantEnd}>
        {(p.problems || []).map((x) => (
          <div key={x.code}>{en ? x.error : x.error_ar || x.error}</div>
        ))}
      </Note>
    );
  } else {
    // 1. Date + waiver form
    const s1 = (
      <>
        <div className="ec-date">
          <DateField
            id="ec-date"
            label={t.date}
            required
            value={date}
            onChange={(v) => set({ date: v })}
            error={dateErr && (s.tried || dateErr !== "required") ? t.dateErr[dateErr] : ""}
            hint={c.end_date ? t.dateHint(dmy(c.end_date)) : undefined}
            placeholder={en ? ["DD", "MM", "YYYY"] : ["يوم", "شهر", "سنة"]}
          />
        </div>
        <div className="ec-form">
          <span className="ec-fic" aria-hidden="true">
            <Ico d={IC.doc} size={20} />
          </span>
          <div className="ec-col">
            <b>{t.formT}</b>
            <span>{t.formD}</span>
          </div>
          <Btn variant="outline" size="sm" onClick={() => downloadWaiver({ en, c, date, owed: num(p.owed), deposit: num(deposit?.amount) })}>
            <Ico d={IC.download} size={16} />
            {t.formBtn}
          </Btn>
        </div>
      </>
    );

    // 2. Meters
    const s2 = (
      <>
        <span className="ec-hint">{views.length === 0 ? t.noMeters : t.mHint}</span>
        {views.map((m) => {
          const f = s.ph[m.id];
          const un = unitOf(m);
          const err = m.low ? t.mLow(intTxt(m.last_reading)) : s.tried && m.value == null ? t.mReq : "";
          const warn = m.unusual
            ? m.unusual.kind === "high"
              ? t.wHi(fmtN(m.use), fmtN(m.unusual.k), fmtN(m.unusual.expected), un)
              : t.wLo(fmtN(m.use), fmtN(m.unusual.expected), un)
            : null;
          const show = (m.value != null && !m.low) || m.fee > 0;
          const water = m.meter_type === "water";
          return (
            <div key={m.id} className="ec-meter" data-err={String(!!(err || m.dateClash || m.sharesBad))}>
              <div className="ec-meter-h">
                <span className={`ec-mic ${water ? "water" : "elec"}`} aria-hidden="true">
                  <Ico d={water ? IC.water : IC.flash} size={18} />
                </span>
                <div className="ec-col">
                  <b>{meterName(m)}</b>
                  <bdi dir="ltr" className="ec-mno num">
                    {m.meter_number}
                  </bdi>
                </div>
                <Btn variant="ghost" size="sm" onClick={() => photoRefs.current[m.id]?.click()}>
                  <Ico d={f ? IC.check : IC.camera} size={16} />
                  {t.photo}
                </Btn>
                <input
                  ref={(el) => {
                    photoRefs.current[m.id] = el;
                  }}
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  hidden
                  aria-label={t.photo}
                  onChange={(e) => {
                    const fl = e.target.files && e.target.files[0];
                    e.target.value = "";
                    if (!fl) return;
                    if (fl.size > MAX_PHOTO) return toast.error(t.photoBig);
                    set({ ph: { ...s.ph, [m.id]: fl } });
                  }}
                />
              </div>
              <div className="ec-mg">
                <div className="ec-c">
                  <span className="ec-cl">{t.mPrev}</span>
                  <b className="num">
                    <bdi dir="ltr">{intTxt(m.last_reading)}</bdi> {un}
                  </b>
                  <small className="num">{m.last_reading_date ? `${t.mOn} ${dmy(m.last_reading_date)}` : t.mNever}</small>
                </div>
                <div className="ec-c">
                  <span className="ec-cl">{t.mAvg}</span>
                  {m.average_per_day != null ? (
                    <>
                      <b className="num">
                        <bdi dir="ltr">{fmtN(m.average_per_day)}</bdi> {un} / {t.perDay}
                      </b>
                      <small className="num">
                        ≈ <bdi dir="ltr">{fmtN(Math.round(m.average_per_day * 30))}</bdi> {un} {t.per30}
                      </small>
                    </>
                  ) : (
                    <b className="ec-muted">{t.mAvgNone}</b>
                  )}
                </div>
                <div className={`ec-wide${err ? " bad" : ""}`}>
                  <AffixField
                    id={`ec-rd-${m.id}`}
                    label={t.mNew}
                    required
                    value={m.raw}
                    placeholder="0"
                    inputMode="numeric"
                    suffix={un}
                    error={err}
                    onChange={(v) => set({ rd: { ...s.rd, [m.id]: { ...s.rd[m.id], reading: v.replace(/\D/g, "") } } })}
                  />
                </div>
                <AffixField
                  id={`ec-fee-${m.id}`}
                  label={t.fee}
                  value={m.feeRaw}
                  placeholder="0.000"
                  inputMode="decimal"
                  suffix={t.kd}
                  onChange={(v) => set({ rd: { ...s.rd, [m.id]: { ...s.rd[m.id], fee: v.replace(/[^0-9.]/g, "") } } })}
                />
              </div>
              {m.dateClash && (
                <div className="ec-res bad" role="alert">
                  <Ico d={IC.alert} size={16} />
                  <span>{t.mDate(dmy(m.last_reading_date))}</span>
                </div>
              )}
              {m.sharesBad && (
                <div className="ec-res bad" role="alert">
                  <Ico d={IC.alert} size={16} />
                  <span>{t.mShares(m.sharesTotal)}</span>
                </div>
              )}
              {warn && (
                <div className="ec-res warn" role="status">
                  <Ico d={IC.alert} size={16} />
                  <span>{warn}</span>
                </div>
              )}
              {show && (
                <div className={`ec-res ${m.total > 0 ? "ok" : "mute"}`}>
                  <Ico d={m.total > 0 ? IC.check : IC.info} size={16} />
                  <div className="ec-res-b">
                    <span className="num">
                      {m.value != null && !m.low
                        ? m.use > 0
                          ? t.mRes(intTxt(m.use), un, kd(m.total))
                          : m.fee > 0
                          ? t.feeOnly(kd(m.feeAmt))
                          : t.mNoInv
                        : t.feeOnly(kd(m.feeAmt))}
                    </span>
                    {m.use > 0 && m.fee > 0 && <small>{t.feeAdd(kd(m.feeAmt), m.share)}</small>}
                    {m.shared && m.bills && <small>{t.mShare(m.share)}</small>}
                  </div>
                </div>
              )}
              {f && (
                <div className="ec-file">
                  <span className="ec-fic ok" aria-hidden="true">
                    <Ico d={IC.image} size={18} />
                  </span>
                  <div className="ec-col">
                    <b>{t.photo}</b>
                    <span>
                      <bdi dir="ltr">{f.name}</bdi> · {sizeTxt(f.size)}
                    </span>
                  </div>
                  <button type="button" className="ec-del" aria-label={t.del} title={t.del} onClick={() => set({ ph: { ...s.ph, [m.id]: null } })}>
                    <Ico d={IC.trash} size={16} />
                  </button>
                </div>
              )}
            </div>
          );
        })}
        {shared.length > 0 && (
          <div className="ec-shared">
            <b>{t.sharedT}</b>
            <span>{t.sharedD}</span>
            <ul>
              {shared.flatMap((m) =>
                m.others.map((o) => <li key={`${m.id}-${o.contract_id}`}>{t.sharedRow(m.meter_number, o.unit, pick(o.tenant, o.tenant_ar), o.percentage)}</li>)
              )}
            </ul>
            <span>{t.sharedAfter}</span>
            <Check id="ec-shok" checked={s.shOk} onChange={() => set({ shOk: !s.shOk })} label={t.sharedOk} bad={s.tried && !s.shOk} />
            {s.tried && !s.shOk && (
              <span role="alert" className="ec-err">
                {t.sharedErr}
              </span>
            )}
          </div>
        )}
      </>
    );

    // 3. Invoices + decision
    const s3 = (
      <>
        {invs.rows.length > 0 ? (
          <>
            <span className="ec-hint">{t.invHint}</span>
            <div className="ec-od">
              <div className="ec-od-h ct-ov">{t.secInv}</div>
              {invs.rows.map((r) => (
                <div key={r.key} className="ec-od-r">
                  <span className={`ec-iic${r.isNew ? " new" : " bad"}`} aria-hidden="true">
                    <Ico d={IC.receipt} size={16} />
                  </span>
                  <div className="ec-od-b">
                    <b>
                      {r.isNew ? t.meterInv(meterShort(r.meter)) : pick(r.inv.title, r.inv.title_ar)}
                      {r.isNew && <span className="ec-new">{t.newTag}</span>}
                    </b>
                    <span className={`num${!r.isNew && r.inv.days_late > 0 ? " late" : ""}`}>
                      {r.isNew ? t.dueNow : `${t.dueOn(dmy(r.inv.due_date))}${r.inv.days_late > 0 ? " · " + t.late(r.inv.days_late) : ""}`}
                    </span>
                  </div>
                  {money(r.amount, "ec-amt")}
                </div>
              ))}
              <div className="ec-od-t">
                <span>{t.invTot}</span>
                {money(invs.total)}
              </div>
            </div>
          </>
        ) : (
          <span className="ec-hint">{t.invNone}</span>
        )}
        {upcoming.length > 0 && <Note>{t.upcoming(upcoming.length, kd(p.upcoming_total))}</Note>}
        {prepaid.length > 0 && <Note tone="warn">{t.prepaid(prepaid.length)}</Note>}
        {invs.needDecision && (
          <div className="ec-sec">
            <span className="ec-q">{t.decQ}</span>
            <div className="ec-g2" role="radiogroup" aria-label={t.decQ}>
              {radio("keep", s.dec === "keep", t.decKeep, t.decKeepD, () => set({ dec: "keep", cOk: false }))}
              {radio("cancel", s.dec === "cancel", t.decCancel, t.decCancelD, () => set({ dec: "cancel", cOk: false, dep: s.dep === "deduct" ? "refund_all" : s.dep }))}
            </div>
            {s.tried && !s.dec && (
              <span role="alert" className="ec-err">
                {t.decErr}
              </span>
            )}
            {s.dec === "cancel" && (
              <Check id="ec-cok" red checked={s.cOk} onChange={() => set({ cOk: !s.cOk })} label={t.cancelOk(t.inv(invs.rows.length), kd(invs.total))} bad={s.tried && !s.cOk} />
            )}
            {s.dec === "cancel" && s.tried && !s.cOk && (
              <span role="alert" className="ec-err">
                {t.cancelErr}
              </span>
            )}
          </div>
        )}
      </>
    );

    // 4. Deposit
    const depKeys = Object.keys(t.depOpts).filter((k) => k !== "deduct" || (owed > 0 && canDeduct(deposit)));
    const s4 = (
      <>
        {mode === "none" && <span className="ec-hint">{t.depNone}</span>}
        {mode === "unpaid" && <Note>{t.depUnpaid(kd(deposit.amount))}</Note>}
        {mode === "existing" && <Note>{t.depExisting}</Note>}
        {mode === "settle" && (
          <>
            <div className="ec-g2">
              <div className="ec-tile">
                <span>{t.sum.deposit}</span>
                {money(dm.amount)}
              </div>
              <div className={`ec-tile${owed ? " bad" : ""}`}>
                <span>{t.sum.owed}</span>
                {money(owed)}
              </div>
            </div>
            <div className="ec-sec">
              <span className="ec-q" id="ec-dep-l">
                {t.dep}
                <span className="ec-req" aria-hidden="true">
                  *
                </span>
              </span>
              <span className="ec-hint">{t.depHint}</span>
              <div className="ec-g2" role="radiogroup" aria-labelledby="ec-dep-l">
                {depKeys.map((k) => radio(k, s.dep === k, t.depOpts[k], t.depDesc[k], () => set({ dep: k })))}
              </div>
              {s.dep === "partial" && (
                <div className="ec-g2">
                  <AffixField
                    id="ec-part"
                    label={t.partAmt}
                    required
                    value={s.part}
                    placeholder="0.000"
                    inputMode="decimal"
                    suffix={t.kd}
                    onChange={(v) => set({ part: v.replace(/[^0-9.]/g, "") })}
                    error={dm.partialBad ? t.partErr : s.tried && s.part === "" ? t.partReq : ""}
                    hint={dm.partialBad ? undefined : t.partHint(kd(dm.amount))}
                  />
                </div>
              )}
              {owed > 0 && !canDeduct(deposit) && <Note>{t.depOwnerDeduct}</Note>}
            </div>
            <div className="ec-box">
              {dm.applied > 0 && kv(t.sum.applied, money(dm.applied))}
              {dm.kept > 0 && kv(t.sum.kept, money(dm.kept))}
              {kv(t.sum.refund, money(dm.refund), dm.refund ? "ok" : "mute")}
              {kv(t.sum.after, money(dm.after), dm.after ? "bad big" : "ok big")}
            </div>
            {s.dep === "deduct" && dm.applied > 0 && deposit.refund_route === "owner_wallet" && <Note>{t.walletFees}</Note>}
            {dm.refund > 0 && deposit.refund_route && (
              <Note>
                {deposit.refund_route === "card"
                  ? t.routeCard
                  : deposit.refund_route === "owner_wallet"
                  ? t.routeWallet
                  : `${pick(deposit.route_reason, deposit.route_reason_ar)} ${t.routeManual}`}
              </Note>
            )}
          </>
        )}
      </>
    );

    // 5. Summary: grouped rows with an Edit link back to each step (design sumRows).
    const grp = (lb, stepNo, rows) => (
      <React.Fragment key={lb}>
        <div className="ec-sh">
          <span className="ct-ov">{lb}</span>
          <button type="button" className="ct-lnk" onClick={() => set({ step: stepNo, tried: false, serverErr: null })}>
            {t.edit}
          </button>
        </div>
        {rows}
      </React.Fragment>
    );
    const depSummary =
      mode === "settle"
        ? [
            kv(t.sum.deposit, money(dm.amount)),
            kv(t.sum.depAct, t.depOpts[s.dep]),
            dm.applied > 0 && kv(t.sum.applied, money(dm.applied)),
            kv(t.sum.refund, money(dm.refund), dm.refund ? "ok" : null),
            kv(t.sum.after, money(dm.after), dm.after ? "bad" : "ok"),
          ]
        : [kv(t.sum.deposit, mode === "none" ? t.none : mode === "unpaid" ? t.depUnpaid(kd(deposit.amount)) : t.depExisting)];
    const s5 = (
      <>
        <div className="ec-sumt">
          {grp(t.secC, 0, [kv(t.sum.date, <bdi dir="ltr">{dmy(date)}</bdi>), kv(t.sum.upcoming, t.inv(upcoming.length))])}
          {views.length > 0 &&
            grp(t.secM, 1, [
              kv(
                t.sum.meters,
                <span className="ec-mv">
                  {views.map((m) => (
                    <span key={m.id}>
                      {meterName(m)}: <bdi dir="ltr">{intTxt(m.value)}</bdi> {unitOf(m)}
                      {m.total > 0 ? " · " : ""}
                      {m.total > 0 ? money(m.total) : null}
                    </span>
                  ))}
                </span>
              ),
              kv(
                t.sum.fee,
                feeViews.length ? (
                  <span className="ec-mv">
                    {feeViews.map((m) => (
                      <span key={m.id}>
                        {meterName(m)}: {money(m.fee)}
                      </span>
                    ))}
                  </span>
                ) : (
                  t.noFee
                )
              ),
              kv(t.sum.photos, t.files(photoCount)),
            ])}
          {grp(t.secI, 2, [
            kv(t.sum.inv, invs.rows.length ? <span>{t.inv(invs.rows.length)} · {money(invs.total)}</span> : t.inv(0)),
            invs.needDecision && kv(t.sum.dec, s.dec === "cancel" ? t.decCancel : t.decKeep, s.dec === "cancel" ? "bad" : null),
          ])}
          {grp(t.secD, 3, depSummary)}
        </div>
        {s.serverErr && <Note tone="error">{s.serverErr}</Note>}
        <Check id="ec-ok" checked={s.ok} onChange={() => set({ ok: !s.ok })} label={t.confirm(c.id)} />
      </>
    );

    content = (
      <>
        {s.serverErr && s.step < 4 && <Note tone="error">{s.serverErr}</Note>}
        {[s1, s2, s3, s4, s5][s.step]}
      </>
    );
  }

  const footer = (
    <div className="ec-foot">
      <Btn variant="ghost" onClick={close} disabled={end.isLoading}>
        {t.cancel}
      </Btn>
      <div className="ec-nav">
        {s.step > 0 && (
          <Btn variant="outline" onClick={back} disabled={end.isLoading}>
            <Ico d={chevBack(en)} size={18} />
            {t.back}
          </Btn>
        )}
        {s.step < 4 ? (
          <Btn onClick={next} disabled={!ready}>
            {t.next}
            <Ico d={chevFwd(en)} size={18} />
          </Btn>
        ) : (
          <Btn variant="danger" disabled={!s.ok || !ready} loading={end.isLoading} onClick={() => end.mutate()}>
            <Ico d={IC.ban} size={18} />
            {t.end}
          </Btn>
        )}
      </div>
    </div>
  );

  return (
    <CtModal
      title={t.title}
      width={820}
      onClose={close}
      dir={dir}
      closeLabel={t.close}
      bodyClass="ec"
      sub={
        <>
          {steps}
          {strip}
        </>
      }
      footer={footer}
    >
      <div className="ec-top" ref={topRef} aria-hidden="true" />
      {content}
    </CtModal>
  );
}
