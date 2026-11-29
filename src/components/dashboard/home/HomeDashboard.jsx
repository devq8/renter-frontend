// Owner home dashboard, ported from the Claude Design file
// src/design/project/warba/MainAR.dc.html (Arabic RTL, with the English LTR
// variant). Data comes from the dashboard, invoices and profile endpoints;
// see model.js for how each figure is derived.
import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import "../../../assets/warba/tokens.css";
import "./home.css";
import icons from "./icons";
import { LangProvider, useLang } from "../../auth/flow/lang";
import { getLastCollections } from "../../../utils/api/dashboard";
import { getInvoices } from "../../../utils/api/invoices";
import { getProfile } from "../../../utils/api/profile";
import { buildDashboard, fmtKD } from "./model";
import { useUser } from "../../../utils/auth";

function Icon({ name, size = 20, ...rest }) {
  const d = icons[name];
  if (!d) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox={d.viewBox}
      fill="none"
      aria-hidden="true"
      style={{ display: "block" }}
      dangerouslySetInnerHTML={{ __html: d.body }}
      {...rest}
    />
  );
}

// Design system StatCard (components/display/StatCard.jsx).
function StatCard({ label, value, unit, icon, delta, deltaDir = "up", accent = false }) {
  return (
    <div
      style={{
        background: accent ? "var(--surface-inverse)" : "var(--surface-card)",
        border: `var(--border-width) solid ${accent ? "transparent" : "var(--border-hairline)"}`,
        borderRadius: "var(--radius-lg)",
        boxShadow: "var(--elevation-card)",
        padding: 20,
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span
          style={{
            fontSize: "var(--fs-caption)",
            fontWeight: "var(--weight-bold)",
            letterSpacing: "var(--ls-overline)",
            textTransform: "uppercase",
            color: accent ? "var(--camel-60)" : "var(--text-muted)",
          }}
        >
          {label}
        </span>
        <span
          style={{
            width: 36,
            height: 36,
            borderRadius: "var(--radius-sm)",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            background: accent ? "rgba(255,255,255,0.08)" : "var(--accent-soft)",
            color: accent ? "var(--camel-60)" : "var(--accent-press)",
          }}
        >
          <Icon name={icon} size={20} />
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <span
          className="num"
          dir="ltr"
          style={{
            fontSize: 34,
            fontWeight: "var(--weight-heavy)",
            lineHeight: 1,
            letterSpacing: "var(--ls-tight)",
            color: accent ? "#fff" : "var(--text-strong)",
          }}
        >
          {value}
        </span>
        <span
          style={{
            fontSize: "var(--fs-body)",
            fontWeight: "var(--weight-medium)",
            color: accent ? "var(--camel-60)" : "var(--text-muted)",
          }}
        >
          {unit}
        </span>
      </div>
      {delta != null && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            fontSize: "var(--fs-body-sm)",
            fontWeight: "var(--weight-medium)",
            color: deltaDir === "up" ? "var(--success)" : "var(--error)",
          }}
        >
          <Icon name={deltaDir === "up" ? "ArrowUp" : "ArrowDown"} size={15} />
          <span>{delta}</span>
        </div>
      )}
    </div>
  );
}

// Faded chevron pattern over the accent stat card.
function ChevronPattern({ en }) {
  return (
    <svg
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        opacity: 0.16,
        borderRadius: 14,
      }}
    >
      <defs>
        <pattern id="wchev" width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M24 4 L42 22 L35 29 L24 18 L13 29 L6 22 Z" fill="#bd9a5f" />
          <path d="M24 30 L31 37 L24 44 L17 37 Z" fill="#bd9a5f" />
        </pattern>
        <linearGradient id="wfade" x1={en ? 0 : 1} x2={en ? 1 : 0} y1="0" y2="0">
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id="wmask">
          <rect width="100%" height="100%" fill="url(#wfade)" />
        </mask>
      </defs>
      <rect width="100%" height="100%" fill="url(#wchev)" mask="url(#wmask)" />
    </svg>
  );
}

