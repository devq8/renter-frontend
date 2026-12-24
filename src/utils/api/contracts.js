// import axios from "axios";
import instance from "./index";
import { fetchAllPages, normalizeListResponse } from "./_normalize";

// The list endpoint is paginated (DRF PageNumberPagination, PAGE_SIZE 20).
// Walk every page and return a flat array of all contracts.
export function getContracts() {
  return fetchAllPages("/api/contracts/");
}

export function getContractDetails(contract_id) {
  return instance.get(`/api/contracts/${contract_id}/`);
}

export function addContract(contract) {
  return instance.post(`/api/contracts/add/`, contract);
}

// End contract (backend rentals/ending.py). The preview is everything the modal
// shows for a move-out date (yyyy-mm-dd): meters, unpaid and upcoming invoices,
// the deposit and where its refund would go.
export function getEndingPreview(contractId, date) {
  return instance
    .get(`/api/contracts/${contractId}/end/preview/`, { params: date ? { date } : undefined })
    .then((res) => res.data);
}

// Ends the contract in one step. `body` is a plain object, or FormData when meter
// photos are attached (photo_<meter id>). A refused request is a 400 with
// {code, error, error_ar, field} and nothing saved.
export function endContractNow(contractId, body) {
  return instance.post(`/api/contracts/${contractId}/end/`, body).then((res) => res.data);
}

// Deposit refund actions (staff only; backend ContractDepositRefundView):
// {action: "approve" | "gateway_refund" | "check_gateway" | "mark_paid", ...}.
// mark_paid also takes refund_method, reference, refund_date (yyyy-mm-dd).
// Answers the new deposit summary; a refused action is a 400 with {error}.
export function depositAction(contractId, body) {
  return instance.post(`/api/contracts/${contractId}/deposit/`, body).then((res) => res.data);
}

// export default { getContracts, getContractDetails, addContract };

export function uploadContractDocument(contractId, { file, document_type, title }) {
  const body = new FormData();
  body.append("file", file);
  if (document_type) body.append("document_type", document_type);
  if (title) body.append("title", title);
  return instance.post(`/api/contracts/${contractId}/documents/`, body).then((res) => res.data);
}

// Edit contract terms (backend rentals/contract_terms.py). `body` has only the
// fields that changed (dates yyyy-mm-dd, money "0.000", notify: bool). Answers
// the updated contract; a refused edit is a 400 with {field: message, message}.
export function editContractTerms(contractId, body) {
  return instance.patch(`/api/contracts/${contractId}/terms/`, body).then((res) => res.data);
}

// Renew = extend the same contract: {months, rent, rent_discount, flexible, notify}.
export function renewContract(contractId, body) {
  return instance.post(`/api/contracts/${contractId}/renew/`, body).then((res) => res.data);
}

// [{id, name, name_ar}] for the contract's usage purpose select.
export function getUsagePurposes() {
  // Always a list: the endpoint may answer paginated, wrapped or (before the
  // backend ships it) not at all.
  return instance.get(`/api/usage_purposes/`).then((res) => normalizeListResponse(res.data).items);
}
