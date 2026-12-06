// import axios from "axios";
import instance from "./index";
import { fetchAllPages } from "./_normalize";

// ######################### Add ###########################
export function addUnit(unit, propertyId) {
  return instance.post(`/api/units/${propertyId}/add/`, unit);
}

// Paginated list endpoint — return a flat array of all (optionally vacant) units.
export function listUnit(vacant) {
  if (vacant) {
    return fetchAllPages(`/api/units/`, { params: { vacant } });
  } else {
    return fetchAllPages(`/api/units/`);
  }
}

export function getUnitDetails(unitId) {
  return instance.get(`/api/units/details/${unitId}/`);
}

export function updateUnit(unit, id) {
  try {
    return instance.patch(`/api/units/details/${id}/update/`, unit);
  } catch (error) {
    console.log("Error :", error);
  }
}

export function deleteUnit(id) {
  return instance.delete(`/api/units/details/${id}/delete/`);
}

// A unit that had contracts can't be deleted; it is archived instead (kept with
// its old contracts, left out of the property's units). Backend: UnitArchiveView.
export function archiveUnit(id) {
  return instance.post(`/api/units/details/${id}/archive/`);
}

export function restoreUnit(id) {
  return instance.post(`/api/units/details/${id}/restore/`);
}

// Only rows with archived_at: a backend without archiving ignores ?archived=1
// and would return every unit.
export function getArchivedUnits(propertyId) {
  return instance.get(`/api/properties/${propertyId}/units/?archived=1`).then((res) => {
    const d = res.data;
    const rows = Array.isArray(d) ? d : d?.results || [];
    return rows.filter((u) => u.archived_at);
  });
}
