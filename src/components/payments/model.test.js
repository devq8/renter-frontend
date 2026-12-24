import { buildAccount, buildPlaces, buildRow, buildSummary, buildTransfer, filterTags, fmtMobile, invoiceCount, transferCell, EMPTY_FILTERS } from "./model";

// A KNET payment of two invoices (rent + water) by one tenant, as
// /api/payments/all/ sends it.
const contract = {
  id: 7,
  tenant: { id: 3, english_name: "Fatma Al-Rashidi", arabic_name: "فاطمة الرشيدي", mobile: "66054190", unique_payment_identifier: "upi-3" },
  unit: { id: 9, number: "4B", number_ar: "", unit_type: "Flat", unit_type_ar: "شقة", property: { id: 2, name: "Hawalli Residence", name_ar: "مجمع حولي السكني" } },
};
const payment = {
  id: 1286,
  payment_date: "2026-11-27T11:05:00+03:00",
  payment_status: "captured",
  payment_amount: "392.500",
  payment_method: "KNET",
  reference_token: "c19e7a03b2f4d851aa",
  transaction_id: "202633118902",
  bank_reference: "",
  authorization_id: "B30C94",
  notification_sent: true,
  invoices: [
    { id: 1095, invoice_title: "November rent", invoice_title_ar: "إيجار نوفمبر", invoice_type: "Rent", invoice_type_ar: "إيجار", payable_amount: "380.000", contract },
    { id: 1094, invoice_title: "", invoice_title_ar: "", invoice_type: "Water", invoice_type_ar: "مياه", payable_amount: "12.500", contract },
  ],
};

