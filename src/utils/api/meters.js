import instance from "./index";

// ---------- Meters page (backend meters/overview.py, meters/api.py) ----------

// Every meter on the caller's properties: { results: [...], can_edit }.
export function getMeterRows() {
  return instance.get("/api/meters/all/").then((res) => res.data);
}

// One meter with its readings (usage, fee, photo, invoices) and the invoices they created.
export function getMeter(id) {
  return instance.get(`/api/meters/${id}/`).then((res) => res.data);
}

// The add/edit window's choices: { properties: [{ id, en, ar, contracts: [...] }] }.
export function getMeterOptions() {
  return instance.get("/api/meters/options/").then((res) => res.data);
}

// body: { number, type: "water"|"electric", water_unit, property, initial_reading,
// initial_reading_date, contracts: [{ contract, percentage }] }. 400 { errors: { field: message } }.
export function addMeter(body) {
  return instance.post("/api/meters/all/", body).then((res) => res.data);
}

export function updateMeter(id, body) {
  return instance.patch(`/api/meters/${id}/`, body).then((res) => res.data);
}

// 409 { code: "has_readings" | "has_contracts" } when the meter is in use.
export function deleteMeter(id) {
  return instance.delete(`/api/meters/${id}/`);
}

// [{ meter_id, reading, municipality_fee }]. 201 when all saved; 400
// { success: [...], errors: [{ meter_id, error }] } when some failed (the others are saved).
export function addBulkReadings(readings) {
  return instance.post("/api/meters/bulk-meter-readings/", readings).then((res) => res.data);
}

// Used by the contract pages (old meters list endpoint).
export function getMeters({ contract = null, page = 1 } = {}) {
  const params = {};
  if (contract) params.contract = contract;
  if (page) params.page = page;
  return instance.get("/api/meters/list/", { params }).then((res) => res.data);
}

export function getMeterDetails(contractId) {
  return instance.get(`/api/meters/list/${contractId}/`).then((res) => res.data);
}
