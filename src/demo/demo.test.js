// Demo mode: the real API modules, with demo mode on, must answer from the
// fixtures and never send a request.
import axios from "axios";
import { setDemoMode, shouldUseDemoAdapter } from "./adapter";
import {
  getContracts,
  getContractDetails,
  addContract,
} from "../utils/api/contracts";
import {
  getInvoices,
  getInvoicesPage,
  getInvoiceDetails,
} from "../utils/api/invoices";
import {
  getProperties,
  getPropertyOverview,
  getUnitsList,
  addProperty,
} from "../utils/api/properties";
import { getTenants, updateTenant } from "../utils/api/tenants";
import { listUnit, getUnitDetails } from "../utils/api/units";
import { getMeters, addBulkReadings } from "../utils/api/meters";
import {
  getAllPaymentsList,
  getPaymentDetails,
  getCheckoutDetails,
} from "../utils/api/payment";
import { getLastCollections } from "../utils/api/dashboard";
import { getAreas, getInvoiceTypes, getManagers } from "../utils/api/utils";

jest.mock("react-toastify", () => {
  const toast = jest.fn();
  toast.info = jest.fn();
  toast.error = jest.fn();
  toast.success = jest.fn();
  return { toast };
});

// Any request that escapes the demo adapter would go through axios' default
// adapter; fail loudly if that happens.
const realAdapter = axios.defaults.adapter;
beforeAll(() => {
  axios.defaults.adapter = () => {
    throw new Error("network request made in demo mode");
  };
  setDemoMode(true);
});
afterAll(() => {
  axios.defaults.adapter = realAdapter;
  setDemoMode(false);
});

test("lists return linked sample data in the API's shapes", async () => {
  const properties = await getProperties();
  expect(properties.length).toBe(3);
  expect(properties[0].area.name).toBeTruthy();
  expect(Array.isArray(properties[0].owner_name)).toBe(true);

  const contracts = await getContracts();
  expect(contracts.length).toBeGreaterThan(20 - 5);
  const statuses = new Set(contracts.map((c) => c.status));
  expect(statuses).toEqual(new Set(["ACTIVE", "BLOCKED", "EXPIRED"]));
  expect(typeof contracts[0].unit.floor).toBe("string");
  expect(contracts[0].tenant.user.english_name).toBeTruthy();

  const units = await getUnitsList(properties[0].id);
  expect(
    units.every((u) => typeof u.floor === "object" && u.unit_type.name),
  ).toBe(true);
  expect(units.some((u) => u.vacant)).toBe(true);
  expect(
    units.find((u) => !u.vacant).active_contract.tenant.user.english_name,
  ).toBeTruthy();

  const vacant = await listUnit(true);
  expect(vacant.length).toBeGreaterThan(0);
  expect(vacant.every((u) => u.vacant && u.property_fk.id)).toBe(true);

  const tenants = await getTenants();
  expect(tenants.length).toBe(12);
  expect(tenants[0].user.mobile).toMatch(/^\d{8}$/);
  expect(tenants[0].cid).toMatch(/^\d{12}$/);
});

test("details are axios responses where callers read .data", async () => {
  const contract = (await getContracts())[0];
  expect((await getContractDetails(contract.id)).data.id).toBe(contract.id);

  const invoices = await getInvoices({ contract_id: contract.id });
  expect(invoices.length).toBeGreaterThan(0);
  expect(invoices.every((inv) => inv.contract.id === contract.id)).toBe(true);
  expect(
    (await getInvoiceDetails(invoices[0].id)).data.contract.tenant
      .unique_payment_identifier,
  ).toBeTruthy();

  const unit = (await getUnitsList(1))[0];
  expect((await getUnitDetails(unit.id)).data.number).toBe(unit.number);

  const overview = await getPropertyOverview(1);
  expect(overview.number_of_units).toBeGreaterThan(0);

  expect((await getAreas("en")).data.length).toBeGreaterThan(0);
  expect((await getInvoiceTypes("en")).data[0]).toHaveProperty("value");
  expect((await getManagers())[0].legal_name).toBeTruthy();
});

test("paginated endpoints filter and page like DRF", async () => {
  const overdue = await getInvoicesPage({ status: "overdue", pageSize: 1 });
  expect(overdue.count).toBeGreaterThan(0);
  expect(overdue.results).toHaveLength(1);
  expect(overdue.results[0].invoice_status).toBe("Overdue");

  const page1 = await getInvoicesPage({ page: 1, pageSize: 20 });
  expect(page1.count).toBeGreaterThan(20);
  expect(new URL(page1.next).searchParams.get("page")).toBe("2");

  const meters = await getMeters({ contract: "not_null", page: 1 });
  expect(meters.count).toBeGreaterThan(0);
  expect(meters.results.every((m) => m.contract !== null)).toBe(true);

  const payments = await getAllPaymentsList({ page: 1, pageSize: 10 });
  expect(payments.results[0].payment_status).toBe("captured");
  const detail = await getPaymentDetails(payments.results[0].id);
  expect(detail.data.invoices.length).toBeGreaterThan(0);
});

test("dashboard has six months of collections per property", async () => {
  const dashboard = await getLastCollections();
  expect(dashboard).toHaveLength(3);
  dashboard.forEach((p) => {
    expect(p.last_year_collections).toHaveLength(6);
    expect(Number(p.last_year_collections[1].total_rents)).toBeGreaterThan(0);
  });
});

test("the tenant payment link of a demo tenant works", async () => {
  const contract = (await getContracts()).find((c) => c.status === "BLOCKED");
  const checkout = await getCheckoutDetails(
    contract.tenant.unique_payment_identifier,
  );
  expect(checkout.data.is_blocked).toBe(true);
  expect(checkout.data.contracts[0].invoices.length).toBeGreaterThan(0);
});

test("every write is refused without a request", async () => {
  const attempts = [
    addProperty({ name: "X" }),
    addContract({}),
    updateTenant({ english_name: "X" }, 101),
    addBulkReadings([{ meter_id: 1, reading: 5 }]),
  ];
  for (const attempt of attempts) {
    await expect(attempt).rejects.toMatchObject({
      response: { status: 403, data: { demo: true } },
    });
  }
});

test("unknown details are 404s, not network calls", async () => {
  await expect(getContractDetails(999999)).rejects.toMatchObject({
    response: { status: 404 },
  });
});

test("profile and settings still reach the backend in demo mode", () => {
  expect(shouldUseDemoAdapter("/api/profile/")).toBe(false);
  expect(shouldUseDemoAdapter("/api/profile/documents/")).toBe(false);
  expect(shouldUseDemoAdapter("/api/late-payment-policy/")).toBe(false);
  expect(shouldUseDemoAdapter("api/auth/signin/")).toBe(false);
  expect(shouldUseDemoAdapter("/api/properties/")).toBe(true);
});
