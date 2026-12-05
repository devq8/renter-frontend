import { buildContract, buildInvoice, monthsBetween, statusOf, waNumber, fmtDate } from "./model";

const NOW = new Date(2026, 10, 30); // 30 Nov 2026

const contract = (over = {}) => ({
  id: 1044,
  status: "ACTIVE",
  flexible: false,
  get_notification_method_display: "WhatsApp",
  notification_mobile: "99887766",
  notification_email: "t@example.com",
  start_date: "2026-01-01",
  end_date: "2026-12-31",
  first_payment_date: "2026-01-01",
  rent: "450.000",
  deposit_amount: "450.000",
  deposit: { amount: "450.000", invoice_id: 9, status: "Paid" },
  days_to_expire: 31,
  created_at: "2025-12-20T10:00:00Z",
  modified_at: "2026-01-02T10:00:00Z",
  total_pending_amount: "900.000",
  total_overdue_amount: "450.000",
  documents: [{ id: 3, document_type: "CONTRACT_SIGNED", title: "", file: "http://x/media/contract-1044.pdf", created_at: "2025-12-27T09:00:00Z" }],
  tenant: { cid: "290010112345", unique_payment_identifier: "abc", user: { english_name: "Fahad Salem", arabic_name: "فهد سالم", mobile: "99887766", email: "f@example.com" } },
  unit: {
    number: "12",
    number_ar: "١٢",
    floor_name: "First floor",
    floor_name_ar: "الطابق الأول",
    unit_type: { name: "Flat", name_ar: "شقة" },
    property_fk: { id: 7, name: "Sharq 22", name_ar: "شرق 22", area: { name: "Sharq", name_ar: "شرق" } },
  },
  ...over,
});

const inv = (over = {}) => ({
  id: 1,
  invoice_title: "Rent Oct 2026",
  invoice_title_ar: "إيجار أكتوبر 2026",
  invoice_type: "Rent",
  invoice_status: "Paid",
  due_date: "2026-10-01",
  payable_amount: "450.000",
  remaining_amount: "0.000",
  payments: [{ payment_date: "2026-10-03T08:00:00Z", payment_status: "captured" }],
  ...over,
});

const invoices = [
  inv(),
  inv({ id: 2, invoice_title: "Rent Nov 2026", invoice_status: "Overdue", due_date: "2026-11-01", remaining_amount: "450.000", payments: [] }),
  inv({ id: 3, invoice_title: "Rent Dec 2026", invoice_status: "Upcoming", due_date: "2026-12-01", remaining_amount: "450.000", payments: [] }),
  inv({ id: 9, invoice_type: "Security Deposit", invoice_title: "Deposit", due_date: "2026-01-01", payments: [{ payment_date: "2025-12-28", payment_status: "captured" }] }),
  inv({ id: 4, invoice_status: "Cancelled", due_date: "2026-09-01", payments: [] }),
];

test("status follows the backend status and the days left", () => {
  expect(statusOf({ status: "BLOCKED" })).toBe("blocked");
  expect(statusOf({ status: "ENDED" })).toBe("ended");
  expect(statusOf({ status: "ACTIVE", days_to_expire: 200 })).toBe("active");
  expect(statusOf({ status: "ACTIVE", days_to_expire: 60 })).toBe("expiring");
  expect(statusOf({ status: "ACTIVE", days_to_expire: -1 })).toBe("expired");
});

test("helpers", () => {
  expect(monthsBetween("2026-01-01", "2026-12-31")).toBe(12);
  expect(monthsBetween("2026-01-01", "2026-06-30")).toBe(6);
  expect(waNumber("9988 7766")).toBe("96599887766");
  expect(waNumber("+96599887766")).toBe("96599887766");
  expect(fmtDate("2026-03-05")).toBe("05/03/2026");
  expect(fmtDate(null)).toBe("—");
});

test("invoice rows: paid date, days late, upcoming", () => {
  expect(buildInvoice(invoices[0], true, NOW).sub).toBe("Paid 03/10/2026");
  const late = buildInvoice(invoices[1], true, NOW);
  expect(late).toMatchObject({ status: "overdue", tone: "danger", sub: "Overdue by 29 days" });
  expect(buildInvoice(invoices[2], true, NOW).sub).toBe("Due in 1 day");
  expect(buildInvoice(invoices[1], false, NOW).title).toBe("إيجار أكتوبر 2026");
});

test("contract figures", () => {
  const vm = buildContract({ contract: contract(), invoices, en: true, now: NOW });
  expect(vm.status).toBe("expiring");
  expect(vm.tenant).toBe("Fahad Salem");
  expect(vm.unitTxt).toBe("Unit 12");
  // Rent only: the paid deposit is not counted.
  expect(vm.stats.paid).toBe("450.000");
  expect(vm.stats.paidD).toBe("1 paid invoice");
  expect(vm.stats.owed).toBe("450.000");
  expect(vm.stats.owedD).toBe("1 overdue invoice");
  expect(vm.stats.left).toBe("31");
  expect(vm.alert).toMatchObject({ tone: "warning", title: "1 invoice is overdue on this contract" });
  expect(vm.termMid).toBe("Month 11 of 12");
  expect(vm.facts.find((f) => f.k === "Security deposit")).toMatchObject({ v: "450.000 KD", s: "Paid 28/12/2025" });
  expect(vm.notify).toMatchObject({ key: "wa", label: "WhatsApp", phone: "99887766" });
  expect(vm.docs[0]).toMatchObject({ title: "Signed lease contract", file: "contract-1044.pdf", signed: true });
  // Cancelled invoices show under "All" only.
  expect(vm.invoices.all).toHaveLength(5);
  expect(vm.invoices.unpaid.map((v) => v.id)).toEqual([3, 2]);
  expect(vm.invoices.paid.map((v) => v.id)).toEqual([1, 9]);
  // Newest first; created is the oldest event.
  expect(vm.acts.map((a) => a.t)).toEqual(["Rent Oct 2026 paid", "Signed contract uploaded", "Contract created"]);
});

test("Arabic labels and ended contracts", () => {
  const vm = buildContract({ contract: contract({ status: "ENDED", total_overdue_amount: "0" }), invoices: [], en: false, now: NOW });
  expect(vm.tenant).toBe("فهد سالم");
  expect(vm.propName).toBe("شرق 22");
  expect(vm.unitTxt).toBe("وحدة ١٢");
  expect(vm.statusLabel).toBe("منتهي");
  expect(vm.stats.left).toBe("—");
  expect(vm.elapsed).toBe(100);
  expect(vm.alert).toBeNull();
});

test("missing data does not crash", () => {
  const vm = buildContract({ contract: { id: 1 }, invoices: [], en: true, now: NOW });
  expect(vm.tenant).toBe("—");
  expect(vm.docs).toEqual([]);
});
