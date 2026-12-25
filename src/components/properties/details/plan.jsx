// Subscription plan pieces for the property details page: plan glyphs, the
// sidebar "Upgrade" band and the plan picker modal (design:
// ../mullak_frontend_web/src/design/mullak/PropertyDetailsBody.dc.html, modal="upgrade").
// full_management is shown as Gold. Upgrades only go up: Basic -> Plus -> Gold.
import React, { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { Modal, Button } from "../../auth/flow/ds";
import { upgradePropertyPlan } from "../../../utils/api/properties";
import { MkIcon } from "../mk";

export const PLAN_TIER = { full_management: "gold", rc_plus: "plus", rc_basic: "basic" };
export const PLAN_LABEL = { gold: "Gold", plus: "Plus", basic: "Basic" };
// The plan's name as the design shows it, in the page language.
const PLAN_NAME = {
  en: { basic: "Basic Plan", plus: "Plus Plan", gold: "Gold Plan" },
  ar: { basic: "الباقة الأساسية", plus: "باقة بلس", gold: "الباقة الذهبية" },
};
export const planName = (tier, en) => (en ? PLAN_NAME.en : PLAN_NAME.ar)[tier] || "";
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
    eyebrow: "Upgrade",
    headBasic: "Do more with the Plus or Gold Plan",
    headPlus: "Go further with the Gold Plan",
    perksBasic: ["Overdue rent reminders", "Contract renewal requests", "Reports and Excel export"],
    perksPlus: ["Automatic SMS and WhatsApp reminders", "Team members and roles", "Priority support"],
    btnBasic: "Upgrade to Plus or Gold",
    btnPlus: "Upgrade to the Gold Plan",
    title: "Upgrade your plan",
    sub: "Compare plans and pick the one that fits how you manage this property.",
    current: "Current plan",
    perColl: "KD / collection",
    perPct: "of each collection",
    upTo: (p) => `Upgrade to ${p}`,
    included: "Included in your plan",
    note: "Prices are per property. The new plan applies from the next payment.",
    noRight: "Only the account holder or the general manager can change the plan.",
    desc: { basic: "The essentials to run your property.", plus: "Stay on top of rent and contracts.", gold: "Full management of your property." },
    feats: ["Units and tenants management", "Rent collection tracking", "Property documents", "Overdue rent reminders", "Contract renewal requests", "Reports and Excel export", "Automatic SMS and WhatsApp reminders", "Team members and roles", "Priority support"],
    cTitle: (p) => `Upgrade to the ${p}?`,
    cBody: (name, p) => `${name} will move to the ${p}.`,
    cFee: (now, next) => `From the next payment the fee becomes ${next} (now ${now}).`,
    cBack: "To move back to a lower plan later, contact Warba.",
    back: "Back",
    confirm: "Confirm upgrade",
    done: (p) => `Plan upgraded to ${p}`,
    failed: "Couldn't upgrade the plan",
  },
  ar: {
    eyebrow: "ترقية الباقة",
    headBasic: "أنجز أكثر مع باقة بلس أو الباقة الذهبية",
    headPlus: "انطلق أبعد مع الباقة الذهبية",
    perksBasic: ["تذكير المستأجرين المتأخرين", "طلبات تجديد العقود", "التقارير والتصدير إلى Excel"],
    perksPlus: ["تذكيرات تلقائية عبر SMS وواتساب", "أعضاء الفريق والصلاحيات", "دعم فني بأولوية"],
    btnBasic: "الترقية إلى بلس أو الذهبية",
    btnPlus: "الترقية إلى الباقة الذهبية",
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
    cBody: (name, p) => `سيتم نقل ${name} إلى ${p}.`,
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

// The plan glyph on its coloured tile (plan cards, confirm step).
const PlanTile = ({ tier, size = 22 }) => (
  <span className={`pd-pltile ${tier}`}>
    <PlanIcon tier={tier} size={size} />
  </span>
);

// The Plus key mark (gold dot on a white pill) used on "Plus only" chips.
export const PlusMark = ({ w = 6, h = 11 }) => (
  <svg width={w} height={h} viewBox="0 0 12 22" aria-hidden="true" style={{ display: "block", flexShrink: 0 }}>
    <rect width="12" height="22" rx="6" fill="#FFFFFF" />
    <circle cx="6" cy="6" r="4" fill="#BD9A5F" />
  </svg>
);

// Navy "Upgrade" band at the bottom of the sidebar property card.
export function UpgradeBand({ plan, en, onOpen }) {
  const tier = PLAN_TIER[plan];
  if (tier !== "basic" && tier !== "plus") return null;
  const t = en ? T.en : T.ar;
  const basic = tier === "basic";
  return (
    <div className="pd-up">
      <svg aria-hidden="true" className="pd-up-bg">
        <defs>
          <pattern id="pd-knob" width="48" height="48" patternUnits="userSpaceOnUse">
            {/* Warba chevron (Mullak draws its key motif here). */}
            <path d="M24 4 L42 22 L35 29 L24 18 L13 29 L6 22 Z" fill="rgba(189,154,95,0.10)" />
            <path d="M24 30 L31 37 L24 44 L17 37 Z" fill="rgba(189,154,95,0.10)" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#pd-knob)" />
      </svg>
      <div className="pd-up-h">
        <span style={{ display: "flex", alignItems: "center" }}>
          {basic && (
            <span className="pd-uptile plus" aria-hidden="true">
              <PlusMark w={11} h={20} />
            </span>
          )}
          <span className={`pd-uptile gold${basic ? " stack" : ""}`} aria-hidden="true">
            <PlanIcon tier="gold" size={20} />
          </span>
        </span>
        <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
          <span className="pd-up-eb">{t.eyebrow}</span>
          <span className="pd-up-t">{basic ? t.headBasic : t.headPlus}</span>
        </div>
      </div>
      <div className="pd-up-perks">
        {(basic ? t.perksBasic : t.perksPlus).map((pk) => (
          <span key={pk}>
            <i aria-hidden="true">
              <MkIcon d="check" size={10} sw={3.5} />
            </i>
            {pk}
          </span>
        ))}
      </div>
      <button type="button" className="pd-upbtn" onClick={onOpen}>
        <PlanIcon tier="gold" size={18} />
        {basic ? t.btnBasic : t.btnPlus}
        <MkIcon d={en ? "M5 12h14M12 5l7 7-7 7" : "M19 12H5M12 19l-7-7 7-7"} size={18} />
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
  const name = (tier) => planName(tier, en);

  const upgrade = useMutation((tier) => upgradePropertyPlan(propertyId, CODE[tier]), {
    onSuccess: (_, tier) => {
      qc.invalidateQueries(["propertyOverview", propertyId]);
      qc.invalidateQueries(["properties"]);
      toast.success(t.done(name(tier)));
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
      title={confirming ? t.cTitle(name(pick)) : t.title}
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
          <PlanTile tier={pick} />
          <span className="pd-confirm-t">{t.cBody(vm.name, name(pick))}</span>
          <span className="num" style={{ fontSize: 14 }}>
            {t.cFee(priceText(ORDER[cur], price(ORDER[cur]), t), priceText(pick, price(pick), t))}
          </span>
          <span className="pd-muted13">{t.cBack}</span>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <span className="pd-muted14">{t.sub}</span>
          <div className="pd-plgrid">
            {ORDER.map((tier, j) => {
              const p = priceParts(tier, price(tier), t);
              const isCur = j === cur;
              return (
                <div key={tier} className={`pd-plcard${isCur ? " cur" : tier === "gold" ? " gold" : ""}`}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                    <PlanTile tier={tier} />
                    {isCur && <span className="pd-plcur">{t.current}</span>}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <span className="pd-plname">{name(tier)}</span>
                    <span className="pd-pldesc">{t.desc[tier]}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 6, flexWrap: "wrap" }}>
                    <span className="num pd-plprice" dir="ltr">
                      {p.value}
                    </span>
                    <span className="pd-pldesc">{p.per}</span>
                  </div>
                  <Button variant={j > cur ? "primary" : "outline"} disabled={j <= cur || !vm.canChangePlan} onClick={() => setPick(tier)}>
                    {isCur ? t.current : j < cur ? t.included : t.upTo(name(tier))}
                  </Button>
                  <div className="pd-plfeats">
                    {t.feats.map((f, k) => (
                      <div key={f} className={`pd-plfeat ${j >= FEAT_TIER[k] ? "y" : "n"}`}>
                        <i>
                          <MkIcon d={j >= FEAT_TIER[k] ? "check" : "M7 12h10"} size={12} sw={3} />
                        </i>
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <span style={{ fontSize: 12, color: vm.canChangePlan ? "var(--mkt-7A7D85,#7A7D85)" : "var(--mkt-B5271C,#B5271C)" }}>
            {vm.canChangePlan ? t.note : t.noRight}
          </span>
        </div>
      )}
    </Modal>
  );
}
