// Windows of the Meters pages, ported from ../mullak_frontend_web/src/design/mullak/MetersBody.dc.html
// and MeterDetailsBody.dc.html: Add / edit meter (modal=addMeter / edit), Delete
// meter and Meter photo. They render inside the page root (.mt), so meters.css
// styles them.
import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notify } from "../../utils/toast/notify";
import { addMeter, deleteMeter, getMeterOptions, updateMeter } from "../../utils/api/meters";
import { fmtDate } from "../invoices/model";
import { WATER_UNITS, editValues, fN, meterPayload, serverErrors, shareTotal, unitLabel, validateMeter } from "./model";
import { Alert, Btn, Dialog, IC, Svg, typeIc } from "./ui";

const contractLabel = (c, en, tr) => `${unitLabel(c.unit, en)} · ${(en ? c.tenant?.en : c.tenant?.ar) || tr("بدون مستأجر", "No tenant")}`;

function Field({ id, label, req, error, hint, children }) {
  return (
    <div className="np-field">
      {label && (
        <label htmlFor={id}>
          {label}
          {req && (
            <span className="req" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {children}
      {error && (
        <span className="err" id={`${id}-err`}>
          {error}
        </span>
      )}
      {hint && <span className="hint">{hint}</span>}
    </div>
  );
}

function Select({ id, value, onChange, options, placeholder, disabled, error, ariaLabel }) {
  return (
    <div className="ctl">
      <select id={id} value={value} className={value ? "" : "empty"} disabled={disabled} aria-label={ariaLabel} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} onChange={(e) => onChange(e.target.value)}>
        {placeholder != null && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <span className="caret">
        <Svg d={IC.caret} size={18} />
      </span>
    </div>
  );
}

// Add (m = null) or edit a meter. Shares are per contract: the units listed are
// the property's units with a current contract. Once a meter has readings its
// number, type, unit, property and starting reading stay as they are.
export function EditMeterModal({ m, tr, en, onClose, onSaved }) {
  const qc = useQueryClient();
  const isNew = !m;
  const locked = !!m && m.readingsCount > 0;
  const optsQ = useQuery(["meters", "options"], getMeterOptions, { staleTime: 60 * 1000 });
  const props = optsQ.data?.properties || [];
  const [v, setV] = useState(() => editValues(m));
  const [touched, setTouched] = useState(false);
  const [srv, setSrv] = useState({});
  const prop = props.find((p) => String(p.id) === String(v.prop));
  // Units to choose from: the property's running contracts, plus those already on the meter.
  const choices = useMemo(() => {
    const list = (prop?.contracts || []).map((c) => ({ value: String(c.id), label: contractLabel(c, en, tr) }));
    (m?.links || []).forEach((l) => {
      if (!list.some((x) => x.value === String(l.contractId))) list.push({ value: String(l.contractId), label: `${l.unitTxt} · ${l.tenant || "—"}` });
    });
    return list;
  }, [prop, m, en, tr]);
  const err = { ...validateMeter(v, en, { locked }), ...srv };
  const show = (k) => (touched && err[k]) || undefined;
  const total = shareTotal(v.rows);
  const set = (patch) => {
    setV((s) => ({ ...s, ...patch }));
    setSrv({});
  };
  const setRow = (i, patch) => set({ rows: v.rows.map((r, j) => (j === i ? { ...r, ...patch } : r)) });
  const save = useMutation(() => (isNew ? addMeter(meterPayload(v)) : updateMeter(m.id, meterPayload(v, { locked }))), {
    onSuccess: (d) => {
      qc.invalidateQueries(["meters"]);
      onClose();
      notify.success(isNew ? tr("تمت إضافة العداد", "Meter added") : tr("تم حفظ التغييرات", "Changes saved"), v.no.trim());
      onSaved && onSaved(d);
    },
    onError: (e) => {
      const errors = e?.response?.data?.errors;
      if (errors) setSrv(serverErrors(errors));
      else notify.error(tr("تعذّر حفظ العداد", "Couldn't save the meter"), e?.response?.data?.detail || tr("حاول مرة أخرى.", "Please try again."));
    },
  });
  const busy = save.isLoading;
  const submit = () => {
    setTouched(true);
    if (Object.keys(validateMeter(v, en, { locked })).length) return;
    save.mutate();
  };
  const taken = (i) => v.rows.filter((_, j) => j !== i).map((r) => r.contract);
  const off = locked || busy;
  const typeName = (t) => (t === "water" ? tr("مياه", "Water") : tr("كهرباء", "Electricity"));
  const sfx = v.type === "electricity" ? tr("ك.و.س", "kWh") : v.waterUnit === "imperial_gallon" ? tr("غالون", "gal") : tr("م³", "m³");
  const unitPh = !v.prop ? tr("اختر العقار أولاً", "Choose a property first") : choices.length ? tr("اختر الوحدة", "Choose a unit") : tr("لا توجد وحدات بعقود سارية", "No units with a current contract");
  const totTone = total === 100 ? "ok" : total > 100 ? "err" : "warn";
  return (
    <Dialog
      id="em"
      width={640}
      title={isNew ? tr("إضافة عداد", "Add meter") : tr("تعديل العداد", "Edit meter")}
      closeLabel={tr("إغلاق", "Close")}
      onClose={onClose}
      busy={busy}
      footer={
        <>
          <Btn kind="ghost" onClick={onClose} disabled={busy}>
            {tr("إلغاء", "Cancel")}
          </Btn>
          <Btn loading={busy} onClick={submit}>
            {busy ? tr("جارٍ الحفظ…", "Saving…") : isNew ? tr("إضافة العداد", "Add meter") : tr("حفظ التغييرات", "Save changes")}
          </Btn>
        </>
      }
    >
      <form
        className="mt-form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        {locked && (
          <Alert tone="info" title={tr("هذا العداد عليه قراءات", "This meter has readings")}>
            {tr("يمكنك تغيير وحداته ونسبها. رقم العداد ونوعه وعقاره ونقطة البداية ثابتة لأنها مستخدمة في القراءات والفواتير.", "You can change its units and shares. The meter number, type, property and starting reading are fixed because readings and invoices use them.")}
          </Alert>
        )}
        {touched && err.locked && <Alert tone="err" title={err.locked} />}
        <div className="np-sec">
          <div className="np-g2">
            <Field id="em-no" label={tr("رقم العداد", "Meter number")} req error={show("no")}>
              <input id="em-no" dir="ltr" value={v.no} placeholder={tr("مثال: W-10233", "e.g. W-10233")} disabled={off} aria-invalid={!!show("no")} aria-describedby={show("no") ? "em-no-err" : undefined} onChange={(e) => set({ no: e.target.value })} />
            </Field>
            <Field id="em-ty" label={tr("النوع", "Type")} req error={show("type")}>
              <Select id="em-ty" value={v.type} disabled={off} onChange={(x) => set({ type: x })} options={["water", "electricity"].map((t) => ({ value: t, label: typeName(t) }))} />
            </Field>
            <Field id="em-pr" label={tr("العقار", "Property")} req error={show("prop")}>
              {locked ? (
                <div className="ctl">
                  <input id="em-pr" value={m.prop} disabled />
                </div>
              ) : (
                <Select
                  id="em-pr"
                  value={v.prop}
                  disabled={off || optsQ.isLoading}
                  placeholder={optsQ.isLoading ? tr("جارٍ التحميل…", "Loading…") : tr("اختر العقار", "Choose a property")}
                  error={show("prop")}
                  onChange={(x) => set({ prop: x, rows: [{ contract: "", share: "100" }] })}
                  options={props.map((p) => ({ value: String(p.id), label: en ? p.en : p.ar }))}
                />
              )}
            </Field>
            {v.type === "water" && (
              <Field id="em-wu" label={tr("وحدة قياس المياه", "Water unit")} req error={show("waterUnit")}>
                <Select id="em-wu" value={v.waterUnit} disabled={off} onChange={(x) => set({ waterUnit: x })} options={WATER_UNITS.map(([k, e, a]) => ({ value: k, label: en ? e : a }))} />
              </Field>
            )}
            <Field id="em-in" label={tr("القراءة الأولى", "Starting reading")} req error={show("initial")} hint={tr("ما يظهر على العداد الآن. يُحسب الاستهلاك من هذا الرقم.", "What the meter shows now. Usage is counted from this number.")}>
              <div className="ctl">
                <input id="em-in" className="hs num" dir="ltr" inputMode="numeric" placeholder="0" value={v.initial} disabled={off} aria-invalid={!!show("initial")} onChange={(e) => set({ initial: e.target.value.replace(/\D/g, "") })} />
                <span className="sfx">{sfx}</span>
              </div>
            </Field>
          </div>
        </div>
        <div className="np-sec">
          <div className="mt-sech">
            <span className="mt-klbl">{tr("الوحدات المخدومة", "Units served")}</span>
            <span>{tr("اختر الوحدات التي يخدمها هذا العداد ونسبة كل وحدة من الاستهلاك.", "Choose the units this meter serves and the share of usage for each unit.")}</span>
          </div>
          <div className="shr shr-h" aria-hidden="true">
            <span>{tr("الوحدة", "Unit")}</span>
            <span>{tr("النسبة", "Share")}</span>
            <span />
          </div>
          {v.rows.map((r, i) => (
            <div key={i} className="shr">
              <Field id={`em-u${i}`} error={show(`u${i}`)}>
                <Select id={`em-u${i}`} ariaLabel={tr(`الوحدة ${i + 1}`, `Unit ${i + 1}`)} value={r.contract} disabled={busy || !v.prop} placeholder={unitPh} error={show(`u${i}`)} onChange={(x) => setRow(i, { contract: x })} options={choices.filter((c) => !taken(i).includes(c.value))} />
              </Field>
              <Field id={`em-s${i}`} error={show(`s${i}`)}>
                <div className="ctl">
                  <input id={`em-s${i}`} className="num pct" dir="ltr" inputMode="numeric" placeholder="0" aria-label={tr(`حصة الوحدة ${i + 1}`, `Share for unit ${i + 1}`)} aria-invalid={!!show(`s${i}`)} value={r.share} disabled={busy} onChange={(e) => setRow(i, { share: e.target.value.replace(/\D/g, "").slice(0, 3) })} />
                  <span className="sfx">%</span>
                </div>
              </Field>
              <button type="button" className="mt-ibtn sm" aria-label={tr("إزالة", "Remove")} title={tr("إزالة", "Remove")} disabled={busy || v.rows.length === 1} onClick={() => set({ rows: v.rows.filter((_, j) => j !== i) })}>
                <Svg d={IC.trash} size={18} />
              </button>
            </div>
          ))}
          <div>
            <Btn kind="ghost" sm icon={IC.plus} className="mt-addunit" disabled={busy || !v.prop || v.rows.length >= choices.length} onClick={() => set({ rows: [...v.rows, { contract: "", share: "" }] })}>
              {tr("إضافة وحدة", "Add unit")}
            </Btn>
          </div>
          <div className={`mt-tot ${totTone}`} aria-live="polite">
            <span>{tr("مجموع النسب", "Total share")}</span>
            <b className="num" dir="ltr">
              {fN(total)} %
            </b>
          </div>
          {total > 100 && <Alert tone="err" title={tr("مجموع النسب أكثر من 100 %", "The shares add up to more than 100 %")} />}
          {/* The server's error on the units and shares (serverErrors maps `contracts` to `total`). */}
          {total <= 100 && srv.total && <Alert tone="err" title={srv.total} />}
          {total < 100 && (
            <Alert tone="warn" title={tr("مجموع النسب لا يساوي 100 %", "Shares don't add up to 100 %")}>
              <span className="num">
                {tr(`المجموع ${fN(total)} %. لا يمكن حفظ قراءات هذا العداد حتى يصبح مجموع النسب 100 %.`, `The total is ${fN(total)} %. Readings for this meter can't be saved until the shares add up to 100 %.`)}
              </span>
            </Alert>
          )}
        </div>
        <button type="submit" hidden aria-hidden="true" tabIndex={-1} />
      </form>
    </Dialog>
  );
}

// Delete: only a meter with no readings, invoices or linked contracts.
export function DeleteMeterModal({ m, tr, en, onClose, onDeleted }) {
  const qc = useQueryClient();
  const del = useMutation(() => deleteMeter(m.id), {
    onSuccess: () => {
      qc.invalidateQueries(["meters"]);
      onClose();
      notify.success(tr("تم حذف العداد", "Meter deleted"), m.no);
      onDeleted && onDeleted();
    },
    onError: (e) => {
      const code = e?.response?.data?.code;
      notify.error(
        tr("تعذّر حذف العداد", "Couldn't delete the meter"),
        code === "has_readings"
          ? tr("لهذا العداد قراءات، لذا لا يمكن حذفه.", "This meter has readings, so it can't be deleted.")
          : code === "has_contracts"
            ? tr("هذا العداد مربوط بعقود. أزل وحداته أولاً.", "This meter is linked to contracts. Remove its units first.")
            : tr("حاول مرة أخرى.", "Please try again."),
      );
    },
  });
  const busy = del.isLoading;
  return (
    <Dialog
      id="dl"
      alert
      width={480}
      title={tr("حذف هذا العداد؟", "Delete this meter?")}
      closeLabel={tr("إغلاق", "Close")}
      onClose={onClose}
      busy={busy}
      footer={
        <>
          <Btn kind="ghost" onClick={onClose} disabled={busy}>
            {tr("إلغاء", "Cancel")}
          </Btn>
          <Btn kind="danger" loading={busy} onClick={() => del.mutate()}>
            {busy ? tr("جارٍ الحذف…", "Deleting…") : tr("حذف العداد", "Delete meter")}
          </Btn>
        </>
      }
    >
      <div className="mt-del">
        <span className="mt-del-ic" aria-hidden="true">
          <Svg d={IC.trash} size={22} />
        </span>
        <p>
          {tr("أنت على وشك حذف العداد ", "You are about to delete meter ")}
          <b dir="ltr">{m.no}</b>
          {tr(` في ${m.prop}. لا توجد عليه قراءات أو فواتير أو وحدات مرتبطة. لا يمكن التراجع عن ذلك.`, ` at ${m.prop}. It has no readings, invoices or linked units. This cannot be undone.`)}
        </p>
      </div>
    </Dialog>
  );
}

// The photo taken with a reading. The design draws a meter dial when there is no picture.
export function PhotoModal({ m, r, tr, en, onClose }) {
  const cap = `${m.no} · ${fmtDate(r.date, en)} · ${fN(r.value)} ${m.unitTxt}`;
  return (
    <Dialog
      id="ph"
      width={560}
      title={tr("صورة العداد", "Meter photo")}
      closeLabel={tr("إغلاق", "Close")}
      onClose={onClose}
      footer={<Btn onClick={onClose}>{tr("إغلاق", "Close")}</Btn>}
    >
      <div className="mt-ph">
        <div className="mt-ph-img">
          {r.photo ? (
            <img src={r.photo} alt={cap} />
          ) : (
            <div className="mt-dial" role="img" aria-label={cap}>
              <Svg d={typeIc(m.type)} size={34} sw={1.8} />
              <span className="num" dir="ltr">
                {String(r.value).padStart(6, "0")}
              </span>
              <small dir="ltr">{m.unitTxt}</small>
            </div>
          )}
        </div>
        <span className="mt-ph-cap num" dir="auto">
          {cap}
        </span>
      </div>
    </Dialog>
  );
}
