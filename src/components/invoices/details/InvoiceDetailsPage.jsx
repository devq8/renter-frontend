// Invoice details, ported from the Warba design
// ../mullak_frontend_web/src/design/mullak/InvoiceDetailsBody.dc.html (Main.dc.html page=invoiceDetails;
// wrappers InvoiceDetails / InvoiceDetailsPaid). GET /api/invoices/<id>/page/
// (backend rentals/invoice_page.py). Unpaid: send a reminder, copy the payment
// link, edit or cancel (company managers, while nothing is paid). Paid: the
// receipt (view, print, download). Cancelled: reactivate. See model.js.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import "../../../assets/warba/tokens.css";
import "./invoice-details.css";
import { LangProvider, useLang } from "../../auth/flow/lang";
import { notify } from "../../../utils/toast/notify";
import { getInvoicePage, uploadInvoiceDocument } from "../../../utils/api/invoices";
import { nationality } from "../../tenants/model";
import { initialsOf } from "../../../utils/InitialsAvatar";
import { Btn, Dots, Ic, MkModal, Money, P, Pill, fwd } from "../ui";
import { CopyBtn, Ltr, PayMark, Row, Rows, SectionCard, Skel, Tag, WaMark, ChannelMark } from "./parts";
import { ATTEMPT, auditEvents, buildPage, changeRow, countAr, daysTxt, fDT, fDay, fPeriod, fTime, methodOf, rel, STATUS, trackerSteps } from "./model";
import { CancelModal, EditModal, ReactivateModal, ReceiptModal, ReminderModal } from "./modals";

