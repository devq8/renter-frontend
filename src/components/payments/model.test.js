import { buildRow, buildSummary, filterTags, fmtMobile, invoiceCount, EMPTY_FILTERS } from "./model";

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

  test("Arabic labels and an RTL-safe date", () => {
    const r = buildRow(payment, { en: false });
    expect(r.stLabel).toBe("مدفوع");
    expect(r.tenant).toBe("فاطمة الرشيدي");
    expect(r.unitTxt).toBe("شقة 4B · مجمع حولي السكني");
    expect(r.invCount).toBe("فاتورتان");
    expect(r.dateTxt).toContain("/‏");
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
