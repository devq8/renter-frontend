// Shared pieces of the auth screens, ported from src/design/project/auth/parts.jsx.
import React from "react";
import { useNavigate } from "react-router-dom";
import { Button, Input, Icon, Logo, ProgressBar } from "./ds";
import { useLang } from "./lang";
import { XI, GOOGLE_MARK } from "./xicons";
import showContract from "../../../assets/warba/showcase/contract.webp";
import showContractEn from "../../../assets/warba/showcase/contract-en.webp";
import showInvoices from "../../../assets/warba/showcase/invoices.webp";
import showInvoicesEn from "../../../assets/warba/showcase/invoices-en.webp";
import showDashboard from "../../../assets/warba/showcase/dashboard.webp";
import showDashboardEn from "../../../assets/warba/showcase/dashboard-en.webp";
import showProperties from "../../../assets/warba/showcase/properties.webp";
import showPropertiesEn from "../../../assets/warba/showcase/properties-en.webp";

// Served from public/ (the file has embedded metadata the SVG loader cannot parse).
const kwFlag = process.env.PUBLIC_URL + "/warba/flags/kw.svg";

// Warba's WhatsApp number (the sender in backend users/verify.py).
export const WHATSAPP_URL = "https://wa.me/96566600499";

export function XIcon({ name, size = 20, style }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={style} dangerouslySetInnerHTML={{ __html: XI[name] }} />;
}

export const fmtPhone = (d) => ((d || "").length > 4 ? d.slice(0, 4) + " " + d.slice(4) : d || "");
export const fmtTime = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
export const Ltr = ({ children }) => (
  <span dir="ltr" className="num" style={{ unicodeBidi: "isolate", whiteSpace: "nowrap" }}>
    {children}
  </span>
);

export function LangLink({ className }) {
  const { en, toggle } = useLang();
  return (
    <a
      href="#lang"
      className={className}
      lang={en ? "ar" : "en"}
      onClick={(e) => {
        e.preventDefault();
        toggle();
      }}
    >
      {en ? "عربي" : "English"}
    </a>
  );
}

const SHOWCASE = [
  { img: [showContract, showContractEn], t: ["العقود", "Contracts"], d: ["تابع كل عقد من مكان واحد: الوحدة، قيمة الإيجار، تواريخ الدفع، وحالة كل فاتورة.", "Track every contract in one place: the unit, rent amount, payment dates and the status of each invoice."] },
  { img: [showInvoices, showInvoicesEn], t: ["الفواتير", "Invoices"], d: ["أصدر فواتير الإيجار والماء والكهرباء، وأرسل روابط الدفع والتذكيرات للمستأجرين تلقائياً.", "Issue rent, water and electricity invoices, and send tenants payment links and reminders automatically."] },
  { img: [showDashboard, showDashboardEn], t: ["لوحة التحكم", "Dashboard"], d: ["نظرة سريعة على التحصيل والمبالغ المتأخرة وأداء عقاراتك.", "A quick view of collections, overdue amounts and how your properties are performing."] },
  { img: [showProperties, showPropertiesEn], t: ["العقارات", "Properties"], d: ["أدر العقارات والوحدات والمستأجرين من مكان واحد.", "Manage properties, units and tenants from one place."] },
];

