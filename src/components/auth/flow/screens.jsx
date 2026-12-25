// Auth screens, ported from src/design/project/auth/screens-signin.jsx and
// screens-signup.jsx and wired to the backend (users/APIs).
//
// Every screen gets `a` from AuthFlow: a.f (form values), a.ui (errors,
// loading, alerts), a.ctx (what the OTP screen verifies: "reset" | "signup"),
// a.set / a.setUi to patch them, and a.go(screen, uiPatch, ctx) to move.
import React from "react";
import { useNavigate } from "react-router-dom";
import { useLogin, useRegister } from "../../../utils/auth";
import { confirmPasswordReset, sendResetCode, sendSignupCode, verifyResetCode, verifySignupCode } from "../../../utils/api/auth";
import { Alert, Button, Checkbox, Icon, Input } from "./ds";
import { useLang } from "./lang";
import { Choice, Countdown, Err, Field, Head, Ltr, Otp, PassField, PhoneField, Rules, Shell, SsoButtons, TermsContext, UsernameField, WHATSAPP_URL, XIcon, e164, fmtPhone, passOk, phoneError, savePassword } from "./parts";

const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v || "");
const statusOf = (error) => error?.response?.status;
const MAX_COUNT = 100000; // same limit as the backend (users/APIs/serializers.py)
// Digits only; Arabic (٣) and Persian (۳) digits become 0-9.
const toDigits = (v) =>
  v
    .replace(/[٠-٩۰-۹]/g, (d) => d.charCodeAt(0) & 15)
    .replace(/\D/g, "")
    .slice(0, 6);
const onEnter = (fn) => (e) => {
  e.preventDefault();
  fn();
};

function useForm(a) {
  const E = a.ui.err || {};
  const setErr = (k, v) => a.setUi({ err: { ...(a.ui.err || {}), [k]: v } });
  // rules: [[key, inputId, message]]. Shows every message and focuses the first bad field.
  const check = (rules) => {
    const err = {};
    let first = null;
    rules.forEach(([k, id, msg]) => {
      if (msg) {
        err[k] = msg;
        if (!first) first = id;
      }
    });
    a.setUi({ err });
    if (first)
      setTimeout(() => {
        const el = document.getElementById(first);
        el && el.focus();
      }, 0);
    return !first;
  };
  return { E, setErr, check };
}

const tooManyMsg = (tr) => tr("محاولات كثيرة، حاول مرة أخرى بعد بضع دقائق.", "Too many attempts. Try again in a few minutes.");

function NetAlert() {
  const { tr } = useLang();
  return (
    <Alert tone="danger" title={tr("حدث خطأ في الخادم", "Server error")}>
      {tr("حدث خطأ غير متوقع. حاول مرة أخرى بعد قليل.", "Something went wrong on our end. Please try again shortly.")}
    </Alert>
  );
}

// ---------------------------------------------------------------- Sign in

export function SignIn({ a }) {
  const { tr } = useLang();
  const navigate = useNavigate();
  const login = useLogin();
  const { f, ui } = a;
  const { E, setErr, check } = useForm(a);
  const locked = ui.alert === "locked";
  const busy = login.isLoading;
  const vPhone = () => phoneError(f.id, f.cc, tr);
  const submit = () => {
    if (locked || busy) return;
    if (!check([["id", "si-id", vPhone()], ["pass", "si-pass", f.pass ? "" : tr("أدخل كلمة المرور", "Enter your password")]])) return;
    a.setUi({ alert: null });
    const remember = f.remember !== false;
    login.mutate(
      { mobile: e164(f.cc, f.id), password: f.pass, remember },
      {
        onSuccess: () => {
          if (remember) savePassword(f.id, f.pass);
          navigate("/dashboard");
        },
        onError: (error) => {
          const st = statusOf(error);
          a.setUi({ alert: st === 401 ? "creds" : st === 429 ? "locked" : "net", err: {} });
        },
      }
    );
  };
  return (
    <Shell w={400} split>
      <Head title={tr("تسجيل الدخول", "Sign in")}>{tr("أهلاً بعودتك", "Welcome back")}</Head>
      <form className="au-form" onSubmit={onEnter(submit)} noValidate>
        {locked && (
          <Alert tone="danger" title={tr("تم قفل الحساب مؤقتاً", "Account temporarily locked")}>
            {tr("لقد تجاوزت عدد المحاولات المسموح بها. حاول مرة أخرى بعد", "You've reached the maximum number of attempts. Try again in")} <Ltr>10</Ltr> {tr("دقائق.", "minutes.")}
          </Alert>
        )}
        {ui.alert === "creds" && (
          <Alert tone="danger" title={tr("بيانات الدخول غير صحيحة", "Incorrect sign-in details")}>
            {tr("تحقق من رقم الهاتف وكلمة المرور ثم حاول مرة أخرى.", "Check your phone number and password, then try again.")}
          </Alert>
        )}
        {ui.alert === "net" && <NetAlert />}
        <PhoneField id="si-id" autoComplete="username" value={f.id} cc={f.cc} onCc={(v) => a.set({ cc: v })} err={E.id} disabled={busy || locked} onChange={(v) => a.set({ id: v })} onBlur={() => E.id && f.id && setErr("id", vPhone())} />
        <PassField id="si-pass" label={tr("كلمة المرور", "Password")} value={f.pass} err={E.pass} disabled={busy || locked} onChange={(v) => a.set({ pass: v })} onBlur={() => E.pass && f.pass && setErr("pass", "")} />
        <div className="au-row">
          <Checkbox id="si-rem" label={tr("تذكرني", "Remember me")} checked={f.remember !== false} disabled={busy} onChange={(e) => a.set({ remember: e.target.checked })} />
          <button type="button" className="au-link" onClick={() => a.go("forgot")}>
            {tr("نسيت كلمة المرور؟", "Forgot password?")}
          </button>
        </div>
        <input type="submit" hidden />
      </form>
      <div className="au-acts">
        <Button size="lg" block loading={busy} disabled={locked} onClick={submit}>
          {tr("تسجيل الدخول", "Sign in")}
        </Button>
        <div className="au-or">{tr("أو", "or")}</div>
        <SsoButtons />
        <div className="au-sub">
          {tr("ليس لديك حساب؟", "Don't have an account?")}{" "}
          <button type="button" className="au-link" onClick={() => a.go("su1")}>
            {tr("أنشئ حساباً", "Sign up")}
          </button>
        </div>
      </div>
    </Shell>
  );
}

