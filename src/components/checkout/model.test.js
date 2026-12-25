import {
  kd,
  fils,
  kindOf,
  buildCheckout,
  defaultSelection,
  toggleInvoice,
  totals,
  usesMyFatoorah,
  paymentRequest,
  shapePayment,
  payState,
  methodLabel,
  fmtPhone,
  initials,
  fmtDate,
  kindLabel,
  invTitle,
  invDescription,
} from "./model";

const inv = (id, due, amount, extra = {}) => ({
  id,
  invoice_title: `Invoice ${id}`,
  invoice_type: "Rent",
  invoice_status: "Overdue",
  invoice_date: due,
  due_date: due,
  from_date: due,
  to_date: due,
  invoice_amount: String(amount),
  discount_value: "0.000",
  remaining_amount: String(amount),
  description: "",
  ...extra,
});

const contract = (id, invoices, extra = {}) => ({
  id,
  flexible: true,
  rent: "450.000",
  start_date: "2024-02-01",
  status: "ACTIVE",
  company_id: 1,
  company_name: "Al Noor Real Estate",
  company_name_ar: "النور العقارية",
  unit: {
    number: "A-12",
    floor_name: "3rd floor",
    floor_name_ar: "الطابق الثالث",
    unit_type: { name: "Apartment", name_ar: "شقة" },
    property_fk: { name: "Salmiya Complex", name_ar: "مجمع السالمية", area: { name: "Salmiya", name_ar: "السالمية" } },
  },
  invoices,
  ...extra,
});

const tenant = { user: { id: 7, english_name: "Abdullah Al-Rashidi", arabic_name: "عبدالله الرشيدي", mobile: "98765432", email: "a@b.c" }, cid: "289031501234" };

describe("money", () => {
  test("kd formats to 3 decimals with thousands separators", () => {
    expect(kd(1234.5)).toBe("1,234.500");
    expect(kd("18.25")).toBe("18.250");
    expect(kd(0)).toBe("0.000");
  });
  test("fils rounds away float drift", () => {
    expect(fils(0.1 + 0.2)).toBe(0.3);
    expect(fils(450 + 18.25 + 64.75)).toBe(533);
  });
});

describe("kindOf", () => {
  test("maps backend invoice type names", () => {
    expect(kindOf("Rent")).toBe("rent");
    expect(kindOf("Water Consumption")).toBe("water");
    expect(kindOf("Electricity")).toBe("electricity");
    expect(kindOf("Maintenance")).toBe("other");
    expect(kindOf(null)).toBe("other");
  });
});

describe("buildCheckout", () => {
  const data = {
    tenant,
    contracts: [
      contract(1, [inv(12, "2026-10-05", 450), inv(11, "2026-09-05", 450), inv(13, "2026-11-30", 450, { remaining_amount: "0.000" })]),
      contract(2, []),
    ],
    is_blocked: false,
    blocked_company_ids: [],
    gateway_config: { myfatoorah_enabled: true, myfatoorah_threshold_kwd: "3000.000" },
  };

  test("drops paid invoices and contracts with nothing owed, sorts by due date", () => {
    const co = buildCheckout(data);
    expect(co.contracts.map((c) => c.id)).toEqual([1]);
    expect(co.contracts[0].invoices.map((i) => i.id)).toEqual([11, 12]);
    expect(co.blocked).toBe(false);
    expect(co.gateway).toEqual({ myfatoorah: true, threshold: 3000 });
  });

  test("tenant names prefer the company name, per language", () => {
    const co = buildCheckout({ ...data, tenant: { user: { ...tenant.user, company_name_en: "Gulf Line", company_name_ar: "الخط الخليجي" } } });
    expect(co.tenant.nameEn).toBe("Gulf Line");
    expect(co.tenant.nameAr).toBe("الخط الخليجي");
    expect(co.tenant.englishName).toBe("Abdullah Al-Rashidi");
  });

  test("several companies: one at a time, blocked per company", () => {
    const multi = {
      ...data,
      blocked_company_ids: [2],
      is_blocked: true,
      contracts: [contract(1, [inv(11, "2026-09-05", 450)]), contract(2, [inv(21, "2026-09-05", 850)], { company_id: 2, company_name: "Other Co" })],
    };
    const first = buildCheckout(multi);
    expect(first.companies.map((c) => c.id)).toEqual([1, 2]);
    expect(first.companyId).toBe(1);
    expect(first.contracts.map((c) => c.id)).toEqual([1]);
    expect(first.blocked).toBe(false);
    const second = buildCheckout(multi, 2);
    expect(second.contracts.map((c) => c.id)).toEqual([2]);
    expect(second.blocked).toBe(true);
  });

  test("falls back to is_blocked and default messages when the backend sends no ids", () => {
    const co = buildCheckout({ ...data, blocked_company_ids: undefined, is_blocked: true });
    expect(co.blocked).toBe(true);
    expect(co.blockedMessage.en).toMatch(/blocked/);
  });

  test("copes with an empty response", () => {
    const co = buildCheckout(undefined);
    expect(co.contracts).toEqual([]);
    expect(co.blocked).toBe(false);
  });
});

