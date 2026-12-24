// Windows of the Tenants pages, as the Warba design draws them
// (../mullak_frontend_web/src/design/mullak/TenantsBody.dc.html: invite, edit, reminder;
// TenantDetailsBody.dc.html: pay link, document preview). Dialog (ui.jsx) is
// centred, full screen on phones; tenants.css (.tnp-l) styles them.
import React, { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notify } from "../../utils/toast/notify";
import { getTenantInviteUid, sendTenantInvite, updateTenant } from "../../utils/api/tenants";
import { ccFlag, ccLength, findCc, fmtPhone, phoneError } from "../auth/flow/parts";
import { fmtDate } from "../invoices/model";
import { editPayload, editValues, payLinkMessage, validateTenant, waNumber, checkoutUrl } from "./model";
import { Amt, Btn, DI, Dialog, Field, Pill, statusLabel } from "./ui";

const STATUS_TONE = { paid: "success", due: "warning", overdue: "danger", pending: "info", cancelled: "neutral" };

// Copy text; `done` runs either way (no clipboard in some browsers).
function copyText(text, done) {
  if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, done);
  else done();
}

// The design's mobile field (.mk-ph): flag, editable country code, number.
function PhoneInput({ id, cc, onCc, value, onChange, error, codeLabel, disabled, describedBy }) {
  const hit = findCc(cc);
  const flag = ccFlag(hit);
  const max = ccLength(cc);
  const setCode = (raw) => {
    const v = "+" + raw.replace(/\D/g, "").slice(0, 4);
    onCc(v);
    if (value.length > ccLength(v)) onChange(value.slice(0, ccLength(v)));
  };
  return (
    <div className={`tp-ph${error ? " err" : ""}`} dir="ltr">
      <span className="tp-cc">
        <span className="tp-flag">{flag && <img src={flag} alt={hit.iso} width="22" height="15" />}</span>
        <input className="tp-cci" type="text" inputMode="tel" autoComplete="tel-country-code" aria-label={codeLabel} disabled={disabled} value={cc} onChange={(e) => setCode(e.target.value)} />
      </span>
      <input
        id={id}
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        disabled={disabled}
        placeholder={hit ? hit.ex : ""}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={describedBy}
        value={fmtPhone(value)}
        onChange={(e) => {
          // A pasted number may include the country code: drop it.
          let digits = e.target.value.replace(/\D/g, "");
          const ccDigits = cc.replace(/\D/g, "");
          if (digits.length > max && digits.startsWith(ccDigits)) digits = digits.slice(ccDigits.length);
          onChange(digits.slice(0, max));
        }}
      />
    </div>
  );
}

