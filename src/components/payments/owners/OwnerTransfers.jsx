// Owner transfers (admin): every owner's MyFatoorah money for a period, from
// /api/payments/owners/. A row opens the owner (OwnerTransfer.jsx). Design:
// the "Owner Transfers – MyFatoorah" canvas (Main artboard). See model.js.
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Alert } from "../../auth/flow/ds";
import { StatCard, ChevronPattern } from "../../dashboard/home/parts";
import KpiCarousel from "../../../utils/KpiCarousel";
import { getOwnerTransfers } from "../../../utils/api/payment";
import { Badge, Icon } from "../parts";
import { GCard, Select, WTable } from "../table";
import { buildOwnerRow, buildOwnersSummary, buildOwnersTotals, OWNER_SHOW, periodLabel } from "./model";
import { Crumbs, OwnerShell, PeriodFields, useDebounced, useOwnerFilters } from "./common";

function Page({ en, dir, tr, mode }) {
  const navigate = useNavigate();
  const [f, set, qs] = useOwnerFilters();
  const [q, setQ] = useState(f.q);
  const dq = useDebounced(q);
  const query = { ...f, q: dq.trim() };
  const listQ = useQuery(["payments", "owners", query], () => getOwnerTransfers(query), { keepPreviousData: true });
  const data = listQ.data;
  const rows = useMemo(() => (data?.owners || []).map((o) => buildOwnerRow(o, en)), [data, en]);
  const vm = useMemo(() => buildOwnersSummary(data?.summary, en), [data, en]);
  const foot = useMemo(() => buildOwnersTotals(rows), [rows]);
  const propOpts = [["", tr("كل العقارات", "All properties")], ...(data?.properties || []).map((p) => [String(p.id), en ? p.name : p.name_ar || p.name])];
  const unit = tr("د.ك", "KD");
  const open = (r) => navigate(`/payment/owners/${r.code}${qs}`);
  const period = periodLabel(data?.period || { range: f.range, from: f.from, to: f.to }, en);

  const cols = [
    {
      key: "who",
      header: tr("المالك والحساب البنكي", "Owner and bank account"),
      render: (r) => (
        <div className="ot-who">
          <span className="ot-av" aria-hidden="true">{r.initials}</span>
          <span className="stack">
            <span className="ot-name ell">{r.name}</span>
            <small className="num">
              {r.bank}
              {r.last4 && <> · <bdi dir="ltr">•••• {r.last4}</bdi></>}
            </small>
          </span>
          {r.review && <Badge tone="warning">{tr("قيد المراجعة", "Under review")}</Badge>}
        </div>
      ),
    },
    ...(mode === "tablet"
      ? []
      : [{ key: "props", header: tr("العقارات", "Properties"), render: (r) => <span className="stack"><span className="ell">{r.propsTxt}</span><small>{r.unitsTxt}</small></span> }]),
    { key: "collected", header: tr("المحصّل", "Collected"), align: "end", nowrap: true, render: (r) => <span className="num">{r.collectedTxt}</span> },
    { key: "kept", header: tr("العمولة والرسوم", "Commission and fees"), align: "end", nowrap: true, render: (r) => <span className="num muted">{r.keptAllTxt}</span> },
    { key: "share", header: tr("حصة المالك", "Owner's share"), align: "end", nowrap: true, render: (r) => <span className="num strong">{r.shareTxt}</span> },
    { key: "sent", header: tr("المحوَّل", "Transferred"), align: "end", nowrap: true, render: (r) => <span className="num">{r.transferredTxt}</span> },
    {
      key: "wait",
      header: tr("بانتظار التحويل", "Waiting"),
      align: "end",
      nowrap: true,
      render: (r) => (
        <span className="stack" style={{ alignItems: "flex-end" }}>
          <span className={`num ${r.waiting > 0 ? "ot-wait" : "muted"}`}>{r.waitingTxt}</span>
          <small>{r.waitingNTxt}</small>
        </span>
      ),
    },
    ...(mode === "tablet"
      ? []
      : [
          {
            key: "last",
            header: tr("آخر تحويل", "Last transfer"),
            nowrap: true,
            render: (r) => (
              <span className="stack">
                <span className="num">{r.lastTxt}</span>
                <small className="num">{r.lastRef}</small>
              </span>
            ),
          },
        ]),
  ];

  const empty = !listQ.isLoading && !rows.length;
  return (
    <>
      <Crumbs en={en} tr={tr} items={[[tr("تحويلات الملاك", "Owner transfers")]]} />
      <div className="phd">
        <div className="phd-l">
          <div className="phd-t">
            <h1 className="brand">{tr("تحويلات الملاك", "Owner transfers")}</h1>
            <span className="phd-s">{tr("ما حصّلته ماي فاتورة إلكترونياً لكل مالك، وما حوّلته إلى حسابه البنكي.", "What MyFatoorah collected online for each owner, and what it has sent to their bank.")}</span>
          </div>
        </div>
        <div className="phd-a">
          <PeriodFields f={f} set={set} tr={tr} en={en} />
        </div>
      </div>

      {listQ.isError && (
        <Alert tone="danger" title={tr("تعذّر التحميل", "Couldn't load")}>
          {tr("تعذّر تحميل تحويلات الملاك. حاول مرة أخرى.", "Owner transfers couldn't be loaded. Please try again.")}
        </Alert>
      )}

      {listQ.isLoading ? (
        <div className="stats" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="skel" style={{ height: 128, borderRadius: 14 }} />
          ))}
        </div>
      ) : (
        <KpiCarousel className="stats" tr={tr}>
          <div className="accent-stat wh-stat">
            <StatCard accent label={tr("المحصّل إلكترونياً", "Collected online")} value={vm.collected.value} unit={unit} iconNode={<Icon name="Receipt" size={20} />} delta={vm.collected.delta} deltaDir="up" arrow={false} />
            <ChevronPattern en={en} />
          </div>
          <div className="wh-stat">
            <StatCard label={tr("حصة الملاك", "Owners' share")} value={vm.share.value} unit={unit} iconNode={<Icon name="Person" size={20} />} delta={vm.share.delta} deltaDir="up" arrow={false} />
          </div>
          <div className="wh-stat">
            <StatCard label={tr("بانتظار التحويل من ماي فاتورة", "Waiting at MyFatoorah")} value={vm.waiting.value} unit={unit} iconNode={<Icon name="Calendar" size={20} />} delta={vm.waiting.delta} deltaDir="up" arrow={false} />
          </div>
          <div className="wh-stat">
            <StatCard label={tr("المحوَّل إلى الملاك", "Transferred to owners")} value={vm.transferred.value} unit={unit} iconNode={<Icon name="CheckmarkCircle" size={20} />} delta={vm.transferred.delta} deltaDir="up" arrow={false} />
          </div>
        </KpiCarousel>
      )}

      <div className="wcard">
        <div className="ot-bar">
          <h2>
            {tr("الملاك", "Owners")} <span className="muted" style={{ fontWeight: 400 }}>· {rows.length}</span>
          </h2>
          <label className="sbox">
            <Icon name="Search" size={18} />
            <input type="search" dir={dir} value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr("المالك أو صاحب الحساب أو الآيبان", "Owner, account holder or IBAN")} aria-label={tr("البحث في الملاك", "Search owners")} />
          </label>
          <Select label={tr("العقار", "Property")} value={f.property} onChange={(property) => set({ property })} options={propOpts} />
          <Select label={tr("عرض", "Show")} value={f.show} onChange={(show) => set({ show })} options={OWNER_SHOW.map(([k, e, a]) => [k, en ? e : a])} />
        </div>
        {empty ? (
          <div className="ot-empty">{tr("لا يوجد ملاك مطابقون.", "No owners match.")}</div>
        ) : mode === "mobile" ? (
          <div className="ot-cards">
            {rows.map((r) => (
              <GCard
                key={r.id}
                onClick={() => open(r)}
                head={
                  <div className="ot-who">
                    <span className="ot-av" aria-hidden="true">{r.initials}</span>
                    <span className="stack">
                      <span className="ot-name">{r.name}</span>
                      <small className="num">{r.bank}{r.last4 ? ` · •••• ${r.last4}` : ""}</small>
                    </span>
                    {r.review && <Badge tone="warning">{tr("قيد المراجعة", "Under review")}</Badge>}
                  </div>
                }
                facts={[
                  [tr("المحصّل", "Collected"), <span className="num">{r.collectedTxt}</span>],
                  [tr("حصة المالك", "Owner's share"), <span className="num">{r.shareTxt}</span>],
                  [tr("المحوَّل", "Transferred"), <span className="num">{r.transferredTxt}</span>],
                  [tr("بانتظار التحويل", "Waiting"), <span className={`num ${r.waiting > 0 ? "ot-wait" : ""}`}>{r.waitingTxt}</span>],
                  [tr("العقارات", "Properties"), r.propsTxt, "w2"],
                ]}
              />
            ))}
          </div>
        ) : (
          <WTable
            cols={cols}
            rows={rows}
            onRow={open}
            tr={tr}
            dir={dir}
            className="in-card"
            foot={{
              who: tr(`الإجمالي · ${rows.length} ملاك`, `Total · ${rows.length} ${rows.length === 1 ? "owner" : "owners"}`),
              collected: <span className="num">{foot.collected}</span>,
              kept: <span className="num">{foot.kept}</span>,
              share: <span className="num">{foot.share}</span>,
              sent: <span className="num">{foot.transferred}</span>,
              wait: <span className="num">{foot.waiting}</span>,
            }}
          />
        )}
        <div className="ot-foot">
          <span>{tr(`المبالغ بالدينار الكويتي · ${period} · اضغط على مالك لعرض كل دفعة`, `Amounts in KD · ${period} · click an owner to see each payment`)}</span>
        </div>
      </div>

      <div className="ot-note">
        <Icon name="InformationCircle" size={20} />
        <div>
          {en ? (
            <>
              <b>Waiting</b> is the owners' share of card payments that MyFatoorah hasn't sent yet, usually 1 to 2 working days after the payment. Owners with an account under review are paid once MyFatoorah verifies it.
            </>
          ) : (
            <>
              <b>بانتظار التحويل</b> هي حصة الملاك من مدفوعات البطاقات التي لم تحوّلها ماي فاتورة بعد، وعادةً تُحوَّل خلال يوم إلى يومي عمل من الدفع. الملاك الذين حساباتهم قيد المراجعة تُحوَّل لهم المبالغ بعد أن تتحقق ماي فاتورة من الحساب.
            </>
          )}
        </div>
      </div>
      {listQ.isFetching && !listQ.isLoading && <span className="sr" role="status">{tr("جارٍ التحديث", "Updating")}</span>}
    </>
  );
}

export default function OwnerTransfers() {
  return <OwnerShell>{(ctx) => <Page {...ctx} />}</OwnerShell>;
}