// ---------------------------------------------------------------- Forgot password

export function Forgot({ a }) {
  const { tr } = useLang();
  const { f, ui } = a;
  const { E, setErr, check } = useForm(a);
  const vPhone = () => phoneError(f.rphone, f.rcc, tr);
  const submit = () => {
    if (ui.loading || !check([["rphone", "fp-phone", vPhone()]])) return;
    a.setUi({ loading: true, alert: null });
    sendResetCode(e164(f.rcc, f.rphone))
      .then(() => a.go("otp", {}, "reset"))
      .catch((error) => {
        const st = statusOf(error);
        if (st === 404) return a.setUi({ loading: false, err: { rphone: tr("لا يوجد حساب بهذا الرقم.", "There's no account with this number.") } });
        if (st === 429) return a.setUi({ loading: false, err: { rphone: tooManyMsg(tr) } });
        a.setUi({ loading: false, alert: "net" });
      });
  };
  return (
    <Shell w={400} onBack={() => a.go("signin")}>
      <Head title={tr("نسيت كلمة المرور؟", "Forgot your password?")}>{tr("أدخل رقم هاتفك وسنرسل لك رمز تحقق عبر واتساب.", "Enter your phone number and we'll send you a verification code on WhatsApp.")}</Head>
      <form className="au-form" onSubmit={onEnter(submit)} noValidate>
        {ui.alert === "net" && <NetAlert />}
        <PhoneField id="fp-phone" value={f.rphone} cc={f.rcc} onCc={(v) => a.set({ rcc: v })} err={E.rphone} disabled={ui.loading} onChange={(v) => a.set({ rphone: v })} onBlur={() => f.rphone && setErr("rphone", vPhone())} />
        <input type="submit" hidden />
      </form>
      <div className="au-acts">
        <Button size="lg" block loading={ui.loading} onClick={submit}>
          {tr("إرسال الرمز", "Send code")}
        </Button>
        <div className="au-sub">
          {tr("تذكرت كلمة المرور؟", "Remembered your password?")}{" "}
          <button type="button" className="au-link" onClick={() => a.go("signin")}>
            {tr("تسجيل الدخول", "Sign in")}
          </button>
        </div>
      </div>
    </Shell>
  );
}

export function NewPass({ a }) {
  const { tr } = useLang();
  const { f, ui } = a;
  const { E, setErr, check } = useForm(a);
  const mism = () => tr("كلمتا المرور غير متطابقتين", "Passwords don't match");
  const submit = () => {
    if (ui.loading) return;
    const ok = check([
      ["np", "np-1", !f.np ? tr("أدخل كلمة المرور الجديدة", "Enter a new password") : !passOk(f.np) ? tr("كلمة المرور لا تستوفي الشروط", "Password doesn't meet the requirements") : ""],
      ["np2", "np-2", f.np2 !== f.np || !f.np2 ? mism() : ""],
    ]);
    if (!ok) return;
    if (!f.reset) return a.go("link-expired");
    a.setUi({ loading: true, alert: null });
    confirmPasswordReset(f.reset.uid, f.reset.token, f.np)
      .then(() => a.go("newpass-done"))
      .catch((error) => (statusOf(error) === 400 ? a.go("link-expired") : a.setUi({ loading: false, alert: "net" })));
  };
  return (
    <Shell w={400}>
      <Head title={tr("كلمة مرور جديدة", "New password")}>{tr("اختر كلمة مرور لم تستخدمها من قبل.", "Choose a password you haven't used before.")}</Head>
      <form className="au-form" onSubmit={onEnter(submit)} noValidate>
        {ui.alert === "net" && <NetAlert />}
        {f.rphone && <UsernameField value={fmtPhone(f.rphone)} />}
        <div className="au-fld">
          <PassField id="np-1" label={tr("كلمة المرور الجديدة", "New password")} autoComplete="new-password" value={f.np} err={E.np} disabled={ui.loading} onChange={(v) => a.set({ np: v })} onBlur={() => E.np && passOk(f.np) && setErr("np", "")} />
          <Rules value={f.np} />
        </div>
        <PassField id="np-2" label={tr("تأكيد كلمة المرور", "Confirm password")} autoComplete="new-password" value={f.np2} err={E.np2} disabled={ui.loading} onChange={(v) => a.set({ np2: v })} onBlur={() => f.np2 && setErr("np2", f.np2 !== f.np ? mism() : "")} />
        <input type="submit" hidden />
      </form>
      <div className="au-acts">
        <Button size="lg" block loading={ui.loading} onClick={submit}>
          {tr("حفظ كلمة المرور", "Save password")}
        </Button>
      </div>
    </Shell>
  );
}

