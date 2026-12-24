// Settings, ported to the Warba design (../mullak_frontend_web/src/design/mullak/SettingsBody.dc.html):
// Account, Account activation, Notifications, Security and the Overdue
// follow-up policy (late payment) tabs at /settings/:tab. Account and
// Notifications save together from the "unsaved changes" bar; activation
// autosaves (ActivationView), password and late payment have their own buttons.
// Backend: /api/profile/, /api/settings/notifications/, /api/late-payment-policy/.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import "../../assets/warba/tokens.css";
import "../auth/flow/auth.css";
import "../activation/activation.css";
import "./settings.css";
import brand from "../../config/brand";
import { LangProvider, useLang } from "../auth/flow/lang";
import { Err, fmtPhone, Otp, passOk, PhoneField, phoneError, e164 } from "../auth/flow/parts";
import { ActivationView } from "../activation/ActivationPage";
import { Btn, Checkbox, Field, IC, PassInput, Radio, Rules, Select, Spin, Svg, Switch, TextInput } from "./ds";
import { notify } from "../../utils/toast/notify";
import { changePassword, getProfile, updateProfile } from "../../utils/api/profile";
import { changeMobile, getNotificationSettings, updateNotificationSettings } from "../../utils/api/settings";
import { sendSignupCode, verifySignupCode } from "../../utils/api/auth";
import { getLatePaymentPolicy, resetLatePaymentPolicy, updateLatePaymentPolicy } from "../../utils/api/latePayment";
import { acctStatus, days, EVENT_GROUPS, isDirty, payloads, TABS, toState, validate } from "./model";

const Ltr = ({ children }) => (
  <span dir="ltr" className="st-ltr">
    {children}
  </span>
);
const showPhone = (m) => (!m ? "" : m.startsWith("+") ? m : "+965 " + fmtPhone(m));
const apiError = (e, tr, fallbackAr, fallbackEn) => {
  const b = e?.response?.data || {};
  return tr(b.error_ar || b.error || b.detail || fallbackAr, b.error || b.detail || fallbackEn);
};

function Section({ id, title, desc, action, flush, children }) {
  return (
    <section className="st-sec" aria-labelledby={id + "-h"}>
      <header>
        <div className="st-grow">
          <h2 id={id + "-h"}>{title}</h2>
          {desc && <p>{desc}</p>}
        </div>
        {action && <div className="st-sec-act">{action}</div>}
      </header>
      <div className={"st-bd" + (flush ? " flush" : "")}>{children}</div>
    </section>
  );
}

function Tag({ tone, children }) {
  return <span className={"st-tag " + (tone || "")}>{children}</span>;
}

function Loading() {
  return (
    <div className="st-loading" role="status" aria-busy="true">
      <Spin size={28} />
    </div>
  );
}

// ---------- Account ----------

