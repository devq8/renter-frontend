// Bank transfers (part 2 of the Payments page), ported from the design's
// TransfersPanel, TransferModal and BankModal (pay/app.jsx). A transfer is a
// MyFatoorah deposit of an owner's share to their bank (backend
// rentals/supplier_transfers.py). A company can run several owners'
// properties, so the bank account window lists every owner's account and the
// transfers table names the account (instead of the design's single account).
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Alert, Button, Modal, Spinner } from "../auth/flow/ds";
import { getPaymentTransfer, getPaymentTransfers } from "../../utils/api/payment";
import { getSiteFooter } from "../../utils/api/site";
import { buildRow, buildTransfer } from "./model";
import { Badge, Icon, Money, kd, useClosing } from "./parts";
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

const TransferBadge = ({ tr }) => <Badge tone="success">{tr("تم التحويل", "Transferred")}</Badge>;

// Filtered by property / unit: its part, and the whole transfer under it.
function TrfAmount({ t, unit, tr }) {
  if (!t.part) return <Money v={t.amount} unit={unit} />;
  return (
    <span className="stack trf-part">
      <Money v={t.amount} unit={unit} />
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
        <bdi dir="ltr" className="num strong">
          {t.reference}
        </bdi>
      ),
    },
    { key: "date", sort: true, header: tr("تاريخ التحويل", "Transfer date"), nowrap: true, w: 150, render: (t) => <span className="num">{t.dateTxt}</span> },
    {
      key: "n",
      header: tr("المدفوعات", "Payments"),
      nowrap: true,
      pop: placeFields ? { active: placed, content: placeFields } : undefined,
      render: (t) => <span className="num">{t.paymentsTxt}</span>,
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
      <div style={{ padding: 20 }}>
        <Alert tone="danger" title={tr("تعذّر تحميل التحويلات", "We couldn't load transfers")}>
          <Button variant="outline" size="sm" onClick={() => listQ.refetch()}>
            {tr("حاول مرة أخرى", "Try again")}
          </Button>
        </Alert>
      </div>
    );
  } else if (listQ.isLoading) {
    body = (
      <div className="sk-t">
        <Spinner size={18} />
        {tr("جارٍ تحميل التحويلات…", "Loading transfers…")}
      </div>
    );
  } else if (!rows.length) {
    body = (
      <div className="empty">
        <span className="empty-ic">
          <Icon name="Business" size={28} />
        </span>
        <b className="hd">{term || placed ? tr("لا توجد تحويلات مطابقة", "No transfers match") : tr("لا توجد تحويلات بعد", "No transfers yet")}</b>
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
          <div key={t.id} className="trf-r" role="button" tabIndex={0} onClick={() => onOpen(t)} onKeyDown={(e) => e.key === "Enter" && onOpen(t)}>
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
          </div>
        ))}
      </div>
    );
  } else {
    body = (
      <WTable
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
        <span className="stack">
          <h2 className="brand">
            {accounts && accounts.length > 1
              ? tr("التحويلات إلى الحسابات البنكية", "Transfers to bank accounts")
              : tr("التحويلات إلى حسابك البنكي", "Transfers to your bank account")}
          </h2>
          <small>{accountsLine(accounts, tr, en)}</small>
        </span>
      </div>
      {body}
      {hasNextPage && (
        <div ref={setSent} className="more in-t">
          {isFetchingNextPage && (
            <>
              <Spinner size={18} />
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
    { key: "dt", header: tr("تاريخ الدفع", "Paid on"), nowrap: true, w: 120, render: (it) => <span className="num">{it.row?.dateTxt || "—"}</span> },
    {
      key: "tn",
      header: tr("المستأجر / الوحدة", "Tenant / unit"),
      render: (it) => (
        <div className="stack">
          <span className="strong ell">{it.row?.tenant || "—"}</span>
          <small className="ell">{it.row?.unitTxt}</small>
        </div>
      ),
    },
    { key: "iv", header: tr("الفواتير", "Invoices"), w: 150, render: (it) => (it.row ? invLinks(it.row) : null) },
    { key: "am", header: tr("المبلغ", "Amount"), align: "end", nowrap: true, w: 130, render: (it) => <Money v={it.amount} unit={unit} /> },
  ];
  const open = (it) => it.row && onPayment(it.row);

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
            <span className="brand">
              {tr("التحويل", "Transfer")} <bdi dir="ltr">{d?.reference || ""}</bdi>
            </span>
            {d && <TransferBadge tr={tr} />}
          </span>
        }
        footer={<Button onClick={onClose}>{tr("إغلاق", "Close")}</Button>}
      >
        {q.isLoading ? (
          <div className="sk-t">
            <Spinner size={18} />
            {tr("جارٍ التحميل…", "Loading…")}
          </div>
        ) : q.isError || !d ? (
          <Alert tone="danger" title={tr("تعذّر تحميل التحويل", "We couldn't load this transfer")} />
        ) : (
          <div className="pd">
            <div className="pd-hero">
              <span className="ov">{scope ? tr(`المبلغ المحوّل · ${scope}`, `Amount transferred · ${scope}`) : tr("المبلغ المحوّل", "Amount transferred")}</span>
              <span className="pd-amt">
                <span dir="ltr">{kd(d.amount)}</span>
                <small>{unit}</small>
              </span>
              <span className="pd-sub">
                <span className="num">{buildTransfer(d, en).dateTxt}</span> · <span className="num">{nP(d.payments)}</span>
                {buildTransfer(d, en).part && (
                  <>
                    {" · "}
                    <span className="num">{tr(`من تحويل بقيمة ${buildTransfer(d, en).totalTxt} ${unit}`, `of a ${buildTransfer(d, en).totalTxt} ${unit} transfer`)}</span>
                  </>
                )}
              </span>
            </div>
            <section className="pd-s">
              <h3 className="ov">{tr("التفاصيل", "Details")}</h3>
              <div className="kvs pd-kv">
                <div className="kv">
                  <span>{tr("الحساب البنكي", "Bank account")}</span>
                  <b>
                    {(en ? a.bank?.en : a.bank?.ar) || ""} {a.iban_last4 && <span className="ltr num">•••• {a.iban_last4}</span>}
                  </b>
                </div>
                <div className="kv">
                  <span>{tr("اسم صاحب الحساب", "Account holder")}</span>
                  <b>{a.holder || (en ? a.owner?.en : a.owner?.ar) || "—"}</b>
                </div>
                <div className="kv">
                  <span>{tr("مرجع التحويل", "Transfer reference")}</span>
                  <b>
                    <span className="ltr num">{d.reference}</span>
                  </b>
                </div>
                <div className="kv">
                  <span>{tr("تاريخ التحويل", "Transfer date")}</span>
                  <b className="num">{buildTransfer(d, en).dateTxt}</b>
                </div>
                {period && (
                  <div className="kv">
                    <span>{tr("فترة المدفوعات", "Payments period")}</span>
                    <b className="num">{period}</b>
                  </div>
                )}
              </div>
            </section>
            <section className="pd-s">
              <h3 className="ov">{tr(`المدفوعات (${items.length})`, `Payments (${items.length})`)}</h3>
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
  const footerQ = useQuery(["site-footer"], getSiteFooter, { staleTime: 60 * 60 * 1000 });
  const wa = String(footerQ.data?.whatsapp || "").replace(/\D/g, "");
  const support = () => wa && window.open(`https://wa.me/${wa}`, "_blank", "noopener");
  const cls = `pay-modal${mode === "mobile" ? " bsheet-w" : ""}${closing ? " is-closing" : ""}`;
  const title = <span className="brand">{accounts && accounts.length > 1 ? tr("الحسابات البنكية", "Bank accounts") : tr("الحساب البنكي", "Bank account")}</span>;
  const none = !loading && accounts && accounts.length === 0;
  return (
    <div className={cls}>
      <Modal
        open
        dir={dir}
        width={560}
        onClose={onClose}
        closeLabel={tr("إغلاق", "Close")}
        title={title}
        footer={
          none ? (
            <>
              <Button variant="ghost" onClick={onClose}>
                {tr("إغلاق", "Close")}
              </Button>
              {wa && <Button onClick={support}>{tr("تواصل مع الدعم", "Contact support")}</Button>}
            </>
          ) : (
            <Button onClick={onClose}>{tr("تم", "Done")}</Button>
          )
        }
      >
        {loading ? (
          <div className="sk-t">
            <Spinner size={18} />
            {tr("جارٍ التحميل…", "Loading…")}
          </div>
        ) : none ? (
          <div className="empty compact">
            <span className="empty-ic">
              <Icon name="Business" size={28} />
            </span>
            <b className="hd">{tr("لا يوجد حساب بنكي مرتبط", "No bank account linked")}</b>
            <span>
              {tr(
                "تُحتجز المدفوعات الإلكترونية حتى يتم ربط حساب بنكي. لإضافة حساب، يجب التواصل مع فريق الدعم.",
                "Online payments are held until a bank account is linked. To add one, please contact the support team.",
              )}
            </span>
          </div>
        ) : (
          <div className="bk">
            {accounts.some((a) => a.status === "pending") && (
              <Alert tone="warning" title={tr("حساب بنكي قيد المراجعة", "A bank account is under review")}>
                {tr("تُحتجز المدفوعات الإلكترونية لهذا الحساب حتى يتم التحقق منه.", "Online payments to it are held until the account is verified.")}
              </Alert>
            )}
            {accounts.map((a) => (
              <div key={a.code} className="bk-a">
                <div className="bk-h">
                  <span className="dd-tile">
                    <Icon name="Business" size={18} />
                  </span>
                  <span className="stack">
                    <b>{a.bank}</b>
                    <small>{a.properties || tr("تُحوَّل المدفوعات الإلكترونية المحصّلة إلى هذا الحساب.", "Payments collected online are transferred to this account.")}</small>
                  </span>
                  {a.status === "pending" ? (
                    <Badge tone="warning">{tr("قيد المراجعة", "Under review")}</Badge>
                  ) : a.status === "verified" ? (
                    <Badge tone="success">{tr("موثّق", "Verified")}</Badge>
                  ) : null}
                </div>
                <div className="kvs bk-kv">
                  <div className="kv">
                    <span>{tr("اسم صاحب الحساب", "Account holder")}</span>
                    <b>{a.holder}</b>
                  </div>
                  {a.owner && a.owner !== a.holder && (
                    <div className="kv">
                      <span>{tr("المالك", "Owner")}</span>
                      <b>{a.owner}</b>
                    </div>
                  )}
                  <div className="kv">
                    <span>IBAN</span>
                    <b className="bk-iban">
                      <span className="ltr num">{a.iban}</span>
                    </b>
                  </div>
                  {a.since && (
                    <div className="kv">
                      <span>{tr("مرتبط منذ", "Linked since")}</span>
                      <b className="num">{a.since}</b>
                    </div>
                  )}
                </div>
              </div>
            ))}
            <p className="help">{tr("لتغيير حساب، يجب التواصل مع فريق الدعم.", "To change an account, please contact the support team.")}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