function Showcase() {
  const { en, tr } = useLang();
  const navigate = useNavigate();
  const [i, setI] = React.useState(0);
  const L = en ? 1 : 0;
  const go = (n) => setI((n + SHOWCASE.length) % SHOWCASE.length);
  const s = SHOWCASE[i];
  return (
    <aside className="au-show" aria-label={tr("جولة في النظام", "Product tour")}>
      <div className="au-show-top">
        <LangLink className="au-show-lang" />
        <Button size="lg" onClick={() => navigate("/signup")}>
          {tr("إنشاء حساب", "Sign up")}
        </Button>
      </div>
      <div className="au-dev">
        <div className="au-dev-scr">
          {SHOWCASE.map((x, k) => (
            <img key={k + "-" + L} src={x.img[L]} alt="" aria-hidden="true" decoding="async" className={k === i ? "on" : ""} />
          ))}
        </div>
      </div>
      <div className="au-show-txt" key={i}>
        <div className="au-show-h">
          <h2>{s.t[L]}</h2>
          <span className="num" dir="ltr">
            {String(i + 1).padStart(2, "0")}/{String(SHOWCASE.length).padStart(2, "0")}
          </span>
        </div>
        <p>{s.d[L]}</p>
      </div>
      <div className="au-show-nav">
        <button type="button" onClick={() => go(i - 1)}>
          <Icon name={en ? "ChevronBack" : "ChevronForward"} size={18} />
          {tr("السابق", "Previous")}
        </button>
        <div className="au-dots">
          {SHOWCASE.map((x, k) => (
            <button key={k} type="button" aria-label={x.t[L]} className={k === i ? "on" : ""} onClick={() => go(k)} />
          ))}
        </div>
        <button type="button" onClick={() => go(i + 1)}>
          {tr("التالي", "Next")}
          <Icon name={en ? "ChevronForward" : "ChevronBack"} size={18} />
        </button>
      </div>
    </aside>
  );
}

function AuLogo({ height }) {
  const { lang, tr } = useLang();
  return <Logo lang={lang} height={height} alt={tr("وربة المتحدة العقارية", "Warba United Co.")} />;
}

function FootLinks({ onTerms }) {
  const { tr } = useLang();
  return (
    <React.Fragment>
      <a
        href="#terms"
        onClick={(e) => {
          e.preventDefault();
          onTerms && onTerms();
        }}
      >
        {tr("الشروط والأحكام", "Terms & conditions")}
      </a>
      <span aria-hidden="true">·</span>
      <a href="/privacy-policy" target="_blank" rel="noopener noreferrer">
        {tr("سياسة الخصوصية", "Privacy policy")}
      </a>
      <span aria-hidden="true">·</span>
      <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
        {tr("تواصل معنا", "Contact us")}
      </a>
    </React.Fragment>
  );
}

// The terms modal lives in AuthFlow; Shell reaches it through this context.
export const TermsContext = React.createContext(() => {});

function SplitShell({ children }) {
  const openTerms = React.useContext(TermsContext);
  return (
    <div className="au-split">
      <section className="au-pane">
        <header className="au-pane-top">
          <AuLogo height={52} />
        </header>
        <main className="au-pane-main">
          <div className="au-pane-form">{children}</div>
        </main>
        <footer className="au-foot au-pane-foot">
          <FootLinks onTerms={() => openTerms("terms")} />
        </footer>
      </section>
      <Showcase />
    </div>
  );
}

export function Shell({ w = 400, step, total, onBack, split, children }) {
  const { en, tr } = useLang();
  const openTerms = React.useContext(TermsContext);
  if (split) return <SplitShell>{children}</SplitShell>;
  return (
    <div className="au-page">
      <header className="au-top">
        <AuLogo height={56} />
      </header>
      <main className="au-main">
        <div className="au-card" style={{ "--w": w + "px" }}>
          {(step || onBack) && (
            <div className="au-prog">
              <div className="au-prog-row">
                {onBack && (
                  <button type="button" className="au-back" aria-label={tr("رجوع", "Back")} onClick={onBack}>
                    <Icon name={en ? "ArrowBack" : "ArrowForward"} size={20} />
                  </button>
                )}
                {step && (
                  <span className="au-step">
                    {tr("الخطوة", "Step")} <span className="num">{step}</span> {tr("من", "of")} <span className="num">{total}</span>
                  </span>
                )}
              </div>
              {step && <ProgressBar value={(step / total) * 100} height={4} />}
            </div>
          )}
          {children}
        </div>
      </main>
      <footer className="au-foot">
        <FootLinks onTerms={() => openTerms("terms")} />
        <span aria-hidden="true">·</span>
        <span className="au-lang">
          <XIcon name="globe" size={14} />
          <LangLink />
        </span>
      </footer>
    </div>
  );
}

