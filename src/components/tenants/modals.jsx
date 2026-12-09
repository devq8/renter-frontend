// Windows of the Tenants pages (design ten/list.jsx InviteModal, ten/edit.jsx
// EditTenantModal, ten/details.jsx PayLinkModal and PreviewModal). They render
// inside the page root, so payments.css (.pay .pay-modal, .bsheet-w on phones)
// and tenants.css (.tn-m) style them.
import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Button, Modal } from "../auth/flow/ds";
import { Field, TextField } from "../../utils/form/wf";
import { notify } from "../../utils/toast/notify";
import { getTenantInviteUid, sendTenantInvite, updateTenant } from "../../utils/api/tenants";
import { ccFlag, ccLength, findCc, fmtPhone, phoneError } from "../auth/flow/parts";
import { useClosing } from "../payments/parts";
import { fmtDate } from "../invoices/model";
import { editPayload, editValues, payLinkMessage, validateTenant, waNumber, checkoutUrl } from "./model";
import { Icon, Ltr, Money, StatusBadge } from "./common";

// A window: centred on larger screens, a bottom sheet on phones; fades on close.
function Win({ mode, dir, tr, title, width = 520, onClose: done, busy, footer, children }) {
  const [closing, onClose] = useClosing(done);
  return (
    <div className={`pay-modal tn-m is-${mode}${mode === "mobile" ? " bsheet-w" : ""}${closing ? " is-closing" : ""}`}>
      <Modal open dir={dir} width={width} onClose={busy ? undefined : onClose} closeLabel={tr("إغلاق", "Close")} title={<span className="brand">{title}</span>} footer={footer(onClose)}>
        {children}
      </Modal>
    </div>
  );
}

function PhoneInput({ id, label, hint, cc, onCc, value, onChange, error, codeLabel, disabled }) {
  const hit = findCc(cc);
  const flag = ccFlag(hit);
  const max = ccLength(cc);
  const setCode = (raw) => {
    const v = "+" + raw.replace(/\D/g, "").slice(0, 4);
    onCc(v);
    if (value.length > ccLength(v)) onChange(value.slice(0, ccLength(v)));
  };
  return (
    <Field id={id} label={label} error={error} hint={hint} required>
      <div className={`pd-phone${error ? " err" : ""}`} dir="ltr">
        <span className="pd-phone-cc">
          <span className="pd-phone-flag">{flag ? <img src={flag} alt={hit.iso} width="20" height="15" /> : <i aria-hidden="true" />}</span>
          <input className="pd-phone-ccin" type="text" inputMode="tel" autoComplete="tel-country-code" aria-label={codeLabel} disabled={disabled} value={cc} onChange={(e) => setCode(e.target.value)} style={{ width: Math.max(3, cc.length) + "ch" }} />
        </span>
        <input
          id={id}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          disabled={disabled}
          placeholder={hit ? hit.ex : ""}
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
    </Field>
  );
}

