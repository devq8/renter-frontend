// The details window of one payment (design pay/app.jsx PaymentModal): the
// amount, a note for unfinished payments, who paid, the gateway references and
// the invoices it paid. A bottom sheet on phones (payments.css).
import React from "react";
import { Link } from "react-router-dom";
import { Alert, Button, Modal } from "../auth/flow/ds";
import { Badge, Icon, Method, Money } from "./parts";

function Kv({ k, children }) {
  return (
    <div className="wpay-kv">
      <span>{k}</span>
      <b>{children}</b>
    </div>
  );
}

const Ref = ({ v }) => (v ? <span dir="ltr" className="num wpay-ref">{v}</span> : <span className="wpay-mut">—</span>);

export default function PaymentModal({ row, en, dir, tr, onClose }) {
  const unit = tr("د.ك", "KD");
  return (
    <div className="wpay-modal">
      <Modal
        open
        dir={dir}
        width={620}
        onClose={onClose}
        closeLabel={tr("إغلاق", "Close")}
        title={
          <span className="wpay-mt">
            <span className="brand">
              {tr("الدفعة", "Payment")} <bdi dir="ltr">№{row.no}</bdi>
            </span>
            <Badge tone={row.tone}>{row.stLabel}</Badge>
          </span>
        }
        footer={<Button onClick={onClose}>{tr("إغلاق", "Close")}</Button>}
      >
        <div className="wpay-pd">
          <div className="wpay-hero">
            <span className="wp-ov">{tr("المبلغ", "Amount")}</span>
            <span className="wpay-amt num">
              <span dir="ltr">{row.amtTxt}</span>
              <small>{unit}</small>
            </span>
            <span className="wpay-sub">
              <span className="num">
                {row.dateTxt}
                {en ? ", " : "، "}
                {row.timeTxt}
              </span>
              <span aria-hidden="true">·</span>
              <Method row={row} />
            </span>
          </div>

          {row.note && (
            <Alert tone={row.note.tone} title={row.note.title}>
              {row.note.body}
            </Alert>
          )}

          <section className="wpay-s">
            <h3 className="wp-ov">{tr("التفاصيل", "Details")}</h3>
            <div className="wpay-kvs">
              <Kv k={tr("المستأجر", "Tenant")}>{row.tenant}</Kv>
              <Kv k={tr("الوحدة", "Unit")}>{row.unitTxt || "—"}</Kv>
              <Kv k={tr("الهاتف", "Mobile")}>{row.mobile ? <span dir="ltr" className="num">{row.mobile}</span> : "—"}</Kv>
              <Kv k={tr("إيصال البريد", "Receipt email")}>
                {row.emailSent ? tr("تم الإرسال", "Sent") : <span className="wpay-mut">{tr("لم يُرسل", "Not sent")}</span>}
              </Kv>
            </div>
          </section>

          <section className="wpay-s">
            <h3 className="wp-ov">{tr("مراجع بوابة الدفع", "Gateway references")}</h3>
            {row.manual ? (
              <p className="wpay-help">{row.manualNote}</p>
            ) : (
              <div className="wpay-kvs">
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

          <section className="wpay-s">
            <h3 className="wp-ov">
              {tr("الفواتير", "Invoices")} (<span className="num">{row.invoices.length}</span>)
            </h3>
            <div className="wpay-inv">
              {row.invoices.map((i) => (
                <div key={i.id} className="wpay-ir">
                  <span className="wpay-tile">
                    <Icon name={i.icon} size={18} />
                  </span>
                  <span className="wpay-in">
                    <Link to={i.href} className="wpay-strong" onClick={onClose}>
                      {i.title}
                    </Link>
                    <small className="num">
                      <bdi dir="ltr">№{i.id}</bdi>
                      {i.kindTxt ? ` · ${i.kindTxt}` : ""}
                    </small>
                  </span>
                  <Money value={i.amtTxt} unit={unit} strong />
                </div>
              ))}
              <div className="wpay-tot">
                <span>{tr("الإجمالي", "Total")}</span>
                <Money value={row.invTotal} unit={unit} strong />
              </div>
            </div>
          </section>

          {row.receiptHref && (
            <a className="wpay-rcpt" href={row.receiptHref} target="_blank" rel="noopener noreferrer">
              {tr("فتح إيصال المستأجر", "Open the tenant's receipt")}
              <Icon name={en ? "ChevronForward" : "ChevronBack"} size={16} />
            </a>
          )}
        </div>
      </Modal>
    </div>
  );
}
