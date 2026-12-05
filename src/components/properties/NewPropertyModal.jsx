// "New property" modal, ported from src/design/project/warba/new-property.js.
// Saves through POST /api/properties/add/ (PropertyCreateSerializer): type,
// Arabic/English names and official names, area, PACI, addresses and any
// documents. On success it opens the new property's page, where floors and
// units are added.
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import "./new-property.css";
import { Icon } from "../dashboard/home/parts";
import { TextField, SelectField, UploadButton, DocItem, FormSection, FormGrid2 } from "../../utils/form/wf";
import { useLang } from "../auth/flow/lang";
import { getAreas } from "../../utils/api/utils";
import { createProperty } from "../../utils/api/properties";

const FACTORY =
  '<path d="M3 20.5V10.5l5 3v-3l5 3v-3l5 3V4.5h3v16H3Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M7 17h2M11 17h2M15 17h2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>';

const TYPES = [
  { value: "residential", icon: "Home", ar: ["سكني", "شقق وبنايات سكنية"], en: ["Residential", "Apartment buildings"] },
  { value: "commercial", icon: "Business", ar: ["تجاري", "محلات ومكاتب"], en: ["Commercial", "Shops and offices"] },
  { value: "industrial", icon: "factory", ar: ["صناعي", "مخازن وورش"], en: ["Industrial", "Warehouses and workshops"] },
];

const EMPTY = {
  type: "residential",
  nameAr: "",
  nameEn: "",
  offAr: "",
  offEn: "",
  area: "",
  addrAr: "",
  addrEn: "",
  paci: "",
  docs: [],
  docTitle: "",
};

// Field names in the create payload → the form field that shows the error.
const ERROR_FIELD = {
  name: "nameEn",
  name_ar: "nameAr",
  official_name: "offEn",
  official_name_ar: "offAr",
  area: "area",
  address: "addrEn",
  address_ar: "addrAr",
  PACI: "paci",
};

// Turns the form into what the backend expects. Both names are required: the
// English one (`name`) shows on English pages and the Arabic one on Arabic pages.
export function toPayload(s) {
  return {
    name: s.nameEn.trim(),
    name_ar: s.nameAr.trim(),
    official_name: s.offEn.trim(),
    official_name_ar: s.offAr.trim(),
    property_type: s.type,
    area: s.area,
    PACI: s.paci,
    address: s.addrEn.trim(),
    address_ar: s.addrAr.trim(),
  };
}


