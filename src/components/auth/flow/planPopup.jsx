// The sign-up plan popup (../mullak_frontend_web/src/design/mullak/AuthFlow.dc.html, screen="planPopup";
// boards SignUpPlan / SignUpPlanAr). Opened by "Create account" on the last
// sign-up step. Picking a plan registers the account with that plan, while a
// short "we can help" tour plays; then "Your account is ready!".
import React from "react";
import { useNavigate } from "react-router-dom";
import { useRegister } from "../../../utils/auth";
import { Alert, Button } from "./ds";
import { useLang } from "./lang";
import { SI, SIcon, e164, savePassword } from "./parts";
import PAIN_ART from "./painArt";

// How long each "we can help" card stays up; the done screen waits for all three.
export const PAIN_MS = 3200;

// Plan codes are the backend's (users/APIs/serializers.py UserCreateSerializer.plan).
export const plans = (tr) => [
  { k: "demo", tone: "demo", chip: "Demo", t: tr("تجريبي", "Demo"), name: tr("الباقة التجريبية", "Demo plan"), sub: tr("استكشف النظام قبل التفعيل", "Explore before activation"), price: tr("مجاناً", "Free"), unit: "",
    f: [tr("لوحة تحكم ببيانات تجريبية", "Dashboard with sample data"), tr("جرّب إصدار العقود والفواتير", "Try creating contracts and invoices"), tr("بدون تحصيل فعلي حتى التفعيل", "No real collection until activation")] },
  { k: "rc_basic", tone: "light", chip: "Basic", t: tr("الباقة الأساسية", "Basic Plan"), name: tr("الباقة الأساسية", "Basic Plan"), sub: tr("تحصيل الإيجار", "Rent collection"), price: "1", unit: tr("د.ك لكل فاتورة", "KD per invoice"),
    f: [tr("إصدار فواتير الإيجار تلقائياً", "Automatic rent invoices"), tr("روابط دفع كي نت للمستأجرين", "KNET payment links for tenants"), tr("تذكيرات الاستحقاق عبر واتساب", "Due-date reminders on WhatsApp"), tr("تقارير التحصيل الشهرية", "Monthly collection reports"), tr("إيداع المبالغ في حسابك البنكي في يوم العمل التالي", "Deposits to your bank account the next working day")] },
  { k: "rc_plus", tone: "gold", chip: "Plus", t: tr("باقة بلس", "Plus Plan"), name: tr("باقة بلس", "Plus Plan"), sub: tr("تحصيل الإيجار والخدمات", "Rent and utilities collection"), price: "2.5", unit: tr("د.ك لكل فاتورة", "KD per invoice"),
    f: [tr("كل ما في الباقة الأساسية", "Everything in Basic"), tr("مساعد ذكي يرد على المستأجرين في واتساب", "AI assistant that answers tenants on WhatsApp"), tr("فواتير الماء والكهرباء", "Water and electricity invoices"), tr("حسابات لفريق العمل وصلاحيات", "Team accounts and permissions")] },
  { k: "full_management", tone: "navy", chip: "Gold", t: tr("الباقة الذهبية", "Gold Plan"), name: tr("الباقة الذهبية", "Gold Plan"), sub: tr("نتولى إدارة عقارك بالكامل", "We manage your property end to end"), price: "5%", unit: tr("من المبالغ المحصّلة", "of collected amounts"), badge: tr("خدمة متكاملة", "All-inclusive"),
    f: [tr("كل ما في باقة بلس", "Everything in Plus"), tr("إصدار وتجديد جميع الشهادات الحكومية: البلدية، المطافي، الهيئة العامة للصناعة وجميع جهات الدولة", "All government certificates and renewals: Municipality, Fire Force, Public Authority for Industry and all state entities"), tr("الصيانة", "Maintenance"), tr("الشؤون القانونية", "Legal affairs")] },
];

