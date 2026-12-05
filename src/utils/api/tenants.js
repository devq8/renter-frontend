import instance from "./index";
import { fetchAllPages } from "./_normalize";

export function getTenants(tenant_id) {
  if (tenant_id) {
    // if tenant id is provided, get the tenant details (single object)
    return instance.get(`/api/tenants/${tenant_id}/`).then((res) => res.data);
  } else {
    // paginated list endpoint — return a flat array of all tenants
    return fetchAllPages("/api/tenants/");
  }
}

export function updateTenant(tenant, id) {
  console.log("Im inside updateTenant function");
  console.log("New tenant data:", tenant);

  try {
    console.log("Update tenant", tenant);
    return instance.patch(`/api/tenants/${id}/update/`, tenant);
  } catch (error) {
    console.log("error", error);
  }
}

export function addTenant(formData, uid) {
  // Check and delete email if necessary
  const email = formData.get("email");
  if (!email || email.trim() === "") {
    formData.delete("email");
  }

  console.log("Creating new tenant using these data:", formData);

  return instance.post(`/api/auth/signup/tenant/${uid}/`, formData);
}

// New contract modal: the caller's company tenant with this 12-digit civil ID (404 when none).
// Any registered tenant with this civil ID (a tenant may rent from several companies).
// property: the company doing the lookup. Response adds `linked` (already works with that
// company) and `editable` (only the tenant's home company may change their details).
export function lookupTenantByCid(cid, property) {
  return instance.get("/api/tenants/lookup/", { params: property ? { cid, property } : { cid } }).then((res) => res.data);
}

// UID in the company's tenant registration link (/signup/tenant/<uid>).
// WhatsApp the company's registration link to an unregistered tenant.
// mobile is E164 (+96598765432); lang picks the Arabic or English template.
// property: the invite goes out for that property's company.
// force: the number already has a Warba account; send anyway (they may forward it).
export function sendTenantInvite(mobile, lang, property, force = false) {
  return instance.post("/api/tenants/invite/", { mobile, lang, property, force }).then((res) => res.data);
}

export function getTenantInviteUid(property) {
  return instance.get("/api/tenants/invite-link/", { params: property ? { property } : {} }).then((res) => res.data.uid);
}
