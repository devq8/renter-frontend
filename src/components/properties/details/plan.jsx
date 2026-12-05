// Subscription plan pieces for the property details page: plan glyphs, the
// sidebar "Upgrade" card and the plan picker modal (design: PropertyDetailsAR.dc.html).
// full_management is shown as Gold. Upgrades only go up: Basic -> Plus -> Gold.
import React, { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { Modal, Button } from "../../auth/flow/ds";
import { upgradePropertyPlan } from "../../../utils/api/properties";
import { Icon } from "./parts";

export const PLAN_TIER = { full_management: "gold", rc_plus: "plus", rc_basic: "basic" };
export const PLAN_LABEL = { gold: "Gold", plus: "Plus", basic: "Basic" };
const ORDER = ["basic", "plus", "gold"];
const CODE = { basic: "rc_basic", plus: "rc_plus", gold: "full_management" };

export function PlanIcon({ tier, size }) {
  const svg = (children, extra) => (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="currentColor" style={{ display: "block", flexShrink: 0 }} {...extra}>
      {children}
    </svg>
  );
  if (tier === "basic") return svg(<path fillRule="evenodd" d="M12 2 L22 12 L12 22 L2 12 Z M12 6.6 L6.6 12 L12 17.4 L17.4 12 Z" />);
  if (tier === "plus")
    return svg(
      <>
        <path d="M12 2 L21 11 L17.5 14.5 L12 9 L6.5 14.5 L3 11 Z" />
        <path d="M12 15 L15.5 18.5 L12 22 L8.5 18.5 Z" />
      </>
    );
  if (tier === "gold")
    return svg(
      <>
        <path d="M2.5 7 L7.5 11.5 L12 3.5 L16.5 11.5 L21.5 7 L19.5 17.5 L4.5 17.5 Z" />
        <path d="M4.5 19 L19.5 19 L19.5 21.5 L4.5 21.5 Z" />
      </>
    );
  return null;
}

const T = {
  en: {
    eyebrow: "UPGRADE",
    headBasic: "Do more with Plus or Gold",
    headPlus: "Go further with Gold",
    perksBasic: ["Overdue rent reminders", "Contract renewal requests", "Reports and Excel export"],
    perksPlus: ["Automatic SMS and WhatsApp reminders", "Team members and roles", "Priority support"],
    btnBasic: "Upgrade to Plus or Gold",
    btnPlus: "Upgrade to Gold",
    title: "Upgrade your plan",
    sub: "Compare plans and pick the one that fits how you manage this property.",
    current: "CURRENT PLAN",
    perColl: "KD / collection",
    perPct: "of each collection",
    upTo: (p) => `Upgrade to ${p}`,
    included: "Included in your plan",
    note: "Prices are per property. The new plan applies from the next payment.",
    noRight: "Only the account holder or the general manager can change the plan.",
    desc: { basic: "The essentials to run your property.", plus: "Stay on top of rent and contracts.", gold: "Full management of your property." },
    feats: ["Units and tenants management", "Rent collection tracking", "Property documents", "Overdue rent reminders", "Contract renewal requests", "Reports and Excel export", "Automatic SMS and WhatsApp reminders", "Team members and roles", "Priority support"],
    cTitle: (p) => `Upgrade to ${p}?`,
    cBody: (name, p) => `${name} will move to the ${p} plan.`,
    cFee: (now, next) => `From the next payment the fee becomes ${next} (now ${now}).`,
    cBack: "To move back to a lower plan later, contact Warba.",
    back: "Back",
    confirm: "Confirm upgrade",
    done: (p) => `Plan upgraded to ${p}`,
    failed: "Couldn't upgrade the plan",
  },
  ar: {
    eyebrow: "ترقية الباقة",
    headBasic: "أنجز أكثر مع بلس أو الذهبية",
    headPlus: "انطلق أبعد مع الباقة الذهبية",
    perksBasic: ["تذكير المستأجرين المتأخرين", "طلبات تجديد العقود", "التقارير والتصدير إلى Excel"],
    perksPlus: ["تذكيرات تلقائية عبر SMS وواتساب", "أعضاء الفريق والصلاحيات", "دعم فني بأولوية"],
    btnBasic: "الترقية إلى بلس أو الذهبية",
    btnPlus: "الترقية إلى الذهبية",
    title: "ترقية الاشتراك",
    sub: "قارن بين الباقات واختر ما يناسب طريقة إدارتك لهذا العقار.",
    current: "باقتك الحالية",
    perColl: "د.ك لكل عملية تحصيل",
    perPct: "من قيمة كل عملية تحصيل",
    upTo: (p) => `الترقية إلى ${p}`,
    included: "مشمولة في باقتك",
    note: "الأسعار لكل عقار. تُطبّق الباقة الجديدة من الدفعة التالية.",
    noRight: "تغيير الباقة متاح لصاحب الحساب أو المدير العام فقط.",
    desc: { basic: "الأساسيات لإدارة عقارك.", plus: "متابعة الإيجارات والعقود أولاً بأول.", gold: "إدارة كاملة لعقارك." },
    feats: ["إدارة الوحدات والمستأجرين", "متابعة تحصيل الإيجارات", "مستندات العقار", "تذكير المستأجرين المتأخرين", "طلبات تجديد العقود", "التقارير والتصدير إلى Excel", "تذكيرات تلقائية عبر SMS وواتساب", "أعضاء الفريق والصلاحيات", "دعم فني بأولوية"],
    cTitle: (p) => `الترقية إلى ${p}؟`,
    cBody: (name, p) => `سيتم نقل ${name} إلى باقة ${p}.`,
    cFee: (now, next) => `ابتداءً من الدفعة التالية تصبح الرسوم ${next} (حالياً ${now}).`,
    cBack: "للعودة إلى باقة أقل لاحقاً، تواصل مع وربة.",
    back: "رجوع",
    confirm: "تأكيد الترقية",
    done: (p) => `تمت ترقية الباقة إلى ${p}`,
    failed: "تعذّرت ترقية الباقة",
  },
};
// Lowest tier that includes each feature, in T.feats order.
const FEAT_TIER = [0, 0, 0, 1, 1, 1, 2, 2, 2];
const TILE = {
  basic: { background: "var(--surface-sunken)", color: "var(--text-muted)", border: "1px solid var(--border-strong)" },
  plus: { background: "#1c1f2a", color: "var(--camel)" },
  gold: { background: "var(--camel)", color: "#1c1f2a" },
};

function priceParts(tier, raw, t) {
  const n = Number(raw);
  if (raw == null || Number.isNaN(n)) return { value: "—", per: "" };
  if (tier === "gold") return { value: `${+n.toFixed(2)}%`, per: t.perPct };
  return { value: n.toFixed(3), per: t.perColl };
}
const priceText = (tier, raw, t) => {
  const p = priceParts(tier, raw, t);
  return `${p.value} ${p.per}`.trim();
};

// Camel "Upgrade" band at the bottom of the sidebar property card.
export function UpgradeBand({ plan, en, onOpen }) {
  const tier = PLAN_TIER[plan];
  if (tier !== "basic" && tier !== "plus") return null;
  const t = en ? T.en : T.ar;
  const basic = tier === "basic";
  return (
    <div className="pd-up">
      <svg aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", opacity: 0.14 }}>
        <defs>
          <pattern id="pd-upc" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M20 3 L35 18 L29 24 L20 15 L11 24 L5 18 Z" fill="#1c1f2a" />
            <path d="M20 25 L26 31 L20 37 L14 31 Z" fill="#1c1f2a" />
          </pattern>
          <linearGradient id="pd-upf" x1={en ? 0 : 1} x2={en ? 1 : 0} y1="0" y2="0">
            <stop offset="0.2" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#fff" stopOpacity="1" />
          </linearGradient>
          <mask id="pd-upm">
            <rect width="100%" height="100%" fill="url(#pd-upf)" />
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="url(#pd-upc)" mask="url(#pd-upm)" />
      </svg>
      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ display: "flex", alignItems: "center" }}>
          {basic && (
            <span className="pd-uptile" style={{ background: "#1c1f2a", color: "var(--camel)" }}>
              <PlanIcon tier="plus" size={20} />
            </span>
          )}
          <span className="pd-uptile" style={{ background: "#ffffff", color: "#1c1f2a", marginInlineStart: basic ? -10 : 0 }}>
            <PlanIcon tier="gold" size={20} />
          </span>
        </span>
        <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
          <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: ".04em", color: "#1c1f2a", opacity: 0.7 }}>{t.eyebrow}</span>
          <span className="brand" style={{ fontSize: 18, fontWeight: 700, color: "#1c1f2a", lineHeight: 1.25 }}>
            {basic ? t.headBasic : t.headPlus}
          </span>
        </div>
      </div>
      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 6 }}>
        {(basic ? t.perksBasic : t.perksPlus).map((pk) => (
          <span key={pk} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600, color: "#1c1f2a" }}>
            <span style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 18, height: 18, borderRadius: "50%", background: "#1c1f2a", color: "var(--camel)", flexShrink: 0 }}>
              <Icon name="Checkmark" size={12} />
            </span>
            {pk}
          </span>
        ))}
      </div>
      <button type="button" className="pd-upbtn" onClick={onOpen}>
        <span className="crown">
          <PlanIcon tier="gold" size={18} />
        </span>
        {basic ? t.btnBasic : t.btnPlus}
        <Icon name={en ? "ArrowForward" : "ArrowBack"} size={18} />
      </button>
    </div>
  );
}

