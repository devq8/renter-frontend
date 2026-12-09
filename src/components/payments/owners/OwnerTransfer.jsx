// One owner (admin): their bank account, cards, every online payment with its
// split, their bank transfers, and the statement PDF, from
// /api/payments/owners/<code>/. Design: the "Owner Transfers – MyFatoorah"
// canvas (Owner artboard). A payment opens it on the Payments page; a
// transfer opens the transfer window (transfers.jsx).
import React, { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { Alert, Button } from "../../auth/flow/ds";
import { StatCard, ChevronPattern } from "../../dashboard/home/parts";
import KpiCarousel from "../../../utils/KpiCarousel";
import { getOwnerStatement, getOwnerTransfer } from "../../../utils/api/payment";
import { buildTransfer } from "../model";
import { Badge, Icon, Money } from "../parts";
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
        <Alert tone={missing ? "warning" : "danger"} title={missing ? tr("المالك غير موجود", "Owner not found") : tr("تعذّر التحميل", "Couldn't load")}>
          {missing ? tr("لا يوجد حساب ماي فاتورة بهذا الرقم.", "There's no MyFatoorah account with this number.") : tr("حاول مرة أخرى.", "Please try again.")}
        </Alert>
      </>
    );
  }

  const cols = [
    {
      key: "no",
      header: tr("الدفعة", "Payment"),
      nowrap: true,
      render: (l) => (
        <span className="stack">
          <bdi dir="ltr" className="num strong">№{l.no}</bdi>
          <small>{l.methodTxt}</small>
        </span>
      ),
    },
    { key: "dt", header: tr("تاريخ الدفع", "Paid on"), nowrap: true, render: (l) => <span className="num">{l.dateTxt}</span> },
    { key: "tn", header: tr("المستأجر / الوحدة", "Tenant / unit"), render: (l) => <span className="stack"><span className="ell">{l.tenant}</span><small className="ell">{l.unitTxt}</small></span> },
    { key: "col", header: tr("المحصّل", "Collected"), align: "end", nowrap: true, render: (l) => <span className="num">{l.collectedTxt}</span> },
    {
      key: "kept",
      header: tr("العمولة", "Commission"),
      align: "end",
      nowrap: true,
      render: (l) => (
        <span className="stack" style={{ alignItems: "flex-end" }}>
          <span className="num muted">{l.keptTxt}</span>
          {l.keptNote && <small>{l.keptNote}</small>}
        </span>
      ),
    },
    { key: "fee", header: tr("رسوم ماي فاتورة", "MyFatoorah fee"), align: "end", nowrap: true, render: (l) => <span className="num muted">{l.mf_feeTxt}</span> },
    { key: "share", header: tr("حصة المالك", "Owner's share"), align: "end", nowrap: true, render: (l) => <span className="num strong">{l.shareTxt}</span> },
    {
      key: "trf",
      header: tr("التحويل", "Transfer"),
      nowrap: true,
      render: (l) =>
        l.done ? (
          <span className="stack ot-st">
            <Badge tone="success">{tr("تم التحويل", "Transferred")}</Badge>
            <small className="num">{l.transferTxt}</small>
          </span>
        ) : (
          <span className="stack ot-st">
            <Badge tone="warning">{tr("بانتظار التحويل", "Waiting")}</Badge>
            <small>{tr("عادةً خلال يوم إلى يومي عمل", "Usually within 1–2 working days")}</small>
          </span>
        ),
    },
  ];
  const tcols = [
    { key: "ref", header: tr("التحويل", "Transfer"), nowrap: true, render: (t) => <bdi dir="ltr" className="num strong">{t.reference}</bdi> },
    { key: "date", header: tr("تاريخ التحويل", "Transfer date"), nowrap: true, render: (t) => <span className="num">{t.dateTxt}</span> },
    { key: "amt", header: tr("المبلغ", "Amount"), align: "end", nowrap: true, render: (t) => <Money v={t.amount} unit={unit} /> },
    { key: "st", header: tr("الحالة", "Status"), nowrap: true, render: () => <Badge tone="success">{tr("تم التحويل", "Transferred")}</Badge> },
  ];
  const t = head.totals;
  const sum = (k) => shown.reduce((s, l) => s + l[k], 0).toLocaleString("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 });

  return (
    <>
      <Crumbs en={en} tr={tr} items={[[tr("تحويلات الملاك", "Owner transfers"), back], [head.name || "…"]]} />
      <div className="phd">
        <div className="phd-l">
          <span className="ot-av lg" aria-hidden="true">{head.initials}</span>
          <div className="phd-t">
            <h1 className="brand">{oneQ.isLoading ? "…" : head.name}</h1>
            <span className="phd-s">{head.sub}</span>
          </div>
        </div>
        <div className="phd-a">
          <PeriodFields f={f} set={set} tr={tr} en={en} />
          <Button onClick={statement} loading={busy} disabled={oneQ.isLoading}>
            <Icon name="CloudDownload" size={18} />
            {tr("كشف الحساب", "Statement")}
          </Button>
        </div>
      </div>

      <div className="wcard">
        <div className="ot-acct">
          <div><span className="ov">{tr("البنك", "BANK")}</span><b>{head.bank}</b></div>
          <div><span className="ov">{tr("صاحب الحساب", "ACCOUNT HOLDER")}</span><b>{head.holder}</b></div>
          <div><span className="ov">{tr("رقم الآيبان", "IBAN")}</span><b className="num"><bdi dir="ltr">{head.iban}</bdi></b></div>
          <div><span className="ov">{tr("التحويل", "PAID OUT")}</span><b>{tr("يومياً عبر ماي فاتورة", "Daily, by MyFatoorah")}</b></div>
          {head.status === "verified" && <Badge tone="success">{tr("موثّق", "Verified")}</Badge>}
          {head.status === "pending" && <Badge tone="warning">{tr("قيد المراجعة", "Under review")}</Badge>}
        </div>
      </div>

      {oneQ.isLoading ? (
        <div className="stats" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="skel" style={{ height: 128, borderRadius: 14 }} />
          ))}
        </div>
      ) : (
        <KpiCarousel className="stats" tr={tr}>
          <div className="accent-stat wh-stat">
            <StatCard accent label={tr("المحصّل إلكترونياً", "Collected online")} value={head.cards.collected.value} unit={unit} iconNode={<Icon name="Receipt" size={20} />} delta={head.cards.collected.delta} deltaDir="up" arrow={false} />
            <ChevronPattern en={en} />
          </div>
          <div className="wh-stat">
            <StatCard label={tr("العمولة والرسوم", "Commission and fees")} value={head.cards.kept.value} unit={unit} iconNode={<Icon name="Business" size={20} />} delta={head.cards.kept.delta} deltaDir="up" arrow={false} />
          </div>
          <div className="wh-stat">
            <StatCard label={tr("بانتظار التحويل من ماي فاتورة", "Waiting at MyFatoorah")} value={head.cards.waiting.value} unit={unit} iconNode={<Icon name="Calendar" size={20} />} delta={head.cards.waiting.delta} deltaDir="up" arrow={false} />
          </div>
          <div className="wh-stat">
            <StatCard label={tr("المحوَّل", "Transferred")} value={head.cards.transferred.value} unit={unit} iconNode={<Icon name="CheckmarkCircle" size={20} />} delta={head.cards.transferred.delta} deltaDir="up" arrow={false} />
          </div>
        </KpiCarousel>
      )}

      <div className="wcard">
        <div className="card-h tabs-h">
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
                <Icon name="Search" size={18} />
                <input type="search" dir={dir} value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr("رقم الدفعة أو المستأجر أو الوحدة", "Payment no., tenant or unit")} aria-label={tr("البحث في المدفوعات", "Search payments")} />
              </label>
              {head.properties.length > 1 && (
                <Select label={tr("العقار", "Property")} value={f.property} onChange={(property) => set({ property })} options={[["", tr("كل العقارات", "All properties")], ...head.properties]} />
              )}
              <Select label={tr("التحويل", "Transfer")} value={state} onChange={setState} options={STATES.map(([k, e, a]) => [k, en ? e : a])} />
            </div>
            {!oneQ.isLoading && !shown.length ? (
              <div className="ot-empty">{lines.length ? tr("لا توجد مدفوعات مطابقة.", "No payments match.") : tr("لا توجد مدفوعات إلكترونية في هذه الفترة.", "No online payments in this period.")}</div>
            ) : mode === "mobile" ? (
              <div className="ot-cards">
                {shown.map((l) => (
                  <GCard
                    key={l.id}
                    onClick={() => navigate(`/payment/${l.id}`)}
                    head={
                      <span className="stack" style={{ flex: 1 }}>
                        <span>
                          <bdi dir="ltr" className="num strong">№{l.no}</bdi>
                        </span>
                        <small>{l.dateTxt} · {l.tenant}</small>
                      </span>
                    }
                    facts={[
                      [tr("المحصّل", "Collected"), <span className="num">{l.collectedTxt}</span>],
                      [tr("حصة المالك", "Owner's share"), <span className="num">{l.shareTxt}</span>],
                      [tr("العمولة", "Commission"), <span className="num">{l.keptTxt}</span>],
                      [tr("رسوم ماي فاتورة", "MyFatoorah fee"), <span className="num">{l.mf_feeTxt}</span>],
                      [tr("التحويل", "Transfer"), l.done ? l.transferTxt : tr("بانتظار التحويل", "Waiting"), "w2"],
                    ]}
                  />
                ))}
              </div>
            ) : (
              <WTable
                cols={cols}
                rows={shown}
                onRow={(l) => navigate(`/payment/${l.id}`)}
                tr={tr}
                dir={dir}
                className="in-card"
                foot={{
                  no: tr(`الإجمالي · ${shown.length} دفعة`, `Total · ${shown.length} ${shown.length === 1 ? "payment" : "payments"}`),
                  col: <span className="num">{sum("collected")}</span>,
                  kept: <span className="num">{sum("kept")}</span>,
                  fee: <span className="num">{sum("mf_fee")}</span>,
                  share: <span className="num">{sum("share")}</span>,
                }}
              />
            )}
            <div className="ot-foot">
              <span>{tr(`المبالغ بالدينار الكويتي · ${period} · اضغط على دفعة لعرض تفاصيلها وفواتيرها`, `Amounts in KD · ${period} · click a payment to open its details and invoices`)}</span>
              {t.allowance + t.owner_fees > 0 && <span>{tr("العمولة تشمل المخصص الشهري المحتجز والرسوم المستحقة.", "Commission includes the monthly allowance kept and fees owed.")}</span>}
            </div>
          </>
        ) : !transfers.length ? (
          <div className="ot-empty">{tr("لا توجد تحويلات في هذه الفترة.", "No transfers in this period.")}</div>
        ) : (
          <WTable cols={tcols} rows={transfers} onRow={(x) => setTrfId(x.id)} tr={tr} dir={dir} className="in-card" />
        )}
      </div>
      {trfId && <TransferModal id={trfId} tr={tr} en={en} dir={dir} mode={mode} onClose={() => setTrfId(null)} onPayment={(row) => navigate(`/payment/${row.id}`)} />}
    </>
  );
}

export default function OwnerTransfer() {
  return <OwnerShell>{(ctx) => <Page {...ctx} />}</OwnerShell>;
}
