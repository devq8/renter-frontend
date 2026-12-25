// Security deposit card on the contract page (see deposit.js; design: the
// Deposit card in ../mullak_frontend_web/src/design/mullak/ContractDetailsBody.dc.html): the refund after
// the contract ended, where it stands, and, for staff, the actions that move it.
import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Btn, IC, Ico } from "../ui";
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

// Before sending the owner a link: what their wallet lacks and what they'd pay.
function TopUpQuote({ q, tr, kd, busy, onCancel, onSend }) {
  const rows = [
    [tr("في محفظة المالك الآن", "In the owner's wallet now"), q.wallet],
    [tr("المطلوب للاسترداد", "Needed for the refund"), q.needed],
    Number(q.waiting_links) > 0 && [tr("روابط بانتظار الدفع", "Links waiting to be paid"), q.waiting_links],
    [tr("الناقص", "Short by"), q.shortfall],
    Number(q.fee) > 0 && [tr("رسومنا", "Our fee"), q.fee],
  ].filter(Boolean);
  return (
    <div className="cd-dpq">
      {rows.map(([k, v]) => (
        <div className="cd-kv" key={k}>
          <span className="k">{k}</span>
          <span className="v num">
            <Money n={Number(v).toFixed(3)} kd={kd} />
          </span>
        </div>
      ))}
      {q.older_refunds > 0 && (
        <p className="cd-dpn">
          {tr(
            `يشمل ${q.older_refunds} استرداداً أقدم لنفس المالك، يُرسل أولاً.`,
            `Includes ${q.older_refunds} older refund(s) of this owner, which go first.`
          )}
        </p>
      )}
      <div className="cd-kv strong">
        <span className="k">{tr("يدفع المالك", "The owner pays")}</span>
        <span className="v num">
          <Money n={Number(q.amount).toFixed(3)} kd={kd} />
        </span>
      </div>
      <p className="cd-dpn">{tr("يُرسل الرابط بالبريد الإلكتروني وواتساب.", "The link goes by email and WhatsApp.")}</p>
      <div className="cd-dpa">
        <Btn size="sm" loading={busy} onClick={onSend}>
          {tr("إرسال الرابط", "Send the link")}
        </Btn>
        <Btn variant="ghost" size="sm" onClick={onCancel} disabled={busy}>
          {tr("إلغاء", "Cancel")}
        </Btn>
      </div>
    </div>
  );
}

function MarkPaidForm({ tr, busy, onCancel, onSubmit }) {
  const [method, setMethod] = useState("bank_transfer");
  const [reference, setReference] = useState("");
  const [date, setDate] = useState(today());
  const names = { bank_transfer: tr("تحويل بنكي", "Bank transfer"), cash: tr("نقداً", "Cash"), cheque: tr("شيك", "Cheque") };
  return (
    <form
      className="cd-dpf"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ action: "mark_paid", refund_method: method, reference, refund_date: date });
      }}
    >
      <b className="cd-dpft">{tr("تسجيل كمدفوع", "Mark as paid")}</b>
      <div className="cd-fld">
        <span id="cd-mpby">{tr("طريقة الدفع", "Paid by")}</span>
        <div className="ct-seg" role="radiogroup" aria-labelledby="cd-mpby">
          {METHODS.map((m) => (
            <button key={m} type="button" role="radio" aria-checked={method === m} onClick={() => setMethod(m)}>
              {names[m]}
            </button>
          ))}
        </div>
      </div>
      <label className="cd-fld">
        <span>{tr("المرجع (اختياري)", "Reference (optional)")}</span>
        <input className="cd-in" value={reference} onChange={(e) => setReference(e.target.value)} dir="ltr" />
      </label>
      <label className="cd-fld">
        <span>{tr("تاريخ الدفع", "Paid on")}</span>
        <input className="cd-in" type="date" value={date} max={today()} required onChange={(e) => setDate(e.target.value)} dir="ltr" />
      </label>
      <div className="cd-dpa">
        <Btn type="submit" size="sm" loading={busy}>
          {tr("تأكيد", "Confirm")}
        </Btn>
        <Btn variant="ghost" size="sm" onClick={onCancel} disabled={busy}>
          {tr("إلغاء", "Cancel")}
        </Btn>
      </div>
    </form>
  );
}

