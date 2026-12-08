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
    const groups = { paid: ["captured"], pending: ["pending", "attempted"] };
    const rows = mockPayments.filter((p) => (!q.status || (groups[q.status] || [q.status]).includes(p.payment_status)) && (!q.id || String(p.id) === String(q.id)));
    return { count: rows.length, next: null, previous: null, results: rows };
  },
  getPaymentSummary: async () => ({
    collected: { month: "2026-11", amount: "692.500", count: 2, previous: "554.000", change_pct: 25 },
    overdue: { amount: "3940.000", count: 11 },
    total: 3,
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
  expect(t.getByLabelText("Open confirmation for payment №1286")).toHaveAttribute("href", "/payments/upi-66054190/1286");
  expect(screen.getByText("Showing 3 of 3")).toBeInTheDocument();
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