function OccupancyStat({ occ, tr }) {
  return (
    <div
      style={{
        background: "var(--surface-card)",
        border: "var(--border-width) solid var(--border-hairline)",
        borderRadius: "var(--radius-lg)",
        boxShadow: "var(--elevation-card)",
        padding: 20,
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span
          style={{
            fontSize: "var(--fs-caption)",
            fontWeight: "var(--weight-bold)",
            letterSpacing: "var(--ls-overline)",
            textTransform: "uppercase",
            color: "var(--text-muted)",
          }}
        >
          {tr("نسبة الإشغال", "Occupancy")}
        </span>
        <span
          style={{
            width: 36,
            height: 36,
            borderRadius: "var(--radius-sm)",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            background: "var(--accent-soft)",
            color: "var(--accent-press)",
          }}
        >
          <Icon name="Business" size={20} />
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <span
          className="num"
          style={{
            fontSize: 34,
            fontWeight: "var(--weight-heavy)",
            lineHeight: 1,
            letterSpacing: "var(--ls-tight)",
            color: "var(--text-strong)",
          }}
        >
          {occ.pct}
        </span>
        <span style={{ fontSize: "var(--fs-body)", fontWeight: "var(--weight-medium)", color: "var(--text-muted)" }}>%</span>
        <span
          style={{
            fontSize: 13,
            fontWeight: "var(--weight-medium)",
            color: "var(--text-muted)",
            marginInlineStart: 4,
            whiteSpace: "nowrap",
          }}
        >
          ·{" "}
          <span dir="ltr" className="num" style={{ fontWeight: 700, color: "var(--text-strong)" }}>
            {occ.occupied}/{occ.units}
          </span>{" "}
          {tr("وحدة", "units")}
        </span>
      </div>
      <div
        style={{
          fontSize: 12,
          fontWeight: "var(--weight-medium)",
          whiteSpace: "nowrap",
          overflow: "hidden",
          color: "var(--error)",
        }}
      >
        {tr("الشواغر", "Vacancies")}{" "}
        <span dir="ltr" className="num" style={{ fontWeight: 700 }}>
          {occ.loss}
        </span>{" "}
        {tr("د.ك/شهر", "KD/mo")}
      </div>
    </div>
  );
}

function ActivationCard({ act, tr }) {
  return (
    <section
      aria-label={act.title}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 16,
        padding: "20px 24px",
        background: "var(--surface-card)",
        border: "1px solid var(--border-hairline)",
        borderRadius: 14,
        boxShadow: "0 1px 2px rgb(60 72 88 / .08)",
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, minWidth: 0, flex: "1 1 360px" }}>
          <span
            style={{
              flex: "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: `conic-gradient(var(--camel) ${act.pct * 3.6}deg, var(--border-hairline) 0)`,
            }}
          >
            <span
              dir="ltr"
              className="num"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 46,
                height: 46,
                borderRadius: "50%",
                background: "var(--surface-card)",
                fontWeight: 800,
                fontSize: 15,
                color: "var(--text-strong)",
              }}
            >
              {act.pct}%
            </span>
          </span>
          <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "var(--text-strong)" }}>{act.title}</h2>
            <span style={{ color: "var(--text-muted)", fontSize: 14, textWrap: "pretty" }}>{act.sub}</span>
          </div>
        </div>
        <Link to="/settings/profile" className="wh-cta">
          {act.cta}
        </Link>
      </div>
      <div
        role="progressbar"
        aria-valuenow={act.pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={tr("تقدّم تفعيل الحساب", "Account activation progress")}
        style={{ height: 6, borderRadius: 3, background: "var(--border-hairline)", overflow: "hidden" }}
      >
        <div style={{ height: "100%", width: `${act.pct}%`, background: "var(--camel)", borderRadius: 3 }} />
      </div>
      <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", gap: "8px 20px" }}>
        {act.steps.map((st) => (
          <li
            key={st.label}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 14,
              color: st.done ? "var(--text-body)" : "var(--text-strong)",
              fontWeight: st.done ? 500 : 700,
            }}
          >
            <span
              style={{
                display: "flex",
                width: 16,
                height: 16,
                borderRadius: "50%",
                border: st.done ? 0 : "1.5px solid var(--border-strong)",
                background: st.done ? "var(--success)" : "transparent",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontSize: 10,
                fontWeight: 800,
              }}
            >
              {st.done ? "✓" : ""}
            </span>
            {st.label}
          </li>
        ))}
      </ul>
    </section>
  );
}

