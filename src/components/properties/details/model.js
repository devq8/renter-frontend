// Turns the API responses into what the property details page shows. Pure, so
// it is tested without rendering (see model.test.js).
//
// Inputs:
//   property: /api/properties/:id/ (PropertySerializer). last_year_collections
//     is newest first: [0] is the current month, each { month: "11/26",
//     collections, total_rents }.
//   units: /api/units/:id/ (UnitSerializer): floor and unit_type as objects
//     with ids, area, active_contract. property.units (BasicUnitSerializer)
//     adds number_ar, which is merged in by id.
//   overdue: /api/invoices/?status=overdue&property=:id results. Only rent
//     invoices count, as on the properties list.
import { fmtKD, monthName } from "../../dashboard/home/model";

const num = (v) => Number(v) || 0;
const pctOf = (part, whole) => (whole > 0 ? Math.round((part / whole) * 100) : 0);
const DAY = 86400000;

// Days from `from` to `to`, by calendar date (time of day ignored).
export function daysBetween(from, to) {
  const a = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const b = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((b - a) / DAY);
}

// "2026-11-30" as a local date (new Date("2026-11-30") would be UTC midnight).
export function parseDate(s) {
  if (!s) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}

const fmtDate = (d, en) =>
  d.toLocaleDateString(en ? "en-GB" : "ar-KW-u-nu-latn", { day: "numeric", month: "long", year: "numeric" });

const isRent = (inv) => !inv.invoice_type || inv.invoice_type === "Rent";
const owedOf = (inv) => num(inv.total_due ?? inv.remaining_amount ?? inv.payable_amount);

export function texts(en) {
  return en
    ? {
        kd: "KD",
        unit: (n) => `Unit ${n}`,
        late: (d) => `${d} days late`,
        months: (n) => `${n} months`,
        inv: (n) => (n === 1 ? "1 invoice" : `${n} invoices`),
        none: "None",
        ofDue: (p) => `${p}% of due`,
        totLine: (a) => `of ${a} KD total rent this month`,
        ofUnits: (n) => `of ${n} units`,
        vacU: (n) => (n === 1 ? "1 vacant unit" : `${n} vacant units`),
        full: "Fully let",
        unitsN: (n) => (n === 1 ? "1 unit" : `${n} units`),
        floorsN: (n) => (n === 1 ? "1 floor" : `${n} floors`),
        flex: "Flexible",
        fixed: "Fixed",
        flexT: "Flexible · tenant can choose which invoices to pay",
        fixedT: "Fixed · tenant must pay all outstanding invoices",
        st: { paid: "Paid", due: "Due", overdue: "Overdue", vacant: "Vacant" },
        prop: { danger: "Overdue", info: "Contract expiring", warning: "Due", success: "On track" },
        type: { residential: "Residential", commercial: "Commercial", industrial: "Industrial" },
        endedOn: (d, n) => `Ended ${d} · ${n} days ago`,
        endsOn: (d, n) => (n === 0 ? `Ends ${d} · today` : `Ends ${d} · in ${n} days`),
        ctSub: (a, b) => `${a} expired · ${b} expiring within 60 days`,
        odSub: (n) => (n ? `${n} unpaid · act now to keep the month on track` : "All tenants are up to date"),
        shown: (a, b) => `Showing ${a} of ${b} units`,
        monthLine: (m, y, p) => `${m} ${y} · ${p}% of due`,
        left: (a) => `KD ${a} left to collect`,
        allIn: "All collected",
        tenantsUpTo: (n, d) => `${n === 1 ? "1 tenant" : `${n} tenants`} · up to ${d} days`,
        unitsOf: (a, b) => `${a}/${b} units`,
        vacUnits: (n) => (n === 1 ? "1 vacant unit" : `${n} vacant units`),
      }
    : {
        kd: "د.ك",
        unit: (n) => `وحدة ${n}`,
        late: (d) => `متأخر ${d} ${d <= 10 ? "أيام" : "يوماً"}`,
        months: (n) => (n === 2 ? "شهران" : n <= 10 ? `${n} أشهر` : `${n} شهراً`),
        inv: (n) => (n === 1 ? "فاتورة واحدة" : n === 2 ? "فاتورتان" : `${n} فواتير`),
        none: "لا يوجد",
        ofDue: (p) => `${p}% من المستحق`,
        totLine: (a) => `من إجمالي ${a} د.ك إيجارات الشهر`,
        ofUnits: (n) => `من ${n} وحدة`,
        vacU: (n) => (n === 1 ? "وحدة شاغرة" : n === 2 ? "وحدتان شاغرتان" : `${n} وحدات شاغرة`),
        full: "إشغال كامل",
        unitsN: (n) => `${n} وحدة`,
        floorsN: (n) => (n === 1 ? "طابق واحد" : n === 2 ? "طابقان" : `${n} طوابق`),
        flex: "مرن",
        fixed: "ثابت",
        flexT: "مرن · يمكن للمستأجر اختيار الفواتير التي يدفعها",
        fixedT: "ثابت · على المستأجر دفع جميع الفواتير المستحقة",
        st: { paid: "مدفوع", due: "مستحق", overdue: "متأخر", vacant: "شاغر" },
        prop: { danger: "متأخر", info: "عقد ينتهي", warning: "مستحق", success: "منتظم" },
        type: { residential: "سكني", commercial: "تجاري", industrial: "صناعي" },
        endedOn: (d, n) => `انتهى ${d} · منذ ${n} يوماً`,
        endsOn: (d, n) => (n === 0 ? `ينتهي ${d} · اليوم` : `ينتهي ${d} · خلال ${n} يوماً`),
        ctSub: (a, b) => `${a} منتهية · ${b} تنتهي خلال 60 يوماً`,
        odSub: (n) => (n ? "تصرّف الآن لإبقاء الشهر على المسار" : "جميع المستأجرين ملتزمون"),
        shown: (a, b) => `عرض ${a} من ${b} وحدة`,
        monthLine: (m, y, p) => `${m} ${y} · ${p}% من المستحق`,
        left: (a) => `متبقٍ ${a} د.ك للتحصيل`,
        allIn: "تم تحصيل المستحق بالكامل",
        tenantsUpTo: (n, d) => `${n === 1 ? "مستأجر واحد" : n === 2 ? "مستأجران" : n <= 10 ? `${n} مستأجرين` : `${n} مستأجراً`} · حتى ${d} يوماً`,
        unitsOf: (a, b) => `${a}/${b} وحدة`,
        vacUnits: (n) => (n === 1 ? "وحدة شاغرة" : n === 2 ? "وحدتان شاغرتان" : n <= 10 ? `${n} وحدات شاغرة` : `${n} وحدة شاغرة`),
      };
}

