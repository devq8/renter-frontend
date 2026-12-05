// Modals opened from the property details page (design: PropertyDetailsAR.dc.html).
// Settings: PATCH name/PACI/address/area, upload documents.
// Units:    add (all fields incl. number_ar, paci_no) + edit (all fields) + delete vacant.
import React, { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { Modal, Button } from "../../auth/flow/ds";
import { updateProperty, uploadPropertyDocument } from "../../../utils/api/properties";
import { addUnit, updateUnit, deleteUnit } from "../../../utils/api/units";
import { getFloors, getUnitTypes, getAreas } from "../../../utils/api/utils";
import { Icon } from "./parts";
import { TextField, SelectField, UploadButton, FormGrid2 } from "../../../utils/form/wf";

const pick = (en, a, b) => (en ? a || b : b || a) || "";
const firstError = (err) => {
  const data = err?.response?.data;
  if (!data || typeof data !== "object") return null;
  const v = data.detail || Object.values(data)[0];
  return Array.isArray(v) ? v[0] : typeof v === "string" ? v : null;
};

function useInvalidate(propertyId) {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries(["propertyOverview", propertyId]);
    qc.invalidateQueries(["units", propertyId]);
    qc.invalidateQueries(["properties"]);
  };
}

const asList = (res) => {
  const d = res?.data ?? res;
  return Array.isArray(d) ? d : d?.results || [];
};

// ─── Settings ────────────────────────────────────────────────────────────────