describe("selection", () => {
  const c = buildCheckout({
    tenant,
    contracts: [contract(1, [inv(1, "2026-09-05", 450), inv(2, "2026-09-20", 18.25, { invoice_type: "Water" }), inv(3, "2026-10-05", 450), inv(4, "2026-11-05", 450)])],
  }).contracts[0];

  test("everything owed starts selected", () => {
    expect([...defaultSelection([c])]).toEqual([1, 2, 3, 4]);
  });

  test("unticking a month also unticks every later month", () => {
    const s = toggleInvoice(defaultSelection([c]), c, c.invoices[2]);
    expect([...s].sort()).toEqual([1, 2]);
  });

  test("ticking a month also ticks every earlier month, same month together", () => {
    const s = toggleInvoice(new Set(), c, c.invoices[2]);
    expect([...s].sort()).toEqual([1, 2, 3]);
    const sameMonth = toggleInvoice(new Set(), c, c.invoices[0]);
    expect([...sameMonth].sort()).toEqual([1, 2]);
  });

  test("fixed and blocked contracts can't be changed", () => {
    const all = defaultSelection([c]);
    expect(toggleInvoice(all, { ...c, flexible: false }, c.invoices[0])).toBe(all);
    expect(toggleInvoice(all, c, c.invoices[0], { blocked: true })).toBe(all);
  });
});

describe("totals", () => {
  const contracts = buildCheckout({
    tenant,
    contracts: [
      contract(1, [
        inv(1, "2026-09-05", 450),
        inv(2, "2026-10-05", 450, { discount_value: "45.000", remaining_amount: "405.000" }),
        inv(3, "2026-10-20", 18.25, { remaining_amount: "8.250" }),
      ]),
    ],
  }).contracts;

  test("subtotal, discount, paid earlier and total to 3 decimals", () => {
    const t = totals(contracts, defaultSelection(contracts));
    expect(t.sub).toBe(918.25);
    expect(t.discount).toBe(45);
    expect(t.paidBefore).toBe(10);
    expect(t.total).toBe(863.25);
    expect(fils(t.sub - t.discount - t.paidBefore)).toBe(t.total);
    expect(t.groups[0]).toMatchObject({ id: 1, n: 3, amount: 863.25 });
  });

  test("nothing selected", () => {
    const t = totals(contracts, new Set());
    expect(t.total).toBe(0);
    expect(t.picked).toEqual([]);
    expect(t.open).toHaveLength(3);
  });
});

describe("gateway", () => {
  test("MyFatoorah only above its threshold and only when enabled", () => {
    expect(usesMyFatoorah({ myfatoorah: true, threshold: 3000 }, 2999.999)).toBe(false);
    expect(usesMyFatoorah({ myfatoorah: true, threshold: 3000 }, 3000)).toBe(true);
    expect(usesMyFatoorah({ myfatoorah: false, threshold: 3000 }, 9000)).toBe(false);
  });

  test("payment request keeps the fields the backend expects", () => {
    const co = buildCheckout({ tenant, contracts: [contract(4, [inv(1, "2026-09-05", 450)])] });
    const body = paymentRequest({ contracts: co.contracts, tenant: co.tenant, selected: [1], total: 450, method: "applepay" });
    expect(body).toEqual({
      amount: "450.000",
      paymentType: 11,
      orderReferenceNumber: "",
      variable1: "ContractIDs__#4",
      variable2: "Tenant__#7-Abdullah Al-Rashidi",
      variable3: "Building__Salmiya_Complex",
      variable4: "",
      variable5: "",
      invoices: [1],
    });
    expect(paymentRequest({ contracts: co.contracts, tenant: co.tenant, selected: [1], total: 450, method: "knet" }).paymentType).toBe(1);
  });
});

