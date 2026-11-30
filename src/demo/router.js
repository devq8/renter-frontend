// Answers the GET requests of src/utils/api/* from the demo fixtures, in the
// same shape the Django API returns, so components need no demo branches.
import * as fx from "./fixtures";

export class DemoNotFound extends Error {}

const DEFAULT_PAGE_SIZE = 20;

function paginate(items, params, ctx) {
  const pageSize = Number(params.page_size) || DEFAULT_PAGE_SIZE;
  const page = Math.max(1, Number(params.page) || 1);
  const start = (page - 1) * pageSize;
  const pageUrl = (n) => {
    const qs = new URLSearchParams({ ...params, page: String(n) });
    return `${ctx.baseURL}/${ctx.path}?${qs.toString()}`;
  };
  return {
    count: items.length,
    next: start + pageSize < items.length ? pageUrl(page + 1) : null,
    previous: page > 1 ? pageUrl(page - 1) : null,
    results: items.slice(start, start + pageSize),
  };
}

const matches = (text, ...fields) => {
  if (!text) return true;
  const needle = String(text).toLowerCase();
  return fields.some((f) =>
    String(f ?? "")
      .toLowerCase()
      .includes(needle),
  );
};

const strip = ({ contractId, propertyId, rentAmount, invoiceIds, ...rest }) =>
  rest;

function findOr404(list, predicate) {
  const item = list.find(predicate);
  if (!item) throw new DemoNotFound();
  return item;
}

const invoicesOfPayment = (payment) =>
  fx.invoices.filter((inv) => payment.invoiceIds.includes(inv.id)).map(strip);

function paymentWithInvoices(payment) {
  return { ...strip(payment), invoices: invoicesOfPayment(payment) };
}

function tenantByUpi(upi) {
  return findOr404(fx.tenants, (t) => t.unique_payment_identifier === upi);
}

function checkoutDetails(upi) {
  const tenant = tenantByUpi(upi);
  const own = fx.contracts.filter(
    (c) => c.tenant.user.id === tenant.user.id && c.status !== "EXPIRED",
  );
  return {
    is_blocked: own.some((c) => c.status === "BLOCKED"),
    blocked_message:
      "This is sample data: the contract is blocked for late payment.",
    blocked_message_ar: "بيانات تجريبية: العقد موقوف بسبب التأخر في السداد.",
    gateway_config: { myfatoorah_enabled: false },
    tenant: { user: tenant.user },
    contracts: own.map((c) => ({
      id: c.id,
      flexible: c.flexible,
      rent: c.rent,
      start_date: c.start_date,
      total_pending_amount: c.total_pending_amount,
      unit: {
        number: c.unit.number,
        unit_type: c.unit.unit_type,
        property_fk: { name: c.unit.property_fk.name },
      },
      invoices: fx.invoices
        .filter(
          (inv) =>
            inv.contractId === c.id &&
            !["Paid", "Cancelled"].includes(inv.invoice_status),
        )
        .map(strip),
    })),
  };
}