// Send the company's signup link on WhatsApp, or copy it (POST /api/tenants/invite/).
export function InviteModal({ tr, en, dir, onClose, onExisting }) {
  const uidQ = useQuery(["tenantInviteUid", null], () => getTenantInviteUid(), { staleTime: Infinity, retry: false });
  const link = uidQ.data ? `${window.location.origin}/signup/tenant/${uidQ.data}` : "";
  const [cc, setCc] = useState("+965");
  const [mob, setMob] = useState("");
  const [touched, setTouched] = useState(false);
  const [ask, setAsk] = useState(false);
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const err = phoneError(mob, cc, tr);
  const send = useMutation((force) => sendTenantInvite(cc + mob, en ? "en" : "ar", undefined, force), {
    onSuccess: () => {
      onClose();
      notify.success(tr("تم إرسال رابط التسجيل", "Signup link sent"), tr(`أُرسل عبر واتساب إلى ‎${cc} ${fmtPhone(mob)}`, `Sent on WhatsApp to ${cc} ${fmtPhone(mob)}`));
    },
    onError: (e) => {
      const res = e?.response;
      const code = res?.data?.code;
      setAsk(false);
      if (res?.status === 409 && code === "tenant_exists") {
        onClose();
        notify.info(tr("هذا المستأجر مسجّل لديك", "Already one of your tenants"), tr("فتحنا صفحته.", "We opened their page."));
        if (res.data.tenant?.id) onExisting(res.data.tenant.id);
      } else if (res?.status === 409 && code === "registered") setAsk(true);
      else if (res?.status === 429 && code === "recently_sent") notify.info(tr("أُرسل الرابط مؤخراً", "Sent recently"), tr("أُرسل رابط التسجيل لهذا الرقم خلال آخر 24 ساعة.", "The signup link went to this number in the last 24 hours."));
      else if (res?.status === 429 && code === "number_limit") notify.error(tr("تم بلوغ الحد", "Limit reached"), tr("وصل هذا الرقم إلى الحد اليومي للدعوات.", "This number has reached today's invite limit."));
      else if (res?.status === 403) notify.error(tr("غير متاح", "Not available"), tr("يرسل أعضاء الشركة فقط روابط التسجيل.", "Only company members can send signup links."));
      else notify.error(tr("تعذّر الإرسال", "Couldn't send"), res?.status === 503 ? tr("الإرسال عبر واتساب غير متاح حالياً.", "WhatsApp sending is not available right now.") : tr("حاول مرة أخرى.", "Please try again."));
    },
  });
  const go = () => {
    setTouched(true);
    if (!err) send.mutate(false);
  };
  const copy = () => {
    if (!link) return;
    copyText(link, () => {
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    });
  };
  const showErr = touched && err;
  return (
    <Dialog
      dir={dir}
      title={tr("إرسال رابط التسجيل", "Send signup link")}
      closeLabel={tr("إغلاق", "Close")}
      onClose={onClose}
      busy={send.isLoading}
      footer={
        <>
          <Btn variant="ghost" onClick={onClose} disabled={send.isLoading}>
            {tr("إلغاء", "Cancel")}
          </Btn>
          <Btn variant="wa" icon="wa" loading={send.isLoading} onClick={go}>
            {send.isLoading ? tr("جارٍ الإرسال…", "Sending…") : tr("إرسال عبر واتساب", "Send on WhatsApp")}
          </Btn>
        </>
      }
    >
      <p className="tp-help">
        {tr(
          "يصل المستأجر الجديد رابط لنموذج التسجيل. بعد تسجيله يرتبط بحسابك ويظهر ضمن مستأجريك.",
          "The new tenant gets a link to the signup form. Once they register, they are linked to your account and appear in your tenants.",
        )}
      </p>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          go();
        }}
      >
        <Field id="inv-mob" required label={tr("رقم واتساب المستأجر", "Tenant's WhatsApp number")} hint={tr("سنرسل رابط التسجيل إلى هذا الرقم عبر واتساب", "We'll send the signup link to this number on WhatsApp")} error={showErr || undefined}>
          <PhoneInput
            id="inv-mob"
            codeLabel={tr("رمز الدولة", "Country code")}
            cc={cc}
            onCc={setCc}
            value={mob}
            onChange={(v) => {
              setMob(v);
              setAsk(false);
            }}
            error={showErr}
            describedBy={showErr ? "inv-mob-err inv-mob-hint" : "inv-mob-hint"}
            disabled={send.isLoading}
          />
        </Field>
      </form>
      {ask && (
        <div className="tp-ask" role="alert">
          <div>
            <DI name="alert" size={18} />
            <span>
              {tr(
                "هذا الرقم لديه حساب في وربة. هل تريد إرسال الرابط على أي حال؟ سيُطلب منه تسجيل الدخول لربط حسابه بك.",
                "This number already has a Warba account. Send the link anyway? They will be asked to sign in to link their account to you.",
              )}
            </span>
          </div>
          <div className="tp-ask-a">
            <Btn variant="ghost" size="sm" onClick={() => setAsk(false)}>
              {tr("إلغاء", "Cancel")}
            </Btn>
            <Btn size="sm" loading={send.isLoading} onClick={() => send.mutate(true)}>
              {tr("إرسال على أي حال", "Send anyway")}
            </Btn>
          </div>
        </div>
      )}
      <div className="tp-orcopy">
        <span>{tr("أو انسخ الرابط", "Or copy the link")}</span>
        <div className="tp-urlrow">
          <DI name="link" size={16} />
          <span className="tp-url num" dir="ltr" title={link}>
            {link || (uidQ.isError ? tr("الرابط غير متاح", "Link not available") : "…")}
          </span>
          <Btn variant="outline" size="sm" icon={copied ? "check" : "copy"} onClick={copy} disabled={!link}>
            {copied ? tr("تم النسخ", "Copied") : tr("نسخ", "Copy")}
          </Btn>
        </div>
      </div>
    </Dialog>
  );
}