function AmountBar({ label, strong, width, color, amount, unit, en }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}>
      <span
        style={{
          width: 42,
          flexShrink: 0,
          fontWeight: strong ? 700 : 400,
          color: strong ? "var(--text-strong)" : "var(--text-muted)",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {label}
      </span>
      <div style={{ flex: 1, height: 8, borderRadius: 4, background: "var(--chart-track)", overflow: "hidden" }}>
        <div style={{ height: "100%", borderRadius: 4, background: color, width: `${Math.min(width, 100)}%` }} />
      </div>
      <span
        className="num"
        style={{
          width: 96,
          flexShrink: 0,
          whiteSpace: "nowrap",
          textAlign: en ? "right" : "left",
          fontWeight: strong ? 700 : 400,
          color: strong ? "var(--text-strong)" : "var(--text-muted)",
        }}
      >
        <span dir="ltr">{fmtKD(amount)}</span> {unit}
      </span>
    </div>
  );
}

// Rent / utility box on a property card (the design's .ptiles row).
function InvoiceTile({ tile, icon, barColor }) {
  return (
    <div
      role="img"
      aria-label={tile.aria}
      style={{
        flex: 1,
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        gap: 6,
        padding: "10px 12px",
        border: "1px solid var(--border-hairline)",
        borderRadius: 10,
      }}
    >
      <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-muted)", whiteSpace: "nowrap" }}>
        <span style={{ display: "flex", color: "var(--camel)" }}>
          <Icon name={icon} size={14} />
        </span>
        {tile.label}
      </span>
      <span style={{ display: "flex", alignItems: "baseline", gap: 6, flexWrap: "wrap" }}>
        <span
          dir="ltr"
          className="num"
          style={{ fontSize: 18, fontWeight: 800, lineHeight: 1, color: "var(--text-strong)" }}
        >
          {tile.paid}/{tile.total}
        </span>
        <span style={{ fontSize: 11, fontWeight: 700, color: tile.color }}>{tile.sub}</span>
      </span>
      <div style={{ height: 6, borderRadius: 3, background: "var(--chart-track)", overflow: "hidden" }}>
        <div style={{ height: "100%", borderRadius: 3, background: barColor, width: `${tile.width}%` }} />
      </div>
    </div>
  );
}

