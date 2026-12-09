// Windows of the Meters pages (design met/edit.jsx EditMeterModal, met/list.jsx
// DeleteMeterModal, met/details.jsx PhotoModal). They render inside the page
// root, so payments.css (.pay-modal, .bsheet-w), tenants.css (.tn-m) and
// meters.css (.mt-m) style them.
import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Button, Modal } from "../auth/flow/ds";
import { Field, SelectField, TextField } from "../../utils/form/wf";
import { notify } from "../../utils/toast/notify";
import { addMeter, deleteMeter, getMeterOptions, updateMeter } from "../../utils/api/meters";
import { useClosing } from "../payments/parts";
import { fmtDate } from "../invoices/model";
import { Icon } from "../tenants/common";
import { WATER_UNITS, editValues, fN, meterPayload, serverErrors, shareTotal, unitLabel, validateMeter } from "./model";

// A window: centred on larger screens, a full sheet on phones; fades on close.
export function Win({ mode, dir, tr, title, width = 640, onClose: done, busy, footer, children, className = "" }) {
  const [closing, onClose] = useClosing(done);
  return (
    <div className={`pay-modal tn-m mt-m is-${mode}${mode === "mobile" ? " bsheet-w" : ""}${closing ? " is-closing" : ""} ${className}`} dir={dir}>
      <Modal open dir={dir} width={width} onClose={busy ? undefined : onClose} closeLabel={tr("إغلاق", "Close")} title={<span className="brand">{title}</span>} footer={footer(onClose)}>
        {children}
      </Modal>
    </div>
  );
}

const contractLabel = (c, en, tr) => `${unitLabel(c.unit, en)} · ${(en ? c.tenant?.en : c.tenant?.ar) || tr("بدون مستأجر", "No tenant")}`;

