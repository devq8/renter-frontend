// "New contract" modal on the property details page (design: PropertyDetailsAR.dc.html,
// cOpen / ccOpen; also the Contracts page, ContractsAR.dc.html). Steps: pick a unit, find the tenant by civil ID (or send the
// company registration link), set the terms, attach documents, review, create.
// Contracts are created Active; documents upload right after the contract exists.
import React, { useEffect, useMemo, useState } from "react";
import "../../../assets/warba/tokens.css";
import "../../dashboard/home/home.css";
import "./property-details.css";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { Modal, Button } from "../../auth/flow/ds";
import { addContract, uploadContractDocument } from "../../../utils/api/contracts";
import { listUnit } from "../../../utils/api/units";
import { lookupTenantByCid, getTenantInviteUid, sendTenantInvite, updateTenant } from "../../../utils/api/tenants";
import { Field, TextField, SelectField, DateField, UploadButton, FormGrid2, AffixField, ToggleRow } from "../../../utils/form/wf";
import { Icon, Avatar, Badge } from "./parts";
import { findCc, ccFlag, ccLength, fmtPhone, phoneError } from "../../auth/flow/parts";
import NationalityDropdown from "../../../utils/form/NationalityDropdown";
import { NATIONALITIES } from "../../../utils/nationalities";

// ContractDocument.DOCUMENT_TYPE_CHOICES (backend rentals/models.py).
const DOC_TYPES = [
  ["CONTRACT_SIGNED", "العقد (موقّع)", "Contract (signed)"],
  ["CONTRACT_DRAFT", "العقد (مسودة)", "Contract (draft)"],
  ["CID", "البطاقة المدنية", "Civil ID"],
  ["COMMERCIAL_LICENSE", "الرخصة التجارية", "Commercial license"],
  ["POA", "وكالة", "Power of attorney"],
  ["SIGNATURE_AUTHORIZATION", "اعتماد التوقيع", "Authorization for signature"],
  ["MARRIAGE_CERTIFICATE", "عقد الزواج", "Marriage certificate"],
  ["FAMILY_CID", "البطاقات المدنية لأفراد العائلة", "Family members' civil IDs"],
  ["CLEARANCE_CERTIFICATE", "شهادة براءة ذمة", "Clearance certificate"],
  ["COMMITMENT_LETTER", "كتاب تعهد", "Commitment letter"],
  ["OTHER", "أخرى", "Other"],
];

