// Bank transfers (part 2 of the Payments page), ported from the design's
// TransfersPanel, TransferModal and BankModal (pay/app.jsx). A transfer is a
// MyFatoorah deposit of an owner's share to their bank (backend
// rentals/supplier_transfers.py). A company can run several owners'
// properties, so the bank account window lists every owner's account and the
// transfers table names the account (instead of the design's single account).
// Warba design: PaymentsBody.dc.html (view=transfers, modal=transfer / bank).
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Modal } from "../auth/flow/ds";
import { getPaymentTransfer, getPaymentTransfers } from "../../utils/api/payment";
import brand from "../../config/brand";
import { buildRow, buildTransfer } from "./model";
import { Amt, Btn, DIcon, Icon, Money, Note, Pill, Spin, kd, useClosing } from "./parts";
import { Fact } from "./PaymentModal";
import { WTable } from "./table";

const PAGE_SIZE = 20;

// The DS Tabs (underline) in the card header.
export function Tabs({ items, active, onSelect, label }) {
  return (
    <div role="tablist" aria-label={label} className="ds-tabs">
      {items.map((it) => {
        const on = it.key === active;
        return (
          <button key={it.key} type="button" role="tab" aria-selected={on} className={`ds-tab${on ? " on" : ""}`} onClick={() => onSelect(it.key)}>
            {it.label}
            {it.count != null && <span className="ds-tab-n num">{it.count}</span>}
            <span className="ds-tab-u" aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}

const TransferBadge = ({ tr }) => <Pill tone="success">{tr("تم التحويل", "Transferred")}</Pill>;

// Filtered by property / unit: its part, and the whole transfer under it.
function TrfAmount({ t, unit, tr }) {
  if (!t.part) return <Amt txt={kd(t.amount)} unit={unit} />;
  return (
    <span className="stack trf-part">
      <Amt txt={kd(t.amount)} unit={unit} />
      <small className="num">{tr(`من ${t.totalTxt}`, `of ${t.totalTxt}`)}</small>
    </span>
  );
}

// Where online payments go, under the tab's title.
function accountsLine(accounts, tr, en) {
  if (!accounts) return "";
  if (!accounts.length) return tr("لم يتم ربط حساب بنكي بعد", "No bank account linked yet");
  if (accounts.some((a) => a.status === "pending")) return tr("حساب بنكي قيد المراجعة", "A bank account is under review");
  if (accounts.length === 1) {
    const a = accounts[0];
    return (
      <>
        {tr("تُحوَّل المدفوعات الإلكترونية يومياً إلى حسابك في ", "Online payments are transferred daily to your account at ")}
        {a.bank} {a.last4 && <span className="ltr num">•••• {a.last4}</span>}
      </>
    );
  }
  return tr(
    `تُحوَّل المدفوعات الإلكترونية يومياً إلى حسابات الملاك (${accounts.length})`,
    `Online payments are transferred daily to the owners' accounts (${accounts.length})`,
  );
}

export function TransfersPanel({ tr, en, dir, mode, accounts, onOpen, place = {}, placeFields }) {
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const [sort, setSort] = useState({ key: "date", dir: "desc" });
  useEffect(() => {
    const t = setTimeout(() => setTerm(q.trim()), 350);
    return () => clearTimeout(t);
  }, [q]);
  const query = { q: term, ordering: sort.dir === "asc" ? "deposit_date" : undefined, property: place.property || undefined, unit: place.unit || undefined };
  const placed = !!(place.property || place.unit);
  const listQ = useInfiniteQuery(
    ["payments", "transfers", query],
    ({ pageParam = 1 }) => getPaymentTransfers({ ...query, page: pageParam, pageSize: PAGE_SIZE }),
    { getNextPageParam: (last, all) => (last?.next ? all.length + 1 : undefined), keepPreviousData: true },
  );
  const rows = useMemo(() => (listQ.data?.pages || []).flatMap((p) => p?.results || []).map((x) => buildTransfer(x, en)), [listQ.data, en]);
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = listQ;
  const [sent, setSent] = useState(null);
  useEffect(() => {
    if (!sent || !hasNextPage || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver((es) => es[0].isIntersecting && !isFetchingNextPage && fetchNextPage(), { rootMargin: "80px" });
    io.observe(sent);
    return () => io.disconnect();
  }, [sent, hasNextPage, isFetchingNextPage, fetchNextPage, rows.length]);

  const tablet = mode === "tablet";
  const unit = tr("د.ك", "KD");
  const cols = [
    {
      key: "ref",
      search: { ph: tr("رقم التحويل", "Transfer number"), text: true },
      header: tr("التحويل", "Transfer"),
      nowrap: true,
      w: 150,
      render: (t) => (
        <bdi dir="ltr" className="num strong big">
          {t.reference}
        </bdi>
      ),
    },
    { key: "date", sort: true, header: tr("تاريخ التحويل", "Transfer date"), nowrap: true, w: 150, render: (t) => <span className="num strong-n">{t.dateTxt}</span> },
    {
      key: "n",
      header: tr("المدفوعات", "Payments"),
      nowrap: true,
      pop: placeFields ? { active: placed, content: placeFields } : undefined,
      render: (t) => <span className="num strong-n">{t.paymentsTxt}</span>,
    },
    ...(tablet
      ? []
      : [
          {
            key: "acct",
            header: tr("الحساب", "Account"),
            render: (t) => (
              <div className="stack">
                <span className="ell">{t.holder || "—"}</span>
                {t.last4 && <small className="ltr num">•••• {t.last4}</small>}
              </div>
            ),
          },
        ]),
    { key: "amt", header: tr("المبلغ", "Amount"), align: "end", nowrap: true, w: 140, render: (t) => <TrfAmount t={t} unit={unit} tr={tr} /> },
    { key: "st", header: tr("الحالة", "Status"), nowrap: true, w: 140, render: () => <TransferBadge tr={tr} /> },
  ];

  let body;
  if (listQ.isError) {
    body = (
      <div className="py-pad">
        <Note tone="danger" title={tr("تعذّر تحميل التحويلات", "We couldn't load transfers")} action={
          <button type="button" className="lnk" onClick={() => listQ.refetch()}>
            {tr("حاول مرة أخرى", "Try again")}
          </button>
        } />
      </div>
    );
  } else if (listQ.isLoading) {
    body = (
      <div className="mk-inf" role="status">
        <Spin />
        {tr("جارٍ تحميل التحويلات…", "Loading transfers…")}
      </div>
    );
  } else if (!rows.length) {
    body = (
      <div className="empty">
        <span className="empty-ic">
          <DIcon name="bank" size={24} />
        </span>
        <b className="hd">{term || placed ? tr("لا توجد تحويلات مطابقة", "No transfers match these filters") : tr("لا توجد تحويلات بعد", "No transfers yet")}</b>
        <span>
          {term || placed
            ? tr("جرّب رقم تحويل أو عقاراً أو وحدة مختلفة.", "Try a different transfer number, property or unit.")
            : tr("تظهر هنا التحويلات إلى الحسابات البنكية عند إيداعها.", "Transfers to the bank accounts show here once they are made.")}
        </span>
      </div>
    );
  } else if (mode === "mobile") {
    body = (
      <div className="trf-m">
        {rows.map((t) => (
          <button key={t.id} type="button" className="py-row" onClick={() => onOpen(t)}>
            <span className="stack">
              <bdi dir="ltr" className="num strong">
                {t.reference}
              </bdi>
              <small className="num">
                {t.dateTxt} · {t.paymentsTxt}
              </small>
              {t.holder && <small>{t.holder}</small>}
            </span>
            <span className="trf-e">
              <TrfAmount t={t} unit={unit} tr={tr} />
              <TransferBadge tr={tr} />
            </span>
          </button>
        ))}
      </div>
    );
  } else {
    body = (
      <WTable
        mk
        cols={cols}
        rows={rows}
        onRow={onOpen}
        className="in-card pwt-fixed"
        sort={sort}
        onSort={() => setSort((x) => ({ key: "date", dir: x.dir === "desc" ? "asc" : "desc" }))}
        filters={{ ref: q }}
        onFilter={(k, v) => setQ(v)}
        tr={tr}
        dir={dir}
      />
    );
  }

  return (
    <>
      <div className="trf-h">
        <span className="trf-ic" aria-hidden="true">
          <DIcon name="bank" />
        </span>
        <span className="stack">
          <h2>
            {accounts && accounts.length > 1
              ? tr("التحويلات إلى الحسابات البنكية", "Transfers to bank accounts")
              : tr("التحويلات إلى حسابك البنكي", "Transfers to your bank account")}
          </h2>
          <small>{accountsLine(accounts, tr, en)}</small>
        </span>
      </div>
      {body}
      {hasNextPage && (
        <div ref={setSent} className="mk-inf" role="status">
          {isFetchingNextPage && (
            <>
              <Spin />
              {tr("جارٍ تحميل المزيد…", "Loading more…")}
            </>
          )}
        </div>
      )}
    </>
  );
}

export function TransferModal({ id, place = {}, places, tr, en, dir, mode, onClose: done, onPayment }) {
  const [closing, onClose] = useClosing(done);
  const where = { property: place.property || undefined, unit: place.unit || undefined };
  const q = useQuery(["payments", "transfer", id, where], () => getPaymentTransfer(id, where));
  const scope = places && (where.unit ? places.unitName(where.unit) : where.property ? places.propName(where.property) : "");
  const d = q.data;
  const unit = tr("د.ك", "KD");
  const items = (d?.items || []).map((it) => ({ ...it, row: it.payment ? buildRow(it.payment, { en }) : null }));
  const a = d?.account || {};
  const period = d?.period?.from ? buildTransfer({ date: d.period.from }, en).dateTxt + " – " + buildTransfer({ date: d.period.to }, en).dateTxt : "";
  const nP = (n) => tr(`${n} دفعة`, `${n} ${n === 1 ? "payment" : "payments"}`);
  const invLinks = (r) => (
    <span className="td-inv">
      {r.invoices.map((x) => (
        <Link key={x.id} className="inv-a" to={x.href} onClick={(e) => e.stopPropagation()} title={x.title}>
          <bdi dir="ltr">№{x.id}</bdi>
        </Link>
      ))}
    </span>
  );
  const cols = [
    { key: "no", header: tr("رقم الدفعة", "Payment no."), nowrap: true, w: 110, render: (it) => (it.row ? <bdi dir="ltr" className="num strong">№{it.row.no}</bdi> : <span className="muted num">MF {it.mf_invoice_id}</span>) },
    { key: "dt", header: tr("تاريخ الدفع", "Paid on"), nowrap: true, w: 120, render: (it) => <span className="num strong-n">{it.row?.dateTxt || "—"}</span> },
    {
      key: "tn",
      header: tr("المستأجر / الوحدة", "Tenant / unit"),
      render: (it) => (
        <div className="stack">
          <span className="strong-n ell">{it.row?.tenant || "—"}</span>
          <small className="ell">{it.row?.unitTxt}</small>
        </div>
      ),
    },
    { key: "iv", header: tr("الفواتير", "Invoices"), w: 150, render: (it) => (it.row ? invLinks(it.row) : null) },
    { key: "am", header: tr("المبلغ", "Amount"), align: "end", nowrap: true, w: 140, render: (it) => <Money v={it.amount} unit={unit} /> },
  ];
  const open = (it) => it.row && onPayment(it.row);
  const vm = d ? buildTransfer(d, en) : null;

  return (
    <div className={`pay-modal${mode === "mobile" ? " bsheet-w" : ""}${closing ? " is-closing" : ""}`}>
      <Modal
        open
        dir={dir}
        width={820}
        onClose={onClose}
        closeLabel={tr("إغلاق", "Close")}
        title={
          <span className="pd-t">
            <span className="num">
              {tr("التحويل ", "Transfer ")}
              <bdi dir="ltr">{d?.reference || ""}</bdi>
            </span>
            {d && <TransferBadge tr={tr} />}
          </span>
        }
        footer={
          <Btn kind="out" onClick={onClose}>
            {tr("إغلاق", "Close")}
          </Btn>
        }
      >
        {q.isLoading ? (
          <div className="mk-inf" role="status">
            <Spin />
            {tr("جارٍ التحميل…", "Loading…")}
          </div>
        ) : q.isError || !d ? (
          <Note tone="danger" title={tr("تعذّر تحميل التحويل", "We couldn't load this transfer")} />
        ) : (
          <div className="pd">
            <div className="pd-hero">
              <span className="lbl">{scope ? tr(`المبلغ المحوَّل · ${scope}`, `Amount transferred · ${scope}`) : tr("المبلغ المحوَّل", "Amount transferred")}</span>
              <span className="pd-amt num">
                <span dir="ltr">{kd(d.amount)}</span>
                <small>{unit}</small>
              </span>
              <span className="pd-sub num">
                {vm.dateTxt} · {nP(d.payments)}
                {vm.part && <> · {tr(`من تحويل بقيمة ${vm.totalTxt} ${unit}`, `of a ${vm.totalTxt} ${unit} transfer`)}</>}
              </span>
            </div>
            <section className="np-sec">
              <h3 className="lbl">{tr("التفاصيل", "Details")}</h3>
              <div className="kvg k3">
                <Fact k={tr("الحساب البنكي", "Bank account")}>
                  {(en ? a.bank?.en : a.bank?.ar) || ""} {a.iban_last4 && <bdi dir="ltr" className="num">•••• {a.iban_last4}</bdi>}
                </Fact>
                <Fact k={tr("صاحب الحساب", "Account holder")}>{a.holder || (en ? a.owner?.en : a.owner?.ar) || "—"}</Fact>
                <Fact k={tr("مرجع التحويل", "Transfer reference")} cls="num">
                  <bdi dir="ltr">{d.reference}</bdi>
                </Fact>
                <Fact k={tr("تاريخ التحويل", "Transfer date")} cls="num">
                  {vm.dateTxt}
                </Fact>
                {period && (
                  <Fact k={tr("فترة المدفوعات", "Payments period")} cls="num">
                    {period}
                  </Fact>
                )}
              </div>
            </section>
            <section className="np-sec">
              <h3 className="lbl">{tr(`المدفوعات (${items.length})`, `Payments (${items.length})`)}</h3>
              <div className="pd-inv">
                {mode === "mobile" ? (
                  <div className="td-list">
                    {items.map((it) => (
                      <button type="button" key={it.mf_invoice_id} className="td-r" onClick={() => open(it)} disabled={!it.row}>
                        <span className="stack pd-in">
                          <span className="strong">{it.row?.tenant || `MF ${it.mf_invoice_id}`}</span>
                          <small className="num">
                            {it.row && <bdi dir="ltr">№{it.row.no}</bdi>} {it.row ? `· ${it.row.dateTxt}` : ""}
                          </small>
                          {it.row && invLinks(it.row)}
                        </span>
                        <Money v={it.amount} unit={unit} />
                        <Icon name={en ? "ChevronForward" : "ChevronBack"} size={16} />
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="td-scroll">
                    <WTable cols={cols} rows={items.map((it) => ({ ...it, id: it.mf_invoice_id }))} onRow={open} className="in-card pwt-fixed" tr={tr} dir={dir} />
                  </div>
                )}
                <div className="pd-tot">
                  <span>{tr("الإجمالي", "Total")}</span>
                  <Money v={d.amount} unit={unit} />
                </div>
              </div>
            </section>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function BankModal({ accounts, loading, tr, dir, mode, onClose: done }) {
  const [closing, onClose] = useClosing(done);
  const mail = `mailto:${brand.supportEmail}`;
  const cls = `pay-modal${mode === "mobile" ? " bsheet-w" : ""}${closing ? " is-closing" : ""}`;
  const title = accounts && accounts.length > 1 ? tr("الحسابات البنكية", "Bank accounts") : tr("الحساب البنكي", "Bank account");
  const none = !loading && accounts && accounts.length === 0;
  return (
    <div className={cls}>
      <Modal
        open
        dir={dir}
        width={620}
        onClose={onClose}
        closeLabel={tr("إغلاق", "Close")}
        title={title}
        footer={
          none ? (
            <>
              <Btn kind="ghost" onClick={onClose}>
                {tr("إغلاق", "Close")}
              </Btn>
              <a className="np-btn pri" href={mail}>
                {tr("التواصل مع الدعم", "Contact support")}
              </a>
            </>
          ) : (
            <Btn onClick={onClose}>{tr("تم", "Done")}</Btn>
          )
        }
      >
        {loading ? (
          <div className="mk-inf" role="status">
            <Spin />
            {tr("جارٍ التحميل…", "Loading…")}
          </div>
        ) : none ? (
          <div className="empty compact">
            <span className="empty-ic lg">
              <DIcon name="bank" size={26} />
            </span>
            <b className="hd">{tr("لا يوجد حساب بنكي مرتبط", "No bank account linked")}</b>
            <span>
              {tr(
                "اربط حساباً بنكياً لتصلك المدفوعات الإلكترونية. تواصل مع فريق الدعم لإضافته.",
                "Link a bank account to receive online payments. Contact the support team to add one.",
              )}
            </span>
          </div>
        ) : (
          <div className="bk">
            {accounts.map((a) => (
              <div key={a.code} className="bk-a">
                <div className="bk-h">
                  <span className="bk-tile" aria-hidden="true">
                    <DIcon name="bank" size={22} />
                  </span>
                  <span className="stack">
                    <b>{a.bank}</b>
                    <small>{a.properties || tr("تُحوَّل المدفوعات الإلكترونية المحصّلة إلى هذا الحساب.", "Payments collected online are transferred to this account.")}</small>
                  </span>
                  {a.status === "pending" ? (
                    <Pill tone="warning">{tr("قيد المراجعة", "Under review")}</Pill>
                  ) : a.status === "verified" ? (
                    <Pill tone="success">{tr("موثّق", "Verified")}</Pill>
                  ) : null}
                </div>
                <div className="kvg">
                  <Fact k={tr("صاحب الحساب", "Account holder")}>{a.holder}</Fact>
                  {a.owner && a.owner !== a.holder && <Fact k={tr("المالك", "Owner")}>{a.owner}</Fact>}
                  <Fact k={tr("رقم الآيبان", "IBAN")} wide cls="mono">
                    <bdi dir="ltr">{a.iban}</bdi>
                  </Fact>
                  {a.since && (
                    <Fact k={tr("مرتبط منذ", "Linked since")} cls="num">
                      {a.since}
                    </Fact>
                  )}
                </div>
              </div>
            ))}
            {accounts.some((a) => a.status === "pending") && (
              <Note tone="warning" title={tr("حساب بنكي قيد المراجعة", "A bank account is under review")}>
                {tr("تُحتجز المدفوعات الإلكترونية لهذا الحساب حتى يتم التحقق منه.", "Online payments to it are held until the account is verified.")}
              </Note>
            )}
            <div className="py-help">
              <DIcon name="info" size={18} />
              <span>
                {tr("لتغيير الحساب، يرجى التواصل مع فريق الدعم:", "To change an account, please contact the support team:")}{" "}
                <a href={mail}>
                  <bdi dir="ltr">{brand.supportEmail}</bdi>
                </a>
              </span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