export function PlanUpgradeModal({ open, onClose, propertyId, vm, en, dir }) {
  const t = en ? T.en : T.ar;
  const qc = useQueryClient();
  const [pick, setPick] = useState(null);
  useEffect(() => {
    if (open) setPick(null);
  }, [open]);

  const cur = ORDER.indexOf(PLAN_TIER[vm.plan]);
  const price = (tier) => vm.planPrices[CODE[tier]];

  const upgrade = useMutation((tier) => upgradePropertyPlan(propertyId, CODE[tier]), {
    onSuccess: (_, tier) => {
      qc.invalidateQueries(["propertyOverview", propertyId]);
      qc.invalidateQueries(["properties"]);
      toast.success(t.done(PLAN_LABEL[tier]));
      onClose();
    },
    onError: (e) => {
      const d = e?.response?.data;
      toast.error((d && (d.detail || d.plan)) || t.failed);
    },
  });

  const confirming = pick != null;
  return (
    <Modal
      open={open}
      onClose={upgrade.isLoading ? undefined : onClose}
      title={confirming ? t.cTitle(PLAN_LABEL[pick]) : t.title}
      width={confirming ? 520 : 920}
      dir={dir}
      closeLabel={en ? "Close" : "إغلاق"}
      footer={
        confirming && (
          <>
            <Button variant="ghost" onClick={() => setPick(null)} disabled={upgrade.isLoading}>
              {t.back}
            </Button>
            <Button onClick={() => upgrade.mutate(pick)} loading={upgrade.isLoading}>
              {t.confirm}
            </Button>
          </>
        )
      }
    >
      {confirming ? (
        <div className="pd-confirm">
          <span className="pd-pltile" style={TILE[pick]}>
            <PlanIcon tier={pick} size={22} />
          </span>
          <span style={{ fontSize: 15, color: "var(--text-strong)", fontWeight: 700 }}>{t.cBody(vm.name, PLAN_LABEL[pick])}</span>
          <span style={{ fontSize: 14 }}>{t.cFee(priceText(ORDER[cur], price(ORDER[cur]), t), priceText(pick, price(pick), t))}</span>
          <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{t.cBack}</span>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <span style={{ fontSize: 14, color: "var(--text-muted)" }}>{t.sub}</span>
          <div className="pd-plgrid">
            {ORDER.map((tier, j) => {
              const p = priceParts(tier, price(tier), t);
              const isCur = j === cur;
              return (
                <div key={tier} className={`pd-plcard${isCur ? " cur" : tier === "gold" ? " gold" : ""}`}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                    <span className="pd-pltile" style={TILE[tier]}>
                      <PlanIcon tier={tier} size={22} />
                    </span>
                    {isCur && <span className="pd-plcur">{t.current}</span>}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <span className="brand" style={{ fontSize: 22, fontWeight: 700, color: "var(--text-strong)" }}>
                      {PLAN_LABEL[tier]}
                    </span>
                    <span style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.5 }}>{t.desc[tier]}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                    <span className="num" dir="ltr" style={{ fontSize: 30, fontWeight: 800, color: "var(--text-strong)" }}>
                      {p.value}
                    </span>
                    <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{p.per}</span>
                  </div>
                  <Button variant={j > cur ? "primary" : "outline"} disabled={j <= cur || !vm.canChangePlan} onClick={() => setPick(tier)}>
                    {isCur ? t.current : j < cur ? t.included : t.upTo(PLAN_LABEL[tier])}
                  </Button>
                  <div style={{ display: "flex", flexDirection: "column", borderTop: "1px solid var(--border-hairline)", paddingTop: 6 }}>
                    {t.feats.map((f, k) => (
                      <div key={f} className={`pd-plfeat ${j >= FEAT_TIER[k] ? "y" : "n"}`}>
                        <i>{j >= FEAT_TIER[k] && <Icon name="Checkmark" size={13} />}</i>
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <span style={{ fontSize: 12, color: vm.canChangePlan ? "var(--text-muted)" : "var(--error)" }}>{vm.canChangePlan ? t.note : t.noRight}</span>
        </div>
      )}
    </Modal>
  );
}
