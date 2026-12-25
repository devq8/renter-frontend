// "New invoice" modal, ported from ../mullak_frontend_web/src/design/mullak/InvoicesBody.dc.html
// (Main.dc.html modal=newInvoice: the contract, the rent-month picker, the
// other-invoice details and documents). Used on the invoices page (pick a
// contract), on a property's page (its contracts only) and on
// /contracts/:id/new_invoice (contract locked). Creates the invoice, then
// uploads its documents. Form logic lives in newInvoice.js.
// Rent type: the manager picks a range of months instead (RentMonthPicker), and
// one invoice per month is created by /api/contracts/<id>/rent-months/.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import "../../assets/warba/tokens.css";
import "./new-invoice.css";
import { AffixInput, Btn, Field, Ic, MkModal, Money, P, SelectBox, ToggleRow, back, fwd } from "./ui";
import { getContracts } from "../../utils/api/contracts";
import { createInvoice, createRentMonths, getNewInvoiceTypes, getRentMonths, uploadInvoiceDocument } from "../../utils/api/invoices";
import {
  DOC_TYPES,
  MAX_DOC_BYTES,
  NO_MONTHS,
  RENT_TYPE,
  cleanAmount,
  contractOptions,
  fileSize,
  fmtDay,
  initialForm,
  iso,
  maskDate,
  monthGrid,
  monthsText,
  pickMonth,
  rentRows,
  rentServerErrors,
  startYear,
  validateRent,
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
      <div className="ctl ni-date">
        <input
          id={id}
          className="num"
          dir={en ? "ltr" : "rtl"}
          inputMode="numeric"
          autoComplete="off"
          placeholder={showDate(tr("يوم/شهر/سنة", "dd/mm/yyyy"), en)}
          maxLength={14}
          value={showDate(value, en)}
          onChange={(e) => onChange(maskDate(e.target.value))}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : undefined}
        />
        <button type="button" className="calb" onClick={openPicker} aria-label={tr(`اختر ${label}`, `Pick ${label.toLowerCase()}`)} tabIndex={-1}>
          <Ic d={P.cal} size={18} />
        </button>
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

// "3 invoices" / "3 فواتير".
const invoicesTxt = (n, en) => (en ? `${n} ${n === 1 ? "invoice" : "invoices"}` : `${n} ${n === 1 ? "فاتورة" : n <= 10 ? "فواتير" : "فاتورة"}`);

