// Property details, ported from the Warba design
// ../mullak_frontend_web/src/design/mullak/PropertyDetailsBody.dc.html (boards "Property details"
// and "Property details AR"): header with the plan and status, KPI cards,
// the units table with its column filters, and the sidebar (property card
// with the upgrade band, overdue tenants, last 6 months, contracts tracking).
// See model.js for how each figure is derived.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import "../../../assets/warba/tokens.css";
import "../../dashboard/home/home.css";
import "./property-details.css";
import { LangProvider, useLang } from "../../auth/flow/lang";
import NoAccess from "../../../utils/form/NoAccess";
import { getPropertyOverview, getUnitsList } from "../../../utils/api/properties";
import { getInvoicesPage } from "../../../utils/api/invoices";
import { buildPropertyDetails, filterUnits, filterPay, filterRows } from "./model";
import { Badge, Card, Avatar } from "./parts";
import { MkIcon, Chevron, Kpi, KpiNavy, Amount, Skyline } from "../mk";
import KpiCarousel from "../../../utils/KpiCarousel";
import HeaderFilter, { HeaderSearch, FilterOption, RowMenu } from "../../../utils/HeaderFilter";
import { SettingsModal, UnitsModal } from "./modals";
import NewInvoiceModal from "../../invoices/NewInvoiceModal";
import { PLAN_TIER, planName, PlanIcon, PlusMark, UpgradeBand, PlanUpgradeModal } from "./plan";
import { ContractModal } from "./ContractModal";
import EndContractModal from "../../contracts/end/EndContractModal";