function PropertyCard({ p, vm, en, tr }) {
  const scale = `var(--scale-${p.tier})`;
  const scaleHi = `var(--scale-${p.tier}-hi)`;
  const dash = Math.round((p.pct / 100) * 194.8 * 10) / 10;
  const ringId = `wh-ring-${p.id ?? p.name}`;
  return (
    <Link
      className="pcard"
      to={p.id != null ? `/properties/${p.id}` : "/properties"}
      aria-label={en ? `${p.name} details` : `تفاصيل ${p.name}`}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10, minWidth: 0, flex: "1 1 auto" }}>
          <span
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 36,
              height: 36,
              borderRadius: 10,
              background: "var(--accent-soft)",
              color: "var(--camel)",
              flexShrink: 0,
            }}
          >
            <Icon name="Business" size={20} />
          </span>
          <div style={{ display: "flex", flexDirection: "column", minWidth: 0, overflow: "hidden" }}>
            <span
              dir="auto"
              style={{
                fontWeight: 700,
                color: "var(--text-strong)",
                fontSize: 16,
                textAlign: "start",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {p.name}
            </span>
            <span
              dir="auto"
              style={{
                fontSize: 12,
                color: "var(--text-muted)",
                textAlign: "start",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {p.area}
            </span>
          </div>
        </div>
        <div style={{ position: "relative", width: 60, height: 60, flexShrink: 0 }}>
          <svg
            viewBox="0 0 76 76"
            width="60"
            height="60"
            role="img"
            aria-label={tr(`نسبة التحصيل ${p.pct}%`, `Collection rate ${p.pct}%`)}
            style={{ transform: "rotate(-90deg)", display: "block" }}
          >
            <defs>
              <linearGradient id={ringId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor={scaleHi} />
                <stop offset="1" stopColor={scale} />
              </linearGradient>
            </defs>
            <circle cx="38" cy="38" r="31" fill="none" stroke="var(--chart-track)" strokeWidth="8" />
            {p.pct > 0 && (
              <circle
                cx="38"
                cy="38"
                r="31"
                fill="none"
                stroke={`url(#${ringId})`}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${dash} 400`}
              />
            )}
          </svg>
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              lineHeight: 1,
            }}
          >
            <span className="brand num" dir="ltr" style={{ fontSize: 11, fontWeight: 800, color: scale }}>
              {p.billed ? `${p.pct}%` : "—"}
            </span>
            <span style={{ fontSize: 7, color: "var(--text-muted)", marginTop: 1 }}>{tr("تحصيل", "collected")}</span>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
        <AmountBar label={vm.curMonthShort} strong width={p.pct} color="var(--chart-cur)" amount={p.curAmt} unit={vm.unit} en={en} />
        <AmountBar label={vm.prevMonthShort} width={p.prevPct} color="var(--chart-prev)" amount={p.prevAmt} unit={vm.unit} en={en} />
        <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
          {tr("إجمالي الإيجارات التعاقدية", "Total contracted rent")}{" "}
          <span dir="ltr" className="num">
            {fmtKD(p.rent)}
          </span>{" "}
          {vm.unit}
        </span>
      </div>

      {p.tiles && (
        <div className="ptiles" style={{ display: "flex", gap: 8 }}>
          <InvoiceTile tile={p.tiles.rent} icon="Receipt" barColor="var(--chart-cur)" />
          <InvoiceTile tile={p.tiles.utility} icon="Flash" barColor="var(--chart-occ)" />
        </div>
      )}

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 6,
          borderTop: "1px solid var(--border-hairline)",
          paddingTop: 12,
          marginTop: "auto",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 12,
            color: "var(--text-muted)",
          }}
        >
          <span>
            <span className="num" style={{ fontWeight: 700, color: "var(--text-strong)" }}>
              {p.unitsTotal}
            </span>{" "}
            {tr("وحدة", "units")}
          </span>
          <span>
            {tr("إشغال", "Occupancy")}{" "}
            <span dir="ltr" className="num" style={{ fontWeight: 700, color: "var(--text-strong)" }}>
              {p.occPct}%
            </span>
          </span>
        </div>
        <div
          role="img"
          aria-label={tr(
            `${p.occupied} وحدات مشغولة من ${p.unitsTotal}، ${p.vacant} شاغرة`,
            `${p.occupied} of ${p.unitsTotal} units occupied, ${p.vacant} vacant`,
          )}
          style={{ height: 8, borderRadius: 4, background: "var(--chart-occ-track)", overflow: "hidden" }}
        >
          <div style={{ height: "100%", borderRadius: 4, background: "var(--chart-occ)", width: `${p.occPct}%` }} />
        </div>
        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
          {p.vacant > 0 && (
            <>
              <span dir="ltr" className="num" style={{ fontWeight: 700, color: "var(--warning)" }}>
                {p.vacant}
              </span>{" "}
            </>
          )}
          <span style={p.vacant === 0 ? { fontWeight: 700, color: "var(--success)" } : undefined}>{p.vacLabel}</span>
        </span>
        <span
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 4,
            color: "var(--accent)",
            fontWeight: 700,
            fontSize: 13,
            marginTop: 4,
          }}
        >
          {tr("التفاصيل", "Details")}{" "}
          <span className={en ? undefined : "flip"} style={{ display: "flex" }}>
            <Icon name="ChevronForward" size={16} />
          </span>
        </span>
      </div>
    </Link>
  );
}

function PlusPromo({ tr }) {
  const points = [
    tr("يردّ على أسئلة المستأجرين عبر واتساب فوراً", "Replies to tenant questions on WhatsApp instantly"),
    tr("يجيب عن مواعيد الاستحقاق وحالة الفواتير والعقود", "Answers questions about due dates, invoice and contract status"),
    tr("يرفع للإدارة ما يحتاج إلى تدخّل بشري", "Escalates anything that needs a person to management"),
  ];
  return (
    <section
      aria-label="Plus"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 14,
        padding: 22,
        borderRadius: 14,
        background: "#1c1f2a",
        color: "#fff",
        boxShadow: "var(--shadow-md)",
      }}
    >
      <span
        style={{
          alignSelf: "flex-start",
          padding: "2px 10px",
          borderRadius: 999,
          background: "var(--camel)",
          color: "#1c1f2a",
          fontSize: 12,
          fontWeight: 700,
        }}
      >
        {tr("اشتراك Plus", "Plus subscription")}
      </span>
      <h3 className="brand" style={{ margin: 0, fontSize: 20, lineHeight: 1.4, fontWeight: 700, color: "#fff" }}>
        {tr("وكيل ذكاء اصطناعي يردّ على مستأجريك في واتساب", "An AI agent that answers your tenants on WhatsApp")}
      </h3>
      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.7, color: "var(--camel-60)" }}>
        {tr(
          "وفّر وقتك ودع الوكيل الذكي يجيب عن أسئلة المستأجرين المتكررة على مدار الساعة.",
          "Save time and let the AI agent answer common tenant questions around the clock.",
        )}
      </p>
      <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 10, fontSize: 13 }}>
        {points.map((pt) => (
          <li key={pt} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
            <span
              style={{ width: 8, height: 8, marginTop: 8, borderRadius: 2, background: "var(--camel)", flexShrink: 0 }}
            />
            <span>{pt}</span>
          </li>
        ))}
      </ul>
      <a href="/#contact" className="wh-plus-btn">
        <Icon name="AddCircle" size={18} />
        {tr("اشترك في Plus", "Subscribe to Plus")}
      </a>
    </section>
  );
}

function HomeDashboardPage() {
  const { en, dir, lang, tr } = useLang();

  const collectionsQ = useQuery(["dashboard"], getLastCollections);
  const overdueQ = useQuery(["dashboard", "overdueInvoices"], () =>
    getInvoices({ invoice_status: "overdue" }),
  );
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

  return (
    <div className="wh-root" dir={dir} lang={lang} style={{ fontFamily: en ? "var(--font-sans)" : "var(--font-arabic)" }}>
      <main className="wh-main">
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: "var(--accent)" }}>
            {tr("نظرة عامة على المحفظة", "Portfolio overview")}
          </span>
          <h1
            className="brand greet"
            style={{ margin: 0, fontSize: 34, lineHeight: 1.2, fontWeight: 700, color: "var(--text-strong)" }}
          >
            {vm.greet}
          </h1>
          <span style={{ color: "var(--text-muted)" }}>
            {vm.monthLabel} {!loading && vm.summary}
          </span>
        </div>

        {vm.activation && <ActivationCard act={vm.activation} tr={tr} />}

        <div className="wh-stats">
          <div className="wh-stat" style={{ "--surface-inverse": "#1c1f2a", "--text-on-inverse": "#fff" }}>
            <StatCard
              accent
              label={s.collected.label}
              value={s.collected.value}
              unit={vm.unit}
              icon="Receipt"
              delta={s.collected.delta}
            />
            <ChevronPattern en={en} />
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
            <OccupancyStat occ={s.occupancy} tr={tr} />
          </div>
        </div>

        <div className="wh-content">
          <section className="wh-props">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <h2 className="brand" style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "var(--text-strong)" }}>
                {tr("عقاراتك", "Your properties")}
              </h2>
              <Link to="/properties" className="wh-ghost">
                {tr("عرض الكل", "View all")}
                <Icon name={en ? "ChevronForward" : "ChevronBack"} size={16} />
              </Link>
            </div>
            {collectionsQ.isError ? (
              <p style={{ margin: 0, color: "var(--error)" }}>
                {tr("تعذّر تحميل العقارات. حاول مرة أخرى.", "Could not load your properties. Please try again.")}
              </p>
            ) : loading ? (
              <div className="wh-pgrid" aria-busy="true">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="wh-skel" />
                ))}
              </div>
            ) : vm.properties.length === 0 ? (
              <div
                style={{
                  padding: 32,
                  textAlign: "center",
                  background: "var(--surface-card)",
                  border: "1px dashed var(--border-strong)",
                  borderRadius: 14,
                  color: "var(--text-muted)",
                }}
              >
                {tr("لا توجد عقارات بعد.", "No properties yet.")}{" "}
                <Link to="/properties/new_property" style={{ fontWeight: 700 }}>
                  {tr("أضف عقاراً", "Add a property")}
                </Link>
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
