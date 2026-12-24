import { apiErrors, apiMessage, cleanMoney, editBody, editErrors, editInitial, fmtD, pctChange, renewalPeriod } from "./model";

const contract = {
  id: 7,
  start_date: "2026-01-01",
  end_date: "2026-12-31",
  contract_date: "2025-12-20",
  first_payment_date: "2026-01-01",
  usage_purpose: 2,
  rent: "450.000",
  rent_discount: "0.000",
  deposit_amount: "450.000",
  deposit: { amount: "450.000", status: "Due", amount_paid: 0 },
  notification_method: "wap",
  notification_mobile: "99887766",
  notification_email: "",
  flexible: false,
  auto_block_exempt: false,
};

test("renewal period starts the day after the end and runs N months", () => {
  expect(renewalPeriod("2026-11-30", 12)).toEqual({ start: "2026-12-01", end: "2027-11-30" });
  expect(renewalPeriod("2026-12-31", 6)).toEqual({ start: "2027-01-01", end: "2027-06-30" });
  expect(renewalPeriod("2027-01-30", 1)).toEqual({ start: "2027-01-31", end: "2027-02-27" });
  expect(renewalPeriod("", 12)).toEqual({ start: "", end: "" });
});

test("money input, change % and dates", () => {
  expect(cleanMoney("1,250.5678x")).toBe("1250.567");
  expect(pctChange(472.5, 450)).toBe(5);
  expect(pctChange(450, 450)).toBe(0);
  expect(fmtD("2027-02-05")).toBe("05/02/2027");
});

test("edit sends only what changed, in the API's names", () => {
  const init = editInitial(contract);
  expect(init).toMatchObject({ rent: "450.000", disc: "0.000", use: "2", method: "wap", dep: "450.000" });
  expect(editBody(init, init)).toEqual({});
  const f = { ...init, rent: "500", disc: "25", end: "2027-06-30", exempt: true, email: " a@b.co ", use: "" };
  expect(editBody(init, f)).toEqual({
    end_date: "2027-06-30",
    usage_purpose: null,
    rent: "500.000",
    rent_discount: "25.000",
    notification_email: "a@b.co",
    auto_block_exempt: true,
  });
  // A paid deposit is never sent.
  expect(editBody(init, { ...init, dep: "600" }, { depLocked: true })).toEqual({});
  expect(editBody(init, { ...init, dep: "600" })).toEqual({ deposit_amount: "600.000" });
});

test("edit validation", () => {
  const init = editInitial(contract);
  expect(editErrors(init, true)).toEqual({});
  const e = editErrors({ ...init, end: "2025-12-01", first: "2027-02-01", rent: "100", disc: "150", method: "eml", email: "" }, true);
  expect(e).toEqual({
    end: "The end is before the start",
    first: "Must be within the contract term",
    disc: "Discount exceeds rent",
    email: "Enter the notification email",
  });
  expect(editErrors({ ...init, mobile: "" }, false, init).mobile).toBe("أدخل هاتف الإشعار");
  // Untouched notification fields aren't checked (old contracts may have blanks).
  const blank = editInitial({ ...contract, notification_method: "eml", notification_email: "" });
  expect(editErrors(blank, true, blank)).toEqual({});
});

test("backend errors map onto the dialog's fields", () => {
  expect(apiErrors({ rent_discount: "Too big", end_date: ["Bad"], message: "x", contract: "ended" })).toEqual({ disc: "Too big", end: "Bad" });
  expect(apiMessage({ response: { data: { message: "This contract has ended." } } }, "fb")).toBe("This contract has ended.");
  expect(apiMessage({ response: { data: { deposit_amount: "Paid" } } }, "fb")).toBe("Paid");
  expect(apiMessage({}, "fb")).toBe("fb");
});