function PhoneModal({ onClose, onDone }) {
  const { tr, dir } = useLang();
  const [step, setStep] = useState("phone");
  const [cc, setCc] = useState("+965");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const full = e164(cc, phone);
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  const send = async () => {
    const pe = phoneError(phone, cc, tr);
    if (pe) return setErr(pe);
    setBusy(true);
    setErr("");
    try {
      await sendSignupCode(full);
      setStep("code");
    } catch (e) {
      setErr(e?.response?.status === 409 ? tr("هذا الرقم مسجّل في حساب آخر", "This number is already registered to another account") : apiError(e, tr, "تعذّر إرسال الرمز", "Couldn't send the code"));
    } finally {
      setBusy(false);
    }
  };
  const verify = async (v) => {
    setBusy(true);
    setErr("");
    try {
      const phoneToken = await verifySignupCode(full, v);
      const data = await changeMobile({ mobile: full, phoneToken });
      onDone(data);
    } catch (e) {
      setErr(e?.response?.status === 400 && !e?.response?.data?.error ? tr("الرمز غير صحيح", "The code is incorrect") : apiError(e, tr, "الرمز غير صحيح", "The code is incorrect"));
      setBusy(false);
    }
  };
  return (
    <div className="st-ov" onClick={onClose}>
      <div className="st-box" role="dialog" aria-modal="true" aria-labelledby="st-ph-title" dir={dir} onClick={(e) => e.stopPropagation()}>
        <div className="st-box-h">
          <h2 id="st-ph-title">{tr("تغيير رقم الهاتف", "Change phone number")}</h2>
          <button type="button" className="st-x" onClick={onClose} aria-label={tr("إغلاق", "Close")}>
            <Svg d={IC.close} size={20} />
          </button>
        </div>
        <div className="st-box-b">
          {step === "phone" ? (
            <>
              <p className="st-box-p">{tr("سنرسل رمز تحقق عبر واتساب إلى الرقم الجديد. ستستخدمه لتسجيل الدخول.", "We'll send a verification code by WhatsApp to the new number. You'll use it to sign in.")}</p>
              <PhoneField
                id="st-new-phone"
                label={tr("رقم الهاتف الجديد", "New phone number")}
                value={phone}
                cc={cc}
                onCc={setCc}
                onChange={(v) => {
                  setPhone(v);
                  setErr("");
                }}
                err={err}
                autoFocus
              />
            </>
          ) : (
            <>
              <p className="st-box-p">
                {tr("أدخل الرمز المرسل إلى", "Enter the code sent to")} <Ltr>{cc + " " + fmtPhone(phone)}</Ltr>
              </p>
              <Otp value={code} onChange={setCode} state={busy ? "checking" : err ? "error" : "idle"} onComplete={verify} autoFocus />
              {err && <Err>{err}</Err>}
            </>
          )}
        </div>
        <div className="st-box-f">
          <Btn variant="gh" onClick={onClose}>
            {tr("إلغاء", "Cancel")}
          </Btn>
          {step === "phone" ? (
            <Btn loading={busy} onClick={send}>
              {tr("إرسال الرمز", "Send code")}
            </Btn>
          ) : (
            <Btn loading={busy} disabled={code.length !== 4} onClick={() => verify(code)}>
              {tr("تأكيد", "Confirm")}
            </Btn>
          )}
        </div>
      </div>
    </div>
  );
}

