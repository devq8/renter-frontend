import instance from "./index";

export function paymentResponse(data = null, payment_id = null, uid = null) {
  // console.log("Fn data:", data);
  // console.log("Fn Payment ID:", payment_id);
  let url = "/api/checkout/response/";
  let queryParams = [];

  if (data) {
    queryParams.push(`data=${data}`);
  } else if (payment_id) {
    queryParams.push(`payment_id=${payment_id}`);
    // The backend only serves a payment id together with the tenant's payment-link uid.
    if (uid) queryParams.push(`uid=${encodeURIComponent(uid)}`);
  }

  if (queryParams.length > 0) {
    url += `?${queryParams.join("&")}`;
  }

  // console.log("URL:", url);
  return instance.get(url);
}

export function sendPayment(data) {
  return instance.post("/api/checkout/request/", {
    amount: data.amount,
    orderReferenceNumber: data.orderReferenceNumber,
    paymentType: data.paymentType,
    variable1: data.variable1,
    variable2: data.variable2,
    variable3: data.variable3,
    variable4: data.variable4,
    variable5: data.variable5,
    invoices: data.invoices,
  });
}

export function getPaymentDetails(paymentId, uid = null) {
  return instance.get(`/api/checkout/receipt/${paymentId}/`, {
    params: uid ? { uid } : {},
  });
}

export function getPaymentsList(uid) {
  return instance.get(`/api/payments/?uid=${uid}`);
}

// One page of the Payments page table: { count, next, previous, results }.
// Filters (backend rentals/APIs/views.py filter_payments): search, no (payment
// no.), id, who (tenant name, unit or property), invoice (invoice no.), status
// (paid | pending | failed | expired | cancelled), method, range (month | d7 |
// last); ordering "payment_date" for oldest first.
export function getAllPaymentsList({ page = 1, pageSize = 20, search, no, id, who, invoice, status, method, range, ordering } = {}) {
  const params = { page, page_size: pageSize };
  const add = (key, v) => {
    if (v !== undefined && v !== null && String(v).trim() !== "") params[key] = String(v).trim();
  };
  add("search", search);
  add("no", no);
  add("id", id);
  add("who", who);
  add("invoice", invoice);
  add("status", status);
  add("payment_method", method);
  add("range", range);
  add("ordering", ordering);
  return instance.get(`/api/payments/all/`, { params }).then((res) => res.data);
}

// The Payments page cards: { collected: {month, amount, count, previous,
// change_pct}, overdue: {amount, count}, to_transfer: {amount, count},
// transferred: {amount, transfers, payments}, total }.
export function getPaymentSummary() {
  return instance.get(`/api/payments/summary/`).then((res) => res.data);
}

// Transfers to owners' banks (MyFatoorah deposits; backend
// rentals/supplier_transfers.py): one page of { count, next, results }.
// q: deposit reference contains; ordering "deposit_date" for oldest first.
export function getPaymentTransfers({ page = 1, pageSize = 20, q, ordering } = {}) {
  const params = { page, page_size: pageSize };
  if (q && String(q).trim()) params.q = String(q).trim();
  if (ordering) params.ordering = ordering;
  return instance.get(`/api/payments/transfers/`, { params }).then((res) => res.data);
}

// One transfer with the payments it carried.
export function getPaymentTransfer(id) {
  return instance.get(`/api/payments/transfers/${id}/`).then((res) => res.data);
}

// The owners' bank accounts of the properties the user sees: { results }.
export function getBankAccounts() {
  return instance.get(`/api/payments/bank-accounts/`).then((res) => res.data);
}

export function getCheckoutDetails(unique_payment_identifier) {
  return instance.get(`/api/checkout/${unique_payment_identifier}/`);
}

// Owner wallet top-up (backend rentals/owner_topups.py): the public page an owner
// opens from /checkout/op-<token>/. `code` is "op-<token>". `returned` asks the
// backend to check MyFatoorah first (back from the payment page).
export function getOwnerTopUp(code, returned = false) {
  return instance
    .get(`/api/owner-pay/${encodeURIComponent(code)}/`, { params: returned ? { paid: 1 } : undefined })
    .then((res) => res.data);
}

// Starts a MyFatoorah payment for the link; answers {payment_url}.
export function payOwnerTopUp(code, lang) {
  return instance.post(`/api/owner-pay/${encodeURIComponent(code)}/`, { lang }).then((res) => res.data);
}