const pick = (en, enV, arV) => (en ? enV || arV : arV || enV) || "";
const tenantName = (contract, en) => pick(en, contract?.tenant?.user?.english_name, contract?.tenant?.user?.arabic_name);

// The unit's number as shown: "Unit 101" / "وحدة ١٠١" (number_ar when set).
export function unitLabel(u, en) {
  const t = texts(en);
  return t.unit(en ? u.number : u.number_ar || u.number);
}

// "1st floor · Apartment" from the floor and unit type objects.
function whereOf(u, en) {
  const floor = u.floor && typeof u.floor === "object" ? pick(en, u.floor.name, u.floor.name_ar) || u.floor.short_name : u.floor;
  const type = pick(en, u.unit_type?.name, u.unit_type?.name_ar);
  return [floor, type].filter(Boolean).join(" · ");
}

// "11/26" -> Date(2026, 10, 1)
function monthOf(key) {
  const m = /^(\d{1,2})\/(\d{2})$/.exec(key || "");
  return m ? new Date(2000 + +m[2], +m[1] - 1, 1) : null;
}

export function buildPropertyDetails({ property, units = [], overdue = [], en, now = new Date() }) {
  const t = texts(en);
  const p = property || {};
  const arUnits = new Map((p.units || []).map((u) => [u.id, u]));
  const list = (units.length ? units : p.units || []).map((u) => ({ ...arUnits.get(u.id), ...u, number_ar: arUnits.get(u.id)?.number_ar ?? u.number_ar }));

  // Overdue rent per unit.
  const odBy = new Map();
  for (const inv of overdue) {
    if (!isRent(inv)) continue;
    const unitId = inv.contract?.unit?.id;
    if (unitId == null) continue;
    const o = odBy.get(unitId) || { n: 0, amt: 0, oldest: null };
    o.n += 1;
    o.amt += owedOf(inv);
    const due = parseDate(inv.due_date);
    if (due && (!o.oldest || due < o.oldest)) o.oldest = due;
    odBy.set(unitId, o);
  }

  const rows = list
    .slice()
    .sort((a, b) => String(a.number).localeCompare(String(b.number), "en", { numeric: true }))
    .map((u) => {
      const c = u.active_contract;
      const base = { id: u.id, unit: unitLabel(u, en), where: whereOf(u, en), raw: u };
      if (!c || u.vacant) {
        return { ...base, k: "vacant", tone: "neutral", status: t.st.vacant, sub: "", tenant: "—", rent: 0, owed: 0, end: null, contractId: null };
      }
      const od = odBy.get(u.id);
      const late = od?.oldest ? Math.max(0, daysBetween(od.oldest, now)) : 0;
      const pending = num(c.total_pending_amount);
      const st = od
        ? { k: "overdue", tone: "danger", status: t.st.overdue, sub: t.late(late) + (od.n > 1 ? " · " + t.months(od.n) : "") }
        : pending > 0
        ? { k: "let", tone: "warning", status: t.st.due, sub: "" }
        : { k: "let", tone: "success", status: t.st.paid, sub: "" };
      const end = parseDate(c.end_date);
      const left = end ? daysBetween(now, end) : null;
      return {
        ...base,
        ...st,
        tenant: tenantName(c, en) || "—",
        rent: num(c.rent),
        owed: od ? od.amt : 0,
        late,
        overdueN: od ? od.n : 0,
        flexible: !!c.flexible,
        end,
        endTxt: end ? fmtDate(end, en) : "—",
        endSoon: left !== null && left >= 0 && left <= 60,
        left,
        contractId: c.id,
      };
    });

  const total = rows.length;
  const occupied = rows.filter((r) => r.k !== "vacant").length;
  const ods = rows.filter((r) => r.k === "overdue");
  const odInv = ods.reduce((a, r) => a + r.overdueN, 0);
  const odAmt = ods.reduce((a, r) => a + r.owed, 0);
  const rentTotal = rows.reduce((a, r) => a + r.rent, 0);

  const hist = (p.last_year_collections || []).slice(0, 6).reverse();
  const cur = (p.last_year_collections || [])[0] || {};
  const curColl = num(cur.collections);
  const curDue = num(cur.total_rents);
  const curMonth = monthOf(cur.month) || now;

  // Contracts tracking: running contracts already past their end date, then
  // those ending within 60 days, soonest first.
  const expired = rows.filter((r) => r.end && r.left < 0).sort((a, b) => b.left - a.left);
  const soon = rows.filter((r) => r.endSoon).sort((a, b) => a.left - b.left);
  const contracts = [
    ...expired.map((r) => ({ id: r.contractId, tenant: r.tenant, where: `${r.unit} · ${r.where}`, note: t.endedOn(r.endTxt, -r.left), tone: "danger" })),
    ...soon.map((r) => ({ id: r.contractId, tenant: r.tenant, where: `${r.unit} · ${r.where}`, note: t.endsOn(r.endTxt, r.left), tone: "warning" })),
  ];

  // Header status, in the same order as the properties list.
  const tone = ods.length ? "danger" : soon.length || expired.length ? "info" : rows.some((r) => r.tone === "warning") ? "warning" : "success";

  const floors = new Set(list.map((u) => (u.floor && typeof u.floor === "object" ? u.floor.id : u.floor)).filter((f) => f != null));
  const name = pick(en, p.name, p.name_ar);
  const area = pick(en, p.area?.name, p.area?.name_ar);
  const type = t.type[p.property_type] || "";

  return {
    name,
    area,
    type,
    plan: p.effective_plan || "full_management",
    sub: [area, type, t.unitsN(total)].filter(Boolean).join(" · "),
    typeLine: [type, t.unitsN(total), floors.size ? t.floorsN(floors.size) : ""].filter(Boolean).join(" · "),
    address: pick(en, p.address, p.address_ar) || "—",
    owners: (p.owner_name || []).map((n, i) => pick(en, n, (p.owner_name_ar || [])[i])).filter(Boolean),
    company: pick(en, p.company_name, p.company_name_ar) || "—",
    planPrices: p.plan_prices || {},
    canChangePlan: !!p.can_change_plan,
    paci: p.PACI || "—",
    status: t.prop[tone],
    tone,
    stats: {
      monthName: monthName(curMonth, en),
      coll: fmtKD(curColl),
      totLine: t.totLine(fmtKD(curDue)),
      due: fmtKD(curDue),
      dueDelta: t.ofDue(pctOf(curColl, curDue)),
      owed: fmtKD(odAmt),
      owedDelta: odInv ? t.inv(odInv) : t.none,
      occ: String(occupied),
      occUnit: t.ofUnits(total),
      occDelta: `${pctOf(occupied, total)}% · ${total > occupied ? t.vacU(total - occupied) : t.full}`,
      // The design's card lines (PropertyDetailsBody.dc.html KPI row).
      monthLine: t.monthLine(monthName(curMonth, en), curMonth.getFullYear(), pctOf(curColl, curDue)),
      leftLine: curDue > curColl ? t.left(fmtKD(curDue - curColl)) : t.allIn,
      owedLine: ods.length ? t.tenantsUpTo(ods.length, Math.max(...ods.map((r) => r.late))) : t.none,
      occPct: String(pctOf(occupied, total)),
      occExtra: t.unitsOf(occupied, total),
      occLine: total > occupied ? t.vacUnits(total - occupied) : t.full,
      vacant: total - occupied,
    },
    rows,
    counts: { all: total, let: occupied, overdue: ods.length, vacant: total - occupied },
    rentTotal: fmtKD(rentTotal),
    overdue: ods
      .slice()
      .sort((a, b) => b.late - a.late)
      .map((r) => ({ id: r.id, tenant: r.tenant, where: `${r.unit} · ${r.where}`, note: r.sub, amount: fmtKD(r.owed) })),
    odSub: t.odSub(ods.length),
    hist: hist.map((h, j) => {
      const m = monthOf(h.month);
      const pct = Math.min(100, pctOf(num(h.collections), num(h.total_rents)));
      const amt = Math.round(num(h.collections)).toLocaleString("en-US");
      const label = m ? monthName(m, en, en ? "short" : "long") : h.month;
      return { key: h.month || j, pct, amt, label, last: j === hist.length - 1, aria: `${label}: ${amt} ${t.kd} (${pct}%)` };
    }),
    contracts,
    ctSub: t.ctSub(expired.length, soon.length),
  };
}

