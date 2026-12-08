// Security deposit card on the contract page (see deposit.js): the refund after
// the contract ended, where it stands, and, for staff, the actions that move it.
import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Alert, Button, Input } from "../../auth/flow/ds";
import { depositAction } from "../../../utils/api/contracts";
import notify from "../../../utils/toast/notify";
import { buildDeposit, METHODS } from "./deposit";

const today = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

const Money = ({ n, kd }) => (
  <>
    <span dir="ltr">{n}</span> {kd}
  </>
);

function MarkPaidForm({ tr, busy, onCancel, onSubmit }) {
  const [method, setMethod] = useState("bank_transfer");
  const [reference, setReference] = useState("");
  const [date, setDate] = useState(today());
  const names = { bank_transfer: tr("تحويل بنكي", "Bank transfer"), cash: tr("نقداً", "Cash"), cheque: tr("شيك", "Cheque") };
  return (
    <form
      className="wc-dpf"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ action: "mark_paid", refund_method: method, reference, refund_date: date });
      }}
    >
      <label>
        <span>{tr("طريقة الدفع", "Paid by")}</span>
        <select className="wc-sel" value={method} onChange={(e) => setMethod(e.target.value)}>
          {METHODS.map((m) => (
            <option key={m} value={m}>
              {names[m]}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span>{tr("المرجع (اختياري)", "Reference (optional)")}</span>
        <Input size="sm" value={reference} onChange={(e) => setReference(e.target.value)} dir="ltr" />
      </label>
      <label>
        <span>{tr("تاريخ الدفع", "Paid on")}</span>
        <Input size="sm" type="date" value={date} max={today()} required onChange={(e) => setDate(e.target.value)} dir="ltr" />
      </label>
      <div className="wc-dpa">
        <Button type="submit" size="sm" loading={busy}>
          {tr("تأكيد", "Confirm")}
        </Button>
        <Button variant="ghost" size="sm" onClick={onCancel} disabled={busy}>
          {tr("إلغاء", "Cancel")}
        </Button>
      </div>
    </form>
  );
}

export default function DepositCard({ contractId, deposit, en, tr, isAdmin, Badge }) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(null);
  const [paying, setPaying] = useState(false);
  const vm = buildDeposit({ deposit, en, isAdmin });
  if (!vm) return null;
  const kd = tr("د.ك", "KD");

  const run = (body) => {
    setBusy(body.action);
    depositAction(contractId, body)
      .then((summary) => {
        qc.setQueryData(["contract", String(contractId)], (c) => (c ? { ...c, deposit: summary } : c));
        qc.invalidateQueries(["contract", String(contractId)]);
        qc.invalidateQueries(["invoices", String(contractId)]);
        setPaying(false);
        const s = summary?.refund?.status;
        if (body.action === "check_gateway" && s === "processing") notify.info(tr("لا تزال قيد المعالجة", "Still processing"), tr("لم تؤكد ماي فاتورة الاسترداد بعد.", "MyFatoorah hasn't confirmed the refund yet."));
        else if (body.action === "gateway_refund" && summary?.refund?.pending_reason)
          notify.warning(tr("الاسترداد قيد الانتظار", "Refund still pending"), tr("الرصيد غير كافٍ بعد.", "The balance isn't enough yet."));
        else notify.success(tr("تم التحديث", "Refund updated"));
      })
      .catch((err) => {
        const msg = err?.response?.data?.error || tr("تعذّر تنفيذ الطلب. حاول مرة أخرى.", "Something went wrong. Please try again.");
        // Retrying a refund that waits for a balance: still short, it keeps waiting.
        if (body.action === "gateway_refund" && deposit?.refund?.pending_reason)
          notify.warning(
            tr("الاسترداد لا يزال قيد الانتظار", "Refund still pending"),
            en ? msg : "الرصيد غير كافٍ بعد. يبقى الاسترداد قيد الانتظار ويُرسل تلقائياً عند توفر الرصيد."
          );
        else notify.error(tr("لم يتم التنفيذ", "Not done"), msg);
        qc.invalidateQueries(["contract", String(contractId)]);
      })
      .finally(() => setBusy(null));
  };

  return (
    <div className="wc-card" aria-busy={!!busy}>
      <div className="wc-card-h" style={{ flexWrap: "wrap", rowGap: 8 }}>
        <h2 className="brand" style={{ whiteSpace: "nowrap" }}>
          {tr("التأمين", "Security deposit")}
        </h2>
        <Badge tone={vm.tone} dot>
          {vm.label}
        </Badge>
      </div>
      <div style={{ padding: "4px 20px 8px" }}>
        {vm.rows.map((r) => (
          <React.Fragment key={r.k}>
            <div className="wc-kv">
              <span>{r.k}</span>
              <b className="num" dir={r.ltr ? "ltr" : "auto"} style={r.strong ? { color: "var(--accent-press)" } : undefined}>
                {r.n != null ? <Money n={r.n} kd={kd} /> : r.v}
              </b>
            </div>
            {r.items?.length > 0 && (
              <ul className="wc-dpd" aria-label={tr("الخصومات", "Deductions")}>
                {r.items.map((d) => (
                  <li key={d.id}>
                    <span dir="auto">{d.label}</span>
                    <span className="num">
                      <Money n={d.n} kd={kd} />
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </React.Fragment>
        ))}
        {vm.fees && (
          <div className="wc-kv wc-dpfee">
            <span>{vm.fees.k}</span>
            <b className="num" style={{ color: vm.fees.done ? "var(--text-muted)" : "var(--text-strong)" }}>
              <Money n={vm.fees.n} kd={kd} />
            </b>
            <small>{vm.fees.s}</small>
          </div>
        )}
      </div>
      {vm.note && (
        <div style={{ padding: "4px 20px 12px" }}>
          <Alert tone={vm.note.tone} title={vm.note.title}>
            {vm.note.body}
          </Alert>
        </div>
      )}
      {vm.actions.length > 0 && (
        <div style={{ padding: "4px 20px 18px" }}>
          {paying ? (
            <MarkPaidForm tr={tr} busy={busy === "mark_paid"} onCancel={() => setPaying(false)} onSubmit={run} />
          ) : (
            <div className="wc-dpa">
              {vm.actions.map((a) => (
                <Button
                  key={a.key}
                  size="sm"
                  variant={a.variant}
                  loading={busy === a.key}
                  disabled={!!busy && busy !== a.key}
                  onClick={() => (a.key === "mark_paid" ? setPaying(true) : run({ action: a.key }))}
                >
                  {a.label}
                </Button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
