// "End contract" modal in 5 steps (design: warba/end-contract.js): move-out date
// (and the waiver form), meter readings, unpaid invoices, deposit, summary.
// Everything comes from the backend preview and is sent in one request
// (rentals/ending.py): nothing is saved unless the whole ending succeeds.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import "../../../assets/warba/tokens.css";
import "../../../utils/form/wf.css";
import "./end-contract.css";
import { Modal, Button, Checkbox, Alert } from "../../auth/flow/ds";
import { DateField, SelectField, AffixField } from "../../../utils/form/wf";
import { getEndingPreview, endContractNow } from "../../../utils/api/contracts";
import icons from "./icons";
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

function Icon({ name, size = 16, style }) {
  const d = icons[name];
  if (!d) return null;
  return <svg width={size} height={size} viewBox={d.viewBox} fill="none" aria-hidden="true" style={{ display: "block", flexShrink: 0, ...style }} dangerouslySetInnerHTML={{ __html: d.body }} />;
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
    back: "السابق", next: "التالي", cancel: "إلغاء", end: "إنهاء العقد", close: "إغلاق",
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
    back: "Back", next: "Next", cancel: "Cancel", end: "End contract", close: "Close",
    loadErr: "Couldn’t load the contract’s ending details.", retry: "Try again", cantEnd: "This contract can’t be ended",
    done: "Contract ended", doneRefund: (a) => "A refund of " + a + " KD was sent to the tenant’s card.", doneWait: "The refund is waiting for MyFatoorah balance and will be sent again after the next payment.",
    doneRefErr: (e) => "The refund wasn’t sent: " + e, doneManual: (a) => "Record the " + a + " KD refund as paid once the tenant has the money.", doneOwnerWait: (a) => "The " + a + " KD refund is pending until the owner’s wallet holds enough, then it goes to the tenant’s card automatically.", failed: "Couldn’t end the contract",
    mon: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  },
};

const esc = (v) => String(v == null ? "" : v).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);

