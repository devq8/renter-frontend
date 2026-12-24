// Meters pages: turns /api/meters/all/ and /api/meters/<id>/ into what the list,
// the details page, the edit window and bulk readings show. Pure, tested in
// model.test.js. Design: ../mullak_frontend_web/src/design/mullak/MetersBody.dc.html, MeterDetailsBody.dc.html.
//
// A meter is split between the contracts on it (shares per contract, decided
// 2026-12-09); a reading bills each linked contract its share, and the backend
// saves a reading only when the shares add up to 100 %.
import { fmtDate, fmtKD, parseDay } from "../invoices/model";

const num = (v) => Number(v) || 0;
const pick = (en, english, arabic) => (en ? english || arabic : arabic || english) || "";
const DAY = 86400000;

// 12,345 or 1,234.5: readings are whole numbers, averages may not be.
export const fN = (n) => Number(n).toLocaleString("en-US", { maximumFractionDigits: 3 });
export const fA = (x) => fN(+x.toFixed(x < 10 ? 2 : x < 100 ? 1 : 0));

export const WATER_UNITS = [
  ["cubic_meter", "Cubic meters (m³)", "متر مكعب (م³)"],
  ["imperial_gallon", "Imperial gallons (gal)", "غالون إمبراطوري (غالون)"],
];

export function unitLabel(u, en) {
  if (!u) return "";
  const kind = pick(en, u.type, u.type_ar);
  return [kind, u.number].filter(Boolean).join(" ") || (en ? `Unit ${u.number}` : `وحدة ${u.number}`);
}

const STATUS = { ACTIVE: "active", BLOCKED: "active", EXPIRED: "expired", ENDED: "expired" };

export function buildLink(l, en) {
  const c = l.contract || {};
  return {
    id: l.id,
    contractId: c.id,
    share: num(l.percentage),
    unitTxt: unitLabel(c.unit, en),
    unitNo: c.unit?.number || "",
    tenant: pick(en, c.tenant?.en, c.tenant?.ar),
    status: STATUS[c.status] || "expired",
  };
}

// One meter (a row of /api/meters/all/, or the details).
export function buildMeter(m, en) {
  const links = (m.links || []).map((l) => buildLink(l, en));
  const units = links.map((l) => l.unitTxt);
  const last = m.last ? { value: num(m.last.value), date: parseDay(m.last.date), usage: m.last.usage == null ? null : num(m.last.usage) } : null;
  return {
    id: m.id,
    no: m.number,
    type: m.type === "electric" ? "electricity" : "water",
    apiType: m.type,
    waterUnit: m.water_unit || "",
    unitTxt: pick(en, m.unit?.en, m.unit?.ar),
    propId: m.property?.id ?? null,
    prop: pick(en, m.property?.en, m.property?.ar) || "—",
    created: parseDay(m.created_at),
    initial: { value: num(m.initial?.value), date: parseDay(m.initial?.date) },
    last,
    avg: m.avg_per_day == null ? null : num(m.avg_per_day),
    readingsCount: num(m.readings_count),
    share: num(m.share_total),
    links,
    unitsTxt: units.join(" · "),
    canDelete: !!m.can_delete,
    search: String(m.number || "").toLowerCase().replace(/[\s-]/g, ""),
  };
}

// The list's cards.
export function buildSummary(rows) {
  const water = rows.filter((m) => m.type === "water");
  return {
    total: rows.length,
    props: new Set(rows.map((m) => m.propId)).size,
    water: water.length,
    m3: water.filter((m) => m.waterUnit === "cubic_meter").length,
    gal: water.filter((m) => m.waterUnit === "imperial_gallon").length,
    electricity: rows.length - water.length,
    off: rows.filter((m) => m.share !== 100).length,
  };
}

const plain = (s) => String(s || "").trim().toLowerCase().replace(/[\s-]/g, "");

// Created-date periods of the list's "Created" header (design crOpts).
export function inPeriod(d, k, today = new Date()) {
  if (!k || k === "all") return true;
  if (!d) return false;
  if (k === "d30") return today - d <= 30 * DAY;
  if (k === "year") return d.getFullYear() === today.getFullYear();
  if (k === "last") return d.getFullYear() === today.getFullYear() - 1;
  return true;
}

// Filters (n: meter number, t: type, p: property, qU: unit, share: ok | off,
// cr: created period) then the design's order: property, first unit number,
// meter number.
export function filterMeters(rows, f = {}, today = new Date()) {
  const n = plain(f.n);
  const qU = String(f.qU || "").trim().toLowerCase();
  const firstUnit = (m) => (m.links.length ? Math.min(...m.links.map((l) => Number(l.unitNo) || Infinity)) : Infinity);
  return rows
    .filter(
      (m) =>
        (!n || m.search.includes(n)) &&
        (!f.t || m.type === f.t) &&
        (!f.p || String(m.propId) === String(f.p)) &&
        (!qU || m.links.some((l) => `${l.unitNo} ${l.unitTxt}`.toLowerCase().includes(qU))) &&
        (!f.share || (f.share === "ok" ? m.share === 100 : m.share !== 100)) &&
        inPeriod(m.created, f.cr, today),
    )
    .sort((a, b) => a.prop.localeCompare(b.prop) || firstUnit(a) - firstUnit(b) || a.no.localeCompare(b.no));
}