// [pattern, handler(match, params, ctx)]. First match wins, so specific paths
// come before their catch-all neighbours.
const routes = [
  // Contracts
  [/^api\/contracts\/$/, (m, p, ctx) => paginate(fx.contracts, p, ctx)],
  [
    /^api\/contracts\/(\d+)\/$/,
    (m) => findOr404(fx.contracts, (c) => c.id === Number(m[1])),
  ],

  // Dashboard
  [
    /^api\/dashboard\/last_collections\/$/,
    (m, p, ctx) => paginate(fx.lastCollections, p, ctx),
  ],
  [
    /^api\/dashboard\/expiring_contracts\/$/,
    (m, p, ctx) => paginate(fx.expiringContracts(Number(p.days) || 30), p, ctx),
  ],
  [
    /^api\/dashboard\/overdue_invoices\/$/,
    (m, p, ctx) =>
      paginate(fx.invoices.filter((inv) => inv.invoice_status === "Overdue").map(strip), p, ctx),
  ],
  [
    /^api\/dashboard\/last_invoices\/$/,
    (m, p, ctx) => paginate(fx.invoices.slice(0, 10).map(strip), p, ctx),
  ],

  // Invoices
  [
    /^api\/invoices\/$/,
    (m, p, ctx) => {
      const list = fx.invoices.filter(
        (inv) =>
          (!p.contract || inv.contractId === Number(p.contract)) &&
          (!p.status ||
            inv.invoice_status.toLowerCase() ===
              String(p.status).toLowerCase()) &&
          (!p.property || inv.propertyId === Number(p.property)) &&
          (!p.invoice_type || inv.invoice_type === p.invoice_type) &&
          matches(
            p.search,
            inv.invoice_title,
            inv.contract.tenant.user.english_name,
            inv.contract.unit.property_fk.name,
            inv.id,
          ),
      );
      return paginate(list.map(strip), p, ctx);
    },
  ],
  [
    /^api\/invoices\/(\d+)\/$/,
    (m) => strip(findOr404(fx.invoices, (inv) => inv.id === Number(m[1]))),
  ],

  // Settings
  [/^api\/late-payment-policy\/$/, () => fx.latePaymentPolicy],

  // Meters
  [
    /^api\/meters\/list\/$/,
    (m, p, ctx) => {
      const list = fx.meters.filter(
        (mt) =>
          (!p.contract ||
            (p.contract === "not_null"
              ? mt.contract !== null
              : mt.contract === Number(p.contract))) &&
          matches(p.search, mt.meter_number, mt.property_fk),
      );
      return paginate(list, p, ctx);
    },
  ],
  [
    /^api\/meters\/list\/(\d+)\/$/,
    (m) => findOr404(fx.meters, (mt) => mt.contract === Number(m[1])),
  ],

  // Payments
  [
    /^api\/payments\/all\/$/,
    (m, p, ctx) => {
      const list = fx.payments.filter(
        (pay) =>
          (!p.status || pay.payment_status === p.status) &&
          (!p.payment_method || pay.payment_method === p.payment_method) &&
          matches(p.search, pay.reference_token, pay.reference_id, pay.id),
      );
      return paginate(list.map(paymentWithInvoices), p, ctx);
    },
  ],
  [
    /^api\/payments\/$/,
    (m, p) => {
      const tenant = tenantByUpi(p.uid);
      const ownInvoiceIds = new Set(
        fx.invoices
          .filter(
            (inv) =>
              inv.contract.tenant.user.english_name ===
              tenant.user.english_name,
          )
          .map((inv) => inv.id),
      );
      return {
        tenant: { user: tenant.user },
        payments: fx.payments
          .filter((pay) => pay.invoiceIds.some((id) => ownInvoiceIds.has(id)))
          .map((pay) => ({ ...strip(pay), contracts: [] })),
      };
    },
  ],
  [
    /^api\/checkout\/receipt\/(\d+)\/$/,
    (m) =>
      paymentWithInvoices(
        findOr404(fx.payments, (pay) => pay.id === Number(m[1])),
      ),
  ],
  [
    /^api\/checkout\/response\/$/,
    () => {
      throw new DemoNotFound();
    },
  ],
  [
    /^api\/checkout\/([^/]+)\/$/,
    (m) => checkoutDetails(decodeURIComponent(m[1])),
  ],

  // Properties & units
  [/^api\/properties\/$/, (m, p, ctx) => paginate(fx.properties, p, ctx)],
  [
    /^api\/properties\/(\d+)\/$/,
    (m) => {
      const overview = fx.propertyOverview(Number(m[1]));
      if (!overview) throw new DemoNotFound();
      return overview;
    },
  ],
  [
    /^api\/units\/details\/(\d+)\/$/,
    (m) => strip(findOr404(fx.units, (u) => u.id === Number(m[1]))),
  ],
  [
    /^api\/units\/(\d+)\/$/,
    (m, p, ctx) =>
      paginate(
        fx.units.filter((u) => u.property_fk.id === Number(m[1])).map(strip),
        p,
        ctx,
      ),
  ],
  [
    /^api\/units\/$/,
    (m, p, ctx) => {
      const wantVacant =
        p.vacant === undefined || p.vacant === ""
          ? null
          : String(p.vacant) === "true";
      const list = fx.units.filter(
        (u) => wantVacant === null || u.vacant === wantVacant,
      );
      return paginate(list.map(strip), p, ctx);
    },
  ],

  // Tenants
  [/^api\/tenants\/$/, (m, p, ctx) => paginate(fx.tenants, p, ctx)],
  [
    /^api\/tenants\/(\d+)\/$/,
    (m) => findOr404(fx.tenants, (t) => t.user.id === Number(m[1])),
  ],

  // Companies, owners and lookups
  [/^api\/managers\/$/, (m, p, ctx) => paginate([fx.company], p, ctx)],
  [/^api\/managers\/([^/]+)\/$/, () => fx.company],
  [/^api\/owners\/$/, (m, p, ctx) => paginate(fx.owners, p, ctx)],
  [/^api\/banks\/$/, () => fx.banks],
  [/^api\/areas\/$/, () => fx.areas],
  [/^api\/floors\/$/, () => fx.floors],
  [/^api\/unit_types\/$/, () => fx.unitTypes],
  [/^api\/invoice_types\/$/, () => fx.invoiceTypes],
];

// Returns the response body for a GET, or throws DemoNotFound.
export function resolveDemoGet(path, params, baseURL) {
  const normalized = path.replace(/^\/+/, "").replace(/\/?$/, "/");
  const ctx = { path: normalized, baseURL };
  for (const [pattern, handler] of routes) {
    const m = normalized.match(pattern);
    if (m) return handler(m, params, ctx);
  }
  // Anything the demo doesn't know about is empty, never a real request.
  return { count: 0, next: null, previous: null, results: [] };
}