// Add (m = null) or edit a meter. Shares are per contract: the units listed are
// the property's units with a current contract. Once a meter has readings its
// number, type, unit and property stay as they are.
export function EditMeterModal({ m, tr, en, dir, mode, onClose, onSaved }) {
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
    const list = (prop?.contracts || []).map((c) => ({ id: String(c.id), label: contractLabel(c, en, tr) }));
    (m?.links || []).forEach((l) => {
      if (!list.some((x) => x.id === String(l.contractId))) list.push({ id: String(l.contractId), label: `${l.unitTxt} · ${l.tenant || "—"}` });
    });
    return list;
  }, [prop, m, en, tr]);
  const err = { ...validateMeter(v, en, { locked }), ...srv };
  const show = (k) => touched && err[k];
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
      notify.success(isNew ? tr("تمت إضافة العداد", "Meter added") : tr("تم تحديث العداد", "Meter updated"), v.no.trim());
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
  return (
    <Win
      mode={mode}
      dir={dir}
      tr={tr}
      title={isNew ? tr("إضافة عداد", "Add meter") : tr("تعديل العداد", "Edit meter")}
      onClose={onClose}
      busy={busy}
      footer={(close) => (
        <>
          <Button variant="ghost" onClick={close} disabled={busy}>
            {tr("إلغاء", "Cancel")}
          </Button>
          <Button loading={busy} onClick={submit}>
            {busy ? tr("جارٍ الحفظ…", "Saving…") : isNew ? tr("إضافة عداد", "Add meter") : tr("حفظ التغييرات", "Save changes")}
          </Button>
        </>
      )}
    >
      <form
        className="fg"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        {locked && (
          <div className="full">
            <Alert tone="info" title={tr("لهذا العداد قراءات", "This meter has readings")}>
              {tr("يمكنك تعديل الوحدات وحصصها فقط. رقم العداد ونوعه ووحدته والعقار تبقى كما هي.", "You can change its units and shares. Its number, type, unit and property stay as they are.")}
            </Alert>
          </div>
        )}
        {err.locked && touched && (
          <div className="full">
            <Alert tone="danger" title={err.locked} />
          </div>
        )}
        {locked ? (
          <Field id="em-no" label={tr("رقم العداد", "Meter number")}>
            <input id="em-no" value={v.no} disabled data-ltr="1" />
          </Field>
        ) : (
          <TextField id="em-no" label={tr("رقم العداد", "Meter number")} required value={v.no} onChange={(x) => set({ no: x })} error={show("no") || undefined} ltr disabled={busy} />
        )}
        {locked ? (
          <Field id="em-ty" label={tr("النوع", "Type")}>
            <input id="em-ty" value={v.type === "water" ? tr("ماء", "Water") : tr("كهرباء", "Electricity")} disabled />
          </Field>
        ) : (
          <SelectField id="em-ty" label={tr("النوع", "Type")} required value={v.type} onChange={(x) => set({ type: x })} options={[{ value: "water", label: tr("ماء", "Water") }, { value: "electricity", label: tr("كهرباء", "Electricity") }]} />
        )}
        <div className={v.type === "water" ? "" : "full"}>
          {locked ? (
            <Field id="em-pr" label={tr("العقار", "Property")}>
              <input id="em-pr" value={m.prop} disabled />
            </Field>
          ) : (
            <SelectField
              id="em-pr"
              label={tr("العقار", "Property")}
              required
              value={v.prop}
              loading={optsQ.isLoading}
              placeholder={tr("اختر العقار", "Choose the property")}
              onChange={(x) => set({ prop: x, rows: [{ contract: "", share: "100" }] })}
              options={props.map((p) => ({ value: String(p.id), label: en ? p.en : p.ar }))}
              error={show("prop") || undefined}
            />
          )}
        </div>
        {v.type === "water" &&
          (locked ? (
            <Field id="em-wu" label={tr("وحدة الماء", "Water unit")}>
              <input id="em-wu" value={(WATER_UNITS.find(([k]) => k === v.waterUnit) || WATER_UNITS[0])[en ? 1 : 2]} disabled />
            </Field>
          ) : (
            <SelectField id="em-wu" label={tr("وحدة الماء", "Water unit")} required value={v.waterUnit} onChange={(x) => set({ waterUnit: x })} options={WATER_UNITS.map(([k, e, a]) => ({ value: k, label: en ? e : a }))} />
          ))}
        {!locked && (
          <TextField
            id="em-in"
            label={tr("القراءة الابتدائية", "Starting reading")}
            value={v.initial}
            onChange={(x) => set({ initial: x.replace(/\D/g, "") })}
            error={show("initial") || undefined}
            hint={tr("القراءة الحالية على العداد. يُحسب الاستهلاك من هذا الرقم.", "What the meter shows now. Usage is counted from this number.")}
            ltr
            inputMode="numeric"
            disabled={busy}
          />
        )}
        <div className="full sh-l">
          <div className="sh-h">
            <span>
              {tr("الوحدات المخدومة", "Units served")}
              <span style={{ color: "var(--error)", marginInlineStart: 3 }}>*</span>
            </span>
            <span>{tr("الحصة %", "Share %")}</span>
            <span />
          </div>
          {v.rows.map((r, i) => (
            <div key={i} className="sh-r">
              <SelectField
                id={`em-u${i}`}
                value={r.contract}
                placeholder={!v.prop ? tr("اختر العقار أولاً", "Choose the property first") : choices.length ? tr("اختر وحدة", "Choose a unit") : tr("لا توجد وحدات بعقود سارية", "No units with a current contract")}
                onChange={(x) => setRow(i, { contract: x })}
                options={choices.filter((c) => !taken(i).includes(c.id))}
                error={show(`u${i}`) || undefined}
              />
              <Field id={`em-s${i}`} error={show(`s${i}`) || undefined}>
                <span className="pct">
                  <input id={`em-s${i}`} aria-label={tr(`حصة الوحدة ${i + 1}`, `Share for unit ${i + 1}`)} inputMode="numeric" data-ltr="1" value={r.share} onChange={(e) => setRow(i, { share: e.target.value.replace(/\D/g, "").slice(0, 3) })} disabled={busy} />
                  <span>%</span>
                </span>
              </Field>
              <button type="button" className="ib-del" aria-label={tr("إزالة الوحدة", "Remove unit")} title={tr("إزالة الوحدة", "Remove unit")} disabled={busy || v.rows.length === 1} onClick={() => set({ rows: v.rows.filter((_, j) => j !== i) })}>
                <Icon name="Trash" size={18} />
              </button>
            </div>
          ))}
          <div>
            <Button variant="ghost" size="sm" disabled={busy || v.rows.length >= choices.length} onClick={() => set({ rows: [...v.rows, { contract: "", share: "" }] })}>
              <Icon name="AddCircle" size={18} />
              {tr("إضافة وحدة", "Add unit")}
            </Button>
          </div>
          <div className={`sh-t${total !== 100 ? " bad" : ""}`} aria-live="polite">
            <span>{tr("إجمالي الحصص", "Total share")}</span>
            <b dir="ltr">{fN(total)} %</b>
          </div>
          {touched && err.total && <Alert tone="danger" title={err.total} />}
          {total !== 100 && !err.total && (
            <Alert tone="warning" title={tr("مجموع الحصص لا يساوي 100 %", "Shares don't add up to 100 %")}>
              {tr(`المجموع ${fN(total)} %. لا يمكن حفظ قراءات هذا العداد حتى يصبح مجموع الحصص 100 %.`, `The total is ${fN(total)} %. Readings for this meter can't be saved until the shares add up to 100 %.`)}
            </Alert>
          )}
        </div>
      </form>
    </Win>
  );
}

