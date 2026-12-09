// Invoice details, ported from the Claude Design file src/design/Property
// Management Dashboard/Invoice Details.html (inv/*.jsx). GET /api/invoices/<id>/page/
// (backend rentals/invoice_page.py). Unpaid: send a reminder, copy the payment
// link, edit or cancel (company managers, while nothing is paid). Paid: the
// receipt (view, print, download). Cancelled: reactivate. See model.js.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import "../../../assets/warba/tokens.css";
import "../../dashboard/home/home.css";
import "../../payments/payments.css";
import "./invoice-details.css";
import { LangProvider, useLang } from "../../auth/flow/lang";
import { Button } from "../../auth/flow/ds";
import { notify } from "../../../utils/toast/notify";
import { getInvoicePage, uploadInvoiceDocument } from "../../../utils/api/invoices";
import { Badge } from "../../payments/parts";
import { nationality } from "../../tenants/model";
import { ChannelMark, CopyBtn, Icon, Ltr, Money, PayMark, Row, Rows, SectionCard, Skel, Tag, TextLink } from "./parts";
import { ATTEMPT, auditEvents, buildPage, changeRow, countAr, daysTxt, fDT, fDay, fPeriod, fTime, methodOf, rel, STATUS, trackerSteps } from "./model";
import { CancelModal, EditModal, ReactivateModal, ReceiptModal, ReminderModal } from "./modals";

