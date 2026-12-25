import React from "react";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Checkout, { CheckoutView } from "./Checkout";
import { getCheckoutDetails, getPaymentsList, paymentResponse, sendPayment } from "../../utils/api/payment";

jest.mock("../../utils/api/payment", () => ({
  getOwnerTopUp: jest.fn(),
  payOwnerTopUp: jest.fn(),
  getCheckoutDetails: jest.fn(),
  getPaymentsList: jest.fn(),
  paymentResponse: jest.fn(),
  sendPayment: jest.fn(),
}));
jest.mock("react-toastify", () => ({ toast: Object.assign(jest.fn(), { dismiss: jest.fn() }) }));

const inv = (id, due, amount, extra = {}) => ({
  id,
  invoice_title: `Rent ${due.slice(0, 7)}`,
  invoice_type: "Rent",
  invoice_status: "Overdue",
  invoice_date: due,
  due_date: due,
  invoice_amount: String(amount),
  discount_value: "0",
  ...extra,
});

const checkout = {
  tenant: { cid: "290010112345", user: { id: 9, english_name: "Sample Tenant", arabic_name: "مستأجر تجريبي", mobile: "96555551234", email: "t@example.com" } },
  contracts: [
    {
      id: 42,
      flexible: true,
      start_date: "2026-01-01",
      rent: "350",
      unit: { number: "4", floor_name: "2", property_fk: { name: "Sharq 22", name_ar: "شرق 22" } },
      invoices: [inv(1, "2026-11-01", 350), inv(2, "2026-12-01", 350, { invoice_status: "Upcoming", discount_value: "50" })],
    },
  ],
};

const payment = (id, date, status, method = "KNET") => ({
  id,
  payment_date: date,
  payment_status: status,
  payment_method: method,
  payment_amount: "350.000",
  reference_token: "tok-" + id,
  contracts: [{ id: 42, unit: { number: "4", property_fk: { name: "Sharq 22" } }, invoices: [{ ...inv(1, "2026-11-01", 350), amount_allocated: "350" }] }],
});

const renderAt = (url, pattern, element) => {
  localStorage.setItem("lang", "en");
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[url]}>
        <Routes>
          <Route path={pattern} element={element} />
          <Route path="/payments/:unique_payment_identifier/:payment_id" element={<CheckoutView view="receipt" />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
};

beforeEach(() => {
  jest.clearAllMocks();
  getCheckoutDetails.mockResolvedValue({ data: checkout });
});

test("lists the invoices, all selected, and pays the selection with KNET", async () => {
  sendPayment.mockResolvedValue({ data: { payment_url: "https://pay.example/1" } });
  delete window.location;
  window.location = { href: "" };
  renderAt("/checkout/abc", "/checkout/:unique_payment_identifier", <Checkout />);

  expect(await screen.findByRole("heading", { name: "Sharq 22" })).toBeInTheDocument();
  expect(screen.getByText("Sample Tenant")).toBeInTheDocument();
  const rows = screen.getAllByRole("checkbox");
  expect(rows).toHaveLength(2);
  await waitFor(() => rows.forEach((r) => expect(r).toHaveAttribute("aria-checked", "true")));
  // 350 + (350 − 50) in the summary.
  const summary = screen.getByRole("complementary", { name: "Payment summary" });
  expect(within(summary).getAllByText("650.000").length).toBeGreaterThan(0);

  fireEvent.click(within(summary).getByRole("button", { name: /Pay with KNET/ }));
  await waitFor(() => expect(window.location.href).toBe("https://pay.example/1"));
  expect(sendPayment).toHaveBeenCalledWith(expect.objectContaining({ amount: "650.000", paymentType: 1, invoices: [1, 2] }));
});

test("flexible contracts pay oldest first: unticking a month unticks the later ones", async () => {
  renderAt("/checkout/abc", "/checkout/:unique_payment_identifier", <Checkout />);
  const [nov, dec] = await screen.findAllByRole("checkbox");
  fireEvent.click(nov);
  expect(nov).toHaveAttribute("aria-checked", "false");
  expect(dec).toHaveAttribute("aria-checked", "false");
  expect(screen.getByText("Select the invoices you want to pay.")).toBeInTheDocument();
  const summary = screen.getByRole("complementary", { name: "Payment summary" });
  expect(within(summary).getByRole("button", { name: /Pay with KNET/ })).toBeDisabled();
  // Keyboard: Space ticks the later month, which ticks the earlier one too.
  fireEvent.keyDown(dec, { key: " " });
  expect(nov).toHaveAttribute("aria-checked", "true");
  expect(dec).toHaveAttribute("aria-checked", "true");
});

test("no invoices: all caught up, with a link to the history", async () => {
  getCheckoutDetails.mockResolvedValue({ data: { ...checkout, contracts: [] } });
  renderAt("/checkout/abc", "/checkout/:unique_payment_identifier", <Checkout />);
  expect(await screen.findByText("All caught up")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "View payment history" })).toBeInTheDocument();
});

test("a bad link", async () => {
  getCheckoutDetails.mockRejectedValue({ response: { status: 404 } });
  renderAt("/checkout/nope", "/checkout/:unique_payment_identifier", <Checkout />);
  expect(await screen.findByText("This link isn't valid")).toBeInTheDocument();
});

test("payment history: filter by status from the column menu, open a receipt", async () => {
  getPaymentsList.mockResolvedValue({
    data: { payments: [payment(501, "2026-12-11T10:00:00", "captured"), payment(502, "2026-11-02T10:00:00", "failed")] },
  });
  paymentResponse.mockResolvedValue({ data: { payment: payment(501, "2026-12-11T10:00:00", "captured") } });
  renderAt("/payments/abc", "/payments/:unique_payment_identifier", <CheckoutView view="history" />);

  const table = await screen.findByRole("table");
  expect(within(table).getAllByRole("row")).toHaveLength(3);
  fireEvent.click(within(table).getByRole("button", { name: "Status" }));
  fireEvent.click(screen.getByRole("menuitemradio", { name: /Failed/ }));
  expect(within(table).getAllByRole("row")).toHaveLength(2);
  expect(within(table).getByText("502")).toBeInTheDocument();

  fireEvent.click(within(table).getByRole("button", { name: "Status" }));
  fireEvent.click(screen.getByRole("menuitemradio", { name: /All statuses/ }));
  fireEvent.click(within(table).getByRole("row", { name: "Open receipt for payment 501" }));
  expect(await screen.findByText("Payment successful")).toBeInTheDocument();
  expect(paymentResponse).toHaveBeenCalledWith(null, "501", "abc");
  expect(screen.getByRole("button", { name: /Download receipt/ })).toBeInTheDocument();
  expect(screen.getByText("tok-501")).toBeInTheDocument();
});

test("back from the gateway with a failed payment offers to try again", async () => {
  paymentResponse.mockResolvedValue({ data: { payment: { ...payment(503, "2026-12-11T10:00:00", "failed"), unique_payment_identifier: "abc" } } });
  renderAt("/checkout/response?data=xyz", "/checkout/response", <CheckoutView view="response" />);
  expect(await screen.findByText("Payment rejected")).toBeInTheDocument();
  expect(screen.getByText("The payment wasn't completed. Nothing was charged.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /Download receipt/ })).not.toBeInTheDocument();
});