// Phone below 640px, tablet below 1024px (the design's container breakpoints).
function useMode() {
  const read = () => {
    const w = typeof window === "undefined" ? 1440 : window.innerWidth;
    return w < 640 ? "phone" : w < 1024 ? "tablet" : "desktop";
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

const STEP_ICON = { Receipt: P.receipt, Notifications: P.bell, Card: P.card, Ban: P.ban, Check: P.tick };
const isOpenStatus = (st) => st === "overdue" || st === "upcoming";

// The header's actions by state (design: paid → print, download, View
// receipt; open → More, copy link, Send a reminder; cancelled → Reactivate).
function actionsFor(vm, open, tr) {
  const a = {};
  const st = vm.inv.status;
  if (st === "paid" && vm.payment) {
    a.primary = { key: "receipt", label: tr("عرض الإيصال", "View receipt"), icon: P.eye, on: () => open("receipt") };
    a.download = { key: "dl", label: tr("تحميل الإيصال", "Download receipt"), icon: P.download, on: () => open("receipt-dl") };
    a.print = { key: "print", label: tr("طباعة الإيصال", "Print receipt"), icon: P.print, on: () => open("receipt-print") };
  } else if (st === "cancelled") {
    if (vm.can.reactivate) a.primary = { key: "reactivate", label: tr("إعادة التفعيل", "Reactivate"), icon: P.refresh, on: () => open("reactivate") };
  } else {
    const lock = vm.lock;
    a.primary = {
      key: "remind",
      label: tr("إرسال تذكير", "Send a reminder"),
      icon: P.bell,
      on: () => open("remind"),
      disabled: !!lock,
      reason: lock && tr(`أُرسل تذكير ${lock.ago} — يمكن الإرسال بعد ${lock.left}`, `A reminder went out ${lock.ago} — you can send another in ${lock.left}`),
    };
    if (vm.can.mine) {
      const why = vm.can.lock === "paid" ? tr("لا يمكن تعديل فاتورة عليها دفعة", "An invoice with a payment can't be changed") : null;
      a.edit = { key: "edit", label: tr("تعديل الفاتورة", "Edit invoice"), icon: P.pencil, on: () => open("edit"), disabled: !vm.can.edit, reason: why };
      a.cancel = { key: "cancel", label: tr("إلغاء الفاتورة", "Cancel invoice"), icon: P.ban, on: () => open("cancel"), disabled: !vm.can.cancel, reason: why && tr("لا يمكن إلغاء فاتورة عليها دفعة", "An invoice with a payment can't be cancelled"), danger: true };
    }
    if (vm.checkoutUrl) a.link = { key: "link", label: tr("نسخ رابط الدفع", "Copy payment link"), icon: P.link, on: () => copyText(vm.checkoutUrl, tr, tr("نُسخ رابط الدفع", "Payment link copied")) };
  }
  return a;
}

function ActBtn({ a }) {
  const btn = (
    <Btn className={a.disabled ? "dis" : ""} disabled={a.disabled} onClick={a.disabled ? undefined : a.on}>
      <Ic d={a.icon} size={18} />
      {a.label}
    </Btn>
  );
  if (!a.disabled) return btn;
  return (
    <span className="ivd-dis" title={a.reason || undefined}>
      {btn}
    </span>
  );
}

function MenuItem({ it, done }) {
  return (
    <button
      type="button"
      role="menuitem"
      className={`mi${it.danger && !it.disabled ? " del" : ""}${it.disabled ? " dis" : ""}`}
      aria-disabled={it.disabled || undefined}
      onClick={() => {
        if (it.disabled) {
          if (it.reason) notify.info(it.reason);
          return;
        }
        done();
        it.on();
      }}
    >
      <Ic d={it.icon} size={18} />
      <span className="mi-t">
        {it.label}
        {it.disabled && it.reason && <small>{it.reason}</small>}
      </span>
    </button>
  );
}

// "More" popover of the header (design: Edit, separator, Cancel).
function MoreMenu({ items, label }) {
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
    <span ref={ref} className="ivd-more">
      <button type="button" className="ib2" aria-label={label} title={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Dots />
      </button>
      {open && (
        <div className="mk-pop ivd-menu" role="menu" aria-label={label}>
          {items.map((it, i) => (
            <React.Fragment key={it.key}>
              {i > 0 && it.danger && <span className="mk-sep" aria-hidden="true" />}
              <MenuItem it={it} done={() => setOpen(false)} />
            </React.Fragment>
          ))}
        </div>
      )}
    </span>
  );
}

function Header({ vm, acts, tr, en, phone }) {
  const s = vm.status;
  const more = [acts.edit, acts.cancel].filter(Boolean);
  const chev = <Ic d={fwd(en)} size={15} />;
  return (
    <>
      {!phone && (
        <nav className="ivd-crumb" aria-label={tr("مسار التنقل", "Breadcrumb")}>
          <Link to="/dashboard">{tr("الرئيسية", "Home")}</Link>
          <span className="ivd-crumb-s" aria-hidden="true">
            {chev}
          </span>
          <Link to="/invoices">{tr("الفواتير", "Invoices")}</Link>
          <span className="ivd-crumb-s" aria-hidden="true">
            {chev}
          </span>
          <span aria-current="page" className="num">
            {tr(`فاتورة رقم ${vm.inv.no}`, `Invoice no. ${vm.inv.no}`)}
          </span>
        </nav>
      )}
      <div className="ivd-head">
        <div className="ivd-head-t">
          <h1 className="ivd-h1" dir="auto">
            {vm.inv.title}
          </h1>
          <div className="ivd-head-m">
            <Pill tone={s.tone}>{en ? s.en : s.ar}</Pill>
            {vm.note && <span className={`num ivd-note t-${vm.inv.status}`}>{vm.note}</span>}
            {phone && (
              <span className="num ivd-no">
                {tr("رقم", "No.")} <Ltr>{vm.inv.no}</Ltr>
                <CopyBtn text={vm.inv.no} label={tr("نسخ رقم الفاتورة", "Copy invoice number")} tr={tr} />
              </span>
            )}
          </div>
        </div>
        {!phone && (
          <div className="ivd-head-a">
            {acts.print && (
              <button type="button" className="ib2" aria-label={acts.print.label} title={acts.print.label} onClick={acts.print.on}>
                <Ic d={P.print} size={20} />
              </button>
            )}
            {acts.download && (
              <button type="button" className="ib2" aria-label={acts.download.label} title={acts.download.label} onClick={acts.download.on}>
                <Ic d={P.download} size={20} />
              </button>
            )}
            {isOpenStatus(vm.inv.status) && <MoreMenu items={more} label={tr("المزيد", "More")} />}
            {acts.link && (
              <button type="button" className="ib2" aria-label={acts.link.label} title={acts.link.label} onClick={acts.link.on}>
                <Ic d={P.link} size={20} />
              </button>
            )}
            {acts.primary && <ActBtn a={acts.primary} />}
          </div>
        )}
      </div>
    </>
  );
}

// Phone: sticky bar with the actions sheet and the main action.
function MobileBar({ acts, tr, dir }) {
  const [sheet, setSheet] = useState(false);
  const items = [acts.link, acts.edit, acts.cancel, acts.download, acts.print].filter(Boolean);
  if (!acts.primary && !items.length) return null;
  return (
    <div className="ivd-mbar">
      {items.length > 0 && (
        <button type="button" className="ib2" aria-haspopup="dialog" aria-label={tr("المزيد", "More")} title={tr("المزيد", "More")} onClick={() => setSheet(true)}>
          <Dots />
        </button>
      )}
      {acts.primary && <ActBtn a={acts.primary} />}
      {sheet && (
        <MkModal dir={dir} title={tr("إجراءات الفاتورة", "Invoice actions")} onClose={() => setSheet(false)} closeLabel={tr("إغلاق", "Close")} className="ivd-sheet">
          <div role="menu" className="ivd-sheet-m">
            {items.map((it) => (
              <MenuItem key={it.key} it={it} done={() => setSheet(false)} />
            ))}
          </div>
        </MkModal>
      )}
    </div>
  );
}

function DetailsCard({ vm, tr, en }) {
  const inv = vm.inv;
  const off = inv.status === "cancelled";
  const label = inv.status === "paid" ? tr("الصافي المدفوع", "Net paid") : off ? tr("الصافي الملغى", "Net cancelled") : tr("الصافي المستحق", "Net due");
  return (
    <SectionCard icon={P.doc} title={tr("تفاصيل الفاتورة", "Invoice details")}>
      <div className="amt3">
        <div className="amt3-c">
          <span className="mk-ovl">{tr("مبلغ الفاتورة", "Invoice amount")}</span>
          <Money v={inv.amount} en={en} strike={off} className="amt3-v" />
        </div>
        <div className="amt3-c">
          <span className="mk-ovl">{tr("الخصم", "Discount")}</span>
          <Money v={inv.discount} en={en} strike={off} className={`amt3-v${inv.discount ? "" : " mut"}`} />
        </div>
        <div className="amt3-c net">
          <span className="mk-ovl">{label}</span>
          <span className="amt3-n">
            <Money v={inv.payable} en={en} strike={off} className={`amt3-nv${off ? " mut" : ""}`} />
            {inv.status === "paid" && (
              <span className="amt3-ok" title={tr("مدفوعة بالكامل", "Fully paid")}>
                <Ic d={P.tick} size={13} sw={3} />
              </span>
            )}
          </span>
        </div>
      </div>
      <Rows className="det2">
        <Row label={tr("نوع الفاتورة", "Invoice type")}>
          <Tag>{inv.type || "—"}</Tag>
        </Row>
        <Row label={tr("تاريخ الفاتورة", "Invoice date")}>{fDay(inv.date, en)}</Row>
        <Row label={tr("فترة الفاتورة", "Invoice period")}>{fPeriod(inv.from, inv.to, en)}</Row>
        <Row label={tr("تاريخ الاستحقاق", "Due date")}>{fDay(inv.due, en)}</Row>
        {inv.paid > 0 && inv.status !== "paid" && (
          <Row label={tr("المدفوع حتى الآن", "Paid so far")}>
            <Money v={inv.paid} en={en} />
          </Row>
        )}
        {inv.desc && (
          <Row label={tr("الوصف", "Description")} className="rw-desc">
            <span dir="auto">{inv.desc}</span>
          </Row>
        )}
      </Rows>
    </SectionCard>
  );
}

const REF = { transaction_id: ["رقم العملية", "Transaction ID"], reference_id: ["الرقم المرجعي", "Reference ID"], bank_reference: ["مرجع البنك", "Bank reference"], authorization_id: ["رقم التفويض", "Authorization ID"], reference_token: ["رمز الدفع", "Payment token"] };
const shortRef = (s) => (s.length > 14 ? `${s.slice(0, 8)}…${s.slice(-4)}` : s);

function PaymentCard({ vm, tr, en }) {
  const p = vm.payment;
  return (
    <SectionCard id="pay" icon={P.card} title={tr("تفاصيل الدفع", "Payment details")}>
      <div className="pay-top">
        <PayMark mark={p.method.mark} big />
        <Money v={p.total} en={en} className="pay-total" />
        <span className="pay-ok">
          <Ic d={P.check} size={17} />
          {tr("تمت العملية بنجاح", "Payment successful")}
        </span>
      </div>
      <div className="mk-ovl grp-l">{tr("العملية", "Transaction")}</div>
      <Rows>
        <Row label={tr("رقم الدفعة", "Payment no.")}>
          <Link to={`/payment/${p.id}`} className="rw-lnk">
            <Ltr>{p.no}</Ltr>
          </Link>
        </Row>
        <Row label={tr("تاريخ ووقت الدفع", "Paid on")}>{fDT(p.at, en)}</Row>
        <Row label={tr("طريقة الدفع", "Method")}>
          {p.method.txt}
          <PayMark mark={p.method.mark} />
        </Row>
        {p.gateway && <Row label={tr("بوابة الدفع", "Gateway")}>{p.gateway}</Row>}
      </Rows>
      {p.refs.length > 0 && (
        <>
          <div className="mk-ovl grp-l">{tr("المراجع", "References")}</div>
          <Rows>
            {p.refs.map(([k, v]) => (
              <Row key={k} label={tr(...REF[k])}>
                <Ltr>{k === "reference_token" ? shortRef(v) : v}</Ltr>
                <CopyBtn text={v} label={tr(...REF[k])} tr={tr} />
              </Row>
            ))}
          </Rows>
        </>
      )}
      {p.others.length > 0 && (
        <div className="others">
          <div className="others-h">
            <b>{tr("فواتير أخرى في هذه الدفعة", "Other invoices in this payment")}</b>
            <span className="num">
              {tr("حصة هذه الفاتورة:", "This invoice's share:")} <Money v={p.share} en={en} className="b" />
            </span>
          </div>
          <div className="olist">
            {p.others.map((o) => (
              <Link key={o.id} to={`/invoices/${o.id}`} className="orow">
                <span className="orow-m">
                  <b dir="auto">{o.title}</b>
                  <small className="num">
                    {tr("رقم", "No.")} <Ltr>{o.id}</Ltr> · {fPeriod(o.from, o.to, en)}
                  </small>
                </span>
                <Money v={o.alloc || 0} en={en} className="orow-a" />
                <Ic d={fwd(en)} size={16} className="orow-c" />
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
  const pick = () => inp.current && inp.current.click();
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
      icon={P.attach}
      title={tr("المرفقات", "Attachments")}
      bodyClass="att-b"
      action={
        files.length > 0 &&
        can && (
          <button type="button" className="tl" onClick={pick}>
            <Ic d={P.plus} size={15} />
            {tr("إضافة ملف", "Add file")}
          </button>
        )
      }
    >
      <input ref={inp} type="file" multiple hidden accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
      <p className="att-note">
        <Ic d={P.eye} size={15} />
        {tr("المرفقات تظهر للمستأجر في تطبيقه مع الفاتورة.", "The tenant sees attachments with the invoice in their app.")}
      </p>
      {files.length === 0 ? (
        <div className={`att-empty${over ? " over" : ""}`} {...(can ? dropProps : {})}>
          <span className="att-empty-ic" aria-hidden="true">
            <Ic d={P.attach} size={26} />
          </span>
          <b>{tr("لا توجد مرفقات", "No attachments")}</b>
          <span>{can ? tr("اسحب الملفات هنا لإرفاقها بالفاتورة، أو اخترها من جهازك.", "Drag files here to attach them to the invoice, or choose them from your device.") : tr("لم تُرفق ملفات بهذه الفاتورة.", "No files are attached to this invoice.")}</span>
          {can && (
            <Btn variant="outline" size="sm" loading={up.isLoading} onClick={pick}>
              <Ic d={P.upload} size={16} />
              {tr("اختيار ملف", "Choose a file")}
            </Btn>
          )}
        </div>
      ) : (
        <>
          <div className="files">
            {files.map((f) => (
              <div key={f.id} className="file">
                <span className="file-ic" aria-hidden="true">
                  <Ic d={f.image ? P.image : P.doc} size={22} />
                </span>
                <span className="file-t">
                  <b title={f.title}>{f.title}</b>
                  <small dir="ltr">{f.name}</small>
                  <small className="num">
                    {fDay(f.at, en)}
                    {f.size && ` · ${f.size}`}
                  </small>
                </span>
                <span className="fa">
                  <a className="ib2 sm" href={f.url} target="_blank" rel="noopener noreferrer" aria-label={tr("معاينة", "Preview")} title={tr("معاينة", "Preview")}>
                    <Ic d={P.eye} size={16} />
                  </a>
                  <a className="ib2 sm" href={f.url} target="_blank" rel="noopener noreferrer" download aria-label={tr("تحميل", "Download")} title={tr("تحميل", "Download")}>
                    <Ic d={P.download} size={16} />
                  </a>
                </span>
              </div>
            ))}
          </div>
          {can && (
            <div className={`drop${over ? " over" : ""}`} role="button" tabIndex={0} onClick={pick} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), pick())} {...dropProps}>
              <Ic d={P.upload} size={20} />
              <span>
                {tr("اسحب الملفات هنا أو", "Drag files here or")} <b>{tr("اختر ملفاً", "choose a file")}</b>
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
    <SectionCard id="tracker" icon={P.clock} title={tr("سجل الفاتورة", "Invoice timeline")} bodyClass="stp-b">
      <ol className="stp" style={{ "--n": steps.length }}>
        {steps.map((s) => {
          const att = s.attempt && (ATTEMPT[s.attempt.status] || ATTEMPT.failed);
          return (
            <li key={s.k} className="stp-i" data-next={s.nextDone ? "true" : undefined}>
              <span className={`stp-dot t-${s.tone}`} aria-hidden="true">
                <Ic d={STEP_ICON[s.icon] || P.receipt} size={18} />
              </span>
              <span className="stp-t">{tr(...s.title)}</span>
              {s.at ? (
                <span className="stp-d num">
                  <Ltr>{`${s.at.getDate()}/${s.at.getMonth() + 1}/${s.at.getFullYear()}`}</Ltr> · {fTime(s.at, en)}
                </span>
              ) : (
                <span className="stp-h">{tr(...s.note)}</span>
              )}
              {att && (
                <span className={`stp-n t-${att.tone}`}>
                  <PayMark mark={methodOf(s.attempt.method, en).mark} />
                  {tr(att.ar, att.en)}
                </span>
              )}
              {s.channel && (
                <span className="stp-n">
                  <WaMark size={14} />
                  {tr("واتساب", "WhatsApp")}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </SectionCard>
  );
}

function Actor({ a, en, tr }) {
  if (!a)
    return (
      <span className="actor auto">
        <Ic d={P.refresh} size={12} />
        {tr("تلقائي", "Automatic")}
      </span>
    );
  return <span className="actor">{en ? a.en : a.ar}</span>;
}

const EV_TITLE = { created: ["أُنشئت الفاتورة", "Invoice created"], edited: ["عُدّلت الفاتورة", "Invoice edited"], cancelled: ["أُلغيت الفاتورة", "Invoice cancelled"], reactivated: ["أُعيد تفعيل الفاتورة", "Invoice reactivated"], paid: ["سُجّل الدفع", "Payment recorded"] };
const EV_ICON = { created: [P.receipt, "done"], edited: [P.pencil, "mut"], cancelled: [P.ban, "mut"], reactivated: [P.refresh, "done"], paid: [P.tick, "ok"] };

function AuditCard({ vm, tr, en, now }) {
  const [open, setOpen] = useState(false);
  const list = auditEvents(vm);
  const last = list[0];
  const count = en ? `${list.length} ${list.length === 1 ? "event" : "events"}` : countAr(list.length, "حدث واحد", "حدثان", "أحداث", "حدثاً");
  return (
    <section className="idc ivd-audit" id="audit">
      <button type="button" className="audh" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="idc-ic" aria-hidden="true">
          <Ic d={P.list} size={18} />
        </span>
        <span className="audh-t">
          <span className="idc-t">{tr("السجل", "History")}</span>
          <small className="num">
            {count}
            {last && ` · ${tr("آخرها", "latest")} ${rel(last.at, now, en)}`}
          </small>
        </span>
        <Ic d={P.caret} size={18} className={`audh-c${open ? " up" : ""}`} />
      </button>
      {open && (
        <div className="audb">
          <div className="tml">
            {list.map((e, i) => (
              <div key={i} className="ev">
                <span className={`ev-dot t-${EV_ICON[e.type][1]}`} aria-hidden="true">
                  <Ic d={EV_ICON[e.type][0]} size={16} />
                </span>
                <div className="ev-b">
                  <div className="ev-h">
                    <b>{tr(...EV_TITLE[e.type])}</b>
                    <span className="ev-m num">
                      <time>{fDT(e.at, en)}</time>
                      {e.type !== "paid" && <Actor a={e.actor} en={en} tr={tr} />}
                    </span>
                  </div>
                  {e.type === "edited" && e.changes?.length > 0 && (
                    <ul className="num ev-box diff">
                      {e.changes.map((c, k) => {
                        const [l, a, b] = changeRow(c, en);
                        return (
                          <li key={k}>
                            <span className="mut">{l}:</span> <s>{a}</s> <span className="arr">{en ? "→" : "←"}</span> <b>{b}</b>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  {e.type === "cancelled" && e.reason && (
                    <p className="ev-box">
                      {tr("السبب:", "Reason:")} {e.reason === "Contract ended" ? tr("انتهاء العقد", "Contract ended") : e.reason}
                    </p>
                  )}
                  {e.type === "paid" && (
                    <span>
                      <button type="button" className="tl sm" onClick={() => document.getElementById("pay")?.scrollIntoView({ behavior: "smooth" })}>
                        {tr("عرض تفاصيل الدفع", "Show payment details")}
                        <Ic d={fwd(en)} size={14} />
                      </button>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

const ViewLink = ({ to, en, children }) => (
  <Link to={to} className="tl">
    {children}
    <Ic d={fwd(en)} size={14} />
  </Link>
);

function ContractCard({ vm, tr, en }) {
  const c = vm.contract;
  return (
    <SectionCard icon={P.doc} title={tr("ملخص العقد", "Contract summary")} bodyClass="side-b" action={<ViewLink to={`/contracts/${c.id}`} en={en}>{tr("عرض", "View")}</ViewLink>}>
      <Rows>
        <Row label={tr("العقار", "Property")}>
          <span dir="auto">{c.property}</span>
        </Row>
        <Row label={tr("الوحدة", "Unit")}>{c.unit || "—"}</Row>
        <Row label={tr("حالة العقد", "Contract status")}>
          <Pill tone={c.status.tone} small>
            {en ? c.status.en : c.status.ar}
          </Pill>
        </Row>
        <Row
          label={tr("مدة العقد", "Term")}
          sub={c.daysLeft != null && c.daysLeft >= 0 ? tr(`ينتهي خلال ${daysTxt(c.daysLeft, en)}`, `Ends in ${daysTxt(c.daysLeft, en)}`) : null}
          subTone={c.daysLeft != null && c.daysLeft <= 60 ? "warn" : ""}
        >
          {fDay(c.start, en, false)} – {fDay(c.end, en)}
        </Row>
        <Row label={tr("الإيجار الشهري", "Monthly rent")}>
          <Money v={c.rent} en={en} />
        </Row>
        <Row label={tr("مبلغ التأمين", "Deposit")}>
          <Money v={c.deposit} en={en} />
        </Row>
        <Row label={tr("طريقة الإشعار", "Notification method")}>
          <ChannelMark id={c.notify.mark} />
          {en ? c.notify.en : c.notify.ar}
        </Row>
        <Row label={tr("جوال الإشعارات", "Notification mobile")}>{c.notifyMobile ? <Ltr>{c.notifyMobile}</Ltr> : "—"}</Row>
        <Row label={tr("بريد الإشعارات", "Notification email")}>{c.notifyEmail ? <Ltr>{c.notifyEmail}</Ltr> : "—"}</Row>
        {c.overdue ? (
          <Row label={tr("الرصيد المتأخر", "Overdue balance")} sub={en ? `${c.overdueCount} ${c.overdueCount === 1 ? "invoice" : "invoices"}` : countAr(c.overdueCount, "فاتورة واحدة", "فاتورتان", "فواتير", "فاتورة")}>
            <Money v={c.overdue} en={en} className="bad" />
          </Row>
        ) : (
          <Row label={tr("الرصيد المتأخر", "Overdue balance")}>
            <span className="mut">{tr("لا يوجد", "None")}</span>
          </Row>
        )}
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
  const ini = initialsOf(t.name);
  let dayRel = null;
  if (t.avgPayDay && vm.inv.due) {
    const n = t.avgPayDay - vm.inv.due.getDate();
    const a = Math.abs(n);
    dayRel = n === 0 ? tr("في يوم الاستحقاق", "On the due day") : en ? `${daysTxt(a, en)} ${n > 0 ? "after" : "before"} the due day` : `${n > 0 ? "بعد" : "قبل"} الاستحقاق ${a === 1 ? "بيوم واحد" : a === 2 ? "بيومين" : `بـ${daysTxt(a, en)}`}`;
  }
  return (
    <SectionCard icon={P.user} title={tr("المستأجر", "Tenant")} bodyClass="ten-b" action={<ViewLink to={`/tenants/${t.id}`} en={en}>{tr("عرض", "View")}</ViewLink>}>
      <div className="ten">
        <span className="ten-av" aria-hidden="true">
          {ini.map((ch, i) => (
            <span key={i}>{ch}</span>
          ))}
        </span>
        <b dir="auto">{t.name}</b>
      </div>
      <Rows>
        {nat && (
          <Row label={tr("الجنسية", "Nationality")}>
            {nat.flag && <span aria-hidden="true">{nat.flag}</span>}
            {nat.txt}
          </Row>
        )}
        <Row label={tr("الجوال", "Mobile")}>
          <Ltr>{t.mobile || "—"}</Ltr>
          {t.mobile && (
            <a className="mini" href={`tel:+${waNo}`} title={tr("اتصال", "Call")} aria-label={tr("اتصال", "Call")}>
              <Ic d={P.phone} size={14} />
            </a>
          )}
        </Row>
        <Row label={tr("البريد الإلكتروني", "Email")}>{t.email ? <Ltr>{t.email}</Ltr> : "—"}</Row>
        <Row label={tr("الرقم المدني", "Civil ID")}>
          <Ltr>{show ? t.cid : `•••• ${t.cidLast}`}</Ltr>
          <button type="button" className="copyb" title={show ? tr("إخفاء", "Hide") : tr("إظهار", "Show")} aria-label={show ? tr("إخفاء", "Hide") : tr("إظهار", "Show")} onClick={() => setShow((s) => !s)}>
            <Ic d={show ? P.lock : P.eye} size={15} />
          </button>
        </Row>
      </Rows>
      {t.avgPayDay && (
        <div className="payday">
          <span className="payday-ic" aria-hidden="true">
            <Ic d={P.cal} size={20} />
          </span>
          <span className="payday-t">
            <small>{tr("متوسط تاريخ الدفع", "Usual payment day")}</small>
            <b className="num">{tr(`اليوم ${t.avgPayDay} من كل شهر`, `Day ${t.avgPayDay} of each month`)}</b>
            {dayRel && <small className="num">{dayRel}</small>}
          </span>
        </div>
      )}
      {wa && (
        <a className="waBtn" href={`https://wa.me/${waNo}`} target="_blank" rel="noopener noreferrer">
          <WaMark size={18} />
          {tr("مراسلة عبر واتساب", "Message on WhatsApp")}
        </a>
      )}
    </SectionCard>
  );
}

function RecentCard({ vm, tr, en }) {
  return (
    <SectionCard icon={P.list} title={tr("آخر الفواتير", "Recent invoices")} bodyClass="rr-b" action={<ViewLink to={`/tenants/${vm.tenant.id}`} en={en}>{tr("عرض الكل", "View all")}</ViewLink>}>
      {vm.recent.length === 0 ? (
        <p className="rr-none">{tr("لا توجد فواتير أخرى لهذا المستأجر.", "No other invoices for this tenant.")}</p>
      ) : (
        <div className="rlist">
          {vm.recent.map((r) => {
            const st = STATUS[r.status] || STATUS.upcoming;
            return (
              <Link key={r.id} to={`/invoices/${r.id}`} className="rr">
                <span className="rr-a">
                  <b dir="auto">{r.title}</b>
                  <Money v={r.amount} en={en} className="rr-amt" />
                </span>
                <span className="rr-a">
                  <small className="num">
                    {tr("رقم", "No.")} <Ltr>{r.id}</Ltr> · {tr("تستحق", "Due")} {fDay(r.due, en, false)}
                  </small>
                  <Pill tone={st.tone} small>
                    {en ? st.en : st.ar}
                  </Pill>
                </span>
                <span className="rr-c">
                  {r.paidOn ? (
                    <>
                      <PayMark mark={r.method.mark} />
                      <small className="num">{tr(`دُفعت ${fDay(r.paidOn, en, false)}`, `Paid ${fDay(r.paidOn, en, false)}`)}</small>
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
  const block = (rows, k) => (
    <div key={k} className="idc ivd-skc">
      <div className="ivd-skr">
        <Skel w={32} h={32} r={10} />
        <Skel w={140} h={16} />
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="ivd-skr sp">
          <Skel w={110} h={12} />
          <Skel w={90 + (i % 3) * 30} h={12} />
        </div>
      ))}
    </div>
  );
  return (
    <div aria-busy="true" className="ivd-sk">
      {!phone && <Skel w={180} h={12} />}
      <div className="ivd-skh">
        <Skel w={phone ? 220 : 320} h={34} r={8} />
        <Skel w={130} h={24} r={999} />
      </div>
      <div className="ivd-grid">
        <div className="ivd-col">
          {block(4, "a")}
          {block(3, "b")}
        </div>
        <div className="ivd-col">
          {block(5, "c")}
          {block(4, "d")}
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
      <div className="idc ivd-err">
        <b>{missing ? tr("لم يتم العثور على هذه الفاتورة", "This invoice was not found") : tr("تعذّر تحميل الفاتورة", "We couldn't load this invoice")}</b>
        <div className="ivd-err-a">
          {!missing && <Btn onClick={() => q.refetch()}>{tr("حاول مرة أخرى", "Try again")}</Btn>}
          <Link to="/invoices" className="tl">
            {tr("العودة إلى الفواتير", "Back to invoices")}
          </Link>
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
        {mode === "desktop" ? (
          <div className="ivd-grid">
            <div className="ivd-col">
              {details}
              {pay}
              {tracker}
              {att}
              {audit}
            </div>
            <aside className="ivd-col">
              {contract}
              {tenant}
              {recent}
            </aside>
          </div>
        ) : (
          <div className="ivd-col ivd-one">
            {details}
            {pay}
            {tracker}
            {att}
            {contract}
            {tenant}
            {recent}
            {audit}
          </div>
        )}
        {phone && <MobileBar acts={acts} tr={tr} dir={dir} />}
      </>
    );
  }
  const close = () => setModal(null);
  const mp = { vm, tr, en, dir, mode, onClose: close };
  return (
    <div className={`mki ivd is-${mode}`} dir={dir} lang={lang}>
      <main className="ivd-main">{body}</main>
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