export function SettingsModal({ open, onClose, property, propertyId, en, tr, dir }) {
  const blank = { name_ar: "", name: "", PACI: "", address_ar: "", address: "", area_id: "" };
  const [f, setF] = useState(blank);
  const [err, setErr] = useState("");
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadErr, setUploadErr] = useState("");

  const areasQ = useQuery(["areas"], () => getAreas(), { staleTime: 600000 });
  const areaOpts = useMemo(
    () => asList(areasQ.data).map((x) => ({ value: String(x.id), label: pick(en, x.name, x.name_ar) })),
    [areasQ.data, en]
  );

  useEffect(() => {
    if (!open || !property) return;
    setErr("");
    setUploadTitle("");
    setUploadErr("");
    setF({
      name_ar: property.name_ar || "",
      name: property.name || "",
      PACI: property.PACI || "",
      address_ar: property.address_ar || "",
      address: property.address || "",
      area_id: String(property.area?.id || ""),
    });
  }, [open, property]);

  const setv = (k, clean = (v) => v) => (val) => setF((s) => ({ ...s, [k]: clean(val) }));
  const invalidate = useInvalidate(propertyId);

  const save = useMutation(
    () => {
      const payload = {
        name: f.name.trim(),
        name_ar: f.name_ar.trim(),
        PACI: f.PACI,
        address: f.address,
        address_ar: f.address_ar,
      };
      if (f.area_id) payload.area_id = Number(f.area_id);
      return updateProperty(payload, propertyId);
    },
    {
      onSuccess: () => {
        invalidate();
        toast.success(tr("تم حفظ إعدادات العقار", "Property settings saved"));
        onClose();
      },
      onError: (e) => setErr(firstError(e) || tr("تعذّر حفظ التغييرات", "Couldn't save the changes")),
    }
  );

  const upload = useMutation(
    (file) => uploadPropertyDocument(propertyId, { file, title: uploadTitle.trim() }),
    {
      onSuccess: () => {
        invalidate();
        setUploadTitle("");
        toast.success(tr("تم رفع المستند", "Document uploaded"));
      },
      onError: (e) => setUploadErr(firstError(e) || tr("تعذّر رفع الملف", "Upload failed")),
    }
  );

  const docs = property?.documents || [];
  const canSave = f.name.trim() && f.name_ar.trim() && !save.isLoading;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={tr("إعدادات العقار", "Property settings")}
      width={720}
      dir={dir}
      closeLabel={tr("إغلاق", "Close")}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {tr("إلغاء", "Cancel")}
          </Button>
          <Button onClick={() => save.mutate()} disabled={!canSave} loading={save.isLoading}>
            {tr("حفظ التغييرات", "Save changes")}
          </Button>
        </>
      }
    >
      <div className="pd-modal" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div className="pd-sec">
          <span className="pd-ov" style={{ fontSize: 12 }}>{tr("بيانات العقار", "PROPERTY DETAILS")}</span>
          <FormGrid2>
            <TextField
              id="pd-name-ar"
              label={tr("اسم العقار (عربي)", "Property name (Arabic)")}
              required
              value={f.name_ar}
              onChange={setv("name_ar")}
              rtl
            />
            <TextField
              id="pd-name-en"
              label={tr("اسم العقار (إنجليزي)", "Property name (English)")}
              required
              value={f.name}
              onChange={setv("name")}
              ltr
            />
            <SelectField
              id="pd-area"
              label={tr("المنطقة", "Area")}
              value={f.area_id}
              onChange={setv("area_id")}
              options={areaOpts}
              placeholder={tr("اختر المنطقة", "Select an area")}
              loading={areasQ.isLoading}
            />
            <TextField
              id="pd-paci"
              label={tr("الرقم الآلي", "PACI No.")}
              hint={tr("رقم العنوان المدني من 8 أرقام", "8-digit civil address number")}
              value={f.PACI}
              onChange={(v) => setF((s) => ({ ...s, PACI: v.replace(/\D/g, "").slice(0, 8) }))}
              ltr
              inputMode="numeric"
              maxLength={8}
            />
            <TextField
              id="pd-addr-ar"
              label={tr("العنوان (عربي)", "Address (Arabic)")}
              value={f.address_ar}
              onChange={setv("address_ar")}
              rtl
            />
            <TextField
              id="pd-addr-en"
              label={tr("العنوان (إنجليزي)", "Address (English)")}
              value={f.address}
              onChange={setv("address")}
              ltr
            />
          </FormGrid2>
          {err && <span className="pd-hint err" role="alert">{err}</span>}
        </div>

        {/* Documents */}
        <div className="pd-sec">
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
            <span className="pd-ov" style={{ fontSize: 12 }}>{tr("مستندات العقار", "PROPERTY DOCUMENTS")}</span>
            <span className="pd-hint">{en ? `${docs.length} ${docs.length === 1 ? "document" : "documents"}` : `${docs.length} مستند`}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div className="np-up">
              <TextField
                id="pd-doc-title"
                label={tr("عنوان المستند", "Document title")}
                value={uploadTitle}
                onChange={setUploadTitle}
                placeholder={tr("اختياري", "Optional")}
              />
              <UploadButton
                label={tr("رفع", "Upload")}
                onFile={(file) => { setUploadErr(""); upload.mutate(file); }}
              />
            </div>
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
              {tr("PDF أو JPG أو PNG · الحد الأقصى 10 MB", "PDF, JPG or PNG · 10 MB max")}
            </span>
            {uploadErr && <span className="pd-hint err" role="alert">{uploadErr}</span>}
          </div>
          {/* Existing docs */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            {docs.map((d) => (
              <div className="pd-docrow" key={d.id}>
                <span className="pd-iic"><Icon name="DocumentText" size={16} /></span>
                <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flex: 1 }}>
                  <span style={{ fontWeight: 700, color: "var(--text-strong)", fontSize: 14 }}>{d.title || tr("مستند", "Document")}</span>
                  {d.created_at && (
                    <span className="pd-hint" dir="ltr" style={{ textAlign: "start" }}>{d.created_at.slice(0, 10)}</span>
                  )}
                </div>
                {d.file && (
                  <a href={d.file} target="_blank" rel="noreferrer" style={{ fontSize: 14, fontWeight: 700 }}>
                    {tr("عرض", "View")}
                  </a>
                )}
              </div>
            ))}
            {!docs.length && (
              <div style={{ padding: "12px 0", fontSize: 14, color: "var(--text-muted)" }}>
                {tr("لم يتم رفع أي مستندات بعد.", "No documents uploaded yet.")}
              </div>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}

// ─── Units ───────────────────────────────────────────────────────────────────

export function UnitsModal({ open, onClose, propertyId, units, en, tr, dir }) {
  const floorsQ = useQuery(["floors"], () => getFloors(), { enabled: open, staleTime: 600000 });
  const typesQ = useQuery(["unitTypes"], () => getUnitTypes(), { enabled: open, staleTime: 600000 });
  const floorOpts = useMemo(
    () => asList(floorsQ.data).map((x) => ({ value: String(x.id), label: pick(en, x.name, x.name_ar) || x.short_name })),
    [floorsQ.data, en]
  );
  const typeOpts = useMemo(
    () => asList(typesQ.data).map((x) => ({ value: String(x.id), label: pick(en, x.name, x.name_ar) })),
    [typesQ.data, en]
  );

  const [form, setForm] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    if (!open) { setForm(null); setErr(""); setConfirmDelete(null); }
  }, [open]);

  const invalidate = useInvalidate(propertyId);

  const save = useMutation(
    (v) => {
      if (v.mode === "edit") {
        const payload = { number: v.number.trim(), area: Number(v.area) || 0 };
        if (v.unit_type) payload.unit_type_id = Number(v.unit_type);
        if (v.floor) payload.floor_id = Number(v.floor);
        if (v.number_ar !== undefined) payload.number_ar = v.number_ar.trim() || null;
        if (v.paci_no !== undefined) payload.paci_no = v.paci_no.trim() || null;
        return updateUnit(payload, v.id);
      }
      return addUnit({
        number: v.number.trim(),
        number_ar: v.number_ar?.trim() || undefined,
        paci_no: v.paci_no?.trim() || undefined,
        unit_type: v.unit_type,
        floor: v.floor,
        area: Number(v.area) || 0,
      }, propertyId);
    },
    {
      onSuccess: (_, v) => {
        invalidate();
        toast.success(v.mode === "edit" ? tr("تم تحديث الوحدة", "Unit updated") : tr("تمت إضافة الوحدة", "Unit added"));
        setForm(null);
      },
      onError: (e) => setErr(firstError(e) || tr("تعذّر حفظ الوحدة", "Couldn't save the unit")),
    }
  );

  const del = useMutation((id) => deleteUnit(id), {
    onSuccess: () => {
      invalidate();
      toast.success(tr("تم حذف الوحدة", "Unit deleted"));
      setConfirmDelete(null);
    },
    onError: (e) => toast.error(firstError(e) || tr("تعذّر حذف الوحدة", "Couldn't delete the unit")),
  });

  const openAdd = () => {
    setErr("");
    setForm({
      mode: "add",
      number: "", number_ar: "", paci_no: "",
      unit_type: typeOpts[0]?.value || "",
      floor: floorOpts[0]?.value || "",
      area: "",
    });
  };
  const openEdit = (u) => {
    setErr("");
    setForm({
      mode: "edit",
      id: u.id,
      label: u.unit,
      number: u.raw.number || "",
      number_ar: u.raw.number_ar || "",
      paci_no: u.raw.paci_no || "",
      unit_type: String(u.raw.unit_type?.id ?? ""),
      floor: String(u.raw.floor?.id ?? ""),
      area: u.raw.area ? String(u.raw.area) : "",
    });
  };
  const setv = (k, clean = (v) => v) => (val) => setForm((s) => ({ ...s, [k]: clean(val) }));
  const edit = form?.mode === "edit";
  const valid = form && form.number.trim() && (edit || (form.unit_type && form.floor));

  return (
    <Modal open={open} onClose={onClose} title={tr("قائمة الوحدات", "Units list")} width={960} dir={dir} closeLabel={tr("إغلاق", "Close")}
      footer={<Button variant="ghost" onClick={onClose}>{tr("إغلاق", "Close")}</Button>}
    >
      <div className="pd-modal" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <span style={{ fontSize: 14, color: "var(--text-muted)" }}>{en ? `${units.length} units` : `${units.length} وحدة`}</span>
          <Button variant="outline" onClick={openAdd} disabled={!!form}>
            <Icon name="AddCircle" size={18} />
            {tr("إضافة وحدة", "Add unit")}
          </Button>
        </div>

        {/* Confirm delete banner */}
        {confirmDelete && (
          <div className="pd-ufpanel" style={{ borderColor: "var(--error)", background: "color-mix(in srgb,var(--error) 8%,transparent)" }}>
            <span style={{ fontWeight: 700, color: "var(--error)" }}>
              {tr("تأكيد الحذف", "Confirm deletion")}
            </span>
            <span style={{ fontSize: 14, color: "var(--text-body)" }}>
              {tr("هل أنت متأكد من حذف هذه الوحدة؟ لا يمكن التراجع عن هذه الخطوة.", "Are you sure you want to delete this unit? This cannot be undone.")}
            </span>
            <div className="pd-mfoot">
              <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(null)}>{tr("إلغاء", "Cancel")}</Button>
              <Button size="sm" style={{ background: "var(--error)", color: "#fff" }} disabled={del.isLoading} loading={del.isLoading} onClick={() => del.mutate(confirmDelete)}>
                {tr("حذف الوحدة", "Delete unit")}
              </Button>
            </div>
          </div>
        )}

        {/* Add / Edit form */}
        {form && (
          <div className="pd-ufpanel">
            <span style={{ fontWeight: 700, color: "var(--text-strong)" }}>
              {edit ? tr(`تعديل ${form.label}`, `Edit ${form.label}`) : tr("وحدة جديدة", "New unit")}
            </span>
            <div className="pd-grid4">
              <TextField
                id="pd-u-no"
                label={tr("رقم الوحدة (en)", "Unit no. (en)")}
                required
                value={form.number}
                onChange={setv("number")}
                ltr
                maxLength={10}
                placeholder="101"
                autoFocus
              />
              <TextField
                id="pd-u-no-ar"
                label={tr("رقم الوحدة (عربي)", "Unit no. (Arabic)")}
                value={form.number_ar}
                onChange={setv("number_ar")}
                rtl
                maxLength={10}
                placeholder="١٠١"
              />
              <SelectField
                id="pd-u-type"
                label={tr("نوع الوحدة", "Unit type")}
                required={!edit}
                value={form.unit_type}
                onChange={setv("unit_type")}
                options={typeOpts}
                placeholder={tr("اختر النوع", "Select a type")}
                loading={typesQ.isLoading}
              />
              <SelectField
                id="pd-u-floor"
                label={tr("الطابق", "Floor")}
                required={!edit}
                value={form.floor}
                onChange={setv("floor")}
                options={floorOpts}
                placeholder={tr("اختر الطابق", "Select a floor")}
                loading={floorsQ.isLoading}
              />
              <TextField
                id="pd-u-area"
                label={tr("المساحة (م²)", "Area (m²)")}
                value={form.area}
                onChange={setv("area", (v) => v.replace(/\D/g, "").slice(0, 6))}
                ltr
                inputMode="numeric"
                placeholder="120"
              />
              <TextField
                id="pd-u-paci"
                label={tr("رقم آلي للوحدة", "Unit PACI no.")}
                value={form.paci_no}
                onChange={setv("paci_no", (v) => v.replace(/\D/g, "").slice(0, 12))}
                ltr
                inputMode="numeric"
                maxLength={12}
              />
            </div>
            {err && <span className="pd-hint err" role="alert">{err}</span>}
            <div className="pd-mfoot">
              <Button variant="ghost" size="sm" onClick={() => setForm(null)}>{tr("إلغاء", "Cancel")}</Button>
              <Button size="sm" disabled={!valid || save.isLoading} loading={save.isLoading} onClick={() => save.mutate(form)}>
                {edit ? tr("تحديث الوحدة", "Update unit") : tr("إضافة الوحدة", "Add unit")}
              </Button>
            </div>
          </div>
        )}

        {/* Units table */}
        <div className="pd-mtable">
          <table>
            <thead>
              <tr>
                <th className="c-first">{tr("رقم الوحدة", "Unit no.")}</th>
                <th>{tr("نوع الوحدة", "Unit type")}</th>
                <th>{tr("الطابق", "Floor")}</th>
                <th>{tr("المساحة", "Area")}</th>
                <th>{tr("الحالة", "Status")}</th>
                <th className="c-last" aria-label={tr("إجراءات", "Actions")} />
              </tr>
            </thead>
            <tbody>
              {units.map((u) => (
                <tr key={u.id} style={{ background: edit && form.id === u.id ? "var(--accent-soft)" : undefined }}>
                  <td className="c-first">
                    <span style={{ fontWeight: 700, color: "var(--text-strong)" }}>{u.unit}</span>
                    {u.raw.number_ar && <span style={{ display: "block", fontSize: 12, color: "var(--text-muted)" }} dir="rtl">{u.raw.number_ar}</span>}
                  </td>
                  <td><span className="pd-utype">{pick(en, u.raw.unit_type?.name, u.raw.unit_type?.name_ar) || "—"}</span></td>
                  <td>{pick(en, u.raw.floor?.name, u.raw.floor?.name_ar) || u.raw.floor?.short_name || "—"}</td>
                  <td className="num">
                    {u.raw.area ? <><span dir="ltr">{u.raw.area}</span> {tr("م²", "m²")}</> : "—"}
                  </td>
                  <td style={{ color: u.k === "vacant" ? "var(--text-muted)" : "var(--text-body)" }}>
                    {u.k === "vacant" ? tr("شاغرة", "Vacant") : tr("مؤجّرة", "Let")}
                  </td>
                  <td className="c-last" style={{ whiteSpace: "nowrap" }}>
                    <button type="button" className="pd-ibtn ghost sm" aria-label={tr("تعديل", "Edit")} title={tr("تعديل", "Edit")} onClick={() => openEdit(u)} disabled={!!form && !edit}>
                      <Icon name="Pencil" size={16} />
                    </button>
                    {u.k === "vacant" && (
                      <button type="button" className="pd-ibtn ghost sm" aria-label={tr("حذف", "Delete")} title={tr("حذف الوحدة الشاغرة", "Delete vacant unit")} style={{ color: "var(--error)" }} onClick={() => { setConfirmDelete(u.id); setForm(null); }} disabled={!!form}>
                        <Icon name="Trash" size={16} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {!units.length && (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", color: "var(--text-muted)", padding: 24 }}>
                    {tr("لا توجد وحدات بعد.", "No units yet.")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Modal>
  );
}
