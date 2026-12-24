// Owner transfers (admin): every owner's MyFatoorah money for a period, from
// /api/payments/owners/. A row opens the owner (OwnerTransfer.jsx). Warba
// design: ../mullak_frontend_web/src/design/mullak/OwnerTransfersBody.dc.html. See model.js.
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import KpiCarousel from "../../../utils/KpiCarousel";
import { getOwnerTransfers } from "../../../utils/api/payment";
import { Amt, DIcon, Kpi, KpiSkeleton, Note } from "../parts";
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

  const review = <span className="mini-b">{tr("قيد المراجعة", "Under review")}</span>;
  const who = (r) => (
    <div className="ot-who">
      <span className="ot-av" aria-hidden="true">{r.initials}</span>
      <span className="stack">
        <span className="ot-nm">
          <span className="ot-name">{r.name}</span>
          {r.review && review}
        </span>
        <small className="num">
          {r.bank}
          {r.last4 && <> · <bdi dir="ltr">•••• {r.last4}</bdi></>}
        </small>
      </span>
    </div>
  );
  const cols = [
    { key: "who", header: tr("المالك والحساب البنكي", "Owner and bank account"), render: who },
    ...(mode === "tablet"
      ? []
      : [{ key: "props", header: tr("العقارات", "Properties"), render: (r) => <span className="stack"><span className="strong-n">{r.propsTxt}</span><small className="num">{r.unitsTxt}</small></span> }]),
    { key: "collected", header: tr("المحصّل", "Collected"), align: "end", nowrap: true, render: (r) => <Amt txt={r.collectedTxt} unit={unit} /> },
    { key: "kept", header: tr("العمولة والرسوم", "Commission and fees"), align: "end", nowrap: true, cls: "c-mut", render: (r) => <Amt txt={r.keptAllTxt} unit={unit} /> },
    { key: "share", header: tr("حصة المالك", "Owner's share"), align: "end", nowrap: true, cls: "c-strong", render: (r) => <Amt txt={r.shareTxt} unit={unit} /> },
    { key: "sent", header: tr("المحوَّل", "Transferred"), align: "end", nowrap: true, cls: "c-ok", render: (r) => <Amt txt={r.transferredTxt} unit={unit} /> },
    {
      key: "wait",
      header: tr("بانتظار التحويل", "Waiting"),
      align: "end",
      nowrap: true,
      render: (r) => (
        <span className="stack">
          <span className={r.waiting > 0 ? "c-warn" : "c-mut"}>
            <Amt txt={r.waitingTxt} unit={unit} />
          </span>
          <small className="num">{r.waitingNTxt}</small>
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
                <span className="num strong-n">{r.lastTxt}</span>
                <small className="num">{r.lastRef}</small>
              </span>
            ),
          },
        ]),
  ];

  const empty = !listQ.isLoading && !rows.length;
  const filtered = !!(f.q || f.property || f.show);
  return (
    <>
      <Crumbs en={en} tr={tr} items={[[tr("تحويلات الملاك", "Owner transfers")]]} />
      <div className="phd">
        <div className="phd-t">
          <h1>{tr("تحويلات الملاك", "Owner transfers")}</h1>
          <span className="phd-s">{tr("ما حصّلته ماي فاتورة إلكترونياً لكل مالك، وما أرسلته إلى حسابه البنكي.", "What MyFatoorah collected online for each owner, and what it has sent to their bank.")}</span>
        </div>
        <div className="phd-a">
          <PeriodFields f={f} set={set} tr={tr} en={en} />
        </div>
      </div>

      {listQ.isError && (
        <Note tone="danger" title={tr("تعذّر التحميل", "Couldn't load")}>
          {tr("تعذّر تحميل تحويلات الملاك. حاول مرة أخرى.", "Owner transfers couldn't be loaded. Please try again.")}
        </Note>
      )}

      {listQ.isLoading ? (
        <KpiSkeleton />
      ) : (
        <KpiCarousel className="stats" tr={tr} aria-label={tr("ملخص تحويلات الملاك", "Owner transfers at a glance")}>
          <Kpi navy label={tr("المحصّل إلكترونياً", "Collected online")} value={vm.collected.value} unit={unit} icon="card" delta={vm.collected.delta} />
          <Kpi label={tr("حصة الملاك", "Owners' share")} value={vm.share.value} unit={unit} icon="pie" delta={vm.share.delta} tone="muted" />
          <Kpi label={tr("بانتظار التحويل من ماي فاتورة", "Waiting at MyFatoorah")} value={vm.waiting.value} unit={unit} icon="clock" delta={vm.waiting.delta} tone="warning" warn />
          <Kpi label={tr("المحوَّل للملاك", "Transferred to owners")} value={vm.transferred.value} unit={unit} icon="check" delta={vm.transferred.delta} tone="success" />
        </KpiCarousel>
      )}

      <section className="wcard" aria-label={tr("الملاك", "Owners")}>
        <div className="ot-bar">
          <h2>
            {tr("الملاك", "Owners")} <span className="num muted">· {rows.length}</span>
          </h2>
          <label className="sbox">
            <DIcon name="search" size={16} />
            <input type="search" className="pin" dir={dir} value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr("المالك أو صاحب الحساب أو الآيبان", "Owner, account holder or IBAN")} aria-label={tr("البحث في الملاك", "Search owners")} />
          </label>
          <Select label={tr("العقار", "Property")} value={f.property} onChange={(property) => set({ property })} options={propOpts} />
          <Select label={tr("عرض", "Show")} value={f.show} onChange={(show) => set({ show })} options={OWNER_SHOW.map(([k, e, a]) => [k, en ? e : a])} />
        </div>
        {empty ? (
          <div className="empty">
            <b className="hd">{tr("لا يوجد ملاك مطابقون لهذه الفلاتر", "No owners match these filters")}</b>
            {filtered && (
              <button
                type="button"
                className="lnk"
                onClick={() => {
                  setQ("");
                  set({ q: "", property: "", show: "" });
                }}
              >
                {tr("مسح الفلاتر", "Clear filters")}
              </button>
            )}
          </div>
        ) : mode === "mobile" ? (
          <div className="ot-cards">
            {rows.map((r) => (
              <GCard
                key={r.id}
                onClick={() => open(r)}
                head={who(r)}
                facts={[
                  [tr("المحصّل", "Collected"), <span className="num">{r.collectedTxt}</span>],
                  [tr("حصة المالك", "Owner's share"), <span className="num">{r.shareTxt}</span>],
                  [tr("المحوَّل", "Transferred"), <span className="num">{r.transferredTxt}</span>],
                  [tr("بانتظار التحويل", "Waiting"), <span className={`num ${r.waiting > 0 ? "c-warn" : ""}`}>{r.waitingTxt}</span>],
                  [tr("العقارات", "Properties"), r.propsTxt, "w2"],
                ]}
              />
            ))}
          </div>
        ) : (
          <WTable
            mk
            cols={cols}
            rows={rows}
            onRow={open}
            tr={tr}
            dir={dir}
            className="in-card ot-t"
            foot={{
              who: tr(`الإجمالي · ${rows.length} ملاك`, `Total · ${rows.length} ${rows.length === 1 ? "owner" : "owners"}`),
              collected: <Amt txt={foot.collected} unit={unit} />,
              kept: <Amt txt={foot.kept} unit={unit} />,
              share: <Amt txt={foot.share} unit={unit} />,
              sent: <Amt txt={foot.transferred} unit={unit} />,
              wait: (
                <span className="c-warn">
                  <Amt txt={foot.waiting} unit={unit} />
                </span>
              ),
            }}
          />
        )}
        <div className="ot-foot num">
          {tr(`المبالغ بالدينار الكويتي · ${period} · اضغط على المالك لعرض مدفوعاته وتحويلاته.`, `Amounts in KD · ${period} · Click an owner to see their payments and transfers.`)}
        </div>
      </section>

      <div className="py-help">
        <DIcon name="info" size={20} />
        <span>
          {tr(
            "\"بانتظار التحويل\" هو حصة الملاك من مدفوعات البطاقات التي لم ترسلها ماي فاتورة بعد، وعادةً ما يصل خلال يوم إلى يومي عمل. الملاك الذين حساباتهم قيد المراجعة يُحوَّل لهم بعد أن تتحقق ماي فاتورة من الحساب.",
            "Waiting is the owners' share of card payments that MyFatoorah hasn't sent yet, usually 1 to 2 working days. Owners with an account under review are paid once MyFatoorah verifies it.",
          )}
        </span>
      </div>
      {listQ.isFetching && !listQ.isLoading && <span className="sr" role="status">{tr("جارٍ التحديث", "Updating")}</span>}
    </>
  );
}

export default function OwnerTransfers() {
  return <OwnerShell>{(ctx) => <Page {...ctx} />}</OwnerShell>;
}