describe("payments", () => {
  const raw = {
    id: 5012,
    payment_date: "2026-08-31T19:42:00+03:00",
    payment_amount: "1316.500",
    payment_method: "KNET",
    payment_status: "captured",
    reference_token: "tok",
    reference_id: "pid",
    authorization_id: "auth",
    transaction_id: "tx",
    bank_reference: "bank",
    unique_payment_identifier: "abc",
    tenant_name: "Abdullah",
    contracts: [
      {
        ...contract(1, []),
        invoices: [
          { ...inv(1, "2026-08-05", 450), amount_allocated: "450.000" },
          { ...inv(2, "2026-08-20", 16.5, { invoice_type: "Water" }), amount_allocated: "16.500" },
        ],
      },
      { ...contract(2, []), invoices: [{ ...inv(3, "2026-08-05", 850), amount_allocated: "850.000" }] },
    ],
  };

  test("shapes a payment for the history list and receipt", () => {
    const p = shapePayment(raw);
    expect(p).toMatchObject({ id: 5012, no: "5012", amount: 1316.5, sub: 1316.5, discount: 0, count: 3, state: "ok", upi: "abc" });
    expect(p.contracts.map((c) => c.items.length)).toEqual([2, 1]);
    expect(p.refs).toEqual({ token: "tok", paymentId: "pid", authId: "auth", transId: "tx", bankRef: "bank" });
  });

  test("payment states", () => {
    expect(payState("captured")).toBe("ok");
    expect(payState("attempted")).toBe("wait");
    expect(payState("pending")).toBe("wait");
    expect(payState("failed")).toBe("bad");
    expect(payState("cancelled")).toBe("bad");
  });

  test("method labels", () => {
    expect(methodLabel("KNET", true)).toBe("KNET");
    expect(methodLabel("APPLE_PAY", false)).toBe("Apple Pay");
    expect(methodLabel("CREDITCARD", true)).toBe("Card");
    expect(methodLabel("", true)).toBe("—");
  });
});

describe("contract party name", () => {
  // As the backend sends it: on the unit's running contract (unit.active_contract).
  const withParty = (id, en, ar, extra = {}) => ({
    unit: { ...contract(id, []).unit, active_contract: { id, party_name_en: en, party_name_ar: ar } },
    ...extra,
  });

  test("checkout names the party of the company being paid", () => {
    const multi = {
      tenant,
      contracts: [
        contract(1, [inv(11, "2026-09-05", 450)], withParty(1, "Gulf Trading Co.", "شركة الخليج التجارية")),
        contract(2, [inv(21, "2026-09-05", 850)], withParty(2, "Other Party", "طرف آخر", { company_id: 2 })),
      ],
    };
    expect(buildCheckout(multi).tenant).toMatchObject({ nameEn: "Gulf Trading Co.", nameAr: "شركة الخليج التجارية" });
    expect(buildCheckout(multi, 2).tenant).toMatchObject({ nameEn: "Other Party", nameAr: "طرف آخر" });
  });

  test("ignores the unit's running contract when it belongs to the next tenant", () => {
    const co = buildCheckout({ tenant, contracts: [contract(1, [inv(11, "2026-09-05", 450)], withParty(9, "Next Tenant", "المستأجر التالي"))] });
    expect(co.tenant.nameEn).toBe("Abdullah Al-Rashidi");
    expect(co.tenant.nameAr).toBe("عبدالله الرشيدي");
  });

  test("keeps the account's English name for the gateway", () => {
    const co = buildCheckout({ tenant, contracts: [contract(1, [inv(11, "2026-09-05", 450)], withParty(1, "Gulf Trading Co.", ""))] });
    expect(co.tenant.englishName).toBe("Abdullah Al-Rashidi");
    // One language falls back to the other.
    expect(co.tenant.nameAr).toBe("Gulf Trading Co.");
  });

  test("receipts name the party of the paid contract", () => {
    const p = shapePayment({
      id: 1, payment_status: "captured", tenant_name: "Login Name",
      contracts: [{ ...contract(1, []), ...withParty(1, "Gulf Trading Co.", "شركة الخليج التجارية"), invoices: [] }],
    });
    expect(p.tenantEn).toBe("Gulf Trading Co.");
    expect(p.tenantAr).toBe("شركة الخليج التجارية");
    const old = shapePayment({ id: 2, payment_status: "captured", tenant_name: "Login Name", tenant_name_ar: "اسم", contracts: [] });
    expect(old.tenantAr).toBe("اسم");
  });
});