export function Head({ icon, tone, lg, center, title, children }) {
  return (
    <div className={"au-head" + (center || icon ? " c" : "")}>
      {icon && <div className={"au-ico " + (tone || "") + (lg ? " lg" : "")}>{icon}</div>}
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </div>
  );
}

export const Err = ({ children }) => (
  <span className="au-err" role="alert">
    <XIcon name="alert" size={14} />
    <span>{children}</span>
  </span>
);

export function Field({ id, label, err, hint, ltr, children }) {
  return (
    <div className="au-fld">
      <label className="au-lbl" htmlFor={id}>
        {label}
      </label>
      <div dir={ltr ? "ltr" : undefined}>{children}</div>
      {err ? <Err>{err}</Err> : hint ? <span className="au-hint">{hint}</span> : null}
    </div>
  );
}

// Country codes the phone field recognises: n = digits, s = allowed first digits.
export const COUNTRY_CODES = [
  { c: "+965", iso: "KW", n: 8, s: ["41", "5", "6", "9"], ex: "9876 5432", ar: "الكويت", en: "Kuwait" },
  { c: "+966", iso: "SA", n: 9, s: "5", ex: "5123 45678", ar: "السعودية", en: "Saudi Arabia" },
  { c: "+971", iso: "AE", n: 9, s: "5", ex: "5012 34567", ar: "الإمارات", en: "the UAE" },
  { c: "+974", iso: "QA", n: 8, s: "3567", ex: "3312 3456", ar: "قطر", en: "Qatar" },
  { c: "+973", iso: "BH", n: 8, s: "3", ex: "3600 1234", ar: "البحرين", en: "Bahrain" },
  { c: "+968", iso: "OM", n: 8, s: "79", ex: "9212 3456", ar: "عُمان", en: "Oman" },
  { c: "+20", iso: "EG", n: 10, s: "1", ex: "1001 234567", ar: "مصر", en: "Egypt" },
  { c: "+962", iso: "JO", n: 9, s: "7", ex: "7901 23456", ar: "الأردن", en: "Jordan" },
  { c: "+961", iso: "LB", n: 8, s: "378", ex: "7112 3456", ar: "لبنان", en: "Lebanon" },
  { c: "+964", iso: "IQ", n: 10, s: "7", ex: "7912 345678", ar: "العراق", en: "Iraq" },
  { c: "+963", iso: "SY", n: 9, s: "9", ex: "9441 23456", ar: "سوريا", en: "Syria" },
  { c: "+970", iso: "PS", n: 9, s: "5", ex: "5991 23456", ar: "فلسطين", en: "Palestine" },
  { c: "+212", iso: "MA", n: 9, s: "67", ex: "6501 23456", ar: "المغرب", en: "Morocco" },
  { c: "+213", iso: "DZ", n: 9, s: "567", ex: "5512 34567", ar: "الجزائر", en: "Algeria" },
  { c: "+216", iso: "TN", n: 8, s: "2459", ex: "2012 3456", ar: "تونس", en: "Tunisia" },
  { c: "+249", iso: "SD", n: 9, s: "19", ex: "9112 31234", ar: "السودان", en: "Sudan" },
  { c: "+967", iso: "YE", n: 9, s: "7", ex: "7123 45678", ar: "اليمن", en: "Yemen" },
  { c: "+91", iso: "IN", n: 10, s: "6789", ex: "9123 456789", ar: "الهند", en: "India" },
  { c: "+92", iso: "PK", n: 10, s: "3", ex: "3012 345678", ar: "باكستان", en: "Pakistan" },
  { c: "+63", iso: "PH", n: 10, s: "9", ex: "9051 234567", ar: "الفلبين", en: "the Philippines" },
  { c: "+880", iso: "BD", n: 10, s: "1", ex: "1812 345678", ar: "بنغلاديش", en: "Bangladesh" },
  { c: "+94", iso: "LK", n: 9, s: "7", ex: "7123 45678", ar: "سريلانكا", en: "Sri Lanka" },
  { c: "+977", iso: "NP", n: 10, s: "9", ex: "9841 234567", ar: "نيبال", en: "Nepal" },
  { c: "+44", iso: "GB", n: 10, s: "7", ex: "7400 123456", ar: "المملكة المتحدة", en: "the UK" },
  { c: "+1", iso: "US", n: 10, s: "23456789", ex: "2015 550123", ar: "الولايات المتحدة", en: "the US" },
  { c: "+90", iso: "TR", n: 10, s: "5", ex: "5012 345678", ar: "تركيا", en: "Turkey" },
  { c: "+98", iso: "IR", n: 10, s: "9", ex: "9121 234567", ar: "إيران", en: "Iran" },
];
const prefixes = (s) => (Array.isArray(s) ? s : s.split(""));
export const findCc = (cc) => COUNTRY_CODES.find((x) => x.c === cc);
export const ccLength = (cc) => (findCc(cc) || { n: 15 }).n;

