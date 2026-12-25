// Turns the API responses into what the properties page shows. Pure, so it is
// tested without rendering (see model.test.js).
//
// Input: /api/dashboard/last_collections/, one entry per property
// (LastCollectionsSerializer). last_year_collections[0] is the current month,
// [1] the previous one. Each entry also has the name, address and area in
// both languages, overdue_rent_count / overdue_rent_amount (past-due rent with
// a balance left) and expiring_contracts (running contracts ending within 30
// days). Text is shown in the page language, falling back to the other one
// only when it is missing.
import { fmtKD, monthName } from "../dashboard/home/model";

const num = (v) => Number(v) || 0;
const pctOf = (part, whole) => (whole > 0 ? Math.round((part / whole) * 100) : 0);

// Colour of a collection rate, as in the design: 90+ green, 75+ navy,
// 60+ amber, below that red.
export const pctColor = (v) =>
  v >= 90 ? "var(--success)" : v >= 75 ? "var(--text-strong)" : v >= 60 ? "var(--warning)" : "var(--error)";

// The text in the page language, else the other one.
const pick = (en, english, arabic) => (en ? english || arabic : arabic || english) || "";

function texts(en) {
  return en
    ? {
        unit: "KD",
        vacant: (n) => `${n} vacant`,
        full: "Fully let",
        vs: (m) => ` vs ${m}`,
        noChange: "No change",
        od: (n) => (n === 1 ? "1 overdue invoice" : `${n} overdue invoices`),
        dueNot: "Due · not overdue",
        none: "None",
        status: { danger: "Overdue", info: "Contract expiring", warning: "Due", success: "On track" },
      }
    : {
        unit: "د.ك",
        vacant: (n) => `${n} شاغرة`,
        full: "إشغال كامل",
        vs: (m) => ` عن ${m}`,
        noChange: "دون تغيير",
        od: (n) => (n === 1 ? "فاتورة متأخرة" : n === 2 ? "فاتورتان متأخرتان" : `${n} فواتير متأخرة`),
        dueNot: "مستحق · غير متأخر",
        none: "لا يوجد",
        status: { danger: "متأخر", info: "عقد ينتهي", warning: "مستحق", success: "منتظم" },
      };
}

