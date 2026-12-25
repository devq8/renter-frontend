// Contracts list: turns /api/contracts/ rows into what the page shows, following
// ../mullak_frontend_web/src/design/mullak/ContractsBody.dc.html (its renderVals). Pure functions,
// unit-tested.
import dayjs from "dayjs";
import { fmtMobile } from "../payments/model";

const DAY = 86400000;

export const kd = (n) =>
  Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 });

// The design's amt(): "KD 700.000" in English, "700.000 د.ك" in Arabic.
export const amt = (n, en) => (en ? `KD ${kd(n)}` : `${kd(n)} د.ك`);

export const ST = {
  active: { ar: "ساري", en: "Active", tone: "success" },
  expiring: { ar: "ينتهي قريباً", en: "Expiring soon", tone: "warning" },
  expired: { ar: "منتهي الصلاحية", en: "Expired", tone: "neutral" },
  ended: { ar: "منتهي", en: "Ended", tone: "neutral" },
  blocked: { ar: "محظور", en: "Blocked", tone: "danger" },
};
export const ST_ORDER = ["active", "expiring", "blocked", "expired", "ended"];

const p = (v, s, pl) => `${v} ${v === 1 ? s : pl}`;
const arMo = (v) => (v === 1 ? "شهر" : v === 2 ? "شهران" : v <= 10 ? `${v} أشهر` : `${v} شهراً`);
const arYr = (v) => (v === 1 ? "سنة" : v === 2 ? "سنتان" : v <= 10 ? `${v} سنوات` : `${v} سنة`);
const arMo2 = (v) => (v === 1 ? "شهر" : v === 2 ? "شهرين" : v <= 10 ? `${v} أشهر` : `${v} شهراً`);
const arYr2 = (v) => (v === 1 ? "سنة" : v === 2 ? "سنتين" : v <= 10 ? `${v} سنوات` : `${v} سنة`);

// The design's wording (t.left / t.since / t.showing …), English and Arabic.
export function texts(en) {
  return en
    ? {
        kd: "KD",
        left: (n) => {
          if (n <= 99) return `${p(n, "day", "days")} left`;
          const y = Math.floor(n / 365), m = Math.round((n - y * 365) / 30.4);
          if (!y) return `${p(Math.max(1, m), "month", "months")} left`;
          return `${p(y, "year", "years")}${m ? ` ${p(m, "month", "months")}` : ""} left`;
        },
        since: (n) => {
          if (n < 30) return `Since ${p(Math.max(1, n), "day", "days")}`;
          const y = Math.floor(n / 365), m = Math.round((n - y * 365) / 30.4);
          if (!y) return `Since ${p(Math.max(1, m), "month", "months")}`;
          return `Since ${p(y, "year", "years")}${m ? ` ${p(m, "month", "months")}` : ""}`;
        },
        noDisc: "No discount",
        disc: (n) => `After KD ${n} discount`,
        od1: "1 overdue invoice",
        odN: (n) => `${n} overdue invoices`,
        none: "None",
        unit: (u) => `Unit ${u}`,
        flex: "Flexible",
        fixed: "Fixed",
        showing: (a, b) => `Showing ${a} of ${b}${b === 1 ? " contract" : " contracts"}`,
        of: (n) => `of ${n} contracts`,
        s1d: (n) => `${n} expiring within 60 days`,
        s2d: (n) => `Net of discounts · ${n} contracts`,
        s3d: (c, i) => `${i} invoices · ${c} contracts`,
        s4u: "contracts",
        s4d: "Review for renewal",
      }
    : {
        kd: "د.ك",
        left: (n) => {
          if (n <= 99) return "متبقٍ " + (n === 1 ? "يوم واحد" : n === 2 ? "يومان" : n <= 10 ? `${n} أيام` : `${n} يوماً`);
          const y = Math.floor(n / 365), m = Math.round((n - y * 365) / 30.4);
          if (!y) return "متبقٍ " + arMo(Math.max(1, m));
          return "متبقٍ " + arYr(y) + (m ? " و" + arMo(m) : "");
        },
        since: (n) => {
          if (n < 30) return "منذ " + (n <= 1 ? "يوم" : n === 2 ? "يومين" : n <= 10 ? `${n} أيام` : `${n} يوماً`);
          const y = Math.floor(n / 365), m = Math.round((n - y * 365) / 30.4);
          if (!y) return "منذ " + arMo2(Math.max(1, m));
          return "منذ " + arYr2(y) + (m ? " و" + arMo2(m) : "");
        },
        noDisc: "بدون خصم",
        disc: (n) => `بعد خصم ${n} د.ك`,
        od1: "فاتورة متأخرة",
        odN: (n) => `${n} فواتير متأخرة`,
        none: "لا يوجد",
        unit: (u) => `وحدة ${u}`,
        flex: "مرن",
        fixed: "ثابت",
        showing: (a, b) => `عرض ${a} من ${b} عقد`,
        of: (n) => `من ${n} عقد`,
        s1d: (n) => `${n} تنتهي خلال 60 يوماً`,
        s2d: (n) => `بعد الخصم · ${n} عقود`,
        s3d: (c, i) => `${i} فواتير · ${c} عقود`,
        s4u: "عقود",
        s4d: "بحاجة إلى مراجعة التجديد",
      };
}