const PLAN_ICO = {
  rc_basic: "M12 2L22 12L12 22L2 12ZM12 6.6L6.6 12L12 17.4L17.4 12Z",
  full_management: "M2.5 7L7.5 11.5L12 3.5L16.5 11.5L21.5 7L19.5 17.5L4.5 17.5ZM4.5 19L19.5 19L19.5 21.5L4.5 21.5Z",
};

function PlanChip({ p }) {
  return (
    <span className={"au-pchip c-" + p.tone} dir="ltr">
      {PLAN_ICO[p.k] && (
        <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d={PLAN_ICO[p.k]} />
        </svg>
      )}
      {p.k === "rc_plus" && (
        <svg width="6" height="11" viewBox="0 0 12 22" aria-hidden="true">
          <rect width="12" height="22" rx="6" fill="#FFFFFF" />
          <circle cx="6" cy="6" r="4" fill="#BD9A5F" />
        </svg>
      )}
      <span>{p.chip}</span>
    </span>
  );
}

export function PlanCard({ p, on, onSelect, onStart }) {
  const { tr } = useLang();
  return (
    <div data-k={p.k} className={"au-tier t-" + p.tone + (on ? " on" : "")} onClick={onSelect}>
      {p.tone === "navy" && (
        <svg className="pat" aria-hidden="true">
          <defs>
            <pattern id="au-knob" width="48" height="48" patternUnits="userSpaceOnUse">
              {/* Warba chevron (Mullak draws its key motif here). */}
              <path d="M24 4 L42 22 L35 29 L24 18 L13 29 L6 22 Z" fill="#2F3340" />
              <path d="M24 30 L31 37 L24 44 L17 37 Z" fill="#2F3340" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#au-knob)" />
        </svg>
      )}
      <div className="hd">
        <div className="ttl">
          <b>{p.t}</b>
          <PlanChip p={p} />
          {p.badge && <span className="rib">{p.badge}</span>}
        </div>
        <span>{p.sub}</span>
      </div>
      <div className="pr">
        <b className="num" dir="ltr">
          {p.price}
        </b>
        {p.unit && <span>{p.unit}</span>}
      </div>
      <ul>
        {p.f.map((x, i) => (
          <li key={i}>
            <SIcon d={SI.check} size={16} stroke={2.5} />
            <span>{x}</span>
          </li>
        ))}
      </ul>
      <button
        type="button"
        role="radio"
        aria-checked={on}
        className="au-tier-btn"
        onClick={(e) => {
          e.stopPropagation();
          onStart();
        }}
      >
        {on && <SIcon d={SI.check} size={16} stroke={2.5} />}
        {on ? tr("تم الاختيار", "Selected") : tr("اختر الباقة", "Select plan")}
      </button>
    </div>
  );
}

// Turns a DRF error body into one readable line ("taken" for a duplicate account).
function signupError(error) {
  const data = error?.response?.data;
  if (!data) return null;
  const text = typeof data === "string" ? data : Object.values(data).flat().join(" ");
  if (/already exists/i.test(text)) return "taken";
  return text || null;
}

