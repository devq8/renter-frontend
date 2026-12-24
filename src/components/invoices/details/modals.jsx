// Windows of the Invoice details page, ported from the modal=edit / cancel /
// reactivate / remind / receipt states of ../mullak_frontend_web/src/design/mullak/InvoiceDetailsBody.dc.html:
// edit, cancel, reactivate, send a reminder, and the payment receipt (print / PDF).
import React, { useMemo, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notify } from "../../../utils/toast/notify";
import { cancelInvoiceNow, editInvoice, reactivateInvoice } from "../../../utils/api/invoices";
import { remindTenant } from "../../../utils/api/tenants";
import brand from "../../../config/brand";
import { Btn, Field, Ic, MkModal, Money, P, moneyText } from "../ui";
import { Ltr, PayMark, Tag, WaMark } from "./parts";
import { fmtKD } from "../model";
import { countAr, editChanges, editPayload, editValues, fDT, fTime, unpaidForReminder, validateEdit } from "./model";
import { logoColor } from "../../../assets/warba/logos";

const brandName = (en) => (en ? brand.name.en : brand.name.ar);

function Win({ dir, tr, title, width = 540, onClose, busy, foot, head, children, className = "" }) {
  return (
    <MkModal dir={dir} title={title} width={width} onClose={onClose} busy={busy} head={head} foot={foot} closeLabel={tr("إغلاق", "Close")} className={`ivd-m ${className}`} titleClass="num">
      {children}
    </MkModal>
  );
}

const onSaved = (qc, id) => (data) => qc.setQueryData(["invoice", "page", String(id)], data);

// Native date input with the value shown as dd/mm/yyyy over it (design .dtw / .dtv).
function DateInput({ id, label, value, onChange, error, ph }) {
  const shown = value ? value.split("-").reverse().join("/") : "";
  return (
    <Field id={id} label={label} error={error}>
      <span className="dtw">
        <input id={id} type="date" className="num" dir="ltr" value={value || ""} onChange={(e) => onChange(e.target.value)} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-err` : undefined} />
        <span className={`dtv num${shown ? "" : " ph"}`} dir="ltr" aria-hidden="true">
          {shown || ph}
        </span>
      </span>
    </Field>
  );
}

function TextIn({ id, label, value, onChange, error, dir, required, hint, area, ...rest }) {
  return (
    <Field id={id} label={label} error={error} required={required} hint={hint}>
      {area ? (
        <textarea id={id} dir={dir} rows={2} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input id={id} dir={dir} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-err` : undefined} {...rest} />
      )}
    </Field>
  );
}