const T = {
  en: {
    title: "New contract", secUnit: "UNIT AND TENANT", unit: "Unit no.", unitPh: "Select a unit", noUnits: "No units in this property.", noUnitsAll: "You have no units yet.", vacTag: "vacant", letTag: "let",
    civil: "Tenant civil ID", civilPh: "12-digit civil ID", find: "Find tenant", idErr: "Civil ID must be 12 digits",
    civilHint: "Tenants register through a link, so their details come from their profile.",
    reg: "Registered", since: (d) => `Registered since ${d}`, change: "Change", edit: "Edit details", saveInfo: "Save details", cancel: "Cancel",
    verified: "Verified", phoneLock: "Verified by the tenant. Only the tenant can change it.",
    nameAr: "Name (Arabic)", nameEn: "Name (English)", nat: "Nationality", phone: "Mobile", email: "Email",
    sponAr: "Sponsor (Arabic)", sponEn: "Sponsor (English)", addrAr: "Address (Arabic)", addrEn: "Address (English)", paci: "PACI No.",
    noneT: "No registered tenant with this civil ID",
    noneB: "Send the tenant the registration link. Once they finish registering, search their civil ID again to create the contract.",
    tPhone: "Tenant mobile number", send: "Send via WhatsApp", tryOther: "Search another civil ID",
    sentT: (p) => <>Registration link sent on WhatsApp to {p}</>, sendFailed: "Couldn't send the WhatsApp message", alreadyOurs: "This number belongs to one of your registered tenants, so they've been selected.", registeredQ: "This number is already registered on Warba. They can't sign up again with it, but they can forward the invitation to the person who needs it. Send anyway?", sendAnyway: "Send anyway", recentlySent: "An invitation was already sent to this number in the last 24 hours.", numberLimit: "This number has received too many invitations today. Try again tomorrow.", otherNew: "Registered with another company. Creating this contract adds them to your tenants.", tooMany: "Too many invitations sent. Try again later.", sendOff: "WhatsApp invitations aren't set up yet. Copy the link and send it to the tenant.", code: "Country code",
    sentB: "After the tenant registers, search their civil ID again to continue.",
    copy: "Copy link", copied: "Link copied",
    secTerms: "CONTRACT TERMS", date: "Contract date", start: "Start date", end: "End date", first: "First payment date",
    rent: "Monthly rent", kd: "KD", flex: "Flexible payment",
    flexD: "The tenant can choose which invoices to pay. When off, the tenant must pay all outstanding invoices together.",
    block: "Auto-block after 2 months of unpaid rent", blockD: "The tenant's access is blocked automatically when 2 monthly payments are missed.",
    secDocs: "CONTRACT DOCUMENTS", docType: "Document type", upload: "Upload", docsNone: "No documents uploaded yet.", del: "Delete",
    create: "Create contract",
    errEnd: "End date must be after the start date", errFirst: "First payment can't be before the start date", errRent: "Enter the monthly rent",
    ccTitle: "Confirm new contract", ccSub: "Review the contract details before creating it.", ccYes: "Confirm and create", back: "Back",
    tenant: "Tenant", yes: "Yes", no: "No", docsN: (n) => (n ? `${n} ${n === 1 ? "document" : "documents"}` : "None"),
    ccMsg: (n) => `A message will be sent to ${n} confirming the contract has been created.`,
    ccInv: (a, d) => `The first rent invoice of ${a} KD will be due on ${d}.`,
    done: "Contract created", failed: "Couldn't create the contract", docFailed: (n) => `Contract created, but ${n} document(s) failed to upload`,
    saved: "Tenant details saved", saveFailed: "Couldn't save the tenant details", lookupFailed: "Couldn't search for the tenant",
  },
  ar: {
    title: "عقد جديد", secUnit: "الوحدة والمستأجر", unit: "رقم الوحدة", unitPh: "اختر الوحدة", noUnits: "لا توجد وحدات في هذا العقار.", noUnitsAll: "لا توجد لديك وحدات بعد.", vacTag: "شاغرة", letTag: "مؤجّرة",
    civil: "الرقم المدني للمستأجر", civilPh: "الرقم المدني من 12 رقماً", find: "بحث", idErr: "الرقم المدني يتكون من 12 رقماً",
    civilHint: "يسجّل المستأجر عبر رابط، لذلك تُجلب بياناته من ملفه في النظام.",
    reg: "مسجّل", since: (d) => `مسجّل منذ ${d}`, change: "تغيير", edit: "تعديل البيانات", saveInfo: "حفظ البيانات", cancel: "إلغاء",
    verified: "موثّق", phoneLock: "موثّق من المستأجر، ولا يمكن تعديله إلا من قِبله.",
    nameAr: "الاسم (عربي)", nameEn: "الاسم (إنجليزي)", nat: "الجنسية", phone: "الهاتف", email: "البريد الإلكتروني",
    sponAr: "الكفيل (عربي)", sponEn: "الكفيل (إنجليزي)", addrAr: "العنوان (عربي)", addrEn: "العنوان (إنجليزي)", paci: "الرقم الآلي للعنوان",
    noneT: "لا يوجد مستأجر مسجّل بهذا الرقم المدني",
    noneB: "أرسل للمستأجر رابط التسجيل، وبعد إكمال تسجيله ابحث برقمه المدني مرة أخرى لإنشاء العقد.",
    tPhone: "رقم هاتف المستأجر", send: "إرسال عبر واتساب", tryOther: "البحث برقم مدني آخر",
    sentT: (p) => <>تم إرسال رابط التسجيل عبر واتساب إلى {p}</>, sendFailed: "تعذّر إرسال رسالة واتساب", alreadyOurs: "هذا الرقم يخص أحد مستأجريك المسجّلين، وتم اختياره.", registeredQ: "هذا الرقم مسجّل في وربة. لا يمكنه التسجيل به مرة أخرى، لكن يمكنه تحويل الدعوة لمن يحتاجها. هل تريد الإرسال؟", sendAnyway: "إرسال على أي حال", recentlySent: "تم إرسال دعوة لهذا الرقم خلال آخر 24 ساعة.", numberLimit: "وصل هذا الرقم للحد الأقصى من الدعوات اليوم. حاول غداً.", otherNew: "مسجّل لدى شركة أخرى. بإنشاء هذا العقد يُضاف إلى مستأجريك.", tooMany: "تم إرسال دعوات كثيرة. حاول لاحقاً.", sendOff: "إرسال الدعوات عبر واتساب غير مفعّل بعد. انسخ الرابط وأرسله للمستأجر.", code: "رمز الدولة",
    sentB: "بعد تسجيل المستأجر، ابحث برقمه المدني مرة أخرى للمتابعة.",
    copy: "نسخ الرابط", copied: "تم نسخ الرابط",
    secTerms: "شروط العقد", date: "تاريخ العقد", start: "تاريخ البداية", end: "تاريخ النهاية", first: "تاريخ أول دفعة",
    rent: "الإيجار الشهري", kd: "د.ك", flex: "دفع مرن",
    flexD: "يمكن للمستأجر اختيار الفواتير التي يريد دفعها. عند الإيقاف، يجب على المستأجر دفع جميع الفواتير المستحقة معاً.",
    block: "الحظر التلقائي بعد شهرين دون دفع", blockD: "يتم حظر حساب المستأجر تلقائياً عند تأخر دفعتين شهريتين.",
    secDocs: "مستندات العقد", docType: "نوع المستند", upload: "رفع", docsNone: "لم يتم رفع أي مستندات بعد.", del: "حذف",
    create: "إنشاء العقد",
    errEnd: "تاريخ النهاية يجب أن يكون بعد تاريخ البداية", errFirst: "لا يمكن أن تسبق أول دفعة تاريخ البداية", errRent: "أدخل الإيجار الشهري",
    ccTitle: "تأكيد إنشاء العقد", ccSub: "راجع بيانات العقد قبل إنشائه.", ccYes: "تأكيد وإنشاء العقد", back: "رجوع",
    tenant: "المستأجر", yes: "نعم", no: "لا", docsN: (n) => (n === 0 ? "لا يوجد" : n === 1 ? "مستند واحد" : n === 2 ? "مستندان" : `${n} مستندات`),
    ccMsg: (n) => `سيتم إرسال رسالة إلى ${n} تفيد بإنشاء العقد.`,
    ccInv: (a, d) => `أول فاتورة إيجار بقيمة ${a} د.ك تستحق بتاريخ ${d}.`,
    done: "تم إنشاء العقد", failed: "تعذّر إنشاء العقد", docFailed: (n) => `تم إنشاء العقد، لكن تعذّر رفع ${n} من المستندات`,
    saved: "تم حفظ بيانات المستأجر", saveFailed: "تعذّر حفظ بيانات المستأجر", lookupFailed: "تعذّر البحث عن المستأجر",
  },
};

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const yearLater = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y + 1, m - 1, d - 1);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
};
const fmtDate = (iso) => (iso ? iso.split("-").reverse().join("/") : "—");
const fmtKD = (v) => (Number(v) || 0).toLocaleString("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const firstDue = (iso) => (iso ? `05/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : "—");
const firstError = (err) => {
  const data = err?.response?.data;
  if (!data || typeof data !== "object") return null;
  const v = data.detail || data.error || Object.values(data)[0];
  return Array.isArray(v) ? v[0] : typeof v === "string" ? v : null;
};

// Mobile number with a typed country code, as on the sign-in screen: flag +
// editable "+965" then the number. Always left to right, whatever the page direction.
function PhoneField({ id, label, error, cc, onCc, value, onChange, codeLabel }) {
  const hit = findCc(cc);
  const flag = ccFlag(hit);
  const max = ccLength(cc);
  const setCode = (raw) => {
    const v = "+" + raw.replace(/\D/g, "").slice(0, 4);
    onCc(v);
    if (value.length > ccLength(v)) onChange(value.slice(0, ccLength(v)));
  };
  return (
    <Field id={id} label={label} error={error}>
      <div className={`pd-phone${error ? " err" : ""}`} dir="ltr">
        <span className="pd-phone-cc">
          <span className="pd-phone-flag">{flag ? <img src={flag} alt={hit.iso} width="20" height="15" /> : <i aria-hidden="true" />}</span>
          <input className="pd-phone-ccin" type="text" inputMode="tel" autoComplete="tel-country-code" aria-label={codeLabel}
            value={cc} onChange={(e) => setCode(e.target.value)} style={{ width: Math.max(3, cc.length) + "ch" }} />
        </span>
        <input id={id} inputMode="numeric" autoComplete="tel-national" placeholder={hit ? hit.ex : ""} value={fmtPhone(value)}
          onChange={(e) => {
            // A pasted number may include the country code: drop it.
            let digits = e.target.value.replace(/\D/g, "");
            const ccDigits = cc.replace(/\D/g, "");
            if (digits.length > max && digits.startsWith(ccDigits)) digits = digits.slice(ccDigits.length);
            onChange(digits.slice(0, max));
          }} />
      </div>
    </Field>
  );
}

const blankTerms = () => {
  const today = todayISO();
  return { contract_date: today, start: "", end: "", first: "", rent: "", flexible: false, block: true };
};

// The units the picker offers, vacant first, then let ones (a renewal or the next
// tenant can be set up before the current contract ends). `rows` are the Property
// page's unit rows; without them (Contracts page) every unit from /api/units/.
export function unitChoices(rows, apiUnits, propertyId, en) {
  const pick = (a, b) => (en ? a || b : b || a) || "";
  const list = rows
    ? rows.map((u) => ({ id: u.id, unit: u.unit, where: u.where, vacant: u.k === "vacant", property: propertyId }))
    : (apiUnits || []).map((u) => ({
        id: u.id,
        unit: `${en ? "Unit" : "وحدة"} ${pick(u.number, u.number_ar)}`,
        where: pick(u.property_fk?.name, u.property_fk?.name_ar),
        vacant: !!u.vacant,
        property: u.property_fk?.id,
      }));
  return list.filter((u) => u.id != null).sort((a, b) => b.vacant - a.vacant);
}

export function ContractModal({ open, onClose, propertyId, units, en, dir }) {
  const t = en ? T.en : T.ar;
  const qc = useQueryClient();
  const allQ = useQuery(["units", "all"], () => listUnit(), { enabled: open && !units });
  const choices = useMemo(() => unitChoices(units, allQ.data, propertyId, en), [units, allQ.data, propertyId, en]);
  const vacant = useMemo(() => choices.filter((u) => u.vacant), [choices]);
  const unitOpts = choices.map((u) => ({
    value: String(u.id),
    label: [u.unit, u.where, u.vacant ? t.vacTag : t.letTag].filter(Boolean).join(" · "),
  }));

  const [unit, setUnit] = useState("");
  // The property of the chosen unit (the Contracts page has no property of its own).
  const unitRow = choices.find((u) => String(u.id) === unit);
  const pid = propertyId ?? unitRow?.property;
  const [cid, setCid] = useState("");
  const [cidErr, setCidErr] = useState("");
  const [look, setLook] = useState("idle"); // idle | found | none
  const [tenant, setTenant] = useState(null);
  const [editing, setEditing] = useState(null);
  const [phone, setPhone] = useState("");
  const [phoneCc, setPhoneCc] = useState("+965");
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [confirmSend, setConfirmSend] = useState(false);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [terms, setTerms] = useState(blankTerms);
  const [docs, setDocs] = useState([]);
  const [docType, setDocType] = useState("CONTRACT_SIGNED");
  const [errs, setErrs] = useState({});
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!open) return;
    setUnit(units && vacant.length === 1 ? String(vacant[0].id) : "");
    setCid(""); setCidErr(""); setLook("idle"); setTenant(null); setEditing(null);
    setPhone(""); setPhoneCc("+965"); setPhoneTouched(false); setConfirmSend(false); setSent(false); setCopied(false);
    setTerms(blankTerms()); setDocs([]); setDocType("CONTRACT_SIGNED"); setErrs({}); setConfirming(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const uidQ = useQuery(["tenantInviteUid", pid], () => getTenantInviteUid(pid), { enabled: open && look === "none", staleTime: Infinity });
  const link = uidQ.data ? `${window.location.origin}/signup/tenant/${uidQ.data}` : "";

  const lookup = useMutation((id) => lookupTenantByCid(id, pid), {
    onSuccess: (data) => { setTenant(data); setLook("found"); },
    onError: (e) => {
      if (e?.response?.status === 404) { setLook("none"); setTenant(null); }
      else toast.error(firstError(e) || t.lookupFailed);
    },
  });
  const find = () => {
    if (!/^\d{12}$/.test(cid)) { setCidErr(t.idErr); return; }
    setCidErr(""); setSent(false); lookup.mutate(cid);
  };
  const phoneErr = phoneError(phone, phoneCc, (ar, e) => (en ? e : ar));
  // force: send to a number that already has a Warba account (they may forward it).
  const invite = useMutation((force) => sendTenantInvite(phoneCc + phone, en ? "en" : "ar", pid, force), {
    onSuccess: () => { setConfirmSend(false); setSent(true); },
    onError: (e) => {
      const res = e?.response;
      const code = res?.data?.code;
      setConfirmSend(false);
      if (res?.status === 409 && code === "tenant_exists") {
        // Already our tenant (their civil ID search missed): pick them straight away.
        setTenant(res.data.tenant); setLook("found"); setCid(res.data.tenant.cid || cid);
        toast.info(t.alreadyOurs);
      } else if (res?.status === 409 && code === "registered") setConfirmSend(true);
      else if (res?.status === 429 && code === "recently_sent") toast.info(t.recentlySent);
      else if (res?.status === 429 && code === "number_limit") toast.error(t.numberLimit);
      else toast.error(res?.status === 503 ? t.sendOff : res?.status === 429 ? t.tooMany : firstError(e) || t.sendFailed);
    },
  });
  const resetTenant = () => { setLook("idle"); setTenant(null); setEditing(null); setCid(""); setSent(false); setPhone(""); };

  const saveTenant = useMutation(
    (v) => updateTenant({
      user: { arabic_name: v.name_ar, english_name: v.name_en, email: v.email },
      cid: v.cid, nationality: v.nationality, sponsor: v.sponsor, sponsor_ar: v.sponsor_ar,
      address: v.address, address_ar: v.address_ar, paci: v.paci,
    }, tenant.id),
    {
      onSuccess: (_, v) => {
        setTenant((s) => ({ ...s, ...v })); setCid(v.cid); setEditing(null);
        qc.invalidateQueries(["tenants"]);
        toast.success(t.saved);
      },
      onError: (e) => toast.error(firstError(e) || t.saveFailed),
    }
  );

  const setTerm = (k) => (v) => setTerms((s) => {
    const next = { ...s, [k]: v };
    if (k === "start" && v) {
      if (!s.end) next.end = yearLater(v);
      if (!s.first) next.first = v;
    }
    return next;
  });

  const validate = () => {
    const e = {};
    if (!terms.contract_date) e.contract_date = " ";
    if (!terms.start) e.start = " ";
    if (!terms.end) e.end = " ";
    else if (terms.start && terms.end <= terms.start) e.end = t.errEnd;
    if (!terms.first) e.first = " ";
    else if (terms.start && terms.first < terms.start) e.first = t.errFirst;
    if (!(Number(terms.rent) > 0)) e.rent = t.errRent;
    setErrs(e);
    return !Object.keys(e).length;
  };
  const ready = unit && look === "found" && tenant && !editing;

  const create = useMutation(
    async () => {
      const res = await addContract({
        unit: Number(unit), tenant: tenant.id, tenant_cid: tenant.cid, flexible: terms.flexible,
        notification_method: "wap", notification_mobile: tenant.mobile || "", notification_email: tenant.email || "",
        contract_date: terms.contract_date, start_date: terms.start, end_date: terms.end, first_payment_date: terms.first,
        rent: Number(terms.rent).toFixed(3), auto_block_exempt: !terms.block,
      });
      const id = res.data.id;
      let failed = 0;
      for (const d of docs) {
        try { await uploadContractDocument(id, { file: d.file, document_type: d.type }); } catch (e) { failed += 1; }
      }
      return failed;
    },
    {
      onSuccess: (failed) => {
        qc.invalidateQueries(["units"]);
        qc.invalidateQueries(["propertyOverview", pid]);
        qc.invalidateQueries(["contracts"]);
        qc.invalidateQueries(["invoices"]);
        if (failed) toast.warning(t.docFailed(failed));
        else toast.success(t.done);
        onClose();
      },
      onError: (e) => { setConfirming(false); toast.error(firstError(e) || t.failed); },
    }
  );

  const tenantName = tenant ? (en ? tenant.name_en || tenant.name_ar : tenant.name_ar || tenant.name_en) : "";
  const natLabel = (code) => {
    const n = NATIONALITIES.find((x) => x.value === code);
    return n ? (en ? n.en : n.ar) : code || "—";
  };
  const docLabel = (k) => {
    const d = DOC_TYPES.find((x) => x[0] === k);
    return d ? (en ? d[2] : d[1]) : k;
  };

  if (confirming) {
    const rows = [
      [t.unit, unitRow ? `${unitRow.unit} · ${unitRow.where}` : "—"],
      [t.tenant, tenantName],
      [t.civil, tenant?.cid],
      [t.date, fmtDate(terms.contract_date)],
      [t.start, fmtDate(terms.start)],
      [t.end, fmtDate(terms.end)],
      [t.first, fmtDate(terms.first)],
      [t.rent, `${fmtKD(terms.rent)} ${t.kd}`, true],
      [t.flex, terms.flexible ? t.yes : t.no],
      [t.block, terms.block ? t.yes : t.no],
      [en ? "Documents" : "المستندات", t.docsN(docs.length)],
    ];
    return (
      <Modal open={open} onClose={create.isLoading ? undefined : () => setConfirming(false)} title={t.ccTitle} width={640} dir={dir} closeLabel={en ? "Close" : "إغلاق"}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirming(false)} disabled={create.isLoading}>{t.back}</Button>
            <Button onClick={() => create.mutate()} loading={create.isLoading}>
              <Icon name="CheckmarkCircle" size={18} />
              {t.ccYes}
            </Button>
          </>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <span style={{ fontSize: 14, color: "var(--text-muted)" }}>{t.ccSub}</span>
          <div className="pd-ccsum">
            {rows.map(([k, v, accent]) => (
              <div className="pd-ccrow" key={k}>
                <span className="pd-tfl">{k}</span>
                <span className="pd-tfv" dir="auto" style={accent ? { color: "var(--accent)" } : undefined}>{v}</span>
              </div>
            ))}
          </div>
          <div className="pd-ccnote">
            <div><span><Icon name="Notifications" size={18} /></span><span>{t.ccMsg(tenantName)}</span></div>
            <div><span><Icon name="Receipt" size={18} /></span><span>{t.ccInv(fmtKD(terms.rent), firstDue(terms.first))}</span></div>
          </div>
        </div>
      </Modal>
    );
  }

  // .wh-root carries the page font and start alignment, so the modal looks the same
  // on the Contracts page as inside the Property page.
  return (
    <div className="wh-root" style={{ background: "none" }}>
    <Modal open={open} onClose={onClose} title={t.title} width={820} dir={dir} closeLabel={en ? "Close" : "إغلاق"}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>{t.cancel}</Button>
          <Button disabled={!ready} onClick={() => validate() && setConfirming(true)}>{t.create}</Button>
        </>
      }
    >
      <div className="pd-modal" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {/* Unit and tenant */}
        <div className="pd-sec">
          <span className="pd-ov" style={{ fontSize: 12 }}>{t.secUnit}</span>
          <FormGrid2>
            <SelectField id="nc-unit" label={t.unit} required value={unit} onChange={setUnit} options={unitOpts} placeholder={t.unitPh}
              hint={choices.length || (!units && allQ.isLoading) ? undefined : units ? t.noUnits : t.noUnitsAll} />
            {look !== "found" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <div className="pd-uprow top">
                  <TextField id="nc-cid" label={t.civil} required value={cid} error={cidErr} placeholder={t.civilPh} ltr inputMode="numeric" maxLength={12}
                    onChange={(v) => { setCid(v.replace(/\D/g, "").slice(0, 12)); setCidErr(""); if (look === "none") setLook("idle"); }}
                    onKeyDown={(e) => e.key === "Enter" && find()} />
                  <Button variant="outline" onClick={find} loading={lookup.isLoading}>
                    {t.find}
                  </Button>
                </div>
                <span className="pd-hint">{t.civilHint}</span>
              </div>
            )}
          </FormGrid2>

          {look === "found" && tenant && (
            <div className="pd-tcard">
              <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <Avatar name={tenantName} size={40} />
                <div style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <span dir="auto" style={{ fontWeight: 700, fontSize: 16, color: "var(--text-strong)" }}>{tenantName}</span>
                    <Badge tone="success">{t.reg}</Badge>
                  </div>
                  {tenant.created_at && <span className="pd-hint">{t.since(fmtDate(String(tenant.created_at).slice(0, 10)))}</span>}
                  {tenant.linked === false && <span className="pd-hint">{t.otherNew}</span>}
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  {tenant.editable !== false && (
                    <Button variant="outline" size="sm" disabled={!!editing} onClick={() => setEditing({ ...tenant })}>
                      <Icon name="Pencil" size={16} />
                      {t.edit}
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={resetTenant}>{t.change}</Button>
                </div>
              </div>
              {!editing ? (
                <div className="pd-tgrid">
                  {[
                    [t.nameAr, tenant.name_ar], [t.nameEn, tenant.name_en, true], [t.civil, tenant.cid, true], [t.nat, natLabel(tenant.nationality)],
                  ].map(([k, v, ltr]) => (
                    <div className="pd-tf" key={k}><span className="pd-tfl">{k}</span><span className="pd-tfv" dir={ltr ? "ltr" : "auto"}>{v || "—"}</span></div>
                  ))}
                  <div className="pd-tf">
                    <span className="pd-tfl">{t.phone}</span>
                    <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span className="pd-tfv" dir="ltr">{tenant.mobile || "—"}</span>
                      <span title={t.phoneLock} style={{ display: "flex", color: "var(--success)" }}><Icon name="CheckmarkCircle" size={14} /></span>
                    </span>
                  </div>
                  {[
                    [t.email, tenant.email, true], [t.sponAr, tenant.sponsor_ar], [t.sponEn, tenant.sponsor, true],
                    [t.addrAr, tenant.address_ar], [t.addrEn, tenant.address, true], [t.paci, tenant.paci, true],
                  ].map(([k, v, ltr]) => (
                    <div className="pd-tf" key={k}><span className="pd-tfl">{k}</span><span className="pd-tfv" dir={ltr ? "ltr" : "auto"}>{v || "—"}</span></div>
                  ))}
                </div>
              ) : (
                <div className="pd-tgrid">
                  {[["name_ar", t.nameAr, "rtl"], ["name_en", t.nameEn, "ltr"]].map(([k, l, d]) => (
                    <TextField key={k} id={`nc-t-${k}`} label={l} value={editing[k]} onChange={(v) => setEditing((s) => ({ ...s, [k]: v }))} ltr={d === "ltr"} rtl={d === "rtl"} />
                  ))}
                  <TextField id="nc-t-cid" label={t.civil} value={editing.cid} ltr inputMode="numeric" maxLength={12}
                    onChange={(v) => setEditing((s) => ({ ...s, cid: v.replace(/\D/g, "").slice(0, 12) }))} />
                  <NationalityDropdown
                    label={t.nat}
                    value={editing.nationality}
                    onChange={(code) => setEditing((s) => ({ ...s, nationality: code }))}
                  />
                  <div className="pd-tf">
                    <span className="pd-tfl">{t.phone}</span>
                    <div className="pd-lockfld">
                      <span className="pd-tfv" dir="ltr">{tenant.mobile || "—"}</span>
                      <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 700, color: "var(--success)" }}>
                        <Icon name="CheckmarkCircle" size={13} />{t.verified}
                      </span>
                    </div>
                    <span className="pd-hint">{t.phoneLock}</span>
                  </div>
                  {[["email", t.email, "ltr"], ["sponsor_ar", t.sponAr, "rtl"], ["sponsor", t.sponEn, "ltr"], ["address_ar", t.addrAr, "rtl"], ["address", t.addrEn, "ltr"]].map(([k, l, d]) => (
                    <TextField key={k} id={`nc-t-${k}`} label={l} value={editing[k]} onChange={(v) => setEditing((s) => ({ ...s, [k]: v }))} ltr={d === "ltr"} rtl={d === "rtl"} />
                  ))}
                  <TextField id="nc-t-paci" label={t.paci} value={editing.paci} ltr inputMode="numeric" maxLength={8}
                    onChange={(v) => setEditing((s) => ({ ...s, paci: v.replace(/\D/g, "").slice(0, 8) }))} />
                  <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end", gap: 8 }}>
                    <Button variant="ghost" size="sm" onClick={() => setEditing(null)} disabled={saveTenant.isLoading}>{t.cancel}</Button>
                    <Button size="sm" onClick={() => saveTenant.mutate(editing)} loading={saveTenant.isLoading} disabled={!/^\d{12}$/.test(editing.cid || "")}>{t.saveInfo}</Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {look === "none" && !sent && (
            <div className="pd-nfbox">
              <div style={{ display: "flex", gap: 10 }}>
                <span style={{ display: "flex", color: "var(--warning)", marginTop: 2 }}><Icon name="InformationCircle" size={18} /></span>
                <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <span style={{ fontWeight: 700, color: "var(--text-strong)" }}>{t.noneT}</span>
                  <span style={{ fontSize: 13 }}>{t.noneB}</span>
                </div>
              </div>
              <div className="pd-uprow">
                <PhoneField id="nc-phone" label={t.tPhone} codeLabel={t.code} cc={phoneCc} onCc={setPhoneCc} value={phone}
                  onChange={(v) => { setPhone(v); setPhoneTouched(false); setConfirmSend(false); }} error={phoneTouched ? phoneErr : undefined} />
                <Button disabled={!phone} loading={invite.isLoading} onClick={() => {
                  if (phoneErr) { setPhoneTouched(true); return; }
                  invite.mutate(false);
                }}>
                  {t.send}
                </Button>
              </div>
              {confirmSend && (
                <div className="pd-confirmsend" role="alert">
                  <span>{t.registeredQ}</span>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <Button size="sm" loading={invite.isLoading} onClick={() => invite.mutate(true)}>{t.sendAnyway}</Button>
                    <Button variant="ghost" size="sm" onClick={() => setConfirmSend(false)}>{t.cancel}</Button>
                  </div>
                </div>
              )}
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Button variant="ghost" size="sm" disabled={!link} onClick={() => navigator.clipboard?.writeText(link).then(() => setCopied(true))}>
                  {copied ? t.copied : t.copy}
                </Button>
                <Button variant="ghost" size="sm" onClick={resetTenant}>{t.tryOther}</Button>
              </div>
            </div>
          )}

          {look === "none" && sent && (
            <div className="pd-sentbox">
              <div style={{ display: "flex", gap: 10 }}>
                <span style={{ display: "flex", color: "var(--success)", marginTop: 2 }}><Icon name="CheckmarkCircle" size={18} /></span>
                <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <span style={{ fontWeight: 700, color: "var(--text-strong)" }}>{t.sentT(<bdi dir="ltr">{phoneCc} {fmtPhone(phone)}</bdi>)}</span>
                  <span style={{ fontSize: 13 }}>{t.sentB}</span>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Button variant="outline" size="sm" onClick={() => {
                  navigator.clipboard?.writeText(link).then(() => setCopied(true));
                }}>
                  {copied ? t.copied : t.copy}
                </Button>
                <Button variant="ghost" size="sm" onClick={resetTenant}>{t.tryOther}</Button>
              </div>
            </div>
          )}
        </div>

        {/* Terms */}
        <div className="pd-sec">
          <span className="pd-ov" style={{ fontSize: 12 }}>{t.secTerms}</span>
          {/* Same 3-column grid as the dates below, so it is as wide as the start date. */}
          <div className="pd-grid3">
            <DateField id="nc-date" label={t.date} required value={terms.contract_date} onChange={setTerm("contract_date")} error={errs.contract_date?.trim()} placeholder={en ? ["DD", "MM", "YYYY"] : ["يوم", "شهر", "سنة"]} />
          </div>
          <div className="pd-grid3">
            <DateField id="nc-start" label={t.start} required value={terms.start} onChange={setTerm("start")} error={errs.start?.trim()} placeholder={en ? ["DD", "MM", "YYYY"] : ["يوم", "شهر", "سنة"]} />
            <DateField id="nc-end" label={t.end} required value={terms.end} onChange={setTerm("end")} error={errs.end?.trim()} placeholder={en ? ["DD", "MM", "YYYY"] : ["يوم", "شهر", "سنة"]} />
            <DateField id="nc-first" label={t.first} required value={terms.first} onChange={setTerm("first")} error={errs.first?.trim()} placeholder={en ? ["DD", "MM", "YYYY"] : ["يوم", "شهر", "سنة"]} />
          </div>
          <div className="pd-grid3">
            <AffixField id="nc-rent" label={t.rent} required suffix={t.kd} value={terms.rent} placeholder="0.000" inputMode="decimal" error={errs.rent}
              onChange={(v) => setTerms((s) => ({ ...s, rent: v.replace(/[^\d.]/g, "") }))} />
          </div>
          <FormGrid2>
            <ToggleRow title={t.flex} desc={t.flexD} checked={terms.flexible} onChange={(v) => setTerms((s) => ({ ...s, flexible: v }))} />
            <ToggleRow title={t.block} desc={t.blockD} checked={terms.block} onChange={(v) => setTerms((s) => ({ ...s, block: v }))} />
          </FormGrid2>
        </div>

        {/* Documents */}
        <div className="pd-sec">
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
            <span className="pd-ov" style={{ fontSize: 12 }}>{t.secDocs}</span>
            <span className="pd-hint">{t.docsN(docs.length)}</span>
          </div>
          <div className="np-up">
            <SelectField id="nc-doctype" label={t.docType} value={docType} onChange={setDocType} options={DOC_TYPES.map((d) => ({ value: d[0], label: en ? d[2] : d[1] }))} />
            <UploadButton label={t.upload} onFile={(file) => setDocs((s) => [...s, { file, type: docType }])} />
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {docs.map((d, i) => (
              <div className="pd-docrow" key={`${d.file.name}-${i}`}>
                <span className="pd-iic"><Icon name="DocumentText" size={16} /></span>
                <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flex: 1 }}>
                  <span style={{ fontWeight: 700, color: "var(--text-strong)", fontSize: 14 }}>{docLabel(d.type)}</span>
                  <span style={{ display: "flex", gap: 6, fontSize: 12, color: "var(--text-muted)", minWidth: 0 }}>
                    <bdi dir="ltr" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 }}>{d.file.name}</bdi>
                    <span style={{ whiteSpace: "nowrap" }}>· {d.file.size >= 1e6 ? `${(d.file.size / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(d.file.size / 1024))} KB`}</span>
                  </span>
                </div>
                <button type="button" className="pd-ibtn ghost sm" aria-label={t.del} title={t.del} onClick={() => setDocs((s) => s.filter((_, j) => j !== i))}>
                  <Icon name="Trash" size={16} />
                </button>
              </div>
            ))}
            {!docs.length && <div style={{ padding: "8px 0", fontSize: 14, color: "var(--text-muted)" }}>{t.docsNone}</div>}
          </div>
        </div>
      </div>
    </Modal>
    </div>
  );
}