function NewPropertyForm({ onClose }) {
  const { en, dir, tr } = useLang();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [s, setS] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const set = (p) => setS((o) => ({ ...o, ...p }));

  const areasQ = useQuery(["areas"], () => getAreas());
  const areas = (areasQ.data?.data || []).map((a) => ({
    value: String(a.id),
    label: (en ? a.name : a.name_ar || a.name) || a.name,
  }));
  areas.sort((a, b) => a.label.localeCompare(b.label, en ? "en" : "ar"));

  const create = useMutation(() => createProperty(toPayload(s), s.docs), {
    onSuccess: (prop) => {
      queryClient.invalidateQueries(["properties"]);
      queryClient.invalidateQueries(["dashboard"]);
      toast.success(tr("تمت إضافة العقار", "Property added"));
      onClose();
      if (prop?.id != null) navigate(`/properties/${prop.id}`);
    },
    onError: (error) => {
      const data = error?.response?.data;
      // Demo mode already says why writes are refused.
      if (data?.demo) return;
      const next = {};
      let general = "";
      if (data && typeof data === "object") {
        Object.entries(data).forEach(([k, v]) => {
          const msg = Array.isArray(v) ? v.join(" ") : typeof v === "string" ? v : "";
          if (!msg) return;
          const field = ERROR_FIELD[k];
          if (field) next[field] = msg;
          else general = general || msg;
        });
      }
      if (!Object.keys(next).length && !general) {
        general = tr("تعذّرت إضافة العقار. حاول مرة أخرى.", "Could not add the property. Please try again.");
      }
      next._ = general;
      setErrors(next);
    },
  });

  const busy = create.isLoading;
  const close = () => {
    if (!busy) onClose();
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busy]);

  const edit = (key) => (v) => {
    set({ [key]: v });
    if (errors[key] || errors._) setErrors((o) => ({ ...o, [key]: undefined, _: undefined }));
  };

  const ok = s.nameAr.trim() && s.nameEn.trim() && s.area;
  const submit = (e) => {
    e.preventDefault();
    if (ok && !busy) create.mutate();
  };

  const offHint = tr(
    "كما سيظهر في العقود، إذا لم يتم تعبئة هذه الخانة سيتم استخدام اسم المالك",
    "As it will appear on contracts. If left empty, the owner's name will be used.",
  );

  return (
    <div className="np-overlay" role="dialog" aria-modal="true" aria-labelledby="np-title" dir={dir} onClick={close}>
      <form className="np-box" onClick={(e) => e.stopPropagation()} onSubmit={submit} noValidate aria-labelledby="np-title">
        <div className="np-head">
          <h2 id="np-title">{tr("عقار جديد", "New property")}</h2>
          <button type="button" className="np-x" onClick={close} aria-label={tr("إغلاق", "Close")}>
            <Icon name="Close" size={20} />
          </button>
        </div>
        <div className="np-body">
          <div className="np">
            <FormSection label={<span id="np-type">{tr("نوع العقار", "PROPERTY TYPE")}</span>}>
              <div className="np-types" role="radiogroup" aria-labelledby="np-type">
                {TYPES.map((x) => {
                  const on = s.type === x.value;
                  const [label, desc] = en ? x.en : x.ar;
                  return (
                    <button
                      key={x.value}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      className="np-type"
                      onClick={() => set({ type: x.value })}
                    >
                      {on ? (
                        <span className="tick">
                          <Icon name="Checkmark" size={14} />
                        </span>
                      ) : (
                        <span className="rad" />
                      )}
                      <span className="ic">
                        {x.icon === "factory" ? (
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true" dangerouslySetInnerHTML={{ __html: FACTORY }} />
                        ) : (
                          <Icon name={x.icon} size={22} />
                        )}
                      </span>
                      <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                        <b>{label}</b>
                        <span className="d">{desc}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </FormSection>

            <FormSection label={tr("بيانات العقار", "PROPERTY DETAILS")}>
              <FormGrid2>
                <TextField
                  id="np-name-ar"
                  autoFocus
                  label={tr("اسم العقار (عربي)", "Property name (Arabic)")}
                  placeholder="مثال: خيطان ١٣"
                  required
                  rtl
                  maxLength={30}
                  value={s.nameAr}
                  onChange={edit("nameAr")}
                  error={errors.nameAr}
                />
                <TextField
                  id="np-name-en"
                  label={tr("اسم العقار (إنجليزي)", "Property name (English)")}
                  placeholder="e.g. Khaitan 13"
                  required
                  ltr
                  maxLength={30}
                  value={s.nameEn}
                  onChange={edit("nameEn")}
                  error={errors.nameEn}
                />
                <TextField
                  id="np-off-ar"
                  label={tr("الاسم الرسمي (عربي)", "Official name (Arabic)")}
                  placeholder="خالد علي بصفتي وكيلاً عن عبدالله محمد خالد بموجب توكيل"
                  hint={offHint}
                  rtl
                  maxLength={200}
                  value={s.offAr}
                  onChange={edit("offAr")}
                  error={errors.offAr}
                />
                <TextField
                  id="np-off-en"
                  label={tr("الاسم الرسمي (إنجليزي)", "Official name (English)")}
                  placeholder="Khaled Ali, as attorney for Abdullah Mohammed Khaled under a power of attorney"
                  hint={offHint}
                  ltr
                  maxLength={200}
                  value={s.offEn}
                  onChange={edit("offEn")}
                  error={errors.offEn}
                />
              </FormGrid2>
            </FormSection>

            <FormSection label={tr("العنوان", "ADDRESS")}>
              <FormGrid2>
                <SelectField
                  id="np-area"
                  label={tr("المنطقة", "Area")}
                  required
                  error={errors.area}
                  value={s.area}
                  onChange={edit("area")}
                  options={areas}
                  loading={areasQ.isLoading}
                  placeholder={areasQ.isLoading ? tr("جارٍ التحميل…", "Loading…") : tr("اختر المنطقة", "Select an area")}
                />
                <TextField
                  id="np-paci"
                  label={tr("الرقم الآلي للعنوان", "PACI address number")}
                  hint={tr("من الهيئة العامة للمعلومات المدنية", "From the Public Authority for Civil Information")}
                  inputMode="numeric"
                  ltr
                  maxLength={8}
                  value={s.paci}
                  onChange={(v) => edit("paci")(v.replace(/[^0-9]/g, "").slice(0, 8))}
                  error={errors.paci}
                />
              </FormGrid2>
              <FormGrid2>
                <TextField
                  id="np-addr-ar"
                  label={tr("العنوان (عربي)", "Address (Arabic)")}
                  placeholder="القطعة، الشارع، الجادة، رقم المبنى"
                  rtl
                  maxLength={100}
                  value={s.addrAr}
                  onChange={edit("addrAr")}
                  error={errors.addrAr}
                />
                <TextField
                  id="np-addr-en"
                  label={tr("العنوان (إنجليزي)", "Address (English)")}
                  placeholder="Block, street, avenue, building no."
                  ltr
                  maxLength={100}
                  value={s.addrEn}
                  onChange={edit("addrEn")}
                  error={errors.addrEn}
                />
              </FormGrid2>
            </FormSection>

            <FormSection label={tr("المستندات", "DOCUMENTS")}>
              <div className="np-up">
                <TextField
                  id="np-doc-title"
                  label={tr("عنوان المستند", "Document title")}
                  placeholder={tr("مثال: وثيقة الملكية", "e.g. Ownership deed")}
                  maxLength={255}
                  value={s.docTitle}
                  onChange={(v) => set({ docTitle: v })}
                />
                <UploadButton
                  label={tr("رفع", "Upload")}
                  onFile={(f) => {
                    set({ docs: [{ file: f, title: s.docTitle.trim() || f.name.replace(/\.[^.]+$/, "") }, ...s.docs], docTitle: "" });
                  }}
                />
              </div>
              {s.docs.length ? (
                <div>
                  {s.docs.map((d, i) => (
                    <DocItem
                      key={`${d.file.name}-${i}`}
                      doc={d}
                      deleteLabel={tr("حذف", "Delete")}
                      onDelete={() => set({ docs: s.docs.filter((_, k) => k !== i) })}
                    />
                  ))}
                </div>
              ) : (
                <div style={{ padding: "4px 0 8px", fontSize: 14, color: "var(--text-muted)" }}>
                  {tr("لم يتم رفع أي مستندات بعد.", "No documents uploaded yet.")}
                </div>
              )}
            </FormSection>

            <div className="np-foot">
              <span className={`hint${errors._ ? " err" : ""}`} role={errors._ ? "alert" : undefined}>
                {errors._ ||
                  (ok
                    ? tr(
                        "يمكنك إضافة الأدوار والوحدات من صفحة تفاصيل العقار بعد إنشائه.",
                        "You can add floors and units from the property details page after it is created.",
                      )
                    : tr("الحقول المعلّمة بـ * مطلوبة.", "Fields marked * are required."))}
              </span>
              <button type="button" className="np-btn ghost" onClick={close} disabled={busy}>
                {tr("إلغاء", "Cancel")}
              </button>
              <button type="submit" className="np-btn primary" disabled={!ok || busy}>
                {busy && <span className="np-spin" />}
                {tr("إضافة العقار", "Add property")}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

// Mounted only while open, so each opening starts with an empty form.
export default function NewPropertyModal({ open, onClose }) {
  if (!open) return null;
  return <NewPropertyForm onClose={onClose} />;
}
