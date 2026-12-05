import instance from "./index";
import { fetchAllPages } from "./_normalize";

// Both are paginated list endpoints — return flat arrays.
export function getLastCollections() {
  return fetchAllPages("/api/dashboard/last_collections/");
}

// Properties page variant: ?all=true makes the backend return every property
// for admin users (the flag is ignored for non-admin users).
export function getAllCollections() {
  return fetchAllPages("/api/dashboard/last_collections/?all=true");
}

export function getLastInvoices() {
  return fetchAllPages("/api/dashboard/last_invoices/");
}

// Overdue invoices on the properties the user manages (backend
// DashboardOverdueInvoicesView). Unlike /api/invoices/?status=overdue, an
// admin who runs a company only gets that company's invoices.
export function getOverdueInvoices() {
  return fetchAllPages("/api/dashboard/overdue_invoices/");
}

// First page only: { count, next, previous, results }.
export function getOverdueInvoicesPage({ pageSize = 3 } = {}) {
  return instance
    .get("/api/dashboard/overdue_invoices/", { params: { page_size: pageSize } })
    .then((res) => res.data);
}

// Running contracts ending within `days` (backend ExpiringContractsView).
// Returns the first DRF page: { count, next, previous, results }.
export function getExpiringContracts({ days = 30 } = {}) {
  return instance
    .get("/api/dashboard/expiring_contracts/", { params: { days } })
    .then((res) => res.data);
}
