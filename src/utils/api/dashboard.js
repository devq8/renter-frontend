import instance from "./index";
import { fetchAllPages } from "./_normalize";

// Both are paginated list endpoints — return flat arrays.
export function getLastCollections() {
  return fetchAllPages("/api/dashboard/last_collections/");
}

export function getLastInvoices() {
  return fetchAllPages("/api/dashboard/last_invoices/");
}

// Running contracts ending within `days` (backend ExpiringContractsView).
// Returns the first DRF page: { count, next, previous, results }.
export function getExpiringContracts({ days = 30 } = {}) {
  return instance
    .get("/api/dashboard/expiring_contracts/", { params: { days } })
    .then((res) => res.data);
}
