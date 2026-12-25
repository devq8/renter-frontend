// Properties list, ported from the Warba design
// ../mullak_frontend_web/src/design/mullak/PropertiesBody.dc.html (boards "Properties" and
// "Properties AR"): breadcrumb, header, KPI cards and the properties table
// with its Property-column search. See model.js for how each figure is
// derived. "New property" opens NewPropertyModal, for company accounts only;
// /properties?new=1 opens it straight away.
import React, { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import "../../assets/warba/tokens.css";
import "../dashboard/home/home.css";
import "./properties.css";
import { LangProvider, useLang } from "../auth/flow/lang";
import { getAllCollections } from "../../utils/api/dashboard";
import { useIsCompanyAccount } from "../../utils/auth/account";
import KpiCarousel from "../../utils/KpiCarousel";
import HeaderFilter, { HeaderSearch } from "../../utils/HeaderFilter";
import { buildProperties } from "./model";
import NewPropertyModal from "./NewPropertyModal";
import { MkIcon, Chevron, Kpi, KpiNavy, Amount } from "./mk";

function Breadcrumb({ en, tr }) {
  return (
    <nav className="pb-crumb" aria-label={tr("مسار التنقل", "Breadcrumb")}>
      <Link to="/dashboard">{tr("الرئيسية", "Home")}</Link>
      <span className="sep" aria-hidden="true">
        <Chevron en={en} />
      </span>
      <span aria-current="page">{tr("العقارات", "Properties")}</span>
    </nav>
  );
}

// A thin progress bar (occupancy, collection rate).
function Bar({ pct, color, label }) {
  return (
    <div className="pb-bar" role="img" aria-label={label}>
      <div style={{ width: `${Math.min(pct, 100)}%`, background: color }} />
    </div>
  );
}

function PropertyRow({ p, en, tr }) {
  const navigate = useNavigate();
  const go = () => navigate(`/properties/${p.id}`);
  return (
    <tr
      className="pb-row"
      tabIndex={0}
      aria-label={tr(`تفاصيل ${p.name}`, `${p.name} details`)}
      onClick={go}
      onKeyDown={(e) => {
        if (e.key === "Enter") go();
      }}
    >
      <td className="c-prop">
        <div className="pb-prop">
          <span className="pb-prop-ic">
            <MkIcon d="building" />
          </span>
          <div className="pb-prop-t">
            <span className="n" dir="auto">
              {p.name}
            </span>
            <span className="a" dir="auto">
              {p.area}
            </span>
          </div>
        </div>
      </td>
      <td>
        <span className="pb-company" dir="auto">
          {p.company}
        </span>
      </td>
      <td>
        <div className="pb-stack">
          <div className="pb-line">
            <span className="num strong" dir="ltr">
              {p.occupied}/{p.units}
            </span>
            <span className="num muted" dir="ltr">
              {p.occPct}%
            </span>
          </div>
          <Bar
            pct={p.occPct}
            color="var(--mkt-1C1F2A,#1C1F2A)"
            label={tr(`${p.occupied} من ${p.units} وحدات مشغولة`, `${p.occupied} of ${p.units} units occupied`)}
          />
          <span className="pb-sub2">{p.vacantTxt}</span>
        </div>
      </td>
      <td className="kdc">
        <div className="pb-col">
          <Amount value={p.rentTxt} en={en} className="strong" />
          <span className="pb-sub2 num">{p.rentDelta}</span>
        </div>
      </td>
      <td className="kdc">
        <div className="pb-stack">
          <div className="pb-line kdr">
            <Amount value={p.collTxt} en={en} className="strong" />
            <span className="num" dir="ltr" style={{ fontWeight: 600, color: p.pctColor }}>
              {p.billed ? `${p.pct}%` : "—"}
            </span>
          </div>
          <Bar pct={p.pct} color={p.pctColor} label={tr(`نسبة التحصيل ${p.pct}%`, `Collection rate ${p.pct}%`)} />
          <span className="pb-sub2 num">{p.prevTxt}</span>
        </div>
      </td>
      <td className="kdc c-end">
        <div className="pb-col">
          {p.owed ? (
            <Amount value={p.owedTxt} en={en} style={{ fontWeight: 600, color: p.owedColor }} />
          ) : (
            <span className="muted">—</span>
          )}
          <span className="pb-sub2 nowrap">{p.owedSub}</span>
        </div>
      </td>
    </tr>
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
  const unit = vm.unit;

  let body;
  if (collectionsQ.isError) {
    body = (
      <div className="pb-state err" role="alert">
        {tr("تعذّر تحميل العقارات. حاول مرة أخرى.", "Could not load your properties. Please try again.")}
      </div>
    );
  } else if (loading) {
    body = (
      <div aria-busy="true" className="pb-skels">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="pb-skel" />
        ))}
      </div>
    );
  } else if (vm.allCount === 0) {
    body = (
      <div className="pb-state">
        <span className="pb-state-ic">
          <MkIcon d="building" size={24} />
        </span>
        <span className="t">{tr("لا توجد عقارات بعد.", "No properties yet.")}</span>
        {canAdd && (
          <button type="button" className="pb-link" onClick={() => setNpOpen(true)}>
            {tr("أضف عقاراً", "Add a property")}
          </button>
        )}
      </div>
    );
  } else {
    body = (
      <section className="pb-card" aria-label={tr("العقارات", "Properties")}>
        <div className="pb-scroll">
          <table className="pb-table">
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
                <th className="c-company">{tr("الشركة", "Company")}</th>
                <th className="c-occ">{tr("الإشغال", "Occupancy")}</th>
                <th className="kdc c-rent">{tr("الإيجار الشهري", "Monthly rent")}</th>
                <th className="kdc c-coll">{vm.collHeader}</th>
                <th className="kdc c-end">{tr("إيجارات متأخرة", "Overdue rent")}</th>
              </tr>
            </thead>
            <tbody>
              {vm.rows.map((p) => (
                <PropertyRow key={p.id} p={p} en={en} tr={tr} />
              ))}
              {vm.rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="pb-nomatch">
                    {tr("لا توجد عقارات مطابقة للبحث.", "No properties match your search.")}{" "}
                    <button type="button" className="pb-link" onClick={() => setQuery("")}>
                      {tr("مسح البحث", "Clear search")}
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr className="num">
                <td className="c-prop">{tot.label}</td>
                <td />
                <td>
                  {vm.rows.length ? (
                    <>
                      <span dir="ltr">
                        {tot.occupied}/{tot.units}
                      </span>{" "}
                      · <span dir="ltr">{tot.occPct}%</span>
                    </>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="kdc">
                  <Amount value={tot.rent} en={en} />
                </td>
                <td className="kdc">
                  <Amount value={tot.coll} en={en} /> · <span dir="ltr">{tot.pct}%</span>
                </td>
                <td className="kdc c-end pb-owed-tot">
                  <Amount value={tot.owed} en={en} />
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    );
  }

  return (
    <div className="wh-root pb" dir={dir} lang={lang}>
      <main className="wh-main pb-main">
        <Breadcrumb en={en} tr={tr} />
        <div className="pb-head">
          <div className="pb-head-t">
            <h1 className="pb-h1 greet">{tr("العقارات", "Properties")}</h1>
            <span className="pb-sub num">{!loading && vm.sub}</span>
          </div>
          {canAdd && (
            <button
              type="button"
              className="pb-new"
              aria-label={tr("عقار جديد", "New property")}
              title={tr("عقار جديد", "New property")}
              onClick={() => setNpOpen(true)}
            >
              <MkIcon d="addCircle" size={18} />
              <span className="pb-new-t">{tr("عقار جديد", "New property")}</span>
            </button>
          )}
        </div>

        <KpiCarousel className="mk-kpis" tr={tr} aria-label={tr("ملخص العقارات", "Properties at a glance")}>
          <KpiNavy label={s.collected.label} value={s.collected.value} unit={unit} delta={s.collected.delta} icon="receipt" />
          <Kpi label={tr("المبالغ المستحقة", "Amounts due")} value={s.due.value} unit={unit} icon="chart" delta={s.due.delta} tone="success" />
          <Kpi
            label={tr("الإيجارات المتأخرة", "Overdue rent")}
            value={s.overdue.value}
            unit={unit}
            icon="bell"
            delta={s.overdue.delta}
            tone={s.overdue.dir === "down" ? "error" : "success"}
          />
          <Kpi
            label={tr("نسبة الإشغال", "Occupancy rate")}
            value={s.occupancy.value}
            unit={s.occupancy.unit}
            extra={s.occupancy.extra}
            icon="building"
            delta={s.occupancy.delta}
            tone={s.occupancy.dir === "down" ? "warning" : "success"}
          />
        </KpiCarousel>

        {body}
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