// Send the company's signup link on WhatsApp, or copy it (POST /api/tenants/invite/).
export function InviteModal({ tr, en, dir, mode, onClose, onExisting }) {
  const uidQ = useQuery(["tenantInviteUid", null], () => getTenantInviteUid(), { staleTime: Infinity, retry: false });
  const link = uidQ.data ? `${window.location.origin}/signup/tenant/${uidQ.data}` : "";
  const [cc, setCc] = useState("+965");
  const [mob, setMob] = useState("");
  const [touched, setTouched] = useState(false);
  const [ask, setAsk] = useState(false);
  const [copied, setCopied] = useState(false);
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
    const ok = () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    };
    if (navigator.clipboard) navigator.clipboard.writeText(link).then(ok, ok);
    else ok();
  };
  return (
    <Win
      mode={mode}
      dir={dir}
      tr={tr}
      title={tr("إرسال رابط التسجيل", "Send signup link")}
      onClose={onClose}
      busy={send.isLoading}
      footer={(close) => (
        <>
          <Button variant="ghost" onClick={close} disabled={send.isLoading}>
            {tr("إلغاء", "Cancel")}
          </Button>
          <Button loading={send.isLoading} onClick={go}>
            <Icon name="WhatsApp" size={18} />
            {send.isLoading ? tr("جارٍ الإرسال…", "Sending…") : tr("إرسال عبر واتساب", "Send on WhatsApp")}
          </Button>
        </>
      )}
    >
      <form
        className="inv-f"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          go();
        }}
      >
        <p className="help">
          {tr(
            "يصل المستأجر الجديد رابط نموذج التسجيل. بعد تسجيله يُربط بحسابك ويظهر ضمن مستأجريك.",
            "The new tenant gets a link to the signup form. Once they register, they are linked to your account and appear in your tenants.",
          )}
        </p>
        <PhoneInput
          id="inv-mob"
          label={tr("رقم واتساب المستأجر", "Tenant's WhatsApp number")}
          hint={tr("سنرسل رابط التسجيل إلى هذا الرقم عبر واتساب", "We'll send the signup link to this number on WhatsApp")}
          codeLabel={tr("رمز الدولة", "Country code")}
          cc={cc}
          onCc={setCc}
          value={mob}
          onChange={(v) => {
            setMob(v);
            setAsk(false);
          }}
          error={touched && err ? err : undefined}
          disabled={send.isLoading}
        />
        {ask && (
          <div className="ask-box" role="alert">
            <p>{tr("هذا الرقم مسجّل في وربة. هل تريد إرسال الرابط على أي حال؟ قد يحوّله صاحبه إلى المستأجر.", "This number already has a Warba account. Send the link anyway? They may forward it to the tenant.")}</p>
            <div className="ask-a">
              <Button variant="ghost" size="sm" onClick={() => setAsk(false)}>
                {tr("إلغاء", "Cancel")}
              </Button>
              <Button size="sm" loading={send.isLoading} onClick={() => send.mutate(true)}>
                {tr("إرسال على أي حال", "Send anyway")}
              </Button>
            </div>
          </div>
        )}
        <div className="inv-l">
          <span className="ov">{tr("أو انسخ الرابط", "Or copy the link")}</span>
          <div className="inv-row">
            <span className="inv-url" dir="ltr" title={link}>
              {link || (uidQ.isError ? tr("الرابط غير متاح", "Link not available") : "…")}
            </span>
            <Button variant="outline" size="sm" onClick={copy} disabled={!link}>
              <Icon name={copied ? "Checkmark" : "Link"} size={16} />
              {copied ? tr("تم النسخ", "Copied") : tr("نسخ", "Copy")}
            </Button>
          </div>
        </div>
      </form>
    </Win>
  );
}