// The waiver form (design formHtml): a printable page with this contract's details.
function downloadWaiver({ en, c, date, owed, deposit }) {
  const L = en
    ? { h: "Waiver and Vacating of the Leased Unit", intro: "I, the undersigned tenant, confirm that I waive the lease of the unit below and have vacated it and handed it over to the landlord in its condition on the date shown.", k: [["Contract no.", "№" + c.id], ["Tenant", c.tenant], ["Unit", `${c.unit} · ${c.property}`], ["Contract end date", dmy(c.end_date)], ["Vacating date", dmy(date)], ["Outstanding balance", kd(owed) + " KD"], ["Security deposit", kd(deposit) + " KD"]], note: "The tenant remains responsible for any outstanding amounts and utility bills up to the vacating date.", sT: "Tenant", sL: "Landlord / management", n: "Name", sg: "Signature", d: "Date", co: "Warba United Co." }
    : { h: "تنازل وإخلاء الوحدة المؤجرة", intro: "أقر أنا المستأجر الموقّع أدناه بأنني تنازلت عن عقد إيجار الوحدة المبيّنة أدناه، وقمت بإخلائها وتسليمها للمؤجر بحالتها في التاريخ المذكور.", k: [["رقم العقد", "№" + c.id], ["المستأجر", c.tenant_ar || c.tenant], ["الوحدة", `${c.unit_ar || c.unit} · ${c.property_ar || c.property}`], ["تاريخ انتهاء العقد", dmy(c.end_date)], ["تاريخ الإخلاء", dmy(date)], ["الرصيد المستحق", kd(owed) + " د.ك"], ["مبلغ التأمين", kd(deposit) + " د.ك"]], note: "يبقى المستأجر مسؤولاً عن أي مبالغ مستحقة وفواتير خدمات حتى تاريخ الإخلاء.", sT: "المستأجر", sL: "المؤجر / الإدارة", n: "الاسم", sg: "التوقيع", d: "التاريخ", co: "وربة المتحدة العقارية" };
  const rows = L.k.map((r) => `<tr><th>${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join("");
  const sig = (who) => `<div class="sig"><b>${esc(who)}</b><p>${L.n}: ____________________</p><p>${L.sg}: ____________________</p><p>${L.d}: ____________________</p></div>`;
  const html = `<!DOCTYPE html><html lang="${en ? "en" : "ar"}" dir="${en ? "ltr" : "rtl"}"><head><meta charset="utf-8"><title>${esc(L.h)} №${esc(c.id)}</title><style>body{font-family:"IBM Plex Sans Arabic",Tahoma,Arial,sans-serif;color:#1c1f2a;max-width:720px;margin:40px auto;padding:0 24px;line-height:1.7}h1{font-size:24px;margin:0 0 4px}.co{color:#8a7a5c;font-weight:700;margin-bottom:24px}table{width:100%;border-collapse:collapse;margin:20px 0}th,td{border:1px solid #d9d4ca;padding:10px 12px;text-align:start}th{background:#f4f1eb;width:38%}.note{font-size:14px;color:#555}.sigs{display:flex;gap:32px;margin-top:40px}.sig{flex:1}.sig p{margin:14px 0}@media print{body{margin:0}}</style></head><body><div class="co">${L.co}</div><h1>${esc(L.h)}</h1><p>${L.intro}</p><table>${rows}</table><p class="note">${L.note}</p><div class="sigs">${sig(L.sT)}${sig(L.sL)}</div></body></html>`;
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

  const money = (n, style) => (
    <span style={{ whiteSpace: "nowrap", ...style }}>
      <bdi dir="ltr">{kd(n)}</bdi> {t.kd}
    </span>
  );
  const kv = (k, v, style) => (
    <div className="ec-kv" key={k}>
      <span>{k}</span>
      <b style={style}>{v}</b>
    </div>
  );
  const meterName = (m) => (m.meter_type === "water" ? t.water : t.elec);
  const meterShort = (m) => (m.meter_type === "water" ? (en ? "Water" : "الماء") : en ? "Electricity" : "الكهرباء");
  const unitOf = (m) => (en ? m.unit : m.unit_ar || m.unit);
  const pick = (a, b) => (en ? a || b : b || a);

  // ── Steps header ─────────────────────────────────────────────────────────
  const steps = (
    <ol className="ec-steps" ref={topRef}>
      {t.steps.map((lb, i) => (
        <React.Fragment key={lb}>
          {i > 0 && <div className="ec-bar" data-on={String(s.step >= i)} aria-hidden="true" />}
          <li className="ec-step" aria-current={s.step === i ? "step" : undefined} data-s={s.step === i ? "cur" : s.step > i ? "done" : "todo"}>
            <span className="ec-dot">{s.step > i ? <Icon name="Checkmark" size={16} /> : String(i + 1)}</span>
            <span className="ec-lbl">{lb}</span>
          </li>
        </React.Fragment>
      ))}
    </ol>
  );

  let content;
  if (previewQ.isLoading || (!p && previewQ.isFetching)) {
    content = <div className="ec-skel" aria-busy="true" />;
  } else if (previewQ.isError || !p) {
    content = (
      <Alert tone="error" title={t.loadErr}>
        <button type="button" className="np-btn np-outline" style={{ marginTop: 8 }} onClick={() => previewQ.refetch()}>
          {t.retry}
        </button>
      </Alert>
    );
  } else if (!p.can_end) {
    content = (
      <Alert tone="error" title={t.cantEnd}>
        {(p.problems || []).map((x) => (
          <div key={x.code}>{en ? x.error : x.error_ar || x.error}</div>
        ))}
      </Alert>
    );
  } else {
    const strip = (
      <div className="ec-strip">
        <span className="ec-iic">
          <Icon name="DocumentText" />
        </span>
        <div className="ec-col">
          <b>
            <bdi dir="ltr">№{c.id}</bdi> · {pick(c.tenant, c.tenant_ar)}
          </b>
          <span>
            {pick(c.unit, c.unit_ar)} · {pick(c.property, c.property_ar)}
          </span>
        </div>
      </div>
    );

    // 1. Date + waiver form
    const s1 = (
      <div className="ec-body">
        {strip}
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
        <div className="ec-form">
          <span className="ec-iic">
            <Icon name="DocumentText" />
          </span>
          <div className="ec-col">
            <b>{t.formT}</b>
            <span>{t.formD}</span>
          </div>
          <Button variant="outline" onClick={() => downloadWaiver({ en, c, date, owed: num(p.owed), deposit: num(deposit?.amount) })}>
            <Icon name="CloudDownload" size={18} />
            {t.formBtn}
          </Button>
        </div>
      </div>
    );

    // 2. Meters
    const s2 = (
      <div className="ec-body">
        {views.length === 0 ? (
          <span className="ec-hint">{t.noMeters}</span>
        ) : (
          <span className="ec-hint">{t.mHint}</span>
        )}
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
          return (
            <div key={m.id} className="ec-meter" data-err={String(!!(err || m.dateClash || m.sharesBad))}>
              <div className="ec-meter-h">
                <span className="ec-iic">
                  <Icon name={m.meter_type === "water" ? "Water" : "Flash"} />
                </span>
                <b>{meterName(m)}</b>
                <bdi dir="ltr" className="ec-mno">
                  {m.meter_number}
                </bdi>
                <button type="button" className="ec-phb" onClick={() => photoRefs.current[m.id]?.click()}>
                  <Icon name={f ? "CheckmarkCircle" : "CloudUpload"} />
                  <span>{t.photo}</span>
                </button>
                <input
                  ref={(el) => {
                    photoRefs.current[m.id] = el;
                  }}
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  style={{ display: "none" }}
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
                  <b>
                    <bdi dir="ltr">{intTxt(m.last_reading)}</bdi> {un}
                  </b>
                  <small>{m.last_reading_date ? `${t.mOn} ${dmy(m.last_reading_date)}` : t.mNever}</small>
                </div>
                <div className="ec-c">
                  <span className="ec-cl">{t.mAvg}</span>
                  {m.average_per_day != null ? (
                    <>
                      <b>
                        <bdi dir="ltr">{fmtN(m.average_per_day)}</bdi> {un} / {t.perDay}
                      </b>
                      <small>
                        ≈ <bdi dir="ltr">{fmtN(Math.round(m.average_per_day * 30))}</bdi> {un} {t.per30}
                      </small>
                    </>
                  ) : (
                    <b style={{ color: "var(--text-muted)", fontWeight: 500 }}>{t.mAvgNone}</b>
                  )}
                </div>
                <AffixField
                  id={`ec-rd-${m.id}`}
                  label={t.mNew}
                  required
                  value={m.raw}
                  placeholder="0"
                  inputMode="numeric"
                  suffix={un}
                  error={err}
                  // Units like "ك.و.س" or "غالون" are wider than the field's default badge room.
                  style={{ paddingLeft: 76, ...(err ? { borderColor: "var(--error)" } : null) }}
                  onChange={(v) => set({ rd: { ...s.rd, [m.id]: { ...s.rd[m.id], reading: v.replace(/\D/g, "") } } })}
                />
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
                <div className="ec-mw bad" role="alert">
                  <Icon name="Flag" size={14} />
                  <span>{t.mDate(dmy(m.last_reading_date))}</span>
                </div>
              )}
              {m.sharesBad && (
                <div className="ec-mw bad" role="alert">
                  <Icon name="Flag" size={14} />
                  <span>{t.mShares(m.sharesTotal)}</span>
                </div>
              )}
              {warn && (
                <div className="ec-mw" role="status">
                  <Icon name="Flag" size={14} />
                  <span>{warn}</span>
                </div>
              )}
              {show && (
                <div className="ec-minv" data-on={String(m.total > 0)}>
                  <Icon name={m.total > 0 ? "Receipt" : "CheckmarkCircle"} />
                  <span>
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
              )}
              {f && (
                <div className="ec-file">
                  <span className="ec-iic ok">
                    <Icon name="Image" />
                  </span>
                  <div className="ec-col">
                    <b style={{ fontSize: 14 }}>{t.photo}</b>
                    <span>
                      <bdi dir="ltr">{f.name}</bdi> · {sizeTxt(f.size)}
                    </span>
                  </div>
                  <button type="button" className="ec-del" aria-label={t.del} title={t.del} onClick={() => set({ ph: { ...s.ph, [m.id]: null } })}>
                    <Icon name="Trash" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
        {shared.length > 0 && (
          <div className="ec-shared">
            <b style={{ fontSize: 14, color: "var(--text-strong)" }}>{t.sharedT}</b>
            <span className="ec-hint" style={{ fontSize: 13 }}>
              {t.sharedD}
            </span>
            <ul>
              {shared.flatMap((m) =>
                m.others.map((o) => <li key={`${m.id}-${o.contract_id}`}>{t.sharedRow(m.meter_number, o.unit, pick(o.tenant, o.tenant_ar), o.percentage)}</li>)
              )}
            </ul>
            <div className="ec-note">
              <Icon name="InformationCircle" />
              <span>{t.sharedAfter}</span>
            </div>
            <div className="ec-confirm warn">
              <Checkbox id="ec-shok" checked={s.shOk} onChange={() => set({ shOk: !s.shOk })} label={t.sharedOk} />
            </div>
            {s.tried && !s.shOk && (
              <span role="alert" className="ec-err">
                {t.sharedErr}
              </span>
            )}
          </div>
        )}
      </div>
    );

    // 3. Invoices + decision
    const decOpt = (k, lb, d, onPick) => (
      <label className="ec-dec" data-on={String(s.dec === k)} data-k={k}>
        <input type="radio" name="ec-dec" checked={s.dec === k} onChange={onPick} />
        <span className="ec-dec-r" />
        <span className="ec-dec-b">
          <b>{lb}</b>
          <span>{d}</span>
        </span>
      </label>
    );
    const s3 = (
      <div className="ec-body">
        <div className="ec-sec">
          <span className="ec-ov">{t.secInv}</span>
          {invs.rows.length > 0 && <span className="ec-hint" style={{ fontSize: 13 }}>{t.invHint}</span>}
          {invs.rows.length > 0 ? (
            <div className="ec-od">
              {invs.rows.map((r) => (
                <div key={r.key} className="ec-od-r">
                  <span className={`ec-iic${r.isNew ? "" : " bad"}`}>
                    <Icon name="Receipt" />
                  </span>
                  <div className="ec-od-b">
                    <b>
                      {r.isNew ? t.meterInv(meterShort(r.meter)) : pick(r.inv.title, r.inv.title_ar)}
                      {r.isNew && <span className="ec-new">{t.newTag}</span>}
                    </b>
                    <span>
                      {r.isNew ? t.dueNow : `${t.dueOn(dmy(r.inv.due_date))}${r.inv.days_late > 0 ? " · " + t.late(r.inv.days_late) : ""}`}
                    </span>
                  </div>
                  {money(r.amount, { fontWeight: 700, color: r.isNew ? "var(--text-strong)" : "var(--error)" })}
                </div>
              ))}
              <div className="ec-od-r ec-od-t">
                <b>{t.invTot}</b>
                {money(invs.total, { fontWeight: 800, color: "var(--error)" })}
              </div>
            </div>
          ) : (
            <span className="ec-hint">{t.invNone}</span>
          )}
          {upcoming.length > 0 && (
            <div className="ec-note">
              <Icon name="InformationCircle" />
              <span>{t.upcoming(upcoming.length, kd(p.upcoming_total))}</span>
            </div>
          )}
          {prepaid.length > 0 && (
            <div className="ec-mw">
              <Icon name="Flag" size={14} />
              <span>{t.prepaid(prepaid.length)}</span>
            </div>
          )}
        </div>
        {invs.needDecision && (
          <div className="ec-sec">
            <b style={{ fontSize: 14, color: "var(--text-strong)" }}>{t.decQ}</b>
            <div className="ec-decs" role="radiogroup">
              {decOpt("keep", t.decKeep, t.decKeepD, () => set({ dec: "keep", cOk: false }))}
              {decOpt("cancel", t.decCancel, t.decCancelD, () => set({ dec: "cancel", cOk: false, dep: s.dep === "deduct" ? "refund_all" : s.dep }))}
            </div>
            {s.tried && !s.dec && (
              <span role="alert" className="ec-err">
                {t.decErr}
              </span>
            )}
            {s.dec === "cancel" && (
              <div className="ec-confirm">
                <Checkbox id="ec-cok" checked={s.cOk} onChange={() => set({ cOk: !s.cOk })} label={t.cancelOk(t.inv(invs.rows.length), kd(invs.total))} />
              </div>
            )}
            {s.dec === "cancel" && s.tried && !s.cOk && (
              <span role="alert" className="ec-err">
                {t.cancelErr}
              </span>
            )}
          </div>
        )}
      </div>
    );

    // 4. Deposit
    const depOptions = Object.keys(t.depOpts)
      .filter((k) => k !== "deduct" || (owed > 0 && canDeduct(deposit)))
      .map((k) => ({ value: k, label: t.depOpts[k] }));
    const s4 = (
      <div className="ec-body">
        {mode === "none" && <span className="ec-hint">{t.depNone}</span>}
        {mode === "unpaid" && (
          <Alert tone="info">{t.depUnpaid(kd(deposit.amount))}</Alert>
        )}
        {mode === "existing" && <Alert tone="info">{t.depExisting}</Alert>}
        {mode === "settle" && (
          <>
            <div className="ec-sum">
              {kv(t.sum.deposit, money(dm.amount))}
              {kv(t.sum.owed, money(owed), owed ? { color: "var(--error)" } : null)}
            </div>
            <div className="ec-sec">
              <span className="ec-hint" style={{ fontSize: 13 }}>
                {t.depHint}
              </span>
              <div className="ec-g2">
                <SelectField id="ec-dep" label={t.dep} value={s.dep} onChange={(v) => set({ dep: v })} options={depOptions} />
                {s.dep === "partial" ? (
                  <AffixField
                    id="ec-part"
                    label={t.partAmt}
                    value={s.part}
                    placeholder="0.000"
                    inputMode="decimal"
                    suffix={t.kd}
                    onChange={(v) => set({ part: v.replace(/[^0-9.]/g, "") })}
                    error={dm.partialBad ? t.partErr : s.tried && s.part === "" ? t.partReq : ""}
                    hint={dm.partialBad ? undefined : t.partHint(kd(dm.amount))}
                  />
                ) : (
                  <div />
                )}
              </div>
              {owed > 0 && !canDeduct(deposit) && (
                <div className="ec-note">
                  <Icon name="InformationCircle" />
                  <span>{t.depOwnerDeduct}</span>
                </div>
              )}
              <div className="ec-sum">
                {dm.applied > 0 && kv(t.sum.applied, money(dm.applied))}
                {dm.kept > 0 && kv(t.sum.kept, money(dm.kept))}
                {kv(t.sum.refund, money(dm.refund), { color: dm.refund ? "var(--success)" : "var(--text-muted)" })}
                {kv(t.sum.after, money(dm.after), { fontSize: 16, color: dm.after ? "var(--error)" : "var(--success)" })}
              </div>
              {s.dep === "deduct" && dm.applied > 0 && deposit.refund_route === "owner_wallet" && (
                <div className="ec-note">
                  <Icon name="InformationCircle" />
                  <span>{t.walletFees}</span>
                </div>
              )}
              {dm.refund > 0 && deposit.refund_route && (
                <div className="ec-note">
                  <Icon name="InformationCircle" />
                  <span>
                    {deposit.refund_route === "card"
                      ? t.routeCard
                      : deposit.refund_route === "owner_wallet"
                      ? t.routeWallet
                      : `${pick(deposit.route_reason, deposit.route_reason_ar)} ${t.routeManual}`}
                  </span>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    );

    // 5. Summary
    const grp = (lb, rows) => (
      <div className="ec-sec">
        <span className="ec-ov">{lb}</span>
        <div className="ec-sum">{rows}</div>
      </div>
    );
    const depSummary =
      mode === "settle"
        ? [
            kv(t.sum.deposit, money(dm.amount)),
            kv(t.sum.depAct, t.depOpts[s.dep]),
            dm.applied > 0 && kv(t.sum.applied, money(dm.applied)),
            kv(t.sum.refund, money(dm.refund), dm.refund ? { color: "var(--success)" } : null),
            kv(t.sum.after, money(dm.after), { fontSize: 16, color: dm.after ? "var(--error)" : "var(--success)" }),
          ]
        : [kv(t.sum.deposit, mode === "none" ? t.none : mode === "unpaid" ? t.depUnpaid(kd(deposit.amount)) : t.depExisting)];
    const s5 = (
      <div className="ec-body">
        {grp(t.secC, [kv(t.sum.date, <bdi dir="ltr">{dmy(date)}</bdi>), kv(t.sum.upcoming, t.inv(upcoming.length))])}
        {views.length > 0 &&
          grp(t.secM, [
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
        {grp(t.secI, [
          kv(t.sum.inv, invs.rows.length ? <span>{t.inv(invs.rows.length)} · {money(invs.total)}</span> : t.inv(0)),
          invs.needDecision && kv(t.sum.dec, s.dec === "cancel" ? t.decCancel : t.decKeep, { color: s.dec === "cancel" ? "var(--error)" : "var(--text-strong)" }),
        ])}
        {grp(t.secD, depSummary)}
        {s.serverErr && <Alert tone="error">{s.serverErr}</Alert>}
        <div className="ec-confirm">
          <Checkbox id="ec-ok" checked={s.ok} onChange={() => set({ ok: !s.ok })} label={t.confirm(c.id)} />
        </div>
      </div>
    );

    content = (
      <>
        {s.serverErr && s.step < 4 && <Alert tone="error">{s.serverErr}</Alert>}
        {[s1, s2, s3, s4, s5][s.step]}
      </>
    );
  }

  const ready = !!p && p.can_end;
  const footer = (
    <div className="ec-foot">
      {s.step > 0 ? (
        <Button variant="ghost" onClick={back} disabled={end.isLoading}>
          <Icon name={en ? "ArrowBack" : "ArrowForward"} size={18} />
          {t.back}
        </Button>
      ) : (
        <Button variant="ghost" onClick={close}>
          {t.cancel}
        </Button>
      )}
      {s.step < 4 ? (
        <Button onClick={next} disabled={!ready}>
          {t.next}
        </Button>
      ) : (
        <Button className="ec-danger" disabled={!s.ok || !ready} loading={end.isLoading} onClick={() => end.mutate()}>
          <Icon name="Ban" size={18} />
          {t.end}
        </Button>
      )}
    </div>
  );

  return (
    <Modal open title={t.title} width={680} onClose={close} dir={dir} closeLabel={t.close} footer={footer}>
      <div className="ec" dir={dir}>
        {steps}
        {content}
      </div>
    </Modal>
  );
}