// Rows for the units filter: all, let (has a contract), paid, due, overdue,
// vacant. paid and due are let units without overdue rent: paid when nothing
// is pending on the contract, due otherwise.
export function filterRows(rows, key) {
  if (key === "let") return rows.filter((r) => r.k !== "vacant");
  if (key === "overdue" || key === "vacant") return rows.filter((r) => r.k === key);
  if (key === "paid") return rows.filter((r) => r.k === "let" && r.tone === "success");
  if (key === "due") return rows.filter((r) => r.k === "let" && r.tone === "warning");
  return rows;
}

// Payment type filter: all, flex (flexible payment) or fixed. Vacant units
// have no payment type, so they only show under "all".
export function filterPay(rows, key) {
  if (key === "flex") return rows.filter((r) => r.k !== "vacant" && r.flexible);
  if (key === "fixed") return rows.filter((r) => r.k !== "vacant" && !r.flexible);
  return rows;
}

// The units table's column filters (design: search by unit and tenant, then
// the payment type and status menus).
export function filterUnits(rows, { unit = "", tenant = "", pay = "all", status = "all" } = {}) {
  const u = unit.trim().toLowerCase();
  const tq = tenant.trim().toLowerCase();
  let out = filterPay(filterRows(rows, status), pay);
  if (u) out = out.filter((r) => `${r.unit} ${r.raw?.number ?? ""} ${r.raw?.number_ar ?? ""}`.toLowerCase().includes(u));
  if (tq) out = out.filter((r) => r.k !== "vacant" && String(r.tenant).toLowerCase().includes(tq));
  return out;
}