// Flag image for a COUNTRY_CODES entry (null when the code isn't recognised).
export const ccFlag = (hit) => (hit ? (hit.iso === "KW" ? kwFlag : "https://cdn.jsdelivr.net/gh/lipis/flag-icons@7.2.3/flags/4x3/" + hit.iso.toLowerCase() + ".svg") : null);

// The number as the backend wants it: E164, e.g. +96598765432.
export const e164 = (cc, digits) => (cc || "+965") + (digits || "");

export function phoneError(v, cc, tr) {
  cc = cc ?? "+965";
  const k = findCc(cc);
  if (!v) return tr("أدخل رقم الهاتف", "Enter your phone number");
  if (!cc || cc === "+") return tr("أدخل رمز الدولة", "Enter the country code");
  if (!k) return v.length < 6 ? tr("رقم الهاتف قصير جداً", "Phone number is too short") : "";
  if (v.length !== k.n || !prefixes(k.s).some((x) => v.startsWith(x))) {
    const d = prefixes(k.s);
    const starts = (sep, or) => (d.length === 1 ? d[0] : d.slice(0, -1).join(sep) + or + d[d.length - 1]);
    return tr(
      "رقم الهاتف في " + k.ar + " يتكوّن من " + k.n + " أرقام ويبدأ بـ " + starts("، ", " أو "),
      "Mobile numbers in " + k.en + " are " + k.n + " digits and start with " + starts(", ", " or ")
    );
  }
  return "";
}

export function PhoneField({ id = "phone", label, hint, value, onChange, err, onBlur, disabled, autoFocus, cc, onCc, autoComplete = "tel-national" }) {
  const { tr } = useLang();
  const code = cc ?? "+965";
  const hit = findCc(code);
  const max = ccLength(code);
  const setCode = (raw) => {
    const v = "+" + raw.replace(/\D/g, "").slice(0, 4);
    onCc(v);
    const n = ccLength(v);
    if ((value || "").length > n) onChange((value || "").slice(0, n));
  };
  const flag = ccFlag(hit);
  const pfx = (
    <span className="au-cc">
      <span className="au-flag">{flag ? <img src={flag} alt={hit.iso} width="20" height="15" /> : <span className="au-flag-x" aria-hidden="true" />}</span>
      <input
        className="au-cc-in"
        type="text"
        inputMode="tel"
        autoComplete="tel-country-code"
        aria-label={tr("رمز الدولة", "Country code")}
        dir="ltr"
        disabled={disabled}
        value={code}
        onChange={(e) => setCode(e.target.value)}
        style={{ width: Math.max(3, code.length) + "ch" }}
      />
    </span>
  );
  return (
    <Field id={id} label={label || tr("رقم الهاتف", "Phone number")} err={err} hint={hint} ltr>
      <Input
        id={id}
        size="lg"
        error={!!err}
        disabled={disabled}
        autoFocus={autoFocus}
        prefix={pfx}
        inputMode="numeric"
        autoComplete={autoComplete}
        placeholder={hit ? hit.ex : ""}
        value={fmtPhone(value)}
        onBlur={onBlur}
        onChange={(e) => {
          // A pasted or autofilled number may include the country code: drop it.
          let digits = e.target.value.replace(/\D/g, "");
          const ccDigits = code.replace(/\D/g, "");
          if (digits.length > max && digits.startsWith(ccDigits)) digits = digits.slice(ccDigits.length);
          onChange(digits.slice(0, max));
        }}
      />
    </Field>
  );
}

