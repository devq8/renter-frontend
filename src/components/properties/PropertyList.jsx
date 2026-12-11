// Properties list, ported from the Claude Design file
// src/design/project/warba/PropertiesAR.dc.html (Arabic RTL, with the English
// LTR variant). A table on desktop and tablet, cards on phones. See model.js
// for how each figure is derived. "New property" opens NewPropertyModal, for
// company accounts only; /properties?new=1 opens it straight away.
import React, { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import "../../assets/warba/tokens.css";
import "../dashboard/home/home.css";
import "./properties.css";
import { Icon, StatCard, ChevronPattern } from "../dashboard/home/parts";
import { LangProvider, useLang } from "../auth/flow/lang";
import { getAllCollections } from "../../utils/api/dashboard";
import { useIsCompanyAccount } from "../../utils/auth/account";
import KpiCarousel from "../../utils/KpiCarousel";
import HeaderFilter, { HeaderSearch } from "../../utils/HeaderFilter";
import { buildProperties } from "./model";
import NewPropertyModal from "./NewPropertyModal";

const S = {
  strong: { fontWeight: 700, color: "var(--text-strong)" },
  muted: { fontSize: 12, color: "var(--text-muted)" },
};

function Breadcrumb({ en, tr }) {
  return (
    <nav className="wp-crumbs" aria-label={tr("مسار التنقل", "Breadcrumb")}>
      <Link to="/dashboard">{tr("الرئيسية", "Home")}</Link>
      <span className="sep" aria-hidden="true">
        <Icon name={en ? "ChevronForward" : "ChevronBack"} size={15} />
      </span>
      <span aria-current="page">{tr("العقارات", "Properties")}</span>
    </nav>
  );
}

function Badge({ tone, children }) {
  return (
    <span className={`wp-badge ${tone}`}>
      <i />
      {children}
    </span>
  );
}

function Money({ value, unit, style }) {
  return (
    <span className="num" style={{ whiteSpace: "nowrap", ...style }}>
      <span dir="ltr">{value}</span> {unit}
    </span>
  );
}

function PropertyName({ p, size = 15 }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", minWidth: 0, flex: 1 }}>
      <span dir="auto" style={{ ...S.strong, fontSize: size, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", textAlign: "start" }}>
        {p.name}
      </span>
      <span dir="auto" style={{ ...S.muted, textAlign: "start", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
        {p.area}
      </span>
    </div>
  );
}

function PropertyRow({ p, vm }) {
  const navigate = useNavigate();
  const go = () => navigate(`/properties/${p.id}`);
  return (
    <tr
      className="wp-row"
      tabIndex={0}
      onClick={go}
      onKeyDown={(e) => {
        if (e.key === "Enter") go();
      }}
    >
      <td className="c-prop">
        <div className="c-prop-in" style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span className="wp-prop-ic">
            <Icon name="Business" size={20} />
          </span>
          <PropertyName p={p} />
        </div>
      </td>
      <td style={{ minWidth: 80, maxWidth: 200, overflow: "hidden" }}>
        <span dir="auto" style={{ fontSize: 13, color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", display: "block" }}>{p.company}</span>
      </td>
      <td style={{ minWidth: 110 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 13 }}>
            <span className="num" style={S.strong}>
              <span dir="ltr">
                {p.occupied}/{p.units}
              </span>
            </span>
            <span className="num" style={{ color: "var(--text-muted)" }} dir="ltr">
              {p.occPct}%
            </span>
          </div>
          <div className="wp-bar">
            <span style={{ width: `${p.occPct}%`, background: "var(--raisin-black)" }} />
          </div>
          <span style={S.muted}>{p.vacantTxt}</span>
        </div>
      </td>
      <td style={{ width: 130 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <Money value={p.rentTxt} unit={vm.unit} style={S.strong} />
          <span style={S.muted}>{p.rentDelta}</span>
        </div>
      </td>
      <td style={{ minWidth: 120 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "0 8px", fontSize: 13 }}>
            <Money value={p.collTxt} unit={vm.unit} style={S.strong} />
            <span className="num" dir="ltr" style={{ fontWeight: 700, color: p.pctColor }}>
              {p.billed ? `${p.pct}%` : "—"}
            </span>
          </div>
          <div className="wp-bar">
            <span style={{ width: `${p.pct}%`, background: p.pctColor }} />
          </div>
          <span style={S.muted}>{p.prevTxt}</span>
        </div>
      </td>
      <td className="c-end" style={{ width: "1%" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <Money value={p.owedTxt} unit={p.owedCur} style={{ fontWeight: 700, color: p.owedColor }} />
          <span style={{ ...S.muted, whiteSpace: "nowrap" }}>{p.owedSub}</span>
        </div>
      </td>
    </tr>
  );
}

function PropertyCard({ p, vm, tr }) {
  return (
    <Link className="wp-gcard" to={`/properties/${p.id}`}>
      <div style={{ padding: 16, display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid var(--border-hairline)" }}>
        <span
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 40,
            height: 40,
            borderRadius: 10,
            background: "var(--sec-bg)",
            color: "var(--camel)",
            flexShrink: 0,
          }}
        >
          <Icon name="Business" size={20} />
        </span>
        <PropertyName p={p} size={16} />
        <Badge tone={p.tone}>{p.status}</Badge>
      </div>
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
        {p.company && (
          <span dir="auto" style={{ fontSize: 12, color: "var(--text-muted)" }}>{p.company}</span>
        )}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
          <div className="wp-fact">
            <span className="wp-ov">{tr("الإيجار الشهري", "Monthly rent")}</span>
            <b>
              <Money value={p.rentTxt} unit={vm.unit} />
            </b>
          </div>
          <div className="wp-fact">
            <span className="wp-ov">{tr("إيجارات متأخرة", "Overdue rent")}</span>
            <b style={{ color: p.owedColor }}>
              <Money value={p.owedTxt} unit={p.owedCur} />
            </b>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
            <span style={{ color: "var(--text-muted)" }}>
              {tr("الإشغال", "Occupancy")} · {p.vacantTxt}
            </span>
            <span className="num" style={S.strong}>
              <span dir="ltr">
                {p.occupied}/{p.units}
              </span>
            </span>
          </div>
          <div className="wp-bar">
            <span style={{ width: `${p.occPct}%`, background: "var(--raisin-black)" }} />
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
            <span style={{ color: "var(--text-muted)" }}>{vm.collHeader}</span>
            <span className="num" dir="ltr" style={{ fontWeight: 700, color: p.pctColor }}>
              {p.billed ? `${p.pct}%` : "—"}
            </span>
          </div>
          <div className="wp-bar">
            <span style={{ width: `${p.pct}%`, background: p.pctColor }} />
          </div>
        </div>
      </div>
    </Link>
  );
}

function PropertyListPage() {
  const { en, dir, lang, tr } = useLang();
  const canAdd = useIsCompanyAccount();
  const [params, setParams] = useSearchParams();
  const [npOpen, setNpOpen] = useState(false);
  const [query, setQuery] = useState("");
  const modalOpen = canAdd && (npOpen || params.get("new") === "1");
  const closeModal = () => {
    setNpOpen(false);
    if (params.has("new")) setParams({}, { replace: true });
  };

  // Separate cache key from the dashboard: admins see all properties here
  // (?all=true), while the dashboard shows only their managed properties.
  const collectionsQ = useQuery(["properties"], getAllCollections);

  const vm = useMemo(
    () => buildProperties({ collections: collectionsQ.data || [], en, query }),
    [collectionsQ.data, en, query],
  );

  const loading = collectionsQ.isLoading;
  const s = vm.stats;
  const tot = vm.total;
  const th = (ar, english, extra) => <th {...extra}>{tr(ar, english)}</th>;

  let body;
  if (collectionsQ.isError) {
    body = (
      <p style={{ margin: 0, color: "var(--error)" }}>
        {tr("تعذّر تحميل العقارات. حاول مرة أخرى.", "Could not load your properties. Please try again.")}
      </p>
    );
  } else if (loading) {
    body = (
      <div aria-busy="true" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="wp-skel" />
        ))}
      </div>
    );
  } else if (vm.allCount === 0) {
    body = (
      <div className="wp-empty">
        {tr("لا توجد عقارات بعد.", "No properties yet.")}
        {canAdd && (
          <>
            {" "}
            <button type="button" className="wp-link" onClick={() => setNpOpen(true)}>
              {tr("أضف عقاراً", "Add a property")}
            </button>
          </>
        )}
      </div>
    );
  } else {
    body = (
      <>
        <div className="wp-table-card">
          <div style={{ overflowX: "auto" }}>
            <table className="wp-table">
              <thead>
                <tr>
                  <th className="c-prop">
                    <HeaderFilter
                      label={tr("العقار", "Property")}
                      title={tr("البحث في العقارات", "Search properties")}
                      active={!!query.trim()}
                    >
                      <HeaderSearch
                        value={query}
                        onChange={setQuery}
                        dir={dir}
                        placeholder={tr("اسم العقار أو المنطقة", "Property name or area")}
                        clearLabel={tr("مسح", "Clear")}
                      />
                    </HeaderFilter>
                  </th>
                  {th("الشركة", "Company", { style: { minWidth: 80 } })}
                  {th("الإشغال", "Occupancy", { style: { minWidth: 110 } })}
                  {th("الإيجار الشهري", "Monthly rent", { style: { width: 130 } })}
                  <th style={{ minWidth: 120 }}>{vm.collHeader}</th>
                  {th("إيجارات متأخرة", "Overdue rent", { className: "c-end", style: { width: "1%" } })}
                </tr>
              </thead>
              <tbody>
                {vm.rows.map((p) => (
                  <PropertyRow key={p.id} p={p} vm={vm} />
                ))}
                {vm.rows.length === 0 && (
                  <tr>
                    <td colSpan={6} className="wp-nomatch">
                      {tr("لا توجد عقارات مطابقة للبحث.", "No properties match your search.")}{" "}
                      <button type="button" className="wp-link" onClick={() => setQuery("")}>
                        {tr("مسح البحث", "Clear search")}
                      </button>
                    </td>
                  </tr>
                )}
              </tbody>
              <tfoot>
                <tr>
                  <td>{tot.label}</td>
                  <td />
                  <td className="num">
                    <span dir="ltr">
                      {tot.occupied}/{tot.units}
                    </span>{" "}
                    · <span dir="ltr">{tot.occPct}%</span>
                  </td>
                  <td>
                    <Money value={tot.rent} unit={vm.unit} />
                  </td>
                  <td>
                    <Money value={tot.coll} unit={vm.unit} /> · <span dir="ltr">{tot.pct}%</span>
                  </td>
                  <td className="c-end" style={{ color: "var(--error)" }}>
                    <Money value={tot.owed} unit={vm.unit} />
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
        {/* Phones have no search box, so the cards always list every property. */}
        <div className="wp-grid">
          {vm.allRows.map((p) => (
            <PropertyCard key={p.id} p={p} vm={vm} tr={tr} />
          ))}
        </div>
      </>
    );
  }

  return (
    <div className="wh-root" dir={dir} lang={lang} style={{ fontFamily: en ? "var(--font-sans)" : "var(--font-arabic)" }}>
      <main className="wh-main">
        <Breadcrumb en={en} tr={tr} />
        <div className="wp-head">
          <div className="wp-head-t" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <h1
              className="brand greet"
              style={{ margin: 0, fontSize: 34, lineHeight: 1.2, fontWeight: 700, color: "var(--text-strong)" }}
            >
              {tr("العقارات", "Properties")}
            </h1>
            <span className="wp-sub" style={{ color: "var(--text-muted)" }}>{!loading && vm.sub}</span>
          </div>
          {canAdd && (
            <button
              type="button"
              className="wh-cta wp-new"
              aria-label={tr("عقار جديد", "New property")}
              title={tr("عقار جديد", "New property")}
              onClick={() => setNpOpen(true)}
            >
              <Icon name="AddCircle" size={18} />
              <span className="wp-new-t">{tr("عقار جديد", "New property")}</span>
            </button>
          )}
        </div>

        <KpiCarousel className="wp-stats stats" tr={tr}>
          <div className="wh-stat" style={{ "--surface-inverse": "#1c1f2a", "--text-on-inverse": "#fff" }}>
            <StatCard accent label={s.collected.label} value={s.collected.value} unit={vm.unit} icon="Receipt" delta={s.collected.delta} />
            <ChevronPattern en={en} />
          </div>
          <div className="wh-stat">
            <StatCard
              label={tr("المبالغ المستحقة", "Amounts due")}
              value={s.due.value}
              unit={vm.unit}
              icon="StatsChart"
              delta={s.due.delta}
              deltaDir={s.due.dir}
            />
          </div>
          <div className="wh-stat">
            <StatCard
              label={tr("الإيجارات المتأخرة", "Overdue rent")}
              value={s.overdue.value}
              unit={vm.unit}
              icon="Notifications"
              delta={s.overdue.delta}
              deltaDir={s.overdue.dir}
            />
          </div>
          <div className="wh-stat">
            <StatCard
              label={tr("نسبة الإشغال", "Occupancy rate")}
              value={s.occupancy.value}
              unit={s.occupancy.unit}
              icon="Business"
              delta={s.occupancy.delta}
              deltaDir={s.occupancy.dir}
            />
          </div>
        </KpiCarousel>

        <section style={{ display: "flex", flexDirection: "column", gap: 16 }}>{body}</section>
      </main>
      <NewPropertyModal open={modalOpen} onClose={closeModal} />
    </div>
  );
}

// Inside the app Layout the language comes from its provider (the nav's
// language switch); standalone (tests) the page brings its own.
export default function PropertyList() {
  const outer = useLang();
  if (outer) return <PropertyListPage />;
  return (
    <LangProvider>
      <PropertyListPage />
    </LangProvider>
  );
}