// Text a property row is searched by (Property column search): name, area,
// address, status and company in both languages, lower-cased.
const STATUS_TEXT = { danger: "متأخر late", info: "عقد ينتهي expiring", warning: "مستحق due", success: "منتظم on track" };
function searchText(c, tone) {
  return [c.name, c.name_ar, c.address, c.address_ar, c.area?.name, c.area?.name_ar, c.company_name, c.company_name_ar, STATUS_TEXT[tone]]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export function buildProperties({ collections = [], en, now = new Date(), query = "" }) {
  const t = texts(en);
  const prevMonth = monthName(new Date(now.getFullYear(), now.getMonth() - 1, 1), en);
  const curMonth = monthName(now, en);

  const rows = collections.map((c) => {
    const cur = c.last_year_collections?.[0] || {};
    const prev = c.last_year_collections?.[1] || {};
    const billed = num(cur.total_rents);
    const coll = num(cur.collections);
    const prevBilled = num(prev.total_rents);
    const pct = pctOf(coll, billed);
    const prevPct = pctOf(num(prev.collections), prevBilled);
    const units = num(c.number_of_units);
    const vacant = Math.min(num(c.vacancies), units);
    const occupied = units - vacant;
    const rent = num(c.total_rents);
    const od = { n: num(c.overdue_rent_count), amt: num(c.overdue_rent_amount) };
    const due = Math.max(0, billed - coll);
    // Billed rent this month against last month.
    const d = prevBilled > 0 ? billed - prevBilled : 0;

    const name = pick(en, c.name, c.name_ar);
    const address = pick(en, c.address, c.address_ar);
    const areaName = pick(en, c.area?.name, c.area?.name_ar);
    const area = !areaName || address.startsWith(areaName) ? address : address ? `${areaName} · ${address}` : areaName;
    const company = pick(en, c.company_name, c.company_name_ar);

    const tone = od.n > 0 ? "danger" : num(c.expiring_contracts) > 0 ? "info" : due > 0 ? "warning" : "success";
    const owed = od.n > 0 ? od.amt : due;

    return {
      id: c.id,
      name,
      area,
      company,
      units,
      occupied,
      occPct: pctOf(occupied, units),
      vacantTxt: vacant ? t.vacant(vacant) : t.full,
      rent,
      rentTxt: fmtKD(rent),
      rentDelta: d ? `${d < 0 ? "−" : "+"}${fmtKD(Math.abs(d))}${t.vs(prevMonth)}` : t.noChange,
      billed: billed > 0,
      coll,
      collTxt: fmtKD(coll),
      pct,
      pctColor: billed > 0 ? pctColor(pct) : "var(--text-muted)",
      prevTxt: `${prevMonth} ${prevPct}%`,
      overdueN: od.n,
      owed,
      owedTxt: owed ? fmtKD(owed) : "—",
      owedCur: owed ? t.unit : "",
      owedColor: owed ? (od.n ? "var(--error)" : "var(--text-strong)") : "var(--text-muted)",
      owedSub: od.n ? t.od(od.n) : owed ? t.dueNot : t.none,
      tone,
      status: t.status[tone],
      billedAmt: billed,
      search: searchText(c, tone),
    };
  });

  // Weakest collection first, as in the design.
  rows.sort((a, b) => a.pct - b.pct);

  // The search narrows the rows and the totals row; the stat cards keep the whole portfolio.
  const q = query.trim().toLowerCase();
  const shown = q ? rows.filter((r) => r.search.includes(q)) : rows;
  const ns = shown.length;
  const sum = (list, k) => list.reduce((acc, r) => acc + r[k], 0);
  const shownUnits = sum(shown, "units");
  const shownOcc = sum(shown, "occupied");
  const shownColl = sum(shown, "coll");
  const shownBilled = sum(shown, "billedAmt");

  const units = rows.reduce((s, r) => s + r.units, 0);
  const occupied = rows.reduce((s, r) => s + r.occupied, 0);
  let coll = 0, billed = 0, overdueAmt = 0, overdueN = 0, overdueProps = 0;
  for (const c of collections) {
    const cur = c.last_year_collections?.[0] || {};
    coll += num(cur.collections);
    billed += num(cur.total_rents);
  }
  for (const r of rows) {
    if (r.overdueN) {
      overdueN += r.overdueN;
      overdueAmt += r.owed;
      overdueProps += 1;
    }
  }
  const vacant = units - occupied;
  const n = rows.length;
  const occPct = pctOf(occupied, units);
  const collPct = pctOf(coll, billed);

  return {
    unit: t.unit,
    rows: shown,
    allRows: rows,
    allCount: rows.length,
    sub: en
      ? `${n} ${n === 1 ? "property" : "properties"} · ${units} units`
      : `${n} ${n === 1 ? "عقار" : "عقارات"} · ${units} وحدة`,
    collHeader: en ? `${curMonth} collection` : `تحصيل ${curMonth}`,
    stats: {
      collected: {
        label: en ? `Collected in ${curMonth}` : `المحصّل في ${curMonth}`,
        value: fmtKD(coll),
        delta: en
          ? `${curMonth} ${now.getFullYear()} · ${n} ${n === 1 ? "property" : "properties"}`
          : `${curMonth} ${now.getFullYear()} · ${n} ${n === 1 ? "عقار" : "عقارات"}`,
      },
      due: {
        value: fmtKD(billed),
        delta: en ? `${collPct}% of due collected` : `تم تحصيل ${collPct}% من المستحق`,
      },
      overdue: {
        value: fmtKD(overdueAmt),
        delta: en
          ? overdueN === 0
            ? "No overdue invoices"
            : `${overdueN} ${overdueN === 1 ? "invoice" : "invoices"} · ${overdueProps} ${overdueProps === 1 ? "property" : "properties"}`
          : overdueN === 0
          ? "لا توجد فواتير متأخرة"
          : `${t.od(overdueN)} · ${overdueProps} ${overdueProps === 1 ? "عقار" : "عقارات"}`,
        dir: overdueN > 0 ? "down" : "up",
      },
      // As in the design: "90 %  94/104 units", then the vacant units.
      occupancy: {
        value: String(occPct),
        unit: "%",
        extra: en ? `${occupied}/${units} units` : `${occupied}/${units} وحدة`,
        delta: en
          ? vacant === 0
            ? "Fully let"
            : `${vacant} vacant ${vacant === 1 ? "unit" : "units"}`
          : vacant === 0
          ? "إشغال كامل"
          : vacant === 1
          ? "وحدة شاغرة"
          : vacant === 2
          ? "وحدتان شاغرتان"
          : vacant <= 10
          ? `${vacant} وحدات شاغرة`
          : `${vacant} وحدة شاغرة`,
        dir: vacant > 0 ? "down" : "up",
      },
    },
    total: {
      label: en ? `Total · ${ns} ${ns === 1 ? "property" : "properties"}` : `الإجمالي · ${ns} ${ns === 1 ? "عقار" : "عقارات"}`,
      units: shownUnits,
      occupied: shownOcc,
      occPct: pctOf(shownOcc, shownUnits),
      rent: fmtKD(sum(shown, "rent")),
      coll: fmtKD(shownColl),
      pct: pctOf(shownColl, shownBilled),
      owed: fmtKD(sum(shown, "owed")),
    },
  };
}