export function EditModal({ data, vm, tr, en, dir, onClose }) {
  const qc = useQueryClient();
  const base = useMemo(() => editValues(data), [data]);
  const [v, setV] = useState(base);
  const [srv, setSrv] = useState({});
  const err = { ...validateEdit(v, en, base), ...srv };
  const payload = editPayload(v, base);
  const changes = editChanges(payload, base, en);
  const set = (k) => (x) => {
    setV((s) => ({ ...s, [k]: x }));
    setSrv({});
  };
  const money = (x) => x.replace(/[٠-٩]/g, (c) => "٠١٢٣٤٥٦٧٨٩".indexOf(c)).replace(/٫/g, ".").replace(/[^0-9.]/g, "").replace(/(\..*)\./g, "$1").replace(/(\.\d{3})\d+/, "$1");
  const save = useMutation(() => editInvoice(vm.inv.id, payload), {
    onSuccess: (d) => {
      onSaved(qc, vm.inv.id)(d);
      qc.invalidateQueries(["invoices"]);
      onClose();
      notify.success(tr("حُفظت التعديلات", "Changes saved"));
    },
    onError: (e) => {
      const r = e?.response?.data || {};
      if (r.errors) setSrv(r.errors);
      else notify.error(tr("تعذّر حفظ التعديلات", "Couldn't save the changes"), r.detail || tr("حاول مرة أخرى.", "Please try again."));
    },
  });
  const amt = parseFloat(v.invoice_amount) || 0;
  const disc = parseFloat(v.discount_value) || 0;
  const has = Object.keys(err).length > 0;
  return (
    <Win
      dir={dir}
      tr={tr}
      width={680}
      title={tr("تعديل الفاتورة", "Edit invoice")}
      onClose={onClose}
      busy={save.isLoading}
      foot={
        <>
          <Btn variant="ghost" onClick={onClose} disabled={save.isLoading}>
            {tr("إلغاء", "Cancel")}
          </Btn>
          <Btn loading={save.isLoading} disabled={has || !changes.length} onClick={() => save.mutate()}>
            {save.isLoading ? tr("جارٍ الحفظ…", "Saving…") : tr("حفظ", "Save")}
          </Btn>
        </>
      }
    >
      <div className="ivd-form">
        <TextIn id="ie-te" label={tr("العنوان بالإنجليزية", "English title")} required dir="ltr" value={v.invoice_title} onChange={set("invoice_title")} error={err.invoice_title} />
        <TextIn id="ie-ta" label={tr("العنوان بالعربية", "Arabic title")} dir="rtl" value={v.invoice_title_ar} onChange={set("invoice_title_ar")} />
        <DateInput ph={tr("يوم/شهر/سنة", "dd/mm/yyyy")} id="ie-d" label={tr("تاريخ الفاتورة", "Invoice date")} value={v.invoice_date} onChange={set("invoice_date")} error={err.invoice_date} />
        <DateInput ph={tr("يوم/شهر/سنة", "dd/mm/yyyy")} id="ie-due" label={tr("تاريخ الاستحقاق", "Due date")} value={v.due_date} onChange={set("due_date")} error={err.due_date} />
        <DateInput ph={tr("يوم/شهر/سنة", "dd/mm/yyyy")} id="ie-f" label={tr("بداية الفترة", "Period start")} value={v.from_date} onChange={set("from_date")} error={err.from_date} />
        <DateInput ph={tr("يوم/شهر/سنة", "dd/mm/yyyy")} id="ie-t" label={tr("نهاية الفترة", "Period end")} value={v.to_date} onChange={set("to_date")} error={err.to_date} />
        <TextIn id="ie-a" className="num" label={tr("المبلغ", "Amount")} required dir="ltr" inputMode="decimal" value={v.invoice_amount} onChange={(x) => set("invoice_amount")(money(x))} error={err.invoice_amount} />
        <TextIn id="ie-dc" className="num" label={tr("الخصم", "Discount")} hint={tr("اختياري", "Optional")} dir="ltr" inputMode="decimal" placeholder="0.000" value={v.discount_value} onChange={(x) => set("discount_value")(money(x))} error={err.discount_value} />
        <div className="ivd-net">
          <span>{tr("المبلغ المستحق بعد الخصم", "Amount due after discount")}</span>
          <Money v={Math.max(0, amt - disc)} en={en} className="ivd-net-v" />
        </div>
        <TextIn id="ie-de" area label={tr("الوصف بالإنجليزية", "English description")} dir="ltr" value={v.description} onChange={set("description")} />
        <TextIn id="ie-da" area label={tr("الوصف بالعربية", "Arabic description")} dir="rtl" value={v.description_ar} onChange={set("description_ar")} />
        {changes.length > 0 && (
          <div className="ivd-chg">
            <span className="mk-ovl">{tr(`تغييرات سيتم حفظها (${changes.length})`, `Changes to save (${changes.length})`)}</span>
            <ul className="num diff">
              {changes.map(([l, a, b], i) => (
                <li key={i}>
                  <span className="mut">{l}:</span> <s className="mut">{a}</s> <span className="arr">{dir === "rtl" ? "←" : "→"}</span> <b>{b}</b>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Win>
  );
}

function AlertBody({ tone, icon, children }) {
  return (
    <div className="ivd-alert">
      <span className={`ivd-alert-ic t-${tone}`} aria-hidden="true">
        <Ic d={icon} size={22} />
      </span>
      <div className="ivd-alert-b">{children}</div>
    </div>
  );
}

export function CancelModal({ vm, tr, dir, onClose }) {
  const qc = useQueryClient();
  const m = useMutation(() => cancelInvoiceNow(vm.inv.id, ""), {
    onSuccess: (d) => {
      onSaved(qc, vm.inv.id)(d);
      qc.invalidateQueries(["invoices"]);
      onClose();
      notify.success(tr("أُلغيت الفاتورة", "Invoice cancelled"), tr("عُكس القيد المحاسبي.", "Its accounting entry was reversed."));
    },
    onError: (e) => notify.error(tr("تعذّر إلغاء الفاتورة", "Couldn't cancel the invoice"), e?.response?.data?.detail || tr("حاول مرة أخرى.", "Please try again.")),
  });
  return (
    <Win
      dir={dir}
      tr={tr}
      width={480}
      title={tr(`إلغاء الفاتورة رقم ${vm.inv.no}؟`, `Cancel invoice ${vm.inv.no}?`)}
      onClose={onClose}
      busy={m.isLoading}
      foot={
        <>
          <Btn variant="ghost" onClick={onClose} disabled={m.isLoading}>
            {tr("تراجع", "Back")}
          </Btn>
          <Btn variant="danger" loading={m.isLoading} onClick={() => m.mutate()}>
            <Ic d={P.ban} size={18} />
            {tr("إلغاء الفاتورة", "Cancel invoice")}
          </Btn>
        </>
      }
    >
      <AlertBody tone="bad" icon={P.warn}>
        <p className="ivd-alert-lead">{tr("سيتم إلغاء الفاتورة ولن تظهر للمستأجر", "The invoice will be cancelled and the tenant won't see it")}</p>
        <ul className="ivd-bul">
          <li>{tr("سيُعكس القيد المحاسبي للفاتورة.", "Its accounting entry is reversed.")}</li>
          <li>{tr("لن تُحتسب الفاتورة ضمن رصيد المستأجر.", "It no longer counts in the tenant's balance.")}</li>
          <li>{tr("يمكن إعادة تفعيلها لاحقاً.", "You can reactivate it later.")}</li>
        </ul>
      </AlertBody>
    </Win>
  );
}

export function ReactivateModal({ vm, tr, en, dir, onClose }) {
  const qc = useQueryClient();
  const c = [...vm.events].reverse().find((e) => e.type === "cancelled");
  const m = useMutation(() => reactivateInvoice(vm.inv.id), {
    onSuccess: (d) => {
      onSaved(qc, vm.inv.id)(d);
      qc.invalidateQueries(["invoices"]);
      onClose();
      notify.success(tr("أُعيد تفعيل الفاتورة", "Invoice reactivated"));
    },
    onError: (e) => notify.error(tr("تعذّرت إعادة التفعيل", "Couldn't reactivate the invoice"), e?.response?.data?.detail || tr("حاول مرة أخرى.", "Please try again.")),
  });
  const who = c && c.actor ? (en ? c.actor.en : c.actor.ar) : null;
  return (
    <Win
      dir={dir}
      tr={tr}
      width={460}
      title={tr(`إعادة تفعيل الفاتورة رقم ${vm.inv.no}؟`, `Reactivate invoice ${vm.inv.no}?`)}
      onClose={onClose}
      busy={m.isLoading}
      foot={
        <>
          <Btn variant="ghost" onClick={onClose} disabled={m.isLoading}>
            {tr("تراجع", "Back")}
          </Btn>
          <Btn loading={m.isLoading} onClick={() => m.mutate()}>
            <Ic d={P.refresh} size={18} />
            {tr("إعادة التفعيل", "Reactivate")}
          </Btn>
        </>
      }
    >
      <AlertBody tone="acc" icon={P.refresh}>
        {c && (
          <p className="ivd-alert-lead num">
            {who ? tr(`ألغاها ${who} في ${fDT(c.at, en)}.`, `${who} cancelled it on ${fDT(c.at, en)}.`) : tr(`أُلغيت في ${fDT(c.at, en)}.`, `Cancelled on ${fDT(c.at, en)}.`)}
          </p>
        )}
        <p className="ivd-alert-sub">{tr("سيُعاد القيد المحاسبي وتعود الفاتورة إلى رصيد المستأجر.", "Its accounting entry is restored and it counts in the tenant's balance again.")}</p>
      </AlertBody>
    </Win>
  );
}

// WhatsApp reminder of everything the tenant owes on the caller's contracts
// (POST /api/tenants/<id>/remind/, once every 24 hours).
export function ReminderModal({ vm, tr, en, dir, onClose }) {
  const qc = useQueryClient();
  const { list, total } = unpaidForReminder(vm);
  const m = useMutation(() => remindTenant(vm.tenant.id), {
    onSuccess: () => {
      qc.invalidateQueries(["invoice", "page", String(vm.inv.id)]);
      qc.invalidateQueries(["tenants"]);
      onClose();
      notify.success(tr("أُرسل التذكير", "Reminder sent"), tr("يمكن إرسال التذكير التالي بعد 24 ساعة.", "You can send the next one after 24 hours."));
    },
    onError: (e) => {
      const d = e?.response?.data || {};
      if (d.code === "recently_sent") notify.info(tr("أُرسل تذكير مؤخراً", "A reminder went out recently"), tr("يمكنك إرسال تذكير آخر بعد 24 ساعة.", "You can send another after 24 hours."));
      else if (d.code === "nothing_to_send") notify.warning(tr("لم يُرسل التذكير", "Reminder not sent"), tr("لا يوجد عقد عليه مبلغ مستحق ويستقبل الإشعارات عبر واتساب.", "No contract has a balance and WhatsApp notifications."));
      else notify.error(tr("تعذّر إرسال التذكير", "Couldn't send the reminder"), tr("حاول مرة أخرى.", "Please try again."));
    },
  });
  const unitTxt = vm.contract.unit.split(en ? ", " : "، ")[0];
  return (
    <Win
      dir={dir}
      tr={tr}
      width={540}
      title={tr("إرسال تذكير", "Send a reminder")}
      onClose={onClose}
      busy={m.isLoading}
      foot={
        <>
          <Btn variant="ghost" onClick={onClose} disabled={m.isLoading}>
            {tr("إلغاء", "Cancel")}
          </Btn>
          <Btn loading={m.isLoading} onClick={() => m.mutate()}>
            <Ic d={P.bell} size={18} />
            {tr("إرسال التذكير", "Send reminder")}
          </Btn>
        </>
      }
    >
      <div className="rem">
        <div className="rem-ch">
          <span className="rem-l">{tr("القناة", "Channel")}</span>
          <span className="rem-to">
            <WaMark size={16} />
            {tr("واتساب إلى", "WhatsApp to")} <Ltr>{vm.contract.notifyMobile || vm.tenant.mobile}</Ltr>
            {vm.contract.notifyCode === "wap" && <span>{tr("(طريقة الإشعار في العقد)", "(the contract's notification method)")}</span>}
          </span>
        </div>
        <div className="chat">
          <div className="bubble">
            <p>{tr(`عزيزي ${vm.tenant.name}،`, `Dear ${vm.tenant.name},`)}</p>
            <p className="num">
              {en ? (
                <>
                  This is a reminder of a balance of <b>{moneyText(total, true)}</b> on {unitTxt} — {vm.contract.property}, for {list.length} {list.length === 1 ? "invoice" : "invoices"}.
                </>
              ) : (
                <>
                  نذكّركم بوجود رصيد مستحق بقيمة <b>{moneyText(total, false)}</b> على {unitTxt} — {vm.contract.property}، ويشمل {countAr(list.length, "فاتورة واحدة", "فاتورتين", "فواتير", "فاتورة")}.
                </>
              )}
            </p>
            {vm.checkoutUrl && (
              <p>
                {tr("للدفع:", "To pay:")} <Ltr className="lnkc">{vm.checkoutUrl.replace(/^https?:\/\//, "")}</Ltr>
              </p>
            )}
            <p className="mut">{brandName(en)}</p>
            <span className="bubble-t num">{fTime(new Date(), en)}</span>
          </div>
        </div>
        <div className="rem-note">
          <div className="rem-note-h">
            <Ic d={P.info} size={16} />
            {tr("يشمل التذكير كامل الرصيد المستحق على المستأجر", "The reminder covers everything the tenant owes")}
          </div>
          <ul>
            {list.map((u) => (
              <li key={u.id} className="rw">
                <span>
                  {u.title}{" "}
                  <small className="num mut">
                    · <Ltr>{u.id}</Ltr>
                    {u.cur && tr(" · هذه الفاتورة", " · this invoice")}
                  </small>
                </span>
                <Money v={u.amount} en={en} className="b" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Win>
  );
}

// ---------- Receipt ----------
// Printed and exported receipts always use the light Warba colours
// (.rcpt-light in invoice-details.css resets the dark-mode overrides).

function printReceipt(el) {
  if (!el) return;
  el.classList.add("ivd-printable", "rcpt-light");
  document.body.classList.add("ivd-printing");
  setTimeout(() => {
    window.print();
    el.classList.remove("ivd-printable", "rcpt-light");
    document.body.classList.remove("ivd-printing");
  }, 30);
}

async function downloadReceipt(el, name) {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import("html2canvas"), import("jspdf")]);
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  const wrap = document.createElement("div");
  wrap.className = "mki ivd ivd-pdf-wrap rcpt-light";
  wrap.setAttribute("data-theme", "light");
  wrap.dir = el.closest("[dir]")?.getAttribute("dir") || "ltr";
  wrap.appendChild(el.cloneNode(true));
  document.body.appendChild(wrap);
  try {
    const cv = await html2canvas(wrap.firstChild, { scale: 2, backgroundColor: "#ffffff", useCORS: true });
    const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
    const mx = 16,
      my = 16,
      pw = 210 - mx * 2,
      ph = 297 - my * 2;
    const per = cv.width / pw;
    const slice = Math.floor(ph * per);
    for (let y = 0, i = 0; y < cv.height; y += slice, i++) {
      const h = Math.min(slice, cv.height - y);
      const part = document.createElement("canvas");
      part.width = cv.width;
      part.height = h;
      part.getContext("2d").drawImage(cv, 0, y, cv.width, h, 0, 0, cv.width, h);
      if (i) pdf.addPage();
      pdf.addImage(part.toDataURL("image/jpeg", 0.95), "JPEG", mx, my, pw, h / per);
    }
    pdf.save(`${name}.pdf`);
  } finally {
    wrap.remove();
  }
}

const REF = { transaction_id: ["رقم العملية", "Transaction ID"], reference_id: ["الرقم المرجعي", "Reference ID"], bank_reference: ["مرجع البنك", "Bank reference"], authorization_id: ["رقم التفويض", "Authorization ID"], reference_token: ["رمز الدفع", "Payment token"] };
const shortRef = (s) => (s.length > 14 ? `${s.slice(0, 8)}…${s.slice(-4)}` : s);

function ReceiptBody({ vm, tr, en, innerRef }) {
  const p = vm.payment;
  const lines = [{ ...vm.inv, alloc: p.share, place: `${vm.contract.property} · ${vm.contract.unit}`, contract: vm.contract.id }, ...p.others];
  const groups = [];
  lines.forEach((l) => {
    let g = groups.find((x) => x.no === l.contract);
    if (!g) groups.push((g = { no: l.contract, place: l.place, items: [] }));
    g.items.push(l);
  });
  const multi = groups.length > 1;
  const cols = [tr("رقم الفاتورة", "Invoice #"), tr("الفاتورة", "Invoice"), tr("تاريخ الفاتورة", "Invoice date"), tr("الفترة", "Period"), tr("تاريخ الاستحقاق", "Due date"), tr("المبلغ (د.ك)", "Amount (KD)")];
  const d = (x) => (x ? <Ltr>{`${String(x.getDate()).padStart(2, "0")}/${String(x.getMonth() + 1).padStart(2, "0")}/${x.getFullYear()}`}</Ltr> : "—");
  const fig = (v) => <Money v={v} en={en} className="b" />;
  return (
    <div className="rcpt" ref={innerRef}>
      <div className="rcpt-h">
        <img className="rcpt-logo" src={logoColor(en)} alt={brandName(en)} />
        <span className="rcpt-st">
          <Ic d={P.check} size={18} />
          {tr("مدفوع", "Paid")}
        </span>
      </div>
      <div className="rcpt-amt">
        <span className="mk-ovl">{tr("المبلغ المدفوع", "Amount paid")}</span>
        <Money v={p.total} en={en} className="rcpt-total" />
        <div className="rcpt-line num">
          <span>
            {tr("إيصال الدفع رقم", "Payment receipt")} <Ltr>{p.no}</Ltr>
          </span>
          <i aria-hidden="true" />
          <span>
            {d(p.at)} - {fTime(p.at, en)}
          </span>
          <i aria-hidden="true" />
          <span className="rcpt-pm">
            <PayMark mark={p.method.mark} />
            {p.method.txt}
          </span>
        </div>
        <span className="rcpt-ten">
          <Ic d={P.user} size={15} />
          {vm.tenant.name}
        </span>
      </div>
      {(p.gateway || p.refs.length > 0) && (
        <div>
          <div className="mk-ovl rcpt-gl">{tr("بيانات الدفع", "Payment details")}</div>
          <div className="rcpt-meta">
            {p.gateway && (
              <div>
                <small>{tr("بوابة الدفع", "Gateway")}</small>
                <b>{p.gateway}</b>
              </div>
            )}
            {p.refs.map(([k, val]) => (
              <div key={k}>
                <small>{tr(...REF[k])}</small>
                <b>
                  <Ltr>{k === "reference_token" ? shortRef(val) : val}</Ltr>
                </b>
              </div>
            ))}
          </div>
        </div>
      )}
      <div>
        <div className="mk-ovl rcpt-gl num">
          {tr("الفواتير المسددة", "Invoices paid")} · {en ? `${lines.length} ${lines.length === 1 ? "invoice" : "invoices"}` : countAr(lines.length, "فاتورة واحدة", "فاتورتان", "فواتير", "فاتورة")}
          {multi && ` · ${en ? `${groups.length} contracts` : countAr(groups.length, "عقد واحد", "عقدان", "عقود", "عقداً")}`}
        </div>
        <div className="rcpt-groups">
          {groups.map((g) => {
            const sub = g.items.reduce((s, x) => s + (x.alloc || 0), 0);
            return (
              <section key={g.no} className="rcpt-cg">
                <div className="rcpt-gh">
                  <span className="rcpt-gi" aria-hidden="true">
                    <Ic d={P.building} size={15} />
                  </span>
                  <span className="rcpt-gt">
                    <b>{g.place}</b>
                    <small className="num">
                      {tr("عقد", "Contract")} <Ltr>{g.no}</Ltr>
                    </small>
                  </span>
                </div>
                <table className="rct">
                  <thead>
                    <tr>
                      {cols.map((c, i) => (
                        <th key={i} className={i === 5 ? "amt-c" : undefined}>
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {g.items.map((l) => (
                      <tr key={l.id}>
                        <td className="num" data-l={cols[0]}>
                          <Ltr>{l.id}</Ltr>
                        </td>
                        <td className="rct-it" data-l={cols[1]}>
                          <span>
                            <b>{l.title}</b>
                            {l.type && <Tag>{l.type}</Tag>}
                            {l.desc && <small>{l.desc}</small>}
                          </span>
                        </td>
                        <td className="num" data-l={cols[2]}>
                          {d(l.date)}
                        </td>
                        <td className="num" data-l={cols[3]}>
                          {d(l.from)} – {d(l.to)}
                        </td>
                        <td className="num" data-l={cols[4]}>
                          {d(l.due)}
                        </td>
                        <td data-l={cols[5]} className="amt-c num">
                          <b dir="ltr">{fmtKD(l.alloc || 0)}</b>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  {multi && (
                    <tfoot>
                      <tr className="rct-sub">
                        <td colSpan={5}>
                          <b>{tr("المجموع الفرعي", "Subtotal")}</b>
                        </td>
                        <td className="amt-c num" data-l={tr("المجموع الفرعي", "Subtotal")}>
                          {fig(sub)}
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </section>
            );
          })}
        </div>
      </div>
      <div className="rcpt-tot">
        <b>{tr("الإجمالي", "Total")}</b>
        <Money v={p.total} en={en} className="rcpt-tot-v" />
      </div>
    </div>
  );
}

export function ReceiptModal({ vm, tr, en, dir, onClose, auto }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const name = `${en ? "payment-receipt" : "إيصال-الدفع"}-${vm.payment.no}`;
  const download = async () => {
    setBusy(true);
    try {
      await downloadReceipt(ref.current, name);
      notify.success(tr("تم تحميل الإيصال", "Receipt downloaded"));
    } catch (e) {
      notify.error(tr("تعذّر تجهيز الملف، حاول مرة أخرى", "Couldn't make the file, please try again"));
    } finally {
      setBusy(false);
    }
  };
  React.useEffect(() => {
    if (!auto) return undefined;
    const t = setTimeout(() => {
      if (auto === "print") printReceipt(ref.current);
      if (auto === "download") download();
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto]);
  return (
    <Win
      dir={dir}
      tr={tr}
      width={920}
      title={tr(`إيصال الدفع رقم ${vm.payment.no}`, `Payment receipt ${vm.payment.no}`)}
      onClose={onClose}
      className="ivd-rcm"
      head={
        <>
          <button type="button" className="ib2 sm" onClick={download} disabled={busy} aria-busy={busy || undefined} aria-label={tr("تحميل الإيصال", "Download receipt")} title={tr("تحميل الإيصال", "Download receipt")}>
            {busy ? <span className="mk-spin" aria-hidden="true" /> : <Ic d={P.download} size={16} />}
          </button>
          <Btn variant="outline" size="sm" onClick={() => printReceipt(ref.current)}>
            <Ic d={P.print} size={16} />
            {tr("طباعة", "Print")}
          </Btn>
        </>
      }
    >
      <ReceiptBody vm={vm} tr={tr} en={en} innerRef={ref} />
    </Win>
  );
}
