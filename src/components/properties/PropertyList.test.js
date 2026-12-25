import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import PropertyList from "./PropertyList";

let mockCompany = true;
jest.mock("../../utils/auth/account", () => ({ useIsCompanyAccount: () => mockCompany }));
jest.mock("../../utils/api/dashboard", () => ({
  getAllCollections: async () => [
    {
      id: 1,
      name: "Sharq 22",
      name_ar: "شرق ٢٢",
      address: "Block 1",
      address_ar: "قطعة ١",
      area: { id: 1, name: "Sharq", name_ar: "شرق" },
      number_of_units: 4,
      vacancies: 1,
      total_rents: "1200.000",
      last_year_collections: [{ collections: 600, total_rents: 1200 }],
      overdue_rent_count: 1,
      overdue_rent_amount: "300.000",
      expiring_contracts: 0,
      company_name: "Sample Holdings Co.",
      company_name_ar: "شركة العينة القابضة",
    },
  ],
}));
jest.mock("../../utils/api/utils", () => ({ getAreas: async () => ({ data: [] }) }));

function setup({ lang = "en", url = "/properties" } = {}) {
  localStorage.setItem("lang", lang);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[url]}>
        <PropertyList />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  mockCompany = true;
});

test("names follow the page language", async () => {
  setup({ lang: "en" });
  expect((await screen.findAllByText("Sharq 22")).length).toBeGreaterThan(0);
  expect(screen.queryByText("شرق ٢٢")).not.toBeInTheDocument();
});

test("Arabic page shows the Arabic name and area", async () => {
  setup({ lang: "ar" });
  expect((await screen.findAllByText("شرق ٢٢")).length).toBeGreaterThan(0);
  expect(screen.getAllByText("شرق · قطعة ١").length).toBeGreaterThan(0);
  expect(screen.queryByText("Sharq 22")).not.toBeInTheDocument();
});

test("a company account sees New property", async () => {
  setup();
  await screen.findAllByText("Sharq 22");
  expect(screen.getByRole("button", { name: "New property" })).toBeInTheDocument();
});

test("an account without a company does not, even with ?new=1", async () => {
  mockCompany = false;
  setup({ url: "/properties?new=1" });
  await screen.findAllByText("Sharq 22");
  expect(screen.queryByRole("button", { name: "New property" })).not.toBeInTheDocument();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("?new=1 opens the modal for a company account", async () => {
  setup({ url: "/properties?new=1" });
  expect(await screen.findByRole("dialog")).toBeInTheDocument();
});

test("shows the KPI cards and the table totals", async () => {
  setup();
  await screen.findAllByText("Sharq 22");
  expect(screen.getByText("Occupancy rate")).toBeInTheDocument();
  expect(screen.getByText("3/4 units")).toBeInTheDocument();
  expect(screen.getByText("1 vacant unit")).toBeInTheDocument();
  expect(screen.getByText("Total · 1 property")).toBeInTheDocument();
});

test("the Property column search filters rows and can be cleared", async () => {
  setup();
  await screen.findAllByText("Sharq 22");
  fireEvent.click(screen.getByRole("button", { name: "Search properties" }));
  fireEvent.change(screen.getByPlaceholderText("Property name or area"), { target: { value: "nothing" } });
  expect(screen.getByText("No properties match your search.")).toBeInTheDocument();
  expect(screen.queryByRole("row", { name: "Sharq 22 details" })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
  expect(screen.getByRole("row", { name: "Sharq 22 details" })).toBeInTheDocument();
});
