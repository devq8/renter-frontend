// Windows of the Invoice details page (design inv/modals.jsx): edit, cancel,
// reactivate, send a reminder, and the payment receipt (print / PDF).
import React, { useMemo, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button, Modal } from "../../auth/flow/ds";
import { DateField, TextField } from "../../../utils/form/wf";
import { notify } from "../../../utils/toast/notify";
import { cancelInvoiceNow, editInvoice, reactivateInvoice } from "../../../utils/api/invoices";
import { remindTenant } from "../../../utils/api/tenants";
import { kd, useClosing } from "../../payments/parts";
import { ChannelMark, Icon, Ltr, Money, PayMark, Tag } from "./parts";
import { countAr, editChanges, editPayload, editValues, fDT, fTime, unpaidForReminder, validateEdit } from "./model";
import WarbaLogoEn from "../../../assets/warba/logos/logo-en-color-h.png";
import WarbaLogoAr from "../../../assets/warba/logos/logo-ar-color-h.png";

function Win({ mode, dir, tr, title, width = 560, onClose: done, busy, footer, children }) {
  const [closing, onClose] = useClosing(done);
  return (
    <div className={`pay-modal ivd-m is-${mode}${mode === "phone" ? " bsheet-w" : ""}${closing ? " is-closing" : ""}`} dir={dir}>
      <Modal open dir={dir} width={width} onClose={busy ? undefined : onClose} closeLabel={tr("إغلاق", "Close")} title={<span className="brand">{title}</span>} footer={footer(onClose)}>
        {children}
      </Modal>
    </div>
  );
}

const onSaved = (qc, id) => (data) => qc.setQueryData(["invoice", "page", String(id)], data);