// The rent months: a button that opens a year of month buttons. The first click
// starts the range, the second ends it. Taken months and months outside the
// contract can't be picked.
function RentMonthPicker({ info, sel, onPick, onClear, error, en, tr }) {
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(() => startYear(info));
  const root = useRef(null);
  const pop = useRef(null);
  useEffect(() => setYear(startYear(info)), [info]);
  // The modal body scrolls: bring the whole panel into view when it opens.
  useEffect(() => {
    if (open && pop.current && pop.current.scrollIntoView) pop.current.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [open]);
  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => root.current && !root.current.contains(e.target) && setOpen(false);
    const esc = (e) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      e.preventDefault();
      setOpen(false);
    };
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc, true);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("keydown", esc, true);
    };
  }, [open]);
  const minY = info ? Number(info.first.slice(0, 4)) : year;
  const maxY = info ? Number(info.last.slice(0, 4)) : year;
  const n = sel.months.length;
  return (
    <div className="mp" ref={root}>
      <span className="mp-l" id="ni-months-l">
        {tr("الأشهر", "Months")}
        <span className="req" aria-hidden="true">
          *
        </span>
      </span>
      <button
        type="button"
        id="ni-months"
        className={`mpb${n ? "" : " empty"}${error ? " bad" : ""}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-labelledby="ni-months-l ni-months"
        disabled={!info}
        onClick={() => setOpen((o) => !o)}
      >
        <Ic d={P.cal} size={16} className="mp-ic" />
        <span className="mpv num">{monthsText(sel.months, en)}</span>
        <Ic d={P.caret} size={14} sw={2.2} className="mp-car" />
      </button>
      {open && info && (
        <div className="mp-pop" role="dialog" ref={pop} aria-label={tr("الأشهر", "Months")}>
          <div className="mp-nav">
            <button type="button" className="mpy" aria-label={tr("السنة السابقة", "Previous year")} disabled={year <= minY} onClick={() => setYear(year - 1)}>
              <Ic d={back(en)} size={16} />
            </button>
            <b className="num">{year}</b>
            <button type="button" className="mpy" aria-label={tr("السنة التالية", "Next year")} disabled={year >= maxY} onClick={() => setYear(year + 1)}>
              <Ic d={fwd(en)} size={16} />
            </button>
          </div>
          <div className="mp-grid">
            {monthGrid(year, sel, info, en).map((m) => (
              <button
                key={m.k}
                type="button"
                className="mpm"
                data-on={m.on && m.edge ? "true" : "false"}
                data-mid={m.on && !m.edge ? "true" : "false"}
                data-taken={m.taken ? "true" : "false"}
                aria-pressed={m.on}
                aria-label={m.taken ? `${m.name} · ${tr("مفوترة", "already invoiced")}` : m.name}
                title={m.taken ? tr("يوجد فاتورة إيجار لهذا الشهر", "This month already has a rent invoice") : undefined}
                disabled={m.off}
                onClick={() => onPick(m.k)}
              >
                {m.label}
              </button>
            ))}
          </div>
          <div className="mp-foot">
            <button type="button" className="lnk" onClick={onClear}>
              {tr("مسح", "Clear")}
            </button>
            <span className="mp-n num">{invoicesTxt(n, en)}</span>
            <Btn size="sm" onClick={() => setOpen(false)}>
              {tr("تم", "Done")}
            </Btn>
          </div>
        </div>
      )}
      {error ? (
        <span className="err" role="alert">
          {error}
        </span>
      ) : (
        <span className="mp-hint">
          {tr(
            "اختر شهر البداية ثم شهر النهاية، وتُضاف كل الأشهر بينهما. يُنشئ النظام عنوان كل فاتورة وتواريخها ومبلغها تلقائياً",
            "Choose the first month, then the last month. All months in between are included. The title, dates and amount of each invoice are filled in for you",
          )}
        </span>
      )}
    </div>
  );
}

export default function NewInvoiceModal({ open, onClose, onCreated, en, dir, tr, contractId, propertyId, lockContract = false }) {
  const queryClient = useQueryClient();
  const fileRef = useRef(null);
  const [form, setForm] = useState(() => initialForm(new Date(), contractId));
  const [errors, setErrors] = useState({});
  const [docTitle, setDocTitle] = useState("");
  const [docError, setDocError] = useState("");
  const [sel, setSel] = useState(NO_MONTHS);
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const contractsQ = useQuery(["contracts"], getContracts, { enabled: open });
  const typesQ = useQuery(["invoices", "types"], getNewInvoiceTypes, { enabled: open, staleTime: 10 * 60 * 1000 });

  const cts = useMemo(() => {
    const list = propertyId == null ? contractsQ.data : (contractsQ.data || []).filter((c) => String(c.unit?.property_fk?.id) === String(propertyId));
    return contractOptions(list, en, contractId);
  }, [contractsQ.data, en, contractId, propertyId]);
  const types = useMemo(() => typeOptions(typesQ.data, en), [typesQ.data, en]);
  const ct = cts.find((c) => c.value === form.contract);
  const type = types.find((x) => x.value === form.type);
  const isRent = type?.name === RENT_TYPE;
  const monthsQ = useQuery(["contract", form.contract, "rent-months"], () => getRentMonths(form.contract), {
    enabled: open && isRent && !!form.contract,
  });
  const info = monthsQ.data;
  // Another contract: start the months again.
  useEffect(() => setSel(NO_MONTHS), [form.contract]);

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
      if (isRent) {
        const discount = parseFloat(form.discount) || 0;
        const res = await createRentMonths(form.contract, {
          months: sel.months,
          discount_value: discount > 0 ? discount.toFixed(3) : null,
        });
        return { invoice: res.invoices[0], rent: res, failed: [] };
      }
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
      onSuccess: ({ invoice, rent, failed }) => {
        queryClient.invalidateQueries(["invoices"]);
        queryClient.invalidateQueries(["contract"]);
        if (rent && rent.count > 1) toast.success(tr(`تم إنشاء ${rent.count} فواتير إيجار`, `${rent.count} rent invoices created`));
        else toast.success(tr(`تم إنشاء الفاتورة №${invoice.id}`, `Invoice №${invoice.id} created`));
        if (failed.length) toast.error(tr(`تعذّر رفع: ${failed.join("، ")}`, `Couldn't upload: ${failed.join(", ")}`));
        onCreated && onCreated(invoice);
        onClose();
      },
      onError: (error) => {
        const data = error?.response?.data;
        const fields = isRent ? rentServerErrors(data) : serverErrors(data);
        setErrors(fields);
        if (isRent && data?.taken) queryClient.invalidateQueries(["contract", form.contract, "rent-months"]);
        if (!Object.keys(fields).length) {
          toast.error((typeof data?.detail === "string" && data.detail) || tr("تعذّر إنشاء الفاتورة.", "Couldn't create the invoice."));
        }
      },
    },
  );

  const submit = () => {
    const e = isRent ? validateRent({ ...form, months: sel.months }, info, en) : validate(form, en);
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
  const amt = isRent ? Number(info?.rent) || 0 : parseFloat(form.amount) || 0;
  const discBad = (parseFloat(form.discount) || 0) > amt && amt > 0;
  const unit = tr("د.ك", "KD");
  const busy = save.isLoading;
  const err = (k) =>
    errors[k] ||
    (k === "discount" && discBad
      ? isRent
        ? tr("الخصم لا يمكن أن يتجاوز الإيجار", "Discount can't exceed the rent")
        : tr("الخصم لا يمكن أن يتجاوز المبلغ", "Discount can't exceed the amount")
      : "");
  const rows = isRent ? rentRows(sel.months, info, form.discount, en) : [];
  const cancelled = !isRent && form.cancel;
  const ph = titlePlaceholder(type, form.dueDate, false);
  const phEn = titlePlaceholder(type, form.dueDate, true);
  const dateField = (k, label) => <DateField id={`ni-${k}`} label={label} value={form[k]} onChange={(v) => set({ [k]: v })} error={err(k)} en={en} tr={tr} />;
  const many = rows.length > 1;

  const typeField = (
    <Field id="ni-type" label={tr("نوع الفاتورة", "Invoice type")} required error={err("type")}>
      <SelectBox id="ni-type" value={form.type} onChange={(e) => set({ type: e.target.value })} options={types} error={err("type")} />
    </Field>
  );

  // The chosen contract: tenant, unit, rent and term (design hasCt strip).
  const strip = ct && (
    <div className="ni-strip">
      <span className="ni-iic" aria-hidden="true">
        <Ic d={P.doc} size={16} />
      </span>
      <div className="ni-meta">
        <span className="ni-meta-t">{ct.tenant}</span>
        <span>
          {lockContract && (
            <>
              <bdi dir="ltr">№{ct.value}</bdi> ·{" "}
            </>
          )}
          {ct.unit}
        </span>
        {ct.rent != null && (
          <span>
            {tr("الإيجار", "Rent")}: <Money v={ct.rent} en={en} className="ni-b" />
          </span>
        )}
        {ct.from && ct.to && (
          <span>
            {tr("مدة العقد", "Contract period")}:{" "}
            <b className="num ni-b">
              <bdi dir="ltr">{showDate(ct.from, en)}</bdi> – <bdi dir="ltr">{showDate(ct.to, en)}</bdi>
            </b>
          </span>
        )}
      </div>
    </div>
  );

  const contractSection = (
    <div className="np-sec">
      <span className="mk-ovl">{tr("العقد", "Contract")}</span>
      {lockContract && ct ? (
        <>
          {strip}
          <div className="np-g2">
            {typeField}
            <div />
          </div>
        </>
      ) : (
        <>
          <div className="np-g2">
            <Field id="ni-contract" label={tr("العقد", "Contract")} required error={err("contract")}>
              {contractsQ.isLoading ? (
                <span className="mk-skel ni-skel" />
              ) : (
                <SelectBox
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
            {typeField}
          </div>
          {strip}
        </>
      )}
    </div>
  );

  const inform = cancelled ? (
    <span>{tr("الفاتورة ملغاة، لن يتم إشعار المستأجر بها", "The invoice is cancelled, so the tenant won't be notified")}</span>
  ) : ct?.ntf ? (
    <span>
      {many
        ? tr(`سيتم إشعار المستأجر بالفواتير عبر ${ct.ntf.label} على`, `The tenant will be notified of these invoices via ${ct.ntf.label} at`)
        : tr(`سيتم إشعار المستأجر بالفاتورة عبر ${ct.ntf.label} على`, `The tenant will be notified of this invoice via ${ct.ntf.label} at`)}{" "}
      <bdi dir="ltr" className="num ni-to">
        {ct.ntf.to}
      </bdi>
      .
    </span>
  ) : (
    <span>{many ? tr("سيتم إشعار المستأجر بالفواتير", "The tenant will be notified of these invoices") : tr("سيتم إشعار المستأجر بالفاتورة", "The tenant will be notified of this invoice")}</span>
  );

  return (
    <MkModal
      dir={dir}
      width={820}
      title={tr("فاتورة جديدة", "New invoice")}
      closeLabel={tr("إغلاق", "Close")}
      onClose={onClose}
      busy={busy}
      className="ni-dlg"
      foot={
        <div className="ni-foot">
          <div className="ni-inform">
            <span className="ni-inform-ic" aria-hidden="true">
              <Ic d={P.bell} size={16} />
            </span>
            {inform}
          </div>
          <Btn variant="ghost" onClick={onClose} disabled={busy}>
            {tr("إلغاء", "Cancel")}
          </Btn>
          <Btn onClick={submit} loading={busy} disabled={busy || discBad || (isRent && (!info || !rows.length))}>
            {cancelled
              ? tr("إنشاء فاتورة ملغاة", "Create cancelled invoice")
              : many
                ? tr(`إنشاء ${rows.length} ${rows.length <= 10 ? "فواتير" : "فاتورة"}`, `Create ${rows.length} invoices`)
                : tr("إنشاء الفاتورة", "Create invoice")}
          </Btn>
        </div>
      }
    >
      <div className="ni">
        {contractSection}

        {isRent ? (
          <div className="np-sec">
            <span className="mk-ovl">{tr("أشهر الإيجار", "Rent months")}</span>
            {!form.contract ? (
              <div className="ni-none">{tr("اختر العقد لاختيار الأشهر", "Select a contract to choose the months")}</div>
            ) : monthsQ.isError ? (
              <div className="ni-none">{tr("تعذّر تحميل أشهر العقد.", "Couldn't load the contract's months.")}</div>
            ) : (
              <RentMonthPicker
                info={info}
                sel={sel}
                onPick={(k) => {
                  setSel((s) => pickMonth(s, k, info));
                  setErrors((e) => ({ ...e, months: undefined }));
                }}
                onClear={() => setSel(NO_MONTHS)}
                error={err("months")}
                en={en}
                tr={tr}
              />
            )}
            <div className="np-g3">
              <Field id="ni-rent" label={tr("الإيجار الشهري (من العقد)", "Monthly rent (from contract)")}>
                <AffixInput id="ni-rent" suffix={unit} value={info ? kd(Number(info.rent)) : ""} readOnly tabIndex={-1} />
              </Field>
              <Field id="ni-discount" label={tr("الخصم", "Discount")} error={err("discount")}>
                <AffixInput id="ni-discount" suffix={unit} value={form.discount} placeholder="0.000" inputMode="decimal" error={err("discount")} onChange={(v) => set({ discount: cleanAmount(v) })} />
              </Field>
              <Field id="ni-net" label={tr("صافي المبلغ", "Net amount")}>
                <AffixInput id="ni-net" suffix={unit} value={kd(Math.max(0, amt - (parseFloat(form.discount) || 0)))} readOnly tabIndex={-1} className="ni-netv" />
              </Field>
            </div>
            {rows.length ? (
              <div className="ni-prev">
                <div className="ni-prev-h">
                  <span>{tr("الفواتير التي ستُنشأ", "Invoices to create")}</span>
                  <span className="num">{invoicesTxt(rows.length, en)}</span>
                </div>
                {rows.map((r) => (
                  <div className="ni-prev-r" key={r.k}>
                    <span className="ni-iic sm" aria-hidden="true">
                      <Ic d={P.receipt} size={16} />
                    </span>
                    <div className="ni-prev-b">
                      <b>{r.title}</b>
                      <span className="num">
                        {tr("من", "From")} <bdi dir="ltr">{r.from}</bdi> {tr("إلى", "to")} <bdi dir="ltr">{r.to}</bdi> · {tr("الاستحقاق", "due")} <bdi dir="ltr">{r.due}</bdi>
                      </span>
                    </div>
                    <b className="ni-prev-a">
                      <Money v={r.amt} en={en} />
                    </b>
                  </div>
                ))}
                <div className="ni-prev-t">
                  <span>{tr("الإجمالي", "Total")}</span>
                  <b>
                    <Money v={rows.reduce((a, r) => a + r.amt, 0)} en={en} />
                  </b>
                </div>
              </div>
            ) : (
              form.contract && <div className="ni-none">{tr("اختر شهراً واحداً على الأقل لعرض الفواتير", "Choose at least one month to see the invoices")}</div>
            )}
          </div>
        ) : (
          <>
            <div className="np-sec">
              <span className="mk-ovl">{tr("تفاصيل الفاتورة", "Invoice details")}</span>
              <div className="np-g2">
                <Field id="ni-title-ar" label={tr("العنوان (عربي)", "Title (Arabic)")} required={!en || !form.titleEn.trim()} error={err("titleAr")}>
                  <input id="ni-title-ar" dir="rtl" value={form.titleAr} placeholder={`مثال: ${ph}`} onChange={(e) => set({ titleAr: e.target.value })} aria-invalid={err("titleAr") ? true : undefined} maxLength={255} />
                </Field>
                <Field id="ni-title-en" label={tr("العنوان (إنجليزي)", "Title (English)")}>
                  <input id="ni-title-en" dir="ltr" value={form.titleEn} placeholder={`e.g. ${phEn}`} onChange={(e) => set({ titleEn: e.target.value })} maxLength={255} />
                </Field>
                <Field id="ni-desc-ar" label={tr("الوصف (عربي)", "Description (Arabic)")}>
                  <textarea id="ni-desc-ar" dir="rtl" rows={3} value={form.descAr} onChange={(e) => set({ descAr: e.target.value })} />
                </Field>
                <Field id="ni-desc-en" label={tr("الوصف (إنجليزي)", "Description (English)")}>
                  <textarea id="ni-desc-en" dir="ltr" rows={3} value={form.descEn} onChange={(e) => set({ descEn: e.target.value })} />
                </Field>
              </div>
              <div className="np-g2">
                {dateField("invoiceDate", tr("تاريخ الفاتورة", "Invoice date"))}
                {dateField("dueDate", tr("تاريخ الاستحقاق", "Due date"))}
                {dateField("fromDate", tr("من تاريخ", "From date"))}
                {dateField("toDate", tr("إلى تاريخ", "To date"))}
              </div>
              <div className="np-g3">
                <Field id="ni-amount" label={tr("المبلغ", "Amount")} required error={err("amount")}>
                  <AffixInput id="ni-amount" suffix={unit} value={form.amount} placeholder="0.000" inputMode="decimal" error={err("amount")} onChange={(v) => set({ amount: cleanAmount(v) })} />
                </Field>
                <Field id="ni-discount" label={tr("الخصم", "Discount")} error={err("discount")}>
                  <AffixInput id="ni-discount" suffix={unit} value={form.discount} placeholder="0.000" inputMode="decimal" error={err("discount")} onChange={(v) => set({ discount: cleanAmount(v) })} />
                </Field>
                <Field id="ni-net" label={tr("صافي المبلغ", "Net amount")}>
                  <AffixInput id="ni-net" suffix={unit} value={kd(netAmount(form))} readOnly tabIndex={-1} className="ni-netv" />
                </Field>
              </div>
              <ToggleRow
                title={tr("إلغاء الفاتورة", "Cancel invoice")}
                desc={tr("الفاتورة الملغاة لا تُحتسب ضمن المستحقات ولا تظهر للمستأجر كمبلغ مطلوب", "A cancelled invoice isn't counted as due and isn't shown to the tenant as payable")}
                checked={form.cancel}
                onChange={(v) => set({ cancel: v })}
              />
            </div>

            <div className="np-sec">
              <span className="mk-ovl">{tr("مستندات الفاتورة", "Invoice documents")}</span>
              <div className="ni-up">
                <Field id="ni-doc-title" label={tr("عنوان المستند", "Document title")} error={docError}>
                  <input id="ni-doc-title" dir={dir} value={docTitle} placeholder={tr("مثال: قراءة عداد الكهرباء", "e.g. Electricity meter reading")} onChange={(e) => setDocTitle(e.target.value)} />
                </Field>
                <Btn variant="outline" onClick={() => fileRef.current && fileRef.current.click()}>
                  <Ic d={P.upload} size={18} />
                  {tr("رفع", "Upload")}
                </Btn>
                <input ref={fileRef} type="file" accept={DOC_TYPES.join(",")} style={{ display: "none" }} onChange={addDoc} data-testid="ni-file" />
              </div>
              {form.docs.length ? (
                <div className="ni-docs">
                  {form.docs.map((d, i) => (
                    <div key={`${d.file.name}-${i}`} className="ni-doc">
                      <span className="ni-iic sm" aria-hidden="true">
                        <Ic d={P.doc} size={16} />
                      </span>
                      <div className="ni-doc-b">
                        <b>{d.title}</b>
                        <span>
                          <bdi dir="ltr" className="ni-fname">
                            {d.file.name}
                          </bdi>
                          <span className="nw">· {fileSize(d.file.size)}</span>
                        </span>
                      </div>
                      <button
                        type="button"
                        className="ni-del"
                        aria-label={tr(`حذف ${d.title}`, `Remove ${d.title}`)}
                        title={tr(`حذف ${d.title}`, `Remove ${d.title}`)}
                        onClick={() => set({ docs: form.docs.filter((_, k) => k !== i) })}
                      >
                        <Ic d={P.trash} size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <span className="ni-nodocs">{tr("لم يتم رفع أي مستندات بعد", "No documents uploaded yet")}</span>
              )}
            </div>
          </>
        )}
      </div>
    </MkModal>
  );
}
