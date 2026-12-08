// The details window of one payment, ported from the design's PaymentModal
// (pay/app.jsx): the amount, a note for unfinished payments, who paid, the
// gateway references and the invoices it paid. A bottom sheet on phones.
import React from "react";
import { Link } from "react-router-dom";
import { Alert, Button, Modal } from "../auth/flow/ds";
import { Badge, Icon, Method, Money, kd, useClosing } from "./parts";

function Kv({ k, children }) {
  return (
    <div className="kv">
      <span>{k}</span>
      <b>{children}</b>
    </div>
  );
}

const Ref = ({ v }) => (v ? <span className="ltr num">{v}</span> : <span className="muted">—</span>);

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
            <span className="brand">
              {tr("الدفعة", "Payment")} <bdi dir="ltr">№{row.no}</bdi>
            </span>
            <Badge tone={row.tone}>{row.stLabel}</Badge>
          </span>
        }
        footer={<Button onClick={onClose}>{tr("إغلاق", "Close")}</Button>}
      >
        <div className="pd">
          <div className="pd-hero">
            <span className="ov">{tr("المبلغ", "Amount")}</span>
            <span className="pd-amt">
              <span dir="ltr">{kd(row.amount)}</span>
              <small>{unit}</small>
            </span>
            <span className="pd-sub">
              <span className="num">{row.dateTimeTxt}</span> · <Method row={row} />
            </span>
          </div>

          {row.note && (
            <Alert tone={row.note.tone} title={row.note.title}>
              {row.note.body}
            </Alert>
          )}

          <section className="pd-s">
            <h3 className="ov">{tr("التفاصيل", "Details")}</h3>
            <div className="kvs pd-kv">
              <Kv k={tr("المستأجر", "Tenant")}>{row.tenant}</Kv>
              <Kv k={tr("الوحدة", "Unit")}>{row.unitTxt || "—"}</Kv>
              <Kv k={tr("الهاتف", "Mobile")}>{row.mobile ? <span className="ltr num">{row.mobile}</span> : "—"}</Kv>
              <Kv k={tr("إيصال البريد", "Receipt email")}>{row.emailSent ? tr("تم الإرسال", "Sent") : <span className="muted">{tr("لم يُرسل", "Not sent")}</span>}</Kv>
              <Kv k={tr("التحويل", "Transfer")}>
                <div className="stack">
                  <span className="muted">—</span>
                  {row.transferWhy && <small>{row.transferWhy}</small>}
                </div>
              </Kv>
            </div>
          </section>

          <section className="pd-s">
            <h3 className="ov">{tr("مراجع بوابة الدفع", "Gateway references")}</h3>
            {row.manual ? (
              <p className="help">{row.manualNote}</p>
            ) : (
              <div className="kvs pd-kv">
                <Kv k={tr("رمز المرجع", "Reference token")}>
                  <Ref v={row.refs.token} />
                </Kv>
                <Kv k={tr("رقم العملية", "Transaction ID")}>
                  <Ref v={row.refs.transaction} />
                </Kv>
                <Kv k={tr("مرجع البنك", "Bank reference")}>
                  <Ref v={row.refs.bank} />
                </Kv>
                <Kv k={tr("رقم التفويض", "Authorization ID")}>
                  <Ref v={row.refs.auth} />
                </Kv>
              </div>
            )}
          </section>

          <section className="pd-s">
            <h3 className="ov">{tr(`الفواتير (${row.invoices.length})`, `Invoices (${row.invoices.length})`)}</h3>
            <div className="pd-inv">
              {row.invoices.map((i) => (
                <div key={i.id} className="pd-ir">
                  <span className="dd-tile">
                    <Icon name={i.icon} size={18} />
                  </span>
                  <span className="stack pd-in">
                    <Link to={i.href} className="strong">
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
