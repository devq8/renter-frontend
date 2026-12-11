// Tenant registration from a company's invite link: /signup/tenant/:uid.
// Design: "Tenant Registration - Frames" (src/design/Property Management Dashboard/ten/register.jsx):
// six steps (type, name, WhatsApp code, account, ID and address, documents), a review,
// then a done screen; plus the invite-link states (checking, invalid or expired).
// Rules and the request are in ./model.js.
import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import "../../../assets/warba/tokens.css";
import "../flow/auth.css";
import "./register.css";
import { Button, Icon as DsIcon, Input, Logo, ProgressBar, Spinner } from "../flow/ds";
import { LangProvider, useLang } from "../flow/lang";
import { Countdown, Err, Field, Ltr, Otp, XIcon } from "../flow/parts";
import { getManagerName, sendOTPCode, verifyOTPCode } from "../../../utils/api/utils";
import { addTenant } from "../../../utils/api/tenants";
import { notify } from "../../../utils/toast/notify";
import icons from "./icons";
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

export function Icon({ name, size = 20, className }) {
  const d = icons[name];
  if (!d) return null;
  return <svg width={size} height={size} viewBox={d.viewBox} fill="none" aria-hidden="true" className={className} dangerouslySetInnerHTML={{ __html: d.body }} />;
}

// A labelled text input with its hint or error, as on the sign-in pages.
function TextField({ id, label, required, optional, hint, err, ltr, ...input }) {
  const { tr } = useLang();
  return (
    <Field
      id={id}
      label={
        <>
          {label}
          {required && <span className="tr-req" aria-hidden="true"> *</span>}
          {optional && <span className="tr-opt"> · {tr("اختياري", "Optional")}</span>}
        </>
      }
      err={err}
      hint={hint}
      ltr={ltr}
    >
      <Input id={id} size="lg" error={!!err} aria-required={required || undefined} {...input} />
    </Field>
  );
}

function LangSwitch() {
  const { en, toggle, tr } = useLang();
  return (
    <div className="tr-seg" role="group" aria-label={tr("اللغة", "Language")}>
      <button type="button" aria-pressed={en} onClick={() => !en && toggle()} lang="en">
        EN
      </button>
      <button type="button" aria-pressed={!en} onClick={() => en && toggle()} lang="ar">
        عربي
      </button>
    </div>
  );
}