// Delete: only a meter with no readings, invoices or linked contracts.
export function DeleteMeterModal({ m, tr, en, dir, mode, onClose, onDeleted }) {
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
  return (
    <Win
      mode={mode}
      dir={dir}
      tr={tr}
      width={480}
      title={tr("حذف هذا العداد؟", "Delete this meter?")}
      onClose={onClose}
      busy={del.isLoading}
      footer={(close) => (
        <>
          <Button variant="ghost" onClick={close} disabled={del.isLoading}>
            {tr("إلغاء", "Cancel")}
          </Button>
          <Button variant="danger" loading={del.isLoading} onClick={() => del.mutate()}>
            {del.isLoading ? tr("جارٍ الحذف…", "Deleting…") : tr("حذف العداد", "Delete meter")}
          </Button>
        </>
      )}
    >
      <div className="del-b">
        <span className="dd-tile err">
          <Icon name="Trash" size={18} />
        </span>
        <p>
          {en ? (
            <>
              You are about to delete meter <b dir="ltr">{m.no}</b> at {m.prop}. It has no readings, invoices or linked units. This cannot be undone.
            </>
          ) : (
            <>
              أنت على وشك حذف العداد <b dir="ltr">{m.no}</b> في {m.prop}. لا توجد له قراءات أو فواتير أو وحدات مربوطة. لا يمكن التراجع عن هذا الإجراء.
            </>
          )}
        </p>
      </div>
    </Win>
  );
}

export function PhotoModal({ m, r, tr, en, dir, mode, onClose }) {
  return (
    <Win
      mode={mode}
      dir={dir}
      tr={tr}
      width={560}
      title={tr("صورة العداد", "Meter photo")}
      onClose={onClose}
      footer={(close) => (
        <Button variant="ghost" onClick={close}>
          {tr("إغلاق", "Close")}
        </Button>
      )}
    >
      <div className="ph-big">
        {r.photo ? <img src={r.photo} alt={tr("صورة العداد", "Meter photo")} /> : <Icon name="Image" size={56} />}
        <span className="num">
          <span dir="ltr">{m.no}</span> · {fmtDate(r.date, en)} · <span dir="ltr">{fN(r.value)}</span> {m.unitTxt}
        </span>
      </div>
    </Win>
  );
}
