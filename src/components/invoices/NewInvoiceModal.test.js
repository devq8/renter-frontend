import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import NewInvoiceModal from "./NewInvoiceModal";
import { getContracts } from "../../utils/api/contracts";
import { createInvoice, createRentMonths, getNewInvoiceTypes, getRentMonths, uploadInvoiceDocument } from "../../utils/api/invoices";

jest.mock("../../utils/api/contracts", () => ({ getContracts: jest.fn() }));
jest.mock("../../utils/api/invoices", () => ({
  getNewInvoiceTypes: jest.fn(),
  createInvoice: jest.fn(),
  uploadInvoiceDocument: jest.fn(),
  getRentMonths: jest.fn(),
  createRentMonths: jest.fn(),
}));
jest.mock("react-toastify", () => ({ toast: { success: jest.fn(), error: jest.fn() } }));

const tr = (ar, en) => en;

function setup(props = {}) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const onClose = jest.fn();
  const onCreated = jest.fn();
  render(
    <QueryClientProvider client={qc}>
      <NewInvoiceModal open en dir="ltr" tr={tr} onClose={onClose} onCreated={onCreated} {...props} />
    </QueryClientProvider>,
  );
  return { onClose, onCreated };
}

beforeEach(() => {
  jest.clearAllMocks();
  getContracts.mockResolvedValue([
    {
      id: 9,
      status: "ACTIVE",
      rent: "450.000",
      tenant: { user: { english_name: "Fahad Salem" } },
      unit: { number: "12", property_fk: { name: "Alpha Tower" } },
    },
  ]);
  getNewInvoiceTypes.mockResolvedValue([{ id: 1, name: "Rent", name_ar: "إيجار" }, { id: 4, name: "Maintenance", name_ar: "صيانة" }]);
  createInvoice.mockResolvedValue({ id: 77 });
  uploadInvoiceDocument.mockResolvedValue({ id: 1 });
  getRentMonths.mockResolvedValue({ contract: 9, first: "2026-01", last: "2027-06", taken: ["2026-11"], rent: "450.000", due_day: 5 });
  createRentMonths.mockResolvedValue({ count: 3, invoices: [{ id: 81 }, { id: 82 }, { id: 83 }] });
});

// The free-form invoice (any type but Rent).
async function chooseMaintenance(label = /^Invoice type/) {
  const type = await screen.findByLabelText(label);
  await waitFor(() => expect(type).toHaveValue("1"));
  fireEvent.change(type, { target: { value: "4" } });
}

test("creates an invoice with its documents", async () => {
  const { onClose, onCreated } = setup();
  const contract = await screen.findByLabelText(/^Contract/);
  await screen.findByRole("option", { name: /Alpha Tower/ });
  fireEvent.change(contract, { target: { value: "9" } });
  await chooseMaintenance();
  fireEvent.change(screen.getByLabelText(/^Amount/), { target: { value: "45" } });
  fireEvent.change(screen.getByLabelText(/^Title \(English\)/), { target: { value: "AC repair" } });
  fireEvent.change(screen.getByLabelText(/^Document title/), { target: { value: "Lease" } });
  const file = new File(["%PDF"], "lease.pdf", { type: "application/pdf" });
  fireEvent.change(screen.getByTestId("ni-file"), { target: { files: [file] } });
  expect(screen.getByText("Lease")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Create invoice" }));
  await waitFor(() => expect(onCreated).toHaveBeenCalledWith({ id: 77 }));
  expect(createInvoice).toHaveBeenCalledWith(
    expect.objectContaining({ contract: 9, invoice_type: 4, invoice_title: "AC repair", invoice_amount: "45.000" }),
  );
  expect(uploadInvoiceDocument).toHaveBeenCalledWith(77, { file, title: "Lease" });
  expect(onClose).toHaveBeenCalled();
});

test("shows field errors instead of saving an incomplete invoice", async () => {
  setup();
  await screen.findByRole("option", { name: /Alpha Tower/ });
  await chooseMaintenance();
  fireEvent.click(screen.getByRole("button", { name: "Create invoice" }));
  const alerts = (await screen.findAllByRole("alert")).map((a) => a.textContent);
  expect(alerts).toEqual(expect.arrayContaining(["Select a contract", "Enter the invoice title", "Enter an amount above zero"]));
  expect(createInvoice).not.toHaveBeenCalled();
});

test("dates are typed day first and the invoice can be created cancelled", async () => {
  const { onCreated } = setup({ contractId: "9", lockContract: true });
  await screen.findByText("Fahad Salem");
  await chooseMaintenance();
  fireEvent.change(screen.getByLabelText(/^Amount/), { target: { value: "10" } });
  const due = screen.getByLabelText(/^Due date/);
  fireEvent.change(due, { target: { value: "15012027" } });
  expect(due).toHaveValue("15/01/2027");
  fireEvent.change(screen.getByLabelText(/^Title \(English\)/), { target: { value: "Rent" } });
  fireEvent.click(screen.getByRole("switch", { name: "Cancel invoice" }));
  expect(screen.getByText("The invoice is cancelled, so the tenant won't be notified.")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Create cancelled invoice" }));
  await waitFor(() => expect(onCreated).toHaveBeenCalled());
  expect(createInvoice).toHaveBeenCalledWith(expect.objectContaining({ due_date: "2027-01-15", cancelled: true }));
});

test("Arabic dates read right to left, day first", async () => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={qc}>
      <NewInvoiceModal open en={false} dir="rtl" tr={(ar) => ar} onClose={() => {}} />
    </QueryClientProvider>,
  );
  await chooseMaintenance(/^نوع الفاتورة/);
  const due = await screen.findByLabelText(/^تاريخ الاستحقاق/);
  expect(due).toHaveAttribute("dir", "rtl");
  fireEvent.change(due, { target: { value: "15012027" } });
  expect(due).toHaveValue("15\u200F/\u200F01\u200F/\u200F2027");
});