// "Send payment reminder?" (design rc dialog): who and how much, then the
// WhatsApp reminder (useReminder in common.jsx).
export function RemindModal({ t, r, tr, en, dir, onClose }) {
  return (
    <Dialog
      dir={dir}
      alert
      width={440}
      title={tr("إرسال تذكير بالدفع؟", "Send payment reminder?")}
      closeLabel={tr("إغلاق", "Close")}
      onClose={onClose}
      busy={r.busy}
      footer={
        <>
          <Btn variant="ghost" onClick={onClose} disabled={r.busy}>
            {tr("إلغاء", "Cancel")}
          </Btn>
          <Btn
            variant="wa"
            icon="wa"
            loading={r.busy}
            onClick={() => r.send(onClose)}
          >
            {tr("إرسال التذكير", "Send reminder")}
          </Btn>
        </>
      }
    >
      <span className="tp-wa-ic" aria-hidden="true">
        <DI name="wa" size={24} />
      </span>
      <p className="tp-help">{tr("سنرسل رسالة واتساب إلى المستأجر تذكّره بالمبلغ المستحق مع رابط الدفع.", "We will send the tenant a WhatsApp message about the amount due, with a payment link.")}</p>
      <div className="tp-sum">
        <div>
          <span>{tr("إلى", "To")}</span>
          <span>
            <span dir="auto">{t.name}</span>
            <small className="num" dir="ltr">
              {t.mobileFull}
            </small>
          </span>
        </div>
        <div>
          <span>{tr("المبلغ المستحق", "Amount due")}</span>
          <span className={t.overdue > 0 ? "tp-red" : "tp-amber"}>
            <Amt v={t.due} en={en} />
          </span>
        </div>
      </div>
    </Dialog>
  );
}

function In({ id, value, onChange, onBlur, error, hint, dir, numeric, disabled, max }) {
  return (
    <input
      id={id}
      className="tp-in"
      dir={dir}
      value={value}
      maxLength={max}
      inputMode={numeric ? "numeric" : undefined}
      disabled={disabled}
      aria-invalid={error ? "true" : "false"}
      aria-describedby={[error && `${id}-err`, hint && `${id}-hint`].filter(Boolean).join(" ") || undefined}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
    />
  );
}

