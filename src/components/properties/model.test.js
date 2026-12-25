import { buildProperties, pctColor } from "./model";

const now = new Date(2026, 10, 15); // November 2026

const coll = (over = {}) => ({
  id: 1,
  name: "Sharq 22",
  address: "Behind Al Hamra Tower",
  number_of_units: 15,
  vacancies: 3,
  total_rents: "9600.000",
  last_year_collections: [
    { month: "11/26", collections: 7008, total_rents: 9600 },
    { month: "10/26", collections: 9936, total_rents: 10350 },
  ],
  ...over,
});

test("row figures come from the current and previous month", () => {
  const vm = buildProperties({
    collections: [coll({ area: { id: 1, name: "Sharq", name_ar: "شرق" } })],
    en: true,
    now,
  });
  const r = vm.rows[0];
  expect(r.area).toBe("Sharq · Behind Al Hamra Tower");
  expect(r.occupied).toBe(12);
  expect(r.occPct).toBe(80);
  expect(r.vacantTxt).toBe("3 vacant");
  expect(r.rentTxt).toBe("9,600.000");
  expect(r.rentDelta).toBe("−750.000 vs October");
  expect(r.pct).toBe(73);
  expect(r.pctColor).toBe("var(--warning)");
  expect(r.prevTxt).toBe("October 96%");
  // Nothing overdue: the unpaid part of this month is due, not late.
  expect(r.owed).toBeCloseTo(2592);
  expect(r.owedSub).toBe("Due · not overdue");
  expect(r.tone).toBe("warning");
});

test("overdue rent comes per property from the backend", () => {
  const vm = buildProperties({
    collections: [
      coll({ overdue_rent_count: 2, overdue_rent_amount: "1450.000" }),
      coll({ id: 2, name: "Khaitan 13", vacancies: 0, overdue_rent_count: 0, overdue_rent_amount: "0.000" }),
    ],
    en: false,
    now,
  });
  const sharq = vm.rows.find((r) => r.id === 1);
  const khaitan = vm.rows.find((r) => r.id === 2);
  expect(sharq.overdueN).toBe(2);
  expect(sharq.owedTxt).toBe("1,450.000");
  expect(sharq.owedSub).toBe("فاتورتان متأخرتان");
  expect(sharq.tone).toBe("danger");
  expect(sharq.status).toBe("متأخر");
  expect(khaitan.overdueN).toBe(0);
  expect(khaitan.vacantTxt).toBe("إشغال كامل");
  expect(vm.stats.overdue.value).toBe("1,450.000");
  expect(vm.stats.overdue.dir).toBe("down");
});

test("a property with an expiring contract and nothing late is flagged", () => {
  const paid = [{ collections: 500, total_rents: 500 }, { collections: 500, total_rents: 500 }];
  const vm = buildProperties({
    collections: [coll({ last_year_collections: paid, expiring_contracts: 1 })],
    en: true,
    now,
  });
  expect(vm.rows[0].tone).toBe("info");
  expect(vm.rows[0].rentDelta).toBe("No change");
  expect(vm.rows[0].owedTxt).toBe("—");
  expect(vm.rows[0].owedSub).toBe("None");
});

test("name, address and area follow the page language", () => {
  const row = coll({
    name_ar: "شرق ٢٢",
    address_ar: "خلف برج الحمرا",
    area: { id: 1, name: "Sharq", name_ar: "شرق" },
  });
  const ar = buildProperties({ collections: [row], en: false, now }).rows[0];
  expect(ar.name).toBe("شرق ٢٢");
  expect(ar.area).toBe("شرق · خلف برج الحمرا");
  const en = buildProperties({ collections: [row], en: true, now }).rows[0];
  expect(en.name).toBe("Sharq 22");
  expect(en.area).toBe("Sharq · Behind Al Hamra Tower");
});

test("a missing translation falls back to the other language", () => {
  const row = coll({ name: "", name_ar: "شرق ٢٢", address: "", address_ar: "", area: { name: "Sharq", name_ar: "" } });
  expect(buildProperties({ collections: [row], en: true, now }).rows[0].name).toBe("شرق ٢٢");
  const ar = buildProperties({ collections: [coll({ area: { name: "Sharq", name_ar: "" } })], en: false, now }).rows[0];
  expect(ar.name).toBe("Sharq 22");
  expect(ar.area).toBe("Sharq · Behind Al Hamra Tower");
  expect(buildProperties({ collections: [row], en: false, now }).rows[0].area).toBe("Sharq");
});

test("rows sort by weakest collection and totals add up", () => {
  const vm = buildProperties({
    collections: [
      coll({ id: 1, last_year_collections: [{ collections: 900, total_rents: 1000 }] }),
      coll({ id: 2, number_of_units: 5, vacancies: 1, total_rents: 400, last_year_collections: [{ collections: 100, total_rents: 400 }] }),
    ],
    en: true,
    now,
  });
  expect(vm.rows.map((r) => r.id)).toEqual([2, 1]);
  expect(vm.total.units).toBe(20);
  expect(vm.total.occupied).toBe(16);
  expect(vm.total.coll).toBe("1,000.000");
  expect(vm.total.pct).toBe(71);
  expect(vm.total.owed).toBe("400.000");
  expect(vm.stats.occupancy.value).toBe("80");
  expect(vm.stats.occupancy.unit).toBe("%");
  expect(vm.stats.occupancy.extra).toBe("16/20 units");
  expect(vm.stats.occupancy.delta).toBe("4 vacant units");
  expect(vm.sub).toBe("2 properties · 20 units");
  expect(vm.collHeader).toBe("November collection");
});

test("collection colour bands", () => {
  expect(pctColor(95)).toBe("var(--success)");
  expect(pctColor(80)).toBe("var(--text-strong)");
  expect(pctColor(65)).toBe("var(--warning)");
  expect(pctColor(10)).toBe("var(--error)");
});

test("the Property search narrows the rows and the totals row, not the stat cards", () => {
  const collections = [
    coll({ id: 1, name: "Sharq 22", name_ar: "شرق 22", area: { name: "Sharq", name_ar: "شرق" } }),
    coll({ id: 2, name: "Shuwaikh 8", name_ar: "الشويخ 8", number_of_units: 5, vacancies: 0, total_rents: "3500.000",
      last_year_collections: [{ collections: 3500, total_rents: 3500 }, {}] }),
  ];
  const all = buildProperties({ collections, en: true, now });
  const vm = buildProperties({ collections, en: true, now, query: "  الشويخ " });
  expect(vm.rows.map((r) => r.id)).toEqual([2]);
  expect(vm.allRows).toHaveLength(2);
  expect(vm.allCount).toBe(2);
  expect(vm.total.label).toBe("Total · 1 property");
  expect(vm.total.units).toBe(5);
  expect(vm.total.rent).toBe("3,500.000");
  expect(vm.total.pct).toBe(100);
  expect(vm.stats).toEqual(all.stats);
  expect(vm.sub).toBe(all.sub);
  // Area, status (either language) and no match.
  expect(buildProperties({ collections, en: true, now, query: "sharq" }).rows.map((r) => r.id)).toEqual([1]);
  expect(buildProperties({ collections, en: false, now, query: "منتظم" }).rows.map((r) => r.id)).toEqual([2]);
  expect(buildProperties({ collections, en: true, now, query: "nothing" }).rows).toEqual([]);
});
