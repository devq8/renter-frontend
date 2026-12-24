// Edit contract and Renew contract dialogs (design: warba/ContractDetailsAR.dc.html,
// the mx "edit" modal and rn). Renewing extends the same contract; the tenant is
// told by email (no signature step). See model.js for the rules.
import React, { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import "../../../assets/warba/tokens.css";
import "../../../utils/form/wf.css";
import "./terms.css";
import { Alert, Button, Modal } from "../../auth/flow/ds";
import { AffixField, DateField, SelectField, TextField, Switch } from "../../../utils/form/wf";
import { editContractTerms, getUsagePurposes, renewContract } from "../../../utils/api/contracts";
import { apiErrors, apiMessage, cleanMoney, editBody, editErrors, editInitial, fmtD, kd3, money, pctChange, renewalPeriod } from "./model";

const DATE_PH = (en) => (en ? ["DD", "MM", "YYYY"] : ["يوم", "شهر", "سنة"]);

function Seg({ items, active, onSelect, label }) {
  return (
    <div className="ct-seg" role="tablist" aria-label={label}>
      {items.map((it) => (
        <button key={it.key} type="button" role="tab" aria-selected={it.key === active} onClick={() => onSelect(it.key)}>
          {it.label}
        </button>
      ))}
    </div>
  );
}

function Toggle({ title, desc, checked, onChange }) {
  return (
    <div className="ct-tg">
      <div>
        <b>{title}</b>
        <span>{desc}</span>
      </div>
      <Switch checked={checked} onChange={onChange} label={title} />
    </div>
  );
}

function InfoIcon({ name = "info" }) {
  return name === "bell" ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4M12 8h.01" />
    </svg>
  );
}

// Who gets the notice: the contract's notification email, else the tenant's.
const notifyEmail = (c) => c?.notification_email || c?.tenant?.user?.email || "";

const refresh = (qc, id) => {
  qc.invalidateQueries(["contract", String(id)]);
  qc.invalidateQueries(["contract", id]);
  qc.invalidateQueries(["contracts"]);
  qc.invalidateQueries(["invoices", String(id)]);
};

