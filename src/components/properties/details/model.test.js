import { buildPropertyDetails, filterRows, filterUnits, daysBetween, parseDate } from "./model";

const NOW = new Date(2026, 10, 30); // 30 Nov 2026

const contract = (id, over = {}) => ({
  id,
  tenant: { user: { english_name: `Tenant ${id}`, arabic_name: `مستأجر ${id}` } },
  rent: "300.000",
  total_pending_amount: "0.000",
  flexible: false,
  end_date: "2027-06-30",
  ...over,
});

const unit = (id, number, c = null, over = {}) => ({
  id,
  number,
  floor: { id: 1, name: "1st floor", name_ar: "الأول", short_name: "1" },
  unit_type: { id: 2, name: "Apartment", name_ar: "شقة" },
  area: 120,
  vacant: !c,
  active_contract: c,
  ...over,
});

const property = {
  id: 7,
  name: "Sharq 22",
  name_ar: "شرق ٢٢",
  area: { id: 1, name: "Sharq", name_ar: "شرق" },
  address: "Behind Al Hamra",
  address_ar: "خلف برج الحمرا",
  owner_name: ["Khaled"],
  owner_name_ar: ["خالد"],
  PACI: "12345678",
  property_type: "commercial",
  units: [{ id: 1, number_ar: "١٠١" }],
  last_year_collections: [
    { month: "11/26", collections: 450, total_rents: 600 },
    { month: "10/26", collections: 600, total_rents: 600 },
    { month: "9/26", collections: 0, total_rents: 0 },
  ],
};

const units = [
  unit(1, "101", contract(11)),
  unit(2, "102", contract(12, { total_pending_amount: "300.000" })),
  unit(3, "103"),
  unit(4, "104", contract(14, { end_date: "2026-12-20", flexible: true })),
];

const overdue = [
  { invoice_type: "Rent", due_date: "2026-11-21", total_due: "300.000", contract: { unit: { id: 2 } } },
  { invoice_type: "Rent", due_date: "2026-10-21", total_due: "300.000", contract: { unit: { id: 2 } } },
  { invoice_type: "Water Consumption", due_date: "2026-10-01", total_due: "9.000", contract: { unit: { id: 1 } } },
];

describe("buildPropertyDetails", () => {
  const vm = buildPropertyDetails({ property, units, overdue, en: true, now: NOW });

  it("derives a status per unit from overdue rent, pending balance and vacancy", () => {
    const by = Object.fromEntries(vm.rows.map((r) => [r.id, r]));
    expect(by[1]).toMatchObject({ k: "let", tone: "success", status: "Paid", owed: 0 });
    expect(by[2]).toMatchObject({ k: "overdue", tone: "danger", owed: 600, overdueN: 2, late: 40 });
    expect(by[2].sub).toBe("40 days late · 2 months");
    expect(by[3]).toMatchObject({ k: "vacant", tone: "neutral", tenant: "—" });
    expect(by[4]).toMatchObject({ endSoon: true, left: 20, flexible: true });
  });

  it("ignores non-rent overdue invoices", () => {
    expect(vm.rows.find((r) => r.id === 1).owed).toBe(0);
  });

  it("sums the stats from the current month and the units", () => {
    expect(vm.stats).toMatchObject({ coll: "450.000", due: "600.000", dueDelta: "75% of due", owed: "600.000", owedDelta: "2 invoices", occ: "3", occUnit: "of 4 units" });
    expect(vm.stats.occDelta).toBe("75% · 1 vacant unit");
    expect(vm.counts).toEqual({ all: 4, let: 3, overdue: 1, vacant: 1 });
    expect(vm.rentTotal).toBe("900.000");
  });

  it("builds the design's KPI card lines", () => {
    expect(vm.stats).toMatchObject({
      leftLine: "KD 150.000 left to collect",
      owedLine: "1 tenant · up to 40 days",
      occPct: "75",
      occExtra: "3/4 units",
      occLine: "1 vacant unit",
      vacant: 1,
    });
    expect(vm.stats.monthLine).toMatch(/ 75% of due$/);
  });

  it("filters units by the table's column filters", () => {
    const ids = (f) => filterUnits(vm.rows, f).map((r) => r.id);
    expect(ids({})).toEqual([1, 2, 3, 4]);
    expect(ids({ status: "paid" })).toEqual([1, 4]);
    expect(ids({ status: "overdue" })).toEqual([2]);
    expect(ids({ status: "vacant" })).toEqual([3]);
    expect(ids({ pay: "flex" })).toEqual([4]);
    expect(ids({ pay: "fixed" })).toEqual([1, 2]);
    expect(ids({ unit: "103" })).toEqual([3]);
    expect(ids({ tenant: "zzz" })).toEqual([]);
  });

  it("marks the property overdue when any unit is", () => {
    expect(vm).toMatchObject({ tone: "danger", status: "Overdue", name: "Sharq 22", sub: "Sharq · Commercial · 4 units" });
  });

  it("orders the collection history oldest first and flags the current month", () => {
    expect(vm.hist.map((h) => h.pct)).toEqual([0, 100, 75]);
    expect(vm.hist[2].last).toBe(true);
  });

  it("lists contracts ending within 60 days", () => {
    expect(vm.contracts).toHaveLength(1);
    expect(vm.contracts[0]).toMatchObject({ id: 14, tone: "warning" });
    expect(vm.contracts[0].note).toMatch(/in 20 days$/);
  });

  it("uses the Arabic unit number and names in Arabic", () => {
    const ar = buildPropertyDetails({ property, units, overdue, en: false, now: NOW });
    expect(ar.name).toBe("شرق ٢٢");
    expect(ar.rows[0].unit).toBe("وحدة ١٠١");
    expect(ar.rows[0].where).toBe("الأول · شقة");
  });

  it("copes with a property that has no units yet", () => {
    const empty = buildPropertyDetails({ property: { name: "X" }, en: true, now: NOW });
    expect(empty.rows).toEqual([]);
    expect(empty.stats.occDelta).toBe("0% · Fully let");
    expect(empty.tone).toBe("success");
  });
});

describe("helpers", () => {
  it("filters rows by tab", () => {
    const rows = [{ k: "let" }, { k: "overdue" }, { k: "vacant" }];
    expect(filterRows(rows, "all")).toHaveLength(3);
    expect(filterRows(rows, "let")).toHaveLength(2);
    expect(filterRows(rows, "overdue")).toEqual([{ k: "overdue" }]);
    expect(filterRows(rows, "vacant")).toEqual([{ k: "vacant" }]);
  });

  it("parses API dates as local dates", () => {
    expect(parseDate("2026-11-30")).toEqual(new Date(2026, 10, 30));
    expect(parseDate(null)).toBeNull();
    expect(daysBetween(new Date(2026, 10, 1, 23), new Date(2026, 10, 3, 1))).toBe(2);
  });
});