// Admins only. Mobile and email stay with the tenant; the documents tab shows
// what they uploaded. A profile is shared by every company the tenant rents
// from, so the window says so when there are several.
export function EditTenantModal({ t, tr, en, dir, onClose }) {
  const qc = useQueryClient();
  const [v, setV] = useState(() => editValues(t));
  const [touched, setTouched] = useState({});
  const err = validateTenant(v, en);
  const n = Object.keys(err).length;
  const show = (k) => (touched.all || touched[k]) && err[k];
  const save = useMutation(() => updateTenant(editPayload(v), t.id), {
    onSuccess: () => {
      qc.invalidateQueries(["tenants"]);
      qc.invalidateQueries(["tenant", String(t.id)]);
      onClose();
      notify.success(tr("تم حفظ بيانات المستأجر", "Tenant details saved"), en ? v.nameEn : v.nameAr);
    },
    onError: (e) => {
      const d = e?.response?.data || {};
      const first = d.error || d.detail || Object.values(d.user || d).flat().find((x) => typeof x === "string");
      notify.error(tr("تعذّر حفظ التغييرات", "Couldn't save the changes"), first || tr("حاول مرة أخرى.", "Please try again."));
    },
  });
  const submit = () => {
    setTouched({ all: true });
    if (!n) save.mutate();
  };
  const busy = save.isLoading;
  const digits = (k) => (s) => s.replace(/\D/g, "").slice(0, k);
  const f = (k, label, o = {}) => (
    <Field key={k} id={`ed-${k}`} label={label} required={o.required} hint={o.hint} error={show(k) || undefined}>
      <In
        id={`ed-${k}`}
        value={v[k]}
        dir={o.dir}
        numeric={o.numeric}
        max={o.max}
        disabled={busy}
        hint={o.hint}
        error={show(k)}
        onChange={(x) => setV((s) => ({ ...s, [k]: o.fn ? o.fn(x) : x }))}
        onBlur={() => setTouched((s) => ({ ...s, [k]: true }))}
      />
    </Field>
  );
  const pair = (a, b) => (dir === "rtl" ? [b, a] : [a, b]);
  const lock = (label, value, ok) => (
    <div className="tp-field">
      <label>{label}</label>
      <div className="tp-ro">
        <DI name="lock" size={16} />
        <span className="num" dir="ltr">
          {value || tr("غير مُدخل", "Not provided")}
        </span>
        {value && <span className={`tp-tag ${ok ? "ok" : "no"}`}>{ok ? tr("موثّق", "Verified") : tr("غير موثّق", "Not verified")}</span>}
      </div>
    </div>
  );
  return (
    <Dialog
      dir={dir}
      width={720}
      title={tr("تعديل المستأجر", "Edit tenant")}
      closeLabel={tr("إغلاق", "Close")}
      onClose={onClose}
      busy={busy}
      footer={
        <>
          <Btn variant="ghost" onClick={onClose} disabled={busy}>
            {tr("إلغاء", "Cancel")}
          </Btn>
          <Btn loading={busy} onClick={submit}>
            {busy ? tr("جارٍ الحفظ…", "Saving…") : tr("حفظ التغييرات", "Save changes")}
          </Btn>
        </>
      }
    >
      {touched.all && n > 0 && (
        <div className="tp-note err" role="alert">
          <DI name="alert" size={18} />
          {tr(`صحّح ${n === 1 ? "حقلاً واحداً" : n === 2 ? "حقلين" : `${n} حقول`} للحفظ`, `Fix ${n} field${n > 1 ? "s" : ""} to save`)}
        </div>
      )}
      <div className="tp-note info">
        <DI name="info" size={18} />
        {t.linked > 1 ? (
          <span>
            <b>{tr(`يستأجر من ${t.linked} شركات`, `Rents from ${t.linked} companies`)}</b>
            {tr("بيانات المستأجر مشتركة بين هذه الشركات، وستظهر تعديلاتك لها جميعاً.", "The tenant's details are shared by these companies, so your changes show for all of them.")}
          </span>
        ) : (
          <span>{tr("تظهر هذه البيانات في عقود المستأجر وإيصالاته.", "These details show on the tenant's contracts and receipts.")}</span>
        )}
      </div>
      <form
        className="tp-secs"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="tp-fsec">
          <span className="tp-lbl">{tr("الاسم", "Name")}</span>
          <div className="tp-g2">
            {pair(
              f("nameEn", tr("الاسم بالإنجليزية", "English name"), { required: true, dir: "ltr", hint: tr("يظهر في الإيصالات الإنجليزية", "Shown on English receipts") }),
              f("nameAr", tr("الاسم بالعربية", "Arabic name"), { required: true, dir: "rtl", hint: tr("يظهر في الإيصالات العربية", "Shown on Arabic receipts") }),
            )}
          </div>
        </div>
        <div className="tp-fsec">
          <span className="tp-lbl">{tr("التواصل", "Contact")}</span>
          <div className="tp-g2">
            {lock(tr("رقم الهاتف", "Mobile"), t.mobileFull, t.verified.mobile)}
            {lock(tr("البريد الإلكتروني", "Email"), t.email, t.verified.email)}
          </div>
          <span className="tp-lockh">{tr("المستأجر وحده يمكنه تغيير رقم هاتفه وبريده الإلكتروني من حسابه.", "Only the tenant can change their mobile and email, from their account.")}</span>
        </div>
        <div className="tp-fsec">
          <span className="tp-lbl">{tr("الهوية والعنوان", "ID and address")}</span>
          <div className="tp-g2">
            {f("civilId", tr("الرقم المدني", "Civil ID"), { required: true, dir: "ltr", numeric: true, max: 12, fn: digits(12), hint: tr("12 رقماً", "12 digits") })}
            {f("paci", tr("الرقم الآلي للعنوان (اختياري)", "PACI no. (optional)"), { dir: "ltr", numeric: true, max: 8, fn: digits(8), hint: tr("8 أرقام", "8 digits") })}
          </div>
          <div className="tp-g2">
            {pair(
              f("addressEn", tr("العنوان بالإنجليزية", "Address in English"), { required: true, dir: "ltr", hint: tr("مثال: Hawalli, Block 3, Street 5", "Example: Hawalli, Block 3, Street 5") }),
              f("addressAr", tr("العنوان بالعربية", "Address in Arabic"), { required: true, dir: "rtl", hint: tr("مثال: حولي، قطعة 3، شارع 5", "Example: حولي، قطعة 3، شارع 5") }),
            )}
          </div>
          <div className="tp-g2">
            {pair(f("sponsorEn", tr("الكفيل بالإنجليزية (اختياري)", "Sponsor in English (optional)"), { dir: "ltr" }), f("sponsorAr", tr("الكفيل بالعربية (اختياري)", "Sponsor in Arabic (optional)"), { dir: "rtl" }))}
          </div>
        </div>
        {/* Enter in a field submits. */}
        <button type="submit" hidden aria-hidden="true" tabIndex={-1} />
      </form>
    </Dialog>
  );
}

