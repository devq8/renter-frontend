// Tenant registration from a company's invite link: /signup/tenant/:uid.
// Design: ../mullak_frontend_web/src/design/mullak/TenantRegister.dc.html (wrappers TenantSignup / TenantSignupAr):
// six steps (type, name, WhatsApp code, account, ID and address, documents), a review,
// then a done screen; plus the invite-link states (checking, invalid or expired).
// Rules and the request are in ./model.js.
import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import "../../../assets/warba/tokens.css";
import "../flow/auth.css";
import "./register.css";
import { Spinner } from "../flow/ds";
import { LangProvider, useLang } from "../flow/lang";
import { Countdown, Err, Ltr, Otp } from "../flow/parts";
import { getManagerName, sendOTPCode, verifyOTPCode } from "../../../utils/api/utils";
import { addTenant } from "../../../utils/api/tenants";
import { notify } from "../../../utils/toast/notify";
import brand from "../../../config/brand";
import { logoReverse } from "../../../assets/warba/logos";
import {
  EMPTY,
  LAST,
  MAX_FILES,
  RESEND_SECONDS,
  STEPS,
  addFiles,
  fileSize,
  managerName,
  onlyDigits,
  sendCodeError,
  signupError,
  needsReverify,
  signupForm,
  stepValid,
  validate,
} from "./model";

// Stroke icons from the design (24×24 paths).
const P = {
  globe: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z",
  person: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  building: "M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18zM6 12H4a2 2 0 0 0-2 2v8h4M18 9h2a2 2 0 0 1 2 2v11h-4M10 6h4M10 10h4M10 14h4M10 18h4",
  doc: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8",
  img: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM21 15l-5-5L5 21",
  check: "M20 6L9 17l-5-5",
  checkCircle: "M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4L12 14.01l-3-3",
  lock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4",
  chat: "M3 21l1.65-4.95A9 9 0 1 1 8 19.5z",
  upload: "M16 16l-4-4-4 4M12 12v9M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3",
  warn: "M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01",
  close: "M18 6L6 18M6 6l12 12",
  pencil: "M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z",
  linkOff: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71M2 2l20 20",
  eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  eyeOff: "M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M14.12 14.12a3 3 0 1 1-4.24-4.24M1 1l22 22",
  arrowL: "M19 12H5M12 19l-7-7 7-7",
  arrowR: "M5 12h14M12 5l7 7-7 7",
};

export function Ico({ d, size = 18, width = 2, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={P[d] || d} />
    </svg>
  );
}

// A labelled input in the design's 48px box, with its hint or error underneath.
function TextField({ id, label, hint, err, prefix, suffix, ok, optional, className, ...input }) {
  const { tr } = useLang();
  return (
    <div className={"tr-fld" + (className ? " " + className : "")}>
      <label className="tr-lbl" htmlFor={id}>
        {label}
      </label>
      <div className={"tr-in" + (err ? " err" : "") + (ok ? " ok" : "") + (input.disabled ? " dis" : "")} dir={input.dir === "ltr" ? "ltr" : undefined}>
        {prefix}
        <input id={id} aria-invalid={err ? true : undefined} {...input} />
        {optional && <span className="tr-opt">{tr("اختياري", "Optional")}</span>}
        {suffix}
      </div>
      {err ? <Err>{err}</Err> : hint ? <span className="tr-hint">{hint}</span> : null}
    </div>
  );
}

function PassInput({ id, label, value, onChange, onBlur, err, hint }) {
  const { tr } = useLang();
  const [show, setShow] = React.useState(false);
  return (
    <TextField
      id={id}
      label={label}
      type={show ? "text" : "password"}
      dir="ltr"
      autoComplete="new-password"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      err={err}
      hint={hint}
      suffix={
        <button type="button" className="tr-x" aria-label={show ? tr("إخفاء كلمة المرور", "Hide password") : tr("إظهار كلمة المرور", "Show password")} aria-pressed={show} onClick={() => setShow(!show)}>
          <Ico d={show ? "eyeOff" : "eye"} />
        </button>
      }
    />
  );
}

