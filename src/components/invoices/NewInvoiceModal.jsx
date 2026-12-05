// "New invoice" modal, ported from src/design/project/warba/new-invoice.js
// (WarbaNewInvoice). Used on the invoices page (pick a contract) and on
// /contracts/:id/new_invoice (contract locked). Creates the invoice, then
// uploads its documents. Form logic lives in newInvoice.js.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import "../../assets/warba/tokens.css";
import "./new-invoice.css";
import icons from "./icons";
import { Button, Input, Modal } from "../auth/flow/ds";
import { AffixField, ToggleRow } from "../../utils/form/wf";
import { getContracts } from "../../utils/api/contracts";
import { createInvoice, getNewInvoiceTypes, uploadInvoiceDocument } from "../../utils/api/invoices";
import {
  DOC_TYPES,
  MAX_DOC_BYTES,
  RENT_TYPE,
  cleanAmount,
  contractOptions,
  fileSize,
  fmtDay,
  initialForm,
  iso,
  maskDate,
  parseDayText,
  showDate,
  kd,
  netAmount,
  serverErrors,
  titlePlaceholder,
  toPayload,
  typeOptions,
  validate,
} from "./newInvoice";

function Icon({ name, size = 20, style }) {
  const d = icons[name];
  if (!d) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox={d.viewBox}
      fill="none"
      aria-hidden="true"
      style={{ display: "block", flex: "none", ...style }}
      dangerouslySetInnerHTML={{ __html: d.body }}
    />
  );
}