describe("buildRow", () => {
  test("a paid KNET payment in English", () => {
    const r = buildRow(payment, { en: true });
    expect(r).toMatchObject({
      no: "1286",
      stLabel: "Paid",
      tone: "success",
      off: false,
      methodTxt: "KNET",
      mark: "knet",
      amtTxt: "392.500",
      tenant: "Fatma Al-Rashidi",
      mobile: "+965 6605 4190",
      unitTxt: "Flat 4B · Hawalli Residence",
      invCount: "2 invoices",
      invTotal: "392.500",
      refShort: "c19e7a03b2f4…",
      manual: false,
      emailSent: true,
      receiptHref: "/payments/upi-3/1286",
      note: null,
    });
    expect(r.invoices.map((i) => [i.title, i.icon, i.href])).toEqual([
      ["November rent", "Receipt", "/invoices/1095"],
      ["Water", "Water", "/invoices/1094"],
    ]);
  });

  test("Arabic labels and a plain dd/mm/yyyy date", () => {
    const r = buildRow(payment, { en: false });
    expect(r.stLabel).toBe("مدفوعة");
    expect(r.tenant).toBe("فاطمة الرشيدي");
    expect(r.unitTxt).toBe("شقة 4B · مجمع حولي السكني");
    expect(r.invCount).toBe("فاتورتان");
    expect(r.dateTxt).toMatch(/^\d{2}\/\d{2}\/\d{4}$/);
  });

  test("failed and cash payments", () => {
    const failed = buildRow({ ...payment, payment_status: "failed" }, { en: true });
    expect(failed).toMatchObject({ tone: "danger", off: true, receiptHref: null });
    expect(failed.note.tone).toBe("danger");
    const cash = buildRow({ ...payment, payment_method: "CASH", reference_token: "" }, { en: true });
    expect(cash.manual).toBe(true);
    expect(cash.manualNote).toMatch(/cash payment/);
    const tried = buildRow({ ...payment, payment_status: "attempted" }, { en: true });
    expect(tried).toMatchObject({ stLabel: "Attempted", tone: "neutral", off: true });
    expect(tried.note.title).toMatch(/didn't finish/);
    expect(buildRow({ ...payment, payment_status: "pending" }, { en: true }).stLabel).toBe("Pending");
  });
});

test("summary cards", () => {
  const s = buildSummary(
    { collected: { amount: "500.000", count: 2, previous: "400.000", change_pct: 25 }, overdue: { amount: "120.000", count: 1 }, total: 5 },
    true,
  );
  expect(s.collected).toEqual({ value: "500.000", delta: "+25% vs the same days last month", dir: "up" });
  expect(s.overdue).toEqual({ value: "120.000", delta: "1 overdue invoice" });
  expect(buildSummary({ collected: { amount: "0", count: 0, change_pct: null } }, true).collected.delta).toBe("0 payments this month");
  expect(buildSummary({ collected: { change_pct: -12.5 } }, false).collected).toMatchObject({ dir: "down", delta: "−12.5% عن نفس الأيام من الشهر الماضي" });
});

test("filter tags", () => {
  expect(filterTags({ ...EMPTY_FILTERS, status: "paid", range: "month", who: "Fatma" }, true)).toEqual([
    ["who", "Tenant / unit: Fatma"],
    ["status", "Status: Paid"],
    ["range", "Date: This month"],
  ]);
  expect(filterTags(EMPTY_FILTERS, true)).toEqual([]);
});

test("helpers", () => {
  expect(fmtMobile("+96599812244")).toBe("+965 9981 2244");
  expect(fmtMobile("1234")).toBe("1234");
  expect(invoiceCount(1, false)).toBe("فاتورة واحدة");
  expect(invoiceCount(3, false)).toBe("3 فواتير");
  expect(invoiceCount(11, false)).toBe("11 فاتورة");
});

test("transfer cell", () => {
  const done = transferCell({ transfer: { state: "transferred", transfers: [{ id: 1, reference: "2026000034", date: "2026-11-24" }] } }, true);
  expect(done).toMatchObject({ done: true, main: "24/11/2026", sub: "Transferred", refs: "2026000034" });
  expect(transferCell({ transfer: { state: "waiting", transfers: [] } }, true)).toMatchObject({ done: false, main: "—", sub: "Not transferred yet" });
  expect(transferCell({ transfer: { state: "company", transfers: [] } }, false).sub).toBe("يبقى لدى الشركة");
  expect(transferCell({ transfer: { state: "untracked", transfers: [] } }, true).sub).toBe("");
  expect(transferCell({ payment_method: "CASH" }, true).sub).toBe("Collected in cash");   // without the backend field
});

test("transfers, accounts and their cards", () => {
  const t = buildTransfer({ id: 7, reference: "2026000047", date: "2026-11-24", amount: "13420", payments: 31,
    account: { supplier_code: 1, holder: "Khaled", iban_last4: "4756" } }, true);
  expect(t).toMatchObject({ dateTxt: "24/11/2026", amtTxt: "13,420.000", paymentsTxt: "31 payments", account: "Khaled · •••• 4756" });
  const a = buildAccount({ supplier_code: 1, holder: "", owner: { en: "Owner", ar: "مالك" }, bank: { en: "KFH", ar: "بيتك" },
    iban_last4: "4756", since: "2025-03-02", status: "pending", properties: [{ name: "A", name_ar: "أ" }, { name: "B" }] }, false);
  expect(a).toMatchObject({ holder: "مالك", bank: "بيتك", iban: "•••• 4756", status: "pending", properties: "أ، B" });
  const s = buildSummary({ to_transfer: { amount: "6180.25", count: 14 }, transferred: { amount: "36676.25", transfers: 3, payments: 85 } }, true);
  expect(s.toTransfer).toEqual({ value: "6,180.250", delta: "14 payments" });
  expect(s.transferred).toEqual({ value: "36,676.250", delta: "85 payments in 3 transfers" });
});

test("property and unit choices", () => {
  const list = [
    { id: 2, name: "Hawalli Residence", name_ar: "مجمع حولي", units: [{ id: 9, number: "4B", number_ar: "", type: "Flat", type_ar: "شقة" }] },
    { id: 3, name: "Salmiya Tower", name_ar: "", units: [{ id: 12, number: "1A", type: "Shop", type_ar: "" }] },
  ];
  const en = buildPlaces(list, true);
  expect(en.propOpts).toEqual([["2", "Hawalli Residence"], ["3", "Salmiya Tower"]]);
  expect(en.unitOpts("2")).toEqual([["9", "Flat 4B"]]);
  expect(en.unitOpts("")).toEqual([["9", "Flat 4B · Hawalli Residence"], ["12", "Shop 1A · Salmiya Tower"]]);
  expect(en.unitProp("12")).toBe("3");
  const ar = buildPlaces(list, false);
  expect(ar.propOpts[0]).toEqual(["2", "مجمع حولي"]);
  expect(ar.unitOpts("2")).toEqual([["9", "شقة 4B"]]);
  expect(filterTags({ ...EMPTY_FILTERS, property: "2", unit: "9" }, true, en)).toEqual([
    ["property", "Property: Hawalli Residence"],
    ["unit", "Unit: Flat 4B · Hawalli Residence"],
  ]);
  const part = buildTransfer({ id: 1, amount: "380", total: "13420", payments: 1 }, true);
  expect(part).toMatchObject({ part: true, totalTxt: "13,420.000" });
  expect(buildTransfer({ id: 1, amount: "380", total: "380" }, true).part).toBe(false);
});