export function EditContractModal({ open, contract, depPaidAt, onClose, en, dir }) {
  const tr = (a, e) => (en ? e : a);
  const qc = useQueryClient();
  const init = useMemo(() => (contract ? editInitial(contract) : null), [contract]);
  const [f, setF] = useState(init);
  const [shown, setShown] = useState({});
  const [srvErr, setSrvErr] = useState({});
  useEffect(() => {
    if (open) {
      setF(init);
      setShown({});
      setSrvErr({});
    }
  }, [open, init]);
  const usesQ = useQuery(["usage_purposes"], getUsagePurposes, { enabled: !!open, staleTime: 10 * 60 * 1000 });

  const dep = contract?.deposit;
  const depPaid = !!dep && (dep.status === "Paid" || money(dep.amount_paid) > 0);
  const save = useMutation((body) => editContractTerms(contract.id, body), {
    onSuccess: () => {
      toast.success(tr("تم حفظ التغييرات على العقد", "Contract changes saved"));
      refresh(qc, contract.id);
      onClose();
    },
    onError: (err) => {
      setSrvErr(apiErrors(err?.response?.data));
      toast.error(apiMessage(err, tr("تعذّر حفظ التغييرات. حاول مرة أخرى.", "Could not save the changes. Please try again.")));
    },
  });
  if (!open || !f) return null;

  const set = (k) => (v) => {
    setF((s) => ({ ...s, [k]: v }));
    setSrvErr((s) => ({ ...s, [k]: undefined }));
  };
  const errs = { ...editErrors(f, en, init), ...Object.fromEntries(Object.entries(srvErr).filter(([, v]) => v)) };
  const err = (k) => (shown[k] || shown.all ? errs[k] : undefined);
  const touch = (k) => () => setShown((s) => ({ ...s, [k]: true }));
  const body = editBody(init, f, { depLocked: depPaid });
  const changed = Object.keys(body).length > 0;
  const bad = Object.keys(editErrors(f, en, init)).length > 0;
  const kd = tr("د.ك", "KD");
  const net = Math.max(0, money(f.rent) - money(f.disc));
  const to = notifyEmail({ ...contract, notification_email: f.email });
  const uses = (usesQ.data || []).map((u) => ({ value: String(u.id), label: (en ? u.name || u.name_ar : u.name_ar || u.name) || "—" }));

  const submit = () => {
    if (bad) {
      setShown({ all: true });
      return;
    }
    save.mutate({ ...body, notify: true });
  };

  return (
    <Modal
      open
      title={tr("تعديل العقد", "Edit contract")}
      width={720}
      dir={dir}
      closeLabel={tr("إغلاق", "Close")}
      onClose={save.isLoading ? undefined : onClose}
      footer={
        <div className="ct-foot">
          <div className="ct-inform">
            <span className="ct-ic">
              <InfoIcon name="bell" />
            </span>
            <span>
              {to ? (
                <>
                  {tr("سيتم إبلاغ المستأجر بالتعديلات على العقد عبر البريد الإلكتروني على ", "The tenant will be informed of the contract changes by email at ")}
                  <bdi dir="ltr" className="ct-to">
                    {to}
                  </bdi>
                  .
                </>
              ) : (
                tr("لا يوجد بريد إلكتروني للمستأجر، لذلك لن يُبلَّغ بالتعديلات.", "The tenant has no email on file, so they won't be told about the changes.")
              )}
            </span>
          </div>
          <Button variant="ghost" onClick={onClose} disabled={save.isLoading}>
            {tr("إلغاء", "Cancel")}
          </Button>
          <Button variant="primary" loading={save.isLoading} disabled={!changed} onClick={submit}>
            {tr("حفظ التغييرات", "Save changes")}
          </Button>
        </div>
      }
    >
      <div className="ct-rn">
        <div className="ct-sec">
          <span className="ct-lb">{tr("التواريخ والاستخدام", "Dates & usage")}</span>
          <div className="ct-g2">
            <DateField id="ed-start" label={tr("البداية", "Start")} value={f.start} onChange={(v) => { set("start")(v); touch("start")(); }} error={err("start")} placeholder={DATE_PH(en)} />
            <DateField id="ed-end" label={tr("النهاية", "End")} value={f.end} onChange={(v) => { set("end")(v); touch("end")(); }} error={err("end")} placeholder={DATE_PH(en)} />
            <DateField id="ed-cdate" label={tr("تاريخ العقد", "Contract date")} value={f.contractDate} onChange={set("contractDate")} error={err("contractDate")} placeholder={DATE_PH(en)} />
            <DateField id="ed-first" label={tr("تاريخ أول دفعة", "First payment date")} value={f.first} onChange={(v) => { set("first")(v); touch("first")(); }} error={err("first")} placeholder={DATE_PH(en)} />
          </div>
          <div className="ct-g2">
            <SelectField
              id="ed-use"
              label={tr("غرض الاستخدام", "Usage purpose")}
              value={f.use}
              onChange={set("use")}
              loading={usesQ.isLoading}
              placeholder={tr("اختر الغرض", "Select a purpose")}
              options={uses}
            />
          </div>
        </div>

        <div className="ct-sec">
          <span className="ct-lb">{tr("الإيجار", "Rent")}</span>
          <div className="ct-g3">
            <AffixField id="ed-rent" label={tr("الإيجار الشهري", "Monthly rent")} suffix={kd} value={f.rent} placeholder="0.000" inputMode="decimal" error={err("rent")} onChange={(v) => set("rent")(cleanMoney(v))} onBlur={touch("rent")} />
            <AffixField id="ed-disc" label={tr("الخصم", "Discount")} suffix={kd} value={f.disc} placeholder="0.000" inputMode="decimal" error={errs.disc} onChange={(v) => set("disc")(cleanMoney(v))} />
            <AffixField id="ed-net" label={tr("صافي الإيجار", "Net rent")} suffix={kd} value={kd3(net)} readOnly tabIndex={-1} className="ct-net" onChange={() => {}} />
          </div>
          <span className="ct-delta">{tr("يُطبَّق تعديل الإيجار من الفاتورة القادمة", "Rent changes apply from the next invoice")}</span>
          <div className="ct-g2">
            <AffixField
              id="ed-dep"
              label={tr("مبلغ التأمين", "Security deposit")}
              suffix={kd}
              value={f.dep}
              placeholder="0.000"
              inputMode="decimal"
              disabled={depPaid}
              readOnly={depPaid}
              error={err("dep")}
              hint={depPaid ? tr(`مدفوع ${depPaidAt || ""}`.trim(), `Paid ${depPaidAt || ""}`.trim()) : undefined}
              onChange={(v) => set("dep")(cleanMoney(v))}
            />
          </div>
          {depPaid && (
            <div className="ct-note">
              <span className="ct-ic">
                <InfoIcon />
              </span>
              <span>
                {tr(
                  "تم دفع مبلغ التأمين ولا يمكن تعديله. لتحصيل تأمين إضافي، أنشئ فاتورة جديدة واختر «تأمين» كنوع الفاتورة.",
                  "The security deposit has been paid and can't be edited. To collect an additional deposit, create a new invoice and choose Security deposit as the invoice type.",
                )}
              </span>
            </div>
          )}
        </div>

        <div className="ct-sec">
          <span className="ct-lb">{tr("الإشعارات", "Notifications")}</span>
          <span className="ct-lb ct-sub">{tr("طريقة الإشعار", "Notification method")}</span>
          <Seg
            label={tr("طريقة الإشعار", "Notification method")}
            items={[
              { key: "wap", label: tr("واتساب", "WhatsApp") },
              { key: "sms", label: tr("رسالة نصية", "SMS") },
              { key: "eml", label: tr("البريد", "Email") },
            ]}
            active={f.method}
            onSelect={set("method")}
          />
          <div className="ct-g2">
            <TextField id="ed-mobile" label={tr("هاتف الإشعار", "Notification mobile")} value={f.mobile} onChange={set("mobile")} inputMode="tel" ltr error={err("mobile") || (shown.mobile && errs.mobile)} onBlur={touch("mobile")} />
            <TextField id="ed-email" label={tr("بريد الإشعار", "Notification email")} value={f.email} onChange={set("email")} inputMode="email" ltr error={err("email")} onBlur={touch("email")} />
          </div>
        </div>

        <div>
          <Toggle
            title={tr("الدفع المرن", "Flexible payment")}
            desc={f.flex ? tr("يمكن للمستأجر اختيار الفواتير التي يدفعها", "Tenant can choose which invoices to pay") : tr("يجب دفع جميع الفواتير المستحقة", "Tenant must pay all outstanding invoices")}
            checked={f.flex}
            onChange={set("flex")}
          />
          <Toggle
            title={tr("معفى من الحظر التلقائي", "Exempt from auto block")}
            desc={f.exempt ? tr("لن يُحظر العقد تلقائياً عند عدم السداد", "Contract won't be blocked automatically for non-payment") : tr("يُحظر تلقائياً بعد شهرين دون دفع", "Blocked automatically after 2 months without payment")}
            checked={f.exempt}
            onChange={set("exempt")}
          />
        </div>
      </div>
    </Modal>
  );
}

