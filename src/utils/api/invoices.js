// import axios from "axios";
import instance from "./index";
import { fetchAllPages } from "./_normalize";

// Contract-scoped / full fetch — return a flat array of all matching invoices.
// Used where the whole set is needed at once (e.g. a single contract's invoices).
export function getInvoices({
  contract_id = null,
  invoice_status = null,
  uid = null,
} = {}) {
  // console.log("Contract ID is :", contract_id);
  const params = {};
  if (uid) params.uid = uid;
  if (contract_id) params.contract = contract_id;
  if (invoice_status) params.status = invoice_status;

  return fetchAllPages("/api/invoices/", { params });
}

// Server-side paginated fetch for the invoices browser. Returns the raw DRF
// page body: { count, next, previous, results }. Filters are applied on the
// backend (see InvoiceListView).
export function getInvoicesPage({
  page = 1,
  pageSize = 20,
  search = "",
  status = "",
  property = "",
  invoiceType = "",
  dueMonth = "",
  ...columns
} = {}) {
  const params = { page, page_size: pageSize, ...invoiceFilterParams({ search, status, property, invoiceType, dueMonth, ...columns }) };
  return instance.get("/api/invoices/", { params }).then((res) => res.data);
}

// Query params shared by the invoices list and its summary. The column
// filters (number, tenantName, unit, description, dueFrom/dueTo as
// YYYY-MM-DD) are backend _filter_invoices' number, tenant_name, unit,
// description, due_from and due_to.
function invoiceFilterParams({ search, status, property, invoiceType, dueMonth, number, tenantName, unit, description, dueFrom, dueTo }) {
  const params = {};
  if (search) params.search = search;
  if (status) params.status = status;
  if (property) params.property = property;
  if (invoiceType) params.invoice_type = invoiceType;
  if (dueMonth) params.due_month = dueMonth;
  if (number) params.number = number;
  if (tenantName) params.tenant_name = tenantName;
  if (unit) params.unit = unit;
  if (description) params.description = description;
  if (dueFrom) params.due_from = dueFrom;
  if (dueTo) params.due_to = dueTo;
  return params;
}

// Stats and filter options for the invoices page (backend InvoiceSummaryView).
// The filters only shape `filtered` (count and total of the matching list).
export function getInvoiceSummary(filters = {}) {
  return instance
    .get("/api/invoices/summary/", { params: invoiceFilterParams(filters) })
    .then((res) => res.data);
}

export function getInvoiceDetails(invoice_id) {
  return instance.get(`/api/invoices/${invoice_id}/`);
}

export function addInvoice(invoice) {
  console.log(`Adding invoice`);
  console.log(invoice);
  return instance.post(`/api/invoices/add/`, invoice);
}

export function cancelInvoice(invoice) {
  return instance.patch(`/api/invoices/${invoice.id}/update/`, invoice);
}

export function deleteInvoiceDocument(document_id) {
  console.log(`Delete Invoice Document ID: ${document_id}`);
  return instance.delete(`/api/invoices/documents/${document_id}`);
}

// "New invoice" (see components/invoices/NewInvoiceModal.jsx).
// Invoice types for the new-invoice form: [{ id, name, name_ar }].
export function getNewInvoiceTypes() {
  return instance.get("/api/invoices/types/").then((res) => res.data);
}

// Creates an invoice; resolves to the saved invoice (with its id).
export function createInvoice(invoice) {
  return instance.post("/api/invoices/add/", invoice).then((res) => res.data);
}

// Attaches a document (PDF/JPG/PNG) to an invoice.
export function uploadInvoiceDocument(invoiceId, { file, title }) {
  const body = new FormData();
  body.append("file", file);
  if (title) body.append("title", title);
  return instance.post(`/api/invoices/${invoiceId}/documents/`, body).then((res) => res.data);
}

// ---------- Invoice details page (backend rentals/invoice_page.py) ----------
// Everything the page shows: invoice, contract, tenant, payment, attempts,
// documents, recent invoices, the timeline (events) and what the caller may do (can).
export function getInvoicePage(id) {
  return instance.get(`/api/invoices/${id}/page/`).then((res) => res.data);
}

// Unpaid invoices only. 400 { errors: { field: message } }; 409 { code: "paid" | "cancelled" }.
// Each returns the page data again.
export function editInvoice(id, body) {
  return instance.patch(`/api/invoices/${id}/edit/`, body).then((res) => res.data);
}
export function cancelInvoiceNow(id, reason) {
  return instance.post(`/api/invoices/${id}/cancel/`, { reason }).then((res) => res.data);
}
export function reactivateInvoice(id) {
  return instance.post(`/api/invoices/${id}/reactivate/`).then((res) => res.data);
}

// Rent invoices for several months at once (New invoice modal, Rent type).
// GET → { first, last, taken: ["2026-03"], rent, due_day }.
export function getRentMonths(contractId) {
  return instance.get(`/api/contracts/${contractId}/rent-months/`).then((res) => res.data);
}
// POST { months: ["2026-11", ...], discount_value } → 201 { count, invoices: [{ id, month, ... }] };
// 400 { months, taken, discount_value }.
export function createRentMonths(contractId, body) {
  return instance.post(`/api/contracts/${contractId}/rent-months/`, body).then((res) => res.data);
}
