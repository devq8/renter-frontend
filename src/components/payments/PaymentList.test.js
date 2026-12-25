import { render, screen, fireEvent, within, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import PaymentList from "./PaymentList";

// Fatma pays two invoices by KNET; Yousef paid in cash; Noura's card payment failed.
const contract = (name, mobile) => ({
  id: 7,
  tenant: { english_name: name, arabic_name: "", mobile, unique_payment_identifier: `upi-${mobile}` },
  unit: { id: 9, number: "4B", unit_type: "Flat", unit_type_ar: "شقة", property: { id: 2, name: "Hawalli Residence", name_ar: "" } },
});
const inv = (id, title, amount, c) => ({ id, invoice_title: title, invoice_title_ar: "", invoice_type: "Rent", invoice_type_ar: "", payable_amount: amount, contract: c });
const mockPayments = [
  {
    id: 1286, payment_date: "2026-11-27T11:05:00+03:00", payment_status: "captured", payment_amount: "392.500", payment_method: "KNET",
    reference_token: "c19e7a03b2f4d851", transaction_id: "202633118902", bank_reference: "633118902447", authorization_id: "B30C94", notification_sent: true,
    transfer: { state: "transferred", transfers: [{ id: 7, reference: "2026000047", date: "2026-11-24", amount: "380.000" }] },
    invoices: [inv(1095, "November rent", "380.000", contract("Fatma Al-Rashidi", "66054190")), inv(1094, "Water · October", "12.500", contract("Fatma Al-Rashidi", "66054190"))],
  },
  {
    id: 1283, payment_date: "2026-11-26T10:02:00+03:00", payment_status: "captured", payment_amount: "300.000", payment_method: "CASH",
    reference_token: "", transaction_id: "", bank_reference: "", authorization_id: "", notification_sent: true,
    invoices: [inv(1090, "November rent", "300.000", contract("Yousef Al-Hajri", "55290318"))],
  },
  {
    id: 1284, payment_date: "2026-11-26T18:44:00+03:00", payment_status: "failed", payment_amount: "610.000", payment_method: "CREDITCARD",
    reference_token: "e07b44c9a1d82f63", transaction_id: "", bank_reference: "", authorization_id: "", notification_sent: false,
    invoices: [inv(1091, "November rent", "610.000", contract("Noura Al-Kandari", "97743016"))],
  },
];

const mockCalls = [];
jest.mock("../../utils/api/payment", () => ({
  getAllPaymentsList: async (q = {}) => {
    mockCalls.push(q);
    const groups = { paid: ["captured"] };
    const rows = mockPayments.filter((p) => (!q.status || (groups[q.status] || [q.status]).includes(p.payment_status)) && (!q.id || String(p.id) === String(q.id)));
    return { count: rows.length, next: null, previous: null, results: rows };
  },
  getPaymentSummary: async () => ({
    collected: { month: "2026-11", amount: "692.500", count: 2, previous: "554.000", change_pct: 25 },
    overdue: { amount: "3940.000", count: 11 },
    to_transfer: { amount: "380.000", count: 1 },
    transferred: { amount: "1250.000", transfers: 3, payments: 85 },
    total: 3,
    properties: [
      { id: 2, name: "Hawalli Residence", name_ar: "مجمع حولي", units: [{ id: 9, number: "4B", number_ar: "", type: "Flat", type_ar: "شقة" }] },
      { id: 3, name: "Salmiya Tower", name_ar: "", units: [{ id: 12, number: "1A", number_ar: "", type: "Shop", type_ar: "محل" }] },
    ],
  }),
  getPaymentTransfers: async (q = {}) => ({
    count: 1, next: null, previous: null,
    results: [{ id: 7, reference: "2026000047", date: "2026-11-24", amount: q.property ? "380.000" : "13420.000", total: "13420.000", payments: q.property ? 1 : 31, complete: true,
      account: { supplier_code: 1, holder: "Khaled Abdullah", owner: { en: "Khaled Abdullah", ar: "" }, bank: { en: "KFH", ar: "بيتك" }, iban_last4: "4756" } }],
  }),
  getPaymentTransfer: async () => ({
    id: 7, reference: "2026000047", date: "2026-11-24", amount: "380.000", payments: 1, complete: true,
    account: { supplier_code: 1, holder: "Khaled Abdullah", owner: { en: "Khaled Abdullah", ar: "" }, bank: { en: "KFH", ar: "بيتك" }, iban_last4: "4756" },
    period: { from: "2026-11-21", to: "2026-11-21" },
    items: [{ mf_invoice_id: "555", amount: "380.000", payment: mockPayments[0] }],
  }),
  getBankAccounts: async () => ({
    results: [{ supplier_code: 1, holder: "Khaled Abdullah", owner: { en: "Khaled Abdullah", ar: "" }, bank: { en: "Kuwait Finance House", ar: "بيت التمويل الكويتي" },
      iban_last4: "4756", iban_masked: "KW81 •••• •••• 4756", since: "2025-03-02", status: "verified",
      properties: [{ id: 2, name: "Hawalli Residence", name_ar: "" }] }],
  }),
}));

function setup(url = "/payment") {
  localStorage.setItem("lang", "en");
  window.innerWidth = 1440; // the design's desktop layout (jsdom defaults to 1024, a tablet)
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[url]}>
        <Routes>
          <Route path="/payment" element={<PaymentList />} />
          <Route path="/payment/:id" element={<PaymentList />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const table = () => screen.getByRole("table").querySelector("tbody");

test("lists payments with the cards", async () => {
  setup();
  expect(await screen.findByText("3 payments from your tenants")).toBeInTheDocument();
  expect(screen.getByText("692.500")).toBeInTheDocument();
  expect(screen.getByText("+25% vs the same days last month")).toBeInTheDocument();
  expect(screen.getByText("11 overdue invoices")).toBeInTheDocument();
  const t = within(table());
  expect(t.getByText("№1286")).toBeInTheDocument();
  expect(t.getAllByText("Fatma Al-Rashidi").length).toBeGreaterThan(0);
  expect(t.getByText("2 invoices")).toBeInTheDocument();
  expect(t.getByText("Failed")).toBeInTheDocument();
  expect(t.getByText("Collected in cash")).toBeInTheDocument();
  expect(t.getByText("24/11/2026")).toBeInTheDocument();
  expect(t.getByText("2026000047")).toBeInTheDocument();
  expect(screen.getByText("1 payment")).toBeInTheDocument();
  expect(screen.getByText("85 payments in 3 transfers")).toBeInTheDocument();
  expect(t.getByLabelText("Open confirmation for payment №1286")).toHaveAttribute("href", "/payments/upi-66054190/1286");
  expect(screen.getByText("Showing 3 of 3 payments")).toBeInTheDocument();
  expect(screen.getByText("All loaded")).toBeInTheDocument();
});

test("a row opens its details, with the gateway references and invoices", async () => {
  setup();
  fireEvent.click(within((await screen.findByRole("table")).querySelector("tbody")).getByText("№1286"));
  const dialog = await screen.findByRole("dialog");
  const d = within(dialog);
  expect(d.getByText("c19e7a03b2f4d851")).toBeInTheDocument();
  expect(d.getByText("+965 6605 4190")).toBeInTheDocument();
  expect(d.getByText("Water · October")).toBeInTheDocument();
  fireEvent.click(d.getAllByText("Close").pop());
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
});

test("a cash payment says there is no gateway reference", async () => {
  setup("/payment/1283");
  expect(await screen.findByText("Recorded manually as a cash payment. There is no gateway reference.")).toBeInTheDocument();
});

test("the status filter in the column header", async () => {
  setup();
  await screen.findByRole("table");
  fireEvent.click(screen.getByTitle("Filter by Status"));
  fireEvent.click(screen.getByRole("option", { name: "Failed" }));
  await waitFor(() => expect(within(table()).queryByText("№1286")).not.toBeInTheDocument());
  expect(mockCalls[mockCalls.length - 1]).toMatchObject({ status: "failed" });
  expect(screen.getByText("Status: Failed")).toBeInTheDocument();
  fireEvent.click(screen.getByText("Clear filters"));
  expect(await within(table()).findByText("№1286")).toBeInTheDocument();
});

test("a link to a payment that isn't there", async () => {
  setup("/payment/999");
  expect(await screen.findByText("Payment not found")).toBeInTheDocument();
});

test("the Bank transfers tab and a transfer's details", async () => {
  setup();
  await screen.findByRole("table");
  fireEvent.click(screen.getByRole("tab", { name: /Bank transfers/ }));
  expect(await screen.findByText("Transfers to your bank account")).toBeInTheDocument();
  expect(screen.getByText(/Online payments are transferred daily to your account at/)).toBeInTheDocument();
  fireEvent.click(await screen.findByText("2026000047"));
  const dialog = await screen.findByRole("dialog");
  expect(await within(dialog).findByText("Amount transferred")).toBeInTheDocument();
  expect(within(dialog).getByText("Fatma Al-Rashidi")).toBeInTheDocument();
});

test("the Bank account window lists the owners' accounts", async () => {
  setup();
  fireEvent.click(await screen.findByRole("button", { name: /Bank account/ }));
  const dialog = await screen.findByRole("dialog");
  expect(await within(dialog).findByText("Kuwait Finance House")).toBeInTheDocument();
  expect(within(dialog).getByText("KW81 •••• •••• 4756")).toBeInTheDocument();
  expect(within(dialog).getByText("Verified")).toBeInTheDocument();
  expect(within(dialog).getByText("Hawalli Residence")).toBeInTheDocument();
});

test("the property and unit filters in the Tenant / unit popover", async () => {
  setup();
  await screen.findByRole("table");
  fireEvent.click(screen.getByTitle("Search Tenant / unit"));
  fireEvent.change(screen.getByLabelText("Property"), { target: { value: "2" } });
  await waitFor(() => expect(mockCalls[mockCalls.length - 1]).toMatchObject({ property: "2", unit: "" }));
  expect(screen.getByText("Property: Hawalli Residence")).toBeInTheDocument();
  // Only that property's units.
  expect(within(screen.getByLabelText("Unit")).queryByText(/Shop 1A/)).not.toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Unit"), { target: { value: "9" } });
  await waitFor(() => expect(mockCalls[mockCalls.length - 1]).toMatchObject({ property: "2", unit: "9" }));
  expect(screen.getByText("Unit: Flat 4B · Hawalli Residence")).toBeInTheDocument();
  // Another property drops a unit that isn't one of its own.
  fireEvent.change(screen.getByLabelText("Property"), { target: { value: "3" } });
  await waitFor(() => expect(mockCalls[mockCalls.length - 1]).toMatchObject({ property: "3", unit: "" }));
});

test("the Bank transfers tab shows a property's part of each transfer", async () => {
  setup();
  await screen.findByRole("table");
  fireEvent.click(screen.getByRole("tab", { name: /Bank transfers/ }));
  await screen.findByText("2026000047");
  fireEvent.click(screen.getByTitle("Filter by Payments"));
  fireEvent.change(screen.getByLabelText("Property"), { target: { value: "2" } });
  expect(await screen.findByText("of 13,420.000")).toBeInTheDocument();
  expect(screen.getByText("Property: Hawalli Residence")).toBeInTheDocument();
});
