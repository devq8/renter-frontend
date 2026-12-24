// The details window of one payment (Warba design: PaymentsBody.dc.html,
// modal=payment / paymentFailed): the amount, a note for unfinished payments,
// who paid, the gateway references and the invoices it paid. A bottom sheet on
// phones. Styles in payments.css (.pay.py .pay-modal).
import React from "react";
import { Link } from "react-router-dom";
import { Modal } from "../auth/flow/ds";
import { Btn, Icon, Method, Money, Note, Pill, TransferCell, kd, useClosing } from "./parts";

// One fact in the two-column Details grid (design .tf / .tfl / .tfv).
export function Fact({ k, children, wide, cls = "" }) {
  return (
    <div className={`tf${wide ? " w2" : ""}`}>
      <span className="tfl">{k}</span>
      <span className={`tfv ${cls}`}>{children}</span>
    </div>
  );
}

const Ref = ({ v }) => (v ? <bdi dir="ltr">{v}</bdi> : <span className="muted">—</span>);

export default function PaymentModal({ row, en, dir, tr, mode, onClose: done }) {
  const unit = tr("د.ك", "KD");
  const [closing, onClose] = useClosing(done);
  return (
    <div className={`pay-modal${mode === "mobile" ? " bsheet-w" : ""}${closing ? " is-closing" : ""}`}>
      <Modal
        open
        dir={dir}
        width={620}
        onClose={onClose}
        closeLabel={tr("إغلاق", "Close")}
        title={
          <span className="pd-t">
            <span className="num">
              {tr("الدفعة رقم ", "Payment ")}
              <bdi dir="ltr">№{row.no}</bdi>
            </span>
            <Pill tone={row.tone}>{row.stLabel}</Pill>
          </span>
        }
        footer={
          <Btn kind="out" onClick={onClose}>
            {tr("إغلاق", "Close")}
          </Btn>
        }
      >
        <div className="pd">
          <div className="pd-hero">
            <span className="lbl">{tr("المبلغ", "Amount")}</span>
            <span className="pd-amt num">
              <span dir="ltr">{kd(row.amount)}</span>
              <small>{unit}</small>
            </span>
            <span className="pd-sub">
              <span className="num">{row.dateTimeTxt}</span>
              <span aria-hidden="true">·</span>
              <Method row={row} />
            </span>
          </div>

          {row.note && (
            <Note tone={row.note.tone} title={row.note.title}>
              {row.note.body}
            </Note>
          )}

          <section className="np-sec">
            <h3 className="lbl">{tr("التفاصيل", "Details")}</h3>
            <div className="kvg">
              <Fact k={tr("المستأجر", "Tenant")}>{row.tenant}</Fact>
              <Fact k={tr("الوحدة", "Unit")}>{row.unitTxt || "—"}</Fact>
              <Fact k={tr("الهاتف", "Mobile")} cls="num">
                {row.mobile ? <bdi dir="ltr">{row.mobile}</bdi> : "—"}
              </Fact>
              <Fact k={tr("إيصال البريد", "Receipt email")} cls={row.emailSent ? "ok" : "muted"}>
                {row.emailSent ? tr("أُرسل", "Sent") : tr("لم يُرسل", "Not sent")}
              </Fact>
              <Fact k={tr("التحويل", "Transfer")}>
                <TransferCell cell={row.transfer} />
              </Fact>
            </div>
          </section>

          <section className="np-sec">
            <h3 className="lbl">{tr("مراجع بوابة الدفع", "Gateway references")}</h3>
            {row.manual ? (
              <p className="help">{row.manualNote}</p>
            ) : (
              <div className="kvg">
                <Fact k={tr("رمز المرجع", "Reference token")} cls="mono">
                  <Ref v={row.refs.token} />
                </Fact>
                <Fact k={tr("رقم العملية", "Transaction ID")} cls="mono">
                  <Ref v={row.refs.transaction} />
                </Fact>
                <Fact k={tr("مرجع البنك", "Bank reference")} cls="mono">
                  <Ref v={row.refs.bank} />
                </Fact>
                <Fact k={tr("رقم التفويض", "Authorization ID")} cls="mono">
                  <Ref v={row.refs.auth} />
                </Fact>
              </div>
            )}
          </section>

          <section className="np-sec">
            <h3 className="lbl">{tr(`الفواتير (${row.invoices.length})`, `Invoices (${row.invoices.length})`)}</h3>
            <div className="pd-inv">
              {row.invoices.map((i) => (
                <div key={i.id} className="pd-ir">
                  <span className="dd-tile">
                    <Icon name={i.icon} size={18} />
                  </span>
                  <span className="stack pd-in">
                    <Link to={i.href} className="ilink">
                      {i.title}
                    </Link>
                    <small className="num">
                      <bdi dir="ltr">№{i.id}</bdi>
                      {i.kindTxt ? ` · ${i.kindTxt}` : ""}
                    </small>
                  </span>
                  <Money v={i.amount} unit={unit} />
                </div>
              ))}
              <div className="pd-tot">
                <span>{tr("الإجمالي", "Total")}</span>
                <Money v={row.invoices.reduce((s, i) => s + i.amount, 0)} unit={unit} />
              </div>
            </div>
          </section>
        </div>
      </Modal>
    </div>
  );
}