function AccountTab({ s, set, err, profile, onProfile }) {
  const { tr, en, toggle } = useLang();
  const [phoneOpen, setPhoneOpen] = useState(false);
  const qc = useQueryClient();
  const u = profile.user;
  // TODO(mullak): the design locks name and email (and hides "Change" for the
  // phone) once the account is active, with a note to email brand.email. The
  // backend (rentals/APIs/profile.py) still accepts these edits, so they stay
  // editable until it enforces the lock.
  const setLang = async (next) => {
    if ((next === "en") !== en) toggle();
    try {
      onProfile(await updateProfile({ language: next }));
    } catch (e) {
      /* the interface language still switched */
    }
  };
  const emailChanged = s.email.trim() !== (u.email || "");
  return (
    <>
      <Section id="st-prof" title={tr("الملف الشخصي", "Profile")}>
        <div className="st-g2">
          <Field id="st-name-en" label={tr("الاسم (إنجليزي)", "Name (English)")} err={err.nameEn}>
            <TextInput id="st-name-en" dir="ltr" err={err.nameEn} value={s.nameEn} onChange={(e) => set({ nameEn: e.target.value })} />
          </Field>
          <Field id="st-name-ar" label={tr("الاسم (عربي)", "Name (Arabic)")} err={err.nameAr}>
            <TextInput id="st-name-ar" dir="rtl" err={err.nameAr} value={s.nameAr} onChange={(e) => set({ nameAr: e.target.value })} />
          </Field>
          <Field
            id="st-email"
            label={tr("البريد الإلكتروني", "Email")}
            err={err.email}
            hint={
              u.email_verified && !emailChanged ? (
                <span className="st-ver">
                  <Svg d={IC.check} size={14} sw={2.2} />
                  {tr("تم التحقق", "Verified")}
                </span>
              ) : emailChanged ? (
                tr("سنطلب منك تأكيد البريد الجديد.", "We'll ask you to verify the new email.")
              ) : null
            }
          >
            <TextInput id="st-email" dir="ltr" type="email" err={err.email} value={s.email} onChange={(e) => set({ email: e.target.value })} />
          </Field>
        </div>
        <div className="st-row st-row-top">
          <span className="st-tile">
            <Svg d={IC.phone} />
          </span>
          <div className="st-tx">
            <b>{tr("رقم الهاتف", "Phone number")}</b>
            <span>
              <Ltr>{showPhone(u.mobile)}</Ltr>
            </span>
          </div>
          <button type="button" className="st-link" onClick={() => setPhoneOpen(true)}>
            {tr("تغيير", "Change")}
          </button>
        </div>
      </Section>
      <Section id="st-lang" title={tr("اللغة", "Language")} desc={tr("لغة الواجهة والرسائل المرسلة إليك.", "Language of the interface and messages sent to you.")}>
        <div className="st-chips" role="radiogroup" aria-labelledby="st-lang-h">
          <Radio id="st-l-ar" checked={!en} onChange={() => setLang("ar")} label="العربية" />
          <Radio id="st-l-en" checked={en} onChange={() => setLang("en")} label="English" />
        </div>
      </Section>
      {phoneOpen && (
        <PhoneModal
          onClose={() => setPhoneOpen(false)}
          onDone={(data) => {
            qc.setQueryData(["profile"], data);
            setPhoneOpen(false);
            notify.success(tr("تم تغيير رقم الهاتف", "Phone number changed"));
          }}
        />
      )}
    </>
  );
}

// ---------- Notifications ----------