// Follows the language: right to left in Arabic, left to right in English.
export function PassField({ id, label, value, onChange, err, onBlur, disabled, autoComplete = "current-password" }) {
  const { dir, tr } = useLang();
  const [show, setShow] = React.useState(false);
  return (
    <Field id={id} label={label} err={err}>
      <div className="au-pass">
        <Input
          id={id}
          size="lg"
          type={show ? "text" : "password"}
          error={!!err}
          disabled={disabled}
          value={value || ""}
          onBlur={onBlur}
          autoComplete={autoComplete}
          dir={dir}
          onChange={(e) => onChange(e.target.value)}
          suffix={
            <button type="button" className="au-eye" aria-label={show ? tr("إخفاء كلمة المرور", "Hide password") : tr("إظهار كلمة المرور", "Show password")} onClick={() => setShow(!show)}>
              {show ? <XIcon name="eyeOff" size={20} /> : <Icon name="Eye" size={20} />}
            </button>
          }
        />
      </div>
    </Field>
  );
}

// Password managers save the field marked autocomplete="username" as the login name.
// Screens that set a password without a visible phone field add this hidden one, so the
// login is saved under the mobile number (as typed on sign-in) and not the email.
export function UsernameField({ value }) {
  return <input type="text" name="username" autoComplete="username" value={value} readOnly tabIndex={-1} aria-hidden="true" style={{ position: "absolute", width: 1, height: 1, opacity: 0, pointerEvents: "none" }} />;
}

// Asks the browser to save the login under the mobile number, where the Credential
// Management API exists (Chrome, Edge). Other browsers offer to save it on their own.
export function savePassword(phoneDigits, password) {
  if (!window.PasswordCredential || !navigator.credentials) return;
  navigator.credentials.store(new window.PasswordCredential({ id: fmtPhone(phoneDigits), password })).catch(() => {});
}

const RULES = [
  ["8 خانات على الأقل", "At least 8 characters", (v) => v.length >= 8],
  ["حرف أبجدي واحد على الأقل", "At least one letter", (v) => /[A-Za-z؀-ۿ]/.test(v)],
  ["رقم واحد على الأقل", "At least one number", (v) => /\d/.test(v)],
];
export const passOk = (v) => RULES.every(([, , t]) => t(v || ""));

export function Rules({ value }) {
  const { tr } = useLang();
  if (passOk(value)) {
    return (
      <span className="au-strong">
        <XIcon name="check" size={14} />
        {tr("كلمة مرور قوية", "Strong password")}
      </span>
    );
  }
  return (
    <ul className="au-rules" aria-live="polite">
      {RULES.map(([ar, en, test], k) => {
        const ok = test(value || "");
        return (
          <li key={k} className={ok ? "ok" : ""}>
            {ok ? <XIcon name="checkCircle" size={14} /> : <span className="dot" />}
            {tr(ar, en)}
          </li>
        );
      })}
    </ul>
  );
}

export function Countdown({ from, done, wait }) {
  const [s, setS] = React.useState(from);
  React.useEffect(() => setS(from), [from]);
  React.useEffect(() => {
    if (s <= 0) return undefined;
    const t = setTimeout(() => setS(s - 1), 1000);
    return () => clearTimeout(t);
  }, [s]);
  return s > 0 ? wait(fmtTime(s)) : done;
}

