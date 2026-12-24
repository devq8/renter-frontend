import React from "react";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ContractModal, unitChoices } from "./ContractModal";
import ContractList from "../../contracts/ContractList";
import { LangProvider } from "../../auth/flow/lang";
import { listUnit } from "../../../utils/api/units";
import { getContracts } from "../../../utils/api/contracts";
import { lookupTenantByCid } from "../../../utils/api/tenants";

jest.mock("../../../utils/api/units", () => ({ listUnit: jest.fn() }));
jest.mock("../../../utils/api/contracts", () => ({ getContracts: jest.fn(), addContract: jest.fn(), uploadContractDocument: jest.fn() }));
jest.mock("../../../utils/api/tenants", () => ({
  lookupTenantByCid: jest.fn(),
  getTenantInviteUid: jest.fn(),
  sendTenantInvite: jest.fn(),
  updateTenant: jest.fn(),
}));

const apiUnits = [
  { id: 5, number: "7", vacant: false, property_fk: { id: 2, name: "Tower", name_ar: "البرج" } },
  { id: 6, number: "8", vacant: true, property_fk: { id: 3, name: "Villa", name_ar: "الفيلا" } },
];

beforeEach(() => {
  jest.clearAllMocks();
  localStorage.setItem("lang", "en");
  listUnit.mockResolvedValue(apiUnits);
  getContracts.mockResolvedValue([]);
  lookupTenantByCid.mockResolvedValue({ found: false });
});

const wrap = (ui) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>,
  );
};

test("unit choices: vacant first, let units kept, property from each unit", () => {
  expect(unitChoices(null, apiUnits, undefined, true)).toEqual([
    { id: 6, unit: "Unit 8", where: "Villa", vacant: true, property: 3 },
    { id: 5, unit: "Unit 7", where: "Tower", vacant: false, property: 2 },
  ]);
  const rows = [
    { id: 1, unit: "Unit 101", where: "1st floor", k: "paid" },
    { id: 2, unit: "Unit 102", where: "1st floor", k: "vacant" },
  ];
  expect(unitChoices(rows, null, "9", true).map((u) => [u.id, u.vacant, u.property])).toEqual([
    [2, true, "9"],
    [1, false, "9"],
  ]);
});

test("Contracts page: New contract opens the modal with every unit, tagged", async () => {
  wrap(<LangProvider><ContractList /></LangProvider>);
  fireEvent.click(await screen.findByRole("button", { name: /New contract/ }));
  // By name: the Contracts page has other dialogs (its filter popover).
  const dialog = await screen.findByRole("dialog", { name: "New contract" });
  const select = within(dialog).getByLabelText(/^Unit no\./);
  await waitFor(() => expect(within(select).getAllByRole("option").map((o) => o.textContent)).toEqual([
    "Select a unit",
    "Unit 8 · Villa · vacant",
    "Unit 7 · Tower · let",
  ]));
  // The tenant lookup is scoped to the chosen unit's property.
  fireEvent.change(select, { target: { value: "5" } });
  fireEvent.change(within(dialog).getByLabelText(/^Tenant civil ID/), { target: { value: "123456789012" } });
  fireEvent.click(within(dialog).getByRole("button", { name: "Find tenant" }));
  await waitFor(() => expect(lookupTenantByCid).toHaveBeenCalledWith("123456789012", 2));
});

test("Property page: only that property's units, no units API call", async () => {
  wrap(
    <ContractModal open onClose={() => {}} propertyId="9" en dir="ltr"
      units={[{ id: 2, unit: "Unit 102", where: "1st floor", k: "vacant" }]} />,
  );
  expect(await screen.findByLabelText(/^Unit no\./)).toHaveValue("2");
  expect(listUnit).not.toHaveBeenCalled();
});

test("Contracts page: the modal stays shut until asked for, and Close shuts it", async () => {
  wrap(<LangProvider><ContractList /></LangProvider>);
  const open = await screen.findByRole("button", { name: /New contract/ });
  expect(screen.queryByRole("dialog", { name: "New contract" })).toBeNull();
  fireEvent.click(open);
  const dialog = await screen.findByRole("dialog", { name: "New contract" });
  fireEvent.click(within(dialog).getByRole("button", { name: "Close" }));
  await waitFor(() => expect(screen.queryByRole("dialog", { name: "New contract" })).toBeNull());
});

test("closed modal renders nothing", () => {
  const { container } = wrap(<ContractModal open={false} onClose={() => {}} propertyId="9" en dir="ltr" units={[]} />);
  expect(container).toBeEmptyDOMElement();
});

test("Contracts page: opening a column filter places its popover", async () => {
  const { container } = wrap(<LangProvider><ContractList /></LangProvider>);
  await screen.findByRole("button", { name: /New contract/ });
  const filter = container.querySelector("details.wi-thf");
  const pop = filter.querySelector(".wi-thf-pop");
  expect(pop).not.toBeNull();
  filter.open = true;
  fireEvent(filter, new Event("toggle"));
  // Placed under its header (a throw in the toggle handler would leave it unset).
  expect(pop.style.top).not.toBe("");
});