// Admins only. Mobile and email stay with the tenant; the documents tab shows
// what they uploaded. A profile is shared by every company the tenant rents
// from, so the window says so when there are several.
export function EditTenantModal({ t, tr, en, dir, mode, onClose }) {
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
      notify.success(tr("تم تحديث بيانات المستأجر", "Tenant updated"), en ? v.nameEn : v.nameAr);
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
  const f = (k, label, extra = {}) => (
    <TextField
      key={k}
      id={`ed-${k}`}
      label={label}
      value={v[k]}
      onChange={(x) => setV((s) => ({ ...s, [k]: extra.fn ? extra.fn(x) : x }))}
      onBlur={() => setTouched((s) => ({ ...s, [k]: true }))}
      error={show(k) || undefined}
      hint={extra.hint}
      required={extra.required}
      ltr={extra.ltr}
      rtl={extra.rtl}
      disabled={busy}
      inputMode={extra.numeric ? "numeric" : undefined}
    />
  );
  const pair = (a, b) => (dir === "rtl" ? [b, a] : [a, b]);
  const digits = (k) => (s) => s.replace(/\D/g, "").slice(0, k);
  const lock = (label, value, ok, hint) => (
    <div className="lockf">
      <span className="lf-l vlab">
        {label}
        {value && (
          <span className={`vtag ${ok ? "ok" : "no"}`}>
            <Icon name={ok ? "CheckmarkCircle" : "InformationCircle"} size={13} />
            {ok ? tr("موثّق", "Verified") : tr("غير موثّق", "Not verified")}
          </span>
        )}
      </span>
      <span className="lf-v" dir="ltr">
        {value || <span className="muted">{tr("غير مُدخل", "Not provided")}</span>}
      </span>
      <span className="lf-h">{hint}</span>
    </div>
  );
  return (
    <Win
      mode={mode}
      dir={dir}
      tr={tr}
      width={720}
      title={tr("تعديل بيانات المستأجر", "Edit tenant")}
      onClose={onClose}
      busy={busy}
      footer={(close) => (
        <>
          <Button variant="ghost" onClick={close} disabled={busy}>
            {tr("إلغاء", "Cancel")}
          </Button>
          <Button loading={busy} onClick={submit}>
            {busy ? tr("جارٍ الحفظ…", "Saving…") : tr("حفظ التغييرات", "Save changes")}
          </Button>
        </>
      )}
    >
      <form
        className="fg"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        {touched.all && n > 0 && (
          <div className="full">
            <Alert tone="danger" title={tr(`صحّح ${n === 1 ? "حقلاً واحداً" : n === 2 ? "حقلين" : `${n} حقول`} للحفظ`, `Fix ${n} field${n > 1 ? "s" : ""} to save`)} />
          </div>
        )}
        {t.linked > 1 && (
          <div className="full">
            <Alert tone="info" title={tr(`يستأجر من ${t.linked} شركات`, `Rents from ${t.linked} companies`)}>
              {tr("بيانات المستأجر مشتركة بين هذه الشركات، وستظهر تعديلاتك لها جميعاً.", "The tenant's details are shared by these companies, so your changes show for all of them.")}
            </Alert>
          </div>
        )}
        {pair(
          f("nameEn", tr("الاسم بالإنجليزية", "English name"), { required: true, ltr: true, hint: tr("يظهر للمستأجر في إيصالات الإيجار والدفع باللغة الإنجليزية", "Shown to the tenant on English rent and payment receipts") }),
          f("nameAr", tr("الاسم بالعربية", "Arabic name"), { required: true, rtl: true, hint: tr("يظهر للمستأجر في إيصالات الإيجار والدفع باللغة العربية", "Shown to the tenant on Arabic rent and payment receipts") }),
        )}
        {lock(tr("رقم الهاتف", "Mobile"), t.mobileFull, t.verified.mobile, tr("لا يمكن تغيير هذا الرقم إلا من قِبل المستأجر من حسابه.", "Only the tenant can change this number from their account."))}
        {lock(tr("البريد الإلكتروني", "Email"), t.email, t.verified.email, tr("لا يمكن تغيير البريد الإلكتروني إلا من قِبل المستأجر من حسابه.", "Only the tenant can change this email from their account."))}
        {f("civilId", tr("الرقم المدني", "Civil ID"), { required: true, ltr: true, numeric: true, fn: digits(12), hint: tr("12 رقماً", "12 digits") })}
        {f("paci", tr("الرقم الآلي (PACI)", "PACI"), { ltr: true, numeric: true, fn: digits(8), hint: tr("اختياري · 8 أرقام", "Optional · 8 digits") })}
        {pair(
          f("addressEn", tr("العنوان بالإنجليزية", "Address in English"), { required: true, ltr: true, hint: tr("مثال: Khaitan - Block 9 - Street 25 - Building 13", "e.g. Khaitan - Block 9 - Street 25 - Building 13") }),
          f("addressAr", tr("العنوان بالعربية", "Address in Arabic"), { required: true, rtl: true, hint: tr("مثال: خيطان - قطعة 9 - شارع 25 - مبنى 13", "e.g. خيطان - قطعة 9 - شارع 25 - مبنى 13") }),
        )}
        {pair(
          f("sponsorEn", tr("الكفيل بالإنجليزية", "Sponsor in English"), { ltr: true, hint: tr("اختياري", "Optional") }),
          f("sponsorAr", tr("الكفيل بالعربية", "Sponsor in Arabic"), { rtl: true, hint: tr("اختياري", "Optional") }),
        )}
      </form>
    </Win>
  );
}

