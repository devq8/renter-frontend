// import axios from "axios";
import instance from "./index";
import { fetchAllPages } from "./_normalize";

// Paginated list endpoint — return a flat array of all properties.
export function getProperties() {
  return fetchAllPages("/api/properties/");
}

// Paginated list endpoint — return a flat array of all units for a property.
export function getUnitsList(property_id, vacant) {
  // if (vacant) {
  //   return fetchAllPages(`/api/units/${property_id}/`, { params: { vacant } });
  // } else {
  return fetchAllPages(`/api/units/${property_id}/`);
  // }
}

export function getPropertyOverview(property_id) {
  return instance
    .get(`/api/properties/${property_id}/`)
    .then((res) => res.data);
}

export function addProperty(property) {
  return instance.post("/api/properties/add/", property);
}

// New property modal (PropertyCreateSerializer). `documents` is a list of
// { file, title }; with any, the request goes as multipart so the files and
// their titles are saved with the property. Returns the created property.
export function createProperty(fields, documents = []) {
  if (!documents.length) {
    return instance.post("/api/properties/add/", fields).then((res) => res.data);
  }
  const form = new FormData();
  Object.entries(fields).forEach(([k, v]) => {
    if (v !== undefined && v !== null) form.append(k, v);
  });
  documents.forEach((d) => {
    form.append("uploaded_documents", d.file);
    form.append("document_titles", d.title || "");
  });
  return instance.post("/api/properties/add/", form).then((res) => res.data);
}

export function updateProperty(property, id) {
  try {
    return instance.patch(`/api/properties/${id}/update/`, property);
  } catch (error) {
    console.log("error", error);
  }
}

// Upload a document (PDF/JPG/PNG ≤ 10 MB) to an existing property.
export function uploadPropertyDocument(propertyId, { file, title }) {
  const body = new FormData();
  body.append("file", file);
  if (title) body.append("title", title);
  return instance.post(`/api/properties/${propertyId}/documents/`, body).then((res) => res.data);
}

export function upgradePropertyPlan(propertyId, plan) {
  return instance.post(`/api/properties/${propertyId}/upgrade-plan/`, { plan }).then((res) => res.data);
}
