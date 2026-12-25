// Owner home dashboard, ported from the Claude Design file
// ../mullak_frontend_web/src/design/mullak/Main.dc.html (page "home"; MainAr.dc.html is the Arabic
// RTL variant). Data comes from the dashboard, invoices and profile endpoints;
// see model.js for how each figure is derived.
import React, { useId, useMemo } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import "../../../assets/warba/tokens.css";
import "./home.css";
import { Icon, StatCard, ChevronPattern } from "./parts";
import { LangProvider, useLang } from "../../auth/flow/lang";
import { getLastCollections, getOverdueInvoices } from "../../../utils/api/dashboard";
import { getProfile } from "../../../utils/api/profile";
import { buildDashboard, fmtKD } from "./model";
import { useUser } from "../../../utils/auth";
import { useIsCompanyAccount } from "../../../utils/auth/account";
import KpiCarousel from "../../../utils/KpiCarousel";

// Amount with its currency on the reading side: "KD 7,008.000" / "7,008.000 د.ك".
function Amount({ value, unit, en }) {
  const n = (
    <span dir="ltr" className="num">
      {fmtKD(value)}
    </span>
  );
  return en ? (
    <>
      {unit} {n}
    </>
  ) : (
    <>
      {n} {unit}
    </>
  );
}

function Tick({ size = 10, width = 4 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

function ActivationCard({ act, tr }) {
  return (
    <section className="wh-act" aria-label={act.title}>
      <div className="wh-act-top">
        <span
          className="wh-act-ring"
          style={{ background: `conic-gradient(var(--mkb-1C1F2A,#1C1F2A) ${act.pct * 3.6}deg, var(--mkb-E3E1DC,#E3E1DC) 0)` }}
        >
          <span dir="ltr" className="num">
            {act.pct}%
          </span>
        </span>
        <div className="wh-act-txt">
          <h2>{act.title}</h2>
          <span>{act.sub}</span>
        </div>
      </div>
      <div
        className="wh-bar"
        role="progressbar"
        aria-valuenow={act.pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={tr("تقدّم تفعيل الحساب", "Account activation progress")}
      >
        <div style={{ width: `${act.pct}%` }} />
      </div>
      <ul className="wh-steps">
        {act.steps.map((st) => (
          <li key={st.label} data-done={st.done ? "true" : "false"}>
            <span className="dot" style={{ color: "#FFFFFF" }}>
              {st.done && <Tick />}
            </span>
            {st.label}
          </li>
        ))}
      </ul>
      {/* After the steps, at the end side; full width on phones (home.css). */}
      <Link to="/settings/activation" className="wh-cta wh-act-cta">
        {act.cta}
      </Link>
    </section>
  );
}

function AmountBar({ label, strong, width, color, amount, unit, en }) {
  return (
    <div className="pc-bar" data-strong={strong ? "true" : "false"}>
      <span>{label}</span>
      <div className="pc-track">
        <div style={{ width: `${Math.min(width, 100)}%`, background: color }} />
      </div>
      <span>
        <Amount value={amount} unit={unit} en={en} />
      </span>
    </div>
  );
}

// Rent / utility box on a property card (the design's p.tiles row).
function InvoiceTile({ tile, icon }) {
  return (
    <div className="pc-tile" role="img" aria-label={tile.aria}>
      <span className="pc-tile-l">
        <Icon name={icon} size={14} />
        {tile.label}
      </span>
      <span className="pc-tile-v">
        <b dir="ltr" className="num">
          {tile.paid}/{tile.total}
        </b>
        <span style={{ color: tile.color }}>{tile.sub}</span>
      </span>
      <div className="pc-track">
        <div style={{ width: `${tile.width}%`, background: "var(--mkt-1C1F2A,#1C1F2A)" }} />
      </div>
    </div>
  );
}

function PropertyCard({ p, vm, en, tr }) {
  const dash = Math.round((p.pct / 100) * 194.8 * 10) / 10;
  return (
    <Link
      className="pcard"
      to={p.id != null ? `/properties/${p.id}` : "/properties"}
      aria-label={en ? `${p.name} details` : `تفاصيل ${p.name}`}
    >
      <div className="pc-top">
        <div className="pc-id">
          <span className="pc-ic">
            <Icon name="Business" size={20} />
          </span>
          <div className="pc-nm">
            <b dir="auto">{p.name}</b>
            <span dir="auto">{p.area}</span>
          </div>
        </div>
        <div className="pc-ring">
          <svg viewBox="0 0 76 76" width="60" height="60" role="img" aria-label={tr(`نسبة التحصيل ${p.pct}%`, `Collection rate ${p.pct}%`)}>
            <circle cx="38" cy="38" r="31" fill="none" stroke="#E3E1DC" strokeWidth="8" />
            {p.pct > 0 && (
              <circle
                cx="38"
                cy="38"
                r="31"
                fill="none"
                stroke="#1C1F2A"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${dash} 400`}
              />
            )}
          </svg>
          <div>
            <b className="num" dir="ltr">
              {p.billed ? `${p.pct}%` : "—"}
            </b>
            <small>{tr("تحصيل", "collected")}</small>
          </div>
        </div>
      </div>

      <div className="pc-bars">
        <AmountBar label={vm.curMonthShort} strong width={p.pct} color="var(--mkt-1C1F2A,#1C1F2A)" amount={p.curAmt} unit={vm.unit} en={en} />
        <AmountBar label={vm.prevMonthShort} width={p.prevPct} color="var(--mkt-767880,#767880)" amount={p.prevAmt} unit={vm.unit} en={en} />
        <span className="pc-rent">
          {tr("إجمالي الإيجارات التعاقدية", "Total contracted rent")} <Amount value={p.rent} unit={vm.unit} en={en} />
        </span>
      </div>

      {p.tiles && (
        <div className="ptiles">
          <InvoiceTile tile={p.tiles.rent} icon="Receipt" />
          <InvoiceTile tile={p.tiles.utility} icon="Flash" />
        </div>
      )}

      <div className="pc-foot">
        <div className="pc-foot-r">
          <span>
            <b className="num">{p.unitsTotal}</b> {tr("وحدة", "units")}
          </span>
          <span>
            {tr("إشغال", "Occupancy")}{" "}
            <b dir="ltr" className="num">
              {p.occPct}%
            </b>
          </span>
        </div>
        <div
          className="pc-track"
          role="img"
          aria-label={tr(
            `${p.occupied} وحدات مشغولة من ${p.unitsTotal}، ${p.vacant} شاغرة`,
            `${p.occupied} of ${p.unitsTotal} units occupied, ${p.vacant} vacant`,
          )}
          style={{ flex: "none" }}
        >
          <div style={{ width: `${p.occPct}%`, background: "var(--mkt-494C56,#494C56)" }} />
        </div>
        <span className="pc-vac" data-none={p.vacant === 0 ? "true" : "false"}>
          {p.vacant > 0 && (
            <>
              <span dir="ltr" className="num">
                {p.vacant}
              </span>{" "}
            </>
          )}
          {p.vacLabel}
        </span>
        <span className="pc-more">
          {tr("التفاصيل", "Details")}
          <Icon name={en ? "ChevronForward" : "ChevronBack"} size={16} />
        </span>
      </div>
    </Link>
  );
}

// Plus plan promo, the gold-framed navy card in the side column.
function PlusPromo({ tr }) {
  const id = `wh-knob-${useId().replace(/:/g, "")}`;
  const points = [
    tr("يردّ على أسئلة المستأجرين عبر واتساب فوراً", "Replies to tenant questions on WhatsApp instantly"),
    tr("يجيب عن مواعيد الاستحقاق وحالة الفواتير والعقود", "Answers questions about due dates, invoice and contract status"),
    tr("يحوّل لفريقك ما يحتاج إلى تدخّل شخص", "Hands anything that needs a person to your team"),
  ];
  const plan = tr("باقة بلس", "Plus Plan");
  return (
    <section className="wh-plus" aria-label={plan}>
      <svg className="bg" aria-hidden="true">
        <defs>
          <pattern id={id} width="48" height="48" patternUnits="userSpaceOnUse">
            {/* Warba chevron (Mullak draws its key motif here). */}
            <path d="M24 4 L42 22 L35 29 L24 18 L13 29 L6 22 Z" fill="rgba(189,154,95,0.10)" />
            <path d="M24 30 L31 37 L24 44 L17 37 Z" fill="rgba(189,154,95,0.10)" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>
      <span className="wh-plus-tag">
        <Icon name="Crown" size={14} />
        {plan}
      </span>
      <h3>{tr("مساعد ذكي يردّ على مستأجريك في واتساب", "An AI assistant that answers your tenants on WhatsApp")}</h3>
      <p>
        {tr(
          "وفّر وقتك ودع المساعد يجيب عن أسئلة المستأجرين المتكررة على مدار الساعة.",
          "Save time and let the assistant answer common tenant questions 24/7.",
        )}
      </p>
      <ul>
        {points.map((pt) => (
          <li key={pt}>
            <Tick size={16} width={2.5} />
            <span>{pt}</span>
          </li>
        ))}
      </ul>
      <a href="/#contact" className="wh-plus-btn">
        <Icon name="AddCircle" size={18} />
        {tr("اشترك في باقة بلس", "Subscribe to the Plus Plan")}
      </a>
    </section>
  );
}

function HomeDashboardPage() {
  const { en, dir, lang, tr } = useLang();
  const canAdd = useIsCompanyAccount();

  const collectionsQ = useQuery(["dashboard"], getLastCollections);
  const overdueQ = useQuery(["dashboard", "overdueInvoices"], getOverdueInvoices);
  const profileQ = useQuery(["profile"], getProfile, { retry: 1 });
  // The profile is only served to company members; the login token always
  // carries the name, so admins and owners still get greeted by name.
  const { data: authUser } = useUser();

  const vm = useMemo(
    () =>
      buildDashboard({
        collections: collectionsQ.data || [],
        overdue: overdueQ.data || [],
        profile: profileQ.data,
        person: authUser,
        en,
      }),
    [collectionsQ.data, overdueQ.data, profileQ.data, authUser, en],
  );

  const loading = collectionsQ.isLoading;
  const s = vm.stats;
  const occ = s.occupancy;

  return (
    <div className="wh-root" dir={dir} lang={lang}>
      <main className="wh-main">
        {/* Sits where the other pages have their breadcrumb, so the heading lines up with theirs. */}
        <span className="wh-overline">{tr("نظرة عامة على المحفظة", "Portfolio overview")}</span>
        <div className="wh-head">
          <h1 className="greet">{vm.greet}</h1>
          <span className="wh-sum">
            {vm.monthLabel} {!loading && vm.summary}
          </span>
        </div>

        {vm.activation && <ActivationCard act={vm.activation} tr={tr} />}

        <KpiCarousel className="wh-stats" tr={tr} aria-label={tr("ملخص الشهر", "This month at a glance")} role="region">
          <div className="wh-stat">
            <StatCard
              accent
              label={s.collected.label}
              value={s.collected.value}
              unit={vm.unit}
              icon="Receipt"
              delta={s.collected.delta}
            />
            <ChevronPattern />
          </div>
          <div className="wh-stat">
            <StatCard
              label={tr("المبالغ المستحقة", "Amounts due")}
              value={s.due.value}
              unit={vm.unit}
              icon="DocumentText"
              delta={s.due.delta}
            />
          </div>
          <div className="wh-stat">
            <StatCard
              label={tr("الإيجارات المتأخرة", "Overdue rent")}
              value={s.overdue.value}
              unit={vm.unit}
              icon="Notifications"
              delta={overdueQ.isLoading ? null : s.overdue.delta}
              deltaDir={s.overdue.dir}
            />
          </div>
          <div className="wh-stat">
            <StatCard
              label={tr("نسبة الإشغال", "Occupancy")}
              value={occ.pct}
              unit="%"
              extra={tr(`${occ.occupied}/${occ.units} وحدة`, `${occ.occupied}/${occ.units} units`)}
              icon="Business"
              delta={en ? `Vacancies KD ${occ.loss}/mo` : `الشواغر \u2066${occ.loss}\u2069 د.ك/شهر`}
              deltaDir="down"
              arrow={false}
            />
          </div>
        </KpiCarousel>

        <div className="wh-content">
          <section className="wh-props" aria-labelledby="wh-props-t">
            <div className="wh-props-h">
              <h2 id="wh-props-t">{tr("عقاراتك", "Your properties")}</h2>
              <Link to="/properties" className="wh-ghost">
                {tr("عرض الكل", "View all")}
                <Icon name={en ? "ChevronForward" : "ChevronBack"} size={16} />
              </Link>
            </div>
            {collectionsQ.isError ? (
              <p className="wh-err" role="alert">
                {tr("تعذّر تحميل العقارات. حاول مرة أخرى.", "Could not load your properties. Please try again.")}
              </p>
            ) : loading ? (
              <div className="wh-pgrid" aria-busy="true">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="wh-skel" />
                ))}
              </div>
            ) : vm.properties.length === 0 ? (
              <div className="wh-empty">
                {tr("لا توجد عقارات بعد.", "No properties yet.")}
                {canAdd && (
                  <>
                    {" "}
                    <Link to="/properties?new=1">{tr("أضف عقاراً", "Add a property")}</Link>
                  </>
                )}
              </div>
            ) : (
              <div className="wh-pgrid">
                {vm.properties.map((p, i) => (
                  <PropertyCard key={p.id ?? `${p.name}-${i}`} p={p} vm={vm} en={en} tr={tr} />
                ))}
              </div>
            )}
          </section>

          <aside className="wh-side">
            <PlusPromo tr={tr} />
          </aside>
        </div>
      </main>
    </div>
  );
}

// Inside the app Layout the language comes from its provider (the nav's
// language switch); standalone (tests) the page brings its own.
export default function HomeDashboard() {
  const outer = useLang();
  if (outer) return <HomeDashboardPage />;
  return (
    <LangProvider>
      <HomeDashboardPage />
    </LangProvider>
  );
}
