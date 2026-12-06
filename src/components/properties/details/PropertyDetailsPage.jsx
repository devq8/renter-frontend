// Property details, ported from the Claude Design file
// src/design/project/warba/PropertyDetailsAR.dc.html (Arabic RTL, with the
// English LTR variant). See model.js for how each figure is derived.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import "../../../assets/warba/tokens.css";
import "../../dashboard/home/home.css";
import "./property-details.css";
import { StatCard, ChevronPattern } from "../../dashboard/home/parts";
import { LangProvider, useLang } from "../../auth/flow/lang";
import NoAccess from "../../../utils/form/NoAccess";
import { Button } from "../../auth/flow/ds";
import { getPropertyOverview, getUnitsList } from "../../../utils/api/properties";
import { getInvoicesPage } from "../../../utils/api/invoices";
import { buildPropertyDetails, filterRows } from "./model";
import { Icon, Badge, Card, Avatar, Money } from "./parts";
import KpiCarousel from "../../../utils/KpiCarousel";
import { RowMenu } from "../../../utils/HeaderFilter";
import { SettingsModal, UnitsModal } from "./modals";
import NewInvoiceModal from "../../invoices/NewInvoiceModal";
import { PLAN_TIER, PLAN_LABEL, PlanIcon, UpgradeBand, PlanUpgradeModal } from "./plan";
import { ContractModal } from "./ContractModal";
import EndContractModal from "../../contracts/end/EndContractModal";

const fmt3 = (n) => (Number(n) || 0).toLocaleString("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 });

const S = {
  strong: { fontWeight: 700, color: "var(--text-strong)" },
  muted: { fontSize: 12, color: "var(--text-muted)" },
};

// Close every open <details> menu on an outside click or Escape.
function useCloseMenus(root) {
  useEffect(() => {
    const close = (keep) =>
      root.current?.querySelectorAll("details[open]").forEach((d) => d !== keep && d.removeAttribute("open"));
    const onClick = (e) => close(e.target.closest && e.target.closest("details"));
    const onKey = (e) => e.key === "Escape" && close(null);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [root]);
}

const closeMenu = (e) => e.currentTarget.closest("details")?.removeAttribute("open");

function Crumbs({ name, en, tr }) {
  const sep = (
    <span className="sep" aria-hidden="true">
      <Icon name={en ? "ChevronForward" : "ChevronBack"} size={15} />
    </span>
  );
  return (
    <nav className="pd-crumbs" aria-label={tr("مسار التنقل", "Breadcrumb")}>
      <Link to="/dashboard">{tr("الرئيسية", "Home")}</Link>
      {sep}
      <Link to="/properties">{tr("العقارات", "Properties")}</Link>
      {sep}
      <span aria-current="page">{name}</span>
    </nav>
  );
}

function MenuItem({ icon, children, onClick, soon, tr }) {
  return (
    <button type="button" className="pd-item" onClick={onClick} disabled={soon} title={soon ? tr("قريباً", "Coming soon") : undefined}>
      <span className="pd-dtile">
        <Icon name={icon} size={16} />
      </span>
      {children}
      {soon && <span className="soon">{tr("قريباً", "Soon")}</span>}
    </button>
  );
}

// Header pill styles (PS) — shown on page-header dark tile
const PS = {
  gold: { background: "#1c1f2a", color: "var(--camel-60)", border: "1px solid var(--camel)" },
  plus: { background: "var(--camel)", color: "#1c1f2a" },
  basic: { background: "transparent", color: "var(--text-muted)", border: "1px solid var(--border-strong)" },
};

// InfoCard pill styles (PP) — shown on the dark sidebar header
const PP = {
  gold: { background: "var(--camel-40)", color: "#1c1f2a", boxShadow: "0 0 0 2px var(--camel)" },
  plus: { background: "var(--camel)", color: "#1c1f2a" },
  basic: { background: "transparent", color: "#ffffff", border: "1px solid rgba(255,255,255,.35)" },
};

function PlanPill({ plan }) {
  const tier = PLAN_TIER[plan];
  if (!tier) return null;
  return (
    <span dir="ltr" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 800, padding: "2px 8px", borderRadius: 999, whiteSpace: "nowrap", ...PS[tier] }}>
      <PlanIcon tier={tier} size={11} />
      {PLAN_LABEL[tier]}
    </span>
  );
}