function NotificationsTab({ s, set, err, ns }) {
  const { tr } = useLang();
  const t = (pair) => tr(pair[0], pair[1]);
  const waReady = !!ns.whatsapp_ready;
  const cols = [
    { k: "app", t: tr("التطبيق", "In-app"), ic: IC.bell, on: true },
    { k: "email", t: tr("البريد", "Email"), ic: IC.mail, on: s.ch.email },
    { k: "wa", t: tr("واتساب", "WhatsApp"), ic: IC.wa, on: waReady && s.ch.wa, soon: !waReady },
  ];
  const tog = (k, i) => set({ ev: { ...s.ev, [k]: s.ev[k].map((v, j) => (j === i ? (v ? 0 : 1) : v)) } });
  const setCh = (k, v) => set({ ch: { ...s.ch, [k]: v } });
  const r = s.rem;
  const setR = (p) => set({ rem: { ...r, ...p } });
  const remLive = r && r.on && ns.can_edit_reminders;
  return (
    <>
      <Section id="st-ch" flush title={tr("طرق الاستلام", "Delivery channels")} desc={tr("أين نرسل تنبيهاتك.", "Where we send your notifications.")}>
        <div className="st-row">
          <span className="st-tile">
            <Svg d={IC.bell} />
          </span>
          <div className="st-tx">
            <b>{tr("داخل التطبيق", "In-app")}</b>
            <span>{tr("تظهر في قائمة التنبيهات أعلى الصفحة.", "Shown in the notifications menu at the top of the page.")}</span>
          </div>
          <Tag tone="ok">{tr("مفعّل دائماً", "Always on")}</Tag>
        </div>
        <div className="st-row">
          <span className="st-tile">
            <Svg d={IC.mail} />
          </span>
          <div className="st-tx">
            <b>{tr("البريد الإلكتروني", "Email")}</b>
            <span>
              <bdi dir="ltr">{ns.email}</bdi>
            </span>
          </div>
          <Switch id="st-ch-email" aria-label={tr("البريد الإلكتروني", "Email")} checked={s.ch.email} onChange={(v) => setCh("email", v)} />
        </div>
        <div className="st-row">
          <span className="st-tile">
            <Svg d={IC.wa} />
          </span>
          <div className="st-tx">
            <b>{tr("واتساب", "WhatsApp")}</b>
            <span>
              <Ltr>{showPhone(ns.mobile)}</Ltr>
            </span>
          </div>
          {waReady ? <Switch id="st-ch-wa" aria-label={tr("واتساب", "WhatsApp")} checked={s.ch.wa} onChange={(v) => setCh("wa", v)} /> : <Tag>{tr("قريباً", "Coming soon")}</Tag>}
        </div>
      </Section>

      <Section id="st-ev" flush title={tr("التنبيهات التي تصلك", "Notifications you receive")} desc={tr("اختر طريقة الاستلام لكل نوع من التنبيهات.", "Choose how you receive each type of notification.")}>
        <div className="st-mx" role="table" aria-labelledby="st-ev-h">
          <div className="st-mx-r st-mx-h" role="row">
            <span role="columnheader" />
            {cols.map((c) => (
              <span key={c.k} role="columnheader" className={"c" + (c.on ? "" : " off")}>
                <Svg d={c.ic} size={18} />
                <span className="l">{c.t}</span>
                {!c.on && <small>{c.soon ? tr("قريباً", "Soon") : tr("موقوف", "Off")}</small>}
              </span>
            ))}
          </div>
          {EVENT_GROUPS.map((g) => (
            <div key={g.g[1]} role="rowgroup" className="st-mx-gr">
              <div className="st-mx-g" role="row">
                <span role="rowheader">{t(g.g)}</span>
              </div>
              {g.rows.map((row) => (
                <div key={row.k} className="st-mx-r" role="row">
                  <div className="st-tx" role="rowheader">
                    <b>{t(row.t)}</b>
                    <span>{t(row.d)}</span>
                    {row.exp && (
                      <span className="st-inl">
                        {tr("نبّهني قبل الانتهاء بـ", "Remind me")}
                        <Select id="st-exp" aria-label={tr("مدة التنبيه قبل انتهاء العقد", "Lead time before contract ends")} value={s.expDays} onChange={(e) => set({ expDays: e.target.value })} options={days([30, 60, 90], tr)} />
                        {tr("", "before it ends")}
                      </span>
                    )}
                    {row.lock && (
                      <span className="st-inl st-lock">
                        <Svg d={IC.lock} size={13} />
                        {tr("التطبيق والبريد مطلوبان لحماية حسابك.", "In-app and email are required to protect your account.")}
                      </span>
                    )}
                  </div>
                  {cols.map((c, i) => {
                    const locked = row.lock && row.lock[i];
                    const soon = c.soon; // WhatsApp isn't sent to managers yet: show it unticked
                    return (
                      <span key={c.k} className="c" role="cell">
                        <Checkbox
                          id={"st-" + row.k + "-" + c.k}
                          aria-label={t(row.t) + " · " + c.t}
                          checked={locked ? true : !soon && !!(s.ev[row.k] || [])[i]}
                          disabled={!!locked || !c.on}
                          onChange={() => tog(row.k, i)}
                        />
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
          ))}
        </div>
      </Section>

      {r && (
        <Section
          id="st-rem"
          title={tr("تذكيرات المستأجرين", "Tenant reminders")}
          desc={ns.can_edit_reminders ? tr("نرسل للمستأجرين تذكيرات تلقائية برابط الدفع.", "We send tenants automatic reminders with the payment link.") : tr("يغيّرها المدير العام للشركة.", "The company's general manager changes these.")}
          action={<Switch id="st-rem-on" aria-label={tr("تذكيرات المستأجرين", "Tenant reminders")} checked={r.on} disabled={!ns.can_edit_reminders} onChange={(v) => setR({ on: v })} />}
        >
          <div className={remLive ? "" : "st-off"} aria-disabled={!remLive}>
            <div className="st-opts">
              <div className="st-opt">
                <Checkbox id="st-rem-before" checked={r.before} onChange={(v) => setR({ before: v })} label={tr("قبل تاريخ الاستحقاق بـ", "Before the due date by")} />
                <Select id="st-rem-bd" aria-label={tr("عدد الأيام قبل الاستحقاق", "Days before due date")} value={r.beforeDays} onChange={(e) => setR({ beforeDays: e.target.value })} options={days([1, 3, 5, 7], tr)} />
              </div>
              <div className="st-opt">
                <Checkbox id="st-rem-due" checked={r.due} onChange={(v) => setR({ due: v })} label={tr("في يوم الاستحقاق", "On the due date")} />
              </div>
              {/* Not in the Warba design (it shows only "before" and "on the due date"), kept because the API still has it. */}
              <div className="st-opt">
                <Checkbox id="st-rem-after" checked={r.after} onChange={(v) => setR({ after: v })} label={tr("بعد التأخر، كل", "When overdue, every")} />
                <Select id="st-rem-ad" aria-label={tr("تكرار التذكير بعد التأخر", "Overdue reminder frequency")} value={r.afterDays} onChange={(e) => setR({ afterDays: e.target.value })} options={days([1, 3, 7], tr)} />
                <span className="st-opt-t">{tr("حتى السداد", "until paid")}</span>
              </div>
            </div>
            {/* The design says "The way chosen in each tenant's contract"; the API still keeps company-wide channels, so they stay editable here. */}
            <div className="st-sub st-sub-gap">
              <b>{tr("تُرسل إلى المستأجر عبر", "Sent to the tenant by")}</b>
              <div className="st-chips">
                <Checkbox id="st-rem-wa" checked={r.wa} onChange={(v) => setR({ wa: v })} label={tr("واتساب", "WhatsApp")} />
                <Checkbox id="st-rem-sms" checked={r.sms} onChange={(v) => setR({ sms: v })} label={tr("رسالة نصية", "SMS")} />
                <Checkbox id="st-rem-em" checked={r.email} onChange={(v) => setR({ email: v })} label={tr("البريد الإلكتروني", "Email")} />
              </div>
              {err.rem && <span className="st-err">{err.rem}</span>}
            </div>
          </div>
        </Section>
      )}
    </>
  );
}

// ---------- Security ----------

function SecurityTab({ toast }) {
  const { tr } = useLang();
  const [pw, setPw] = useState({ cur: "", nw: "" });
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const save = async () => {
    const e = {};
    if (!pw.cur) e.cur = tr("أدخل كلمة المرور الحالية", "Enter your current password");
    if (!passOk(pw.nw)) e.nw = tr("كلمة المرور الجديدة لا تستوفي الشروط", "The new password doesn't meet the requirements");
    setErr(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      await changePassword({ currentPassword: pw.cur, newPassword: pw.nw });
      setPw({ cur: "", nw: "" });
      toast(tr("تم تغيير كلمة المرور", "Password changed"));
    } catch (ex) {
      const b = ex?.response?.data || {};
      if (b.current_password) setErr({ cur: tr("كلمة المرور الحالية غير صحيحة", "The current password is incorrect") });
      else if (b.new_password) setErr({ nw: [].concat(b.new_password).join(" ") });
      else notify.error(apiError(ex, tr, "تعذّر تغيير كلمة المرور", "Couldn't change the password"));
    } finally {
      setBusy(false);
    }
  };
  const showLbl = tr("إظهار كلمة المرور", "Show password");
  return (
    <Section id="st-pw" title={tr("كلمة المرور", "Password")}>
      <div className="st-pw">
        <Field id="st-pw-cur" label={tr("كلمة المرور الحالية", "Current password")} err={err.cur}>
          <PassInput
            id="st-pw-cur"
            err={err.cur}
            value={pw.cur}
            showLabel={showLbl}
            onChange={(v) => {
              setPw({ ...pw, cur: v });
              setErr({ ...err, cur: "" });
            }}
          />
        </Field>
        <Field id="st-pw-new" label={tr("كلمة المرور الجديدة", "New password")} err={err.nw} style={{ gap: 8 }}>
          <PassInput
            id="st-pw-new"
            err={err.nw}
            value={pw.nw}
            autoComplete="new-password"
            showLabel={showLbl}
            onChange={(v) => {
              setPw({ ...pw, nw: v });
              setErr({ ...err, nw: "" });
            }}
          />
        </Field>
        <Rules value={pw.nw} tr={tr} />
        <div>
          <Btn loading={busy} onClick={save}>
            {tr("تغيير كلمة المرور", "Change password")}
          </Btn>
        </div>
      </div>
    </Section>
  );
}

// ---------- Overdue follow-up policy (late payment) ----------

function LateTab({ toast }) {
  const { tr } = useLang();
  const qc = useQueryClient();
  const { data: p, isLoading, isError, refetch } = useQuery(["latePaymentPolicy"], getLatePaymentPolicy, { retry: false });
  const [v, setV] = useState(null);
  const [busy, setBusy] = useState("");
  useEffect(() => {
    if (p) setV({ on: !!p.auto_block_enabled, day: String(p.auto_block_day || 20) });
  }, [p]);
  if (isError)
    return (
      <div className="st-sec st-empty" role="alert">
        <span>{tr("تعذّر تحميل سياسة متابعة المتأخرات.", "Couldn't load the overdue follow-up policy.")}</span>
        <Btn variant="out" onClick={() => refetch()}>
          {tr("إعادة المحاولة", "Try again")}
        </Btn>
      </div>
    );
  if (isLoading || !v) return <Loading />;
  const def = p.default || {};
  const changed = v.on !== !!p.auto_block_enabled || v.day !== String(p.auto_block_day);
  const run = async (kind, fn) => {
    setBusy(kind);
    try {
      qc.setQueryData(["latePaymentPolicy"], await fn());
      toast(kind === "reset" ? tr("تُطبَّق الآن الإعدادات الافتراضية", "The default now applies") : tr("تم حفظ سياسة متابعة المتأخرات", "Overdue follow-up policy saved"));
    } catch (e) {
      notify.error(apiError(e, tr, "تعذّر الحفظ", "Couldn't save"));
    } finally {
      setBusy("");
    }
  };
  const dayOpts = Array.from({ length: 28 }, (_, i) => ({ value: String(i + 1), label: tr("يوم ", "Day ") + (i + 1) }));
  const title = tr("إيقاف العقود المتأخرة تلقائياً", "Auto-block overdue contracts");
  return (
    <Section
      id="st-late"
      title={title}
      desc={tr(
        "يُوقف العقد ورابط الدفع عندما يبقى على المستأجر مبلغ متأخر في هذا اليوم من الشهر، ويُرسل إليك تقرير بالمستأجرين الذين يحتاجون متابعة.",
        "On this day of the month, contracts with an overdue balance are blocked along with their payment link, and you get a report of the tenants who need follow-up."
      )}
      action={<Switch id="st-late-on" aria-label={title} checked={v.on} onChange={(on) => setV({ ...v, on })} />}
    >
      <div className={v.on ? "" : "st-off"}>
        <div className="st-opt">
          <span className="st-opt-t">{tr("إيقاف العقود في", "Block contracts on")}</span>
          <Select id="st-late-day" aria-label={tr("يوم الإيقاف", "Block day")} value={v.day} onChange={(e) => setV({ ...v, day: e.target.value })} options={dayOpts} />
          <span className="st-opt-t">{tr("من كل شهر", "of each month")}</span>
        </div>
      </div>
      <div className="st-sub">
        <span className="st-note">
          {p.uses_default
            ? tr("تستخدم الإعداد الافتراضي: ", "You're using the default: ") + (def.auto_block_enabled ? tr("الإيقاف في يوم ", "block on day ") + def.auto_block_day : tr("بدون إيقاف تلقائي", "no auto-block"))
            : tr("لديك إعداد خاص بحسابك.", "Your account has its own setting.")}
        </span>
        <div className="st-acts">
          <Btn loading={busy === "save"} disabled={!changed && !p.uses_default} onClick={() => run("save", () => updateLatePaymentPolicy({ auto_block_enabled: v.on, auto_block_day: Number(v.day) }))}>
            {tr("حفظ", "Save")}
          </Btn>
          {!p.uses_default && (
            <Btn variant="out" loading={busy === "reset"} onClick={() => run("reset", resetLatePaymentPolicy)}>
              {tr("استخدام الافتراضي", "Use the default")}
            </Btn>
          )}
        </div>
      </div>
    </Section>
  );
}

// ---------- Page ----------

function SettingsView() {
  const { tr, en, dir, lang } = useLang();
  const { tab: raw } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: profile, isLoading: pl, error: pe } = useQuery(["profile"], getProfile, { retry: false });
  const { data: ns, isLoading: nl } = useQuery(["notificationSettings"], getNotificationSettings, { retry: false });
  const hasCompany = !!profile?.company;
  const status = acctStatus(profile?.onboarding);
  const tabs = useMemo(
    () =>
      [
        ["account", tr("الحساب", "Account"), IC.person],
        hasCompany && [
          "activation",
          tr("تفعيل الحساب", "Account activation"),
          IC.check,
          status && (status === "active" ? [tr("مفعّل", "Active"), "ok"] : status === "sent" ? [tr("قيد المراجعة", "In review"), "warn"] : [tr("غير مكتمل", "Incomplete"), "warn"]),
        ],
        ["notifications", tr("التنبيهات", "Notifications"), IC.bell],
        ["security", tr("الأمان", "Security"), IC.lock],
        hasCompany && ["late-payment", tr("سياسة متابعة المتأخرات", "Overdue follow-up policy"), IC.clock],
      ].filter(Boolean),
    [tr, hasCompany, status]
  );
  const sec = TABS.includes(raw) ? raw : "account";

  const saved = useMemo(() => (profile && ns ? toState(profile, ns) : null), [profile, ns]);
  const [s, setS] = useState(null);
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const timer = useRef(null);
  useEffect(() => {
    if (saved && !s) setS(saved);
  }, [saved, s]);
  useEffect(() => {
    document.title = tr("الإعدادات · " + brand.name.ar, "Settings · " + brand.name.en);
  }, [tr]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const toast = (m) => {
    setMsg(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(""), 2600);
  };
  const set = (p) => {
    setS((o) => ({ ...o, ...p }));
    setErr({});
  };
  const dirty = !!(s && saved && isDirty(s, saved));

  const save = async () => {
    const e = validate(s, tr);
    setErr(e);
    if (Object.keys(e).length) {
      if ((e.nameEn || e.nameAr || e.email) && sec !== "account") navigate("/settings/account");
      return;
    }
    const { profile: pp, settings: sp } = payloads(s, saved);
    setBusy(true);
    try {
      const [p2, n2] = await Promise.all([pp ? updateProfile(pp) : null, sp ? updateNotificationSettings(sp) : null]);
      const nextProfile = p2 || profile;
      const nextNs = n2 || ns;
      if (p2) qc.setQueryData(["profile"], p2);
      if (n2) qc.setQueryData(["notificationSettings"], n2);
      setS(toState(nextProfile, nextNs));
      toast(tr("تم حفظ الإعدادات", "Settings saved"));
    } catch (ex) {
      const b = ex?.response?.data || {};
      if (b.email) setErr({ email: tr("هذا البريد مستخدم في حساب آخر", "This email is already used by another account") });
      else if (b["reminders.channels"]) setErr({ rem: tr("اختر طريقة واحدة على الأقل لإرسال التذكير", "Choose at least one way to send reminders") });
      else notify.error(apiError(ex, tr, "تعذّر حفظ الإعدادات", "Couldn't save the settings"));
    } finally {
      setBusy(false);
    }
  };

  if (raw && !TABS.includes(raw)) return <Navigate to="/settings/account" replace />;

  let panel;
  if (pl || nl || !s)
    panel = pe ? (
      <div className="st-sec st-empty" role="alert">
        {tr("تعذّر تحميل الإعدادات.", "Couldn't load the settings.")}
      </div>
    ) : (
      <Loading />
    );
  else if (sec === "account") panel = <AccountTab s={s} set={set} err={err} profile={profile} onProfile={(d) => qc.setQueryData(["profile"], d)} />;
  else if (sec === "activation") panel = hasCompany ? <ActivationView embed /> : <Navigate to="/settings/account" replace />;
  else if (sec === "notifications") panel = <NotificationsTab s={s} set={set} err={err} ns={ns} />;
  else if (sec === "security") panel = <SecurityTab toast={toast} />;
  else panel = hasCompany ? <LateTab toast={toast} /> : <Navigate to="/settings/account" replace />;

  return (
    <div className="au-root acp stp" dir={dir} lang={lang}>
      <main className={"st-main" + (dirty ? " has-bar" : "")}>
        <nav className="st-crumbs" aria-label={tr("مسار التنقل", "Breadcrumb")}>
          <Link to="/">{tr("الرئيسية", "Home")}</Link>
          <span aria-hidden="true" className="st-crumb-sep">
            <Svg d={en ? IC.chevR : IC.chevL} size={15} />
          </span>
          <span aria-current="page">{tr("الإعدادات", "Settings")}</span>
        </nav>
        <h1 className="st-h1">{tr("الإعدادات", "Settings")}</h1>
        <div className="st-grid">
          <nav className="st-side" aria-label={tr("أقسام الإعدادات", "Settings sections")}>
            {tabs.map(([k, l, ic, tag]) => (
              <button
                key={k}
                type="button"
                className="st-tab"
                aria-current={sec === k ? "page" : undefined}
                onClick={() => {
                  navigate("/settings/" + k);
                  window.scrollTo({ top: 0 });
                }}
              >
                <Svg d={ic} size={18} style={{ flex: "none" }} />
                <span className="st-grow">{l}</span>
                {tag && <Tag tone={tag[1]}>{tag[0]}</Tag>}
              </button>
            ))}
          </nav>
          <div className={"st-panel" + (sec === "activation" ? " act" : "")} data-screen-label={sec}>
            {panel}
          </div>
        </div>
      </main>
      {dirty ? (
        <div className="st-bar" role="region" aria-label={tr("تغييرات غير محفوظة", "Unsaved changes")}>
          <span>{tr("لديك تغييرات غير محفوظة", "You have unsaved changes")}</span>
          <button
            type="button"
            className="st-bar-gh"
            onClick={() => {
              setS(saved);
              setErr({});
            }}
          >
            {tr("تجاهل", "Discard")}
          </button>
          <button type="button" className="st-bar-save" disabled={busy} aria-busy={busy || undefined} onClick={save}>
            {busy && <span className="st-spin" aria-hidden="true" />}
            {tr("حفظ التغييرات", "Save changes")}
          </button>
        </div>
      ) : msg ? (
        <div className="st-toast" role="status">
          <Svg d={IC.check} size={18} sw={2.2} stroke="#BD9A5F" />
          {msg}
        </div>
      ) : null}
    </div>
  );
}

export default function SettingsPage() {
  const outer = useLang();
  if (outer) return <SettingsView />;
  return (
    <LangProvider>
      <SettingsView />
    </LangProvider>
  );
}
