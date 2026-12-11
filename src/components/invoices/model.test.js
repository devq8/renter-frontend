import { buildRow, buildSummary, countLabel, fmtDate, monthLabel, parseDay } from "./model";

const today = new Date(2026, 10, 30); // 30 Nov 2026

const invoice = (over = {}) => ({
  id: 1042,
  invoice_type: "Rent",
  invoice_type_ar: "إيجار",
  invoice_title: "Rent November 2026",
  invoice_title_ar: "إيجار نوفمبر 2026",
  invoice_date: "2026-11-01",
  due_date: "2026-11-05",
  payable_amount: "450.000",
  invoice_status: "Overdue",
  payments: [],
  contract: {
    id: 77,
    tenant: { user: { english_name: "Fahad Salem", arabic_name: "فهد سالم" } },
    unit: { number: "12", unit_type: { name: "Apartment", name_ar: "شقة" }, property_fk: { name: "Alpha Tower", name_ar: "برج ألفا" } },
  },
  ...over,
});

describe("dates", () => {
  test("parses API dates as local days", () => {
    expect(parseDay("2026-11-05")).toEqual(new Date(2026, 10, 5));
    expect(parseDay("2026-11-05T10:00:00+03:00")).toEqual(new Date(2026, 10, 5));
    expect(parseDay(null)).toBeNull();
  });

  test("formats dd/mm/yyyy, with a right-to-left mark after each slash in Arabic", () => {
    const d = new Date(2026, 0, 3);
    expect(fmtDate(d, true)).toBe("03/01/2026");
    expect(fmtDate(d, false)).toBe("03/‏01/‏2026");
  });

  test("month labels", () => {
    expect(monthLabel("2026-11", true)).toBe("November 2026");
    expect(monthLabel("2026-11", false)).toBe("نوفمبر 2026");
    expect(monthLabel("2026-11", false, false)).toBe("نوفمبر");
    expect(monthLabel("bad", true)).toBe("");
  });
});

describe("buildRow", () => {
  test("Arabic overdue rent row", () => {
    const r = buildRow(invoice(), { en: false, today });
    expect(r).toMatchObject({
      href: "/invoices/1042",
      no: "1042",
      kindTxt: "إيجار",
      kindMain: true,
      tenant: "فهد سالم",
      avatarName: "Fahad Salem",
      ctr: "عقد №77",
      prop: "برج ألفا",
      unitTxt: "وحدة 12",
      typeTxt: "شقة",
      desc: "إيجار نوفمبر 2026",
      dueSub: "متأخرة 25 يوماً",
      dueSubC: "var(--error-fg)",
      amtTxt: "450.000",
      tone: "danger",
      stLabel: "متأخر",
    });
  });

  test("English paid row shows the latest captured payment date", () => {
    const r = buildRow(
      invoice({
        invoice_status: "Paid",
        payments: [
          { payment_status: "captured", payment_date: "2026-11-03T09:00:00Z" },
          { payment_status: "failed", payment_date: "2026-11-20T09:00:00Z" },
          { payment_status: "captured", payment_date: "2026-11-04T12:00:00Z" },
        ],
      }),
      { en: true, today },
    );
    expect(r).toMatchObject({ tenant: "Fahad Salem", kindTxt: "Rent", tone: "success", stLabel: "Paid", dueSub: "Paid 04/11/2026", dueTxt: "05/11/2026" });
  });

  test("upcoming rows count the days left", () => {
    const due = (d) => buildRow(invoice({ invoice_status: "Upcoming", due_date: d }), { en: true, today }).dueSub;
    expect(due("2026-11-30")).toBe("Due today");
    expect(due("2026-12-01")).toBe("Due tomorrow");
    expect(due("2026-12-05")).toBe("Due in 5 days");
  });

  test("other invoice types are muted; unknown status reads as not paid", () => {
    const r = buildRow(invoice({ invoice_type: "Security Deposit", invoice_type_ar: "", invoice_status: "Weird" }), { en: false, today });
    expect(r.kindMain).toBe(false);
    expect(r.kindTxt).toBe("Security Deposit");
    expect(r.stLabel).toBe("غير مدفوعة");
  });

  test("falls back to the type when the invoice has no title", () => {
    const r = buildRow(invoice({ invoice_title: "", invoice_title_ar: null }), { en: true, today });
    expect(r.desc).toBe("Rent");
  });
});

