import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import PropertyDetailsPage from "./PropertyDetailsPage";

const contract = (id, extra = {}) => ({
  id,
  rent: "300.000",
  end_date: "2030-01-31",
  flexible: false,
  total_pending_amount: "0.000",
  tenant: { user: { english_name: `Tenant ${id}`, arabic_name: `مستأجر ${id}` } },
  ...extra,
});
const unit = (id, number, active_contract = null) => ({
  id,
  number,
  floor: { id: 1, name: "1st floor", name_ar: "الأول" },
  unit_type: { id: 1, name: "Office", name_ar: "مكتب" },
  active_contract,
});

jest.mock("../../../utils/api/properties", () => ({
  getPropertyOverview: async () => ({
    id: 1,
    name: "Sharq 22",
    name_ar: "شرق ٢٢",
    property_type: "commercial",
    area: { name: "Sharq", name_ar: "شرق" },
    effective_plan: "rc_basic",
    last_year_collections: [{ month: "11/26", collections: 300, total_rents: 900 }],
    units: [],
  }),
  getUnitsList: async () => [
    unit(1, "101", contract(11)),
    unit(2, "102", contract(12, { flexible: true })),
    unit(3, "103"),
  ],
  upgradePropertyPlan: jest.fn(),
  updateProperty: jest.fn(),
  uploadPropertyDocument: jest.fn(),
}));
jest.mock("../../../utils/api/invoices", () => ({
  getInvoicesPage: async () => ({
    results: [{ invoice_type: "Rent", due_date: "2026-10-01", total_due: "300.000", contract: { unit: { id: 1 } } }],
  }),
}));

function setup(lang = "en") {
  localStorage.setItem("lang", lang);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={["/properties/1"]}>
        <Routes>
          <Route path="/properties/:id" element={<PropertyDetailsPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const unitRows = () => within(screen.getByRole("table")).getAllByRole("row").filter((r) => /Unit 10\d/.test(r.textContent));

test("shows the property with its plan and units", async () => {
  setup();
  expect(await screen.findByRole("heading", { level: 1, name: "Sharq 22" })).toBeInTheDocument();
  expect(screen.getAllByText("Basic Plan").length).toBeGreaterThan(0);
  expect(screen.getByText("Collected in November")).toBeInTheDocument();
  expect(await screen.findAllByText("Tenant 12")).not.toHaveLength(0);
  expect(unitRows()).toHaveLength(3);
});

test("the status column filter narrows the units", async () => {
  setup();
  await screen.findAllByText("Tenant 12");
  fireEvent.click(screen.getByRole("button", { name: "Filter by status" }));
  fireEvent.click(screen.getByRole("menuitemradio", { name: /Vacant/ }));
  expect(unitRows()).toHaveLength(1);
  expect(screen.getAllByText("Showing 1 of 3 units").length).toBeGreaterThan(0);
});

test("the unit column search narrows the units", async () => {
  setup();
  await screen.findAllByText("Tenant 12");
  fireEvent.click(screen.getByRole("button", { name: "Search by unit" }));
  fireEvent.change(screen.getByPlaceholderText("Unit number"), { target: { value: "102" } });
  expect(unitRows()).toHaveLength(1);
});

test("Arabic page uses the Arabic names and plan", async () => {
  setup("ar");
  expect(await screen.findByRole("heading", { level: 1, name: "شرق ٢٢" })).toBeInTheDocument();
  expect(screen.getAllByText("الباقة الأساسية").length).toBeGreaterThan(0);
});