export function Done({ icon = "checkCircle", tone = "success", title, text, btn, onClick }) {
  return (
    <Shell w={400}>
      <Head lg tone={tone} icon={<XIcon name={icon} size={icon === "checkCircle" ? 44 : 36} />} title={title}>
        {text}
      </Head>
      <div className="au-acts">
        <Button size="lg" block onClick={onClick}>
          {btn}
        </Button>
      </div>
    </Shell>
  );
}

// ---------------------------------------------------------------- OTP (reset + signup)

const MAX_OTP_TRIES = 5;

export function OtpScreen({ a }) {
  const { tr } = useLang();
  const { f, ui, ctx } = a;
  const st = ui.otp || "idle";
  const signup = ctx === "signup";
  const cc = (signup ? f.scc : f.rcc) || "+965";
  const digits = signup ? f.phone : f.rphone;
  const phone = e164(cc, digits);
  const nav = signup ? { step: 1, total: 4, back: "su1" } : { back: "forgot" };

  const fail = (n) => {
    a.set({ otp: "" });
    a.setUi({ otp: n >= MAX_OTP_TRIES ? "locked" : "error", otpTries: n, shake: Date.now() });
  };
  const verify = (v) => {
    if (st === "locked" || st === "success" || st === "checking") return;
    a.setUi({ otp: "checking", resendErr: "" });
    const req = signup ? verifySignupCode(phone, v).then((phoneToken) => a.set({ phoneToken }) && null) : verifyResetCode(phone, v);
    req
      .then((reset) => {
        if (reset) a.set({ reset });
        a.setUi({ otp: "success" });
        setTimeout(() => a.go(signup ? "su2" : "newpass", { otpOk: true }), 900);
      })
      .catch((error) => (statusOf(error) === 429 ? a.setUi({ otp: "locked" }) : fail((ui.otpTries || 0) + 1)));
  };
  const resend = () => {
    (signup ? sendSignupCode(phone) : sendResetCode(phone))
      .then(() => a.setUi({ otp: "idle", otpTries: 0, cd: 179, resendKey: Date.now(), resendErr: "" }))
      .catch(() => a.setUi({ resendErr: tooManyMsg(tr) }));
  };
  const msg = {
    error: <Err>{tr("الرمز غير صحيح. تحقق من الرمز وحاول مرة أخرى.", "Incorrect code. Check the code and try again.")}</Err>,
    locked: (
      <Err>
        {tr("محاولات كثيرة، حاول مرة أخرى بعد", "Too many attempts. Try again in")} <Ltr>3</Ltr> {tr("دقائق.", "minutes.")}
      </Err>
    ),
    success: (
      <span className="au-otp-ok">
        <XIcon name="checkCircle" size={16} />
        {tr("تم التحقق", "Verified")}
      </span>
    ),
  }[st];
  const back = () => a.go(nav.back);
  return (
    <Shell w={400} step={nav.step} total={nav.total} onBack={back}>
      <Head title={tr("أدخل رمز التحقق", "Enter verification code")}>
        {tr("أرسلنا رمزاً من", "We sent a")} <Ltr>4</Ltr> {tr("أرقام عبر واتساب إلى", "-digit code on WhatsApp to")}{" "}
        <b>
          <Ltr>
            {cc} {fmtPhone(digits)}
          </Ltr>
        </b>{" "}
        <button type="button" className="au-link" onClick={back}>
          {tr("تعديل الرقم", "Change number")}
        </button>
      </Head>
      <form className="au-form" style={{ gap: 12 }} onSubmit={onEnter(() => (f.otp || "").length === 4 && verify(f.otp))}>
        <Otp
          value={f.otp}
          shake={ui.shake}
          state={st}
          disabled={st === "locked" || st === "checking" || st === "success"}
          autoFocus
          onChange={(v) => {
            a.set({ otp: v });
            if (st === "error") a.setUi({ otp: "idle" });
          }}
          onComplete={verify}
        />
        <div className="au-otp-msg">{ui.resendErr ? <Err>{ui.resendErr}</Err> : msg}</div>
      </form>
      <div className="au-acts">
        <Button size="lg" block loading={st === "checking"} disabled={(f.otp || "").length < 4 || st === "locked"} onClick={() => verify(f.otp)}>
          {tr("تحقق", "Verify")}
        </Button>
        <div className="au-resend">
          {st === "locked" ? (
            <Countdown
              key={"lock" + ui.shake}
              from={180}
              done={
                <span>
                  {tr("لم يصلك الرمز؟", "Didn't get the code?")}{" "}
                  <button type="button" className="au-link" onClick={resend}>
                    {tr("إعادة إرسال الرمز", "Resend code")}
                  </button>
                </span>
              }
              wait={(t) => (
                <span>
                  {tr("يمكنك إعادة المحاولة بعد", "You can try again in")} <Ltr>{t}</Ltr>
                </span>
              )}
            />
          ) : (
            <Countdown
              key={ui.resendKey}
              from={ui.cd ?? 179}
              done={
                <span>
                  {tr("لم يصلك الرمز؟", "Didn't get the code?")}{" "}
                  <button type="button" className="au-link" onClick={resend}>
                    {tr("إعادة إرسال الرمز", "Resend code")}
                  </button>
                </span>
              }
              wait={(t) => (
                <button type="button" className="au-link" disabled>
                  {tr("إعادة إرسال الرمز بعد", "Resend code in")} <Ltr>{t}</Ltr>
                </button>
              )}
            />
          )}
        </div>
      </div>
    </Shell>
  );
}

