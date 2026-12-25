import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import MetersPage from "./MetersPage";
import MeterPage from "./MeterPage";

jest.mock("../../utils/toast/notify", () => ({ notify: { success: jest.fn(), info: jest.fn(), warning: jest.fn(), error: jest.fn() } }));

const link = (id, cid, pct, unit, tenant) => ({ id, percentage: pct, contract: { id: cid, status: "ACTIVE", unit: { number: unit, type: "Flat", type_ar: "شقة" }, tenant: { en: tenant, ar: tenant } } });
const meter = (id, number, o = {}) => ({
  id, number, type: "water", water_unit: "cubic_meter", unit: { en: "m³", ar: "م³" }, property: { id: 3, en: "Salmiya Tower", ar: "برج السالمية" },
  created_at: "2026-01-02T10:00:00Z", initial: { value: 100, date: "2026-01-02" }, last: { value: 1520, date: "2026-11-20", usage: 40 },
  avg_per_day: 1.5, readings_count: 2, share_total: 100, links: [link(7, 31, 100, "4", "Fahad")], can_delete: false, ...o,
});
const mockRows = [meter(1, "W-20410"), meter(2, "E-500", { type: "electric", water_unit: null, unit: { en: "kWh", ar: "ك.و.س" }, share_total: 90, links: [link(8, 32, 90, "5", "Ali")] })];
const mockApi = { bulk: jest.fn(async () => [{}]), update: jest.fn(async () => ({ id: 1 })) };
jest.mock("../../utils/api/meters", () => ({
  getMeterRows: async () => ({ results: mockRows, can_edit: true }),
  getMeter: async (id) => ({
    ...mockRows.find((m) => String(m.id) === String(id)),
    readings: [
      { id: 51, date: "2026-11-20", value: 1520, usage: 40, fee: "0.750", photo: "https://x/p.jpg", invoices: [901] },
      { id: 50, date: "2026-10-20", value: 1480, usage: 1380, fee: "0.000", photo: "", invoices: [] },
    ],
    invoices: [{ id: 901, from: "2026-10-20", to: "2026-11-20", amount: "18.250", status: "Upcoming", contract: link(7, 31, 100, "4", "Fahad").contract }],
    can_edit: true,
  }),
  getMeterOptions: async () => ({ properties: [{ id: 3, en: "Salmiya Tower", ar: "برج السالمية", contracts: [link(7, 31, 100, "4", "Fahad").contract, link(9, 33, 0, "6", "Sara").contract] }] }),
  addBulkReadings: (...a) => mockApi.bulk(...a),
  updateMeter: (...a) => mockApi.update(...a),
  addMeter: async () => ({ id: 3 }),
  deleteMeter: async () => ({}),
}));

function Where() {
  return <span data-testid="where">{useLocation().pathname}</span>;
}
function renderAt(path) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/meters" element={<MetersPage />} />
          <Route path="/meters/bulk_readings" element={<MetersPage />} />
          <Route path="/meters/:id" element={<MeterPage />} />
          <Route path="*" element={null} />
        </Routes>
        <Where />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  window.innerWidth = 1440;
  localStorage.setItem("lang", "en");
  mockApi.bulk.mockClear();
});

test("list: cards, rows, filter and open", async () => {
  renderAt("/meters");
  expect(await screen.findByText("W-20410")).toBeInTheDocument();
  expect(screen.getByText("Across 1 property")).toBeInTheDocument();
  expect(screen.getByText("Check the unit shares")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Filter by type" }));
  fireEvent.click(screen.getByRole("menuitemradio", { name: /Electricity/ }));
  expect(screen.queryByText("W-20410")).not.toBeInTheDocument();
  // Share filter: only meters whose shares add up to 100 %.
  fireEvent.click(screen.getByRole("button", { name: "Sort and filter by total share" }));
  fireEvent.click(screen.getByRole("menuitemradio", { name: /Adds up to 100 %/ }));
  expect(screen.getByText("No meters match")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Clear search and filters" }));
  expect(screen.getByText("W-20410")).toBeInTheDocument();
  fireEvent.click(screen.getByText("E-500"));
  expect(screen.getByTestId("where").textContent).toBe("/meters/2");
});

test("bulk readings: errors, then save", async () => {
  renderAt("/meters/bulk_readings");
  await screen.findByRole("heading", { name: "Add bulk readings" });
  const picker = (await screen.findAllByRole("listbox", { name: "Meters" }))[0];
  fireEvent.click(screen.getByRole("button", { name: "Save readings" }));
  expect(await screen.findByText("Meter is required")).toBeInTheDocument();
  fireEvent.click(within(picker).getByText("W-20410"));
  fireEvent.change(screen.getByLabelText("New reading"), { target: { value: "1500" } });
  expect(screen.getByText("The new reading must be greater than the last reading of 1,520.")).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("New reading"), { target: { value: "1530" } });
  fireEvent.click(screen.getByRole("button", { name: "Save readings" }));
  await waitFor(() => expect(mockApi.bulk).toHaveBeenCalledWith([{ meter_id: 1, reading: "1530", municipality_fee: "0.000" }]));
  expect(await screen.findByRole("heading", { name: "Readings saved" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Done" }));
  await waitFor(() => expect(screen.getByTestId("where").textContent).toBe("/meters"));
});

test("details: add a reading for this meter", async () => {
  renderAt("/meters/1");
  fireEvent.click(await screen.findByRole("button", { name: "Add reading" }));
  expect(screen.getByRole("heading", { name: "Add reading" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Add row" })).not.toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("New reading"), { target: { value: "1540" } });
  fireEvent.click(screen.getByRole("button", { name: "Save reading" }));
  await waitFor(() => expect(mockApi.bulk).toHaveBeenCalledWith([{ meter_id: 1, reading: "1540", municipality_fee: "0.000" }]));
  expect(await screen.findByRole("heading", { name: "Reading saved" })).toBeInTheDocument();
});

test("details: readings with invoice link, units, edit shares", async () => {
  renderAt("/meters/1");
  expect(await screen.findByRole("heading", { name: /W-20410/ })).toBeInTheDocument();
  expect(screen.getAllByText("№901").length).toBeGreaterThan(0);
  fireEvent.click(screen.getByRole("tab", { name: /Units and contracts/ }));
  expect(within(screen.getByRole("table")).getByText("Fahad")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Edit" }));
  expect(await screen.findByText("This meter has readings")).toBeInTheDocument();
  expect(screen.getByLabelText(/^Meter number/)).toBeDisabled();
  fireEvent.change(screen.getByLabelText("Share for unit 1"), { target: { value: "70" } });
  expect(screen.getByText("Shares don't add up to 100 %")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
  await waitFor(() => expect(mockApi.update).toHaveBeenCalledWith(1, { contracts: [{ contract: 31, percentage: 70 }] }));
});

test("details: the server's error on the shares shows on the Edit form", async () => {
  mockApi.update.mockRejectedValueOnce({ response: { status: 400, data: { errors: { contracts: ["This contract has ended."] } } } });
  renderAt("/meters/1");
  expect(await screen.findByRole("heading", { name: /W-20410/ })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Edit" }));
  expect(await screen.findByText("This meter has readings")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
  expect(await screen.findByText("This contract has ended.")).toBeInTheDocument();
});