// "Send payment link": the tenant, the unpaid invoices and the message, then WhatsApp.
export function PayLinkModal({ t, invoices, contracts, tr, en, dir, onClose }) {
  const link = checkoutUrl(t.upi);
  const { open, total, msg } = payLinkMessage({ tenant: t, invoices, link, en });
  const ct = contracts.find((c) => c.active) || contracts[0];
  const kv = [
    [tr("المستأجر", "Tenant"), <span dir="auto">{t.name}</span>],
    [
      tr("رقم واتساب", "WhatsApp number"),
      <span className="num" dir="ltr">
        {t.mobileFull}
      </span>,
    ],
    [
      tr("الرقم المدني", "Civil ID"),
      <span className="num" dir="ltr">
        {t.civilId || "—"}
      </span>,
    ],
    [tr("الوحدة", "Unit"), ct ? [ct.prop, ct.unitTxt].filter(Boolean).join(" · ") : "—"],
  ];
  const send = () => {
    window.open(`https://wa.me/${waNumber(t.mobile)}?text=${encodeURIComponent(msg.join("\n"))}`, "_blank", "noopener");
    onClose();
    notify.success(tr("تم فتح واتساب", "WhatsApp opened"), tr(`الرسالة جاهزة للإرسال إلى ${t.name}`, `The message to ${t.name} is ready to send`));
  };
  return (
    <Dialog
      dir={dir}
      width={600}
      title={tr("إرسال رابط الدفع", "Send payment link")}
      closeLabel={tr("إغلاق", "Close")}
      onClose={onClose}
      footer={
        <>
          <Btn variant="ghost" onClick={onClose}>
            {tr("إلغاء", "Cancel")}
          </Btn>
          <Btn variant="wa" icon="wa" onClick={send}>
            {tr("إرسال عبر واتساب", "Send on WhatsApp")}
          </Btn>
        </>
      }
    >
      <p className="tp-help">{tr("يصل المستأجر رابط عبر واتساب لدفع فواتيره غير المدفوعة أونلاين.", "The tenant gets a WhatsApp link to pay their unpaid invoices online.")}</p>
      <div className="tp-plkv">
        {kv.map(([k, val]) => (
          <div key={k}>
            <span>{k}</span>
            <span>{val}</span>
          </div>
        ))}
      </div>
      <div className="tp-plbox">
        <div className="tp-plh">
          <span className="tp-lbl">{tr("الفواتير المشمولة", "Invoices included")}</span>
          <span className="num">{tr(`${open.length} فواتير`, `${open.length} ${open.length === 1 ? "invoice" : "invoices"}`)}</span>
        </div>
        {open.map((v) => (
          <div key={v.id} className="tp-plr">
            <div>
              <span>{[v.typeTxt, v.monthTxt].filter(Boolean).join(" · ")}</span>
              <span className="num">
                <bdi dir="ltr">№{v.no}</bdi> · {tr("الاستحقاق", "Due")} {fmtDate(v.due, en)}
              </span>
            </div>
            <Pill tone={STATUS_TONE[v.status] || "neutral"}>{statusLabel(v.status, tr)}</Pill>
            <span>
              <Amt v={v.left} en={en} />
            </span>
          </div>
        ))}
        <div className="tp-plt">
          <span>{tr("إجمالي المستحق", "Total due")}</span>
          <span>
            <Amt v={total} en={en} />
          </span>
        </div>
      </div>
      <div className="tp-msgw">
        <span className="tp-lbl">{tr("معاينة الرسالة", "Message preview")}</span>
        <div className="tp-msg" dir={dir}>
          {msg.map((l, i) => (
            <span key={i} className={l === link ? "tp-mlink" : undefined} dir={l === link ? "ltr" : undefined}>
              {l}
            </span>
          ))}
        </div>
      </div>
    </Dialog>
  );
}

// A document: the picture itself, or the file type for a PDF; Download opens it.
export function PreviewModal({ d, tr, dir, onClose }) {
  return (
    <Dialog
      dir={dir}
      width={640}
      title={d.title}
      closeLabel={tr("إغلاق", "Close")}
      onClose={onClose}
      footer={
        <>
          <Btn variant="ghost" onClick={onClose}>
            {tr("إغلاق", "Close")}
          </Btn>
          <Btn icon="download" disabled={!d.url} onClick={() => window.open(d.url, "_blank", "noopener")}>
            {tr("تنزيل", "Download")}
          </Btn>
        </>
      }
    >
      <div className="tp-pv">
        {d.image && d.url ? (
          <img src={d.url} alt={d.title} />
        ) : (
          <>
            <DI name={d.pdf ? "doc" : "image"} size={72} sw={1.4} />
            <span className="num">{[d.ext, d.size, d.dateTxt].filter(Boolean).join(" · ")}</span>
          </>
        )}
      </div>
    </Dialog>
  );
}