// ---------------------------------------------------------------- Sign up

export function Su1({ a }) {
  const { tr } = useLang();
  const { f, ui } = a;
  const { E, setErr, check } = useForm(a);
  const vPhone = () => phoneError(f.phone, f.scc, tr);
  const submit = () => {
    if (ui.loading || !check([["phone", "su-phone", vPhone()]])) return;
    a.setUi({ loading: true, alert: null });
    sendSignupCode(e164(f.scc, f.phone))
      .then(() => a.go("otp", { otp: "idle" }, "signup"))
      .catch((error) => {
        const st = statusOf(error);
        if (st === 409) return a.setUi({ loading: false, err: { phone: "taken" } });
        if (st === 429) return a.setUi({ loading: false, err: { phone: tooManyMsg(tr) } });
        a.setUi({ loading: false, alert: "net" });
      });
  };
  const err =
    E.phone === "taken" ? (
      <span>
        {tr("هذا الرقم مسجّل لدينا.", "This number is already registered.")}{" "}
        <button type="button" className="au-link" onClick={() => a.go("signin")}>
          {tr("تسجيل الدخول", "Sign in")}
        </button>
      </span>
    ) : (
      E.phone
    );
  return (
    <Shell w={480} step={1} total={4} onBack={() => a.go("signin")}>
      <Head title={tr("لنبدأ برقم هاتفك", "Let's start with your phone number")}>{tr("سنرسل لك رمز تحقق عبر واتساب.", "We'll send you a verification code on WhatsApp.")}</Head>
      <form className="au-form" onSubmit={onEnter(submit)} noValidate>
        {ui.alert === "net" && <NetAlert />}
        {ui.reverify && (
          <Alert tone="warning" title={tr("انتهت صلاحية التحقق", "Verification expired")}>
            {tr("تحقق من رقم هاتفك مرة أخرى لإنشاء الحساب.", "Verify your phone number again to create your account.")}
          </Alert>
        )}
        <PhoneField
          id="su-phone"
          value={f.phone}
          cc={f.scc}
          onCc={(v) => a.set({ scc: v })}
          err={err}
          disabled={ui.loading}
          onChange={(v) => {
            a.set({ phone: v });
            E.phone === "taken" && setErr("phone", "");
          }}
          onBlur={() => f.phone && E.phone !== "taken" && setErr("phone", vPhone())}
        />
        <input type="submit" hidden />
      </form>
      <div className="au-acts">
        <Button size="lg" block loading={ui.loading} onClick={submit}>
          {tr("إرسال الرمز", "Send code")}
        </Button>
        <div className="au-sub">
          {tr("لديك حساب؟", "Already have an account?")}{" "}
          <button type="button" className="au-link" onClick={() => a.go("signin")}>
            {tr("سجّل الدخول", "Sign in")}
          </button>
        </div>
      </div>
    </Shell>
  );
}

const accountRules = (f, tr) => [
  ["arName", "su2-ar", f.arName ? "" : tr("أدخل الاسم بالعربية", "Enter your name in Arabic")],
  ["enName", "su2-en", f.enName ? "" : tr("أدخل الاسم بالإنجليزية", "Enter your name in English")],
  ["email", "su2-email", !f.email ? tr("أدخل البريد الإلكتروني", "Enter your email") : !isEmail(f.email) ? tr("صيغة البريد الإلكتروني غير صحيحة", "Enter a valid email address") : ""],
  ["spass", "su2-pass", !f.spass ? tr("أدخل كلمة المرور", "Enter a password") : !passOk(f.spass) ? tr("كلمة المرور لا تستوفي الشروط", "Password doesn't meet the requirements") : ""],
];

export function Su2({ a }) {
  const { tr } = useLang();
  const { f } = a;
  const { E, setErr, check } = useForm(a);
  const submit = () => check(accountRules(f, tr)) && a.go("su3");
  const nameField = (key, id, label, dir, autoComplete) => (
    <Field id={id} label={label} err={E[key]}>
      <Input
        id={id}
        size="lg"
        dir={dir}
        error={!!E[key]}
        value={f[key] || ""}
        autoComplete={autoComplete}
        onChange={(e) => a.set({ [key]: e.target.value })}
        onBlur={() => E[key] && f[key] && setErr(key, "")}
      />
    </Field>
  );
  return (
    <Shell w={480} step={2} total={4} onBack={() => a.go("su1")}>
      <Head title={tr("حسابك", "Your account")}>{tr("بيانات الدخول إلى حسابك في وربة.", "Your sign-in details for Warba.")}</Head>
      <form className="au-form" onSubmit={onEnter(submit)} noValidate>
        <UsernameField value={fmtPhone(f.phone)} />
        <div className="au-verified">
          <span className="l">
            <span className="k">{tr("رقم الهاتف", "Phone number")}</span>
            <span className="v">
              <Ltr>
                {f.scc || "+965"} {fmtPhone(f.phone)}
              </Ltr>
            </span>
          </span>
          <span className="au-ok">
            <XIcon name="checkCircle" size={16} />
            {tr("تم التحقق", "Verified")}
          </span>
        </div>
        {nameField("arName", "su2-ar", tr("الاسم الكامل بالعربية", "Full name in Arabic"), "rtl", "name")}
        {nameField("enName", "su2-en", tr("الاسم الكامل بالإنجليزية", "Full name in English"), "ltr", "name")}
        <Field id="su2-email" label={tr("البريد الإلكتروني", "Email")} err={E.email}>
          <Input
            id="su2-email"
            size="lg"
            type="email"
            dir="ltr"
            error={!!E.email}
            value={f.email || ""}
            placeholder="name@example.com"
            autoComplete="email"
            onChange={(e) => a.set({ email: e.target.value })}
            onBlur={() => f.email && setErr("email", isEmail(f.email) ? "" : tr("صيغة البريد الإلكتروني غير صحيحة", "Enter a valid email address"))}
          />
        </Field>
        <div className="au-fld">
          <PassField id="su2-pass" label={tr("كلمة المرور", "Password")} autoComplete="new-password" value={f.spass} err={E.spass} onChange={(v) => a.set({ spass: v })} onBlur={() => E.spass && passOk(f.spass) && setErr("spass", "")} />
          <Rules value={f.spass} />
        </div>
        <input type="submit" hidden />
      </form>
      <div className="au-acts">
        <Button size="lg" block onClick={submit}>
          {tr("التالي", "Next")}
        </Button>
      </div>
    </Shell>
  );
}

