import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import TenantsPage from "./TenantsPage";
import TenantPage from "./TenantPage";

let mockAdmin = false;
jest.mock("../../utils/auth/account", () => ({
  useAccount: () => ({ isLoading: false, data: { is_admin: mockAdmin } }),
}));
jest.mock("../../utils/toast/notify", () => ({ notify: { success: jest.fn(), info: jest.fn(), warning: jest.fn(), error: jest.fn() } }));

const tenant = (id, name, ar, o = {}) => ({
  user: { id, english_name: name, arabic_name: ar, mobile: "+965666000" + String(id).padStart(2, "0"), email: `${id}@x.com`, company_name_en: "", company_name_ar: "" },
  cid: `28504120${String(id).padStart(4, "0")}`,
  nationality: "KW",
  address: "Khaitan",
  address_ar: "خيطان",
  sponsor: "",
  sponsor_ar: "",
  paci: "",
  unique_payment_identifier: `upi-${id}`,
  figures: { contracts: 1, active: 1, rent: "300.000", due: "0.000", overdue: "0.000", since: "2026-01-01", status: "active", last_reminder: null },
  companies: [],
  verified: { mobile: true, email: true },
  linked_companies: 1,
  documents: 1,
  ...o,
});
const mockTenants = [
  tenant(1, "Fahad Al-Mutairi", "فهد المطيري", { figures: { contracts: 2, active: 1, rent: "450.000", due: "300.000", overdue: "300.000", since: "2025-03-01", status: "active", last_reminder: null }, linked_companies: 2 }),
  tenant(2, "Ali Hassan", "علي حسن", { figures: { contracts: 1, active: 0, rent: "0", due: "0", overdue: "0", since: null, status: "inactive", last_reminder: null } }),
];
const mockApi = {
  remind: jest.fn(async () => ({ sent: 1, sent_at: new Date().toISOString() })),
  update: jest.fn(async () => ({})),
};
jest.mock("../../utils/api/tenants", () => ({
  getTenantRows: async () => mockTenants,
  getTenant: async (id) => mockTenants.find((t) => String(t.user.id) === String(id)),
  getTenantContracts: async () => [
    { id: 11, status: "ACTIVE", rent: "300.000", start_date: "2026-01-01", end_date: "2026-12-31", unit: { number: "4B", unit_type: { name: "Flat" }, property_fk: { name: "Hawalli Residence" } } },
  ],
  getTenantInvoices: async () => [
    { id: 501, contract: { id: 11 }, invoice_type: "Rent", invoice_title: "Rent", from_date: "2026-11-01", to_date: "2026-11-30", invoice_date: "2026-11-01", due_date: "2026-11-05", payable_amount: "300.000", remaining_amount: "300.000", invoice_status: "Overdue", payments: [] },
  ],
  getTenantPayments: async () => [],
  getTenantDocuments: async () => [{ id: 3, name: "civil-id.jpg", description: "Civil ID", ext: "jpg", size: 2048, created_at: "2026-01-02T10:00:00Z", url: "https://files/civil-id.jpg" }],
  remindTenant: (...a) => mockApi.remind(...a),
  updateTenant: (...a) => mockApi.update(...a),
  getTenantInviteUid: async () => "UID123",
  sendTenantInvite: async () => ({}),
}));

function Where() {
  const loc = useLocation();
  return <span data-testid="where">{loc.pathname}</span>;
}

function renderAt(path) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/tenants" element={<TenantsPage />} />
          <Route path="/tenants/:id" element={<TenantPage />} />
          <Route path="*" element={null} />
        </Routes>
        <Where />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  window.innerWidth = 1440; // the desktop layout
  localStorage.setItem("lang", "en");
  mockAdmin = false;
  mockApi.remind.mockClear();
});

test("list: cards, rows, filters, reminder; managers get no edit", async () => {
  renderAt("/tenants");
  expect(await screen.findByText("Fahad Al-Mutairi")).toBeInTheDocument();
  expect(screen.getByText("2 tenants linked to your contracts")).toBeInTheDocument();
  expect(screen.getByText("1 active · 1 inactive")).toBeInTheDocument();
  expect(screen.getByText("Showing 2 of 2 tenants")).toBeInTheDocument();

  // Managers can view a tenant from the row menu, not edit one.
  const fahad = screen.getByRole("row", { name: /Fahad Al-Mutairi/ });
  fireEvent.click(within(fahad).getByRole("button", { name: "Options" }));
  expect(screen.getByRole("menuitem", { name: "View tenant" })).toBeInTheDocument();
  expect(screen.queryByRole("menuitem", { name: "Edit tenant" })).not.toBeInTheDocument();
  fireEvent.keyDown(document, { key: "Escape" });
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();

  // Ali owes nothing: his bell is off; Fahad's asks first, then sends.
  const bells = screen.getAllByRole("button", { name: /Send payment reminder|Nothing due to remind/ });
  expect(bells.filter((b) => b.disabled)).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", { name: "Send payment reminder" }));
  const ask = screen.getByRole("alertdialog", { name: "Send payment reminder?" });
  expect(within(ask).getByText("KD 300.000")).toBeInTheDocument();
  expect(mockApi.remind).not.toHaveBeenCalled();
  fireEvent.click(within(ask).getByRole("button", { name: "Send reminder" }));
  await waitFor(() => expect(mockApi.remind).toHaveBeenCalledWith(1));
  await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
  expect(screen.queryByRole("button", { name: "Send payment reminder" })).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Filter by status" }));
  fireEvent.click(screen.getByRole("menuitemradio", { name: /Inactive/ }));
  expect(screen.queryByText("Fahad Al-Mutairi")).not.toBeInTheDocument();
  fireEvent.click(screen.getByText("Ali Hassan"));
  expect(screen.getByTestId("where").textContent).toBe("/tenants/2");
});