// sort: { key: l (last reading) | d (last reading date) | s (share) | c (created), dir }.
// Meters with no reading go last when sorting by date.
export function sortMeters(rows, sort) {
  const key = { l: (m) => (m.last ? m.last.value : -1), d: (m) => (m.last ? m.last.date.getTime() : null), s: (m) => m.share, c: (m) => (m.created ? m.created.getTime() : 0) }[sort?.key];
  if (!key) return rows;
  const k = sort.dir === "asc" ? 1 : -1;
  return rows.slice().sort((a, b) => {
    const x = key(a);
    const y = key(b);
    if (x == null || y == null) return x == null && y == null ? 0 : x == null ? 1 : -1;
    return (x - y) * k;
  });
}

// ---------- Details ----------

export function buildReadings(list) {
  return (list || []).map((r) => ({
    id: r.id,
    date: parseDay(r.date),
    value: num(r.value),
    usage: r.usage == null ? null : num(r.usage),
    fee: num(r.fee),
    photo: r.photo || "",
    invoices: r.invoices || [],
  }));
}

const INV_STATUS = { Paid: "paid", Overdue: "overdue", Upcoming: "pending", Cancelled: "cancelled" };

export function buildMeterInvoices(list, en) {
  return (list || []).map((v) => ({
    id: v.id,
    no: String(v.id),
    tenant: pick(en, v.contract?.tenant?.en, v.contract?.tenant?.ar) || "—",
    unitTxt: unitLabel(v.contract?.unit, en),
    period: [parseDay(v.from), parseDay(v.to)],
    amount: num(v.amount),
    status: INV_STATUS[v.status] || "due",
  }));
}

export const periodTxt = ([a, b], en) => (en ? `${fmtDate(a, en)} – ${fmtDate(b, en)}` : `${fmtDate(a, en)} إلى ${fmtDate(b, en)}`);

// ---------- Add / edit (edit.jsx) ----------

export function editValues(m) {
  if (!m)
    return { no: "", type: "water", waterUnit: "cubic_meter", prop: "", initial: "0", rows: [{ contract: "", share: "100" }] };
  return {
    no: m.no,
    type: m.type,
    waterUnit: m.waterUnit || "cubic_meter",
    prop: String(m.propId ?? ""),
    initial: String(m.initial.value),
    rows: m.links.length ? m.links.map((l) => ({ contract: String(l.contractId), share: String(l.share) })) : [{ contract: "", share: "100" }],
  };
}

export const shareTotal = (rows) => rows.reduce((s, r) => s + (parseFloat(r.share) || 0), 0);

export function validateMeter(v, en, { locked } = {}) {
  const t = (ar, english) => (en ? english : ar);
  const e = {};
  if (!v.no.trim()) e.no = t("رقم العداد مطلوب", "Meter number is required");
  if (!v.prop) e.prop = t("اختر العقار", "Choose the property");
  if (!locked && !/^\d+$/.test(String(v.initial).trim())) e.initial = t("أدخل رقماً صحيحاً", "Enter a whole number");
  v.rows.forEach((r, i) => {
    if (!r.contract) e[`u${i}`] = t("الوحدة مطلوبة", "Unit is required");
    const n = parseFloat(r.share);
    if (r.share === "" || isNaN(n)) e[`s${i}`] = t("الحصة مطلوبة", "Share is required");
    else if (n <= 0 || n > 100 || !Number.isInteger(n)) e[`s${i}`] = t("أدخل رقماً صحيحاً من 1 إلى 100", "Enter a whole number from 1 to 100");
  });
  if (shareTotal(v.rows) > 100) e.total = t("مجموع الحصص أكثر من 100 %", "The shares add up to more than 100 %");
  return e;
}

export function meterPayload(v, { locked } = {}) {
  const body = { contracts: v.rows.map((r) => ({ contract: Number(r.contract), percentage: Number(r.share) })) };
  if (locked) return body;
  return {
    ...body,
    number: v.no.trim(),
    type: v.type === "electricity" ? "electric" : "water",
    water_unit: v.type === "water" ? v.waterUnit : null,
    property: Number(v.prop),
    initial_reading: Number(v.initial),
  };
}

// The backend's field errors ({ number: "..." }) mapped to the form's keys.
export function serverErrors(errors = {}) {
  const map = { number: "no", property: "prop", initial_reading: "initial", water_unit: "waterUnit", type: "type", contracts: "total", locked: "locked" };
  const out = {};
  Object.entries(errors).forEach(([k, msg]) => {
    const m = k.match(/^contracts\.(\d+)$/);
    out[m ? `u${m[1]}` : map[k] || k] = msg;
  });
  return out;
}