export function Su3({ a }) {
  const { tr } = useLang();
  const { f } = a;
  const { E, setErr, check } = useForm(a);
  const countError = (v, empty) => {
    if (!v) return empty;
    if (Number(v) < 1) return tr("أدخل 1 أو أكثر", "Enter 1 or more");
    if (Number(v) > MAX_COUNT) return tr("الحد الأقصى 100,000", "The maximum is 100,000");
    return "";
  };
  const counts = [
    { k: "buildings", label: tr("عدد المباني", "Number of buildings"), empty: tr("أدخل عدد المباني", "Enter the number of buildings") },
    { k: "units", label: tr("عدد الوحدات", "Number of units"), empty: tr("أدخل عدد الوحدات", "Enter the number of units") },
  ];
  const submit = () =>
    check([
      ["type", "su3-type", f.type ? "" : tr("اختر نوع الحساب", "Choose an account type")],
      ...counts.map((c) => [c.k, "su3-" + c.k, countError(f[c.k], c.empty)]),
    ]) && a.go("su4");
  const pick = (type) => {
    a.set({ type });
    setErr("type", "");
  };
  return (
    <Shell w={480} step={3} total={4} onBack={() => a.go("su2")}>
      <Head title={tr("بيانات الحساب", "Account details")}>
        {tr("يمكنك إكمال بقية البيانات، مثل الاسم القانوني والمستندات، لاحقاً من لوحة التحكم عند تفعيل حسابك.", "You can complete the remaining details, such as your legal name and documents, later from your dashboard when activating your account.")}
      </Head>
      <form className="au-form" onSubmit={onEnter(submit)} noValidate>
        <div className="au-fld">
          <span className="au-lbl" id="su3-type-l">
            {tr("نوع الحساب", "Account type")}
          </span>
          <div className="au-grid2" role="radiogroup" aria-labelledby="su3-type-l" id="su3-type" tabIndex={-1}>
            <Choice on={f.type === "company"} onClick={() => pick("company")} icon={<Icon name="Business" size={22} />} title={tr("حساب شركة", "Through a company")} desc={tr("العقارات مملوكة لشركة أو لديك ترخيص تجاري لإدارة العقارات", "You have a company that manages the properties")} />
            <Choice on={f.type === "personal"} onClick={() => pick("personal")} icon={<XIcon name="owner" size={22} />} title={tr("ملكية شخصية", "Personally owned")} desc={tr("العقارات مملوكة لك شخصياً", "The properties are owned by you personally")} />
          </div>
          {E.type && <Err>{E.type}</Err>}
        </div>
        <div className="au-grid2">
          {counts.map((c) => (
            <Field key={c.k} id={"su3-" + c.k} label={c.label} err={E[c.k]}>
              <Input
                id={"su3-" + c.k}
                size="lg"
                inputMode="numeric"
                autoComplete="off"
                error={!!E[c.k]}
                value={f[c.k] || ""}
                onChange={(e) => a.set({ [c.k]: toDigits(e.target.value) })}
                onBlur={() => f[c.k] && setErr(c.k, countError(f[c.k], c.empty))}
              />
            </Field>
          ))}
        </div>
        <input type="submit" hidden />
      </form>
      <div className="au-acts">
        <Button size="lg" block onClick={submit}>
          {tr("التالي", "Next")}
        </Button>
      </div>
    </Shell>
  );
}

