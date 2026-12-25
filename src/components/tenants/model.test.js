import {
  buildContracts, buildInvoices, buildSummary, buildTenant, editPayload, filterTenants, flagOf, fullMobile, lastRentPaid,
  payLinkMessage, ratingOf, reminderState, sortTenants, termOf, typeIcon, validateTenant,
} from "./model";

const row = (o = {}) => ({
  user: { id: 7, english_name: "Fahad Al-Mutairi", arabic_name: "فهد المطيري", mobile: "+96566600049", email: "fahad@example.com", company_name_en: "", company_name_ar: "" },
  cid: "285041200123",
  nationality: "KW",
  address: "Khaitan - Block 9",
  address_ar: "خيطان - قطعة 9",
  sponsor: "",
  sponsor_ar: "",
  paci: "12345678",
  unique_payment_identifier: "abc",
  figures: { contracts: 2, active: 1, rent: "450.000", due: "300.000", overdue: "150.000", since: "2025-03-01", status: "active", last_reminder: null },
  companies: [{ id: 1, name: "Alpha", name_ar: "ألفا" }, { id: 2, name: "Beta", name_ar: "" }],
  verified: { mobile: true, email: false },
  linked_companies: 2,
  ...o,
});

test("a tenant row: names, mobile, figures and companies", () => {
  const t = buildTenant(row(), true);
  expect(t).toMatchObject({ id: 7, name: "Fahad Al-Mutairi", mobile: "66600049", mobileFull: "+965 6660 0049", due: 300, overdue: 150, rent: 450, active: 1, contracts: 2, status: "active", companiesTxt: "Alpha +1", linked: 2 });
  expect(t.nat).toEqual({ code: "KW", txt: "Kuwaiti", flag: "🇰🇼" });
  expect(buildTenant(row(), false).name).toBe("فهد المطيري");
  expect(buildTenant(row(), false).companies).toEqual(["ألفا", "Beta"]);
  expect(flagOf("in")).toBe("🇮🇳");
  expect(fullMobile("+447400123456")).toBe("+447400123456");
});

test("summary, filters and sorting", () => {
  const a = buildTenant(row(), true);
  const b = buildTenant(row({ user: { id: 8, english_name: "Ali Hassan", arabic_name: "علي", mobile: "55512345", email: "" }, cid: "290010100001", nationality: "EG", figures: { contracts: 1, active: 0, rent: "0", due: "0", overdue: "0", status: "inactive" } }), true);
  expect(buildSummary([a, b])).toEqual({ total: 2, active: 1, inactive: 1, owing: 1, due: 300, overdue: 150 });
  expect(filterTenants([a, b], { n: "ali" }).map((t) => t.id)).toEqual([8]);
  expect(filterTenants([a, b], { n: "2850" }).map((t) => t.id)).toEqual([7]);
  expect(filterTenants([a, b], { m: "5551" }).map((t) => t.id)).toEqual([8]);
  expect(filterTenants([a, b], { nt: "EG" }).map((t) => t.id)).toEqual([8]);
  expect(filterTenants([a, b], { s: "inactive" }).map((t) => t.id)).toEqual([8]);
  expect(filterTenants([a, b], { d: "yes" }).map((t) => t.id)).toEqual([7]);
  expect(filterTenants([a, b], { d: "over" }).map((t) => t.id)).toEqual([7]);
  expect(filterTenants([a, b], { d: "none" }).map((t) => t.id)).toEqual([8]);
  expect(filterTenants([a, b], {}, "fahad@").map((t) => t.id)).toEqual([7]);
  expect(sortTenants([a, b], null, true).map((t) => t.id)).toEqual([8, 7]);
  expect(sortTenants([a, b], { key: "d", dir: "desc" }, true).map((t) => t.id)).toEqual([7, 8]);
});

test("reminder: 24 hours apart", () => {
  const now = new Date("2026-12-09T12:00:00Z");
  expect(reminderState(new Date("2026-12-09T09:00:00Z"), now, true)).toEqual({ recent: true, ago: "3 hours ago" });
  expect(reminderState(new Date("2026-12-08T11:00:00Z"), now, true).recent).toBe(false);
  expect(reminderState(null, now, true).recent).toBe(false);
});

const inv = (id, o = {}) => ({
  id, contract: { id: 1 }, invoice_type: "Rent", invoice_type_ar: "إيجار", invoice_title: "Rent", from_date: "2026-11-01", to_date: "2026-11-30",
  invoice_date: "2026-11-01", due_date: "2026-11-05", payable_amount: "300.000", remaining_amount: "300.000", invoice_status: "Overdue", payments: [], ...o,
});