export function Otp({ value, onChange, state, shake, disabled, onComplete, autoFocus }) {
  const { tr } = useLang();
  const ref = React.useRef(null);
  const [foc, setFoc] = React.useState(false);
  const d = (value || "").split("");
  const focus = () => {
    const el = ref.current;
    if (!el) return;
    el.focus();
    const n = el.value.length;
    try {
      el.setSelectionRange(n, n);
    } catch (e) {}
  };
  React.useEffect(() => {
    if (autoFocus && !disabled) focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  React.useEffect(() => {
    if (shake && state === "error") {
      const t = setTimeout(focus, 0);
      return () => clearTimeout(t);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shake]);
  const put = (raw) => {
    const v = raw.replace(/\D/g, "").slice(0, 4);
    onChange(v);
    if (v.length === 4 && onComplete) onComplete(v);
  };
  // Fill the code from the SMS when the browser supports WebOTP.
  React.useEffect(() => {
    if (!("OTPCredential" in window) || disabled) return undefined;
    const ac = new AbortController();
    navigator.credentials
      .get({ otp: { transport: ["sms"] }, signal: ac.signal })
      .then((o) => o && o.code && put(o.code))
      .catch(() => {});
    return () => ac.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [disabled]);
  const cur = Math.min(d.length, 3);
  const cls = "au-otp" + (state === "error" || state === "expired" ? " err" : "") + (state === "success" ? " ok" : "") + (shake && state === "error" ? " shake" : "") + (disabled ? " dis" : "");
  return (
    <div key={shake} className={cls} dir="ltr" onClick={focus}>
      <input
        ref={ref}
        className="au-otp-in"
        type="text"
        name="one-time-code"
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="one-time-code"
        maxLength={4}
        value={value || ""}
        disabled={disabled}
        aria-label={tr("رمز التحقق", "Verification code")}
        data-1p-ignore="true"
        data-lpignore="true"
        data-form-type="other"
        onFocus={() => setFoc(true)}
        onBlur={() => setFoc(false)}
        onChange={(e) => put(e.target.value)}
        onPaste={(e) => {
          e.preventDefault();
          put(e.clipboardData.getData("text") || "");
        }}
      />
      {Array.from({ length: 4 }, (_, i) => (
        <span key={i} className={"b" + (foc && i === cur ? " cur" : "") + (d[i] ? " on" : "")} aria-hidden="true">
          {d[i] || ""}
        </span>
      ))}
    </div>
  );
}

export function Choice({ on, onClick, icon, title, desc }) {
  return (
    <button type="button" role="radio" aria-checked={on} className={"au-choice " + (on ? "on " : "")} onClick={onClick}>
      {on ? (
        <span className="tick">
          <XIcon name="check" size={14} />
        </span>
      ) : (
        <span className="rad" />
      )}
      {icon && <span className="ci">{icon}</span>}
      <b>{title}</b>
      {desc && <span className="d">{desc}</span>}
    </button>
  );
}


// Apple and Google sign-in are not available on the web yet: the buttons are
// shown as in the design but disabled, with a "coming soon" note under them.
export function SsoButtons() {
  const { tr } = useLang();
  const soon = tr("قريباً", "Coming soon");
  return (
    <React.Fragment>
      <div className="au-sso">
        <button type="button" className="au-apple" disabled title={soon} aria-describedby="au-sso-soon">
          <XIcon name="apple" size={20} />
          <span className="lg">{tr("تسجيل الدخول باستخدام Apple", "Sign in with Apple")}</span>
          <span className="sm">Apple</span>
        </button>
        <button type="button" className="au-google" disabled title={soon} aria-describedby="au-sso-soon">
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: GOOGLE_MARK }} />
          <span className="lg">{tr("تسجيل الدخول باستخدام Google", "Sign in with Google")}</span>
          <span className="sm">Google</span>
        </button>
      </div>
      <div className="au-sub au-sso-soon" id="au-sso-soon">
        {tr("تسجيل الدخول عبر Apple و Google قريباً.", "Sign in with Apple and Google is coming soon.")}
      </div>
    </React.Fragment>
  );
}

// Where to go after signing in: ?next=/some/path (e.g. the payment history page
// that asked the tenant to sign in), else the dashboard. Only same-site paths.
export function nextPath(search = typeof window !== "undefined" ? window.location.search : "") {
  const next = new URLSearchParams(search || "").get("next") || "";
  return next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/dashboard";
}