// Plan codes are the backend's (users/APIs/serializers.py UserCreateSerializer.plan).
const plans = (tr) => [
  { k: "demo", tone: "demo", chip: "Demo", t: tr("تجريبي", "Demo"), sub: tr("استكشف النظام قبل التفعيل", "Explore before activation"), price: tr("مجاناً", "Free"), unit: "",
    f: [tr("لوحة تحكم ببيانات تجريبية", "Dashboard with sample data"), tr("جرّب إصدار العقود والفواتير", "Try creating contracts and invoices"), tr("بدون تحصيل فعلي حتى التفعيل", "No real collection until activation")] },
  { k: "rc_basic", tone: "light", chip: "Basic", t: tr("أساسي", "Basic"), sub: tr("تحصيل الإيجار", "Rent collection"), price: "1", unit: tr("د.ك لكل فاتورة", "KD per invoice"),
    f: [tr("إصدار فواتير الإيجار تلقائياً", "Automatic rent invoices"), tr("روابط دفع كي نت للمستأجرين", "KNET payment links for tenants"), tr("تذكيرات الاستحقاق عبر واتساب", "Due-date reminders on WhatsApp"), tr("تقارير التحصيل الشهرية", "Monthly collection reports"), tr("إيداع المبالغ في حسابك البنكي في يوم العمل التالي", "Deposits to your bank account the next working day")] },
  { k: "rc_plus", tone: "camel", chip: "Plus", t: tr("بلس", "Plus"), sub: tr("تحصيل الإيجار والخدمات", "Rent and utilities collection"), price: "2.5", unit: tr("د.ك لكل فاتورة", "KD per invoice"),
    f: [tr("كل ما في الباقة الأساسية", "Everything in Basic"), tr("وكيل ذكي يرد على المستأجرين في واتساب", "AI agent that answers tenants on WhatsApp"), tr("فواتير الماء والكهرباء", "Water and electricity invoices"), tr("حسابات لفريق العمل وصلاحيات", "Team accounts and permissions")] },
  { k: "full_management", tone: "navy", chip: "Full Management", t: tr("الإدارة الكاملة", "Full management"), sub: tr("نتولى إدارة عقارك بالكامل", "We manage your property end to end"), price: "5%", unit: tr("من المبالغ المحصّلة", "of collected amounts"), badge: tr("خدمة متكاملة", "All-inclusive"),
    f: [tr("كل ما في باقة بلس", "Everything in Plus"), tr("إصدار وتجديد جميع الشهادات الحكومية: البلدية، المطافي، الهيئة العامة للصناعة وجميع جهات الدولة", "All government certificates and renewals: Municipality, Fire Force, Public Authority for Industry and all state entities"), tr("الصيانة", "Maintenance"), tr("الشؤون القانونية", "Legal affairs")] },
];

const PLAN_GLYPH = {
  demo: (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.4">
      <path d="M12 3 L21 12 L12 21 L3 12 Z" strokeDasharray="3 3" />
    </svg>
  ),
  rc_basic: (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="11" height="11" fill="currentColor">
      <path fillRule="evenodd" d="M12 2 L22 12 L12 22 L2 12 Z M12 6.6 L6.6 12 L12 17.4 L17.4 12 Z" />
    </svg>
  ),
  rc_plus: (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="11" height="11" fill="currentColor">
      <path d="M12 2 L21 11 L17.5 14.5 L12 9 L6.5 14.5 L3 11 Z" />
      <path d="M12 15 L15.5 18.5 L12 22 L8.5 18.5 Z" />
    </svg>
  ),
  full_management: (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="11" height="11" fill="currentColor">
      <path d="M2.5 7 L7.5 11.5 L12 3.5 L16.5 11.5 L21.5 7 L19.5 17.5 L4.5 17.5 Z" />
      <path d="M4.5 19 L19.5 19 L19.5 21.5 L4.5 21.5 Z" />
    </svg>
  ),
};

const CHEVRON_PATTERN = (
  <svg className="pat" aria-hidden="true">
    <defs>
      <pattern id="au-chev" width="48" height="48" patternUnits="userSpaceOnUse">
        <path d="M24 4 L42 22 L35 29 L24 18 L13 29 L6 22 Z" fill="#bd9a5f" />
        <path d="M24 30 L31 37 L24 44 L17 37 Z" fill="#bd9a5f" />
      </pattern>
      <linearGradient id="au-chev-f" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="1" />
        <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <mask id="au-chev-m">
        <rect width="100%" height="100%" fill="url(#au-chev-f)" />
      </mask>
    </defs>
    <rect width="100%" height="100%" fill="url(#au-chev)" mask="url(#au-chev-m)" />
  </svg>
);

function PlanCard({ p, on, onSelect, staticCard }) {
  const { tr } = useLang();
  return (
    <div data-k={p.k} className={"au-tier " + (staticCard ? "au-tier-static " : "") + "t-" + p.tone + (on ? " on" : "")} onClick={onSelect}>
      {p.tone === "navy" && CHEVRON_PATTERN}
      <span className="hd">
        <span className="ttl">
          <b>{p.t}</b>
          <span className="chips">
            <span className={"au-pchip c-" + p.tone} dir="ltr">
              {PLAN_GLYPH[p.k]}
              {p.chip}
            </span>
            {p.badge && <span className="rib">{p.badge}</span>}
          </span>
        </span>
        <span>{p.sub}</span>
      </span>
      <span className="pr">
        <b dir="ltr">{p.price}</b>
        {p.unit && <span>{p.unit}</span>}
      </span>
      <ul>
        {p.f.map((x, i) => (
          <li key={i}>
            <Icon name="Checkmark" size={16} />
            <span>{x}</span>
          </li>
        ))}
      </ul>
      {!staticCard && (
        <button
          type="button"
          role="radio"
          aria-checked={on}
          className="au-tier-btn"
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          {on ? (
            <React.Fragment>
              <Icon name="Checkmark" size={16} />
              {tr("تم الاختيار", "Selected")}
            </React.Fragment>
          ) : (
            tr("اختر الباقة", "Select plan")
          )}
        </button>
      )}
    </div>
  );
}

// Turns a DRF error body into one readable line.
function signupError(error) {
  const data = error?.response?.data;
  if (!data) return null;
  const text = typeof data === "string" ? data : Object.values(data).flat().join(" ");
  if (/already exists/i.test(text)) return "taken";
  return text || null;
}