export default function DepositCard({ contractId, deposit, en, tr, isAdmin, Badge }) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(null);
  const [paying, setPaying] = useState(false);
  const [quote, setQuote] = useState(null);
  const vm = buildDeposit({ deposit, en, isAdmin });
  if (!vm) return null;
  const kd = tr("د.ك", "KD");
  const copyLink = (link) => {
    const ok = () => notify.success(tr("نُسخ الرابط", "Link copied"));
    if (navigator.clipboard) navigator.clipboard.writeText(link).then(ok, ok);
    else ok();
  };

  const run = (body) => {
    setBusy(body.action);
    depositAction(contractId, body)
      .then((summary) => {
        if (body.action === "topup_quote") {
          setQuote(summary.quote);
          return;
        }
        setQuote(null);
        qc.setQueryData(["contract", String(contractId)], (c) => (c ? { ...c, deposit: summary } : c));
        qc.invalidateQueries(["contract", String(contractId)]);
        qc.invalidateQueries(["invoices", String(contractId)]);
        setPaying(false);
        const s = summary?.refund?.status;
        if (body.action === "check_gateway" && s === "processing") notify.info(tr("لا تزال قيد المعالجة", "Still processing"), tr("لم تؤكد ماي فاتورة الاسترداد بعد.", "MyFatoorah hasn't confirmed the refund yet."));
        else if (body.action === "gateway_refund" && summary?.refund?.pending_reason)
          notify.warning(tr("الاسترداد قيد الانتظار", "Refund still pending"), tr("الرصيد غير كافٍ بعد.", "The balance isn't enough yet."));
        else if (body.action === "topup_create" || body.action === "topup_send") {
          const n = summary?.sent || {};
          const parts = [
            n.emails ? tr(`البريد الإلكتروني (${n.emails})`, `email (${n.emails})`) : null,
            n.whatsapp ? tr(`واتساب (${n.whatsapp})`, `WhatsApp (${n.whatsapp})`) : null,
          ].filter(Boolean);
          if (parts.length) notify.success(tr("أُرسل الرابط إلى المالك", "Link sent to the owner"), tr("عبر ", "By ") + parts.join(tr(" و", " and ")) + ".");
          else
            notify.warning(
              tr("لم يُرسل الرابط", "The link wasn't sent"),
              tr("لا يوجد بريد إلكتروني أو واتساب لهذا المالك. انسخ الرابط وأرسله بنفسك.", "There's no email or WhatsApp for this owner. Copy the link and send it yourself.")
            );
        }
        else if (body.action === "topup_cancel") notify.info(tr("أُلغي الرابط", "Link cancelled"));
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
    <section className="cd-card" aria-labelledby="cd-dep" aria-busy={!!busy}>
      <div className="cd-chd cd-wrap">
        <h2 id="cd-dep">{tr("التأمين", "Security deposit")}</h2>
        <Badge tone={vm.tone} dot>
          {vm.label}
        </Badge>
      </div>
      <div className="cd-cbd cd-dep">
        {vm.rows.map((r) => (
          <React.Fragment key={r.k}>
            <div className={`cd-kv${r.strong ? " strong" : ""}`}>
              <span className="k">{r.k}</span>
              <span className="v num" dir={r.ltr ? "ltr" : "auto"}>
                {r.n != null ? <Money n={r.n} kd={kd} /> : r.v}
              </span>
            </div>
            {r.items?.length > 0 && (
              <ul className="cd-dpd" aria-label={tr("الخصومات", "Deductions")}>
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
          <div className={`cd-kv cd-dpfee${vm.fees.done ? " done" : ""}`}>
            <span className="k">{vm.fees.k}</span>
            <span className="v num">
              <Money n={vm.fees.n} kd={kd} />
            </span>
            <small>{vm.fees.s}</small>
          </div>
        )}
        {vm.note && (
          <div className={`cd-note ${vm.note.tone}`} role={vm.note.tone === "danger" ? "alert" : undefined}>
            <Ico d={vm.note.tone === "danger" ? IC.alert : IC.info} size={16} className="ic" />
            <span>
              <b>{vm.note.title}</b>
              {vm.note.body && <> {vm.note.body}</>}
            </span>
          </div>
        )}
        {vm.topup && (
          <div className={`cd-dptu ${vm.topup.status}`}>
            <b>{vm.topup.title}</b>
            {vm.topup.sub && <span>{vm.topup.sub}</span>}
            {vm.topup.status === "pending" && isAdmin && (
              <div className="cd-dpa">
                <Btn size="sm" variant="outline" onClick={() => copyLink(vm.topup.link)}>
                  {tr("نسخ الرابط", "Copy link")}
                </Btn>
                <Btn size="sm" variant="outline" loading={busy === "topup_send"} disabled={!!busy} onClick={() => run({ action: "topup_send" })}>
                  {tr("إرسال مجدداً", "Send again")}
                </Btn>
                <Btn size="sm" variant="ghost" loading={busy === "topup_cancel"} disabled={!!busy} onClick={() => run({ action: "topup_cancel" })}>
                  {tr("إلغاء الرابط", "Cancel link")}
                </Btn>
              </div>
            )}
          </div>
        )}
        {vm.actions.length > 0 && (
          <div className="cd-dpact">
          {quote ? (
            <TopUpQuote q={quote} tr={tr} kd={kd} busy={busy === "topup_create"} onCancel={() => setQuote(null)} onSend={() => run({ action: "topup_create" })} />
          ) : paying ? (
            <MarkPaidForm tr={tr} busy={busy === "mark_paid"} onCancel={() => setPaying(false)} onSubmit={run} />
          ) : (
            <div className="cd-dpa">
              {vm.actions.map((a) => (
                <Btn
                  key={a.key}
                  size="sm"
                  variant={a.variant}
                  loading={busy === a.key}
                  disabled={!!busy && busy !== a.key}
                  onClick={() => (a.key === "mark_paid" ? setPaying(true) : run({ action: a.key }))}
                >
                  {a.label}
                </Btn>
              ))}
            </div>
          )}
          </div>
        )}
      </div>
    </section>
  );
}