function Steps({ step, max, done, onGo, busy }) {
  const { tr } = useLang();
  return (
    <>
      <div className="tr-stp-m">
        <div className="tr-stp-m-r">
          <b>{step < LAST ? tr(`الخطوة ${step} من ${LAST - 1}`, `Step ${step} of ${LAST - 1}`) : tr("الخطوة الأخيرة", "Final step")}</b>
          <span>{tr(...STEPS[step - 1].short)}</span>
        </div>
        <ProgressBar value={step < LAST ? (step / (LAST - 1)) * 100 : 100} height={6} />
      </div>
      <ol className="tr-stp" aria-label={tr("خطوات التسجيل", "Registration steps")}>
        {STEPS.map((s, i) => {
          const n = i + 1;
          const cur = n === step;
          const isDone = !cur && n <= max && done(n);
          return (
            <li key={n} className={(cur ? "cur" : "") + (isDone ? " done" : "")}>
              <button type="button" className="tr-stp-btn" disabled={!isDone || busy} aria-current={cur ? "step" : undefined} onClick={() => onGo(n)}>
                <span className="tr-stp-b">{isDone ? <Icon name="Checkmark" size={18} /> : n}</span>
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
    <div className="tr-card tr-skel" aria-busy="true" aria-label={tr("جارٍ التحقق من رابط الدعوة", "Checking the invite link")}>
      <span style={{ width: "60%", height: 14 }} />
      <span style={{ width: 200, height: 22 }} />
      <span style={{ width: "70%", height: 12 }} />
      <div className="tr-rc-g">
        <span style={{ height: 84 }} />
        <span style={{ height: 84 }} />
      </div>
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

  const arrow = (n) => <Icon name={n} size={18} className={en ? undefined : "tr-flip"} />;
  const who = managerName(invite.data, en);

  let content;
  if (!uid || invite.isError) {
    content = (
      <div className="tr-card tr-empty" role="alert">
        <span className="tr-empty-ic">
          <Icon name="Link" size={28} />
        </span>
        <h2>{tr("رابط الدعوة غير صالح أو منتهي الصلاحية", "This invite link is invalid or has expired")}</h2>
        <p>{tr("اطلب من مدير العقار إرسال رابط تسجيل جديد إليك.", "Ask your property manager to send you a new registration link.")}</p>
      </div>
    );
  } else if (invite.isLoading) {
    content = <Skeleton />;
  } else if (done) {
    content = (
      <div className="tr-card tr-done" role="status">
        <span className="tr-done-ic">
          <Icon name="CheckmarkCircle" size={40} />
        </span>
        <h2>{tr("تم إرسال معلوماتك بنجاح.", "Your information has been submitted successfully.")}</h2>
        <p>{tr("يمكنك الآن تسجيل الدخول برقم واتساب وكلمة المرور.", "You can now sign in with your WhatsApp number and password.")}</p>
        <Button size="lg" onClick={() => navigate("/signin")}>
          {tr("تسجيل الدخول", "Sign in")}
        </Button>
      </div>
    );
  } else {
    let body;
    if (step === 1) {
      const TYPES = [
        ["individual", "Person", tr("فرد", "Individual"), tr("تستأجر لنفسك ولعائلتك.", "You are renting for yourself and your family.")],
        ["company", "Business", tr("شركة", "Company"), tr("تستأجر باسم شركة.", "You are renting under a company name.")],
      ];
      body = (
        <div className="tr-f">
          <div className="tr-rc-g" role="radiogroup" aria-label={tr("نوع المستأجر", "Tenant type")}>
            {TYPES.map(([k, ic, t1, t2]) => (
              <label key={k} className={"tr-rc" + (d.type === k ? " on" : "")}>
                <span className="tr-rc-ic">
                  <Icon name={ic} size={22} />
                </span>
                <span className="tr-rc-t">
                  <b>{t1}</b>
                  <small>{t2}</small>
                </span>
                <input type="radio" name="ttype" value={k} checked={d.type === k} onChange={() => up({ type: k })} />
              </label>
            ))}
          </div>
          {d.type === "company" && (
            <div className="tr-fg tr-rise">
              <TextField id="r-coEn" label={tr("اسم الشركة بالإنجليزية", "Company name in English")} required value={d.coEn} onChange={(e) => up({ coEn: e.target.value })} onBlur={touch("coEn")} err={err("coEn")} hint={tr("سيظهر هذا الاسم في جميع الإيصالات", "This will be shown in all receipts")} dir="ltr" lang="en" />
              <TextField id="r-coAr" label={tr("اسم الشركة بالعربية", "Company name in Arabic")} required value={d.coAr} onChange={(e) => up({ coAr: e.target.value })} onBlur={touch("coAr")} err={err("coAr")} hint={tr("سيظهر هذا الاسم في جميع الإيصالات", "This will be shown in all receipts")} dir="rtl" lang="ar" />
            </div>
          )}
        </div>
      );
    } else if (step === 2) {
      body = (
        <div className="tr-fg">
          <TextField id="r-nameEn" label={tr("الاسم بالإنجليزية", "English name")} required autoComplete="name" value={d.nameEn} onChange={(e) => up({ nameEn: e.target.value })} onBlur={touch("nameEn")} err={err("nameEn")} hint={tr("كما هو مكتوب في البطاقة المدنية", "As written in your Civil ID")} dir="ltr" lang="en" />
          <TextField id="r-nameAr" label={tr("الاسم بالعربية", "Arabic name")} required value={d.nameAr} onChange={(e) => up({ nameAr: e.target.value })} onBlur={touch("nameAr")} err={err("nameAr")} hint={tr("كما هو مكتوب في البطاقة المدنية", "As written in your Civil ID")} dir="rtl" lang="ar" />
        </div>
      );
    } else if (step === 3) {
      const locked = d.otp === "verified";
      const sentish = ["sent", "checking", "error"].includes(d.otp);
      body = (
        <div className="tr-f">
          <div className="tr-wa">
            <TextField
              id="r-wa"
              label={tr("رقم واتساب", "WhatsApp number")}
              required
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              value={d.wa}
              disabled={locked || sentish || d.otp === "sending"}
              prefix={<Ltr>+965</Ltr>}
              suffix={locked ? <Icon name="Lock" size={16} /> : undefined}
              onChange={(e) => up({ wa: onlyDigits(e.target.value, 8) })}
              onBlur={touch("wa")}
              err={!locked ? err("wa") : undefined}
              hint={!locked ? tr("8 أرقام، رقم كويتي", "8 digits, Kuwaiti number") : undefined}
              ltr
            />
            {!locked && !sentish && (
              <Button loading={d.otp === "sending"} onClick={send} size="lg">
                <WhatsAppIcon />
                {d.otp === "sending" ? tr("جارٍ الإرسال…", "Sending…") : tr("إرسال الرمز", "Send code")}
              </Button>
            )}
          </div>
          {locked && (
            <div className="tr-verified" role="status">
              <Icon name="CheckmarkCircle" size={20} />
              {tr("تم تأكيد الرقم", "Number verified")}
            </div>
          )}
          {sentish && (
            <div className="tr-otp-w">
              <span className="tr-otp-l" id="otp-l">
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
                    <Icon name="Warning" size={16} />
                    {tr("فشل التحقق. يرجى المحاولة مرة أخرى.", "Verification failed. Please try again.")}
                  </>
                )}
              </div>
              <div className="tr-otp-r">
                <Countdown
                  key={resendAt}
                  from={RESEND_SECONDS}
                  wait={(t) => (
                    <span>
                      {tr("إعادة الإرسال خلال ", "Resend in ")}
                      <Ltr>{t}</Ltr>
                    </span>
                  )}
                  done={
                    <button type="button" className="tr-lnk" onClick={send}>
                      {tr("إعادة إرسال الرمز", "Resend code")}
                    </button>
                  }
                />
                <button type="button" className="tr-lnk" onClick={changeNumber} disabled={d.otp === "checking"}>
                  {tr("تغيير الرقم", "Change number")}
                </button>
              </div>
            </div>
          )}
        </div>
      );
    } else if (step === 4) {
      body = (
        <div className="tr-fg">
          <div className="tr-full">
            <TextField id="r-email" label={tr("البريد الإلكتروني", "Email")} required type="email" autoComplete="email" value={d.email} onChange={(e) => up({ email: e.target.value.trim() })} onBlur={touch("email")} err={err("email")} ltr />
          </div>
          <PassInput id="r-pw" label={tr("كلمة المرور", "Password")} value={d.pw} onChange={(v) => up({ pw: v })} onBlur={touch("pw")} err={err("pw")} hint={tr("8 أحرف على الأقل", "At least 8 characters")} />
          <PassInput id="r-pw2" label={tr("تأكيد كلمة المرور", "Confirm password")} value={d.pw2} onChange={(v) => up({ pw2: v })} onBlur={touch("pw2")} err={err("pw2")} />
        </div>
      );
    } else if (step === 5) {
      body = (
        <div className="tr-fg">
          <div className="tr-full">
            <TextField id="r-civ" label={tr("الرقم المدني", "Civil ID")} required inputMode="numeric" value={d.civilId} onChange={(e) => up({ civilId: onlyDigits(e.target.value, 12) })} onBlur={touch("civilId")} err={err("civilId")} hint={tr("12 رقماً", "12 digits")} ltr />
          </div>
          <div className="tr-full">
            <TextField id="r-adr" label={tr("العنوان", "Address")} required value={d.address} onChange={(e) => up({ address: e.target.value })} onBlur={touch("address")} err={err("address")} hint={tr("مثال: خيطان - قطعة 9 - شارع 25 - مبنى 13", "e.g. Khaitan - Block 9 - Street 25 - Building 13")} />
          </div>
          <TextField id="r-sp" label={tr("الكفيل", "Sponsor")} optional value={d.sponsor} onChange={(e) => up({ sponsor: e.target.value })} />
          <TextField id="r-paci" label={tr("الرقم الآلي (PACI)", "PACI")} optional inputMode="numeric" value={d.paci} onChange={(e) => up({ paci: onlyDigits(e.target.value, 12) })} ltr />
        </div>
      );
    } else if (step === 6) {
      const browse = () => fileRef.current && fileRef.current.click();
      body = (
        <div className="tr-f">
          <p className="tr-help">{tr("ارفع البطاقات المدنية وجوازات السفر وعقد الزواج لك ولعائلتك (الزوجة والأبناء).", "Upload Civil IDs, passports and marriage certificate for you and your family (wife and children).")}</p>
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
              <Icon name="CloudUpload" size={24} />
            </span>
            <span>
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
                  <Icon name="Warning" size={14} />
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
                      <Icon name={/\.pdf$/i.test(f.name) ? "DocumentText" : "Image"} size={16} />
                    </span>
                    <span className="tr-frow-t">
                      <b title={f.name}>{f.name}</b>
                      <small>
                        <Ltr>{fileSize(f.size)}</Ltr>
                      </small>
                    </span>
                    <button
                      type="button"
                      className="tr-x"
                      aria-label={tr("إزالة ", "Remove ") + f.name}
                      onClick={() => {
                        setFiles((l) => l.filter((_, k) => k !== i));
                        setFileErrors([]);
                      }}
                    >
                      <Icon name="Close" size={18} />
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
        <section className="tr-rv-s">
          <div className="tr-rv-h">
            <b>{title}</b>
            <button type="button" className="tr-lnk" onClick={() => goto(n)} disabled={busy}>
              <Icon name="Pencil" size={14} />
              {tr("تعديل", "Edit")}
            </button>
          </div>
          <dl className="tr-rv-dl">
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v || <span className="tr-muted">—</span>}</dd>
              </div>
            ))}
          </dl>
        </section>
      );
      const company = d.type === "company";
      body = (
        <div className="tr-rv">
          {S(1, tr(...STEPS[0].title), [
            [tr("النوع", "Type"), company ? tr("شركة", "Company") : tr("فرد", "Individual")],
            ...(company
              ? [
                  [tr("اسم الشركة بالإنجليزية", "Company name in English"), d.coEn],
                  [tr("اسم الشركة بالعربية", "Company name in Arabic"), d.coAr],
                ]
              : []),
          ])}
          {S(2, tr(...STEPS[1].title), [
            [tr("الاسم بالإنجليزية", "English name"), d.nameEn],
            [tr("الاسم بالعربية", "Arabic name"), d.nameAr],
          ])}
          {S(3, tr("رقم واتساب", "WhatsApp number"), [
            [
              tr("الرقم", "Number"),
              <>
                <Ltr>+965 {d.wa}</Ltr>
                <Icon name="CheckmarkCircle" size={16} className="tr-ok" />
              </>,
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
        <Steps step={step} max={max} done={valid} onGo={goto} busy={busy} />
        <div className="tr-card tr-rg">
          <div className="tr-h">
            <h2>{tr(...STEPS[step - 1].title)}</h2>
            {desc && <p>{desc}</p>}
          </div>
          {body}
          {submitError && step === LAST && (
            <div className="tr-submit-err">
              <Err>{submitError}</Err>
            </div>
          )}
          <div className="tr-nav">
            {step > 1 ? (
              <Button variant="ghost" onClick={() => goto(step - 1)} disabled={busy}>
                {arrow("ArrowBack")}
                {tr("السابق", "Back")}
              </Button>
            ) : (
              <span />
            )}
            {step < LAST ? (
              <Button onClick={next} disabled={!valid(step)}>
                {tr("التالي", "Next")}
                {arrow("ArrowForward")}
              </Button>
            ) : (
              <Button loading={busy} onClick={register}>
                {busy ? tr("جارٍ التسجيل…", "Registering…") : tr("تسجيل", "Register")}
              </Button>
            )}
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="tr-page">
      <header className="tr-top">
        <Logo lang={en ? "en" : "ar"} height={52} alt={tr("وربة المتحدة العقارية", "Warba United Co.")} />
        <LangSwitch />
      </header>
      <main className="tr-main" ref={topRef}>
        {invite.isSuccess && !done && who && (
          <p className="tr-with">
            <span className="tr-av" aria-hidden="true">
              {who.trim().split(/\s+/).slice(0, 2).map((w) => [...w][0]).join("")}
            </span>
            <span>
              {tr("أنت تسجّل لدى ", "You are registering with ")}
              <b>{who}</b>.
            </span>
          </p>
        )}
        {content}
      </main>
    </div>
  );
}

// Password with a show/hide toggle and a hint, like the design's account step.
function PassInput({ id, label, value, onChange, onBlur, err, hint }) {
  const { tr } = useLang();
  const [show, setShow] = React.useState(false);
  return (
    <TextField
      id={id}
      label={label}
      required
      type={show ? "text" : "password"}
      autoComplete="new-password"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      err={err}
      hint={hint}
      suffix={
        <button type="button" className="tr-eye" aria-label={show ? tr("إخفاء كلمة المرور", "Hide password") : tr("إظهار كلمة المرور", "Show password")} aria-pressed={show} onClick={() => setShow(!show)}>
          {show ? <XIcon name="eyeOff" size={20} /> : <DsIcon name="Eye" size={20} />}
        </button>
      }
    />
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

// The WhatsApp glyph (Material icons).
function WhatsAppIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.75 13.96c.25.13.41.2.46.3.06.11.04.61-.21 1.18-.2.56-1.24 1.1-1.7 1.12-.46.02-.47.36-2.96-.73-2.49-1.09-3.99-3.75-4.11-3.92-.12-.17-.96-1.38-.92-2.61.05-1.22.69-1.8.95-2.04.24-.26.51-.29.68-.26h.47c.15 0 .36-.06.55.45l.69 1.87c.06.13.1.28.01.44l-.27.41-.39.42c-.12.12-.26.25-.12.5.12.26.62 1.09 1.32 1.78.91.88 1.71 1.17 1.95 1.3.24.14.39.12.54-.04l.81-.94c.19-.25.35-.19.58-.11l1.67.88M12 2a10 10 0 0 1 10 10 10 10 0 0 1-10 10c-1.97 0-3.8-.57-5.35-1.55L2 22l1.55-4.65A9.969 9.969 0 0 1 2 12 10 10 0 0 1 12 2m0 2a8 8 0 0 0-8 8c0 1.72.54 3.31 1.46 4.61L4.5 19.5l2.89-.96A7.95 7.95 0 0 0 12 20a8 8 0 0 0 8-8 8 8 0 0 0-8-8z" />
    </svg>
  );
}
