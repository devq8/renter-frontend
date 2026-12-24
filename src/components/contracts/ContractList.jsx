// Contracts list, ported from the Claude Design file
// src/design/Property Management Dashboard/warba/ContractsAR.dc.html (Arabic
// RTL, with the English LTR variant). Every contract comes from
// /api/contracts/ (all pages); filtering, sorting and the stat cards are done
// here. See listModel.js for how each figure is derived.
//
// The row menu opens Edit / Renew / End on the contract page (?edit=1,
// ?renew=1, ?end=1), where those dialogs live.
import React, { useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import "../../assets/warba/tokens.css";
import "../invoices/invoices.css";
import "./contracts.css";
import {
  Icon,
  SearchBox,
  Select,
  Badge,
  EmptyState,
  Breadcrumb,
  FilterIcon,
  useDismiss,
  useHeadFilters,
  HeadFilter,
  HeadOpt,
  HeadSearch,
  placeHeadPop,
} from "../invoices/listParts";
import { LangProvider, useLang } from "../auth/flow/lang";
import { Button } from "../auth/flow/ds";
import { StatCard, ChevronPattern } from "../dashboard/home/parts";
import InitialsAvatar from "../../utils/InitialsAvatar";
import KpiCarousel from "../../utils/KpiCarousel";
import { getContracts } from "../../utils/api/contracts";
import { ContractModal } from "../properties/details/ContractModal";
import { EMPTY_FILTERS, ST, ST_ORDER, TABS, buildRow, buildStats, filterRows, shownTotals, texts } from "./listModel";

function RowMenu({ label, children }) {
  const ref = useRef(null);
  return (
    <details className="wi-thf wct-rmenu" ref={ref} onToggle={() => placeHeadPop(ref.current)} onClick={(e) => e.stopPropagation()}>
      <summary aria-label={label} title={label}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <circle cx="12" cy="5" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="12" cy="19" r="2" />
        </svg>
      </summary>
      <div className="wi-thf-pop" role="menu" style={{ minWidth: 190 }}>
        {children}
      </div>
    </details>
  );
}

function MenuItem({ icon, label, onClick, danger }) {
  return (
    <button
      type="button"
      role="menuitem"
      className={`wi-thf-o${danger ? " wct-del" : ""}`}
      onClick={(e) => {
        e.stopPropagation();
        const d = e.currentTarget.closest("details");
        if (d) d.open = false;
        onClick();
      }}
    >
      <Icon name={icon} size={16} />
      <span>{label}</span>
    </button>
  );
}

function ContractListPage() {
  const navigate = useNavigate();
  const { en, dir, lang, tr } = useLang();
  const t = texts(en);
  const [f, setF] = useState(EMPTY_FILTERS);
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }));
  const [newOpen, setNewOpen] = useState(false);
  const fltrRef = useRef(null);
  useDismiss(fltrRef);
  useHeadFilters();

  const q = useQuery(["contracts"], getContracts);
  const loading = q.isLoading;
  const all = useMemo(() => (q.data || []).map((c) => buildRow(c, en)), [q.data, en]);
  const rows = useMemo(() => filterRows(all, f, en), [all, f, en]);
  const s = useMemo(() => buildStats(all, en), [all, en]);
  const tot = shownTotals(rows);
  const cnt = (pred) => all.filter(pred).length;

  const props = useMemo(() => {
    const seen = new Map();
    all.forEach((r) => r.pid && !seen.has(r.pid) && seen.set(r.pid, r.prop));
    return [...seen.entries()].map(([value, label]) => ({ value, label }));
  }, [all]);

  const th = {
    noPh: tr("ابحث برقم العقد", "Search contract no."),
    tenPh: tr("ابحث باسم المستأجر أو الهاتف", "Search tenant name or phone"),
    clr: tr("مسح", "Clear"),
    prop: tr("التصفية حسب العقار", "Filter by property"),
    st: tr("التصفية حسب الحالة", "Filter by status"),
    owed: tr("ترتيب وتصفية حسب المتأخر", "Sort and filter by overdue"),
  };
  const all_ = tr("الكل", "All");
  const tabs = [
    ["all", all_],
    ["active", tr("سارية", "In force")],
    ["exp", tr("تنتهي قريباً", "Expiring soon")],
    ["owed", tr("متأخرة السداد", "Overdue")],
    ["ended", tr("منتهية", "Ended")],
    ["blocked", tr("محظورة", "Blocked")],
  ];
  const phoneActive = [f.tab, f.prop].filter((x) => x !== "all").length;
  const kdU = t.kd;
  const loadingVal = (v) => (loading ? "—" : v);

  return (
    <div className="wi-root wct" dir={dir} lang={lang} style={{ fontFamily: en ? "var(--font-sans)" : "var(--font-arabic)" }}>
      <main className="wi-main">
        <Breadcrumb en={en} tr={tr} current={tr("العقود", "Contracts")} />

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <h1 className="brand greet" style={{ margin: 0, fontSize: 34, lineHeight: 1.2, fontWeight: 700, color: "var(--text-strong)" }}>
              {tr("العقود", "Contracts")}
            </h1>
            <span style={{ color: "var(--text-muted)" }}>{tr("جميع عقود الإيجار في عقاراتك", "All lease contracts across your properties")}</span>
          </div>
          <div className="wi-hacts" style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <Button onClick={() => setNewOpen(true)} aria-label={tr("عقد جديد", "New contract")} title={tr("عقد جديد", "New contract")}>
              <Icon name="AddCircle" size={18} />
              <span className="wi-newlbl">{tr("عقد جديد", "New contract")}</span>
            </Button>
          </div>
        </div>

        <KpiCarousel className="wi-stats stats" tr={tr} aria-busy={loading || undefined}>
          <div className="wi-stat" style={{ "--surface-inverse": "#1c1f2a", "--text-on-inverse": "#fff" }}>
            <StatCard
              accent
              label={tr("العقود السارية", "Contracts in force")}
              value={loadingVal(s.active)}
              unit={loading ? "" : s.activeU}
              iconNode={<Icon name="DocumentText" size={20} />}
              delta={loading ? null : s.activeD}
            />
            <ChevronPattern en={en} />
          </div>
          <div className="wi-stat">
            <StatCard
              label={tr("قيمة الإيجارات الشهرية", "Monthly contract value")}
              value={loadingVal(s.rent)}
              unit={kdU}
              iconNode={<Icon name="StatsChart" size={20} />}
              delta={loading ? null : s.rentD}
            />
          </div>
          <div className="wi-stat">
            <StatCard
              label={tr("الإيجارات المتأخرة", "Overdue rent")}
              value={loadingVal(s.owed)}
              unit={kdU}
              iconNode={<Icon name="Notifications" size={20} />}
              delta={loading ? null : s.owedD}
              deltaDir="down"
            />
          </div>
          <div className="wi-stat">
            <StatCard
              label={tr("تنتهي خلال 60 يوماً", "Expiring within 60 days")}
              value={loadingVal(s.exp)}
              unit={s.expU}
              iconNode={<Icon name="Calendar" size={20} />}
              delta={loading ? null : s.expD}
              deltaDir="down"
            />
          </div>
        </KpiCarousel>

        <section style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Phones: search and the filter popover (wider screens filter from the column headers). */}
          <div className="wi-tool">
            <div className="srch">
              <SearchBox
                value={f.q}
                onChange={(e) => set("q")(e.target.value)}
                onClear={() => set("q")("")}
                placeholder={tr("ابحث بالمستأجر أو رقم العقد أو الوحدة", "Search tenant, contract or unit")}
                clearLabel={tr("مسح البحث", "Clear search")}
              />
            </div>
            <div style={{ flex: "1 1 0", minWidth: 0 }} />
            <details className="wi-fltr" ref={fltrRef}>
              <summary aria-label={tr("تصفية", "Filter")} title={tr("تصفية", "Filter")}>
                <span className="wi-fbtn">
                  <FilterIcon />
                </span>
                {phoneActive > 0 && <span className="wi-fcount">{phoneActive}</span>}
              </summary>
              <div className="wi-fpop">
                <div className="wi-fpop-h">
                  <b>{tr("تصفية", "Filter")}</b>
                  <Button variant="ghost" size="sm" onClick={() => setF((x) => ({ ...x, tab: "all", prop: "all" }))}>
                    {tr("إعادة تعيين", "Reset")}
                  </Button>
                </div>
                <label className="wi-ff" htmlFor="wct-f-status">
                  <span>{tr("الحالة", "Status")}</span>
                  <Select
                    id="wct-f-status"
                    options={tabs.map(([k, l]) => ({ value: k, label: `${l} (${cnt(TABS[k])})` }))}
                    value={f.tab}
                    onChange={(e) => set("tab")(e.target.value)}
                  />
                </label>
                <label className="wi-ff" htmlFor="wct-f-prop">
                  <span>{tr("العقار", "Property")}</span>
                  <Select
                    id="wct-f-prop"
                    options={[{ value: "all", label: tr("جميع العقارات", "All properties") }, ...props]}
                    value={f.prop}
                    onChange={(e) => set("prop")(e.target.value)}
                  />
                </label>
              </div>
            </details>
          </div>

          <div className={`wi-card${!loading && !q.isError && rows.length ? " wct-hasrows" : ""}`}>
            {q.isError ? (
              <p role="alert" style={{ margin: 0, padding: 20, color: "var(--error)" }}>
                {tr("تعذّر تحميل العقود. حاول مرة أخرى.", "Could not load contracts. Please try again.")}
              </p>
            ) : (
              <>
                <div className="wi-tablewrap" style={{ overflowX: "auto" }}>
                  <table className="wct-table">
                    <thead>
                      <tr>
                        <th className="nw" style={{ width: "1%" }}>
                          <HeadFilter
                            label={tr("العقد", "Contract")}
                            title={th.noPh}
                            search
                            on={f.qNo || f.hPay !== "all"}
                            popStyle={{ minWidth: 240, padding: 6 }}
                            role="menu"
                          >
                            <div className="wi-thf-qrow" style={{ padding: 0 }}>
                              <HeadSearch value={f.qNo} onChange={set("qNo")} placeholder={th.noPh} clearLabel={th.clr} dir="ltr" />
                            </div>
                            <span className="wi-thf-div" />
                            <span className="wi-thf-lbl">{tr("نوع الدفع", "PAYMENT TYPE")}</span>
                            {[
                              ["all", all_, all.length],
                              ["flex", t.flex, cnt((r) => r.flex)],
                              ["fixed", t.fixed, cnt((r) => !r.flex)],
                            ].map(([k, l, n]) => (
                              <HeadOpt key={k} on={f.hPay === k} label={l} count={n} onPick={() => set("hPay")(k)} />
                            ))}
                          </HeadFilter>
                        </th>
                        <th style={{ minWidth: 200 }}>
                          <HeadFilter label={tr("المستأجر", "Tenant")} title={th.tenPh} search on={f.qTen} popClass="wi-thf-qrow">
                            <HeadSearch value={f.qTen} onChange={set("qTen")} placeholder={th.tenPh} clearLabel={th.clr} dir={dir} />
                          </HeadFilter>
                        </th>
                        <th className="nw" style={{ width: "1%" }}>
                          <HeadFilter label={tr("العقار · الوحدة", "Property · unit")} title={th.prop} on={f.prop !== "all"} role="menu">
                            <div className="wi-thf-list" style={{ maxHeight: 320 }}>
                              {[{ value: "all", label: all_ }, ...props].map((o) => (
                                <HeadOpt
                                  key={o.value}
                                  on={f.prop === o.value}
                                  label={o.label}
                                  count={o.value === "all" ? all.length : cnt((r) => r.pid === o.value)}
                                  onPick={() => set("prop")(o.value)}
                                />
                              ))}
                            </div>
                          </HeadFilter>
                        </th>
                        <th style={{ minWidth: 220 }}>
                          <HeadFilter label={tr("مدة العقد", "Term")} title={th.st} on={f.hSt !== "all"} role="menu">
                            <HeadOpt on={f.hSt === "all"} label={all_} count={all.length} onPick={() => set("hSt")("all")} />
                            {ST_ORDER.map((k) => (
                              <HeadOpt
                                key={k}
                                on={f.hSt === k}
                                label={ST[k][en ? "en" : "ar"]}
                                count={cnt((r) => r.status === k)}
                                onPick={() => set("hSt")(k)}
                              />
                            ))}
                          </HeadFilter>
                        </th>
                        <th className="nw" style={{ width: "1%" }}>
                          {tr("الإيجار الشهري", "Monthly rent")}
                        </th>
                        <th className="nw" style={{ width: "1%" }}>
                          <HeadFilter label={tr("المتأخر", "Overdue")} title={th.owed} on={f.hOw !== "all" || f.hSort !== "none"} role="menu">
                            <span className="wi-thf-lbl">{tr("الترتيب", "SORT")}</span>
                            {[
                              ["none", tr("الترتيب الافتراضي", "Default order")],
                              ["desc", tr("الأعلى أولاً", "Highest first")],
                              ["asc", tr("الأقل أولاً", "Lowest first")],
                            ].map(([k, l]) => (
                              <HeadOpt key={k} on={f.hSort === k} label={l} onPick={() => set("hSort")(k)} />
                            ))}
                            <span className="wi-thf-div" />
                            <span className="wi-thf-lbl">{tr("التصفية", "FILTER")}</span>
                            {[
                              ["all", all_, all.length],
                              ["yes", tr("عليه مبلغ متأخر", "Has overdue amount"), cnt((r) => r.owed > 0)],
                              ["no", tr("لا يوجد مبلغ متأخر", "No overdue amount"), cnt((r) => r.owed === 0)],
                            ].map(([k, l, n]) => (
                              <HeadOpt key={k} on={f.hOw === k} label={l} count={n} onPick={() => set("hOw")(k)} />
                            ))}
                          </HeadFilter>
                        </th>
                        <th className="wct-menu">
                          <span className="sr-only">{tr("خيارات", "Options")}</span>
                        </th>
                      </tr>
                    </thead>
                    {!loading && rows.length > 0 && (
                      <tbody>
                        {rows.map((r) => (
                          <tr key={r.id} onClick={() => navigate(r.href)}>
                            <td className="nw">
                              <div className="wi-col" style={{ alignItems: "flex-start", gap: 4 }}>
                                <Link className="wi-no num" to={r.href} onClick={(e) => e.stopPropagation()}>
                                  <span style={{ whiteSpace: "nowrap" }}>№{r.no}</span>
                                </Link>
                                <span
                                  className="wi-chip"
                                  style={
                                    r.flex
                                      ? { background: "var(--accent-soft)", color: "var(--accent-press)" }
                                      : { background: "var(--surface-sunken)", color: "var(--text-muted)" }
                                  }
                                >
                                  {r.payTxt}
                                </span>
                              </div>
                            </td>
                            <td>
                              <div className="wi-who">
                                <span className="wct-av">
                                  <InitialsAvatar name={r.tenant} size={36} />
                                </span>
                                <div className="wct-ctn" style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                                  <span className="wi-strong" title={r.tenant}>
                                    {r.tenant}
                                  </span>
                                  <span className="num wi-mut" dir="ltr" style={{ textAlign: "start" }}>
                                    {r.phone}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="nw">
                              <div className="wct-cpu" style={{ display: "flex", flexDirection: "column" }}>
                                <span className="wi-strong">{r.prop}</span>
                                <span className="wi-mut">{[r.unitTxt, r.typeTxt].filter(Boolean).join(" · ")}</span>
                              </div>
                            </td>
                            <td>
                              <div className="wct-term">
                                <div className="wct-dates">
                                  <span className="num">
                                    <span dir="ltr">{r.startTxt}</span> – <span dir="ltr">{r.endTxt}</span>
                                  </span>
                                </div>
                                <div className="wct-bar">
                                  <span style={{ width: `${r.elapsed}%`, background: r.barC }} />
                                </div>
                                <div className="wct-st">
                                  <span style={{ color: r.stC }}>
                                    <span aria-hidden="true" className="dot" />
                                    {r.stLabel}
                                  </span>
                                  <span style={{ color: r.leftC, whiteSpace: "nowrap" }}>{r.leftTxt}</span>
                                </div>
                              </div>
                            </td>
                            <td className="nw">
                              <div className="wct-amt">
                                <span className="num wi-strong">
                                  <span dir="ltr">{r.netTxt}</span> {kdU}
                                </span>
                                <span className="wi-mut">{r.discTxt}</span>
                              </div>
                            </td>
                            <td className="nw">
                              <div className="wct-amt">
                                <span className="num" style={{ fontWeight: 700, color: r.owedC }}>
                                  <span dir="ltr">{r.owedTxt}</span> {r.owedCur}
                                </span>
                                <span className="wi-mut">{r.owedSub}</span>
                              </div>
                            </td>
                            <td className="wct-menu">
                              <RowMenu label={tr("خيارات", "Options")}>
                                {r.status !== "ended" && (
                                  <>
                                    <MenuItem icon="Pencil" label={tr("تعديل العقد", "Edit contract")} onClick={() => navigate(`/contracts/${r.id}?edit=1`)} />
                                    <MenuItem icon="Calendar" label={tr("تجديد العقد", "Renew contract")} onClick={() => navigate(`/contracts/${r.id}?renew=1`)} />
                                  </>
                                )}
                                <MenuItem icon="Receipt" label={tr("فاتورة جديدة", "New invoice")} onClick={() => navigate(`/contracts/${r.id}/new_invoice`)} />
                                {r.status !== "ended" && (
                                  <>
                                    <span className="wi-thf-div" />
                                    <MenuItem
                                      icon="Ban"
                                      danger
                                      label={tr("إنهاء العقد", "End contract")}
                                      onClick={() => navigate(`/contracts/${r.id}?end=1`)}
                                    />
                                  </>
                                )}
                              </RowMenu>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    )}
                    {!loading && rows.length > 0 && (
                      <tfoot>
                        <tr>
                          <td colSpan={4} className="wi-tf" style={{ paddingInlineStart: 16 }}>
                            {t.showing(rows.length, all.length)}
                          </td>
                          <td className="wi-tf num">
                            <b style={{ color: "var(--text-strong)" }}>
                              <span dir="ltr">{tot.rent}</span> {kdU}
                            </b>
                          </td>
                          <td className="wi-tf num">
                            <b style={{ color: tot.owedC }}>
                              <span dir="ltr">{tot.owed}</span> {kdU}
                            </b>
                          </td>
                          <td className="wi-tf" />
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>

                {loading ? (
                  <div aria-busy="true" style={{ padding: "8px 0" }}>
                    {[0, 1, 2, 3, 4].map((i) => (
                      <div key={i} className="wi-skel" />
                    ))}
                  </div>
                ) : rows.length === 0 ? (
                  <EmptyState
                    icon="DocumentText"
                    title={tr("لا توجد عقود مطابقة", "No contracts match")}
                    message={tr("جرّب فلتراً أو كلمة بحث مختلفة.", "Try a different filter or search term.")}
                  />
                ) : null}
              </>
            )}
          </div>
          {!loading && !q.isError && rows.length > 0 && (
            <div className="wct-grid">
              {rows.map((r) => (
                <Link key={r.id} className="wi-gcard" to={r.href}>
                  <div style={{ padding: 16, display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid var(--border-hairline)" }}>
                    <InitialsAvatar name={r.tenant} size={40} />
                    <div style={{ display: "flex", flexDirection: "column", minWidth: 0, flex: 1 }}>
                      <span className="wi-strong" style={{ fontSize: 15 }}>
                        {r.tenant}
                      </span>
                      <span className="wi-mut">
                        <span className="num">№{r.no}</span>{" "}
                        · {r.prop}
                        {r.unitTxt && ` · ${r.unitTxt}`}
                      </span>
                    </div>
                    <Badge tone={r.tone}>{r.stLabel}</Badge>
                  </div>
                  <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
                      <div className="wi-fact">
                        <span className="wi-ov">{tr("الإيجار الشهري", "Monthly rent")}</span>
                        <b className="num">
                          <span dir="ltr">{r.netTxt}</span> {kdU}
                        </b>
                      </div>
                      <div className="wi-fact">
                        <span className="wi-ov">{tr("المتأخر", "Overdue")}</span>
                        <b className="num" style={{ color: r.owedC }}>
                          <span dir="ltr">{r.owedTxt}</span> {r.owedCur}
                        </b>
                      </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 13 }}>
                        <span className="num" style={{ color: "var(--text-muted)" }}>
                          <span dir="ltr">{r.startTxt}</span> – <span dir="ltr">{r.endTxt}</span>
                        </span>
                        <span style={{ color: r.leftC }}>{r.leftTxt}</span>
                      </div>
                      <div className="wct-bar">
                        <span style={{ width: `${r.elapsed}%`, background: r.barC }} />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
      <ContractModal open={newOpen} onClose={() => setNewOpen(false)} en={en} dir={dir} />
    </div>
  );
}

// Inside the app Layout the language comes from its provider (the nav's
// language switch); standalone (tests) the page brings its own.
export default function ContractList() {
  const outer = useLang();
  if (outer) return <ContractListPage />;
  return (
    <LangProvider>
      <ContractListPage />
    </LangProvider>
  );
}