function LangToggle() {
  const { en, toggle } = useLang();
  return (
    <button type="button" className="tr-lang" onClick={toggle} lang={en ? "ar" : "en"}>
      <Ico d="globe" />
      <span>{en ? "العربية" : "English"}</span>
    </button>
  );
}

function Steps({ step, max, done, onGo, busy }) {
  const { tr } = useLang();
  const pct = step < LAST ? Math.round((step / (LAST - 1)) * 100) : 100;
  const stepTxt = step < LAST ? tr(`الخطوة ${step} من ${LAST - 1}`, `Step ${step} of ${LAST - 1}`) : tr("الخطوة الأخيرة", "Final step");
  return (
    <>
      <div className="tr-mbar">
        <div className="tr-mbar-r">
          <b>{stepTxt}</b>
          <span>{tr(...STEPS[step - 1].short)}</span>
        </div>
        <div className="tr-bar" role="progressbar" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100" aria-label={tr("التقدم", "Progress")}>
          <div style={{ width: pct + "%" }} />
        </div>
      </div>
      <ol className="tr-stp" aria-label={tr("خطوات التسجيل", "Registration steps")}>
        {STEPS.map((s, i) => {
          const n = i + 1;
          const cur = n === step;
          const isDone = !cur && n <= max && done(n);
          return (
            <li key={n} className={(cur ? "cur" : "") + (isDone ? " done" : "")}>
              <button type="button" className="tr-stpb" disabled={!isDone || busy} aria-current={cur ? "step" : undefined} onClick={() => onGo(n)}>
                <span className="tr-stp-b num">{isDone ? <Ico d="check" width={3} /> : n}</span>
                <span className="tr-stp-l">{tr(...s.short)}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </>
  );
}

function Skeleton() {
  const { tr } = useLang();
  return (
    <div className="tr-skel" aria-busy="true" aria-label={tr("جارٍ التحقق من رابط الدعوة", "Checking the invite link")}>
      <div className="tr-skel-r">
        <div className="tr-sk tr-sk-av" />
        <div className="tr-sk" style={{ width: 260, height: 14 }} />
      </div>
      <div className="tr-sk" style={{ width: 140, height: 12 }} />
      <div className="tr-sk" style={{ height: 6 }} />
      <div className="tr-card tr-skel-c">
        <div className="tr-sk" style={{ width: 220, height: 22 }} />
        <div className="tr-sk" style={{ width: "70%", height: 14 }} />
        <div className="tr-g2">
          <div className="tr-sk" style={{ height: 120 }} />
          <div className="tr-sk" style={{ height: 120 }} />
        </div>
        <div className="tr-skel-e">
          <div className="tr-sk tr-sk-btn" />
        </div>
      </div>
    </div>
  );
}

function Message({ tone, icon, title, text, children, role }) {
  return (
    <div className="tr-done" role={role}>
      <span className={"tr-done-ic " + tone}>
        <Ico d={icon} size={40} />
      </span>
      <h1 className="tr-h1">{title}</h1>
      {text && <p>{text}</p>}
      {children}
    </div>
  );
}

// The checklist above the upload box (design step 6). Copy only: the backend takes the files as one list.
function DocList({ company }) {
  const { tr } = useLang();
  const list = company
    ? [
        [tr("الرخصة التجارية", "Commercial license"), 1],
        [tr("شهادة السجل التجاري", "Commercial registration certificate"), 1],
        [tr("شهادة اعتماد التوقيع", "Authorized signatory certificate"), 1],
        [tr("البطاقة المدنية للمفوّض بالتوقيع", "Civil ID of the authorized signatory"), 1],
        [tr("عقد التأسيس (إن وُجد)", "Articles of association (if any)"), 0],
      ]
    : [
        [tr("البطاقة المدنية (الوجهان)", "Civil ID (front and back)"), 1],
        [tr("جواز السفر", "Passport"), 1],
        [tr("عقد الزواج (للمتزوجين)", "Marriage certificate (if married)"), 0],
        [tr("البطاقات المدنية لأفراد العائلة", "Civil IDs of family members"), 0],
      ];
  return (
    <div className="tr-docs">
      <p className="tr-help">{company ? tr("ارفع مستندات الشركة التالية.", "Upload these company documents.") : tr("ارفع هذه المستندات لك ولعائلتك (الزوجة والأبناء).", "Upload these documents for you and your family (wife and children).")}</p>
      <ul className="tr-g2 tr-docl">
        {list.map(([t, req]) => (
          <li key={t}>
            <Ico d={company ? "building" : "doc"} size={16} />
            <span>{t}</span>
            <em className={req ? "req" : ""}>{req ? tr("مطلوب", "Required") : tr("إن وُجد", "If any")}</em>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Register() {
  const { tr, en } = useLang();
  const { uid } = useParams();
  const navigate = useNavigate();

  const invite = useQuery(["tenant-invite", uid], () => getManagerName(uid).then((r) => r.data), {
    enabled: !!uid,
    retry: false,
    refetchOnWindowFocus: false,
  });

  const [step, setStep] = React.useState(1);
  const [max, setMax] = React.useState(1);
  const [d, setD] = React.useState(EMPTY);
  const [touched, setTouched] = React.useState({});
  const [files, setFiles] = React.useState([]);
  const [fileErrors, setFileErrors] = React.useState([]);
  const [over, setOver] = React.useState(false);
  const [resendAt, setResendAt] = React.useState(0); // countdown restarts when this changes
  const [busy, setBusy] = React.useState(false);
  const [submitError, setSubmitError] = React.useState("");
  const [done, setDone] = React.useState(false);
  const fileRef = React.useRef(null);
  const topRef = React.useRef(null);

  const up = (o) => setD((s) => ({ ...s, ...(typeof o === "function" ? o(s) : o) }));
  const touch = (k) => () => setTouched((s) => ({ ...s, [k]: true }));
  const E = validate(d, tr);
  const err = (k) => (touched[k] && E[k] ? E[k] : undefined);
  const valid = (n) => stepValid(n, d, E, files);

  const goto = (n) => {
    setStep(n);
    setMax((x) => Math.max(x, n));
    setSubmitError("");
    if (topRef.current) topRef.current.scrollIntoView({ block: "start" });
  };
  const next = () => valid(step) && goto(step + 1);

  // ---------- WhatsApp code ----------
  const phone = "+965" + d.wa;
  const send = async () => {
    if (E.wa) return setTouched((s) => ({ ...s, wa: true }));
    up({ otp: "sending" });
    try {
      await sendOTPCode(phone);
      up({ otp: "sent", code: "" });
      setResendAt(Date.now());
      notify.success(tr("تم إرسال الرمز. يرجى التحقق من واتساب.", "Code sent. Please check your WhatsApp."));
    } catch (e) {
      up({ otp: "idle" });
      notify.error(tr("لم يتم إرسال الرمز", "Code not sent"), sendCodeError(e, tr, en));
    }
  };
  const verify = async (code) => {
    up({ otp: "checking" });
    try {
      const res = await verifyOTPCode({ phone, code });
      up({ otp: "verified", phoneToken: (res.data && res.data.phone_token) || "" });
    } catch (e) {
      if (e.response && e.response.status === 429) notify.error(tr("طلبات كثيرة", "Too many attempts"), tr("حاول مرة أخرى بعد 3 دقائق.", "Please try again in 3 minutes."));
      up({ otp: "error" });
    }
  };
  const changeNumber = () => up({ otp: "idle", code: "", phoneToken: "" });

  // ---------- files ----------
  const pick = (list) => {
    const r = addFiles(files, list, tr);
    setFiles(r.files);
    setFileErrors(r.errors);
  };

  // ---------- register ----------
  const register = async () => {
    setBusy(true);
    setSubmitError("");
    try {
      await addTenant(signupForm(d, files), uid);
      setDone(true);
      if (topRef.current) topRef.current.scrollIntoView({ block: "start" });
    } catch (e) {
      if (needsReverify(e)) {
        // The code check expired (30 min) or didn't match: verify the number again.
        up({ otp: "idle", code: "", phoneToken: "" });
        goto(3);
        notify.warning(
          tr("أكّد رقمك مرة أخرى", "Verify your number again"),
          tr("انتهت صلاحية تأكيد رقم واتساب. أرسل رمزاً جديداً، ثم أكمل التسجيل.", "Your WhatsApp verification expired. Send a new code, then finish registering.")
        );
        return;
      }
      setSubmitError(signupError(e, tr, en));
    } finally {
      setBusy(false);
    }
  };

  const who = managerName(invite.data, en);
  const company = d.type === "company";

  let content;
  if (!uid || invite.isError) {
    content = (
      <Message
        role="alert"
        tone="warn"
        icon="linkOff"
        title={tr("رابط الدعوة غير صالح أو منتهي الصلاحية", "This invite link is invalid or has expired")}
        text={tr("اطلب من مدير العقار إرسال رابط تسجيل جديد إليك.", "Ask your property manager to send you a new registration link.")}
      />
    );
  } else if (invite.isLoading) {
    content = <Skeleton />;
  } else if (done) {
    // The design's button reads "Go to home"; the tenant isn't signed in after registering,
    // so it keeps leading to sign-in.
    content = (
      <Message
        role="status"
        tone="ok"
        icon="checkCircle"
        title={tr("تم إرسال معلوماتك بنجاح.", "Your information has been submitted successfully.")}
        text={tr("يمكنك الآن تسجيل الدخول برقم واتساب وكلمة المرور.", "You can now sign in with your WhatsApp number and password.")}
      >
        <button type="button" className="tr-btn primary tr-done-btn" onClick={() => navigate("/signin")}>
          {tr("تسجيل الدخول", "Sign in")}
        </button>
      </Message>
    );
  } else {
    let body;
    if (step === 1) {
      const TYPES = [
        ["individual", "person", tr("فرد", "Individual"), tr("تستأجر لنفسك ولعائلتك.", "You are renting for yourself and your family.")],
        ["company", "building", tr("شركة", "Company"), tr("تستأجر باسم شركة.", "You are renting under a company name.")],
      ];
      body = (
        <div className="tr-f">
          <div className="tr-g2 tr-g12" role="radiogroup" aria-label={tr("نوع المستأجر", "Tenant type")}>
            {TYPES.map(([k, ic, t1, t2]) => (
              <label key={k} className={"tr-choice" + (d.type === k ? " on" : "")}>
                <span className="tr-choice-ic">
                  <Ico d={ic} size={22} width={1.8} />
                </span>
                <span className="tr-choice-t">
                  <b>{t1}</b>
                  <small>{t2}</small>
                </span>
                <input type="radio" name="ttype" value={k} checked={d.type === k} onChange={() => up({ type: k })} />
                <span className="tr-radio" aria-hidden="true" />
              </label>
            ))}
          </div>
          {company && (
            <div className="tr-g2 tr-rise">
              <TextField id="r-coEn" label={tr("اسم الشركة بالإنجليزية", "Company name in English")} value={d.coEn} onChange={(e) => up({ coEn: e.target.value })} onBlur={touch("coEn")} err={err("coEn")} hint={tr("سيظهر هذا الاسم في جميع الإيصالات", "This will be shown in all receipts")} dir="ltr" lang="en" aria-required />
              <TextField id="r-coAr" label={tr("اسم الشركة بالعربية", "Company name in Arabic")} value={d.coAr} onChange={(e) => up({ coAr: e.target.value })} onBlur={touch("coAr")} err={err("coAr")} hint={tr("سيظهر هذا الاسم في جميع الإيصالات", "This will be shown in all receipts")} dir="rtl" lang="ar" aria-required />
            </div>
          )}
        </div>
      );
    } else if (step === 2) {
      const nameHint = tr("كما هو مكتوب في البطاقة المدنية", "As written in your Civil ID");
      body = (
        <div className="tr-g2">
          <TextField id="r-nameEn" label={tr("الاسم بالإنجليزية", "English name")} autoComplete="name" value={d.nameEn} onChange={(e) => up({ nameEn: e.target.value })} onBlur={touch("nameEn")} err={err("nameEn")} hint={nameHint} dir="ltr" lang="en" aria-required />
          <TextField id="r-nameAr" label={tr("الاسم بالعربية", "Arabic name")} value={d.nameAr} onChange={(e) => up({ nameAr: e.target.value })} onBlur={touch("nameAr")} err={err("nameAr")} hint={nameHint} dir="rtl" lang="ar" aria-required />
        </div>
      );
    } else if (step === 3) {
      const locked = d.otp === "verified";
      const sentish = ["sent", "checking", "error"].includes(d.otp);
      body = (
        <div className="tr-f tr-narrow">
          <div className="tr-fld">
            <label className="tr-lbl" htmlFor="r-wa">
              {tr("رقم واتساب", "WhatsApp number")}
            </label>
            <div className="tr-wa">
              <div className={"tr-in" + (!locked && err("wa") ? " err" : "") + (locked ? " ok" : "")} dir="ltr">
                <span className="tr-cc">
                  <span className="tr-flag" aria-hidden="true" />
                  <span className="num">+965</span>
                </span>
                <input
                  id="r-wa"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  placeholder="9876 5432"
                  aria-required
                  aria-invalid={!locked && err("wa") ? true : undefined}
                  value={d.wa}
                  disabled={locked || sentish || d.otp === "sending"}
                  onChange={(e) => up({ wa: onlyDigits(e.target.value, 8) })}
                  onBlur={touch("wa")}
                />
                {locked && <Ico d="lock" size={16} className="tr-lock" />}
              </div>
              {!locked && !sentish && (
                <button type="button" className="tr-btn primary tr-send" onClick={send} disabled={d.otp === "sending"}>
                  {d.otp === "sending" ? <Spinner size={18} color="#FFFFFF" /> : <Ico d="chat" />}
                  {d.otp === "sending" ? tr("جارٍ الإرسال…", "Sending…") : tr("إرسال الرمز", "Send code")}
                </button>
              )}
              {sentish && (
                <Countdown
                  key={resendAt}
                  from={RESEND_SECONDS}
                  wait={(t) => (
                    <button type="button" className="tr-btn primary tr-send" disabled aria-disabled="true">
                      <Ico d="chat" />
                      {tr("إعادة الإرسال", "Resend")} <Ltr>{t}</Ltr>
                    </button>
                  )}
                  done={
                    <button type="button" className="tr-btn primary tr-send" onClick={send} disabled={d.otp === "checking"}>
                      <Ico d="chat" />
                      {tr("إعادة إرسال الرمز", "Resend code")}
                    </button>
                  }
                />
              )}
            </div>
            {!locked && (err("wa") ? <Err>{err("wa")}</Err> : <span className="tr-hint">{tr("سنرسل رمزاً من 4 أرقام إلى هذا الرقم عبر واتساب", "We'll send a 4-digit code to this number on WhatsApp")}</span>)}
          </div>
          {sentish && (
            <div className="tr-otp-w">
              <span className="tr-lbl" id="otp-l">
                {tr("أدخل الرمز المكوّن من 4 أرقام المرسل إلى", "Enter the 4-digit code sent to")} <Ltr>+965 {d.wa}</Ltr>
              </span>
              <Otp
                value={d.code}
                state={d.otp === "error" ? "error" : undefined}
                shake={d.otp === "error"}
                disabled={d.otp === "checking"}
                autoFocus
                onChange={(code) => up({ code, otp: d.otp === "error" ? "sent" : d.otp })}
                onComplete={verify}
              />
              <div className={"tr-otp-s" + (d.otp === "error" ? " err" : "")} aria-live="polite">
                {d.otp === "checking" && (
                  <>
                    <Spinner size={16} />
                    {tr("جارٍ التحقق من الرمز…", "Checking the code…")}
                  </>
                )}
                {d.otp === "error" && (
                  <>
                    <Ico d="warn" size={16} />
                    {tr("فشل التحقق. يرجى المحاولة مرة أخرى.", "Verification failed. Please try again.")}
                  </>
                )}
              </div>
              <button type="button" className="tr-link" onClick={changeNumber} disabled={d.otp === "checking"}>
                {tr("تغيير الرقم", "Change number")}
              </button>
            </div>
          )}
          {locked && (
            <div className="tr-verified" role="status">
              <Ico d="checkCircle" size={20} />
              {tr("تم تأكيد الرقم", "Number verified")}
            </div>
          )}
        </div>
      );
    } else if (step === 4) {
      body = (
        <div className="tr-g2">
          <TextField className="tr-full" id="r-email" label={tr("البريد الإلكتروني", "Email")} type="email" dir="ltr" autoComplete="email" value={d.email} onChange={(e) => up({ email: e.target.value.trim() })} onBlur={touch("email")} err={err("email")} aria-required />
          <PassInput id="r-pw" label={tr("كلمة المرور", "Password")} value={d.pw} onChange={(v) => up({ pw: v })} onBlur={touch("pw")} err={err("pw")} hint={tr("8 أحرف على الأقل", "At least 8 characters")} />
          <PassInput id="r-pw2" label={tr("تأكيد كلمة المرور", "Confirm password")} value={d.pw2} onChange={(v) => up({ pw2: v })} onBlur={touch("pw2")} err={err("pw2")} />
        </div>
      );
    } else if (step === 5) {
      // TODO(mullak): the design also asks for nationality and splits address and sponsor
      // into English and Arabic; the backend (TenantCreateSerializer) has one address,
      // one sponsor and no nationality field, so those stay single fields here.
      body = (
        <div className="tr-g2">
          <TextField className="tr-full" id="r-civ" label={tr("الرقم المدني", "Civil ID")} inputMode="numeric" dir="ltr" value={d.civilId} onChange={(e) => up({ civilId: onlyDigits(e.target.value, 12) })} onBlur={touch("civilId")} err={err("civilId")} hint={tr("12 رقماً", "12 digits")} aria-required />
          <TextField className="tr-full" id="r-adr" label={tr("العنوان", "Address")} value={d.address} onChange={(e) => up({ address: e.target.value })} onBlur={touch("address")} err={err("address")} hint={tr("مثال: خيطان - قطعة 9 - شارع 25 - مبنى 13", "e.g. Khaitan - Block 9 - Street 25 - Building 13")} aria-required />
          <TextField id="r-sp" label={tr("الكفيل", "Sponsor")} optional value={d.sponsor} onChange={(e) => up({ sponsor: e.target.value })} />
          <TextField id="r-paci" label={tr("الرقم الآلي (PACI)", "PACI")} optional inputMode="numeric" dir="ltr" value={d.paci} onChange={(e) => up({ paci: onlyDigits(e.target.value, 12) })} />
        </div>
      );
    } else if (step === 6) {
      const browse = () => fileRef.current && fileRef.current.click();
      body = (
        <div className="tr-f">
          <DocList company={company} />
          <button
            type="button"
            className={"tr-drop" + (over ? " over" : "")}
            onClick={browse}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setOver(false);
              pick(e.dataTransfer.files);
            }}
          >
            <span className="tr-drop-ic">
              <Ico d="upload" size={24} />
            </span>
            <span className="tr-drop-t">
              {tr("اسحب الملفات وأفلتها هنا، أو ", "Drag and drop files here, or ")}
              <b>{tr("تصفّح", "browse")}</b>
            </span>
            <small>{tr("JPG أو PNG أو PDF · حتى 10 ملفات · 5 ميغابايت كحد أقصى لكل ملف", "JPG, PNG or PDF · up to 10 files · max 5 MB each")}</small>
          </button>
          <input
            ref={fileRef}
            type="file"
            multiple
            accept="image/*,.pdf"
            hidden
            onChange={(e) => {
              pick(e.target.files);
              e.target.value = "";
            }}
          />
          {fileErrors.length > 0 && (
            <div className="tr-errs" role="alert">
              {fileErrors.map((x, i) => (
                <span key={i} className="tr-err-l">
                  <Ico d="warn" size={14} />
                  {x}
                </span>
              ))}
            </div>
          )}
          {files.length > 0 ? (
            <>
              <div className="tr-fcount">
                <span>{tr("الملفات المرفوعة", "Uploaded files")}</span>
                <span className="num">{tr(`${files.length} من ${MAX_FILES}`, `${files.length} of ${MAX_FILES}`)}</span>
              </div>
              <ul className="tr-flist">
                {files.map((f, i) => (
                  <li key={f.name + i} className="tr-frow">
                    <span className="tr-frow-ic">
                      <Ico d={/\.pdf$/i.test(f.name) ? "doc" : "img"} size={16} />
                    </span>
                    <span className="tr-frow-t">
                      <b title={f.name}>{f.name}</b>
                      <small>
                        <Ltr>{fileSize(f.size)}</Ltr>
                      </small>
                    </span>
                    <button
                      type="button"
                      className="tr-x tr-x-rm"
                      aria-label={tr("إزالة ", "Remove ") + f.name}
                      onClick={() => {
                        setFiles((l) => l.filter((_, k) => k !== i));
                        setFileErrors([]);
                      }}
                    >
                      <Ico d="close" />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <span className="tr-muted">{tr("ارفع ملفاً واحداً على الأقل للمتابعة.", "Upload at least 1 file to continue.")}</span>
          )}
        </div>
      );
    } else {
      const S = (n, title, rows) => (
        <section className="tr-rv-s" key={n}>
          <div className="tr-rv-h">
            <b>{title}</b>
            <button type="button" className="tr-link tr-edit" onClick={() => goto(n)} disabled={busy} aria-label={tr("تعديل", "Edit") + " " + title}>
              <Ico d="pencil" size={14} />
              {tr("تعديل", "Edit")}
            </button>
          </div>
          <dl className="tr-rvdl">
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v || <span className="tr-muted">—</span>}</dd>
              </div>
            ))}
          </dl>
        </section>
      );
      body = (
        <div className="tr-rv">
          {S(1, tr(...STEPS[0].title), [
            [tr("النوع", "Type"), company ? tr("شركة", "Company") : tr("فرد", "Individual")],
            ...(company
              ? [
                  [tr("اسم الشركة بالإنجليزية", "Company name in English"), <bdi dir="ltr">{d.coEn}</bdi>],
                  [tr("اسم الشركة بالعربية", "Company name in Arabic"), <bdi dir="rtl">{d.coAr}</bdi>],
                ]
              : []),
          ])}
          {S(2, tr(...STEPS[1].title), [
            [tr("الاسم بالإنجليزية", "English name"), <bdi dir="ltr">{d.nameEn}</bdi>],
            [tr("الاسم بالعربية", "Arabic name"), <bdi dir="rtl">{d.nameAr}</bdi>],
          ])}
          {S(3, tr("رقم واتساب", "WhatsApp number"), [
            [
              tr("الرقم", "Number"),
              <span className="tr-rv-v">
                <Ltr>+965 {d.wa}</Ltr>
                <Ico d="checkCircle" size={16} className="tr-ok" />
              </span>,
            ],
          ])}
          {S(4, tr(...STEPS[3].title), [
            [tr("البريد الإلكتروني", "Email"), <Ltr>{d.email}</Ltr>],
            [tr("كلمة المرور", "Password"), "••••••••"],
          ])}
          {S(5, tr(...STEPS[4].title), [
            [tr("الرقم المدني", "Civil ID"), <Ltr>{d.civilId}</Ltr>],
            [tr("العنوان", "Address"), d.address],
            [tr("الكفيل", "Sponsor"), d.sponsor],
            [tr("الرقم الآلي (PACI)", "PACI"), d.paci && <Ltr>{d.paci}</Ltr>],
          ])}
          {S(6, tr(...STEPS[5].title), [
            [
              tr("الملفات", "Files"),
              <span className="tr-rv-files">
                {files.map((f, i) => (
                  <span key={f.name + i}>{f.name}</span>
                ))}
              </span>,
            ],
          ])}
        </div>
      );
    }
    const desc = tr(...STEPS[step - 1].desc);
    content = (
      <>
        {who && (
          <div className="tr-with">
            <span className="tr-av" aria-hidden="true">
              {who.trim().split(/\s+/).slice(0, 2).map((w) => [...w][0]).join(en ? "" : " ")}
            </span>
            <span>
              {tr("مالك العقار الذي ستستأجره هو", "The owner of the property you are renting is")} <b>{who}</b>.
            </span>
          </div>
        )}
        <Steps step={step} max={max} done={valid} onGo={goto} busy={busy} />
        <section className="tr-card">
          <div className={"tr-h" + (step === 3 ? " c" : "")}>
            <h1 className="tr-h1">{tr(...STEPS[step - 1].title)}</h1>
            {desc && <p>{desc}</p>}
          </div>
          {body}
          {submitError && step === LAST && (
            <div className="tr-submit-err">
              <Err>{submitError}</Err>
            </div>
          )}
          <div className="tr-nav">
            {step > 1 && (
              <button type="button" className="tr-btn ghost" onClick={() => goto(step - 1)} disabled={busy}>
                <Ico d={en ? "arrowL" : "arrowR"} />
                {tr("السابق", "Back")}
              </button>
            )}
            <span className="tr-nav-sp" />
            {step < LAST ? (
              <button type="button" className="tr-btn primary tr-next" onClick={next} disabled={!valid(step)}>
                {tr("التالي", "Next")}
                <Ico d={en ? "arrowR" : "arrowL"} />
              </button>
            ) : (
              <button type="button" className="tr-btn primary tr-next" onClick={register} disabled={busy} aria-busy={busy || undefined}>
                {busy && <Spinner size={18} color="#FFFFFF" />}
                {busy ? tr("جارٍ التسجيل…", "Registering…") : tr("تسجيل", "Register")}
              </button>
            )}
          </div>
        </section>
      </>
    );
  }

  return (
    <div className="tr-page">
      <header className="tr-top">
        <img src={logoReverse(en)} alt={tr(brand.name.ar, brand.name.en)} className="tr-logo" />
        <LangToggle />
      </header>
      <main className="tr-main" ref={topRef}>
        {content}
      </main>
      <footer className="tr-foot">
        <span className="num">
          © {new Date().getFullYear()} {tr(brand.name.ar, brand.name.en)}
        </span>
        <span aria-hidden="true">·</span>
        <span>{tr("الشروط والأحكام", "Terms & conditions")}</span>
        <span aria-hidden="true">·</span>
        <a href="/privacy-policy" target="_blank" rel="noopener noreferrer">
          {tr("سياسة الخصوصية", "Privacy policy")}
        </a>
      </footer>
    </div>
  );
}

function Root() {
  const { dir, lang } = useLang();
  return (
    <div className="au-root tr-root" dir={dir} lang={lang}>
      <Register />
    </div>
  );
}

export default function TenantRegister() {
  return (
    <LangProvider>
      <Root />
    </LangProvider>
  );
}