test("list: the amount-due filter and the signup-link window", async () => {
  renderAt("/tenants");
  await screen.findByText("Fahad Al-Mutairi");
  fireEvent.click(screen.getByRole("button", { name: "Sort and filter by amount due" }));
  fireEvent.click(screen.getByRole("menuitemradio", { name: /Has overdue amount/ }));
  expect(screen.queryByText("Ali Hassan")).not.toBeInTheDocument();
  expect(screen.getByText("Fahad Al-Mutairi")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Send signup link" }));
  const dlg = screen.getByRole("dialog", { name: "Send signup link" });
  expect(await within(dlg).findByText(`${window.location.origin}/signup/tenant/UID123`)).toBeInTheDocument();
  fireEvent.click(within(dlg).getByRole("button", { name: "Send on WhatsApp" }));
  expect(within(dlg).getByLabelText(/Tenant's WhatsApp number/)).toHaveAttribute("aria-invalid", "true");
  fireEvent.click(within(dlg).getByRole("button", { name: "Cancel" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("admins edit from the row menu; the shared-profile note shows", async () => {
  mockAdmin = true;
  renderAt("/tenants");
  await screen.findByText("Fahad Al-Mutairi");
  const fahad = screen.getByRole("row", { name: /Fahad Al-Mutairi/ });
  fireEvent.click(within(fahad).getByRole("button", { name: "Options" }));
  fireEvent.click(screen.getByRole("menuitem", { name: "Edit tenant" }));
  expect(screen.getByText("Rents from 2 companies")).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText(/^Civil ID/), { target: { value: "12" } });
  fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
  expect(screen.getByText("Fix 1 field to save")).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText(/^Civil ID/), { target: { value: "285041200001" } });
  fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
  await waitFor(() => expect(mockApi.update).toHaveBeenCalledWith(expect.objectContaining({ cid: "285041200001", user: { english_name: "Fahad Al-Mutairi", arabic_name: "فهد المطيري" } }), 1));
});

test("details: cards, tabs and documents", async () => {
  renderAt("/tenants/1");
  expect(await screen.findByRole("heading", { name: /Fahad Al-Mutairi/ })).toBeInTheDocument();
  expect(await screen.findByText("Hawalli Residence")).toBeInTheDocument();
  expect(screen.getByText("Tenant rating")).toBeInTheDocument();
  expect(screen.getByText("1 unpaid invoice")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "More actions" })).not.toBeInTheDocument();

  expect(screen.getByText("Late, but pays")).toBeInTheDocument();
  expect(screen.getByText("KD 300.000 overdue")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("tab", { name: /Invoices/ }));
  expect(within(screen.getByRole("table")).getByText("№501")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("tab", { name: /Documents/ }));
  expect(await screen.findByText("Civil ID", { selector: "b" })).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Send payment link" }));
  expect(screen.getByText("Invoices included")).toBeInTheDocument();
  expect(screen.getByText("https://x.test/checkout/upi-1".replace("https://x.test", window.location.origin))).toBeInTheDocument();
});

test("tablet: the row actions sit in the menu", async () => {
  window.innerWidth = 800;
  renderAt("/tenants");
  const fahad = await screen.findByRole("row", { name: /Fahad Al-Mutairi/ });
  expect(within(fahad).queryByRole("button", { name: "Copy payment link" })).not.toBeInTheDocument();
  fireEvent.click(within(fahad).getByRole("button", { name: "Options" }));
  expect(screen.getByRole("menuitem", { name: "Copy payment link" })).toBeEnabled();
  fireEvent.click(screen.getByRole("menuitem", { name: "Send payment reminder" }));
  expect(screen.getByRole("alertdialog", { name: "Send payment reminder?" })).toBeInTheDocument();
});

test("phones, in Arabic: search and cards; the details tabs as cards", async () => {
  window.innerWidth = 375;
  localStorage.setItem("lang", "ar");
  renderAt("/tenants");
  expect(await screen.findByText("فهد المطيري")).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("البحث في المستأجرين"), { target: { value: "zzz" } });
  expect(screen.getByText("لا يوجد مستأجرون يطابقون «zzz»")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "مسح البحث" }));
  fireEvent.click(screen.getByText("علي حسن"));
  expect(screen.getByTestId("where").textContent).toBe("/tenants/2");
});

test("admins get More actions on the details page", async () => {
  mockAdmin = true;
  renderAt("/tenants/1");
  fireEvent.click(await screen.findByRole("button", { name: "More actions" }));
  fireEvent.click(screen.getByRole("menuitem", { name: "Edit tenant" }));
  expect(screen.getByRole("dialog", { name: "Edit tenant" })).toBeInTheDocument();
});