const startOfDay = (d) => dayjs(d).startOf("day").valueOf();

// Backend status first (BLOCKED / ENDED / EXPIRED); an ACTIVE contract is
// "expired" once its end date has passed and "expiring" within 60 days of it.
export function contractStatus(c, today = dayjs()) {
  const s = String(c.status || "").toUpperCase();
  if (s === "BLOCKED") return "blocked";
  if (s === "ENDED") return "ended";
  if (s === "EXPIRED") return "expired";
  const left = Math.round((startOfDay(c.end_date) - startOfDay(today)) / DAY);
  if (left < 0) return "expired";
  if (left <= 60) return "expiring";
  return "active";
}

export const inForce = (r) => ["active", "expiring", "blocked"].includes(r.status);

export function buildRow(c, en, today = dayjs()) {
  const t = texts(en);
  const user = c.tenant?.user || {};
  const tenant =
    (en ? user.english_name || c.party_name_en : user.arabic_name || c.party_name_ar || user.english_name) ||
    user.english_name ||
    c.party_name_en ||
    "—";
  const unit = c.unit || {};
  const prop = unit.property_fk || {};
  const ut = unit.unit_type || {};
  const unitNo = (en ? unit.number : unit.number_ar || unit.number) || "";
  const status = contractStatus(c, today);
  const now = startOfDay(today);
  const start = startOfDay(c.start_date);
  const end = startOfDay(c.end_date);
  // An ended contract stops at the move-out day (End contract sets it).
  const stop = status === "ended" && c.move_out_date ? startOfDay(c.move_out_date) : end;
  const left = Math.round((stop - now) / DAY);
  const upTo = status === "ended" ? Math.min(now, stop) : now;
  const elapsed = end > start ? Math.max(0, Math.min(100, Math.round(((upTo - start) / (end - start)) * 100))) : 100;
  const disc = Number(c.rent_discount || 0);
  const net = Math.max(0, Number(c.rent || 0) - disc);
  const owed = Number(c.total_overdue_amount || 0);
  const owedN = Number(c.total_overdue_invoices ?? (owed > 0 ? NaN : 0));
  const st = ST[status];
  return {
    id: c.id,
    no: String(c.id),
    href: `/contracts/${c.id}`,
    tenant,
    tenantEn: user.english_name || c.party_name_en || "",
    tenantAr: user.arabic_name || c.party_name_ar || "",
    phone: fmtMobile(user.mobile),
    phoneRaw: String(user.mobile || ""),
    pid: prop.id != null ? String(prop.id) : "",
    prop: (en ? prop.name || prop.name_ar : prop.name_ar || prop.name) || "—",
    unitNo,
    unitTxt: unitNo ? t.unit(unitNo) : "",
    typeTxt: (en ? ut.name || ut.name_ar : ut.name_ar || ut.name) || "",
    flex: !!c.flexible,
    payTxt: c.flexible ? t.flex : t.fixed,
    status,
    stLabel: st[en ? "en" : "ar"],
    tone: st.tone,
    stC: st.tone === "success" ? "var(--success)" : st.tone === "warning" ? "#9A6A14" : st.tone === "danger" ? "var(--error)" : "var(--text-muted)",
    startTxt: dayjs(c.start_date).format("DD/MM/YYYY"),
    endTxt: dayjs(c.end_date).format("DD/MM/YYYY"),
    elapsed,
    barC:
      status === "blocked"
        ? "var(--error)"
        : status === "expiring"
        ? "var(--warning)"
        : status === "expired" || status === "ended"
        ? "var(--border-strong)"
        : "var(--raisin-black)",
    left,
    leftTxt: status === "ended" || left < 0 ? t.since(Math.max(0, -left)) : t.left(left),
    leftC: status === "expiring" ? "#9A6A14" : "var(--text-muted)",
    net,
    netTxt: kd(net),
    netAmt: amt(net, en),
    disc,
    discTxt: disc ? t.disc(kd(disc)) : t.noDisc,
    owed,
    owedN: Number.isNaN(owedN) ? null : owedN,
    owedTxt: owed ? kd(owed) : "—",
    owedAmt: owed ? amt(owed, en) : "—",
    owedCur: owed ? t.kd : "",
    owedC: owed ? "var(--error)" : "var(--text-muted)",
    // Until the backend sends total_overdue_invoices the count is unknown.
    owedSub: owed ? (Number.isNaN(owedN) ? "" : owedN === 1 ? t.od1 : t.odN(owedN)) : t.none,
  };
}

