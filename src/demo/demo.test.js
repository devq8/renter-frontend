// Demo mode: the real API modules, with demo mode on, must answer from the
// fixtures and never send a request.
import axios from "axios";
import dayjs from "dayjs";
import { setDemoMode, shouldUseDemoAdapter } from "./adapter";
import * as fx from "./fixtures";
import { resolveDemoGet } from "./router";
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

describe("both languages", () => {
  // Arabic letters and no Latin ones.
  const arabic = (text) => /[\u0600-\u06FF]/.test(text || "") && !/[A-Za-z]/.test(text);
  const notArabic = (list) => list.filter((text) => !arabic(text));

  test("every name has its Arabic", () => {
    const named = [fx.areas, fx.banks, fx.floors, fx.unitTypes, fx.invoiceTypes, fx.properties];
    named.forEach((list) => expect(notArabic(list.map((x) => x.name_ar))).toEqual([]));
    expect(notArabic(fx.properties.flatMap((p) => [p.address_ar, p.company_name_ar, ...p.owner_name_ar]))).toEqual([]);
    expect(notArabic(fx.tenants.flatMap((t) => [t.user.arabic_name, t.address_ar]))).toEqual([]);
    expect(notArabic(fx.owners.map((o) => o.user.arabic_name))).toEqual([]);
    expect(notArabic([fx.company.legal_name_ar, fx.company.address_ar])).toEqual([]);
    expect(notArabic(fx.lastCollections.flatMap((p) => [p.name_ar, p.address_ar]))).toEqual([]);
  });

  test("invoices and contracts carry it", () => {
    expect(notArabic(fx.invoices.flatMap((i) => [i.invoice_title_ar, i.invoice_type_ar]))).toEqual([]);
    expect(
      notArabic(
        fx.contracts.flatMap((c) => [
          c.unit.property_fk.name_ar,
          c.unit.property_fk.area.name_ar,
          c.unit.unit_type.name_ar,
          c.unit.floor_name_ar,
        ]),
      ),
    ).toEqual([]);
    const summary = resolveDemoGet("api/invoices/summary/", {}, "");
    expect(notArabic([...summary.types, ...summary.properties].map((x) => x.name_ar))).toEqual([]);
  });

  test("lookup lists follow ?language=", async () => {
    expect((await getAreas("ar")).data[0].name).toBe(fx.areas[0].name_ar);
    expect((await getInvoiceTypes("ar")).data[0]).toEqual({ value: "Rent", label: "إيجار" });
  });

  test("invoices can be searched by the Arabic tenant name", async () => {
    const name = fx.tenants[0].user.arabic_name;
    const found = await getInvoicesPage({ search: name });
    expect(found.count).toBeGreaterThan(0);
    expect(found.results.every((i) => i.contract.tenant.user.arabic_name === name)).toBe(true);
  });
});

test("demo phone numbers belong to nobody", () => {
  const numbers = [
    ...fx.tenants.map((t) => t.user.mobile),
    ...fx.contracts.map((c) => c.notification_mobile),
  ];
  numbers.forEach((n) => expect(n).toMatch(/^0000\d{4}$/));
});

describe("figures agree between pages", () => {
  const blocked = fx.contracts.find((c) => c.status === "BLOCKED");
  const tenantId = blocked.tenant.user.id;

  test("a late tenant owes the sum of their overdue invoices", async () => {
    const owed = fx.invoices
      .filter((i) => i.contractId === blocked.id && i.invoice_status === "Overdue")
      .reduce((a, i) => a + Number(i.remaining_amount), 0);
    expect(owed).toBeGreaterThan(0);
    expect(Number(blocked.total_overdue_amount)).toBeCloseTo(owed, 3);
    expect(Number((await getTenants(tenantId)).figures.overdue)).toBeCloseTo(owed, 3);
  });

  test("a tenant's invoices and payments are their own", () => {
    const get = (path) => resolveDemoGet(path, { tenant: String(tenantId), page_size: "200" }, "").results;
    const invoices = get("api/invoices/");
    expect(invoices.length).toBeGreaterThan(0);
    expect(invoices.every((i) => i.contract.tenant.user.id === tenantId)).toBe(true);
    expect(get("api/payments/all/").length).toBeGreaterThan(0);
  });

  test("the invoice page is complete", () => {
    const paid = fx.invoices.find((i) => i.contractId === blocked.id && i.invoice_status === "Paid");
    const page = resolveDemoGet(`api/invoices/${paid.id}/page/`, {}, "");
    const own = new Set(fx.contracts.filter((c) => c.tenant.user.id === tenantId).map((c) => c.id));
    expect(page.recent.length).toBeGreaterThan(0);
    expect(page.recent.every((i) => own.has(i.contract))).toBe(true);
    expect(page.contract).toMatchObject({ rent: blocked.rent, end: blocked.end_date });
    expect(page.payment.share).toBe(paid.payable_amount);
  });

  test("running contracts have not run out, and a blocked tenant stopped paying", () => {
    const today = dayjs().format("YYYY-MM-DD");
    fx.contracts
      .filter((c) => c.status !== "EXPIRED")
      .forEach((c) => expect(c.end_date >= today).toBe(true));
    const rents = fx.invoices.filter((i) => i.contractId === blocked.id && i.invoice_type === "Rent");
    const firstUnpaid = rents.filter((i) => i.invoice_status !== "Paid").map((i) => i.due_date).sort()[0];
    expect(rents.filter((i) => i.invoice_status === "Paid" && i.due_date > firstUnpaid)).toEqual([]);
  });

  test("businesses rent in the commercial property only", () => {
    fx.contracts.forEach((c) => {
      const prop = fx.properties.find((p) => p.id === c.unit.property_fk.id);
      expect(!!c.tenant.user.company_name_en).toBe(prop.property_type === "commercial");
    });
  });

  test("the property page has monthly collections", async () => {
    const overview = await getPropertyOverview(1);
    expect(overview.last_year_collections[1].month).toMatch(/^\d{1,2}\/\d{2}$/);
    expect(Number(overview.last_year_collections[1].total_rents)).toBeGreaterThan(0);
  });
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
