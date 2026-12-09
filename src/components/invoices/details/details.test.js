import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import InvoiceDetailsPage from "./InvoiceDetailsPage";
import { auditEvents, buildPage, editPayload, editValues, reminderLock, statusNote, trackerSteps, validateEdit } from "./model";

jest.mock("../../../utils/toast/notify", () => ({ notify: { success: jest.fn(), info: jest.fn(), warning: jest.fn(), error: jest.fn() } }));

const page = (o = {}) => ({
  invoice: { id: 10482, title: "Rent November 2026", title_ar: "إيجار نوفمبر 2026", type: "Rent", type_ar: "إيجار", date: "2026-11-01", from: "2026-11-01", to: "2026-11-30", due: "2026-11-05", amount: "350.000", discount: "50.000", payable: "300.000", paid: "0.000", remaining: "300.000", description: "Rent for unit 12", description_ar: "", status: "overdue", cancelled_at: null, cancelled_by: null, ...(o.invoice || {}) },
  contract: { id: 412, status: "ACTIVE", start: "2026-01-01", end: "2026-12-31", rent: "350.000", deposit: "350.000", notify: "wap", notify_mobile: "+96598765432", notify_email: "a@x.com", property: { id: 1, en: "Salmiya Tower", ar: "برج السالمية", address: "", address_ar: "" }, unit: { number: "12", type: "Flat", type_ar: "شقة", floor: "Floor 3", floor_ar: "الدور 3" }, overdue: "1000.000", overdue_count: 3 },
  tenant: { id: 7, en: "Abdullah Al-Rashidi", ar: "عبدالله الرشيدي", mobile: "+96598765432", email: "a@x.com", cid: "287051201234", nationality: "KW", upi: "abc", avg_pay_day: 6 },
  payment: o.payment || null,
  attempts: [],
  documents: [],
  recent: [{ id: 10481, title: "Rent October 2026", title_ar: "", type: "Rent", type_ar: "", date: "2026-10-01", from: "2026-10-01", to: "2026-10-31", due: "2026-10-05", amount: "350.000", description: "", contract: 412, status: "overdue", paid_on: null, method: "" }],
  events: o.events || [
    { type: "created", at: "2026-11-01T07:00:00Z", actor: null },
    { type: "edited", at: "2026-11-02T10:00:00Z", actor: { id: 3, en: "Fahad", ar: "فهد" }, changes: [{ field: "due_date", before: "2026-11-03", after: "2026-11-05" }] },
    { type: "reminder", at: "2026-11-20T10:00:00Z", actor: null, channel: "whatsapp" },
    { type: "attempt", at: "2026-11-18T18:00:00Z", status: "failed", method: "KNET", gateway: "myfatoorah" },
  ],
  last_reminder: o.last_reminder || null,
  can: { edit: true, cancel: true, reactivate: false, remind: true, lock: null, mine: true, ...(o.can || {}) },
});

test("model: amounts, note, tracker, history, reminder lock", () => {
  const now = new Date(2026, 10, 25, 14, 0);
  const vm = buildPage(page(), true, now);
  expect(vm.inv).toMatchObject({ no: "10482", title: "Rent November 2026", payable: 300, discount: 50, status: "overdue" });
  expect(vm.note).toBe("Overdue 20 days");
  expect(buildPage(page(), false, now).inv.title).toBe("إيجار نوفمبر 2026");
  expect(statusNote("upcoming", new Date(2026, 10, 28), now, true)).toBe("Due in 3 days");
  expect(trackerSteps(vm).map((s) => [s.k, s.tone])).toEqual([["c", "done"], ["r", "done"], ["a", "err"], ["p", "pending"]]);
  expect(auditEvents(vm).map((e) => e.type)).toEqual(["edited", "created"]);
  expect(reminderLock(new Date(2026, 10, 25, 10, 0), now, true)).toEqual({ ago: "4 hours ago", left: "20 hours" });
  expect(reminderLock(new Date(2026, 10, 23), now, true)).toBeNull();
  expect(vm.contract.unit).toBe("Flat 12, Floor 3");
});

test("edit: only changed fields, validation", () => {
  const base = editValues(page());
  expect(base).toMatchObject({ invoice_amount: "350.000", discount_value: "50.000", due_date: "2026-11-05" });
  expect(editPayload({ ...base, invoice_amount: "350", due_date: "2026-11-07" }, base)).toEqual({ due_date: "2026-11-07" });
  expect(Object.keys(validateEdit({ ...base, discount_value: "400", due_date: "2026-10-01" }, true)).sort()).toEqual(["discount_value", "due_date"]);
});