// "Send payment link": the tenant, the unpaid invoices and the message, then WhatsApp.
export function PayLinkModal({ t, invoices, contracts, tr, en, dir, mode, onClose }) {
  const link = checkoutUrl(t.upi);
  const { open, total, msg } = payLinkMessage({ tenant: t, invoices, link, en });
  const unit = tr("د.ك", "KD");
  const ct = contracts.find((c) => c.active) || contracts[0];
  const kv = [
    [tr("المستأجر", "Tenant"), t.name],
    [
      tr("رقم واتساب", "WhatsApp number"),
      <span className="pl-ph" dir="ltr">
        {t.mobileFull}
      </span>,
    ],
    [tr("الرقم المدني", "Civil ID"), <Ltr>{t.civilId}</Ltr>],
    [tr("الوحدة", "Unit"), ct ? [ct.prop, ct.unitTxt].filter(Boolean).join(" · ") : "—"],
  ];
  const send = (close) => {
    window.open(`https://wa.me/${waNumber(t.mobile)}?text=${encodeURIComponent(msg.join("\n"))}`, "_blank", "noopener");
    close();
    notify.success(tr("تم فتح واتساب", "WhatsApp opened"), tr(`الرسالة جاهزة للإرسال إلى ${t.name}`, `The message to ${t.name} is ready to send`));
  };
  return (
    <Win
      mode={mode}
      dir={dir}
      tr={tr}
      width={640}
      title={tr("إرسال رابط الدفع", "Send payment link")}
      onClose={onClose}
      footer={(close) => (
        <>
          <Button variant="ghost" onClick={close}>
            {tr("إلغاء", "Cancel")}
          </Button>
          <Button onClick={() => send(close)}>
            <Icon name="WhatsApp" size={18} />
            {tr("إرسال عبر واتساب", "Send on WhatsApp")}
          </Button>
        </>
      )}
    >
      <div className="pl-b">
        <p className="help">{tr("راجع البيانات والرسالة قبل الإرسال. ستصل الرسالة إلى المستأجر عبر واتساب.", "Check the details and the message before you send it. The tenant will get it on WhatsApp.")}</p>
        <div className="pl-card">
          <div className="kvs">
            {kv.map(([k, val]) => (
              <div key={k} className="kv">
                <span>{k}</span>
                <b>{val}</b>
              </div>
            ))}
          </div>
        </div>
        <div className="pl-card">
          <div className="pl-h">
            <span className="ov">{tr("الفواتير المشمولة", "Invoices included")}</span>
            <span className="num muted">{tr(`${open.length} فواتير`, `${open.length} ${open.length === 1 ? "invoice" : "invoices"}`)}</span>
          </div>
          <div className="pl-inv">
            {open.map((v) => (
              <div key={v.id} className="pl-r">
                <span className="stack">
                  <span className="strong">
                    {v.typeTxt}
                    {v.monthTxt && ` · ${v.monthTxt}`}
                  </span>
                  <small className="num">
                    <bdi dir="ltr">№{v.no}</bdi> · {tr("الاستحقاق", "Due")} {fmtDate(v.due, en)}
                  </small>
                </span>
                <span className="pl-a">
                  <StatusBadge s={v.status} tr={tr} />
                  <Money v={v.left} unit={unit} />
                </span>
              </div>
            ))}
          </div>
          <div className="pl-t">
            <span>{tr("إجمالي المستحق", "Total due")}</span>
            <b>
              <Money v={total} unit={unit} />
            </b>
          </div>
        </div>
        <div className="pl-m">
          <span className="ov">{tr("معاينة الرسالة", "Message preview")}</span>
          <div className="pl-msg" dir={dir}>
            {msg.map((l, i) => (
              <span key={i} className={l === link ? "pl-link" : undefined} dir={l === link ? "ltr" : undefined}>
                {l}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Win>
  );
}

// A document: the picture itself, or the file type for a PDF; Download opens it.
export function PreviewModal({ d, tr, dir, mode, onClose }) {
  return (
    <Win
      mode={mode}
      dir={dir}
      tr={tr}
      width={640}
      title={d.title}
      onClose={onClose}
      footer={(close) => (
        <>
          <Button variant="ghost" onClick={close}>
            {tr("إغلاق", "Close")}
          </Button>
          <Button disabled={!d.url} onClick={() => window.open(d.url, "_blank", "noopener")}>
            <Icon name="CloudDownload" size={18} />
            {tr("تنزيل", "Download")}
          </Button>
        </>
      )}
    >
      <div className="pv-big">
        {d.image && d.url ? (
          <img src={d.url} alt={d.title} />
        ) : (
          <>
            <Icon name={d.pdf ? "DocumentText" : "Image"} size={56} />
            <span className="num">{[d.ext, d.size].filter(Boolean).join(" · ")}</span>
          </>
        )}
      </div>
    </Win>
  );
}