const fmt3 = (n) => (Number(n) || 0).toLocaleString("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 });

// Property type glyph for the header tile.
const TYPE_ICON = { residential: "home", commercial: "building", industrial: "factory" };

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
      <Chevron en={en} />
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

function MenuItem({ icon, children, onClick }) {
  return (
    <button type="button" role="menuitem" className="pd-item" onClick={onClick}>
      <span className="pd-mtile">
        <MkIcon d={icon} size={16} />
      </span>
      {children}
    </button>
  );
}

// The plan pill: in the header (on the page) or on the navy property card.
function PlanPill({ plan, en, onNavy }) {
  const tier = PLAN_TIER[plan];
  if (!tier) return null;
  return (
    <span className={`pd-plan ${tier}${onNavy ? " on-navy" : ""}`}>
      <PlanIcon tier={tier} size={onNavy ? 13 : 11} />
      {planName(tier, en)}
    </span>
  );
}

// "Plus only" lock chip over a disabled remind button.
function PlusChip({ tr, onUpgrade, label = true }) {
  return (
    <button
      type="button"
      className="pd-plus-chip"
      onClick={onUpgrade}
      title={tr("ترقية الاشتراك", "Upgrade your plan")}
      aria-label={tr("الترقية إلى باقة بلس لتذكير المتأخرين", "Upgrade to the Plus Plan to remind overdue tenants")}
    >
      <PlusMark />
      {label && <span className="txt">{tr("بلس", "Plus")}</span>}
    </button>
  );
}

function Header({ vm, ptype, en, tr, onSettings, onUnits, onNewContract, onNewInvoice, onUpgrade }) {
  const basic = PLAN_TIER[vm.plan] === "basic";
  const soonTitle = basic ? tr("متاح لمشتركي باقة بلس", "Available on the Plus Plan") : tr("قريباً · غير متاح بعد", "Coming soon · not available yet");
  return (
    <div className="pd-head">
      <div className="pd-title">
        <span className="pd-tile" aria-hidden="true">
          <MkIcon d={TYPE_ICON[ptype] || "building"} size={28} sw={1.8} />
        </span>
        <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
            <h1 className="pd-h1" dir="auto">
              {vm.name}
            </h1>
            <PlanPill plan={vm.plan} en={en} />
            <Badge tone={vm.tone}>{vm.status}</Badge>
          </div>
          <span className="pd-muted">{vm.typeLine}</span>
        </div>
      </div>
      <div className="pd-actions">
        <details className="pd-dd pd-more">
          <summary className="pd-ibtn" aria-label={tr("المزيد", "More")} aria-haspopup="menu">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <circle cx="5" cy="12" r="2" />
              <circle cx="12" cy="12" r="2" />
              <circle cx="19" cy="12" r="2" />
            </svg>
          </summary>
          <div className="pd-menu" role="menu" style={{ width: 220 }}>
            <MenuItem icon="pencil" onClick={(e) => { closeMenu(e); onSettings(); }}>
              {tr("الإعدادات", "Settings")}
            </MenuItem>
            <MenuItem icon="list" onClick={(e) => { closeMenu(e); onUnits(); }}>
              {tr("قائمة الوحدات", "Units list")}
            </MenuItem>
          </div>
        </details>
        <div className="pd-remind" title={soonTitle}>
          <button type="button" className="pd-obtn" disabled aria-label={tr("تذكير المتأخرين", "Remind overdue tenants")}>
            <MkIcon d="bell" size={18} />
            <span className="lbl">{tr("تذكير المتأخرين", "Remind overdue tenants")}</span>
          </button>
          {basic && <PlusChip tr={tr} onUpgrade={onUpgrade} />}
        </div>
        <details className="pd-dd pd-new">
          <summary aria-label={tr("جديد", "New")} aria-haspopup="menu">
            <MkIcon d="addCircle" size={20} />
            <span className="lbl">{tr("جديد", "New")}</span>
            <span className="caret">
              <MkIcon d="caret" size={16} sw={2.4} />
            </span>
          </summary>
          <div className="pd-menu" role="menu">
            <MenuItem icon="doc" onClick={(e) => { closeMenu(e); onNewContract(); }}>
              {tr("عقد جديد", "New contract")}
            </MenuItem>
            <MenuItem icon="receipt" onClick={(e) => { closeMenu(e); onNewInvoice(); }}>
              {tr("فاتورة جديدة", "New invoice")}
            </MenuItem>
          </div>
        </details>
      </div>
    </div>
  );
}

function Stats({ vm, tr }) {
  const s = vm.stats;
  const kd = tr("د.ك", "KD");
  return (
    <KpiCarousel className="mk-kpis" tr={tr} aria-label={tr("ملخص العقار", "Property at a glance")}>
      <KpiNavy label={tr(`المحصّل في ${s.monthName}`, `Collected in ${s.monthName}`)} value={s.coll} unit={kd} delta={s.monthLine} icon="receipt" />
      <Kpi label={tr("المبالغ المستحقة", "Amounts due")} value={s.due} unit={kd} icon="chart" delta={s.leftLine} />
      <Kpi label={tr("الإيجارات المتأخرة", "Overdue rent")} value={s.owed} unit={kd} icon="bell" delta={s.owedLine} tone={vm.counts.overdue ? "error" : "success"} />
      <Kpi
        label={tr("نسبة الإشغال", "Occupancy rate")}
        value={s.occPct}
        unit="%"
        extra={s.occExtra}
        icon="building"
        delta={s.occLine}
        tone={s.vacant ? "warning" : "success"}
      />
    </KpiCarousel>
  );
}

const FlexIcon = ({ size = 13 }) => (
  <MkIcon d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 3v5h5M4 13a8 8 0 0 0 14.3 4.9L20 16M20 21v-5h-5" size={size} sw={2.4} />
);

function PayPill({ r, tr }) {
  if (r.k === "vacant") return <span className="pd-muted">—</span>;
  return (
    <span
      className={`pd-pill ${r.flexible ? "flex" : "fixed"}`}
      title={r.flexible ? tr("مرن · يمكن للمستأجر اختيار الفواتير التي يدفعها", "Flexible · tenant can choose which invoices to pay") : tr("ثابت · على المستأجر دفع جميع الفواتير المستحقة", "Fixed · tenant must pay all outstanding invoices")}
    >
      {r.flexible && <FlexIcon />}
      {r.flexible ? tr("مرن", "Flexible") : tr("ثابت", "Fixed")}
    </span>
  );
}

function Rent({ r, en }) {
  if (r.k === "vacant") return <span className="pd-muted">—</span>;
  return <Amount value={fmt3(r.rent)} en={en} className="pd-strong" />;
}

function Owed({ r, en }) {
  if (r.k === "vacant") return <span className="pd-muted">—</span>;
  return r.owed > 0 ? <Amount value={fmt3(r.owed)} en={en} className="pd-owed" /> : <Amount value="0.000" en={en} className="pd-muted" />;
}

function EndDate({ r, tr }) {
  if (r.k === "vacant") return <span className="pd-muted">—</span>;
  return (
    <div className="pd-end">
      <span className={r.endSoon ? "soon" : ""}>{r.endTxt}</span>
      {r.endSoon && <span className="sub">{r.left === 0 ? tr("اليوم", "today") : tr(`بعد ${r.left} يوماً`, `in ${r.left} days`)}</span>}
    </div>
  );
}

// Row options (⋮) for one unit, from the design's row menu.
function unitActions(r, tr, act) {
  const vacant = r.k === "vacant";
  const archive = !!r.raw?.has_contracts;
  const tile = (d, danger) => (
    <span className={`pd-mtile${danger ? " danger" : ""}`}>
      <MkIcon d={d} size={16} />
    </span>
  );
  return [
    { key: "edit", icon: tile("pencil"), label: tr("تعديل الوحدة", "Edit unit"), onClick: () => act("edit", r) },
    {
      key: "contract",
      icon: tile("doc"),
      label: tr("عقد جديد", "New contract"),
      disabled: !vacant,
      title: vacant ? undefined : tr("هذه الوحدة لديها عقد ساري", "This unit already has an active contract"),
      onClick: () => act("contract", r),
    },
    !vacant && { key: "invoice", icon: tile("receipt"), label: tr("فاتورة جديدة", "New invoice"), onClick: () => act("invoice", r) },
    !vacant && { key: "end", icon: tile("ban"), label: tr("إنهاء العقد", "End contract"), onClick: () => act("end", r) },
    { key: "div", divider: true },
    {
      key: "remove",
      danger: true,
      icon: tile(archive ? "archive" : "trash", true),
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

// A column filter menu (payment type, status): radio options with counts.
function OptionsFilter({ label, title, value, onChange, options }) {
  return (
    <HeaderFilter label={label} title={title} icon="funnel" active={value !== "all"}>
      {(close) =>
        options.map(([key, text, n]) => (
          <FilterOption
            key={key}
            checked={key === value}
            count={n}
            onSelect={() => {
              onChange(key);
              close();
            }}
          >
            {text}
          </FilterOption>
        ))
      }
    </HeaderFilter>
  );
}

function UnitsSection({ vm, en, dir, tr, navigate, onAction }) {
  const [f, setF] = useState({ unit: "", tenant: "", pay: "all", status: "all" });
  const set = (k) => (v) => setF((o) => ({ ...o, [k]: v }));
  const rows = filterUnits(vm.rows, f);
  // Totals of the units shown (the filters narrow them).
  const rentShown = rows.reduce((a, r) => a + (r.rent || 0), 0);
  const owedShown = rows.reduce((a, r) => a + (r.owed || 0), 0);
  const shownTxt = en ? `Showing ${rows.length} of ${vm.rows.length} units` : `عرض ${rows.length} من ${vm.rows.length} وحدة`;
  const all = vm.rows;
  const payOpts = [
    ["all", tr("الكل", "All"), all.length],
    ["fixed", tr("ثابت", "Fixed"), filterPay(all, "fixed").length],
    ["flex", tr("مرن", "Flexible"), filterPay(all, "flex").length],
  ];
  const nDue = filterRows(all, "due").length;
  const stOpts = [
    ["all", tr("الكل", "All"), all.length],
    ["paid", tr("مدفوع", "Paid"), filterRows(all, "paid").length],
    // "Due" only shows when a unit has a pending, not yet overdue, balance.
    nDue ? ["due", tr("مستحق", "Due"), nDue] : null,
    ["overdue", tr("متأخر", "Overdue"), vm.counts.overdue],
    ["vacant", tr("شاغرة", "Vacant"), vm.counts.vacant],
  ].filter(Boolean);
  const search = (key, label, title, ph) => (
    <HeaderFilter label={label} title={title} active={!!f[key].trim()}>
      <HeaderSearch value={f[key]} onChange={set(key)} dir={dir} placeholder={ph} clearLabel={tr("مسح", "Clear")} />
    </HeaderFilter>
  );
  const open = (r) => r.contractId && navigate(`/contracts/${r.contractId}`);
  const rowProps = (r) =>
    r.contractId
      ? { onClick: () => open(r), onKeyDown: (e) => e.key === "Enter" && open(r), tabIndex: 0, title: tr("عرض العقد", "View contract") }
      : {};
  const empty = vm.rows.length ? tr("لا توجد وحدات بهذا التصنيف.", "No units match this filter.") : tr("لا توجد وحدات في هذا العقار بعد.", "This property has no units yet.");
  return (
    <section className="pd-units" aria-labelledby="pd-units-t">
      <div className="pd-units-head">
        <h2 id="pd-units-t" className="pd-h2">
          {tr("الوحدات", "Units")}
        </h2>
      </div>
      <div className="pd-card">
        <div className="pd-table-wrap">
          <table className="pd-table">
            <colgroup>
              <col style={{ width: "14%" }} />
              <col style={{ width: "17%" }} />
              <col style={{ width: "10%" }} />
              <col style={{ width: "14%" }} />
              <col style={{ width: "14%" }} />
              <col style={{ width: "12%" }} />
              <col style={{ width: "13%" }} />
              <col style={{ width: "6%" }} />
            </colgroup>
            <thead>
              <tr>
                <th className="c-first">{search("unit", tr("الوحدة", "Unit"), tr("البحث برقم الوحدة", "Search by unit"), tr("رقم الوحدة", "Unit number"))}</th>
                <th>{search("tenant", tr("المستأجر", "Tenant"), tr("البحث باسم المستأجر", "Search by tenant name"), tr("اسم المستأجر", "Tenant name"))}</th>
                <th>
                  <OptionsFilter label={tr("الدفع", "Payment")} title={tr("التصفية حسب نوع الدفع", "Filter by payment type")} value={f.pay} onChange={set("pay")} options={payOpts} />
                </th>
                <th className="kdc">{tr("الإيجار الشهري", "Monthly rent")}</th>
                <th className="kdc">{tr("المبلغ المتأخر", "Overdue amount")}</th>
                <th>{tr("نهاية العقد", "Contract ends")}</th>
                <th>
                  <OptionsFilter label={tr("الحالة", "Status")} title={tr("التصفية حسب الحالة", "Filter by status")} value={f.status} onChange={set("status")} options={stOpts} />
                </th>
                <th className="c-last">
                  <span className="sr-only">{tr("خيارات", "Options")}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className={r.contractId ? "link" : undefined} {...rowProps(r)}>
                  <td className="c-first">
                    <div style={{ display: "flex", flexDirection: "column" }}>
                      <span className="pd-strong nowrap">{r.unit}</span>
                      <span className="pd-ellip pd-small" title={r.where}>
                        {r.where}
                      </span>
                    </div>
                  </td>
                  <td className={`pd-ellip${r.k === "vacant" ? " pd-muted" : " pd-tenant"}`} dir="auto" title={r.tenant}>
                    {r.tenant}
                  </td>
                  <td className="nowrap">
                    <PayPill r={r} tr={tr} />
                  </td>
                  <td className="kdc nowrap">
                    <Rent r={r} en={en} />
                  </td>
                  <td className="kdc nowrap">
                    <Owed r={r} en={en} />
                  </td>
                  <td className="num nowrap">
                    <EndDate r={r} tr={tr} />
                  </td>
                  <td>
                    <div className="pd-status">
                      <Badge tone={r.tone}>{r.status}</Badge>
                      {r.sub && <span className={r.k === "overdue" ? "pd-small pd-owed" : "pd-small"}>{r.sub}</span>}
                    </div>
                  </td>
                  <td className="c-last pd-rm">
                    <RowMenu label={tr("خيارات الوحدة", "Unit options")} items={unitActions(r, tr, onAction)} />
                  </td>
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan={8} className="pd-empty">
                    {empty}
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3} className="c-first">
                  {shownTxt}
                </td>
                <td className="num kdc">
                  <Amount value={fmt3(rentShown)} en={en} className="pd-strong" />
                </td>
                <td className="num kdc">
                  <Amount value={fmt3(owedShown)} en={en} className="pd-owed" />
                </td>
                <td colSpan={3} className="c-end" />
              </tr>
            </tfoot>
          </table>
        </div>
        {/* Phones: one card per unit, then the totals footer. */}
        <div className="pd-ucards">
          {rows.map((r) => (
            <div className={`pd-ucard${r.contractId ? " link" : ""}`} key={r.id} {...rowProps(r)}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
                <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                  <span className="pd-strong" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    {r.unit}
                    {r.flexible && (
                      <span className="pd-flexic" title={tr("مرن", "Flexible")}>
                        <FlexIcon size={14} />
                      </span>
                    )}
                  </span>
                  <span className="pd-small">{r.where}</span>
                </div>
                <Badge tone={r.tone}>{r.status}</Badge>
              </div>
              <div className="pd-facts">
                <div className="pd-fact">
                  <span className="pd-ov">{tr("المستأجر", "Tenant")}</span>
                  <span dir="auto" className={r.k === "vacant" ? "pd-muted" : "pd-tenant"}>
                    {r.tenant}
                  </span>
                </div>
                <div className="pd-fact">
                  <span className="pd-ov">{tr("الإيجار الشهري", "Monthly rent")}</span>
                  <b>
                    <Rent r={r} en={en} />
                  </b>
                </div>
                <div className="pd-fact">
                  <span className="pd-ov">{tr("المبلغ المتأخر", "Overdue amount")}</span>
                  <b>
                    <Owed r={r} en={en} />
                  </b>
                </div>
                <div className="pd-fact">
                  <span className="pd-ov">{tr("نهاية العقد", "Contract ends")}</span>
                  <EndDate r={r} tr={tr} />
                </div>
              </div>
            </div>
          ))}
          {!rows.length && <div className="pd-empty">{empty}</div>}
        </div>
        <div className="pd-foot">
          <span>{shownTxt}</span>
          <span className="num" style={{ display: "flex", gap: 12 }}>
            <Amount value={fmt3(rentShown)} en={en} className="pd-strong" />
            <Amount value={fmt3(owedShown)} en={en} className="pd-owed" />
          </span>
        </div>
      </div>
    </section>
  );
}

function InfoRow({ icon, label, children, dir = "auto" }) {
  return (
    <div className="pd-irow">
      <span className="pd-iic">
        <MkIcon d={icon} size={16} />
      </span>
      <div className="pd-ivals">
        <span className="pd-lbl">{label}</span>
        <span className="pd-val" dir={dir}>
          {children}
        </span>
      </div>
    </div>
  );
}

function InfoCard({ vm, en, tr, onUpgrade }) {
  const many = vm.owners.length > 1;
  return (
    <div className="pd-card">
      <div className="pd-info-h">
        <Skyline className="pd-info-sky" />
        <div className="pd-info-t">
          <span className="pd-ovl">{tr("العقار", "Property")}</span>
          <span className="n" dir="auto">
            {vm.name}
          </span>
          <span className="s">{vm.typeLine}</span>
        </div>
        <PlanPill plan={vm.plan} en={en} onNavy />
      </div>
      <div className="pd-info-b">
        <InfoRow icon={many ? "people" : "person"} label={many ? tr(`الملاك (${vm.owners.length})`, `Owners (${vm.owners.length})`) : tr("المالك", "Owner")}>
          {vm.owners.length ? vm.owners.join(tr("، ", ", ")) : "—"}
        </InfoRow>
        <InfoRow icon="briefcase" label={tr("الشركة المديرة", "Managed by")}>
          {vm.company}
        </InfoRow>
        <InfoRow icon="home" label={tr("العنوان", "Address")}>
          {[vm.area, vm.address !== "—" ? vm.address : ""].filter(Boolean).join(tr("، ", ", ")) || "—"}
        </InfoRow>
        <InfoRow icon="building" label={tr("المبنى", "Building")}>
          {vm.typeLine}
        </InfoRow>
        <InfoRow icon="doc" label={tr("الرقم الآلي", "PACI No.")} dir="ltr">
          <span className="num">{vm.paci}</span>
        </InfoRow>
      </div>
      <UpgradeBand plan={vm.plan} en={en} onOpen={onUpgrade} />
    </div>
  );
}

function OverdueCard({ vm, en, tr, onUpgrade }) {
  const basic = PLAN_TIER[vm.plan] === "basic";
  const remindTitle = basic ? tr("متاح لمشتركي باقة بلس", "Available on the Plus Plan") : tr("قريباً · غير متاح بعد", "Coming soon · not available yet");
  return (
    <Card title={tr("المستأجرون المتأخرون", "Overdue tenants")} subtitle={vm.odSub} bodyClass="tight">
      <div className="pd-odlist" style={{ maxHeight: vm.overdue.length > 5 ? 447 : "none" }}>
        {vm.overdue.map((o) => (
          <div className="pd-orow" key={o.id}>
            <Avatar name={o.tenant} size={36} />
            <div className="pd-orow-t">
              <span className="pd-strong" dir="auto">
                {o.tenant}
              </span>
              <span className="pd-small">{o.where}</span>
              <span className="pd-small pd-owed">{o.note}</span>
            </div>
            <div className="pd-orow-e">
              <Amount value={o.amount} en={en} className="pd-strong" />
              <div className="pd-remind" title={remindTitle}>
                <button type="button" className="pd-obtn sm" disabled>
                  {tr("تذكير", "Remind")}
                </button>
                {basic && <PlusChip tr={tr} onUpgrade={onUpgrade} label={false} />}
              </div>
            </div>
          </div>
        ))}
      </div>
      {!vm.overdue.length && (
        <div className="pd-none">
          <span className="ok">
            <MkIcon d="check" size={18} />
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
            <div className={`pd-hcol${h.last ? " last" : ""}`} role="img" aria-label={h.aria} key={h.key}>
              <span dir="ltr" className="num amt">
                {h.amt}
              </span>
              <div className="pd-htrack">
                <div className="pd-hbar" style={{ height: `${h.pct}%`, minHeight: h.pct ? 18 : 0 }}>
                  {h.pct > 0 && (
                    <span dir="ltr" className="num">
                      {h.pct}%
                    </span>
                  )}
                </div>
              </div>
              <span className="m">{h.label}</span>
            </div>
          ))}
        </div>
        <span className="pd-note11">{tr("المحصّل بالدينار الكويتي · النسبة من الإيجار المستحق للشهر", "Collected in KD · share of rent due that month")}</span>
      </div>
    </Card>
  );
}

function ContractsCard({ vm, tr, navigate }) {
  return (
    <Card title={tr("متابعة العقود", "Contracts tracking")} subtitle={vm.ctSub} bodyClass="tight">
      <div className="pd-ctlist">
        {vm.contracts.map((c) => (
          <div className="pd-orow" key={c.id}>
            <span className={`pd-iic ${c.tone}`}>
              <MkIcon d="doc" size={16} />
            </span>
            <div className="pd-orow-t">
              <span className="pd-strong" dir="auto">
                {c.tenant}
              </span>
              <span className="pd-small">{c.where}</span>
              <span className={`pd-small num ${c.tone === "danger" ? "pd-owed" : "pd-soon"}`}>{c.note}</span>
            </div>
            <div className="pd-orow-e">
              <Badge tone={c.tone}>{c.tone === "danger" ? tr("منتهي", "Expired") : tr("ينتهي قريباً", "Expiring soon")}</Badge>
              <button type="button" className="pd-obtn sm" onClick={() => navigate(`/contracts/${c.id}`)}>
                {tr("عرض العقد", "View contract")}
              </button>
            </div>
          </div>
        ))}
        {!vm.contracts.length && <div className="pd-none">{tr("لا توجد عقود تحتاج إلى متابعة.", "No contracts need attention.")}</div>}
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
  const [modal, setModal] = useState(null); // "settings" | "units" | "contract" | "invoice" | "plan"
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
    body = (
      <div className="pd-loading" role="status">
        <span className="pd-spin" aria-hidden="true" />
        {tr("جارٍ التحميل…", "Loading…")}
      </div>
    );
  } else if (propertyQ.isError || !vm) {
    body = <NoAccess backTo="/properties" error={propertyQ.error} />;
  } else {
    const upgrade = () => setModal("plan");
    body = (
      <>
        <Header
          vm={vm}
          ptype={propertyQ.data?.property_type}
          en={en}
          tr={tr}
          onSettings={() => setModal("settings")}
          onUnits={() => setModal("units")}
          onNewContract={() => setModal("contract")}
          onNewInvoice={() => setModal("invoice")}
          onUpgrade={upgrade}
        />
        <Stats vm={vm} tr={tr} />
        <div className="pd-cols">
          <UnitsSection vm={vm} en={en} dir={dir} tr={tr} navigate={navigate} onAction={onRowAction} />
          <aside className="pd-side">
            <InfoCard vm={vm} en={en} tr={tr} onUpgrade={upgrade} />
            <OverdueCard vm={vm} en={en} tr={tr} onUpgrade={upgrade} />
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
    <div ref={root} className="wh-root pdb" dir={dir} lang={lang}>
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
