// Contracts list, ported from the Claude Design file
// ../mullak_frontend_web/src/design/mullak/ContractsBody.dc.html (Contracts / ContractsAr boards).
// Every contract comes from /api/contracts/ (all pages); filtering, sorting and
// the KPI cards are done here. See listModel.js for how each figure is derived.
//
// The row menu opens Edit / Renew / End on the contract page (?edit=1,
// ?renew=1, ?end=1), where those dialogs live.
import React, { useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import "../../assets/warba/tokens.css";
import "./contracts.css";
import { useDismiss, useHeadFilters, HeadOpt, HeadSearch, placeHeadPop } from "./headFilters";
import { LangProvider, useLang } from "../auth/flow/lang";
import KpiCarousel from "../../utils/KpiCarousel";
import { initialsOf } from "../../utils/InitialsAvatar";
import { getContracts } from "../../utils/api/contracts";
import { ContractModal } from "../properties/details/ContractModal";
import { Badge, Btn, Crumbs, Dots, IC, Ico, Kpi, Pop } from "./ui";
import { EMPTY_FILTERS, ST, ST_ORDER, TABS, amt, buildRow, buildStats, filterRows, shownTotals, texts } from "./listModel";

// Initials circle (design: 36px / 40px, navy on E4E9F0).
function Av({ name, size = 36 }) {
  return (
    <span className="cl-av" aria-hidden="true" style={{ width: size, height: size }}>
      {initialsOf(name).map((ch, i) => (
        <span key={i}>{ch}</span>
      ))}
    </span>
  );
}

// Column-header filter (design button.thf + its fixed popover). A <details> so
// the shared useHeadFilters() closes it on a click outside, Escape or scroll.
function ThFilter({ label, title, kind = "filter", on, popClass = "", children }) {
  const ref = useRef(null);
  return (
    <details className="wi-thf cl-thf" ref={ref} onToggle={() => placeHeadPop(ref.current)}>
      <summary aria-label={title} title={title} data-on={on ? "true" : "false"}>
        <span>{label}</span>
        <Ico d={IC[kind]} size={14} sw={2.2} />
      </summary>
      <div className={`wi-thf-pop cl-hpop ${popClass}`} role="menu">
        {children}
      </div>
    </details>
  );
}

function MenuItem({ icon, label, onClick, danger }) {
  return (
    <button type="button" role="menuitem" className={`ct-mi${danger ? " del" : ""}`} onClick={onClick}>
      <Ico d={icon} size={16} />
      {label}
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
  const dash = (v) => (loading ? "—" : v);
  const newLabel = tr("عقد جديد", "New contract");
  const hasRows = !loading && !q.isError && rows.length > 0;

  return (
    <div className="ct-page cl" dir={dir} lang={lang}>
      <main className="ct-main">
        <Crumbs en={en} tr={tr} items={[{ label: tr("العقود", "Contracts") }]} />

        <div className="cl-head">
          <div className="cl-title">
            <h1 className="ct-h1">{tr("العقود", "Contracts")}</h1>
            <span className="cl-sub">{tr("جميع عقود الإيجار في عقاراتك", "All lease contracts across your properties")}</span>
          </div>
          <Btn className="cl-new" onClick={() => setNewOpen(true)} aria-label={newLabel} title={newLabel}>
            <Ico d={IC.plusCircle} size={18} />
            <span className="cl-newlbl">{newLabel}</span>
          </Btn>
        </div>

        <KpiCarousel className="cl-kpis" tr={tr} aria-label={tr("ملخص العقود", "Contracts at a glance")} aria-busy={loading || undefined}>
          <Kpi navy label={tr("العقود السارية", "Contracts in force")} icon={IC.doc} value={dash(s.active)} unit={loading ? "" : s.activeU} delta={loading ? null : s.activeD} />
          <Kpi label={tr("قيمة الإيجارات الشهرية", "Monthly contract value")} icon={IC.chart} value={dash(s.rent)} unit={t.kd} delta={loading ? null : s.rentD} />
          <Kpi
            label={tr("الإيجارات المتأخرة", "Overdue rent")}
            icon={IC.bell}
            value={dash(s.owed)}
            unit={t.kd}
            delta={loading ? null : s.owedD}
            deltaTone="danger"
          />
          <Kpi label={tr("تنتهي خلال 60 يوماً", "Expiring within 60 days")} icon={IC.cal} value={dash(s.exp)} unit={s.expU} delta={loading ? null : s.expD} deltaTone="warning" />
        </KpiCarousel>

        {/* Phones: search and the filter popover (wider screens filter from the column headers). */}
        <div className="cl-tool">
          <div className="cl-srch">
            <Ico d={IC.search} size={16} className="cl-srch-ic" />
            <input
              className="cl-q"
              type="search"
              dir={dir}
              value={f.q}
              onChange={(e) => set("q")(e.target.value)}
              placeholder={tr("ابحث بالمستأجر أو رقم العقد أو الوحدة", "Search tenant, contract or unit")}
              aria-label={tr("ابحث بالمستأجر أو رقم العقد أو الوحدة", "Search tenant, contract or unit")}
            />
          </div>
          <details className="cl-fltr" ref={fltrRef}>
            <summary className="cl-fbtn" aria-label={tr("تصفية", "Filter")} title={tr("تصفية", "Filter")}>
              <Ico d={IC.funnel} size={20} sw={1.8} />
              {phoneActive > 0 && (
                <span className="cl-fcount num" aria-hidden="true">
                  {phoneActive}
                </span>
              )}
            </summary>
            <div className="cl-fpop" role="dialog" aria-label={tr("تصفية", "Filter")}>
              <div className="cl-fpop-h">
                <b>{tr("تصفية", "Filter")}</b>
                <button type="button" className="ct-lnk" onClick={() => setF((x) => ({ ...x, tab: "all", prop: "all" }))}>
                  {tr("إعادة تعيين", "Reset")}
                </button>
              </div>
              <div className="cl-field">
                <label htmlFor="cl-f-status">{tr("الحالة", "Status")}</label>
                <div className="ctl">
                  <select id="cl-f-status" value={f.tab} onChange={(e) => set("tab")(e.target.value)}>
                    {tabs.map(([k, l]) => (
                      <option key={k} value={k}>{`${l} (${cnt(TABS[k])})`}</option>
                    ))}
                  </select>
                  <Ico d="M6 9l6 6 6-6" size={18} className="caret" />
                </div>
              </div>
              <div className="cl-field">
                <label htmlFor="cl-f-prop">{tr("العقار", "Property")}</label>
                <div className="ctl">
                  <select id="cl-f-prop" value={f.prop} onChange={(e) => set("prop")(e.target.value)}>
                    {[{ value: "all", label: tr("جميع العقارات", "All properties") }, ...props].map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <Ico d="M6 9l6 6 6-6" size={18} className="caret" />
                </div>
              </div>
            </div>
          </details>
        </div>

        <section className={`cl-card${hasRows ? " cl-hasrows" : ""}`} aria-label={tr("العقود", "Contracts")}>
          {q.isError ? (
            <p role="alert" className="cl-err">
              {tr("تعذّر تحميل العقود. حاول مرة أخرى.", "Could not load contracts. Please try again.")}
            </p>
          ) : (
            <>
              <div className="cl-scroll">
                <table className="cl-table">
                  <thead>
                    <tr>
                      <th className="nw w1">
                        <ThFilter label={tr("العقد", "Contract")} title={th.noPh} kind="search" on={f.qNo || f.hPay !== "all"} popClass="w260">
                          <div className="wi-thf-qrow">
                            <HeadSearch value={f.qNo} onChange={set("qNo")} placeholder={th.noPh} clearLabel={th.clr} dir="ltr" />
                          </div>
                          <span className="ct-mdiv" />
                          <span className="cl-plbl">{tr("نوع الدفع", "Payment type")}</span>
                          {[
                            ["all", all_, all.length],
                            ["flex", t.flex, cnt((r) => r.flex)],
                            ["fixed", t.fixed, cnt((r) => !r.flex)],
                          ].map(([k, l, n]) => (
                            <HeadOpt key={k} on={f.hPay === k} label={l} count={n} onPick={() => set("hPay")(k)} />
                          ))}
                        </ThFilter>
                      </th>
                      <th className="mw200">
                        <ThFilter label={tr("المستأجر", "Tenant")} title={th.tenPh} kind="search" on={!!f.qTen} popClass="w280">
                          <div className="wi-thf-qrow">
                            <HeadSearch value={f.qTen} onChange={set("qTen")} placeholder={th.tenPh} clearLabel={th.clr} dir={dir} />
                          </div>
                        </ThFilter>
                      </th>
                      <th className="nw w1">
                        <ThFilter label={tr("العقار · الوحدة", "Property · unit")} title={th.prop} on={f.prop !== "all"}>
                          <div className="cl-plist">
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
                        </ThFilter>
                      </th>
                      <th className="mw220">
                        <ThFilter label={tr("مدة العقد", "Term")} title={th.st} on={f.hSt !== "all"}>
                          <HeadOpt on={f.hSt === "all"} label={all_} count={all.length} onPick={() => set("hSt")("all")} />
                          {ST_ORDER.map((k) => (
                            <HeadOpt key={k} on={f.hSt === k} label={ST[k][en ? "en" : "ar"]} count={cnt((r) => r.status === k)} onPick={() => set("hSt")(k)} />
                          ))}
                        </ThFilter>
                      </th>
                      <th className="nw w1 kdc plain">{tr("الإيجار الشهري", "Monthly rent")}</th>
                      <th className="nw w1 kdc">
                        <ThFilter label={tr("المتأخر", "Overdue")} title={th.owed} kind="sort" on={f.hOw !== "all" || f.hSort !== "none"} popClass="w240">
                          <span className="cl-plbl">{tr("الترتيب", "Sort")}</span>
                          {[
                            ["none", tr("الترتيب الافتراضي", "Default order")],
                            ["desc", tr("الأعلى أولاً", "Highest first")],
                            ["asc", tr("الأقل أولاً", "Lowest first")],
                          ].map(([k, l]) => (
                            <HeadOpt key={k} on={f.hSort === k} label={l} onPick={() => set("hSort")(k)} />
                          ))}
                          <span className="ct-mdiv" />
                          <span className="cl-plbl">{tr("التصفية", "Filter")}</span>
                          {[
                            ["all", all_, all.length],
                            ["yes", tr("عليه مبلغ متأخر", "Has overdue amount"), cnt((r) => r.owed > 0)],
                            ["no", tr("لا يوجد مبلغ متأخر", "No overdue amount"), cnt((r) => r.owed === 0)],
                          ].map(([k, l, n]) => (
                            <HeadOpt key={k} on={f.hOw === k} label={l} count={n} onPick={() => set("hOw")(k)} />
                          ))}
                        </ThFilter>
                      </th>
                      <th className="cl-menu">
                        <span className="ct-sr">{tr("خيارات", "Options")}</span>
                      </th>
                    </tr>
                  </thead>
                  {hasRows && (
                    <tbody>
                      {rows.map((r) => (
                        <tr key={r.id} className="crow" onClick={() => navigate(r.href)}>
                          <td className="nw">
                            <div className="cl-no">
                              <Link className="cno num" to={r.href} onClick={(e) => e.stopPropagation()}>
                                №{r.no}
                              </Link>
                              <span className={`cl-chip${r.flex ? " flex" : ""}`}>{r.payTxt}</span>
                            </div>
                          </td>
                          <td>
                            <div className="cl-who">
                              <Av name={r.tenant} />
                              <div className="cl-ctn">
                                <span className="strong" title={r.tenant}>
                                  {r.tenant}
                                </span>
                                <span className="num mut" dir="ltr">
                                  {r.phone}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="nw">
                            <div className="cl-cpu">
                              <span className="strong">{r.prop}</span>
                              <span className="mut">{[r.unitTxt, r.typeTxt].filter(Boolean).join(" · ")}</span>
                            </div>
                          </td>
                          <td>
                            <div className="cl-term" data-st={r.status}>
                              <span className="num cl-dates">
                                <span dir="ltr">{r.startTxt}</span> – <span dir="ltr">{r.endTxt}</span>
                              </span>
                              <div
                                className="cl-bar"
                                role="img"
                                aria-label={tr(`مضى ${r.elapsed}% من مدة العقد`, `${r.elapsed}% of the term elapsed`)}
                              >
                                <span style={{ width: `${r.elapsed}%` }} />
                              </div>
                              <div className="cl-strow">
                                <span className="cl-st">
                                  <i aria-hidden="true" />
                                  {r.stLabel}
                                </span>
                                <span className="cl-left">{r.leftTxt}</span>
                              </div>
                            </div>
                          </td>
                          <td className="nw kdc">
                            <div className="cl-amt">
                              <span className="num strong">{r.netAmt}</span>
                              <span className="mut">{r.discTxt}</span>
                            </div>
                          </td>
                          <td className="nw kdc">
                            <div className="cl-amt">
                              <span className={`num cl-owed${r.owed ? " on" : ""}`}>{r.owedAmt}</span>
                              <span className="mut">{r.owedSub}</span>
                            </div>
                          </td>
                          <td className="cl-menu">
                            <Pop label={tr("خيارات", "Options")} button={<Dots />} btnClass="cl-rmb" minWidth={200}>
                              {r.status !== "ended" && (
                                <>
                                  <MenuItem icon={IC.pencil} label={tr("تعديل العقد", "Edit contract")} onClick={() => navigate(`/contracts/${r.id}?edit=1`)} />
                                  <MenuItem icon={IC.cal} label={tr("تجديد العقد", "Renew contract")} onClick={() => navigate(`/contracts/${r.id}?renew=1`)} />
                                </>
                              )}
                              <MenuItem icon={IC.receipt} label={tr("فاتورة جديدة", "New invoice")} onClick={() => navigate(`/contracts/${r.id}/new_invoice`)} />
                              {r.status !== "ended" && (
                                <>
                                  <span className="ct-mdiv" />
                                  <MenuItem icon={IC.ban} danger label={tr("إنهاء العقد", "End contract")} onClick={() => navigate(`/contracts/${r.id}?end=1`)} />
                                </>
                              )}
                            </Pop>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  )}
                  {hasRows && (
                    <tfoot>
                      <tr className="num">
                        <td colSpan={4}>{t.showing(rows.length, all.length)}</td>
                        <td className="kdc strong">{amt(tot.rentN, en)}</td>
                        <td className={`kdc cl-owed${tot.owedN > 0 ? " on" : " zero"}`}>{amt(tot.owedN, en)}</td>
                        <td />
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>

              {loading ? (
                <div className="cl-loading" aria-busy="true">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div key={i} className="ct-skel" />
                  ))}
                </div>
              ) : rows.length === 0 ? (
                <div className="cl-empty">
                  <span className="ic" aria-hidden="true">
                    <Ico d={IC.doc} size={24} />
                  </span>
                  <span className="tt">{tr("لا توجد عقود مطابقة", "No contracts match")}</span>
                  <span className="bd">{tr("جرّب فلتراً أو كلمة بحث مختلفة.", "Try a different filter or search term.")}</span>
                  {all.length > 0 && (
                    <button type="button" className="ct-lnk cl-reset" onClick={() => setF(EMPTY_FILTERS)}>
                      {tr("إعادة تعيين الفلاتر", "Reset filters")}
                    </button>
                  )}
                </div>
              ) : null}
            </>
          )}
        </section>

        {hasRows && (
          <div className="cl-grid">
            {rows.map((r) => (
              <Link key={r.id} className="cl-gcard" to={r.href}>
                <div className="cl-gh">
                  <Av name={r.tenant} size={40} />
                  <div className="cl-gt">
                    <span className="strong">{r.tenant}</span>
                    <span className="mut">
                      <span className="num">№{r.no}</span> · {r.prop}
                      {r.unitTxt && ` · ${r.unitTxt}`}
                    </span>
                  </div>
                  <Badge tone={r.tone} lg>
                    {r.stLabel}
                  </Badge>
                </div>
                <div className="cl-gb" data-st={r.status}>
                  <div className="cl-gfacts">
                    <div>
                      <span className="ct-ov">{tr("الإيجار الشهري", "Monthly rent")}</span>
                      <b className="num">{r.netAmt}</b>
                    </div>
                    <div>
                      <span className="ct-ov">{tr("المتأخر", "Overdue")}</span>
                      <b className={`num cl-owed${r.owed ? " on" : ""}`}>{r.owedAmt}</b>
                    </div>
                  </div>
                  <div className="cl-gterm">
                    <div>
                      <span className="num mut">
                        <span dir="ltr">{r.startTxt}</span> – <span dir="ltr">{r.endTxt}</span>
                      </span>
                      <span className="cl-left">{r.leftTxt}</span>
                    </div>
                    <div className="cl-bar" role="img" aria-label={tr(`مضى ${r.elapsed}% من مدة العقد`, `${r.elapsed}% of the term elapsed`)}>
                      <span style={{ width: `${r.elapsed}%` }} />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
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