// Design order: property, then unit number.
export function sortRows(rows, en) {
  const coll = new Intl.Collator(en ? "en" : "ar", { numeric: true });
  return rows.slice().sort((a, b) => coll.compare(a.prop, b.prop) || coll.compare(a.unitNo, b.unitNo) || b.id - a.id);
}

export const EMPTY_FILTERS = { q: "", qNo: "", qTen: "", tab: "all", prop: "all", hSt: "all", hPay: "all", hOw: "all", hSort: "none" };

// Phone filter "status" (design tabs F).
export const TABS = {
  all: () => true,
  active: (r) => r.status === "active" || r.status === "expiring",
  exp: (r) => r.status === "expiring",
  owed: (r) => r.owed > 0,
  ended: (r) => r.status === "expired" || r.status === "ended",
  blocked: (r) => r.status === "blocked",
};

const has = (v, q) => String(v || "").toLowerCase().includes(q);

export function filterRows(all, f, en) {
  const q = f.q.trim().toLowerCase();
  const qNo = f.qNo.trim().toLowerCase();
  const qTen = f.qTen.trim().toLowerCase();
  const digits = (s) => s.replace(/\D/g, "");
  const phoneHit = (r, needle) => digits(needle) && digits(r.phoneRaw).includes(digits(needle));
  let list = all
    .filter(TABS[f.tab] || TABS.all)
    .filter((r) => f.prop === "all" || r.pid === f.prop)
    .filter((r) => !q || [r.tenantAr, r.tenantEn, r.no, r.unitNo, r.prop].some((v) => has(v, q)) || phoneHit(r, q))
    .filter((r) => !qNo || has(r.no, qNo))
    .filter((r) => !qTen || [r.tenantAr, r.tenantEn].some((v) => has(v, qTen)) || phoneHit(r, qTen))
    .filter((r) => f.hSt === "all" || r.status === f.hSt)
    .filter((r) => f.hPay === "all" || (f.hPay === "flex" ? r.flex : !r.flex))
    .filter((r) => f.hOw === "all" || (f.hOw === "yes" ? r.owed > 0 : r.owed === 0));
  list = sortRows(list, en);
  if (f.hSort !== "none") list.sort((a, b) => (f.hSort === "desc" ? b.owed - a.owed : a.owed - b.owed));
  return list;
}

// The four stat cards (design `s`).
export function buildStats(all, en) {
  const t = texts(en);
  const inF = all.filter(inForce);
  const exp = all.filter(TABS.exp);
  const owedC = all.filter(TABS.owed);
  const invN = owedC.reduce((a, r) => a + (r.owedN || 0), 0);
  const countKnown = owedC.every((r) => r.owedN != null);
  return {
    active: String(inF.length),
    activeU: t.of(all.length),
    activeD: t.s1d(exp.length),
    rent: kd(inF.reduce((a, r) => a + r.net, 0)),
    rentD: t.s2d(inF.length),
    owed: kd(owedC.reduce((a, r) => a + r.owed, 0)),
    owedD: countKnown ? t.s3d(owedC.length, invN) : null,
    exp: String(exp.length),
    expU: t.s4u,
    expD: t.s4d,
  };
}

// Footer totals for the rows on screen.
export function shownTotals(rows) {
  const rent = rows.reduce((a, r) => a + (inForce(r) ? r.net : 0), 0);
  const owed = rows.reduce((a, r) => a + r.owed, 0);
  return {
    rent: kd(rent),
    owed: kd(owed),
    rentN: rent,
    owedN: owed,
    owedC: rows.some((r) => r.owed > 0) ? "var(--error)" : "var(--text-strong)",
  };
}