const mockApi = { page: page(), edit: jest.fn(), cancel: jest.fn(), remind: jest.fn(async () => ({ sent: 1 })) };
jest.mock("../../../utils/api/invoices", () => ({
  getInvoicePage: async () => mockApi.page,
  editInvoice: (...a) => mockApi.edit(...a),
  cancelInvoiceNow: (...a) => mockApi.cancel(...a),
  reactivateInvoice: async () => mockApi.page,
  uploadInvoiceDocument: async () => ({}),
}));
jest.mock("../../../utils/api/tenants", () => ({ remindTenant: (...a) => mockApi.remind(...a) }));

function renderAt(path) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/invoices/:id" element={<InvoiceDetailsPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  window.innerWidth = 1440;
  localStorage.setItem("lang", "en");
  mockApi.page = page();
  mockApi.edit.mockReset();
  mockApi.cancel.mockReset();
});

test("unpaid: header, cards, reminder, edit and cancel", async () => {
  mockApi.edit.mockResolvedValue(page({ invoice: { due: "2026-11-07" } }));
  mockApi.cancel.mockResolvedValue(page({ invoice: { status: "cancelled" }, can: { edit: false, cancel: false, reactivate: true, lock: "cancelled" } }));
  renderAt("/invoices/10482");
  expect(await screen.findByRole("heading", { name: "Rent November 2026" })).toBeInTheDocument();
  expect(screen.getAllByText("Overdue").length).toBeGreaterThan(0);
  expect(screen.getByText("Salmiya Tower")).toBeInTheDocument();
  expect(screen.getByText("Day 6 of each month")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /Send a reminder/ }));
  fireEvent.click(await screen.findByRole("button", { name: /Send reminder/ }));
  await waitFor(() => expect(mockApi.remind).toHaveBeenCalledWith(7));

  fireEvent.click(screen.getByRole("button", { name: "More" }));
  fireEvent.click(screen.getByRole("menuitem", { name: /Edit invoice/ }));
  fireEvent.change(document.getElementById("ie-due").parentElement.querySelector('input[type="date"]'), { target: { value: "2026-11-07" } });
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(mockApi.edit).toHaveBeenCalledWith(10482, { due_date: "2026-11-07" }));

  fireEvent.click(screen.getByRole("button", { name: "More" }));
  fireEvent.click(screen.getByRole("menuitem", { name: /Cancel invoice/ }));
  fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: /Cancel invoice/ }));
  await waitFor(() => expect(mockApi.cancel).toHaveBeenCalledWith(10482, ""));
  expect(await screen.findByRole("button", { name: /Reactivate/ })).toBeInTheDocument();
});

test("paid: payment card, others, receipt", async () => {
  mockApi.page = page({
    invoice: { status: "paid", paid: "300.000", remaining: "0.000" },
    can: { edit: false, cancel: false, lock: "paid", remind: false },
    payment: {
      id: 8821, date: "2026-11-23T17:14:00Z", status: "captured", method: "APPLE_PAY", gateway: "myfatoorah", amount: "650.000", share: "300.000",
      transaction_id: "07072615400", reference_id: "2026112300881", bank_reference: "", authorization_id: "B7T2Q9", reference_token: "tok_7f3a9c21e84b4d0fa6b2c19e",
      others: [{ id: 10481, title: "Rent October 2026", title_ar: "", type: "Rent", type_ar: "", date: "2026-10-01", from: "2026-10-01", to: "2026-10-31", due: "2026-10-05", amount: "350.000", alloc: "350.000", description: "", contract: 412, place: { property: "Salmiya Tower", property_ar: "", unit: "12", unit_type: "Flat", unit_type_ar: "" } }],
    },
  });
  renderAt("/invoices/10482");
  expect(await screen.findByText("Payment successful")).toBeInTheDocument();
  expect(screen.getByText("Other invoices in this payment")).toBeInTheDocument();
  expect(screen.getByText("07072615400")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /View receipt/ }));
  const dlg = await screen.findByRole("dialog");
  expect(within(dlg).getByText("Invoices paid", { exact: false })).toBeInTheDocument();
  expect(within(dlg).getAllByText("Rent October 2026").length).toBeGreaterThan(0);
});