test("locked to a contract on the contract page", async () => {
  setup({ contractId: "9", lockContract: true });
  expect(await screen.findByText("Fahad Salem")).toBeInTheDocument();
  expect(screen.queryByLabelText(/^Contract/)).not.toBeInTheDocument();
});

test("maps backend field errors onto the form", async () => {
  createInvoice.mockRejectedValue({ response: { data: { discount_value: ["The discount can't be negative or more than the amount."] } } });
  setup({ contractId: "9", lockContract: true });
  await screen.findByText("Fahad Salem");
  await chooseMaintenance();
  fireEvent.change(screen.getByLabelText(/^Amount/), { target: { value: "10" } });
  fireEvent.change(screen.getByLabelText(/^Title \(Arabic\)/), { target: { value: "إيجار" } });
  fireEvent.click(screen.getByRole("button", { name: "Create invoice" }));
  expect(await screen.findByText("The discount can't be negative or more than the amount.")).toBeInTheDocument();
});

test("rent: picks a range of months and creates one invoice per month", async () => {
  jest.useFakeTimers({ doNotFake: ["setTimeout", "setInterval", "nextTick", "setImmediate", "queueMicrotask"] }).setSystemTime(new Date(2026, 11, 10));
  const { onCreated } = setup({ contractId: "9", lockContract: true });
  await screen.findByText("Fahad Salem");
  const months = await screen.findByRole("button", { name: /Choose the months/ });
  await waitFor(() => expect(months).toBeEnabled());
  fireEvent.click(months);
  expect(screen.getByRole("button", { name: "November 2026 · already invoiced" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "Next year" }));
  expect(screen.getByRole("button", { name: "July 2027" })).toBeDisabled(); // after the contract ends
  fireEvent.click(screen.getByRole("button", { name: "Previous year" }));
  fireEvent.click(screen.getByRole("button", { name: "October 2026" }));
  fireEvent.click(screen.getByRole("button", { name: "Next year" }));
  fireEvent.click(screen.getByRole("button", { name: "January 2027" }));
  fireEvent.click(screen.getByRole("button", { name: "Done" }));
  // November is already invoiced, so it's left out: October, December, January.
  expect(screen.getByText("Rent · October 2026")).toBeInTheDocument();
  expect(screen.queryByText("Rent · November 2026")).not.toBeInTheDocument();
  expect(screen.getByText("Rent · January 2027")).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText(/^Discount/), { target: { value: "50" } });
  expect(screen.getByText("1,200.000")).toBeInTheDocument(); // 3 × 400
  fireEvent.click(screen.getByRole("button", { name: "Create 3 invoices" }));
  await waitFor(() => expect(onCreated).toHaveBeenCalledWith({ id: 81 }));
  expect(createRentMonths).toHaveBeenCalledWith("9", { months: ["2026-10", "2026-12", "2027-01"], discount_value: "50.000" });
  expect(createInvoice).not.toHaveBeenCalled();
  jest.useRealTimers();
});

test("rent: needs at least one month", async () => {
  setup({ contractId: "9", lockContract: true });
  await screen.findByText("Fahad Salem");
  await screen.findByText("Choose at least one month to see the invoices.");
  expect(screen.getByRole("button", { name: "Create invoice" })).toBeDisabled();
});
