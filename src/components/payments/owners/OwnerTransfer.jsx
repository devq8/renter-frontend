// One owner (admin): their bank account, cards, every online payment with its
// split, their bank transfers, and the statement PDF, from
// /api/payments/owners/<code>/. Warba design:
// ../mullak_frontend_web/src/design/mullak/OwnerTransferBody.dc.html. A payment opens it on the Payments page; a
// transfer opens the transfer window (transfers.jsx).
import React, { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import KpiCarousel from "../../../utils/KpiCarousel";
import { getOwnerStatement, getOwnerTransfer } from "../../../utils/api/payment";
import { buildTransfer } from "../model";
import { Amt, Btn, DIcon, Kpi, KpiSkeleton, MethodMark, Note, Pill, kd } from "../parts";
import { GCard, Select, WTable } from "../table";
import { Tabs, TransferModal } from "../transfers";
import { buildOwnerHead, buildOwnerLine, periodLabel } from "./model";
import { Crumbs, OwnerShell, PeriodFields, useOwnerFilters } from "./common";

const STATES = [
  ["", "Any transfer state", "كل الحالات"],
  ["waiting", "Waiting", "بانتظار التحويل"],
  ["transferred", "Transferred", "تم التحويل"],
];

function Page({ en, dir, lang, tr, mode }) {
  const { code } = useParams();
  const navigate = useNavigate();
  const [f, set, qs] = useOwnerFilters();
  const [tab, setTab] = useState("payments");
  const [q, setQ] = useState("");
  const [state, setState] = useState("");
  const [trfId, setTrfId] = useState(null);
  const [busy, setBusy] = useState(false);
  const query = { range: f.range, from: f.from, to: f.to, property: f.property };
  const oneQ = useQuery(["payments", "owners", code, query], () => getOwnerTransfer(code, query), { keepPreviousData: true });
  const d = oneQ.data;
  const head = useMemo(() => buildOwnerHead(d, en), [d, en]);
  const lines = useMemo(() => (d?.payments || []).map((x) => buildOwnerLine(x, en)), [d, en]);
  const transfers = useMemo(() => (d?.transfers || []).map((x) => buildTransfer(x, en)), [d, en]);
  const shown = lines.filter((l) => (!state || (state === "transferred") === l.done) && (!q.trim() || l.search.includes(q.trim().toLowerCase())));
  const unit = tr("د.ك", "KD");
  const back = `/payment/owners${qs}`;
  const period = periodLabel(d?.period || { range: f.range, from: f.from, to: f.to }, en);

  const statement = async () => {
    setBusy(true);
    try {
      const { blob } = await getOwnerStatement(code, query, en ? "en" : "ar");
      const span = query.range === "custom" ? [query.from, query.to].filter(Boolean).join("_") || "custom" : query.range || "d30";
      const filename = `owner-statement-${code}-${span}.pdf`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      toast.error(tr("تعذّر إنشاء كشف الحساب. حاول مرة أخرى.", "The statement couldn't be made. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  if (oneQ.isError) {
    const missing = oneQ.error?.response?.status === 404;
    return (
      <>
        <Crumbs en={en} tr={tr} items={[[tr("تحويلات الملاك", "Owner transfers"), back]]} />
        <Note tone={missing ? "warning" : "danger"} title={missing ? tr("المالك غير موجود", "Owner not found") : tr("تعذّر التحميل", "Couldn't load")}>
          {missing ? tr("لا يوجد حساب ماي فاتورة بهذا الرقم.", "There's no MyFatoorah account with this number.") : tr("حاول مرة أخرى.", "Please try again.")}
        </Note>
      </>
    );
  }

  const cols = [
    {
      key: "no",
      header: tr("الدفعة", "Payment"),
      nowrap: true,
      render: (l) => (
        <span className="stack ot-pay">
          <bdi dir="ltr" className="num strong big">№{l.no}</bdi>
          <small className="pm">
            {l.row?.mark && <MethodMark mark={l.row.mark} />}
            {l.methodTxt}
          </small>
        </span>
      ),
    },
    {
      key: "dt",
      header: tr("تاريخ الدفع", "Paid on"),
      nowrap: true,
      render: (l) => (
        <span className="stack">
          <span className="num strong-n">{l.dateTxt}</span>
          {l.row?.timeTxt && <small className="num">{l.row.timeTxt}</small>}
        </span>
      ),
    },
    { key: "tn", header: tr("المستأجر / الوحدة", "Tenant / unit"), render: (l) => <span className="stack"><span className="strong ell">{l.tenant}</span><small className="ell">{l.unitTxt}</small></span> },
    { key: "col", header: tr("المحصّل", "Collected"), align: "end", nowrap: true, render: (l) => <Amt txt={l.collectedTxt} unit={unit} /> },
    {
      key: "kept",
      header: tr("العمولة", "Commission"),
      align: "end",
      nowrap: true,
      cls: "c-mut",
      render: (l) => (
        <span className="stack">
          <Amt txt={l.keptTxt} unit={unit} />
          {l.keptNote && <small className="sub-n">{l.keptNote}</small>}
        </span>
      ),
    },
    { key: "fee", header: tr("رسوم ماي فاتورة", "MyFatoorah fee"), align: "end", nowrap: true, cls: "c-mut", render: (l) => <Amt txt={l.mf_feeTxt} unit={unit} /> },
    { key: "share", header: tr("حصة المالك", "Owner's share"), align: "end", nowrap: true, cls: "c-strong", render: (l) => <Amt txt={l.shareTxt} unit={unit} /> },
    {
      key: "trf",
      header: tr("التحويل", "Transfer"),
      nowrap: true,
      render: (l) =>
        l.done ? (
          <span className="stack ot-st">
            <Pill tone="success">{tr("تم التحويل", "Transferred")}</Pill>
            <small className="num">{l.transferTxt}</small>
          </span>
        ) : (
          <span className="stack ot-st">
            <Pill tone="warning">{tr("بانتظار التحويل", "Waiting")}</Pill>
            <small>{tr("عادةً خلال يوم إلى يومي عمل", "Usually within 1–2 working days")}</small>
          </span>
        ),
    },
  ];
  const tcols = [
    { key: "ref", header: tr("التحويل", "Transfer"), nowrap: true, render: (t) => <bdi dir="ltr" className="num strong big">{t.reference}</bdi> },
    { key: "date", header: tr("تاريخ التحويل", "Transfer date"), nowrap: true, render: (t) => <span className="num strong-n">{t.dateTxt}</span> },
    { key: "n", header: tr("المدفوعات", "Payments"), nowrap: true, render: (t) => <span className="num strong-n">{t.paymentsTxt}</span> },
    { key: "amt", header: tr("المبلغ", "Amount"), align: "end", nowrap: true, cls: "c-strong", render: (t) => <Amt txt={kd(t.amount)} unit={unit} /> },
    { key: "st", header: tr("الحالة", "Status"), nowrap: true, render: () => <Pill tone="success">{tr("تم التحويل", "Transferred")}</Pill> },
  ];
  const t = head.totals;
  const sum = (k) => shown.reduce((s, l) => s + l[k], 0).toLocaleString("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  const trTotal = transfers.reduce((s, x) => s + x.amount, 0);
  const accKv = [
    [tr("البنك", "Bank"), head.bank],
    [tr("صاحب الحساب", "Account holder"), head.holder],
    [tr("رقم الآيبان", "IBAN"), <bdi dir="ltr">{head.iban}</bdi>, "mono"],
    [tr("طريقة التحويل", "Paid out"), tr("يومياً، عبر ماي فاتورة", "Daily, by MyFatoorah")],
  ];

  return (
    <>
      <Crumbs en={en} tr={tr} items={[[tr("تحويلات الملاك", "Owner transfers"), back], [head.name || "…"]]} />
      <div className="phd">
        <div className="phd-l">
          <span className="ot-av lg" aria-hidden="true">{head.initials}</span>
          <div className="phd-t">
            <h1>{oneQ.isLoading ? "…" : head.name}</h1>
            <span className="phd-s">{head.sub}</span>
          </div>
        </div>
        <div className="phd-a">
          <PeriodFields f={f} set={set} tr={tr} en={en} />
          <Btn kind="out" className="ot-stmt" onClick={statement} loading={busy} disabled={oneQ.isLoading}>
            {!busy && <DIcon name="download" size={18} />}
            {tr("كشف الحساب", "Statement")}
          </Btn>
        </div>
      </div>

      <section className="ot-acct" aria-label={tr("الحساب البنكي", "Bank account")}>
        <span className="ot-acct-ic" aria-hidden="true">
          <DIcon name="bank" size={22} />
        </span>
        {accKv.map(([k, v, c]) => (
          <div key={k}>
            <span className="lbl">{k}</span>
            <b className={c || ""}>{v}</b>
          </div>
        ))}
        {head.status === "verified" && <Pill tone="success">{tr("موثّق", "Verified")}</Pill>}
        {head.status === "pending" && <Pill tone="warning">{tr("قيد المراجعة", "Under review")}</Pill>}
      </section>

      {oneQ.isLoading ? (
        <KpiSkeleton />
      ) : (
        <KpiCarousel className="stats" tr={tr} aria-label={tr("ملخص المالك", "Owner at a glance")}>
          <Kpi navy label={tr("المحصّل إلكترونياً", "Collected online")} value={head.cards.collected.value} unit={unit} icon="card" delta={head.cards.collected.delta} />
          <Kpi label={tr("العمولة والرسوم", "Commission and fees")} value={head.cards.kept.value} unit={unit} icon="percent" delta={head.cards.kept.delta} tone="muted" />
          <Kpi label={tr("بانتظار التحويل من ماي فاتورة", "Waiting at MyFatoorah")} value={head.cards.waiting.value} unit={unit} icon="clock" delta={head.cards.waiting.delta} tone="warning" warn />
          <Kpi label={tr("المحوَّل", "Transferred")} value={head.cards.transferred.value} unit={unit} icon="check" delta={head.cards.transferred.delta} tone="success" />
        </KpiCarousel>
      )}

      <section className="wcard" aria-label={head.name || tr("المالك", "Owner")}>
        <div className="tabs-h">
          <Tabs
            label={tr("أموال المالك", "Owner money")}
            active={tab}
            onSelect={setTab}
            items={[
              { key: "payments", label: tr("المدفوعات", "Payments"), count: lines.length },
              { key: "transfers", label: tr("التحويلات البنكية", "Bank transfers"), count: transfers.length },
            ]}
          />
        </div>
        {tab === "payments" ? (
          <>
            <div className="ot-bar">
              <label className="sbox">
                <DIcon name="search" size={16} />
                <input type="search" className="pin" dir={dir} value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr("رقم الدفعة أو المستأجر أو الوحدة", "Payment no., tenant or unit")} aria-label={tr("البحث في المدفوعات", "Search payments")} />
              </label>
              {head.properties.length > 1 && (
                <Select label={tr("العقار", "Property")} value={f.property} onChange={(property) => set({ property })} options={[["", tr("كل العقارات", "All properties")], ...head.properties]} />
              )}
              <Select label={tr("التحويل", "Transfer")} value={state} onChange={setState} options={STATES.map(([k, e, a]) => [k, en ? e : a])} />
            </div>
            {!oneQ.isLoading && !shown.length ? (
              <div className="empty">
                <b className="hd">{lines.length ? tr("لا توجد مدفوعات مطابقة لهذه الفلاتر", "No payments match these filters") : tr("لا توجد مدفوعات إلكترونية في هذه الفترة.", "No online payments in this period.")}</b>
                {lines.length > 0 && (
                  <button
                    type="button"
                    className="lnk"
                    onClick={() => {
                      setQ("");
                      setState("");
                    }}
                  >
                    {tr("مسح الفلاتر", "Clear filters")}
                  </button>
                )}
              </div>
            ) : mode === "mobile" ? (
              <div className="ot-cards">
                {shown.map((l) => (
                  <GCard
                    key={l.id}
                    onClick={() => navigate(`/payment/${l.id}`)}
                    head={
                      <span className="stack" style={{ flex: 1 }}>
                        <bdi dir="ltr" className="num strong big">№{l.no}</bdi>
                        <small className="num">
                          {l.dateTxt} · {l.tenant}
                        </small>
                      </span>
                    }
                    facts={[
                      [tr("المحصّل", "Collected"), <span className="num">{l.collectedTxt}</span>],
                      [tr("حصة المالك", "Owner's share"), <span className="num">{l.shareTxt}</span>],
                      [tr("العمولة", "Commission"), <span className="num">{l.keptTxt}</span>],
                      [tr("رسوم ماي فاتورة", "MyFatoorah fee"), <span className="num">{l.mf_feeTxt}</span>],
                      [
                        tr("التحويل", "Transfer"),
                        <span className="gc-st">
                          <Pill tone={l.done ? "success" : "warning"}>{l.done ? tr("تم التحويل", "Transferred") : tr("بانتظار التحويل", "Waiting")}</Pill>
                          {l.done && <small className="num">{l.transferTxt}</small>}
                        </span>,
                        "w2",
                      ],
                    ]}
                  />
                ))}
              </div>
            ) : (
              <WTable
                mk
                cols={cols}
                rows={shown}
                onRow={(l) => navigate(`/payment/${l.id}`)}
                tr={tr}
                dir={dir}
                className="in-card ot-t"
                foot={{
                  no: tr(`الإجمالي · ${shown.length} دفعة`, `Total · ${shown.length} ${shown.length === 1 ? "payment" : "payments"}`),
                  col: <Amt txt={sum("collected")} unit={unit} />,
                  kept: <Amt txt={sum("kept")} unit={unit} />,
                  fee: <Amt txt={sum("mf_fee")} unit={unit} />,
                  share: <Amt txt={sum("share")} unit={unit} />,
                }}
              />
            )}
            <div className="ot-foot num">
              <span>{tr(`المبالغ بالدينار الكويتي · ${period} · اضغط على دفعة لعرض تفاصيلها وفواتيرها`, `Amounts in KD · ${period} · click a payment to open its details and invoices`)}</span>
              {t.allowance + t.owner_fees > 0 && <span>{tr("العمولة تشمل المخصص الشهري المحتجز والرسوم المستحقة.", "Commission includes the monthly allowance kept and fees owed.")}</span>}
            </div>
          </>
        ) : !transfers.length ? (
          <div className="empty">
            <b className="hd">{tr("لا توجد تحويلات في هذه الفترة.", "No transfers in this period.")}</b>
          </div>
        ) : (
          <WTable
            mk
            cols={tcols}
            rows={transfers}
            onRow={(x) => setTrfId(x.id)}
            tr={tr}
            dir={dir}
            className="in-card ot-t"
            foot={{
              ref: tr(`الإجمالي · ${transfers.length} تحويل`, `Total · ${transfers.length} ${transfers.length === 1 ? "transfer" : "transfers"}`),
              amt: <Amt txt={kd(trTotal)} unit={unit} />,
            }}
          />
        )}
      </section>
      {trfId && <TransferModal id={trfId} tr={tr} en={en} dir={dir} mode={mode} onClose={() => setTrfId(null)} onPayment={(row) => navigate(`/payment/${row.id}`)} />}
    </>
  );
}

export default function OwnerTransfer() {
  return <OwnerShell>{(ctx) => <Page {...ctx} />}</OwnerShell>;
}