export function EditModal({ data, vm, tr, en, dir, mode, onClose }) {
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
  const unit = tr("د.ك", "KD");
  const has = Object.keys(err).length > 0;
  const pair = (a, b) => (dir === "rtl" ? [b, a] : [a, b]);
  return (
    <Win
      mode={mode}
      dir={dir}
      tr={tr}
      width={680}
      title={tr("تعديل الفاتورة", "Edit invoice")}
      onClose={onClose}
      busy={save.isLoading}
      footer={(close) => (
        <>
          <Button variant="ghost" onClick={close} disabled={save.isLoading}>
            {tr("إلغاء", "Cancel")}
          </Button>
          <Button loading={save.isLoading} disabled={has || !changes.length || save.isLoading} onClick={() => save.mutate()}>
            {save.isLoading ? tr("جارٍ الحفظ…", "Saving…") : tr("حفظ", "Save")}
          </Button>
        </>
      )}
    >
      <div className="form">
        {pair(
          <TextField key="te" id="ie-te" label={tr("العنوان بالإنجليزية", "English title")} value={v.invoice_title} onChange={set("invoice_title")} error={err.invoice_title} ltr />,
          <TextField key="ta" id="ie-ta" label={tr("العنوان بالعربية", "Arabic title")} value={v.invoice_title_ar} onChange={set("invoice_title_ar")} rtl />,
        )}
        <DateField id="ie-d" label={tr("تاريخ الفاتورة", "Invoice date")} value={v.invoice_date} onChange={set("invoice_date")} error={err.invoice_date} />
        <DateField id="ie-due" label={tr("تاريخ الاستحقاق", "Due date")} value={v.due_date} onChange={set("due_date")} error={err.due_date} />
        <DateField id="ie-f" label={tr("بداية الفترة", "Period start")} value={v.from_date} onChange={set("from_date")} error={err.from_date} />
        <DateField id="ie-t" label={tr("نهاية الفترة", "Period end")} value={v.to_date} onChange={set("to_date")} error={err.to_date} />
        <TextField id="ie-a" label={tr("المبلغ", "Amount")} required inputMode="decimal" value={v.invoice_amount} onChange={(x) => set("invoice_amount")(money(x))} error={err.invoice_amount} ltr />
        <TextField id="ie-dc" label={tr("الخصم", "Discount")} hint={tr("اختياري", "Optional")} inputMode="decimal" placeholder="0.000" value={v.discount_value} onChange={(x) => set("discount_value")(money(x))} error={err.discount_value} ltr />
        <div className="net" style={{ gridColumn: "1 / -1" }}>
          <span>{tr("المبلغ المستحق بعد الخصم", "Amount due after discount")}</span>
          <Money v={Math.max(0, amt - disc)} size={20} weight={800} unit={unit} style={{ color: "var(--text-strong)" }} />
        </div>
        {pair(
          <TextField key="de" id="ie-de" label={tr("الوصف بالإنجليزية", "English description")} value={v.description} onChange={set("description")} ltr />,
          <TextField key="da" id="ie-da" label={tr("الوصف بالعربية", "Arabic description")} value={v.description_ar} onChange={set("description_ar")} rtl />,
        )}
        {changes.length > 0 && (
          <div className="chg" style={{ gridColumn: "1 / -1" }}>
            <div className="grp-l" style={{ margin: "0 0 8px" }}>
              {tr(`تغييرات سيتم حفظها (${changes.length})`, `Changes to save (${changes.length})`)}
            </div>
            <ul className="diff">
              {changes.map(([l, a, b], i) => (
                <li key={i}>
                  <span className="muted">{l}:</span> <s>{a}</s> <span className="arr">{dir === "rtl" ? "←" : "→"}</span> <b>{b}</b>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Win>
  );
}

export function CancelModal({ vm, tr, dir, mode, onClose }) {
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
      mode={mode}
      dir={dir}
      tr={tr}
      width={480}
      title={tr(`إلغاء الفاتورة رقم ${vm.inv.no}؟`, `Cancel invoice ${vm.inv.no}?`)}
      onClose={onClose}
      busy={m.isLoading}
      footer={(close) => (
        <>
          <Button variant="ghost" onClick={close} disabled={m.isLoading}>
            {tr("تراجع", "Back")}
          </Button>
          <Button variant="danger" loading={m.isLoading} onClick={() => m.mutate()}>
            <Icon name="Ban" size={18} />
            {tr("إلغاء الفاتورة", "Cancel invoice")}
          </Button>
        </>
      )}
    >
      <div className="alert-b">
        <span className="alert-ic err">
          <Icon name="Warning" size={24} />
        </span>
        <div>
          <p className="alert-lead">{tr("سيتم إلغاء الفاتورة ولن تظهر للمستأجر", "The invoice will be cancelled and the tenant won't see it")}</p>
          <ul className="bul">
            <li>{tr("سيُعكس القيد المحاسبي للفاتورة.", "Its accounting entry is reversed.")}</li>
            <li>{tr("لن تُحتسب الفاتورة ضمن رصيد المستأجر.", "It no longer counts in the tenant's balance.")}</li>
            <li>{tr("يمكن إعادة تفعيلها لاحقاً.", "You can reactivate it later.")}</li>
          </ul>
        </div>
      </div>
    </Win>
  );
}

export function ReactivateModal({ vm, tr, en, dir, mode, onClose }) {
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
      mode={mode}
      dir={dir}
      tr={tr}
      width={460}
      title={tr(`إعادة تفعيل الفاتورة رقم ${vm.inv.no}؟`, `Reactivate invoice ${vm.inv.no}?`)}
      onClose={onClose}
      busy={m.isLoading}
      footer={(close) => (
        <>
          <Button variant="ghost" onClick={close} disabled={m.isLoading}>
            {tr("تراجع", "Back")}
          </Button>
          <Button loading={m.isLoading} onClick={() => m.mutate()}>
            <Icon name="Refresh" size={18} />
            {tr("إعادة التفعيل", "Reactivate")}
          </Button>
        </>
      )}
    >
      <div className="alert-b">
        <span className="alert-ic acc">
          <Icon name="Refresh" size={22} />
        </span>
        <div>
          {c && (
            <p className="alert-lead">
              {who ? tr(`ألغاها ${who} في ${fDT(c.at, en)}.`, `${who} cancelled it on ${fDT(c.at, en)}.`) : tr(`أُلغيت في ${fDT(c.at, en)}.`, `Cancelled on ${fDT(c.at, en)}.`)}
            </p>
          )}
          <p className="muted" style={{ margin: 0 }}>
            {tr("سيُعاد القيد المحاسبي وتعود الفاتورة إلى رصيد المستأجر.", "Its accounting entry is restored and it counts in the tenant's balance again.")}
          </p>
        </div>
      </div>
    </Win>
  );
}

// WhatsApp reminder of everything the tenant owes on the caller's contracts
// (POST /api/tenants/<id>/remind/, once every 24 hours).
export function ReminderModal({ vm, tr, en, dir, mode, onClose }) {
  const qc = useQueryClient();
  const { list, total } = unpaidForReminder(vm);
  const unit = tr("د.ك", "KD");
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
      mode={mode}
      dir={dir}
      tr={tr}
      width={540}
      title={tr("إرسال تذكير", "Send a reminder")}
      onClose={onClose}
      busy={m.isLoading}
      footer={(close) => (
        <>
          <Button variant="ghost" onClick={close} disabled={m.isLoading}>
            {tr("إلغاء", "Cancel")}
          </Button>
          <Button loading={m.isLoading} onClick={() => m.mutate()}>
            <Icon name="Notifications" size={18} />
            {tr("إرسال التذكير", "Send reminder")}
          </Button>
        </>
      )}
    >
      <div className="rem">
        <div className="rem-ch">
          <span className="flabel">{tr("القناة", "Channel")}</span>
          <span className="rem-to">
            <ChannelMark id="whatsapp" size={16} />
            {tr("واتساب إلى", "WhatsApp to")} <Ltr>{vm.contract.notifyMobile || vm.tenant.mobile}</Ltr>
            {vm.contract.notifyCode === "wap" && <small>{tr("(طريقة الإشعار في العقد)", "(the contract's notification method)")}</small>}
          </span>
        </div>
        <div className="chat">
          <div className="bubble">
            <p>{tr(`عزيزي ${vm.tenant.name}،`, `Dear ${vm.tenant.name},`)}</p>
            <p>
              {en ? (
                <>
                  This is a reminder of a balance of <b className="num">{kd(total)} KD</b> on {unitTxt} — {vm.contract.property}, for {list.length} {list.length === 1 ? "invoice" : "invoices"}.
                </>
              ) : (
                <>
                  نذكّركم بوجود رصيد مستحق بقيمة <b className="num">{kd(total)} د.ك</b> على {unitTxt} — {vm.contract.property}، ويشمل {countAr(list.length, "فاتورة واحدة", "فاتورتين", "فواتير", "فاتورة")}.
                </>
              )}
            </p>
            {vm.checkoutUrl && (
              <p>
                {tr("للدفع:", "To pay:")} <Ltr style={{ color: "var(--text-link)" }}>{vm.checkoutUrl.replace(/^https?:\/\//, "")}</Ltr>
              </p>
            )}
            <p className="muted">{tr("وربة المتحدة العقارية", "Warba United Co.")}</p>
            <span className="bubble-t">{fTime(new Date(), en)}</span>
          </div>
        </div>
        <div className="rem-note">
          <div className="rem-note-h">
            <Icon name="InformationCircle" size={16} />
            {tr("يشمل التذكير كامل الرصيد المستحق على المستأجر", "The reminder covers everything the tenant owes")}
          </div>
          <ul>
            {list.map((u) => (
              <li key={u.id}>
                <span>
                  {u.title}{" "}
                  <small className="muted">
                    · <Ltr>{u.id}</Ltr>
                    {u.cur && tr(" · هذه الفاتورة", " · this invoice")}
                  </small>
                </span>
                <Money v={u.amount} unit={unit} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Win>
  );
}

// ---------- Receipt ----------

function printReceipt(el) {
  if (!el) return;
  el.classList.add("ivd-printable");
  document.body.classList.add("ivd-printing");
  setTimeout(() => {
    window.print();
    el.classList.remove("ivd-printable");
    document.body.classList.remove("ivd-printing");
  }, 30);
}

async function downloadReceipt(el, name) {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import("html2canvas"), import("jspdf")]);
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  const wrap = document.createElement("div");
  wrap.className = "ivd ivd-pdf-wrap";
  wrap.dir = el.closest("[dir]")?.getAttribute("dir") || "ltr";
  wrap.appendChild(el.cloneNode(true));
  document.body.appendChild(wrap);
  try {
    const cv = await html2canvas(wrap.firstChild, { scale: 2, backgroundColor: "#ffffff", useCORS: true });
    const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
    const mx = 16, my = 16, pw = 210 - mx * 2, ph = 297 - my * 2;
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

function ReceiptBody({ vm, tr, en, innerRef }) {
  const p = vm.payment;
  const unit = tr("د.ك", "KD");
  const lines = [{ ...vm.inv, alloc: p.share, place: `${vm.contract.property} · ${vm.contract.unit}`, contract: vm.contract.id }, ...p.others];
  const groups = [];
  lines.forEach((l) => {
    let g = groups.find((x) => x.no === l.contract);
    if (!g) groups.push((g = { no: l.contract, place: l.place, items: [] }));
    g.items.push(l);
  });
  const multi = groups.length > 1;
  const REF = { transaction_id: ["رقم العملية", "Transaction ID"], reference_id: ["الرقم المرجعي", "Reference ID"], bank_reference: ["مرجع البنك", "Bank reference"], authorization_id: ["رقم التفويض", "Authorization ID"], reference_token: ["رمز الدفع", "Payment token"] };
  const short = (s) => (s.length > 14 ? `${s.slice(0, 8)}…${s.slice(-4)}` : s);
  const cols = [tr("رقم الفاتورة", "Invoice #"), tr("الفاتورة", "Invoice"), tr("تاريخ الفاتورة", "Invoice date"), tr("الفترة", "Period"), tr("تاريخ الاستحقاق", "Due date"), tr("المبلغ (د.ك)", "Amount (KD)")];
  const d = (x) => (x ? <Ltr>{`${String(x.getDate()).padStart(2, "0")}/${String(x.getMonth() + 1).padStart(2, "0")}/${x.getFullYear()}`}</Ltr> : "—");
  return (
    <div className="rcpt" ref={innerRef}>
      <div className="rcpt-h">
        <img src={en ? WarbaLogoEn : WarbaLogoAr} alt={tr("وربة المتحدة العقارية", "Warba United Co.")} style={{ height: 40, width: "auto" }} />
        <span className="rcpt-st">
          <Icon name="CheckmarkCircle" size={22} />
          {tr("مدفوع", "Paid")}
        </span>
      </div>
      <div className="rcpt-amt">
        <span className="ov">{tr("المبلغ المدفوع", "Amount paid")}</span>
        <Money v={p.total} size={36} weight={900} unitSize={16} unit={unit} style={{ color: "var(--text-strong)", letterSpacing: "-0.02em" }} />
        <div className="rcpt-line">
          <span>
            {tr("إيصال الدفع رقم", "Payment receipt")} <Ltr>{p.no}</Ltr>
          </span>
          <i />
          <span>
            {d(p.at)} - {fTime(p.at, en)}
          </span>
          <i />
          <span className="rcpt-pm">
            <PayMark mark={p.method.mark} />
            {p.method.txt}
          </span>
        </div>
        <div className="rcpt-ten">
          <Icon name="Person" size={15} />
          <span>{vm.tenant.name}</span>
        </div>
      </div>
      {(p.gateway || p.refs.length > 0) && (
        <div className="rcpt-sec">
          <div className="rcpt-st2">{tr("بيانات الدفع", "Payment details")}</div>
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
                  <Ltr>{k === "reference_token" ? short(val) : val}</Ltr>
                </b>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="rcpt-st2 rcpt-st-gap">
        {tr("الفواتير المسددة", "Invoices paid")} · {en ? `${lines.length} ${lines.length === 1 ? "invoice" : "invoices"}` : countAr(lines.length, "فاتورة واحدة", "فاتورتان", "فواتير", "فاتورة")}
        {multi && ` · ${en ? `${groups.length} contracts` : countAr(groups.length, "عقد واحد", "عقدان", "عقود", "عقداً")}`}
      </div>
      {groups.map((g) => {
        const sub = g.items.reduce((s, x) => s + (x.alloc || 0), 0);
        return (
          <section key={g.no} className="rcpt-cg">
            <div className="rcpt-gh">
              <span className="rcpt-gi">
                <Icon name="Business" size={15} />
              </span>
              <span className="rcpt-gt">
                <b>{g.place}</b>
                <small>
                  {tr("عقد", "Contract")} <Ltr>{g.no}</Ltr>
                </small>
              </span>
            </div>
            <div className="rcpt-tw">
              <table className="rcpt-t">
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
                      <td data-l={cols[0]}>
                        <Ltr>{l.id}</Ltr>
                      </td>
                      <td data-l={cols[1]}>
                        <span className="rcpt-it">
                          <span className="iv">
                            <b>{l.title}</b>
                            {l.type && <Tag>{l.type}</Tag>}
                          </span>
                          {l.desc && <small>{l.desc}</small>}
                        </span>
                      </td>
                      <td data-l={cols[2]}>{d(l.date)}</td>
                      <td data-l={cols[3]}>
                        {d(l.from)} – {d(l.to)}
                      </td>
                      <td data-l={cols[4]}>{d(l.due)}</td>
                      <td data-l={cols[5]} className="amt-c">
                        <Money v={l.alloc || 0} weight={700} noUnit />
                      </td>
                    </tr>
                  ))}
                </tbody>
                {multi && (
                  <tfoot>
                    <tr className="rcpt-sub">
                      <td colSpan={5}>
                        <b>{tr("المجموع الفرعي", "Subtotal")}</b>
                      </td>
                      <td className="amt-c">
                        <Money v={sub} weight={900} noUnit style={{ color: "var(--text-strong)" }} />
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </section>
        );
      })}
      <div className="rcpt-tot">
        <b>{tr("الإجمالي", "Total")}</b>
        <Money v={p.total} size={18} weight={900} unit={unit} style={{ color: "var(--text-strong)" }} />
      </div>
    </div>
  );
}

export function ReceiptModal({ vm, tr, en, dir, mode, onClose, auto }) {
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
      mode={mode}
      dir={dir}
      tr={tr}
      width={920}
      title={tr(`إيصال الدفع رقم ${vm.payment.no}`, `Payment receipt ${vm.payment.no}`)}
      onClose={onClose}
      footer={() => (
        <>
          <button type="button" className="ivd-ib" onClick={download} disabled={busy} aria-label={tr("تحميل الإيصال", "Download receipt")} title={tr("تحميل الإيصال", "Download receipt")}>
            <Icon name="CloudDownload" size={20} />
          </button>
          <Button onClick={() => printReceipt(ref.current)}>
            <Icon name="Print" size={18} />
            {tr("طباعة", "Print")}
          </Button>
        </>
      )}
    >
      <ReceiptBody vm={vm} tr={tr} en={en} innerRef={ref} />
    </Win>
  );
}

