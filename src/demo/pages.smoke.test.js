import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import axios from "axios";
import { setDemoMode } from "./adapter";
import * as fx from "./fixtures";
import Dashboard from "../components/dashboard/home/HomeDashboard";
import PropertyList from "../components/properties/PropertyList";
import PropertyDetails from "../components/properties/PropertyDetails";
import TenantsPage from "../components/tenants/TenantsPage";
import TenantPage from "../components/tenants/TenantPage";
import ContractList from "../components/contracts/ContractList";
import ContractDetails from "../components/contracts/ContractDetails";
import InvoiceList from "../components/invoices/InvoiceList";
import InvoiceDetails from "../components/invoices/details/InvoiceDetailsPage";
import PaymentList from "../components/payments/PaymentList";
import MetersPage from "../components/meters/MetersPage";
import MeterPage from "../components/meters/MeterPage";
import LatePaymentPolicy from "../components/settings/LatePaymentPolicy";
import ContractNew from "../components/contracts/ContractNew";
import Checkout, { CheckoutView } from "../components/checkout/Checkout";
import { LangProvider } from "../components/auth/flow/lang";

beforeAll(() => {
  window.matchMedia =
    window.matchMedia ||
    (() => ({
      matches: false,
      addListener() {},
      removeListener() {},
      addEventListener() {},
      removeEventListener() {},
    }));
  window.scrollTo = () => {};
  global.ResizeObserver =
    global.ResizeObserver ||
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  axios.defaults.adapter = () => {
    throw new Error("network request made in demo mode");
  };
  setDemoMode(true);
});

const blocked = fx.contracts.find((c) => c.status === "BLOCKED");
const paidInvoice = fx.invoices.find((i) => i.invoice_status === "Paid");
// A payment and the payment link of the tenant who made it.
const payment = fx.payments[0];
const payerUpi = fx.invoices.find((i) => payment.invoiceIds.includes(i.id))
  .contract.tenant.unique_payment_identifier;
const PaymentHistory = () => <CheckoutView view="history" />;
const PaymentReceipt = () => <CheckoutView view="receipt" />;
const cases = [
  ["dashboard", "/dashboard", "/dashboard", Dashboard, fx.properties[0].name],
  [
    "property list",
    "/properties",
    "/properties",
    PropertyList,
    fx.properties[1].name,
  ],
  [
    "property details",
    "/properties/:id",
    "/properties/1",
    PropertyDetails,
    fx.properties[0].name,
  ],
  [
    "tenant list",
    "/tenants",
    "/tenants",
    TenantsPage,
    // Arabic by default.
    fx.tenants[0].user.arabic_name || fx.tenants[0].user.english_name,
  ],
  [
    "tenant details",
    "/tenants/:id",
    `/tenants/${blocked.tenant.user.id}`,
    TenantPage,
    blocked.tenant.user.arabic_name || blocked.tenant.user.english_name,
  ],
  [
    "contract list",
    "/contracts",
    "/contracts",
    ContractList,
    // Arabic by default, so the tenant's Arabic name when there is one.
    fx.contracts[0].tenant.user.arabic_name || fx.contracts[0].tenant.user.english_name,
  ],
  [
    "contract details",
    "/contracts/:id",
    `/contracts/${blocked.id}`,
    ContractDetails,
    // Arabic by default, so the tenant's Arabic name when there is one.
    blocked.tenant.user.arabic_name || blocked.tenant.user.english_name,
  ],
  [
    "invoice list",
    "/invoices",
    "/invoices",
    InvoiceList,
    fx.invoices[0].contract.tenant.user.english_name,
  ],
  [
    "invoice details",
    "/invoices/:id",
    `/invoices/${paidInvoice.id}`,
    InvoiceDetails,
    // Arabic by default.
    paidInvoice.invoice_title_ar || paidInvoice.invoice_title,
  ],
  [
    "payment list",
    "/payment",
    "/payment",
    PaymentList,
    `${fx.payments.length} دفعة من مستأجريك`,
  ],
  [
    "payment details",
    "/payment/:id",
    `/payment/${fx.payments[0].id}`,
    PaymentList,
    fx.payments[0].reference_token,
  ],
  ["meters", "/meters", "/meters", MetersPage, fx.meters[0].meter_number],
  ["meter details", "/meters/:id", `/meters/${fx.meters[0].id}`, MeterPage, fx.meters[0].property_fk],
  [
    "late payment",
    "/settings/late-payment",
    "/settings/late-payment",
    LatePaymentPolicy,
    null,
  ],
  [
    "new contract",
    "/contracts/new_contract",
    "/contracts/new_contract",
    ContractNew,
    null,
  ],
  [
    "checkout",
    "/checkout/:unique_payment_identifier",
    `/checkout/${blocked.tenant.unique_payment_identifier}`,
    Checkout,
    // The late-payment block message (pages render in Arabic by default).
    "بيانات تجريبية: العقد موقوف",
  ],
  [
    "payment history",
    "/payments/:unique_payment_identifier",
    `/payments/${payerUpi}`,
    PaymentHistory,
    String(payment.id),
  ],
  [
    "payment receipt",
    "/payments/:unique_payment_identifier/:payment_id",
    `/payments/${payerUpi}/${payment.id}`,
    PaymentReceipt,
    "إيصال دفع",
  ],
];

test.each(cases)(
  "%s renders demo data",
  async (name, pattern, url, Page, expected) => {
    const errors = [];
    const origError = console.error;
    console.error = (...a) => {
      errors.push(a.map(String).join(" "));
    };
    const qc = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={qc}>
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          {/* As in the app, where Layout provides the page language. */}
          <LangProvider>
            <MemoryRouter initialEntries={[url]}>
              <Routes>
                <Route path={pattern} element={<Page />} />
              </Routes>
            </MemoryRouter>
          </LangProvider>
        </LocalizationProvider>
      </QueryClientProvider>,
    );
    try {
      if (expected) {
        await waitFor(
          () =>
            expect(
              screen.getAllByText(
                new RegExp(
                  String(expected).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                ),
              ).length,
            ).toBeGreaterThan(0),
          { timeout: 3000 },
        );
      } else {
        await new Promise((r) => setTimeout(r, 300));
      }
    } finally {
      console.error = origError;
    }
    const crashes = errors.filter((e) =>
      /TypeError|Cannot read|is not a function|undefined is not|network request/.test(
        e,
      ),
    );
    expect(crashes).toEqual([]);
  },
);