// On narrow screens the plans scroll sideways: keep the chosen card centred and
// the dots on the card in the middle.
function useCarousel(plan) {
  const ref = React.useRef(null);
  const [peek, setPeek] = React.useState(plan);
  React.useEffect(() => {
    const el = ref.current;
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
  React.useEffect(() => {
    const el = ref.current;
    if (!el || el.scrollWidth <= el.clientWidth + 1) return;
    const card = el.querySelector('[data-k="' + plan + '"]');
    if (!card) return;
    const r = el.getBoundingClientRect();
    const c = card.getBoundingClientRect();
    const smooth = !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const left = el.scrollLeft + (c.left + c.width / 2) - (r.left + r.width / 2);
    if (el.scrollTo) el.scrollTo({ left, behavior: smooth ? "smooth" : "auto" });
    else el.scrollLeft = left;
  }, [plan]);
  return [ref, peek];
}

export default function PlanPopup({ a, onClose }) {
  const { tr } = useLang();
  const navigate = useNavigate();
  const register = useRegister();
  const { f } = a;
  const list = plans(tr);
  const plan = f.plan || "demo";
  const sel = list.find((p) => p.k === plan) || list[0];
  const [stage, setStage] = React.useState("pick"); // pick | wait | done
  const [pain, setPain] = React.useState(0);
  const [toured, setToured] = React.useState(false);
  const [created, setCreated] = React.useState(false);
  const [alert, setAlert] = React.useState(null);
  const timers = React.useRef([]);
  const card = React.useRef(null);
  const [tiersRef, peek] = useCarousel(plan);

  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  React.useEffect(() => clear, []);

  React.useEffect(() => {
    if (stage === "wait" && toured && created) setStage("done");
  }, [stage, toured, created]);

  // Move focus into the dialog, and to its new title when the stage changes.
  React.useEffect(() => {
    const t = card.current && card.current.querySelector("#au-pop-t");
    t && t.focus();
  }, [stage]);

  React.useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && stage === "pick" && !register.isLoading && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [stage, onClose, register.isLoading]);

  const start = (k) => {
    if (register.isLoading) return;
    a.set({ plan: k });
    setAlert(null);
    setPain(0);
    setToured(false);
    setCreated(false);
    setStage("wait");
    clear();
    timers.current = [setTimeout(() => setPain(1), PAIN_MS), setTimeout(() => setPain(2), PAIN_MS * 2), setTimeout(() => setToured(true), PAIN_MS * 3)];
    register.mutate(
      {
        english_name: f.enName.trim(),
        arabic_name: f.arName.trim(),
        email: f.email.trim(),
        mobile: e164(f.scc, f.phone),
        password: f.spass,
        plan: k,
        account_type: f.type,
        declared_buildings: f.buildings ? Number(f.buildings) : undefined,
        declared_units: f.units ? Number(f.units) : undefined,
        phone_token: f.phoneToken,
      },
      {
        onSuccess: () => {
          savePassword(f.phone, f.spass);
          setCreated(true);
        },
        onError: (error) => {
          clear();
          // The number's verification is missing or older than 30 minutes: verify it again.
          if (error?.response?.data?.phone_token) return a.go("su1", { reverify: true });
          setStage("pick");
          setAlert(signupError(error) || "net");
        },
      }
    );
  };

  const painList = [
    { q: tr("تتأخر الإيجارات وتضطر لملاحقة المستأجرين؟", "Late rent, and you chase tenants every month?"), a: tr("وربة تذكّر المستأجرين تلقائياً عبر واتساب قبل موعد الدفع وبعده.", "Warba reminds tenants on WhatsApp before and after the due date, for you.") },
    { q: tr("العقود متناثرة ولا تعرف متى تنتهي؟", "Contracts everywhere, and you lose track of end dates?"), a: tr("كل عقودك في مكان واحد، مع تنبيه قبل انتهائها بوقت كافٍ.", "All your contracts in one place, with a reminder well before they end.") },
    { q: tr("لا تعرف من دفع ومن لم يدفع هذا الشهر؟", "Not sure who paid and who didn't this month?"), a: tr("لوحة واضحة تعرض كل دفعة وكل متأخر بنظرة واحدة.", "A clear dashboard shows every payment and every late tenant at a glance.") },
  ];
  const waitTitle = tr("نجهّز حسابك على " + sel.name + "…", "Setting up your account on " + sel.name + "…");

  return (
    <div className="au-pop">
      <div ref={card} role="dialog" aria-modal="true" aria-labelledby="au-pop-t" className={"au-popcard" + (stage === "pick" ? "" : " sm")}>
        {stage === "pick" && (
          <React.Fragment>
            <div className="au-head">
              <h1 id="au-pop-t" className="au-h1" tabIndex={-1}>
                {tr("أهلاً بك في وربة! اختر باقتك", "Welcome to Warba! Choose your plan")}
              </h1>
              <p>{tr("اختر الباقة التي تناسب طريقة إدارتك لعقاراتك. يمكنك تغييرها لاحقاً.", "Choose the plan that fits how you manage your properties. You can change it later.")}</p>
            </div>
            {alert === "net" && (
              <Alert tone="danger" title={tr("حدث خطأ في الخادم", "Server error")}>
                {tr("حدث خطأ غير متوقع. حاول مرة أخرى بعد قليل.", "Something went wrong on our end. Please try again shortly.")}
              </Alert>
            )}
            {alert === "taken" && (
              <Alert tone="danger" title={tr("الحساب موجود مسبقاً", "Account already exists")}>
                {tr("رقم الهاتف أو البريد الإلكتروني مسجّل لدينا.", "This phone number or email is already registered.")}{" "}
                <button type="button" className="au-link" onClick={() => a.go("signin")}>
                  {tr("تسجيل الدخول", "Sign in")}
                </button>
              </Alert>
            )}
            {alert && alert !== "net" && alert !== "taken" && (
              <Alert tone="danger" title={tr("تعذّر إنشاء الحساب", "Couldn't create the account")}>
                {alert}
              </Alert>
            )}
            <div className="au-demo">
              <SIcon d={SI.time} color="#2E7D9A" />
              <div>
                <b>{tr("تبدأ جميع الحسابات بالباقة التجريبية", "Every account starts on the demo plan")}</b>
                <span>{tr("تُفعَّل الباقة التي تختارها بعد تفعيل حسابك، ويمكنك تغييرها لاحقاً في أي وقت.", "The plan you choose starts once your account is activated. You can change it later at any time.")}</span>
              </div>
            </div>
            <div className="au-tiers" ref={tiersRef} role="radiogroup" aria-label={tr("الباقة", "Plan")}>
              {list.map((p) => (
                <PlanCard key={p.k} p={p} on={plan === p.k} onSelect={() => a.set({ plan: p.k })} onStart={() => start(p.k)} />
              ))}
            </div>
            <div className="au-tdots" aria-hidden="true">
              {list.map((p) => (
                <span key={p.k} className={peek === p.k ? "on" : ""} />
              ))}
            </div>
          </React.Fragment>
        )}

        {stage === "wait" && (
          <div className="au-wait">
            <div className="au-wait-top">
              <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true" className="pw-spin">
                <circle cx="22" cy="22" r="18" fill="none" stroke="var(--mkl-E3E1DC,#E3E1DC)" strokeWidth="4" />
                <path d="M22 4a18 18 0 0 1 18 18" fill="none" stroke="#BD9A5F" strokeWidth="4" strokeLinecap="round" />
              </svg>
              <h1 id="au-pop-t" className="au-h1" tabIndex={-1}>
                {waitTitle}
              </h1>
              <div className="au-wait-bar" role="progressbar" aria-label={waitTitle}>
                <span className="pw-bar" style={{ animationDuration: PAIN_MS * 3 + "ms" }} />
              </div>
            </div>
            <div className="au-pain pw-pain" aria-live="polite">
              <svg key={pain} width="220" height="150" viewBox="0 0 220 150" aria-hidden="true" className="pw-draw" dangerouslySetInnerHTML={{ __html: PAIN_ART[pain] }} />
              <h2>{painList[pain].q}</h2>
              <span className="au-help">{tr("نحن نساعدك", "We can help")}</span>
              <p>{painList[pain].a}</p>
            </div>
            <div className="au-pdots" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <span key={i} className={i === pain ? "on" : ""} />
              ))}
            </div>
          </div>
        )}

        {stage === "done" && (
          <div className="au-done">
            <div className="au-ico success lg">
              <SIcon d={SI.checkCircle} size={40} />
            </div>
            <h1 id="au-pop-t" className="au-h1" tabIndex={-1}>
              {tr("حسابك جاهز!", "Your account is ready!")}
            </h1>
            <p>{tr(sel.name + " جاهزة. لنبدأ بإضافة عقارك الأول.", "Your " + sel.name + " is ready. Let's add your first property.")}</p>
            <Button size="lg" className="au-done-btn" onClick={() => navigate("/dashboard")}>
              {tr("ابدأ الآن", "Get started")}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
