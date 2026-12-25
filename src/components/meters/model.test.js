import { buildMeter, buildSummary, bulkPayload, filterMeters, meterPayload, rowErrors, serverErrors, serverRowError, sortMeters, usageWarn, validateMeter, editValues } from "./model";

const api = (o = {}) => ({
  id: 1,
  number: "W-20410",
  type: "water",
  water_unit: "cubic_meter",
  unit: { en: "m³", ar: "م³" },
  property: { id: 3, en: "Salmiya Tower", ar: "برج السالمية" },
  created_at: "2026-01-02T10:00:00Z",
  initial: { value: 100, date: "2026-01-02" },
  last: { value: 1520, date: "2026-11-20", usage: 40 },
  avg_per_day: 1.5,
  readings_count: 6,
  share_total: 100,
  links: [
    { id: 7, percentage: 60, contract: { id: 31, status: "ACTIVE", unit: { number: "4", type: "Flat", type_ar: "شقة" }, tenant: { en: "Fahad", ar: "فهد" } } },
    { id: 8, percentage: 40, contract: { id: 32, status: "ENDED", unit: { number: "2", type: "Flat", type_ar: "شقة" }, tenant: { en: "Ali", ar: "علي" } } },
  ],
  can_delete: false,
  ...o,
});

test("a meter: type, unit, last reading, links", () => {
  const m = buildMeter(api(), true);
  expect(m).toMatchObject({ no: "W-20410", type: "water", unitTxt: "m³", prop: "Salmiya Tower", share: 100, unitsTxt: "Flat 4 · Flat 2", readingsCount: 6 });
  expect(m.last).toEqual({ value: 1520, date: new Date(2026, 10, 20), usage: 40 });
  expect(m.links.map((l) => [l.unitTxt, l.share, l.status])).toEqual([["Flat 4", 60, "active"], ["Flat 2", 40, "expired"]]);
  expect(buildMeter(api({ type: "electric", water_unit: null }), false)).toMatchObject({ type: "electricity", prop: "برج السالمية" });
});

test("summary, filters and sorting", () => {
  const a = buildMeter(api(), true);
  const b = buildMeter(api({ id: 2, number: "E-1", type: "electric", water_unit: null, property: { id: 4, en: "Arc", ar: "" }, share_total: 90, last: null, links: [] }), true);
  expect(buildSummary([a, b])).toEqual({ total: 2, props: 2, water: 1, m3: 1, gal: 0, electricity: 1, off: 1 });
  expect(filterMeters([a, b], { n: "w 204" }).map((m) => m.id)).toEqual([1]);
  expect(filterMeters([a, b], { t: "electricity" }).map((m) => m.id)).toEqual([2]);
  expect(filterMeters([a, b], { p: "3" }).map((m) => m.id)).toEqual([1]);
  expect(filterMeters([a, b]).map((m) => m.id)).toEqual([2, 1]);
  expect(sortMeters([a, b], { key: "l", dir: "desc" }).map((m) => m.id)).toEqual([1, 2]);
  expect(filterMeters([a, b], { share: "off" }).map((m) => m.id)).toEqual([2]);
  expect(filterMeters([a, b], { qU: "flat 2" }).map((m) => m.id)).toEqual([1]);
  const today = new Date(2026, 0, 20);
  expect(filterMeters([a, b], { cr: "d30" }, today).map((m) => m.id)).toEqual([2, 1]);
  expect(filterMeters([a, b], { cr: "last" }, today)).toEqual([]);
  // No reading goes last, whichever way the date sort runs.
  expect(sortMeters([b, a], { key: "d", dir: "asc" }).map((m) => m.id)).toEqual([1, 2]);
});

test("edit: validation and payload", () => {
  const m = buildMeter(api(), true);
  const v = editValues(m);
  expect(v).toMatchObject({ no: "W-20410", type: "water", waterUnit: "cubic_meter", prop: "3", rows: [{ contract: "31", share: "60" }, { contract: "32", share: "40" }] });
  expect(validateMeter(v, true, { locked: true })).toEqual({});
  const bad = { ...v, no: " ", rows: [{ contract: "", share: "70" }, { contract: "32", share: "50" }] };
  expect(Object.keys(validateMeter(bad, true)).sort()).toEqual(["no", "total", "u0"]);
  expect(meterPayload(v, { locked: true })).toEqual({ contracts: [{ contract: 31, percentage: 60 }, { contract: 32, percentage: 40 }] });
  expect(meterPayload({ ...editValues(null), no: "E-9", type: "electricity", prop: "3", initial: "500", rows: [{ contract: "31", share: "100" }] })).toEqual({
    contracts: [{ contract: 31, percentage: 100 }], number: "E-9", type: "electric", water_unit: null, property: 3, initial_reading: 500,
  });
  expect(serverErrors({ number: "dup", "contracts.1": "x", locked: "y" })).toEqual({ no: "dup", u1: "x", locked: "y" });
});

test("bulk: row errors, unusual usage, payload, server messages", () => {
  const today = new Date(2026, 10, 30);
  const m = buildMeter(api(), true);
  expect(rowErrors({ meterId: "", reading: "", fee: "-1" }, null, true, today)).toEqual({ meter: "Meter is required", reading: "Reading is required", fee: "Municipality fee cannot be negative" });
  expect(rowErrors({ meterId: "1", reading: "1500", fee: "0" }, m, true, today).reading).toBe("The new reading must be greater than the last reading of 1,520.");
  expect(rowErrors({ meterId: "1", reading: "1530", fee: "0.750" }, m, true, today)).toEqual({});
  expect(rowErrors({ meterId: "1", reading: "1530", fee: "0" }, { ...m, share: 90 }, true, today).meter).toMatch(/don't add up to 100/);
  expect(rowErrors({ meterId: "1", reading: "1530", fee: "0" }, { ...m, last: { ...m.last, date: today } }, true, today).meter).toBe("There's a new reading for this meter already.");
  // 10 days at 1.5 a day = 15 expected.
  expect(usageWarn(m, "1535", today, true)).toBeNull();
  expect(usageWarn(m, "1600", today, true)).toMatch(/^Usage looks high: 80 m³ in 10 days, about 5.3×/);
  expect(usageWarn(m, "1522", today, true)).toMatch(/^Usage looks low/);
  expect(bulkPayload([{ meterId: "1", reading: "1530", fee: "0.75" }])).toEqual([{ meter_id: 1, reading: "1530", municipality_fee: "0.750" }]);
  expect(serverRowError("The new reading date 2026-11-30 must be after the last reading date 2026-11-30.", true)).toBe("There's a new reading for this meter already.");
  expect(serverRowError("The new reading 5 must be greater than the last reading 1520.", false)).toBe("يجب أن تكون القراءة الجديدة أكبر من آخر قراءة وهي 1,520.");
});