function PlanPillCard({ plan }) {
  const tier = PLAN_TIER[plan];
  if (!tier) return null;
  return (
    <span dir="ltr" style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 999, fontSize: 12, fontWeight: 800, letterSpacing: "0.04em", whiteSpace: "nowrap", ...PP[tier] }}>
      <PlanIcon tier={tier} size={13} />
      {PLAN_LABEL[tier]}
    </span>
  );
}

function Header({ vm, en, tr, onSettings, onUnits, onNewContract, onNewInvoice, onUpgrade }) {
  const basic = PLAN_TIER[vm.plan] === "basic";
  const soonTitle = basic ? tr("متاح لمشتركي باقة بلس", "Available on the Plus plan") : tr("قريباً · غير متاح بعد", "Coming soon · not available yet");
  return (
    <div className="pd-head">
      <div className="pd-title">
        <span className="pd-tile">
          <Icon name="Business" size={28} />
        </span>
        <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
            <h1 className="brand pd-h1" dir="auto">
              {vm.name}
            </h1>
            <PlanPill plan={vm.plan} />
            <Badge tone={vm.tone}>{vm.status}</Badge>
          </div>
          <span style={{ color: "var(--text-muted)" }}>{vm.sub}</span>
        </div>
      </div>
      <div className="pd-actions">
        <details className="pd-dd pd-more">
          <summary aria-label={tr("المزيد", "More")}>
            <span className="pd-ibtn" aria-hidden="true">
              <Icon name="EllipsisHorizontal" size={20} />
            </span>
          </summary>
          <div className="pd-menu" style={{ width: 220 }}>
            <MenuItem icon="Pencil" tr={tr} onClick={(e) => (closeMenu(e), onSettings())}>
              {tr("الإعدادات", "Settings")}
            </MenuItem>
            <MenuItem icon="List" tr={tr} onClick={(e) => (closeMenu(e), onUnits())}>
              {tr("قائمة الوحدات", "Units list")}
            </MenuItem>
          </div>
        </details>
        <div className="pd-remind" title={soonTitle}>
          <Button variant="outline" disabled aria-label={tr("تذكير المتأخرين", "Remind overdue tenants")}>
            <Icon name="Notifications" size={18} />
            <span>{tr("تذكير المتأخرين", "Remind overdue tenants")}</span>
          </Button>
          {basic && (
            <span
              className="pd-plus-chip"
              role="button"
              tabIndex={0}
              onClick={onUpgrade}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onUpgrade())}
              title={tr("ترقية الاشتراك", "Upgrade your plan")}
              aria-label={tr("الترقية إلى بلس لتذكير المتأخرين", "Upgrade to Plus to remind overdue tenants")}
            >
              <PlanIcon tier="plus" size={11} />
              <span className="txt">Plus</span>
            </span>
          )}
        </div>
        <details className="pd-dd pd-new">
          <summary aria-label={tr("جديد", "New")}>
            <Icon name="AddCircle" size={20} />
            <span className="lbl">{tr("جديد", "New")}</span>
            <span className="caret">
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </span>
          </summary>
          <div className="pd-menu">
            <MenuItem icon="DocumentText" tr={tr} onClick={(e) => (closeMenu(e), onNewContract())}>
              {tr("عقد جديد", "New contract")}
            </MenuItem>
            <MenuItem icon="Receipt" tr={tr} onClick={(e) => (closeMenu(e), onNewInvoice())}>
              {tr("فاتورة جديدة", "New invoice")}
            </MenuItem>
          </div>
        </details>
      </div>
    </div>
  );
}

function Stats({ vm, en, tr }) {
  const s = vm.stats;
  const kd = tr("د.ك", "KD");
  return (
    <KpiCarousel className="pd-stats" tr={tr}>
      <div className="pd-stat accent" style={{ borderRadius: 14, "--surface-inverse": "#1c1f2a", "--text-on-inverse": "#ffffff" }}>
        <StatCard accent label={tr(`المحصل في ${s.monthName}`, `Collected in ${s.monthName}`)} value={s.coll} unit={kd} icon="Receipt" delta={s.totLine} arrow={false} />
        <ChevronPattern en={en} />
      </div>
      <div className="pd-stat">
        <StatCard label={tr("المبالغ المستحقة", "Amounts due")} value={s.due} unit={kd} icon="StatsChart" delta={s.dueDelta} deltaDir="up" />
      </div>
      <div className="pd-stat">
        <StatCard label={tr("الإيجارات المتأخرة", "Overdue rent")} value={s.owed} unit={kd} icon="Notifications" delta={s.owedDelta} deltaDir="down" />
      </div>
      <div className="pd-stat">
        <StatCard label={tr("نسبة الإشغال", "Occupancy rate")} value={s.occ} unit={s.occUnit} icon="Business" delta={s.occDelta} arrow={false} />
      </div>
    </KpiCarousel>
  );
}

const FlexIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 11a8 8 0 0 0-14.3-4.9L4 8" />
    <path d="M4 3v5h5" />
    <path d="M4 13a8 8 0 0 0 14.3 4.9L20 16" />
    <path d="M20 21v-5h-5" />
  </svg>
);

function PayPill({ r, tr }) {
  if (r.k === "vacant") return <span style={{ color: "var(--text-muted)" }}>—</span>;
  return (
    <span
      className={`pd-pill ${r.flexible ? "pd-flex" : "pd-fixed"}`}
      title={r.flexible ? tr("مرن · يمكن للمستأجر اختيار الفواتير التي يدفعها", "Flexible · tenant can choose which invoices to pay") : tr("ثابت · على المستأجر دفع جميع الفواتير المستحقة", "Fixed · tenant must pay all outstanding invoices")}
    >{r.flexible && <FlexIcon />}{r.flexible ? tr("مرن", "Flexible") : tr("ثابت", "Fixed")}</span>
  );
}

function Owed({ r, kd }) {
  if (r.k === "vacant") return <span style={{ color: "var(--text-muted)" }}>—</span>;
  return r.owed > 0 ? (
    <Money value={r.owedTxt} unit={kd} style={{ fontWeight: 700, color: "var(--error)" }} />
  ) : (
    <Money value="0.000" unit={kd} style={{ color: "var(--text-muted)" }} />
  );
}

// Row options (⋮) for one unit, from the design's row menu.
function unitActions(r, tr, act) {
  const vacant = r.k === "vacant";
  const archive = !!r.raw?.has_contracts;
  return [
    { key: "edit", icon: <Icon name="Pencil" size={16} />, label: tr("تعديل الوحدة", "Edit unit"), onClick: () => act("edit", r) },
    {
      key: "contract",
      icon: <Icon name="DocumentText" size={16} />,
      label: tr("عقد جديد", "New contract"),
      disabled: !vacant,
      title: vacant ? undefined : tr("هذه الوحدة لديها عقد ساري", "This unit already has an active contract"),
      onClick: () => act("contract", r),
    },
    !vacant && { key: "invoice", icon: <Icon name="Receipt" size={16} />, label: tr("فاتورة جديدة", "New invoice"), onClick: () => act("invoice", r) },
    !vacant && { key: "end", icon: <Icon name="Ban" size={16} />, label: tr("إنهاء العقد", "End contract"), onClick: () => act("end", r) },
    { key: "div", divider: true },
    {
      key: "remove",
      danger: true,
      icon: <Icon name="Trash" size={16} />,
      label: archive ? tr("أرشفة الوحدة", "Archive unit") : tr("حذف الوحدة", "Delete unit"),
      disabled: !vacant,
      title: vacant
        ? archive
          ? tr("لها عقود سابقة، لذا تتم أرشفتها بدلاً من حذفها", "It has past contracts, so it is archived instead of deleted")
          : undefined
        : tr("لا يمكن حذف أو أرشفة وحدة لها عقد ساري", "A unit with a running contract can't be deleted or archived"),
      onClick: () => act("remove", r),
    },
  ];
}