describe("invoice text in the page language", () => {
  const [bi, enOnly] = buildCheckout({
    tenant,
    contracts: [
      contract(1, [
        inv(1, "2026-09-05", 450, { invoice_title: "Rent for September 2026", invoice_title_ar: "إيجار شهر سبتمبر 2026", description: "Monthly rent", description_ar: "الإيجار الشهري" }),
        inv(2, "2026-10-05", 30, { invoice_title: "Maintenance", invoice_type: "Maintenance", invoice_type_ar: "صيانة" }),
      ]),
    ],
  }).contracts[0].invoices;

  test("Arabic when the backend sends it", () => {
    expect(invTitle(bi, false)).toBe("إيجار شهر سبتمبر 2026");
    expect(invDescription(bi, false)).toBe("الإيجار الشهري");
    expect(kindLabel(enOnly, false)).toBe("صيانة");
  });
  test("English page, or no Arabic text", () => {
    expect(invTitle(bi, true)).toBe("Rent for September 2026");
    expect(invTitle(enOnly, false)).toBe("Maintenance");
    expect(kindLabel(enOnly, true)).toBe("Maintenance");
  });
});

describe("formatting", () => {
  test("Kuwaiti phone numbers", () => {
    expect(fmtPhone("98765432")).toBe("+965 9876 5432");
    expect(fmtPhone("+96598765432")).toBe("+965 9876 5432");
    expect(fmtPhone("")).toBe("");
  });
  test("initials", () => {
    expect(initials("Abdullah Fahad Al-Rashidi", true)).toBe("AF");
    expect(initials("عبدالله فهد", false)).toBe("ع‌ف");
  });
  test("dates", () => {
    expect(fmtDate("2026-09-05", true)).toBe("05/09/2026");
    expect(fmtDate("2026-09-05", false)).toBe("05/09/2026");
  });
});

describe("payment history filters", () => {
  const { filterHistory, historyMonths, historyMethods, activeFilters, monthLabel, EMPTY_HISTORY_FILTER } = require("./model");
  const list = [
    { id: 1, at: "2026-10-01T10:00:00", method: "KNET", state: "ok" },
    { id: 2, at: "2026-11-02T10:00:00", method: "apple_pay", state: "bad" },
    { id: 3, at: "2026-11-20T10:00:00", method: "KNET", state: "wait" },
  ];
  test("newest first by default, oldest first on asc", () => {
    expect(filterHistory(list).map((p) => p.id)).toEqual([3, 2, 1]);
    expect(filterHistory(list, { ...EMPTY_HISTORY_FILTER, sort: "asc" }).map((p) => p.id)).toEqual([1, 2, 3]);
  });
  test("filters by month, method and status", () => {
    expect(filterHistory(list, { ...EMPTY_HISTORY_FILTER, month: "2026-11" }).map((p) => p.id)).toEqual([3, 2]);
    expect(filterHistory(list, { ...EMPTY_HISTORY_FILTER, method: "APPLE_PAY" }).map((p) => p.id)).toEqual([2]);
    expect(filterHistory(list, { ...EMPTY_HISTORY_FILTER, st: "ok" }).map((p) => p.id)).toEqual([1]);
    expect(activeFilters({ month: "2026-11", method: "", st: "ok" })).toBe(2);
  });
  test("options come from the list", () => {
    expect(historyMonths(list)).toEqual(["2026-11", "2026-10"]);
    expect(historyMethods(list)).toEqual(["KNET", "APPLE_PAY"]);
    expect(monthLabel("2026-11", true)).toBe("November 2026");
    expect(monthLabel("2026-11", false)).toBe("نوفمبر 2026");
  });
});