test("invoices, contracts and the payment-link message", () => {
  const today = new Date(2026, 11, 9);
  const invoices = buildInvoices(
    [
      inv(1),
      inv(2, { invoice_status: "Upcoming", due_date: "2026-12-09", from_date: "2026-12-01", invoice_date: "2026-12-01" }),
      inv(3, { invoice_status: "Upcoming", due_date: "2026-12-20" }),
      inv(4, { invoice_status: "Paid", remaining_amount: "0", payments: [{ id: 9, payment_status: "captured" }], from_date: "2026-10-01" }),
      inv(5, { invoice_type: "Water", invoice_status: "Cancelled" }),
    ],
    true,
    today,
  );
  const st = Object.fromEntries(invoices.map((v) => [v.id, v.status]));
  expect(st).toEqual({ 1: "overdue", 2: "due", 3: "pending", 4: "paid", 5: "cancelled" });
  expect(typeIcon("Electricity consumption")).toBe("Flash");
  expect(typeIcon("Security Deposit")).toBe("Shield");

  const contracts = buildContracts(
    [{ id: 1, status: "ACTIVE", rent: "300.000", start_date: "2026-01-01", end_date: "2026-12-31", flexible: true, unit: { number: "4B", unit_type: { name: "Flat" }, property_fk: { name: "Hawalli" } } }],
    invoices,
    true,
  );
  expect(contracts[0]).toMatchObject({ prop: "Hawalli", unitTxt: "Flat 4B", active: true, blocked: false, pending: 600, rent: 300 });
  expect(termOf(contracts[0], today, true)).toMatchObject({ soon: true, left: "22 days left" });

  const t = buildTenant(row(), true);
  const { open, total, msg } = payLinkMessage({ tenant: t, invoices, link: "https://x/checkout/abc", en: true });
  expect(open.map((v) => v.id)).toEqual([1, 2]);
  expect(total).toBe(600);
  expect(msg[0]).toBe("Dear Fahad Al-Mutairi,");
  expect(msg).toContain("• Rent November 2026: 300.000 KD");
  expect(msg).toContain("https://x/checkout/abc");
  expect(msg[msg.length - 1]).toBe("Warba United");
  expect(payLinkMessage({ tenant: t, invoices, link: "l", en: false }).msg.slice(-1)[0]).toBe("وربة المتحدة العقارية");
});

test("rating and the last rent paid", () => {
  const today = new Date(2026, 11, 9);
  const invoices = buildInvoices([inv(1, { invoice_status: "Paid", remaining_amount: "0" })], true, today);
  const contracts = [{ active: true, rent: 300 }];
  const onTime = [{ id: 9, status: "captured", date: new Date(2026, 10, 3), invoiceIds: [1] }];
  expect(ratingOf({ invoices, payments: onTime, contracts, overdue: 0 }, today)).toEqual({ lv: 0, why: "ontime" });
  const late = [{ id: 9, status: "captured", date: new Date(2026, 10, 20), invoiceIds: [1] }];
  expect(ratingOf({ invoices, payments: late, contracts, overdue: 0 }, today)).toEqual({ lv: 1, why: "late" });
  expect(ratingOf({ invoices, payments: late, contracts, overdue: 900 }, today).why).toBe("pct");
  const old = [{ id: 9, status: "captured", date: new Date(2026, 4, 3), invoiceIds: [] }];
  expect(ratingOf({ invoices: [], payments: old, contracts, overdue: 0 }, today)).toEqual({ lv: 3, why: "age6" });
  expect(lastRentPaid(invoices, onTime)).toEqual({ month: new Date(2026, 10, 1), paidOn: new Date(2026, 10, 3) });
});

test("edit: validation and payload", () => {
  const v = { nameEn: "Fahad", nameAr: "Fahad", civilId: "123", paci: "", addressEn: "x", addressAr: "س", sponsorEn: "Co", sponsorAr: "" };
  expect(Object.keys(validateTenant(v, true)).sort()).toEqual(["civilId", "nameAr", "sponsorAr"]);
  const ok = { ...v, nameAr: "فهد", civilId: "285041200123", sponsorEn: "" };
  expect(validateTenant(ok, true)).toEqual({});
  expect(editPayload({ ...ok, nameEn: " Fahad " })).toEqual({ user: { english_name: "Fahad", arabic_name: "فهد" }, cid: "285041200123", paci: "", address: "x", address_ar: "س", sponsor: "", sponsor_ar: "" });
});