export function RenewContractModal({ open, contract, onClose, en, dir }) {
  const tr = (a, e) => (en ? e : a);
  const qc = useQueryClient();
  const cur = useMemo(() => {
    if (!contract) return null;
    const rent = money(contract.rent);
    const disc = money(contract.rent_discount);
    return { rent, disc, net: Math.max(0, rent - disc), flex: !!contract.flexible };
  }, [contract]);
  const [months, setMonths] = useState("12");
  const [rent, setRent] = useState("");
  const [disc, setDisc] = useState("");
  const [flex, setFlex] = useState(false);
  const [notify, setNotify] = useState(true);
  useEffect(() => {
    if (open && cur) {
      setMonths("12");
      setRent(cur.rent.toFixed(3));
      setDisc(cur.disc.toFixed(3));
      setFlex(cur.flex);
      setNotify(true);
    }
  }, [open, cur]);
  const go = useMutation((body) => renewContract(contract.id, body), {
    onSuccess: (data) => {
      toast.success(tr(`تم تجديد العقد حتى ${fmtD(data?.end_date)}`, `Contract renewed until ${fmtD(data?.end_date)}`));
      refresh(qc, contract.id);
      onClose();
    },
    onError: (err) => toast.error(apiMessage(err, tr("تعذّر تجديد العقد. حاول مرة أخرى.", "Could not renew the contract. Please try again."))),
  });
  if (!open || !cur) return null;

  const kd = tr("د.ك", "KD");
  const r = money(rent);
  const d = money(disc);
  const net = Math.max(0, r - d);
  const discErr = d > r ? tr("الخصم أكبر من الإيجار", "Discount exceeds rent") : "";
  const bad = !(r > 0) || !!discErr;
  const pct = pctChange(net, cur.net);
  const delta =
    pct === 0
      ? tr("مطابق للإيجار الحالي", "Same as current rent")
      : pct > 0
      ? tr(`+${pct}% عن صافي الإيجار الحالي`, `+${pct}% vs current net rent`)
      : tr(`−${-pct}% عن صافي الإيجار الحالي`, `−${-pct}% vs current net rent`);
  const per = renewalPeriod(contract.end_date, months);
  const owed = money(contract.total_pending_amount);
  const to = notifyEmail(contract);
  const mLabel = (n) => (en ? `${n} months` : n === 6 ? "6 أشهر" : `${n} شهراً`);
  const arrow = en ? "→" : "←";

  return (
    <Modal
      open
      title={tr("تجديد العقد", "Renew contract")}
      width={600}
      dir={dir}
      closeLabel={tr("إغلاق", "Close")}
      onClose={go.isLoading ? undefined : onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={go.isLoading}>
            {tr("إلغاء", "Cancel")}
          </Button>
          <Button
            variant="primary"
            loading={go.isLoading}
            disabled={bad}
            onClick={() => go.mutate({ months: Number(months), rent: r.toFixed(3), rent_discount: d.toFixed(3), flexible: flex, notify: notify && !!to })}
          >
            {tr("تجديد العقد", "Renew contract")}
          </Button>
        </>
      }
    >
      <div className="ct-rn">
        <div className="ct-per">
          <div>
            <small>{tr("ينتهي العقد الحالي", "Current contract ends")}</small>
            <b className="num">
              <bdi dir="ltr">{fmtD(contract.end_date)}</bdi>
            </b>
          </div>
          <span aria-hidden="true">{arrow}</span>
          <div>
            <small>{tr("فترة التجديد", "Renewal period")}</small>
            <b className="num">
              <span dir="ltr">{fmtD(per.start)}</span> – <span dir="ltr">{fmtD(per.end)}</span>
            </b>
          </div>
        </div>

        <div className="ct-sec">
          <span className="ct-lb">{tr("المدة", "Duration")}</span>
          <Seg label={tr("المدة", "Duration")} items={["6", "12", "24"].map((k) => ({ key: k, label: mLabel(+k) }))} active={months} onSelect={setMonths} />
        </div>

        <div className="ct-sec">
          <span className="ct-lb">{tr("الإيجار", "Rent")}</span>
          <div className="ct-g3">
            <AffixField id="rn-rent" label={tr("الإيجار الشهري", "Monthly rent")} suffix={kd} value={rent} placeholder="0.000" inputMode="decimal" onChange={(v) => setRent(cleanMoney(v))} />
            <AffixField id="rn-disc" label={tr("الخصم", "Discount")} suffix={kd} value={disc} placeholder="0.000" inputMode="decimal" error={discErr} onChange={(v) => setDisc(cleanMoney(v))} />
            <AffixField id="rn-net" label={tr("صافي الإيجار", "Net rent")} suffix={kd} value={kd3(net)} readOnly tabIndex={-1} className="ct-net" onChange={() => {}} />
          </div>
          <span className="ct-delta">{delta}</span>
        </div>

        {owed > 0 && (
          <Alert tone="warning" title={tr(`الرصيد المستحق: ${kd3(owed)} د.ك`, `Outstanding balance: ${kd3(owed)} KD`)} style={{ width: "100%" }}>
            {tr("تبقى الفواتير غير المدفوعة على رصيد المستأجر ولا تتأثر بالتجديد.", "Unpaid invoices stay on the tenant's balance and are not affected by the renewal.")}
          </Alert>
        )}

        <div>
          <Toggle
            title={tr("الدفع المرن", "Flexible payment")}
            desc={flex ? tr("يمكن للمستأجر اختيار الفواتير التي يدفعها", "Tenant can choose which invoices to pay") : tr("يجب دفع جميع الفواتير المستحقة", "Tenant must pay all outstanding invoices")}
            checked={flex}
            onChange={setFlex}
          />
          <Toggle
            title={tr("إبلاغ المستأجر", "Notify the tenant")}
            desc={
              !to ? (
                tr("لا يوجد بريد إلكتروني للمستأجر", "The tenant has no email on file")
              ) : notify ? (
                <>
                  {tr("بالبريد الإلكتروني إلى ", "By email to ")}
                  <bdi dir="ltr">{to}</bdi>
                </>
              ) : (
                tr("يُحفظ التجديد دون إبلاغ المستأجر", "Renewal is saved without notifying the tenant")
              )
            }
            checked={notify && !!to}
            onChange={(v) => to && setNotify(v)}
          />
        </div>
      </div>
    </Modal>
  );
}