function UnitsSection({ vm, en, tr, navigate, onAction }) {
  const [filter, setFilter] = useState("all");
  const kd = tr("د.ك", "KD");
  const rows = filterRows(vm.rows, filter).map((r) => ({ ...r, owedTxt: r.owed.toLocaleString("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 }) }));
  // Totals of the units shown (the filter narrows them).
  const rentShown = rows.reduce((a, r) => a + (r.rent || 0), 0);
  const owedShown = rows.reduce((a, r) => a + (r.owed || 0), 0);
  const shownTxt = en ? `Showing ${rows.length} of ${vm.rows.length} units` : `عرض ${rows.length} من ${vm.rows.length} وحدة`;
  const c = vm.counts;
  const items = [
    ["all", tr("الكل", "All"), c.all],
    ["let", tr("مؤجّرة", "Let"), c.let],
    ["overdue", tr("متأخرة", "Overdue"), c.overdue],
    ["vacant", tr("شاغرة", "Vacant"), c.vacant],
  ];
  const open = (r) => r.contractId && navigate(`/contracts/${r.contractId}`);
  const rowProps = (r) =>
    r.contractId
      ? { onClick: () => open(r), onKeyDown: (e) => e.key === "Enter" && open(r), tabIndex: 0, style: { cursor: "pointer" }, title: tr("عرض العقد", "View contract") }
      : {};
  return (
    <section>
      <div className="pd-units-head">
        <h2 className="brand pd-h2">{tr("الوحدات", "Units")}</h2>
        <details className="pd-dd pd-fdd">
          <summary aria-label={tr("تصفية الوحدات", "Filter units")}>
            <span className="pd-fbtn">
              <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                <path d="M3 4.5 C3 3.95 3.45 3.5 4 3.5 L20 3.5 C20.55 3.5 21 3.95 21 4.5 L21 5.6 C21 5.87 20.89 6.12 20.71 6.31 L14.5 12.6 L14.5 19 C14.5 19.38 14.29 19.72 13.95 19.89 L10.95 21.39 C10.29 21.72 9.5 21.24 9.5 20.5 L9.5 12.6 L3.29 6.31 C3.11 6.12 3 5.87 3 5.6 Z" />
              </svg>
              {filter !== "all" && <span className="pd-fdot" />}
            </span>
          </summary>
          <div className="pd-menu" style={{ width: 220 }}>
            {items.map(([key, label, n]) => (
              <button key={key} type="button" className={`pd-item${key === filter ? " on" : ""}`} style={{ justifyContent: "space-between" }} onClick={(e) => (closeMenu(e), setFilter(key))}>
                <span>{label}</span>
                <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span className="num" style={S.muted}>
                    ({n})
                  </span>
                  {key === filter && (
                    <span style={{ color: "var(--accent)" }}>
                      <Icon name="Checkmark" size={16} />
                    </span>
                  )}
                </span>
              </button>
            ))}
          </div>
        </details>
      </div>
      <div className="pd-card" style={{ display: "flex", flexDirection: "column" }}>
        {rows.length > 0 && (
          <div className="pd-table-wrap">
            <table className="pd-table" style={{ tableLayout: "fixed" }}>
              <colgroup>
                <col style={{ width: "15%" }} />
                <col style={{ width: "21%" }} />
                <col style={{ width: "9%" }} />
                <col style={{ width: "12%" }} />
                <col style={{ width: "12%" }} />
                <col style={{ width: "14%" }} />
                <col style={{ width: "12%" }} />
                <col style={{ width: "5%" }} />
              </colgroup>
              <thead>
                <tr>
                  <th className="c-first">{tr("الوحدة", "Unit")}</th>
                  <th>{tr("المستأجر", "Tenant")}</th>
                  <th>{tr("الدفع", "Payment")}</th>
                  <th>{tr("الإيجار الشهري", "Monthly rent")}</th>
                  <th>{tr("المبلغ المتأخر", "Overdue amount")}</th>
                  <th>{tr("نهاية العقد", "Contract ends")}</th>
                  <th>{tr("الحالة", "Status")}</th>
                  <th className="c-last">
                    <span className="sr-only">{tr("خيارات", "Options")}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} {...rowProps(r)}>
                    <td className="c-first">
                      <div style={{ display: "flex", flexDirection: "column" }}>
                        <span style={{ ...S.strong, whiteSpace: "nowrap" }}>{r.unit}</span>
                        <span className="pd-ellip" title={r.where} style={{ ...S.muted, display: "block", maxWidth: 140, lineHeight: 1.4 }}>
                          {r.where}
                        </span>
                      </div>
                    </td>
                    <td className="pd-ellip" dir="auto" title={r.tenant} style={{ maxWidth: 0, color: r.k === "vacant" ? "var(--text-muted)" : "var(--text-strong)" }}>
                      {r.tenant}
                    </td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      <PayPill r={r} tr={tr} />
                    </td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      {r.k === "vacant" ? <span style={{ color: "var(--text-muted)" }}>—</span> : <Money value={r.rent.toLocaleString("en-US", { minimumFractionDigits: 3 })} unit={kd} style={S.strong} />}
                    </td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      <Owed r={r} kd={kd} />
                    </td>
                    <td style={{ whiteSpace: "nowrap", color: r.endSoon ? "var(--warning)" : r.end ? "var(--text-body)" : "var(--text-muted)", fontWeight: r.endSoon ? 700 : 400 }}>
                      {r.k === "vacant" ? "—" : r.endTxt}
                    </td>
                    <td>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4, whiteSpace: "nowrap" }}>
                        <Badge tone={r.tone}>{r.status}</Badge>
                        {r.sub && <span style={{ fontSize: 12, color: r.k === "overdue" ? "var(--error)" : "var(--text-muted)" }}>{r.sub}</span>}
                      </div>
                    </td>
                    <td className="c-last pd-rm">
                      <RowMenu label={tr("خيارات الوحدة", "Unit options")} items={unitActions(r, tr, onAction)} />
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={3} className="c-first">{shownTxt}</td>
                  <td className="num">
                    <b style={S.strong}>
                      <span dir="ltr">{fmt3(rentShown)}</span> {kd}
                    </b>
                  </td>
                  <td className="num">
                    <b style={{ color: "var(--error)" }}>
                      <span dir="ltr">{fmt3(owedShown)}</span> {kd}
                    </b>
                  </td>
                  <td colSpan={3} />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
        {rows.length > 0 && (
          <div className="pd-ucards">
            {rows.map((r) => (
              <div className="pd-ucard" key={r.id} {...rowProps(r)}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
                  <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                    <span style={{ ...S.strong, display: "inline-flex", alignItems: "center", gap: 6 }}>
                      {r.unit}
                      {r.flexible && (
                        <span style={{ display: "inline-flex", color: "var(--accent)" }} title={tr("مرن", "Flexible")}>
                          <FlexIcon />
                        </span>
                      )}
                    </span>
                    <span style={S.muted}>{r.where}</span>
                  </div>
                  <Badge tone={r.tone}>{r.status}</Badge>
                </div>
                <div className="pd-facts">
                  <div className="pd-fact">
                    <span className="pd-ov">{tr("المستأجر", "Tenant")}</span>
                    <span dir="auto" style={{ color: r.k === "vacant" ? "var(--text-muted)" : "var(--text-strong)" }}>
                      {r.tenant}
                    </span>
                  </div>
                  <div className="pd-fact">
                    <span className="pd-ov">{tr("الإيجار الشهري", "Monthly rent")}</span>
                    <b className="num">{r.k === "vacant" ? "—" : <Money value={r.rent.toLocaleString("en-US", { minimumFractionDigits: 3 })} unit={kd} />}</b>
                  </div>
                  <div className="pd-fact">
                    <span className="pd-ov">{tr("المبلغ المتأخر", "Overdue amount")}</span>
                    <b className="num">
                      <Owed r={r} kd={kd} />
                    </b>
                  </div>
                  <div className="pd-fact">
                    <span className="pd-ov">{tr("نهاية العقد", "Contract ends")}</span>
                    <span style={{ color: r.endSoon ? "var(--warning)" : r.end ? "var(--text-body)" : "var(--text-muted)" }}>{r.k === "vacant" ? "—" : r.endTxt}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        {!rows.length && <div className="pd-empty">{vm.rows.length ? tr("لا توجد وحدات بهذا التصنيف.", "No units match this filter.") : tr("لا توجد وحدات في هذا العقار بعد.", "This property has no units yet.")}</div>}
        {/* Phones: the cards' footer. Wider screens use the table's totals row. */}
        <div className="pd-foot">
          <span>{shownTxt}</span>
          <span className="num" style={{ display: "flex", gap: 14 }}>
            <b style={S.strong}>
              <span dir="ltr">{fmt3(rentShown)}</span> {kd}
            </b>
            <b style={{ color: "var(--error)" }}>
              <span dir="ltr">{fmt3(owedShown)}</span> {kd}
            </b>
          </span>
        </div>
      </div>
    </section>
  );
}

const OwnersIcon = ({ many }) =>
  many ? (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="currentColor" style={{ display: "block", flexShrink: 0 }}>
      <circle cx="9" cy="7.5" r="3.5" />
      <path d="M2 19.5c0-3.6 3.1-6 7-6s7 2.4 7 6V21H2z" />
      <circle cx="17" cy="8.5" r="2.8" />
      <path d="M17.6 13.6c2.7.3 4.4 2.3 4.4 5V21h-4.3v-2.4c0-1.9-.7-3.6-2-4.8.6-.1 1.2-.2 1.9-.2z" />
    </svg>
  ) : (
    <Icon name="Person" size={16} />
  );

const CompanyIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="currentColor" style={{ display: "block", flexShrink: 0 }}>
    <path d="M9 3h6a2 2 0 0 1 2 2v1h3a2 2 0 0 1 2 2v4.5H2V8a2 2 0 0 1 2-2h3V5a2 2 0 0 1 2-2zm0 3h6V5H9z" />
    <path d="M2 14h8.5v1.5h3V14H22v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z" />
  </svg>
);

function InfoCard({ vm, en, tr, onUpgrade }) {
  const many = vm.owners.length > 1;
  return (
    <div className="pd-card">
      <div className="pd-info-h">
        <ChevronPattern en={en} />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: "var(--camel-60)" }}>{tr("العقار", "PROPERTY")}</span>
          <span className="brand" dir="auto" style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.2 }}>
            {vm.name}
          </span>
          <span style={{ fontSize: 12, color: "var(--camel-60)" }}>{vm.typeLine}</span>
        </div>
        <PlanPillCard plan={vm.plan} />
      </div>
      <div style={{ padding: "2px 20px 6px", display: "flex", flexDirection: "column" }}>
        <div className="pd-irow">
          <span className="pd-iic">
            <OwnersIcon many={many} />
          </span>
          <div className="pd-ivals">
            <span className="pd-lbl">{many ? tr(`الملاك (${vm.owners.length})`, `Owners (${vm.owners.length})`) : tr("المالك", "Owner")}</span>
            <span className="pd-val" style={{ textAlign: "start" }}>
              {vm.owners.length ? vm.owners.join(tr("، ", ", ")) : "—"}
            </span>
          </div>
        </div>
        <div className="pd-irow">
          <span className="pd-iic">
            <CompanyIcon />
          </span>
          <div className="pd-ivals">
            <span className="pd-lbl">{tr("الشركة المديرة", "Managed by")}</span>
            <span className="pd-val" dir="auto">
              {vm.company}
            </span>
          </div>
        </div>
        <div className="pd-irow">
          <span className="pd-iic">
            <Icon name="Home" size={16} />
          </span>
          <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
            <span className="pd-lbl">{tr("العنوان", "Address")}</span>
            <span className="pd-val" dir="auto">
              {[vm.area, vm.address !== "—" ? vm.address : ""].filter(Boolean).join(tr("، ", ", ")) || "—"}
            </span>
          </div>
        </div>
        <div className="pd-irow">
          <span className="pd-iic">
            <Icon name="Business" size={16} />
          </span>
          <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
            <span className="pd-lbl">{tr("المبنى", "Building")}</span>
            <span className="pd-val">{vm.typeLine}</span>
          </div>
        </div>
        <div className="pd-irow">
          <span className="pd-iic">
            <Icon name="DocumentText" size={16} />
          </span>
          <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
            <span className="pd-lbl">{tr("الرقم الآلي", "PACI No.")}</span>
            <span className="pd-val num" dir="ltr" style={{ textAlign: "start" }}>
              {vm.paci}
            </span>
          </div>
        </div>
      </div>
      <UpgradeBand plan={vm.plan} en={en} onOpen={onUpgrade} />
    </div>
  );
}

function OverdueCard({ vm, tr, onUpgrade }) {
  const kd = tr("د.ك", "KD");
  const basic = PLAN_TIER[vm.plan] === "basic";
  const remindTitle = basic
    ? tr("متاح لمشتركي باقة بلس", "Available on the Plus plan")
    : tr("قريباً · غير متاح بعد", "Coming soon · not available yet");
  return (
    <Card title={tr("المستأجرون المتأخرون", "Overdue tenants")} subtitle={vm.odSub}>
      <div className="pd-odlist" style={{ maxHeight: vm.overdue.length > 5 ? 447 : "none" }}>
        {vm.overdue.map((o) => (
          <div className="pd-orow" key={o.id}>
            <Avatar name={o.tenant} size={36} />
            <div style={{ display: "flex", flexDirection: "column", minWidth: 0, flex: 1 }}>
              <span dir="auto" style={{ ...S.strong, fontSize: 14 }}>
                {o.tenant}
              </span>
              <span style={S.muted}>{o.where}</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: "var(--error)" }}>{o.note}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
              <Money value={o.amount} unit={kd} style={{ ...S.strong, fontSize: 14 }} />
              <div className="pd-remind" title={remindTitle}>
                <Button variant="outline" size="sm" disabled>
                  {tr("تذكير", "Remind")}
                </Button>
                {basic && (
                  <span
                    className="pd-plus-chip"
                    role="button"
                    tabIndex={0}
                    onClick={onUpgrade}
                    onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onUpgrade())}
                    title={tr("ترقية الاشتراك", "Upgrade your plan")}
                    aria-label={tr("الترقية إلى بلس لتذكير المتأخرين", "Upgrade to Plus to remind overdue tenants")}
                  >
                    <PlanIcon tier="plus" size={11} />
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      {!vm.overdue.length && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 0", fontSize: 14, color: "var(--text-muted)" }}>
          <span style={{ display: "flex", color: "var(--success)" }}>
            <Icon name="Receipt" size={18} />
          </span>
          {tr("لا توجد إيجارات متأخرة في هذا العقار.", "No overdue rent at this property.")}
        </div>
      )}
    </Card>
  );
}

function HistoryCard({ vm, tr }) {
  return (
    <Card title={tr("آخر 6 أشهر", "Last 6 months")} subtitle={tr("نسبة التحصيل", "Collection rate")}>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <div className="pd-hist" style={{ gridTemplateColumns: `repeat(${Math.max(vm.hist.length, 1)}, minmax(0, 1fr))` }}>
          {vm.hist.map((h) => (
            <div className="pd-hcol" role="img" aria-label={h.aria} key={h.key}>
              <span dir="ltr" className="num" style={{ fontSize: 10, fontWeight: 700, color: h.last ? "var(--accent)" : "var(--text-muted)", whiteSpace: "nowrap" }}>
                {h.amt}
              </span>
              <div className="pd-htrack">
                <div className="pd-hbar" style={{ height: `${h.pct}%`, minHeight: h.pct ? 18 : 0, background: h.last ? "var(--accent)" : "var(--camel-40)" }}>
                  {h.pct > 0 && (
                    <span dir="ltr" style={{ fontSize: 10, fontWeight: 700, paddingBottom: 4, color: h.last ? "#fff" : "#1c1f2a", textShadow: h.last ? "0 1px 2px rgba(0,0,0,.45)" : "0 0 3px rgba(255,255,255,.85)" }}>
                      {h.pct}%
                    </span>
                  )}
                </div>
              </div>
              <span style={{ fontSize: 11, color: h.last ? "var(--accent)" : "var(--text-muted)", fontWeight: h.last ? 700 : 400, whiteSpace: "nowrap" }}>{h.label}</span>
            </div>
          ))}
        </div>
        <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{tr("المحصّل بالدينار الكويتي · النسبة من الإيجار المستحق للشهر", "Collected in KD · share of rent due that month")}</span>
      </div>
    </Card>
  );
}

function ContractsCard({ vm, tr, navigate }) {
  return (
    <Card title={tr("متابعة العقود", "Contracts tracking")} subtitle={vm.ctSub}>
      <div className="pd-ctlist" style={{ display: "flex", flexDirection: "column" }}>
        {vm.contracts.map((c) => (
          <div className="pd-orow" key={c.id}>
            <span className={`pd-iic ${c.tone}`}>
              <Icon name="DocumentText" size={16} />
            </span>
            <div style={{ display: "flex", flexDirection: "column", minWidth: 0, flex: 1 }}>
              <span dir="auto" style={{ ...S.strong, fontSize: 14 }}>
                {c.tenant}
              </span>
              <span style={S.muted}>{c.where}</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: c.tone === "danger" ? "var(--error)" : "var(--warning)" }}>{c.note}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
              <Badge tone={c.tone}>{c.tone === "danger" ? tr("منتهي", "Expired") : tr("ينتهي قريباً", "Expiring soon")}</Badge>
              <Button variant="outline" size="sm" onClick={() => navigate(`/contracts/${c.id}`)}>
                {tr("عرض العقد", "View contract")}
              </Button>
            </div>
          </div>
        ))}
        {!vm.contracts.length && <div style={{ padding: "12px 0", fontSize: 14, color: "var(--text-muted)" }}>{tr("لا توجد عقود تحتاج إلى متابعة.", "No contracts need attention.")}</div>}
      </div>
    </Card>
  );
}

function Page() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { en, dir, lang, tr } = useLang();
  const root = useRef(null);
  useCloseMenus(root);
  const [modal, setModal] = useState(null); // "settings" | "units"
  const [endId, setEndId] = useState(null); // contract being ended from a unit row
  const [focus, setFocus] = useState(null); // the unit a row-menu action is about

  const propertyQ = useQuery(["propertyOverview", id], () => getPropertyOverview(id));
  const unitsQ = useQuery(["units", id], () => getUnitsList(id));
  const overdueQ = useQuery(["invoices", "overdue", "property", id], () => getInvoicesPage({ status: "overdue", property: id, pageSize: 500 }));

  const vm = useMemo(
    () =>
      propertyQ.data
        ? buildPropertyDetails({
            property: propertyQ.data,
            units: Array.isArray(unitsQ.data) ? unitsQ.data : unitsQ.data?.results || [],
            overdue: overdueQ.data?.results || [],
            en,
          })
        : null,
    [propertyQ.data, unitsQ.data, overdueQ.data, en]
  );

  const closeModal = () => {
    setModal(null);
    setFocus(null);
  };
  // The units table's row menu.
  const onRowAction = (action, r) => {
    if (action === "end") return setEndId(r.contractId);
    setFocus({ action, unitId: r.id, contractId: r.contractId });
    setModal(action === "edit" || action === "remove" ? "units" : action);
  };

  let body;
  if (propertyQ.isLoading) {
    body = <div className="pd-empty">{tr("جارٍ التحميل…", "Loading…")}</div>;
  } else if (propertyQ.isError || !vm) {
    body = <NoAccess backTo="/properties" error={propertyQ.error} />;
  } else {
    body = (
      <>
        <Header vm={vm} en={en} tr={tr} onSettings={() => setModal("settings")} onUnits={() => setModal("units")} onNewContract={() => setModal("contract")} onNewInvoice={() => setModal("invoice")} onUpgrade={() => setModal("plan")} />
        <Stats vm={vm} en={en} tr={tr} />
        <div className="pd-cols">
          <UnitsSection vm={vm} en={en} tr={tr} navigate={navigate} onAction={onRowAction} />
          <aside className="pd-side">
            <InfoCard vm={vm} en={en} tr={tr} onUpgrade={() => setModal("plan")} />
            <OverdueCard vm={vm} tr={tr} onUpgrade={() => setModal("plan")} />
            {vm.hist.length > 0 && <HistoryCard vm={vm} tr={tr} />}
            <ContractsCard vm={vm} tr={tr} navigate={navigate} />
          </aside>
        </div>
        <SettingsModal open={modal === "settings"} onClose={() => setModal(null)} property={propertyQ.data} propertyId={id} en={en} tr={tr} dir={dir} />
        <UnitsModal open={modal === "units"} onClose={closeModal} propertyId={id} units={vm.rows} en={en} tr={tr} dir={dir} focus={focus && (focus.action === "edit" || focus.action === "remove") ? focus : null} />
        <PlanUpgradeModal open={modal === "plan"} onClose={() => setModal(null)} propertyId={id} vm={vm} en={en} dir={dir} />
        <ContractModal open={modal === "contract"} onClose={() => setModal(null)} propertyId={id} units={vm.rows} en={en} dir={dir} />
        <EndContractModal open={!!endId} contractId={endId} onClose={() => setEndId(null)} onDone={() => setEndId(null)} en={en} dir={dir} />
        {modal === "invoice" &&
          (focus?.contractId ? (
            <NewInvoiceModal open onClose={closeModal} propertyId={id} contractId={focus.contractId} lockContract en={en} tr={tr} dir={dir} />
          ) : (
            <NewInvoiceModal open onClose={closeModal} propertyId={id} en={en} tr={tr} dir={dir} />
          ))}
      </>
    );
  }

  return (
    <div ref={root} className="wh-root" dir={dir} lang={lang} style={{ fontFamily: en ? "var(--font-sans)" : "var(--font-arabic)" }}>
      <main className="wh-main pd-main">
        <Crumbs name={vm?.name || "…"} en={en} tr={tr} />
        {body}
      </main>
    </div>
  );
}

export default function PropertyDetailsPage() {
  const outer = useLang();
  if (outer) return <Page />;
  return (
    <LangProvider>
      <Page />
    </LangProvider>
  );
}