// ---------- Bulk readings (bulk.jsx) ----------

// Usage looks unusual against the meter's average for the days since its last reading.
export function usageWarn(m, reading, today, en) {
  const v = parseFloat(reading);
  if (!m || !m.last || m.avg == null || isNaN(v) || v <= m.last.value) return null;
  const days = Math.round((today - m.last.date) / DAY);
  if (days < 1) return null;
  const use = v - m.last.value;
  const exp = m.avg * days;
  if (!exp) return null;
  const k = use / exp;
  if (k <= 1.5 && k >= 0.5) return null;
  const u = m.unitTxt;
  const U = fN(Math.round(use));
  const E = fN(Math.round(exp));
  const K = fN(+k.toFixed(1));
  const D = en ? `${days} day${days === 1 ? "" : "s"}` : days === 1 ? "يوم واحد" : days === 2 ? "يومين" : days <= 10 ? `${days} أيام` : `${days} يوماً`;
  return k > 1.5
    ? en
      ? `Usage looks high: ${U} ${u} in ${D}, about ${K}× the usual ${E} ${u} for this period. Check the reading before saving.`
      : `الاستهلاك أعلى من المعتاد: ${U} ${u} خلال ${D}، أي نحو ${K} ضعف المعتاد (${E} ${u}) لهذه الفترة. تحقق من القراءة قبل الحفظ.`
    : en
      ? `Usage looks low: ${U} ${u} in ${D}, while the usual for this period is about ${E} ${u}. Check the reading before saving.`
      : `الاستهلاك أقل من المعتاد: ${U} ${u} خلال ${D}، بينما المعتاد لهذه الفترة نحو ${E} ${u}. تحقق من القراءة قبل الحفظ.`;
}

export const sameDay = (a, b) => !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

// A row's own errors: meter, reading (whole number above the last), fee (not negative).
export function rowErrors(row, m, en, today) {
  const t = (ar, english) => (en ? english : ar);
  const e = {};
  if (!row.meterId) e.meter = t("العداد مطلوب", "Meter is required");
  else if (m && m.share !== 100) e.meter = t("مجموع حصص هذا العداد لا يساوي 100 %، لذا لا يمكن حفظ قراءته.", "This meter's shares don't add up to 100 %, so its reading can't be saved.");
  else if (m && m.last && sameDay(m.last.date, today)) e.meter = t("توجد قراءة جديدة لهذا العداد بالفعل.", "There's a new reading for this meter already.");
  if (row.reading.trim() === "") e.reading = t("القراءة مطلوبة", "Reading is required");
  else if (!/^\d+$/.test(row.reading.trim())) e.reading = t("أدخل القراءة كرقم صحيح", "Enter the reading as a whole number");
  else if (m && Number(row.reading) <= (m.last ? m.last.value : m.initial.value))
    e.reading = t(`يجب أن تكون القراءة الجديدة أكبر من آخر قراءة وهي ${fN(m.last ? m.last.value : m.initial.value)}.`, `The new reading must be greater than the last reading of ${fN(m.last ? m.last.value : m.initial.value)}.`);
  const f = parseFloat(row.fee);
  if (row.fee.trim() !== "" && (isNaN(f) || f < 0)) e.fee = t("لا يمكن أن تكون رسوم البلدية سالبة", "Municipality fee cannot be negative");
  return e;
}

export function bulkPayload(rows) {
  return rows.map((r) => ({ meter_id: Number(r.meterId), reading: String(Number(r.reading)), municipality_fee: fmtKD(parseFloat(r.fee) || 0).replace(/,/g, "") }));
}

// The backend's per-row message, in the page's language when we know it.
export function serverRowError(msg, en) {
  const t = (ar, english) => (en ? english : ar);
  const s = String(msg || "");
  if (/reading date .* must be after/i.test(s)) return t("توجد قراءة جديدة لهذا العداد بالفعل.", "There's a new reading for this meter already.");
  const last = s.match(/must be greater than the last reading (\d+)/i);
  if (last) return t(`يجب أن تكون القراءة الجديدة أكبر من آخر قراءة وهي ${fN(last[1])}.`, `The new reading must be greater than the last reading of ${fN(last[1])}.`);
  if (/equal to 100%/i.test(s)) return t("مجموع حصص هذا العداد لا يساوي 100 %، لذا لا يمكن حفظ قراءته.", "This meter's shares don't add up to 100 %, so its reading can't be saved.");
  if (/associated with a contract/i.test(s)) return t("هذا العداد غير مربوط بأي عقد.", "This meter isn't linked to any contract.");
  return s || t("تعذّر حفظ هذه القراءة.", "This reading couldn't be saved.");
}