function useMode() {
  const read = () => {
    const w = typeof window === "undefined" ? 1440 : window.innerWidth;
    return w < 760 ? "phone" : w < 1100 ? "tablet" : "desktop";
  };
  const [mode, setMode] = useState(read);
  useEffect(() => {
    const on = () => setMode(read());
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return mode;
}

function copyText(text, tr, title) {
  if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
  notify.success(title || tr("نُسخ", "Copied"));
}

// The header's actions by state (design header.jsx useActions).
function actionsFor(vm, open, tr) {
  const a = {};
  const st = vm.inv.status;
  if (st === "paid" && vm.payment) {
    a.primary = { key: "receipt", label: tr("عرض الإيصال", "View receipt"), icon: "Eye", on: () => open("receipt") };
    a.download = { key: "dl", label: tr("تحميل الإيصال", "Download receipt"), icon: "CloudDownload", on: () => open("receipt-dl") };
    a.print = { key: "print", label: tr("طباعة الإيصال", "Print receipt"), icon: "Print", on: () => open("receipt-print") };
  } else if (st === "cancelled") {
    if (vm.can.reactivate) a.primary = { key: "reactivate", label: tr("إعادة التفعيل", "Reactivate"), icon: "Refresh", on: () => open("reactivate") };
  } else {
    const lock = vm.lock;
    a.primary = {
      key: "remind",
      label: tr("إرسال تذكير", "Send a reminder"),
      icon: "Notifications",
      on: () => open("remind"),
      disabled: !!lock,
      reason: lock && tr(`أُرسل تذكير ${lock.ago} — يمكن الإرسال بعد ${lock.left}`, `A reminder went out ${lock.ago} — you can send another in ${lock.left}`),
    };
    if (vm.can.mine) {
      const why = vm.can.lock === "paid" ? tr("لا يمكن تعديل فاتورة عليها دفعة", "An invoice with a payment can't be changed") : null;
      a.edit = { key: "edit", label: tr("تعديل الفاتورة", "Edit invoice"), icon: "Pencil", on: () => open("edit"), disabled: !vm.can.edit, reason: why };
      a.cancel = { key: "cancel", label: tr("إلغاء الفاتورة", "Cancel invoice"), icon: "Ban", on: () => open("cancel"), disabled: !vm.can.cancel, reason: why && tr("لا يمكن إلغاء فاتورة عليها دفعة", "An invoice with a payment can't be cancelled"), danger: true };
    }
  }
  return a;
}

function ActBtn({ a, variant = "primary", block }) {
  const btn = (
    <Button variant={variant} block={block} disabled={a.disabled} onClick={a.disabled ? undefined : a.on} style={a.disabled ? { background: "var(--surface-sunken)", color: "var(--text-muted)", borderColor: "var(--border-hairline)", opacity: 1 } : undefined}>
      <Icon name={a.icon} size={18} />
      {a.label}
    </Button>
  );
  if (!a.disabled) return btn;
  return (
    <span title={a.reason || undefined} style={{ display: block ? "flex" : "inline-flex", flex: block ? 1 : "none", cursor: "not-allowed" }}>
      {btn}
    </span>
  );
}

function MoreMenu({ items, label, tr, phone }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const out = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const key = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", out, true);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", out, true);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  if (!items.length) return null;
  return (
    <span ref={ref} style={{ position: "relative" }}>
      <button type="button" className="ivd-ib" aria-label={label} title={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Icon name="EllipsisHorizontal" size={20} />
      </button>
      {open && (
        <div className={`menu${phone ? " up" : ""}`} role="menu">
          {items.map((it, i) =>
            it.sep ? (
              <div key={i} className="menu-sep" />
            ) : (
              <button
                key={i}
                type="button"
                role="menuitem"
                className={`menu-i${it.danger && !it.disabled ? " danger" : ""}${it.disabled ? " dis" : ""}`}
                onClick={() => {
                  if (it.disabled) {
                    if (it.reason) notify.info(it.reason);
                    return;
                  }
                  setOpen(false);
                  it.on();
                }}
              >
                <Icon name={it.icon} size={18} />
                <span>{it.label}</span>
                {it.disabled && it.reason && <small>{it.reason}</small>}
              </button>
            ),
          )}
        </div>
      )}
    </span>
  );
}

function Header({ vm, acts, tr, en, phone }) {
  const s = vm.status;
  const copyLink = () => copyText(vm.checkoutUrl, tr, tr("نُسخ رابط الدفع", "Payment link copied"));
  const more = [acts.edit, acts.cancel].filter(Boolean);
  return (
    <section className="ihead">
      {!phone && (
        <nav className="wp-crumbs" aria-label={tr("مسار التنقل", "Breadcrumb")}>
          <Link to="/dashboard">{tr("الرئيسية", "Home")}</Link>
          <span className="sep" aria-hidden="true">
            <Icon name={en ? "ChevronForward" : "ChevronBack"} size={15} />
          </span>
          <Link to="/invoices">{tr("الفواتير", "Invoices")}</Link>
          <span className="sep" aria-hidden="true">
            <Icon name={en ? "ChevronForward" : "ChevronBack"} size={15} />
          </span>
          <span aria-current="page">{tr(`فاتورة رقم ${vm.inv.no}`, `Invoice no. ${vm.inv.no}`)}</span>
        </nav>
      )}
      <div className="ihead-row">
        <div className="ihead-main">
          <div className="ihead-title">
            <h1 dir="auto">{vm.inv.title}</h1>
            <span className="inum">
              {tr("رقم", "No.")} <Ltr>{vm.inv.no}</Ltr>
              <CopyBtn text={vm.inv.no} label={tr("نسخ رقم الفاتورة", "Copy invoice number")} tr={tr} />
            </span>
          </div>
          <div className="ihead-meta">
            <Badge tone={s.tone}>{en ? s.en : s.ar}</Badge>
            {vm.note && <span className={`inote ${vm.inv.status}`}>{vm.note}</span>}
          </div>
        </div>
        {!phone && (
          <div className="ihead-acts">
            {acts.print && (
              <button type="button" className="ivd-ib" aria-label={acts.print.label} title={acts.print.label} onClick={acts.print.on}>
                <Icon name="Print" size={20} />
              </button>
            )}
            {acts.download && (
              <button type="button" className="ivd-ib" aria-label={acts.download.label} title={acts.download.label} onClick={acts.download.on}>
                <Icon name="CloudDownload" size={20} />
              </button>
            )}
            {(vm.inv.status === "overdue" || vm.inv.status === "upcoming") && (
              <>
                <MoreMenu items={more} label={tr("المزيد", "More")} tr={tr} />
                {vm.checkoutUrl && (
                  <button type="button" className="ivd-ib" aria-label={tr("نسخ رابط الدفع", "Copy payment link")} title={tr("نسخ رابط الدفع", "Copy payment link")} onClick={copyLink}>
                    <Icon name="Link" size={20} />
                  </button>
                )}
              </>
            )}
            {acts.primary && <ActBtn a={acts.primary} />}
          </div>
        )}
      </div>
    </section>
  );
}

function MobileBar({ vm, acts, tr }) {
  const items = [
    acts.edit,
    acts.cancel,
    acts.download,
    acts.print,
    (vm.inv.status === "overdue" || vm.inv.status === "upcoming") && vm.checkoutUrl && { key: "link", icon: "Link", label: tr("نسخ رابط الدفع", "Copy payment link"), on: () => copyText(vm.checkoutUrl, tr, tr("نُسخ رابط الدفع", "Payment link copied")) },
  ].filter(Boolean);
  if (!acts.primary && !items.length) return null;
  return (
    <div className="mbar">
      <MoreMenu items={items} label={tr("المزيد", "More")} tr={tr} phone />
      {acts.primary && <ActBtn a={acts.primary} block />}
    </div>
  );
}

function DetailsCard({ vm, tr, en }) {
  const inv = vm.inv;
  const unit = tr("د.ك", "KD");
  const off = inv.status === "cancelled";
  const label = inv.status === "paid" ? tr("الصافي المدفوع", "Net paid") : off ? tr("الصافي الملغى", "Net cancelled") : tr("الصافي المستحق", "Net due");
  return (
    <SectionCard icon="Receipt" title={tr("تفاصيل الفاتورة", "Invoice details")}>
      <div className="amt3">
        <div className="amt3-c">
          <span className="ov">{tr("مبلغ الفاتورة", "Invoice amount")}</span>
          <Money v={inv.amount} size={22} weight={800} strike={off} unit={unit} style={{ color: "var(--text-strong)" }} />
        </div>
        <div className="amt3-c">
          <span className="ov">{tr("الخصم", "Discount")}</span>
          <Money v={inv.discount} size={22} weight={800} strike={off} unit={unit} style={{ color: inv.discount ? "var(--text-strong)" : "var(--text-muted)" }} />
        </div>
        <div className="amt3-c net3">
          <span className="ov">{label}</span>
          <span className="amt-v">
            <Money v={inv.payable} size={30} weight={900} unitSize={15} strike={off} unit={unit} style={{ color: off ? "var(--text-muted)" : "var(--text-strong)", letterSpacing: "-0.02em", lineHeight: 1 }} />
            {inv.status === "paid" && (
              <span className="amt-ok" title={tr("مدفوعة بالكامل", "Fully paid")}>
                <Icon name="Check" size={14} />
              </span>
            )}
          </span>
        </div>
      </div>
      <Rows>
        <Row label={tr("نوع الفاتورة", "Invoice type")}>
          <Tag>{inv.type || "—"}</Tag>
        </Row>
        <Row label={tr("تاريخ الفاتورة", "Invoice date")}>{fDay(inv.date, en)}</Row>
        <Row label={tr("فترة الفاتورة", "Invoice period")}>{fPeriod(inv.from, inv.to, en)}</Row>
        <Row label={tr("تاريخ الاستحقاق", "Due date")}>{fDay(inv.due, en)}</Row>
        {inv.paid > 0 && inv.status !== "paid" && (
          <Row label={tr("المدفوع حتى الآن", "Paid so far")}>
            <Money v={inv.paid} unit={unit} />
          </Row>
        )}
        {inv.desc && (
          <Row label={tr("الوصف", "Description")}>
            <span className="row-text" dir="auto">
              {inv.desc}
            </span>
          </Row>
        )}
      </Rows>
    </SectionCard>
  );
}

function PaymentCard({ vm, tr, en }) {
  const p = vm.payment;
  const unit = tr("د.ك", "KD");
  const REF = { transaction_id: ["رقم العملية", "Transaction ID"], reference_id: ["الرقم المرجعي", "Reference ID"], bank_reference: ["مرجع البنك", "Bank reference"], authorization_id: ["رقم التفويض", "Authorization ID"], reference_token: ["رمز الدفع", "Payment token"] };
  const short = (s) => (s.length > 14 ? `${s.slice(0, 8)}…${s.slice(-4)}` : s);
  return (
    <SectionCard id="pay" icon="Card" title={tr("تفاصيل الدفع", "Payment details")}>
      <div className="pay-top">
        <div className="pay-mark">
          <PayMark mark={p.method.mark} />
        </div>
        <Money v={p.total} size={36} weight={900} unitSize={16} unit={unit} style={{ color: "var(--text-strong)", letterSpacing: "-0.02em" }} />
        <span className="pay-ok">
          <Icon name="CheckmarkCircle" size={17} />
          {tr("تمت العملية بنجاح", "Payment successful")}
        </span>
      </div>
      <div className="grp-l">{tr("العملية", "Transaction")}</div>
      <Rows>
        <Row label={tr("رقم الدفعة", "Payment no.")}>
          <Link to={`/payment/${p.id}`}>
            <Ltr>{p.no}</Ltr>
          </Link>
        </Row>
        <Row label={tr("تاريخ ووقت الدفع", "Paid on")}>{fDT(p.at, en)}</Row>
        <Row label={tr("طريقة الدفع", "Method")}>
          <span className="iv">
            {p.method.txt}
            <PayMark mark={p.method.mark} />
          </span>
        </Row>
        {p.gateway && <Row label={tr("بوابة الدفع", "Gateway")}>{p.gateway}</Row>}
      </Rows>
      {p.refs.length > 0 && (
        <>
          <div className="grp-l">{tr("المراجع", "References")}</div>
          <Rows>
            {p.refs.map(([k, v]) => (
              <Row key={k} label={tr(...REF[k])} mono>
                <Ltr>{k === "reference_token" ? short(v) : v}</Ltr>
                <CopyBtn text={v} tr={tr} />
              </Row>
            ))}
          </Rows>
        </>
      )}
      {p.others.length > 0 && (
        <div className="others">
          <div className="others-h">
            <b>{tr("فواتير أخرى في هذه الدفعة", "Other invoices in this payment")}</b>
            <span>
              {tr("حصة هذه الفاتورة:", "This invoice's share:")} <Money v={p.share} unit={unit} />
            </span>
          </div>
          <div className="olist">
            {p.others.map((o) => (
              <Link key={o.id} to={`/invoices/${o.id}`} className="orow">
                <span className="orow-m">
                  <b dir="auto">{o.title}</b>
                  <small>
                    {tr("رقم", "No.")} <Ltr>{o.id}</Ltr> · {fPeriod(o.from, o.to, en)}
                  </small>
                </span>
                <Money v={o.alloc || 0} unit={unit} />
                <Icon name={en ? "ChevronForward" : "ChevronBack"} size={16} style={{ color: "var(--text-muted)" }} />
              </Link>
            ))}
          </div>
        </div>
      )}
    </SectionCard>
  );
}

function AttachmentsCard({ vm, tr, en, invoiceId }) {
  const qc = useQueryClient();
  const inp = useRef(null);
  const [over, setOver] = useState(false);
  const up = useMutation((files) => Promise.all(files.map((file) => uploadInvoiceDocument(invoiceId, { file, title: file.name.replace(/\.[^.]+$/, "") }))), {
    onSuccess: (_, files) => {
      qc.invalidateQueries(["invoice", "page", String(invoiceId)]);
      notify.success(files.length === 1 ? tr("أُضيف المرفق", "Attachment added") : tr(`أُضيفت ${files.length} مرفقات`, `${files.length} attachments added`));
    },
    onError: (e) => {
      const d = e?.response?.data || {};
      notify.error(tr("تعذّر رفع الملف", "Couldn't upload the file"), d.file || d.detail || tr("ارفع ملف PDF أو صورة حتى 10 ميغابايت.", "Upload a PDF, JPG or PNG up to 10 MB."));
    },
  });
  const add = (list) => {
    const arr = Array.from(list || []);
    if (arr.length) up.mutate(arr);
  };
  const can = vm.can.mine;
  const files = vm.docs;
  const dropProps = {
    onDragOver: (e) => {
      e.preventDefault();
      setOver(true);
    },
    onDragLeave: () => setOver(false),
    onDrop: (e) => {
      e.preventDefault();
      setOver(false);
      add(e.dataTransfer.files);
    },
  };
  return (
    <SectionCard
      icon="Attach"
      title={tr("المرفقات", "Attachments")}
      action={files.length > 0 && can && <TextLink icon="AddCircle" onClick={() => inp.current.click()}>{tr("إضافة ملف", "Add file")}</TextLink>}
    >
      <input ref={inp} type="file" multiple hidden accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => (add(e.target.files), (e.target.value = ""))} />
      <p className="att-note">
        <Icon name="Eye" size={15} />
        {tr("المرفقات تظهر للمستأجر في تطبيقه مع الفاتورة.", "The tenant sees attachments with the invoice in their app.")}
      </p>
      {files.length === 0 ? (
        <div className={`drop drop-empty${over ? " over" : ""}`} {...(can ? dropProps : {})}>
          <div className="ivd-empty">
            <span className="ivd-empty-ic">
              <Icon name="Attach" size={30} />
            </span>
            <b>{tr("لا توجد مرفقات", "No attachments")}</b>
            <span>{can ? tr("اسحب الملفات هنا لإرفاقها بالفاتورة، أو اخترها من جهازك.", "Drag files here to attach them to the invoice, or choose them from your device.") : tr("لم تُرفق ملفات بهذه الفاتورة.", "No files are attached to this invoice.")}</span>
            {can && (
              <Button variant="outline" size="sm" loading={up.isLoading} onClick={() => inp.current.click()}>
                <Icon name="CloudUpload" size={16} />
                {tr("اختيار ملف", "Choose a file")}
              </Button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="files">
            {files.map((f) => (
              <div key={f.id} className="file">
                <span className="file-ic">
                  <Icon name={f.image ? "ImageFile" : "DocumentText"} size={22} />
                </span>
                <span className="file-t">
                  <b title={f.title}>{f.title}</b>
                  <small>{f.name}</small>
                  <small className="num">
                    {fDay(f.at, en)}
                    {f.size && ` · ${f.size}`}
                  </small>
                </span>
                <span className="file-acts">
                  <a className="ivd-ib sm" href={f.url} target="_blank" rel="noopener noreferrer" aria-label={tr("معاينة", "Preview")} title={tr("معاينة", "Preview")}>
                    <Icon name="Eye" size={16} />
                  </a>
                  <a className="ivd-ib sm" href={f.url} target="_blank" rel="noopener noreferrer" download aria-label={tr("تحميل", "Download")} title={tr("تحميل", "Download")}>
                    <Icon name="CloudDownload" size={16} />
                  </a>
                </span>
              </div>
            ))}
          </div>
          {can && (
            <div className={`drop${over ? " over" : ""}`} onClick={() => inp.current.click()} {...dropProps}>
              <Icon name="CloudUpload" size={20} />
              <span>
                {tr("اسحب الملفات هنا أو", "Drag files here or")} <u>{tr("اختر ملفاً", "choose a file")}</u>
              </span>
              <small>{tr("PDF أو صور حتى 10 ميغابايت", "PDF or images up to 10 MB")}</small>
            </div>
          )}
        </>
      )}
    </SectionCard>
  );
}

function Tracker({ vm, tr, en }) {
  const steps = trackerSteps(vm);
  return (
    <SectionCard id="tracker" icon="Time" title={tr("سجل الفاتورة", "Invoice timeline")}>
      <ol className="stp" style={{ "--n": steps.length }}>
        {steps.map((s) => (
          <li key={s.k} className={`stp-i ${s.tone}${s.nextDone ? " next-done" : ""}`}>
            <span className="stp-dot">
              <Icon name={s.icon} size={18} />
            </span>
            <span className="stp-t">{tr(...s.title)}</span>
            {s.at ? (
              <span className="stp-d num">
                <Ltr>{`${s.at.getDate()}/${s.at.getMonth() + 1}/${s.at.getFullYear()}`}</Ltr> · {fTime(s.at, en)}
              </span>
            ) : (
              <span className="stp-h">{tr(...s.note)}</span>
            )}
            {s.attempt && (
              <span className="stp-n">
                <PayMark mark={methodOf(s.attempt.method, en).mark} />
                {tr((ATTEMPT[s.attempt.status] || ATTEMPT.failed).ar, (ATTEMPT[s.attempt.status] || ATTEMPT.failed).en)}
              </span>
            )}
            {s.channel && (
              <span className="stp-n">
                <ChannelMark id="whatsapp" size={14} />
                {tr("واتساب", "WhatsApp")}
              </span>
            )}
          </li>
        ))}
      </ol>
    </SectionCard>
  );
}

function Actor({ a, en, tr }) {
  if (!a)
    return (
      <span className="actor auto">
        <Icon name="Refresh" size={12} />
        {tr("تلقائي", "Automatic")}
      </span>
    );
  return <span className="actor">{en ? a.en : a.ar}</span>;
}

function AuditCard({ vm, tr, en, now }) {
  const [open, setOpen] = useState(false);
  const list = auditEvents(vm);
  const last = list[0];
  const TITLE = { created: ["أُنشئت الفاتورة", "Invoice created"], edited: ["عُدّلت الفاتورة", "Invoice edited"], cancelled: ["أُلغيت الفاتورة", "Invoice cancelled"], reactivated: ["أُعيد تفعيل الفاتورة", "Invoice reactivated"], paid: ["سُجّل الدفع", "Payment recorded"] };
  const ICON = { created: ["Receipt", "acc"], edited: ["Pencil", "mut"], cancelled: ["Ban", "mut"], reactivated: ["Refresh", "acc"], paid: ["Check", "ok"] };
  const count = en ? `${list.length} ${list.length === 1 ? "event" : "events"}` : countAr(list.length, "حدث واحد", "حدثان", "أحداث", "حدثاً");
  return (
    <div className="sc" id="audit">
      <button type="button" className="sc-h audit-h" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="sc-ic">
          <Icon name="DocumentText" size={18} />
        </span>
        <span className="audit-tt">
          <span className="sc-t">{tr("السجل", "History")}</span>
          <small>
            {count}
            {last && ` · ${tr("آخرها", "latest")} ${rel(last.at, now, en)}`}
          </small>
        </span>
        <Icon name="CaretDown" size={18} style={{ marginInlineStart: "auto", color: "var(--text-muted)", transform: open ? "rotate(180deg)" : "none", transition: "transform .2s" }} />
      </button>
      {open && (
        <div className="sc-b audit-b">
          <div className="tml">
            {list.map((e, i) => (
              <div key={i} className={`ev${i === list.length - 1 ? " last" : ""}`}>
                <span className={`ev-dot ${ICON[e.type][1]}`}>
                  <Icon name={ICON[e.type][0]} size={16} />
                </span>
                <div className="ev-b">
                  <div className="ev-h">
                    <b>{tr(...TITLE[e.type])}</b>
                    <span className="ev-m">
                      <time>{fDT(e.at, en)}</time>
                      {e.type !== "paid" && <Actor a={e.actor} en={en} tr={tr} />}
                    </span>
                  </div>
                  {e.type === "edited" && e.changes?.length > 0 && (
                    <div className="ev-d">
                      <ul className="diff">
                        {e.changes.map((c, k) => {
                          const [l, a, b] = changeRow(c, en);
                          return (
                            <li key={k}>
                              <span className="muted">{l}:</span> <s>{a}</s> <span className="arr">{en ? "→" : "←"}</span> <b>{b}</b>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                  {e.type === "cancelled" && e.reason && (
                    <div className="ev-d">
                      <p>
                        {tr("السبب:", "Reason:")} {e.reason === "Contract ended" ? tr("انتهاء العقد", "Contract ended") : e.reason}
                      </p>
                    </div>
                  )}
                  {e.type === "paid" && (
                    <div className="ev-d">
                      <TextLink iconEnd={en ? "ChevronForward" : "ChevronBack"} onClick={() => document.getElementById("pay")?.scrollIntoView({ behavior: "smooth" })}>
                        {tr("عرض تفاصيل الدفع", "Show payment details")}
                      </TextLink>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ContractCard({ vm, tr, en }) {
  const c = vm.contract;
  const unit = tr("د.ك", "KD");
  return (
    <SectionCard icon="DocumentText" title={tr("ملخص العقد", "Contract summary")} action={<TextLink Link={Link} to={`/contracts/${c.id}`} iconEnd={en ? "ChevronForward" : "ChevronBack"}>{tr("التفاصيل", "Details")}</TextLink>}>
      <Rows>
        <Row label={tr("العقار", "Property")}>
          <span dir="auto">{c.property}</span>
        </Row>
        <Row label={tr("الوحدة", "Unit")}>{c.unit || "—"}</Row>
        <Row label={tr("حالة العقد", "Contract status")}>
          <Badge tone={c.status.tone}>{en ? c.status.en : c.status.ar}</Badge>
        </Row>
        <Row label={tr("مدة العقد", "Term")}>
          <span className="vstack">
            <span>
              {fDay(c.start, en, false)} – {fDay(c.end, en)}
            </span>
            {c.daysLeft != null && c.daysLeft >= 0 && <small className={c.daysLeft <= 60 ? "warn" : ""}>{tr(`ينتهي خلال ${daysTxt(c.daysLeft, en)}`, `Ends in ${daysTxt(c.daysLeft, en)}`)}</small>}
          </span>
        </Row>
        <Row label={tr("الإيجار الشهري", "Monthly rent")}>
          <Money v={c.rent} unit={unit} />
        </Row>
        <Row label={tr("مبلغ التأمين", "Deposit")}>
          <Money v={c.deposit} unit={unit} />
        </Row>
        <Row label={tr("طريقة الإشعار", "Notification method")}>
          <span className="iv">
            <ChannelMark id={c.notify.mark} />
            {en ? c.notify.en : c.notify.ar}
          </span>
        </Row>
        <Row label={tr("جوال الإشعارات", "Notification mobile")}>{c.notifyMobile ? <Ltr>{c.notifyMobile}</Ltr> : "—"}</Row>
        <Row label={tr("بريد الإشعارات", "Notification email")}>{c.notifyEmail ? <Ltr>{c.notifyEmail}</Ltr> : "—"}</Row>
        <Row label={tr("الرصيد المتأخر", "Overdue balance")}>
          {c.overdue ? (
            <span className="vstack">
              <Money v={c.overdue} unit={unit} style={{ color: "var(--error)" }} />
              <small>{en ? `${c.overdueCount} ${c.overdueCount === 1 ? "invoice" : "invoices"}` : countAr(c.overdueCount, "فاتورة واحدة", "فاتورتان", "فواتير", "فاتورة")}</small>
            </span>
          ) : (
            <span className="muted">{tr("لا يوجد", "None")}</span>
          )}
        </Row>
      </Rows>
    </SectionCard>
  );
}

function TenantCard({ vm, tr, en }) {
  const t = vm.tenant;
  const [show, setShow] = useState(false);
  const nat = t.nationality ? nationality(t.nationality, en) : null;
  const wa = String(t.mobile || "").replace(/\D/g, "");
  const waNo = wa.length === 8 ? `965${wa}` : wa;
  return (
    <SectionCard icon="Person" title={tr("المستأجر", "Tenant")} action={<TextLink Link={Link} to={`/tenants/${t.id}`} iconEnd={en ? "ChevronForward" : "ChevronBack"}>{tr("التفاصيل", "Details")}</TextLink>}>
      <div className="ten">
        <span className="ten-t">
          <b dir="auto">{t.name}</b>
        </span>
      </div>
      <Rows>
        {nat && (
          <Row label={tr("الجنسية", "Nationality")}>
            {nat.flag && <span aria-hidden="true">{nat.flag}</span>}
            {nat.txt}
          </Row>
        )}
        <Row label={tr("الجوال", "Mobile")}>
          <span className="iv">
            <Ltr>{t.mobile || "—"}</Ltr>
            {t.mobile && (
              <>
                <a className="mini" href={`tel:+${waNo}`} title={tr("اتصال", "Call")} aria-label={tr("اتصال", "Call")}>
                  <Icon name="Call" size={15} />
                </a>
                <a className="mini" href={`https://wa.me/${waNo}`} target="_blank" rel="noopener noreferrer" title={tr("واتساب", "WhatsApp")} aria-label={tr("واتساب", "WhatsApp")}>
                  <ChannelMark id="whatsapp" size={16} />
                </a>
              </>
            )}
          </span>
        </Row>
        <Row label={tr("البريد الإلكتروني", "Email")}>{t.email ? <Ltr>{t.email}</Ltr> : "—"}</Row>
        <Row label={tr("الرقم المدني", "Civil ID")}>
          <span className="iv">
            <Ltr>{show ? t.cid : `•••• ${t.cidLast}`}</Ltr>
            <button type="button" className="copyb" title={show ? tr("إخفاء", "Hide") : tr("إظهار", "Show")} aria-label={show ? tr("إخفاء", "Hide") : tr("إظهار", "Show")} onClick={() => setShow((s) => !s)}>
              <Icon name={show ? "Lock" : "Eye"} size={15} />
            </button>
          </span>
        </Row>
      </Rows>
      {t.avgPayDay && (
        <div className="comp">
          <span className="comp-ic">
            <Icon name="Calendar" size={22} />
          </span>
          <span>
            <small>{tr("متوسط تاريخ الدفع", "Usual payment day")}</small>
            <b>{tr(`اليوم ${t.avgPayDay} من كل شهر`, `Day ${t.avgPayDay} of each month`)}</b>
            {vm.inv.due &&
              (() => {
                const n = t.avgPayDay - vm.inv.due.getDate();
                const a = Math.abs(n);
                if (n === 0) return <small>{tr("في يوم الاستحقاق", "On the due day")}</small>;
                return <small>{en ? `${daysTxt(a, en)} ${n > 0 ? "after" : "before"} the due day` : `${n > 0 ? "بعد" : "قبل"} الاستحقاق ${a === 1 ? "بيوم واحد" : a === 2 ? "بيومين" : `بـ${daysTxt(a, en)}`}`}</small>;
              })()}
          </span>
        </div>
      )}
      {wa && (
        <a className="ivd-wa" href={`https://wa.me/${waNo}`} target="_blank" rel="noopener noreferrer">
          <ChannelMark id="whatsapp" size={18} />
          {tr("مراسلة عبر واتساب", "Message on WhatsApp")}
        </a>
      )}
    </SectionCard>
  );
}

function RecentCard({ vm, tr, en }) {
  const ref = useRef(null);
  const [mh, setMh] = useState(null);
  useEffect(() => {
    const el = ref.current;
    if (el && el.children.length > 3) setMh(el.children[3].offsetTop - el.children[0].offsetTop);
  }, [vm.recent.length]);
  const unit = tr("د.ك", "KD");
  return (
    <SectionCard icon="List" title={tr("آخر الفواتير", "Recent invoices")} action={<TextLink Link={Link} to={`/tenants/${vm.tenant.id}`} iconEnd={en ? "ChevronForward" : "ChevronBack"}>{tr("الكل", "All")}</TextLink>} bodyStyle={{ paddingInline: 16, paddingBottom: 16 }}>
      {vm.recent.length === 0 ? (
        <p className="muted" style={{ padding: "4px 12px 8px", fontSize: 14 }}>
          {tr("لا توجد فواتير أخرى لهذا المستأجر.", "No other invoices for this tenant.")}
        </p>
      ) : (
        <div className="rlist" ref={ref} style={mh ? { maxHeight: mh, overflowY: "auto" } : undefined}>
          {vm.recent.map((r) => {
            const st = STATUS[r.status] || STATUS.upcoming;
            return (
              <Link key={r.id} to={`/invoices/${r.id}`} className="rrow">
                <span className="rrow-a">
                  <b dir="auto">{r.title}</b>
                  <Money v={r.amount} unit={unit} />
                </span>
                <span className="rrow-b">
                  <small>
                    {tr("رقم", "No.")} <Ltr>{r.id}</Ltr> · {tr("تستحق", "Due")} {fDay(r.due, en, false)}
                  </small>
                  <Badge tone={st.tone}>{en ? st.en : st.ar}</Badge>
                </span>
                <span className="rrow-c">
                  {r.paidOn ? (
                    <>
                      <PayMark mark={r.method.mark} />
                      <small>{tr(`دُفعت ${fDay(r.paidOn, en, false)}`, `Paid ${fDay(r.paidOn, en, false)}`)}</small>
                    </>
                  ) : (
                    <small>{tr("الدفع: —", "Payment: —")}</small>
                  )}
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </SectionCard>
  );
}

function Skeleton({ phone }) {
  const block = (rows) => (
    <div className="sc" style={{ padding: 28, display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <Skel w={32} h={32} r={8} />
        <Skel w={140} h={16} />
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} style={{ display: "flex", justifyContent: "space-between" }}>
          <Skel w={110} h={12} />
          <Skel w={90 + (i % 3) * 30} h={12} />
        </div>
      ))}
    </div>
  );
  return (
    <div aria-busy="true">
      {!phone && <Skel w={180} h={12} />}
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 24, gap: 20 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Skel w={phone ? 220 : 320} h={34} r={6} />
          <Skel w={130} h={24} r={2} />
        </div>
      </div>
      <div className="grid">
        <div className="col">
          {block(4)}
          {block(3)}
        </div>
        <div className="col">
          {block(5)}
          {block(4)}
        </div>
      </div>
    </div>
  );
}

function InvoiceView() {
  const { id } = useParams();
  const { en, dir, lang, tr } = useLang();
  const mode = useMode();
  const phone = mode === "phone";
  const [modal, setModal] = useState(null);
  const q = useQuery(["invoice", "page", String(id)], () => getInvoicePage(id));
  const now = useMemo(() => new Date(), [q.dataUpdatedAt]); // eslint-disable-line react-hooks/exhaustive-deps
  const vm = useMemo(() => (q.data ? buildPage(q.data, en, now) : null), [q.data, en, now]);
  const acts = vm ? actionsFor(vm, setModal, tr) : {};
  let body;
  if (q.isLoading) body = <Skeleton phone={phone} />;
  else if (q.isError || !vm) {
    const missing = q.error?.response?.status === 404;
    body = (
      <div className="sc" style={{ padding: 40, textAlign: "center", display: "flex", flexDirection: "column", gap: 14, alignItems: "center" }}>
        <b style={{ fontSize: 18, color: "var(--text-strong)" }}>{missing ? tr("لم يتم العثور على هذه الفاتورة", "This invoice was not found") : tr("تعذّر تحميل الفاتورة", "We couldn't load this invoice")}</b>
        <div style={{ display: "flex", gap: 10 }}>
          {!missing && <Button onClick={() => q.refetch()}>{tr("حاول مرة أخرى", "Try again")}</Button>}
          <Link to="/invoices">{tr("العودة إلى الفواتير", "Back to invoices")}</Link>
        </div>
      </div>
    );
  } else {
    const p = { vm, tr, en };
    const details = <DetailsCard key="d" {...p} />;
    const pay = vm.payment && <PaymentCard key="p" {...p} />;
    const att = <AttachmentsCard key="a" {...p} invoiceId={id} />;
    const tracker = <Tracker key="t" {...p} />;
    const audit = <AuditCard key="au" {...p} now={now} />;
    const contract = <ContractCard key="c" {...p} />;
    const tenant = <TenantCard key="te" {...p} />;
    const recent = <RecentCard key="r" {...p} />;
    body = (
      <>
        <Header vm={vm} acts={acts} tr={tr} en={en} phone={phone} />
        {phone || mode === "tablet" ? (
          <div className="col" style={{ marginTop: phone ? 28 : 32 }}>
            {details}
            {pay}
            {att}
            {tracker}
            {contract}
            {tenant}
            {recent}
            {audit}
          </div>
        ) : (
          <div className="grid">
            <div className="col">
              {details}
              {pay}
              {att}
              {tracker}
              {audit}
            </div>
            <aside className="col">
              {contract}
              {tenant}
              {recent}
            </aside>
          </div>
        )}
        {phone && <MobileBar vm={vm} acts={acts} tr={tr} />}
      </>
    );
  }
  const close = () => setModal(null);
  const mp = { vm, tr, en, dir, mode, onClose: close };
  return (
    <div className={`ivd is-${mode}`} dir={dir} lang={lang}>
      <main className="page">{body}</main>
      {vm && modal === "edit" && <EditModal data={q.data} {...mp} />}
      {vm && modal === "cancel" && <CancelModal {...mp} />}
      {vm && modal === "reactivate" && <ReactivateModal {...mp} />}
      {vm && modal === "remind" && <ReminderModal {...mp} />}
      {vm && vm.payment && (modal === "receipt" || modal === "receipt-print" || modal === "receipt-dl") && <ReceiptModal {...mp} auto={modal === "receipt-print" ? "print" : modal === "receipt-dl" ? "download" : null} />}
    </div>
  );
}

export default function InvoiceDetailsPage() {
  const outer = useLang();
  if (outer) return <InvoiceView />;
  return (
    <LangProvider>
      <InvoiceView />
    </LangProvider>
  );
}
