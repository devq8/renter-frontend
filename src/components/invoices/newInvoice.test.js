import { cleanAmount, contractOptions, fmtDay, initialForm, maskDate, parseDayText, showDate, netAmount, serverErrors, titlePlaceholder, toPayload, typeOptions, validate } from "./newInvoice";

const contract = (over = {}) => ({
  id: 9,
  status: "ACTIVE",
  rent: "450.000",
  get_notification_method_display: "WhatsApp",
  notification_mobile: "+96599468898",
  notification_email: "",
  tenant: { user: { english_name: "Fahad Salem", arabic_name: "فهد سالم" } },
  unit: { number: "12", property_fk: { name: "Alpha Tower", name_ar: "برج ألفا" } },
  ...over,
});

test("contract options keep running contracts, plus a locked one", () => {
  const rows = [contract(), contract({ id: 10, status: "BLOCKED" }), contract({ id: 11, status: "ENDED" })];
  expect(contractOptions(rows, false).map((c) => c.value)).toEqual(["9", "10"]);
  expect(contractOptions(rows, true, 11).map((c) => c.value)).toEqual(["9", "10", "11"]);
  expect(contractOptions([contract()], false)[0]).toMatchObject({
    label: "وحدة 12 · برج ألفا · فهد سالم",
    tenant: "فهد سالم",
    rent: 450,
    ntf: { label: "واتساب", to: "+96599468898" },
  });
  expect(contractOptions([contract({ get_notification_method_display: "Email", notification_email: "a@b.kw" })], true)[0].ntf).toEqual({ label: "email", to: "a@b.kw" });
});

test("type options put Rent first and label by language", () => {
  const types = [{ id: 3, name: "Water Consumption", name_ar: "استهلاك الماء" }, { id: 1, name: "Rent", name_ar: "إيجار" }];
  expect(typeOptions(types, false).map((t) => [t.value, t.label])).toEqual([["1", "إيجار"], ["3", "استهلاك الماء"]]);
});

test("initial dates: today, due in a week, the due month's period", () => {
  const f = initialForm(new Date(2026, 10, 28), 9);
  expect(f).toMatchObject({ contract: "9", invoiceDate: "28/11/2026", dueDate: "05/12/2026", fromDate: "01/12/2026", toDate: "31/12/2026", cancel: false });
});

test("day-first dates: mask, parse, show right to left in Arabic", () => {
  expect(maskDate("3")).toBe("3");
  expect(maskDate("3011")).toBe("30/11");
  expect(maskDate("30112026999")).toBe("30/11/2026");
  expect(maskDate("30\u200F/\u200F11\u200F/\u200F2026")).toBe("30/11/2026");
  expect(parseDayText("05/12/2026")).toEqual(new Date(2026, 11, 5));
  expect(parseDayText("31/02/2026")).toBeNull();
  expect(parseDayText("5/12/2026")).toBeNull();
  expect(fmtDay(new Date(2026, 0, 3))).toBe("03/01/2026");
  expect(showDate("30/11/2026", true)).toBe("30/11/2026");
  expect(showDate("30/11/2026", false)).toBe("30\u200F/\u200F11\u200F/\u200F2026");
});

test("amounts keep 3 decimals and the net never goes below zero", () => {
  expect(cleanAmount("1,250.5678kd")).toBe("1250.567");
  expect(cleanAmount("1.2.3")).toBe("1.23");
  expect(netAmount({ amount: "100", discount: "30.5" })).toBe(69.5);
  expect(netAmount({ amount: "10", discount: "30" })).toBe(0);
});

test("title placeholder uses the type and due month", () => {
  expect(titlePlaceholder({ name: "Rent", name_ar: "إيجار" }, "05/12/2026", false)).toBe("إيجار · ديسمبر 2026");
  expect(titlePlaceholder(undefined, "05/12/2026", true)).toBe("Invoice · December 2026");
});

test("validation", () => {
  const ok = { ...initialForm(new Date(2026, 10, 28), 9), type: "1", titleAr: "إيجار", amount: "450" };
  expect(validate(ok, true)).toEqual({});
  expect(Object.keys(validate({ ...ok, contract: "", type: "", titleAr: " ", amount: "0" }, true)).sort()).toEqual(["amount", "contract", "titleAr", "type"]);
  expect(validate({ ...ok, titleAr: "", titleEn: "Rent" }, true)).toEqual({});
  expect(validate({ ...ok, discount: "500" }, false).discount).toBe("الخصم لا يمكن أن يتجاوز المبلغ");
  expect(validate({ ...ok, fromDate: "10/12/2026", toDate: "01/12/2026" }, true).toDate).toBeTruthy();
  expect(validate({ ...ok, dueDate: "31/02/2026" }, true).dueDate).toBe("Enter a valid date (dd/mm/yyyy)");
  expect(validate({ ...ok, dueDate: "" }, true).dueDate).toBe("Enter the date");
});

test("payload and server errors", () => {
  const f = { ...initialForm(new Date(2026, 10, 28), 9), type: "1", titleAr: " إيجار ", amount: "450", discount: "" };
  expect(toPayload(f)).toMatchObject({ contract: 9, invoice_type: 1, invoice_title: "", invoice_title_ar: "إيجار", invoice_amount: "450.000", discount_value: null, due_date: "2026-12-05", from_date: "2026-12-01", cancelled: false });
  expect(toPayload({ ...f, cancel: true }).cancelled).toBe(true);
  expect(toPayload({ ...f, discount: "50" }).discount_value).toBe("50.000");
  expect(serverErrors({ discount_value: ["Too big"], invoice_title: "A title is required.", detail: "x" })).toEqual({ discount: "Too big", titleAr: "A title is required." });
});

describe("rent months", () => {
  const { NO_MONTHS, pickMonth, startYear, monthsText, rentRows } = require("./newInvoice");
  const info = { first: "2026-03", last: "2027-02", taken: ["2026-05"], rent: "300.000", due_day: 5 };

  test("a range skips taken months; months outside the contract can't be picked", () => {
    let s = pickMonth(NO_MONTHS, "2026-07", info);
    s = pickMonth(s, "2026-04", info);
    expect(s.months).toEqual(["2026-04", "2026-06", "2026-07"]);
    expect(pickMonth(NO_MONTHS, "2026-02", info)).toBe(NO_MONTHS);
    expect(pickMonth(s, "2026-09", info).months).toEqual(["2026-09"]); // a third click starts again
  });

  test("opening year, button text and preview rows", () => {
    expect(startYear(info, new Date(2025, 0, 1))).toBe(2026);
    expect(startYear(info, new Date(2030, 0, 1))).toBe(2027);
    expect(monthsText(["2026-04", "2026-06"], true)).toBe("2 months · Apr 2026 – Jun 2026");
    expect(monthsText(["2026-04", "2026-06", "2026-07"], false)).toBe("3 أشهر · أبريل 2026 – يوليو 2026");
    expect(rentRows(["2026-02"], info, "25", true)).toEqual([
      { k: "2026-02", title: "Rent · February 2026", from: "01/02/2026", to: "28/02/2026", due: "05/02/2026", amt: 275 },
    ]);
  });
});
