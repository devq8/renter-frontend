// Auth screens, ported from ../mullak_frontend_web/src/design/mullak/AuthFlow.dc.html and wired to
// the backend (users/APIs). Sign-up is three steps (phone + WhatsApp code,
// account, account type); "Create account" then opens the plan popup, which
// registers the account with the chosen plan.
//
// Every screen gets `a` from AuthFlow: a.f (form values), a.ui (errors,
// loading, alerts), a.ctx (what the OTP screen verifies: "reset" | "signup"),
// a.set / a.setUi to patch them, and a.go(screen, uiPatch, ctx) to move.
import React from "react";
import { useNavigate } from "react-router-dom";
import { useLogin } from "../../../utils/auth";
import { confirmPasswordReset, sendResetCode, sendSignupCode, verifyResetCode, verifySignupCode } from "../../../utils/api/auth";
import { Alert, Button, Checkbox, Input } from "./ds";
import { useLang } from "./lang";
import PlanPopup from "./planPopup";
import { Choice, Countdown, Err, Field, Head, Ltr, Otp, PassField, PhoneField, Rules, SI, SIcon, Shell, TermsContext, UsernameField, e164, fmtPhone, passOk, phoneError, savePassword } from "./parts";

const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v || "");
const statusOf = (error) => error?.response?.status;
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
      <Head big title={tr("تسجيل الدخول", "Sign in")}>{tr("أهلاً بعودتك", "Welcome back")}</Head>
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
      <Head lg tone={tone} icon={<SIcon d={SI[icon] || SI.checkCircle} size={icon === "checkCircle" ? 40 : 36} />} title={title}>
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
const SIGNUP_STEPS = 3;

