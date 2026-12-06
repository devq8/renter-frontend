import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import EndContractModal from "./EndContractModal";
import { getEndingPreview, endContractNow } from "../../../utils/api/contracts";

jest.mock("../../../utils/api/contracts", () => ({
  getEndingPreview: jest.fn(),
  endContractNow: jest.fn(),
}));
jest.mock("react-toastify", () => ({ toast: { success: jest.fn(), error: jest.fn() } }));

const preview = {
  contract: { id: 42, status: "ACTIVE", tenant: "Ali", tenant_ar: "علي", property: "Tower", property_ar: "البرج", unit: "5", unit_ar: "5", start_date: "2026-01-01", end_date: "2026-12-31", rent: "250.000" },
  today: "2026-12-06",
  move_out_date: "2026-12-06",
  can_end: true,
  problems: [],
  warnings: [],
  meters: [
    { id: 7, meter_number: "E-1", meter_type: "electricity", unit: "kWh", unit_ar: "ك.و.س", rate: "0.005", last_reading: 1000, last_reading_date: "2026-11-06", average_per_day: 10, percentage: 60, shared_with: [{ contract_id: 9, unit: "6", tenant: "Sara", tenant_ar: "سارة", percentage: 40, status: "ACTIVE" }] },
  ],
  has_shared_meters: true,
  invoices: [{ id: 1, title: "Rent - Nov", title_ar: "إيجار نوفمبر", due_date: "2026-11-01", amount: "250.000", days_late: 35, upcoming: false }],
  owed: "250.000",
  upcoming_invoices: [{ id: 2, title: "Rent - Jan", amount: "250.000", upcoming: true }],
  upcoming_total: "250.000",
  prepaid_after_move_out: [],
  deposit: { invoice_id: 3, amount: "300.000", paid: "300.000", status: "paid", held_by: "company", refund_route: "card", route_reason: "", route_reason_ar: "", existing_refund: null },
};

const renderModal = (props = {}) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <EndContractModal open contractId={42} onClose={jest.fn()} en dir="ltr" {...props} />
    </QueryClientProvider>
  );
};

it("walks the 5 steps and sends one request", async () => {
  getEndingPreview.mockResolvedValue(preview);
  endContractNow.mockResolvedValue({ status: "ended", refund: { status: "processing", refund_amount: "48.500", route: "card" } });
  const onDone = jest.fn();
  renderModal({ onDone });

  // 1. Date (defaults to the backend's move-out date)
  await screen.findByText("Waiver and vacating of the leased unit");
  fireEvent.click(screen.getByText("Next"));

  // 2. Meters: a reading is required, then the shared meter must be confirmed
  await screen.findByText("Electricity meter");
  fireEvent.click(screen.getByText("Next"));
  expect(screen.getByText("Enter the reading")).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText(/Reading at move-out/), { target: { value: "1300" } });
  expect(screen.getByText(/Usage 300 kWh · invoice 0.900 KD/)).toBeInTheDocument(); // 60% share
  expect(screen.getByText(/unit 6 · Sara \(40%\)/)).toBeInTheDocument();
  fireEvent.click(screen.getByText("Next"));
  expect(screen.getByText("Confirm billing the other contracts to continue")).toBeInTheDocument();
  fireEvent.click(screen.getByLabelText("I confirm billing the other contracts on the shared meters."));
  fireEvent.click(screen.getByText("Next"));

  // 3. Invoices: rent + new meter invoice, upcoming ones cancelled automatically
  await screen.findByText("Rent - Nov");
  expect(screen.getByText(/1 invoice for after the move-out/)).toBeInTheDocument();
  fireEvent.click(screen.getByText("Keep them for later payment"));
  fireEvent.click(screen.getByText("Next"));

  // 4. Deposit: deduct what's owed (250.900), refund the rest
  fireEvent.change(screen.getByLabelText("Security deposit settlement"), { target: { value: "deduct" } });
  expect(screen.getByText("Refund to tenant").nextSibling).toHaveTextContent("49.100 KD");
  fireEvent.click(screen.getByText("Next"));

  // 5. Summary + confirm
  const endBtn = screen.getByRole("button", { name: /End contract/ });
  expect(endBtn).toBeDisabled();
  fireEvent.click(screen.getByLabelText(/I confirm ending contract №42/));
  fireEvent.click(endBtn);

  await waitFor(() => expect(onDone).toHaveBeenCalled());
  expect(endContractNow).toHaveBeenCalledWith(42, {
    move_out_date: "2026-12-06",
    meters: [{ meter_id: 7, reading: 1300, municipality_fee: "0" }],
    invoices: "keep",
    confirm_shared_meters: true,
    deposit: { action: "deduct" },
  });
});

it("shows why a contract can't be ended", async () => {
  getEndingPreview.mockResolvedValue({ ...preview, can_end: false, problems: [{ code: "already_ended", error: "This contract has already ended.", error_ar: "x" }] });
  renderModal();
  expect(await screen.findByText("This contract has already ended.")).toBeInTheDocument();
  expect(screen.getByText("Next")).toBeDisabled();
});

it("sends the manager back to the step a backend error belongs to", async () => {
  getEndingPreview.mockResolvedValue({ ...preview, meters: [], invoices: [], upcoming_invoices: [], deposit: { status: "none" } });
  endContractNow.mockRejectedValue({ response: { status: 400, data: { code: "move_out_date", field: "move_out_date", error: "The move-out date can't be in the future.", error_ar: "x" } } });
  renderModal();
  await screen.findByText("Waiver and vacating of the leased unit");
  for (let i = 0; i < 4; i += 1) fireEvent.click(screen.getByText("Next"));
  fireEvent.click(screen.getByLabelText(/I confirm ending contract №42/));
  fireEvent.click(screen.getByRole("button", { name: /End contract/ }));
  expect(await screen.findByText("The move-out date can't be in the future.")).toBeInTheDocument();
  expect(screen.getByText("Waiver and vacating of the leased unit")).toBeInTheDocument();
});

it("lets an owner-held deposit in the owner's wallet pay invoices, and says the refund waits for the wallet", async () => {
  getEndingPreview.mockResolvedValue({
    ...preview,
    meters: [],
    deposit: { ...preview.deposit, held_by: "owner", refund_route: "owner_wallet", can_deduct: true },
  });
  endContractNow.mockResolvedValue({
    status: "ended",
    refund: { status: "approved", refund_amount: "50.000", route: "owner_wallet", waiting_for_balance: true, pending_reason: "owner_balance" },
  });
  renderModal();
  await screen.findByText("Waiver and vacating of the leased unit");
  fireEvent.click(screen.getByText("Next"));
  fireEvent.click(screen.getByText("Next"));
  fireEvent.click(await screen.findByText("Keep them for later payment"));
  fireEvent.click(screen.getByText("Next"));
  fireEvent.change(screen.getByLabelText("Security deposit settlement"), { target: { value: "deduct" } });
  expect(screen.getByText(/owner’s share of their tenants’ next payments/)).toBeInTheDocument();
  expect(screen.getByText(/stays pending until the wallet holds enough/)).toBeInTheDocument();
});