function Field({ id, label, required, error, children }) {
  return (
    <div className="ni-field">
      <label htmlFor={id}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {children}
      {error && (
        <span className="ni-err" id={`${id}-err`} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

function Select({ id, value, onChange, options, placeholder, error, disabled }) {
  return (
    <div className={`ni-select${error ? " bad" : ""}`}>
      <select id={id} value={value} onChange={onChange} disabled={disabled} aria-invalid={error ? true : undefined}>
        {placeholder != null && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

// A day-first date ("dd/mm/yyyy") typed as text, right to left in Arabic so
// it reads day, month, year from the right. The calendar button opens the
// browser's date picker as a shortcut.
function DateField({ id, label, value, onChange, error, en, tr }) {
  const pickerRef = useRef(null);
  const day = parseDayText(value);
  const openPicker = () => {
    const el = pickerRef.current;
    if (!el) return;
    try {
      el.showPicker();
    } catch (e) {
      el.focus();
      el.click();
    }
  };
  return (
    <Field id={id} label={label} required error={error}>
      <div className="ni-date">
        <Input
          id={id}
          dir={en ? "ltr" : "rtl"}
          inputMode="numeric"
          autoComplete="off"
          placeholder={showDate(tr("يوم/شهر/سنة", "dd/mm/yyyy"), en)}
          maxLength={14}
          value={showDate(value, en)}
          onChange={(e) => onChange(maskDate(e.target.value))}
          error={error}
          aria-describedby={error ? `${id}-err` : undefined}
          suffix={
            <button type="button" className="ni-cal" onClick={openPicker} aria-label={tr(`اختر ${label}`, `Pick ${label.toLowerCase()}`)} tabIndex={-1}>
              <Icon name="Calendar" size={18} />
            </button>
          }
        />
        <input
          ref={pickerRef}
          type="date"
          className="ni-picker"
          tabIndex={-1}
          aria-hidden="true"
          value={day ? iso(day) : ""}
          onChange={(e) => {
            const m = e.target.value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
            if (m) onChange(fmtDay(new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))));
          }}
        />
      </div>
    </Field>
  );
}

export default function NewInvoiceModal({ open, onClose, onCreated, en, dir, tr, contractId, propertyId, lockContract = false }) {
  const queryClient = useQueryClient();
  const fileRef = useRef(null);
  const [form, setForm] = useState(() => initialForm(new Date(), contractId));
  const [errors, setErrors] = useState({});
  const [docTitle, setDocTitle] = useState("");
  const [docError, setDocError] = useState("");
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const contractsQ = useQuery(["contracts"], getContracts, { enabled: open });
  const typesQ = useQuery(["invoices", "types"], getNewInvoiceTypes, { enabled: open, staleTime: 10 * 60 * 1000 });

  const cts = useMemo(() => {
    const list = propertyId == null
      ? contractsQ.data
      : (contractsQ.data || []).filter((c) => String(c.unit?.property_fk?.id) === String(propertyId));
    return contractOptions(list, en, contractId);
  }, [contractsQ.data, en, contractId, propertyId]);
  const types = useMemo(() => typeOptions(typesQ.data, en), [typesQ.data, en]);
  const ct = cts.find((c) => c.value === form.contract);
  const type = types.find((x) => x.value === form.type);

  // Default to the Rent type once the types arrive.
  useEffect(() => {
    if (!form.type && types.length) setForm((f) => ({ ...f, type: (types.find((x) => x.name === RENT_TYPE) || types[0]).value }));
  }, [types, form.type]);

  // Rent invoices start at the contract's rent.
  useEffect(() => {
    if (type?.name === RENT_TYPE && ct?.rent && !form.amount) set({ amount: ct.rent.toFixed(3) });
  }, [type, ct]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = useMutation(
    async () => {
      const invoice = await createInvoice(toPayload(form));
      const failed = [];
      for (const d of form.docs) {
        try {
          await uploadInvoiceDocument(invoice.id, d);
        } catch (e) {
          failed.push(d.title || d.file.name);
        }
      }
      return { invoice, failed };
    },
    {
      onSuccess: ({ invoice, failed }) => {
        queryClient.invalidateQueries(["invoices"]);
        queryClient.invalidateQueries(["contract"]);
        toast.success(tr(`تم إنشاء الفاتورة №${invoice.id}`, `Invoice №${invoice.id} created`));
        if (failed.length) toast.error(tr(`تعذّر رفع: ${failed.join("، ")}`, `Couldn't upload: ${failed.join(", ")}`));
        onCreated && onCreated(invoice);
        onClose();
      },
      onError: (error) => {
        const data = error?.response?.data;
        const fields = serverErrors(data);
        setErrors(fields);
        if (!Object.keys(fields).length) {
          toast.error((typeof data?.detail === "string" && data.detail) || tr("تعذّر إنشاء الفاتورة.", "Couldn't create the invoice."));
        }
      },
    },
  );

  const submit = () => {
    const e = validate(form, en);
    setErrors(e);
    if (!Object.keys(e).length) save.mutate();
  };

  const addDoc = (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f) return;
    const ext = (f.name.match(/\.[^.]+$/) || [""])[0].toLowerCase();
    if (!DOC_TYPES.includes(ext)) return setDocError(tr("ارفع ملف PDF أو JPG أو PNG.", "Upload a PDF, JPG or PNG file."));
    if (f.size > MAX_DOC_BYTES) return setDocError(tr("حجم الملف أكبر من 10 ميغابايت.", "The file is larger than 10 MB."));
    setDocError("");
    set({ docs: [{ file: f, title: docTitle.trim() || f.name.replace(/\.[^.]+$/, "") }, ...form.docs] });
    setDocTitle("");
  };

  if (!open) return null;
  const amt = parseFloat(form.amount) || 0;
  const discBad = (parseFloat(form.discount) || 0) > amt && amt > 0;
  const unit = tr("د.ك", "KD");
  const busy = save.isLoading;
  const err = (k) => errors[k] || (k === "discount" && discBad ? tr("الخصم لا يمكن أن يتجاوز المبلغ", "Discount can't exceed the amount") : "");
  const ph = titlePlaceholder(type, form.dueDate, false);
  const phEn = titlePlaceholder(type, form.dueDate, true);
  const dateField = (k, label) => (
    <DateField id={`ni-${k}`} label={label} value={form[k]} onChange={(v) => set({ [k]: v })} error={err(k)} en={en} tr={tr} />
  );

  const contractSection =
    lockContract && ct ? (
      <div className="ni-sec">
        <span className="ni-ov">{tr("العقد", "CONTRACT")}</span>
        <div className="ni-lock">
          <div className="ni-lock-h">
            <span className="ni-iic">
              <Icon name="DocumentText" size={16} />
            </span>
            <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
              <span style={{ fontWeight: 700, color: "var(--text-strong)", fontSize: 14 }}>{ct.tenant}</span>
              <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                <bdi dir="ltr">№{ct.value}</bdi> · {ct.unit}
              </span>
            </div>
          </div>
          {ct.rent != null && (
            <div className="ni-lock-g">
              <div>
                <span>{tr("الإيجار", "Rent")}</span>
                <b className="num">
                  <bdi dir="ltr">{kd(ct.rent)}</bdi> {unit}
                </b>
              </div>
            </div>
          )}
        </div>
        <div className="ni-g2">
          <Field id="ni-type" label={tr("نوع الفاتورة", "Invoice type")} required error={err("type")}>
            <Select id="ni-type" value={form.type} onChange={(e) => set({ type: e.target.value })} options={types} error={err("type")} />
          </Field>
          <div />
        </div>
      </div>
    ) : (
      <div className="ni-sec">
        <span className="ni-ov">{tr("العقد", "CONTRACT")}</span>
        <div className="ni-g2">
          <Field id="ni-contract" label={tr("العقد", "Contract")} required error={err("contract")}>
            {contractsQ.isLoading ? (
              <div className="ni-skel" />
            ) : (
              <Select
                id="ni-contract"
                value={form.contract}
                onChange={(e) => set({ contract: e.target.value, amount: "" })}
                options={cts}
                placeholder={cts.length ? tr("اختر العقد", "Select a contract") : tr("لا توجد عقود سارية", "No running contracts")}
                error={err("contract")}
                disabled={lockContract}
              />
            )}
          </Field>
          <Field id="ni-type" label={tr("نوع الفاتورة", "Invoice type")} required error={err("type")}>
            <Select id="ni-type" value={form.type} onChange={(e) => set({ type: e.target.value })} options={types} error={err("type")} />
          </Field>
        </div>
        {ct && (
          <div className="ni-strip">
            <span className="ni-iic">
              <Icon name="DocumentText" size={16} />
            </span>
            <div className="ni-meta">
              <span style={{ fontWeight: 700, color: "var(--text-strong)" }}>{ct.tenant}</span>
              <span>{ct.unit}</span>
              {ct.rent != null && (
                <span>
                  {tr("الإيجار", "Rent")}:{" "}
                  <b className="num" style={{ color: "var(--text-strong)" }}>
                    <span dir="ltr">{kd(ct.rent)}</span> {unit}
                  </b>
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    );

  return (
    <Modal
      open
      width={820}
      dir={dir}
      title={tr("فاتورة جديدة", "New invoice")}
      closeLabel={tr("إغلاق", "Close")}
      onClose={busy ? undefined : onClose}
      footer={
        <div className="ni-foot">
          <div className="ni-inform">
            <span>
              <Icon name="Notifications" size={16} />
            </span>
            {form.cancel ? (
              <span>{tr("الفاتورة ملغاة، لن يتم إشعار المستأجر بها.", "The invoice is cancelled, so the tenant won't be notified.")}</span>
            ) : ct?.ntf ? (
              <span>
                {tr(`سيتم إشعار المستأجر بالفاتورة عبر ${ct.ntf.label} على`, `The tenant will be notified of this invoice via ${ct.ntf.label} at`)}{" "}
                <bdi dir="ltr" style={{ fontWeight: 500, color: "var(--text-strong)", whiteSpace: "nowrap" }}>
                  {ct.ntf.to}
                </bdi>
                .
              </span>
            ) : (
              <span>{tr("سيتم إشعار المستأجر بالفاتورة.", "The tenant will be notified of this invoice.")}</span>
            )}
          </div>
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            {tr("إلغاء", "Cancel")}
          </Button>
          <Button onClick={submit} loading={busy} disabled={busy || discBad}>
            {form.cancel ? tr("إنشاء فاتورة ملغاة", "Create cancelled invoice") : tr("إنشاء الفاتورة", "Create invoice")}
          </Button>
        </div>
      }
    >
      <div className="ni" dir={dir}>
        {contractSection}

        <div className="ni-sec">
          <span className="ni-ov">{tr("تفاصيل الفاتورة", "INVOICE DETAILS")}</span>
          <div className="ni-g2">
            <Field id="ni-title-ar" label={tr("العنوان (عربي)", "Title (Arabic)")} required={!en || !form.titleEn.trim()} error={err("titleAr")}>
              <Input id="ni-title-ar" dir="rtl" value={form.titleAr} placeholder={ph} onChange={(e) => set({ titleAr: e.target.value })} error={err("titleAr")} maxLength={255} />
            </Field>
            <Field id="ni-title-en" label={tr("العنوان (إنجليزي)", "Title (English)")}>
              <Input id="ni-title-en" dir="ltr" value={form.titleEn} placeholder={phEn} onChange={(e) => set({ titleEn: e.target.value })} maxLength={255} />
            </Field>
            <Field id="ni-desc-ar" label={tr("الوصف (عربي)", "Description (Arabic)")}>
              <textarea id="ni-desc-ar" dir="rtl" rows={3} value={form.descAr} onChange={(e) => set({ descAr: e.target.value })} />
            </Field>
            <Field id="ni-desc-en" label={tr("الوصف (إنجليزي)", "Description (English)")}>
              <textarea id="ni-desc-en" dir="ltr" rows={3} value={form.descEn} onChange={(e) => set({ descEn: e.target.value })} />
            </Field>
          </div>
          <div className="ni-g2">
            {dateField("invoiceDate", tr("تاريخ الفاتورة", "Invoice date"))}
            {dateField("dueDate", tr("تاريخ الاستحقاق", "Due date"))}
            {dateField("fromDate", tr("من تاريخ", "From date"))}
            {dateField("toDate", tr("إلى تاريخ", "To date"))}
          </div>
          <div className="ni-g3">
            <AffixField id="ni-amount" label={tr("المبلغ", "Amount")} required error={err("amount")}
              suffix={unit} value={form.amount} placeholder="0.000" inputMode="decimal"
              onChange={(v) => set({ amount: cleanAmount(v) })} />
            <AffixField id="ni-discount" label={tr("الخصم", "Discount")} error={err("discount")}
              suffix={unit} value={form.discount} placeholder="0.000" inputMode="decimal"
              onChange={(v) => set({ discount: cleanAmount(v) })} />
            <AffixField id="ni-net" label={tr("صافي المبلغ", "Net amount")}
              suffix={unit} value={kd(netAmount(form))} className="ni-net"
              onChange={() => {}} readOnly tabIndex={-1} />
          </div>
          <ToggleRow
            title={tr("إلغاء الفاتورة", "Cancel invoice")}
            desc={tr(
              "الفاتورة الملغاة لا تُحتسب ضمن المستحقات ولا تظهر للمستأجر كمبلغ مطلوب.",
              "A cancelled invoice isn't counted as due and isn't shown to the tenant as payable.",
            )}
            checked={form.cancel}
            onChange={(v) => set({ cancel: v })}
          />
        </div>

        <div className="ni-sec">
          <span className="ni-ov">{tr("مستندات الفاتورة", "INVOICE DOCUMENTS")}</span>
          <div className="ni-up">
            <Field id="ni-doc-title" label={tr("عنوان المستند", "Document title")} error={docError}>
              <Input
                id="ni-doc-title"
                value={docTitle}
                placeholder={tr("مثال: قراءة عداد الكهرباء", "e.g. Electricity meter reading")}
                onChange={(e) => setDocTitle(e.target.value)}
              />
            </Field>
            <Button variant="outline" onClick={() => fileRef.current && fileRef.current.click()}>
              <Icon name="CloudUpload" size={18} />
              {tr("رفع", "Upload")}
            </Button>
            <input ref={fileRef} type="file" accept={DOC_TYPES.join(",")} style={{ display: "none" }} onChange={addDoc} data-testid="ni-file" />
          </div>
          {form.docs.length ? (
            <div>
              {form.docs.map((d, i) => (
                <div key={`${d.file.name}-${i}`} className="ni-doc">
                  <span className="ni-iic ok">
                    <Icon name="DocumentText" size={16} />
                  </span>
                  <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flex: 1 }}>
                    <span style={{ fontWeight: 700, color: "var(--text-strong)", fontSize: 14 }}>{d.title}</span>
                    <span style={{ display: "flex", gap: 6, fontSize: 12, color: "var(--text-muted)", minWidth: 0 }}>
                      <bdi dir="ltr" className="ni-fname">
                        {d.file.name}
                      </bdi>
                      <span style={{ whiteSpace: "nowrap" }}>· {fileSize(d.file.size)}</span>
                    </span>
                  </div>
                  <button
                    type="button"
                    className="ni-del"
                    aria-label={tr(`حذف ${d.title}`, `Remove ${d.title}`)}
                    title={tr("حذف", "Remove")}
                    onClick={() => set({ docs: form.docs.filter((_, k) => k !== i) })}
                  >
                    <Icon name="Trash" size={16} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ padding: "4px 0 8px", fontSize: 14, color: "var(--text-muted)" }}>{tr("لم يتم رفع أي مستندات بعد.", "No documents uploaded yet.")}</div>
          )}
        </div>
      </div>
    </Modal>
  );
}