export function Su4({ a }) {
  const { tr } = useLang();
  const register = useRegister();
  const openTerms = React.useContext(TermsContext);
  const { f, ui } = a;
  const plan = f.plan || "demo";
  const tiersRef = React.useRef(null);
  const mounted = React.useRef(false);
  const [peek, setPeek] = React.useState(plan);

  // On narrow screens the plans scroll sideways; keep the dots on the centred card.
  React.useEffect(() => {
    const el = tiersRef.current;
    if (!el) return undefined;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const mid = r.left + r.width / 2;
        let best = null;
        let bd = Infinity;
        el.querySelectorAll("[data-k]").forEach((n) => {
          const c = n.getBoundingClientRect();
          const d = Math.abs(c.left + c.width / 2 - mid);
          if (d < bd) {
            bd = d;
            best = n.dataset.k;
          }
        });
        best && setPeek(best);
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const centerPlan = React.useCallback(
    (smooth) => {
      const el = tiersRef.current;
      if (!el || el.scrollWidth <= el.clientWidth + 1) return;
      const card = el.querySelector('[data-k="' + plan + '"]');
      if (!card) return;
      const r = el.getBoundingClientRect();
      const c = card.getBoundingClientRect();
      const from = el.scrollLeft;
      const to = from + (c.left + c.width / 2) - (r.left + r.width / 2);
      cancelAnimationFrame(el.__raf);
      const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.style.scrollSnapType = "none";
      if (!smooth || reduce) {
        el.scrollLeft = to;
        el.style.scrollSnapType = "";
        return;
      }
      const t0 = performance.now();
      const dur = 380;
      const ease = (t) => 1 - Math.pow(1 - t, 3);
      const step = (now) => {
        const t = Math.min(1, (now - t0) / dur);
        el.scrollLeft = from + (to - from) * ease(t);
        if (t < 1) el.__raf = requestAnimationFrame(step);
        else el.style.scrollSnapType = "";
      };
      el.__raf = requestAnimationFrame(step);
    },
    [plan]
  );

  React.useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      let r2;
      const r1 = requestAnimationFrame(() => {
        r2 = requestAnimationFrame(() => centerPlan(false));
      });
      return () => {
        cancelAnimationFrame(r1);
        cancelAnimationFrame(r2);
      };
    }
    centerPlan(true);
    return undefined;
  }, [centerPlan]);

  React.useEffect(() => {
    const on = () => centerPlan(false);
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, [centerPlan]);

  const submit = () => {
    if (!f.agree || register.isLoading) return;
    a.setUi({ alert: null });
    register.mutate(
      {
        english_name: f.enName.trim(),
        arabic_name: f.arName.trim(),
        email: f.email.trim(),
        mobile: e164(f.scc, f.phone),
        password: f.spass,
        plan,
        account_type: f.type,
        declared_buildings: Number(f.buildings),
        declared_units: Number(f.units),
        phone_token: f.phoneToken,
      },
      {
        onSuccess: () => {
          savePassword(f.phone, f.spass);
          a.go("review");
        },
        // The number's verification is missing or older than 30 minutes: verify it again.
        onError: (error) => (error?.response?.data?.phone_token ? a.go("su1", { reverify: true }) : a.setUi({ alert: signupError(error) || "net" })),
      }
    );
  };

  return (
    <Shell w={1160} step={4} total={4} onBack={() => a.go("su3")}>
      <Head title={tr("اختر باقتك", "Choose your plan")}>{tr("اختر الباقة التي تناسب طريقة إدارتك لعقاراتك.", "Choose the plan that fits how you manage your properties.")}</Head>
      <div className="au-form">
        {ui.alert === "net" && <NetAlert />}
        {ui.alert === "taken" && (
          <Alert tone="danger" title={tr("الحساب موجود مسبقاً", "Account already exists")}>
            {tr("رقم الهاتف أو البريد الإلكتروني مسجّل لدينا.", "This phone number or email is already registered.")}{" "}
            <button type="button" className="au-link" onClick={() => a.go("signin")}>
              {tr("تسجيل الدخول", "Sign in")}
            </button>
          </Alert>
        )}
        {ui.alert && ui.alert !== "net" && ui.alert !== "taken" && <Alert tone="danger" title={tr("تعذّر إنشاء الحساب", "Couldn't create the account")}>{ui.alert}</Alert>}
        <div className="au-demo">
          <span className="ic">
            <XIcon name="time" size={20} />
          </span>
          <div>
            <b>{tr("تبدأ جميع الحسابات بالباقة التجريبية", "Every account starts on the demo plan")}</b>
            <span>{tr("تُفعَّل الباقة التي تختارها بعد تفعيل حسابك، ويمكنك تغييرها لاحقاً في أي وقت.", "The plan you choose starts once your account is activated. You can change it later at any time.")}</span>
          </div>
        </div>
        <div className="au-tiers" ref={tiersRef} role="radiogroup" aria-label={tr("الباقة", "Plan")}>
          {plans(tr).map((p) => (
            <PlanCard key={p.k} p={p} on={plan === p.k} onSelect={() => a.set({ plan: p.k })} />
          ))}
        </div>
        <div className="au-tdots" aria-hidden="true">
          {plans(tr).map((p) => (
            <span key={p.k} className={peek === p.k ? "on" : ""} />
          ))}
        </div>
        <Checkbox
          id="su4-agree"
          checked={!!f.agree}
          disabled={register.isLoading}
          onChange={(e) => a.set({ agree: e.target.checked })}
          label={
            <span style={{ fontSize: "var(--fs-body-sm)" }}>
              {tr("أوافق على ", "I agree to the ")}
              <button
                type="button"
                className="au-link"
                onClick={(e) => {
                  e.preventDefault();
                  openTerms("terms", () => a.set({ agree: true }));
                }}
              >
                {tr("الشروط والأحكام", "Terms & conditions")}
              </button>
              {tr(" و", " and ")}
              <button
                type="button"
                className="au-link"
                onClick={(e) => {
                  e.preventDefault();
                  openTerms("privacy", () => a.set({ agree: true }));
                }}
              >
                {tr("سياسة الخصوصية", "Privacy policy")}
              </button>
            </span>
          }
        />
      </div>
      <div className="au-acts au-acts-narrow">
        <Button size="lg" block disabled={!f.agree} loading={register.isLoading} onClick={submit}>
          {tr("إنشاء الحساب", "Create account")}
        </Button>
      </div>
    </Shell>
  );
}