describe("buildSummary", () => {
  const summary = {
    overdue: { amount: "1350.000", count: 3, contracts: 2 },
    collected: { month: "2026-11", amount: "9000.5", paid: 18, total: 20 },
    upcoming: { month: "2026-12", amount: "8100.000", count: 18 },
    rate: { year: 2026, pct: 93 },
    statuses: { all: 40, upcoming: 18, overdue: 3, paid: 19, cancelled: 0 },
    types: [{ name: "Rent", name_ar: "إيجار", count: 36 }, { name: "Water Consumption", name_ar: "", count: 4 }],
    months: ["2026-12", "2026-11"],
    properties: [{ id: 5, name: "Alpha Tower", name_ar: "برج ألفا" }],
    filtered: { count: 40, amount: "18450.000" },
  };

  test("stat cards", () => {
    const { stats } = buildSummary(summary, false);
    expect(stats.owed).toMatchObject({ value: "1,350.000", delta: "3 فواتير متأخرة · 2 عقود" });
    expect(stats.coll).toMatchObject({ label: "المحصّل في نوفمبر", value: "9,000.500", delta: "18 من 20 فاتورة مدفوعة" });
    expect(stats.due).toMatchObject({ label: "مستحق في ديسمبر", value: "8,100.000" });
    expect(stats.rate).toMatchObject({ value: "93", delta: "منذ بداية 2026" });
  });

  test("column-header choices: counts beside each option, none when the backend sends none", () => {
    const vm = buildSummary({ ...summary, month_counts: { "2026-12": 22, "2026-11": 18 }, properties: [{ id: 5, name: "Alpha Tower", name_ar: "برج ألفا", count: 40 }] }, true);
    expect(vm.statusChoices.map((o) => [o.value, o.label, o.count])).toEqual([["", "All", 40], ["upcoming", "Due", 18], ["overdue", "Overdue", 3], ["paid", "Paid", 19]]);
    expect(vm.typeChoices[1]).toEqual({ value: "Rent", label: "Rent", count: 36 });
    expect(vm.monthChoices.map((o) => o.count)).toEqual([40, 22, 18]);
    expect(vm.propChoices[1]).toEqual({ value: "5", label: "Alpha Tower", count: 40 });
    const old = buildSummary(summary, true);
    expect(old.monthChoices[1].count).toBeNull();
    expect(old.propChoices[1].count).toBeNull();
  });

  test("filter options with counts; cancelled only when there are some", () => {
    const vm = buildSummary(summary, true);
    expect(vm.statusOpts.map((o) => o.label)).toEqual(["All (40)", "Due (18)", "Overdue (3)", "Paid (19)"]);
    expect(vm.typeOpts.map((o) => o.label)).toEqual(["All types (40)", "Rent (36)", "Water Consumption (4)"]);
    expect(vm.monthOpts.map((o) => o.value)).toEqual(["", "2026-12", "2026-11"]);
    expect(vm.propOpts[1]).toEqual({ value: "5", label: "Alpha Tower" });
    expect(vm.shownAmt).toBe("18,450.000");
    const withCancelled = buildSummary({ ...summary, statuses: { ...summary.statuses, cancelled: 2 } }, true);
    expect(withCancelled.statusOpts.map((o) => o.value)).toContain("cancelled");
  });

  test("empty summary renders placeholders", () => {
    const vm = buildSummary(undefined, true);
    expect(vm.stats.rate.value).toBe("—");
    expect(vm.stats.due.label).toBe("Due next");
    expect(vm.shownAmt).toBe("0.000");
  });
});

test("count label", () => {
  expect(countLabel(1, true)).toBe("1 invoice");
  expect(countLabel(12, true)).toBe("12 invoices");
  expect(countLabel(12, false)).toBe("12 فاتورة");
});
