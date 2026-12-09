import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import OwnerTransfers from "./OwnerTransfers";
import OwnerTransfer from "./OwnerTransfer";
import { buildOwnerLine, buildOwnerRow, buildOwnersSummary, initials, periodLabel } from "./model";

let mockAdmin = true;
jest.mock("../../../utils/auth/account", () => ({
  useAccount: () => ({ isLoading: false, data: { is_admin: mockAdmin } }),
}));

const totals = (o) => ({
  collected: "0.000", commission: "0.000", allowance: "0.000", owner_fees: "0.000", mf_fee: "0.000",
  kept: "0.000", share: "0.000", transferred: "0.000", waiting: "0.000", payments: 0, waiting_payments: 0, transferred_payments: 0, ...o,
});
const fahad = {
  supplier_code: 2, holder: "Fahad Al-Mutairi", name: { en: "Fahad Al-Mutairi", ar: "فهد المطيري" }, owner: { en: "Fahad Al-Mutairi", ar: "" },
  bank: { en: "Boubyan Bank", ar: "بنك بوبيان" }, iban_last4: "4756", iban_masked: "KW81 •••• •••• 4756", status: "verified", units: 4,
  properties: [{ id: 2, name: "Hawalli Residence", name_ar: "" }, { id: 3, name: "Salmiya Tower", name_ar: "" }],
  totals: totals({ collected: "840.000", commission: "76.500", kept: "76.500", mf_fee: "6.500", share: "757.000", transferred: "225.000", waiting: "532.000", payments: 4, waiting_payments: 3, transferred_payments: 1 }),
  last_transfer: { id: 9, reference: "2026000047", date: "2026-11-26" },
};
const mishal = {
  supplier_code: 5, holder: "Mishal", name: { en: "Mishal Al-Rashidi", ar: "" }, bank: { en: "Gulf Bank", ar: "" }, iban_last4: "5521",
  status: "pending", units: 3, properties: [{ id: 7, name: "Qurain Villas" }], totals: totals(), last_transfer: null,
};
const payment = (id, date) => ({
  id, payment_date: date, payment_status: "captured", payment_amount: "200.000", payment_method: "KNET", reference_token: "abc",
  invoices: [{ id: 1, invoice_type: "Rent", payable_amount: "200.000", contract: { tenant: { english_name: "Ali" }, unit: { number: "4B", unit_type: "Flat", property: { name: "Hawalli Residence" } } } }],
});
const line = (id, state, extra = {}) => ({
  payment_id: id, state, collected: "200.000", commission: "18.000", allowance: "0.000", owner_fees: "0.000", mf_fee: "1.500",
  kept: "18.000", share: "180.500", transferred: state === "transferred" ? "180.500" : "0.000", waiting: state === "waiting" ? "180.500" : "0.000",
  transfers: state === "transferred" ? [{ id: 9, reference: "2026000047", date: "2026-11-26", amount: "180.500" }] : [],
  payment: payment(id, "2026-12-08T10:00:00+03:00"), ...extra,
});

const mockCalls = [];
jest.mock("../../../utils/api/payment", () => ({
  getOwnerTransfers: async (q) => {
    mockCalls.push(["list", q]);
    const owners = q.show === "waiting" ? [mockData.fahad] : [mockData.fahad, mockData.mishal];
    return {
      period: { range: q.range || "d30", from: "2026-11-10", to: "2026-12-09" },
      summary: { collected: "840.000", kept: "76.500", mf_fee: "6.500", share: "757.000", waiting: "532.000", transferred: "225.000", payments: 4, waiting_payments: 3, transferred_payments: 1, owners_waiting: 1 },
      owners,
      properties: [{ id: 2, name: "Hawalli Residence", name_ar: "" }],
    };
  },
  getOwnerTransfer: async (code, q) => {
    mockCalls.push(["one", code, q]);
    return {
      period: { range: q.range, from: null, to: null },
      account: { ...mockData.fahad },
      totals: mockData.fahad.totals,
      payments: [mockData.line(1682, "waiting"), mockData.line(1588, "transferred", { allowance: "5.000" })],
      transfers: [{ id: 9, reference: "2026000047", date: "2026-11-26", amount: "225.000", total: "225.000", payments: null, complete: true, account: null }],
    };
  },
  getOwnerStatement: jest.fn(async () => ({ blob: new Blob(["%PDF"]), filename: "owner-statement-2.pdf" })),
  getPaymentTransfer: async () => ({ id: 9, reference: "2026000047", items: [] }),
}));
const mockData = { fahad, mishal, line };

function Where() {
  const loc = useLocation();
  return <span data-testid="where">{loc.pathname + loc.search}</span>;
}