export function Review({ a }) {
  const { en, tr } = useLang();
  const navigate = useNavigate();
  const { f } = a;
  const plan = plans(tr).find((p) => p.k === (f.plan || "demo"));
  const rows = [
    [tr("الاسم", "Name"), (en ? f.enName : f.arName) || f.enName || f.arName],
    [
      tr("رقم الهاتف", "Phone number"),
      <Ltr>
        {f.scc || "+965"} {fmtPhone(f.phone)}
      </Ltr>,
    ],
    [tr("البريد الإلكتروني", "Email"), <Ltr>{f.email}</Ltr>],
    [tr("نوع الحساب", "Account type"), f.type === "personal" ? tr("ملكية شخصية", "Personally owned") : tr("حساب شركة", "Company account")],
    [tr("عدد المباني", "Number of buildings"), Number(f.buildings)],
    [tr("عدد الوحدات", "Number of units"), Number(f.units)],
  ];
  return (
    <Shell w={480}>
      <Head icon={<XIcon name="check" size={30} />} title={tr("تم إنشاء حسابك", "Your account is created")}>
        {tr("سيتواصل معك أحد موظفينا قريباً لتفعيل حسابك.", "One of our team will contact you shortly to activate your account.")}
      </Head>
      <div className="au-form">
        <section className="au-sum" aria-label={tr("ملخص الحساب", "Account summary")}>
          <h2>{tr("ملخص الحساب", "Account summary")}</h2>
          <dl>
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <div className="au-sum-planwrap">
            <span className="au-sum-ov">{tr("الباقة المختارة", "Selected plan")}</span>
            <PlanCard p={plan} staticCard />
          </div>
          {plan.k !== "demo" && <p className="au-sum-note">{tr("تبدأ الباقة بعد تفعيل الحساب، ويمكنك تغييرها لاحقاً.", "The plan starts once your account is activated. You can change it later.")}</p>}
        </section>
        <div className="au-demo">
          <span className="ic">
            <XIcon name="time" size={20} />
          </span>
          <div>
            <b>{tr("استكشف النظام بالحساب التجريبي", "Explore with the demo account")}</b>
            <span>{tr("حتى يتم التفعيل، جرّب النظام ببيانات تجريبية، وأكمل بيانات حسابك ومستنداته من لوحة التحكم.", "Until activation, try the system with sample data, and complete your account details and documents from the dashboard.")}</span>
          </div>
        </div>
      </div>
      <div className="au-acts">
        <Button size="lg" block onClick={() => navigate("/dashboard")}>
          {tr("الذهاب إلى لوحة التحكم", "Go to demo account")}
        </Button>
        <div className="au-sub">
          <a className="au-link" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <XIcon name="wa" size={16} />
            {tr("تواصل معنا عبر واتساب", "Contact us on WhatsApp")}
          </a>
        </div>
      </div>
    </Shell>
  );
}

// Legal copy from the design (src/design/project/auth/screens-signup.jsx).
export function TermsBody() {
  const { en } = useLang();
  return en ? (
    <div className="au-terms">
      <p>
        Last updated: <Ltr>1/11/2026</Ltr>
      </p>
      <h3>Using the service</h3>
      <p>The platform is used to manage properties and collect rent in Kuwait. The account holder is responsible for the accuracy of the data and documents provided.</p>
      <h3>Data and documents</h3>
      <p>Warba keeps uploaded documents only to verify your account and does not share them with any third party without your consent.</p>
      <h3>Payments</h3>
      <p>Payments are processed through the KNET gateway and are subject to the plan fees Warba confirms when your request is approved.</p>
    </div>
  ) : (
    <div className="au-terms">
      <p>
        آخر تحديث: <Ltr>1/11/2026</Ltr>
      </p>
      <h3>استخدام الخدمة</h3>
      <p>تُستخدم المنصة لإدارة العقارات وتحصيل الإيجارات في دولة الكويت، ويتحمل صاحب الحساب مسؤولية صحة البيانات والمستندات المقدمة.</p>
      <h3>البيانات والمستندات</h3>
      <p>تحتفظ وربة بالمستندات المرفوعة لغرض التحقق من الحساب فقط، ولا تشاركها مع أي طرف آخر دون موافقتك.</p>
      <h3>المدفوعات</h3>
      <p>تتم المدفوعات عبر بوابة كي نت، وتخضع لرسوم الباقة التي تؤكدها وربة عند الموافقة على الطلب.</p>
    </div>
  );
}