export function OtpScreen({ a }) {
  const { tr } = useLang();
  const { f, ui, ctx } = a;
  const st = ui.otp || "idle";
  const signup = ctx === "signup";
  const cc = (signup ? f.scc : f.rcc) || "+965";
  const digits = signup ? f.phone : f.rphone;
  const phone = e164(cc, digits);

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
        <SIcon d={SI.check} size={16} stroke={2.5} />
        {tr("تم التحقق", "Verified")}
      </span>
    ),
  }[st];
  const back = () => a.go(signup ? "su1" : "forgot");
  const resendLink = (
    <span>
      {tr("لم يصلك الرمز؟", "Didn't get the code?")}{" "}
      <button type="button" className="au-link" onClick={resend}>
        {tr("إعادة إرسال الرمز", "Resend code")}
      </button>
    </span>
  );
  return (
    <Shell w={400} signup={signup} step={signup ? 1 : undefined} total={SIGNUP_STEPS} onBack={back}>
      <div className="au-head">
        <h1 className="au-h1">{tr("أدخل رمز التحقق", "Enter verification code")}</h1>
        <p>
          {tr("أرسلنا رمزاً من", "We sent a")} <Ltr>4</Ltr> {tr("أرقام عبر واتساب إلى", "-digit code on WhatsApp to")}{" "}
          <b>
            <Ltr>
              {cc} {fmtPhone(digits)}
            </Ltr>
          </b>
        </p>
        <button type="button" className="au-link au-change" onClick={back}>
          {tr("تعديل الرقم", "Change number")}
        </button>
      </div>
      <form className="au-form au-form-otp" onSubmit={onEnter(() => (f.otp || "").length === 4 && verify(f.otp))}>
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
              done={resendLink}
              wait={(t) => (
                <span className="au-resend-wait">
                  {tr("يمكنك إعادة المحاولة بعد", "You can try again in")} <Ltr>{t}</Ltr>
                </span>
              )}
            />
          ) : (
            <Countdown
              key={ui.resendKey}
              from={ui.cd ?? 179}
              done={resendLink}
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
    <Shell signup step={1} total={SIGNUP_STEPS}>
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
          label={tr("رقم هاتف الواتساب", "WhatsApp number")}
          hint={tr("سنرسل رمز التحقق إلى هذا الرقم عبر واتساب.", "We'll send the verification code to this number on WhatsApp.")}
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
  ["spass2", "su2-pass2", f.spass2 !== f.spass || !f.spass2 ? tr("كلمتا المرور غير متطابقتين", "Passwords don't match") : ""],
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
    <Shell signup step={2} total={SIGNUP_STEPS} onBack={() => a.go("su1")}>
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
            <SIcon d={SI.check} size={14} stroke={2.5} />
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
        <PassField
          id="su2-pass2"
          label={tr("تأكيد كلمة المرور", "Confirm password")}
          autoComplete="new-password"
          value={f.spass2}
          err={E.spass2}
          onChange={(v) => a.set({ spass2: v })}
          onBlur={() => f.spass2 && setErr("spass2", f.spass2 !== f.spass ? tr("كلمتا المرور غير متطابقتين", "Passwords don't match") : "")}
        />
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

const MAX_COUNT = 100000;
const toDigits = (v) =>
  v
    .replace(/[٠-٩۰-۹]/g, (d) => d.charCodeAt(0) & 15)
    .replace(/\D/g, "")
    .slice(0, 6);

export function Su3({ a }) {
  const { tr } = useLang();
  const openTerms = React.useContext(TermsContext);
  const { f } = a;
  const { E, setErr, check } = useForm(a);
  const [pop, setPop] = React.useState(false);
  const closePop = React.useCallback(() => setPop(false), []);
  const countError = (v, emptyMsg) => {
    if (!v) return emptyMsg;
    const n = Number(v);
    if (!n || n < 1) return tr("أدخل رقماً أكبر من صفر", "Enter a number greater than zero");
    if (n > MAX_COUNT) return tr("الرقم كبير جداً", "Number is too large");
    return "";
  };
  const counts = [
    { k: "buildings", label: tr("عدد المباني", "Number of buildings"), empty: tr("أدخل عدد المباني", "Enter number of buildings") },
    { k: "units", label: tr("عدد الوحدات الإجمالي", "Total number of units"), hint: tr("إجمالي الوحدات في جميع المباني", "Total units across all buildings"), empty: tr("أدخل عدد الوحدات", "Enter number of units") },
  ];
  const submit = () =>
    check([
      ["type", "su3-type", f.type ? "" : tr("اختر نوع الحساب", "Choose an account type")],
      ...counts.map((c) => [c.k, "su3-" + c.k, countError(f[c.k], c.empty)]),
      ["agree", "su3-agree", f.agree ? "" : tr("يجب الموافقة على الشروط للمتابعة", "Agree to the terms to continue")],
    ]) && setPop(true);
  const pick = (type) => {
    a.set({ type });
    setErr("type", "");
  };
  const agree = () => {
    a.set({ agree: true });
    setErr("agree", "");
  };
  return (
    <Shell signup step={3} total={SIGNUP_STEPS} onBack={() => a.go("su2")}>
      <Head title={tr("بيانات الحساب", "Account details")}>
        {tr("يمكنك إكمال بقية البيانات، مثل الاسم القانوني والمستندات، لاحقاً من لوحة التحكم عند تفعيل حسابك.", "You can complete the remaining details, like the legal name and documents, later from the dashboard when you activate your account.")}
      </Head>
      <form className="au-form" onSubmit={onEnter(submit)} noValidate>
        <div className="au-fld">
          <span className="au-lbl" id="su3-type-l">
            {tr("نوع الحساب", "Account type")}
          </span>
          <div className="au-grid2" role="radiogroup" aria-labelledby="su3-type-l" id="su3-type" tabIndex={-1}>
            <Choice on={f.type === "company"} onClick={() => pick("company")} icon={<SIcon d={SI.building} size={22} stroke={1.8} />} title={tr("حساب شركة", "Through a company")} desc={tr("عقارات باسم شركة، مملوكة لها أو تديرها للغير.", "Properties in a company name, owned by it or managed for others.")} />
            <Choice on={f.type === "personal"} onClick={() => pick("personal")} icon={<SIcon d={SI.person} size={22} stroke={1.8} />} title={tr("ملكية شخصية", "Personally owned")} desc={tr("عقارات باسم أفراد، مملوكة لك أو تديرها للغير.", "Properties in personal names, owned by you or managed for others.")} />
          </div>
          {E.type && <Err>{E.type}</Err>}
        </div>
        <div className="au-demo">
          <SIcon d={SI.building} size={18} stroke={1.8} />
          <div>
            <b>{tr("لماذا نحتاج هذه البيانات؟", "Why do we ask this?")}</b>
            <span>
              {tr(
                "نستخدمها لتهيئة حسابك بالشكل الأنسب، واقتراح الباقة التي تناسب حجم عملك.",
                "We use this to tailor your account and suggest the plan that fits your portfolio size."
              )}
            </span>
          </div>
        </div>
        <div className="au-grid2">
          {counts.map((c) => (
            <Field key={c.k} id={"su3-" + c.k} label={c.label} hint={E[c.k] ? undefined : c.hint} err={E[c.k]}>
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
        <div className="au-agree">
          <div className="au-agree-row">
            <Checkbox
              id="su3-agree"
              checked={!!f.agree}
              onChange={(e) => {
                a.set({ agree: e.target.checked });
                e.target.checked && setErr("agree", "");
              }}
              label={tr("أوافق على", "I agree to the")}
            />
            <span className="au-agree-links">
              <button type="button" className="au-link" onClick={() => openTerms("terms", agree)}>
                {tr("الشروط والأحكام", "Terms & conditions")}
              </button>
              {tr(" و", " and ")}
              <button type="button" className="au-link" onClick={() => openTerms("privacy", agree)}>
                {tr("سياسة الخصوصية", "Privacy policy")}
              </button>
            </span>
          </div>
          {E.agree && <Err>{E.agree}</Err>}
        </div>
      </form>
      <div className="au-acts">
        <Button size="lg" block onClick={submit}>
          {tr("إنشاء الحساب", "Create account")}
        </Button>
      </div>
      {pop && <PlanPopup a={a} onClose={closePop} />}
    </Shell>
  );
}

// Legal copy from the design (../mullak_frontend_web/src/design/mullak/AuthFlow.dc.html, termsBody).
export function TermsBody() {
  const { tr } = useLang();
  const sections = [
    [tr("استخدام الخدمة", "Using the service"), tr("تُستخدم المنصة لإدارة العقارات وتحصيل الإيجارات في دولة الكويت، ويتحمل صاحب الحساب مسؤولية صحة البيانات والمستندات المقدمة.", "The platform is used to manage properties and collect rent in Kuwait. The account holder is responsible for the accuracy of the data and documents provided.")],
    [tr("البيانات والمستندات", "Data and documents"), tr("تحتفظ وربة بالمستندات المرفوعة لغرض التحقق من الحساب فقط، ولا تشاركها مع أي طرف آخر دون موافقتك.", "Warba keeps uploaded documents only to verify your account and does not share them with any third party without your consent.")],
    [tr("المدفوعات", "Payments"), tr("تتم المدفوعات عبر بوابة كي نت، وتخضع لرسوم الباقة التي تؤكدها وربة عند الموافقة على الطلب.", "Payments are processed through the KNET gateway and are subject to the plan fees Warba confirms when your request is approved.")],
  ];
  return (
    <div className="au-terms">
      <p className="au-terms-upd">
        {tr("آخر تحديث:", "Last updated:")} <Ltr>1/11/2026</Ltr>
      </p>
      {sections.map(([h, p]) => (
        <React.Fragment key={h}>
          <h3>{h}</h3>
          <p>{p}</p>
        </React.Fragment>
      ))}
    </div>
  );
}