function renderAt(path) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/payment/owners" element={<OwnerTransfers />} />
          <Route path="/payment/owners/:code" element={<OwnerTransfer />} />
          <Route path="*" element={<Where />} />
        </Routes>
        <Where />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  localStorage.setItem("lang", "en");
  mockAdmin = true;
  mockCalls.length = 0;
});

test("model: rows, cards and lines add up", () => {
  expect(initials("Fahad Al-Mutairi")).toBe("FM");
  const r = buildOwnerRow(fahad, true);
  expect(r).toMatchObject({ name: "Fahad Al-Mutairi", bank: "Boubyan Bank", last4: "4756", review: false, keptAllTxt: "83.000", waitingTxt: "532.000", waitingNTxt: "3 payments", lastTxt: "26/11/2026", lastRef: "2026000047", propsTxt: "Hawalli Residence, Salmiya Tower", unitsTxt: "4 units" });
  expect(buildOwnerRow(mishal, true)).toMatchObject({ review: true, lastTxt: "—", lastRef: "No transfers yet", waitingNTxt: "—" });
  expect(buildOwnerRow(fahad, false).name).toBe("فهد المطيري");
  const s = buildOwnersSummary({ collected: "840", kept: "76.5", mf_fee: "6.5", share: "757", waiting: "532", transferred: "225", payments: 4, waiting_payments: 3, transferred_payments: 1, owners_waiting: 1 }, true);
  expect(s.share.delta).toBe("Net of 83.000 KD fees");
  expect(s.waiting.delta).toBe("3 payments, 1 owner");
  const l = buildOwnerLine(line(1588, "transferred", { allowance: "5.000" }), true);
  expect(l).toMatchObject({ done: true, transferTxt: "26/11/2026 · 2026000047", tenant: "Ali", keptNote: "incl. 5.000 allowance and fees" });
  expect(periodLabel({ range: "custom", from: "2026-11-01", to: "2026-11-30" }, true)).toBe("01/11/2026 – 30/11/2026");
  expect(periodLabel({ range: "month" }, false)).toBe("هذا الشهر");
});

test("owners list: cards, rows, filters in the URL, and a row opens the owner", async () => {
  renderAt("/payment/owners");
  expect(await screen.findByText("Fahad Al-Mutairi")).toBeInTheDocument();
  expect(screen.getByText("Mishal Al-Rashidi")).toBeInTheDocument();
  expect(screen.getByText("Under review")).toBeInTheDocument();
  expect(screen.getAllByText("532.000").length).toBeGreaterThan(0);
  expect(screen.getByText("Total · 2 owners")).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText("Show"), { target: { value: "waiting" } });
  await waitFor(() => expect(screen.queryByText("Mishal Al-Rashidi")).not.toBeInTheDocument());
  expect(mockCalls[mockCalls.length - 1][1]).toMatchObject({ show: "waiting" });

  fireEvent.change(screen.getByLabelText("Period"), { target: { value: "custom" } });
  expect(screen.getByLabelText("From")).toBeInTheDocument();
  fireEvent.click(screen.getByText("Fahad Al-Mutairi"));
  await waitFor(() => expect(screen.getByTestId("where").textContent).toMatch(/^\/payment\/owners\/2\?/));
  expect(screen.getByTestId("where").textContent).toContain("range=custom");
});

test("one owner: payments with their split, transfers tab and the statement", async () => {
  const api = require("../../../utils/api/payment");
  global.URL.createObjectURL = jest.fn(() => "blob:x");
  global.URL.revokeObjectURL = jest.fn();
  renderAt("/payment/owners/2?range=month");
  expect(await screen.findByText("№1682")).toBeInTheDocument();
  expect(mockCalls[0]).toEqual(["one", "2", { range: "month", from: "", to: "", property: "" }]);
  expect(screen.getByText("Verified")).toBeInTheDocument();
  expect(screen.getAllByText("Waiting").length).toBeGreaterThan(0);
  expect(screen.getByText("26/11/2026 · 2026000047")).toBeInTheDocument();
  expect(screen.getByText("incl. 5.000 allowance and fees")).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText("Transfer"), { target: { value: "transferred" } });
  expect(screen.queryByText("№1682")).not.toBeInTheDocument();
  expect(screen.getByText("Total · 1 payment")).toBeInTheDocument();

  fireEvent.click(screen.getByText("Statement"));
  await waitFor(() => expect(api.getOwnerStatement).toHaveBeenCalledWith("2", { range: "month", from: "", to: "", property: "" }, "en"));

  fireEvent.click(screen.getByRole("tab", { name: /Bank transfers/ }));
  const table = screen.getByRole("table");
  expect(within(table).getByText("2026000047")).toBeInTheDocument();
});

test("not an admin: no data", async () => {
  mockAdmin = false;
  renderAt("/payment/owners");
  expect(await screen.findByText("This page is for administrators only.")).toBeInTheDocument();
  expect(mockCalls).toEqual([]);
});
