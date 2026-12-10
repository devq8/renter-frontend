import { buildActivation, buildDashboard, buildProperty, firstName, tierOf } from "./model";

const prop = (over = {}) => ({
  id: 1,
  name: "Sharq 22",
  address: "Sharq, Block 1",
  number_of_units: 15,
  vacancies: 3,
  total_rents: "9600.000",
  last_year_collections: [
    { month: "11/26", collections: 7008, total_rents: 9600 },
    { month: "10/26", collections: 9936, total_rents: 10350 },
  ],
  ...over,
});

test("property card figures come from the current and previous month", () => {
  const p = buildProperty(prop(), true);
  expect(p.pct).toBe(73);
  expect(p.prevPct).toBe(96);
  expect(p.tier).toBe(1 + 1); // 73% falls in the 60–74 band
  expect(p.occupied).toBe(12);
  expect(p.occPct).toBe(80);
  expect(p.vacancyLoss).toBeCloseTo((9600 / 12) * 3);
  expect(p.vacLabel).toBe("vacant units");
});

test("a property with nothing billed shows 0% and no vacancy loss without occupants", () => {
  const p = buildProperty(
    prop({ number_of_units: 2, vacancies: 2, last_year_collections: [] }),
    false,
  );
  expect(p.pct).toBe(0);
  expect(p.billed).toBe(false);
  expect(p.vacancyLoss).toBe(0);
  expect(p.vacLabel).toBe("وحدتان شاغرتان");
});

test("rent and utility boxes from this month's invoice counts", () => {
  const p = buildProperty(
    prop({ current_month: { rent_paid: 10, rent_total: 12, utility_paid: 4, utility_total: 4 } }),
    true,
  );
  expect(p.tiles.rent).toMatchObject({ paid: 10, total: 12, width: 83, sub: "2 remaining", color: "var(--warning)" });
  expect(p.tiles.utility).toMatchObject({ paid: 4, total: 4, sub: "All paid", color: "var(--success)" });
  const ar = buildProperty(prop({ current_month: { rent_paid: 0, rent_total: 0, utility_paid: 1, utility_total: 3 } }), false);
  expect(ar.tiles.rent.sub).toBe("لا توجد فواتير");
  expect(ar.tiles.utility.sub).toBe("2 غير مدفوعة");
  expect(buildProperty(prop(), true).tiles).toBeNull();
});

test("tiers match the design scale", () => {
  expect([95, 80, 65, 10].map(tierOf)).toEqual([4, 3, 2, 1]);
});

test("totals, overdue rent and greeting", () => {
  const vm = buildDashboard({
    collections: [prop(), prop({ id: 2, name: "B", vacancies: 0 })],
    overdue: [
      { invoice_type: "Rent", remaining_amount: "500.000" },
      { invoice_type: "Rent", remaining_amount: "733.950" },
      { invoice_type: "Water Consumption", remaining_amount: "20.000" },
    ],
    profile: { user: { english_name: "Khaled Abdullah", arabic_name: "خالد عبدالله" } },
    en: true,
    now: new Date(2026, 10, 15, 9),
  });
  expect(vm.greet).toBe("Good morning, Khaled");
  expect(vm.monthLabel).toBe("November 2026");
  expect(vm.stats.collected.value).toBe("14,016.000");
  expect(vm.stats.due.value).toBe("5,184.000");
  expect(vm.stats.overdue.value).toBe("1,233.950");
  expect(vm.stats.overdue.delta).toBe("2 overdue invoices");
  expect(vm.stats.overdue.dir).toBe("down");
  expect(vm.stats.occupancy).toMatchObject({ pct: 90, occupied: 27, units: 30 });
  expect(vm.activation).toBeNull();
});

test("falls back to the login token's name without a profile", () => {
  const vm = buildDashboard({ person: { english_name: "Khaled", arabic_name: "خالد" }, en: true, now: new Date(2026, 10, 15, 9) });
  expect(vm.greet).toBe("Good morning, Khaled");
  expect(vm.activation).toBeNull();
});

test("Arabic name and evening greeting", () => {
  const profile = { user: { english_name: "Khaled A", arabic_name: "خالد عبدالله" } };
  expect(firstName(profile.user, false)).toBe("خالد");
  const vm = buildDashboard({ profile, en: false, now: new Date(2026, 10, 15, 18) });
  expect(vm.greet).toBe("مساء الخير، خالد");
});

describe("activation", () => {
  const required = [
    { type: "cid", label: "x" },
    { type: "iban", label: "x" },
    { type: "license", label: "x" },
    { type: "sig", label: "x" },
  ];

  test("hidden once approved", () => {
    expect(buildActivation({ onboarding: { approved: true } }, true)).toBeNull();
  });

  test("counts done steps from the missing list", () => {
    const a = buildActivation(
      {
        required_documents: required,
        onboarding: {
          approved: false,
          profile_complete: false,
          missing: [
            { key: "legal_name_ar" },
            { key: "iban" },
            { key: "document:cid" },
            { key: "document:sig" },
          ],
        },
      },
      true,
    );
    expect(a.steps.map((s) => s.done)).toEqual([true, false, true, false, false]);
    expect(a.steps[4].label).toBe("Documents (2 of 4)");
    expect(a.pct).toBe(40);
  });

  test("ready to submit when complete, under review once submitted", () => {
    const o = { approved: false, profile_complete: true, missing: [] };
    const ready = buildActivation({ required_documents: required, onboarding: o }, true);
    expect(ready.pct).toBe(100);
    expect(ready.title).toBe("Ready to submit for activation");
    const sent = buildActivation({ required_documents: required, onboarding: { ...o, submitted: true } }, true);
    expect(sent.title).toBe("Your account is under review");
  });
});
