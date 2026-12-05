// Checkout building blocks, ported from src/design/Property Management
// Dashboard/co/parts.jsx and wired to the live checkout data (see model.js).
import React from "react";
import { useLang } from "../auth/flow/lang";
import { Button, Checkbox, Spinner } from "../auth/flow/ds";
import KnetLogo from "../../assets/images/knet.png";
import { Icon, X, Ltr, Money, DateText, Badge, Tag, Dl } from "./ui";
import { KIND, INVOICE_STATUS, kindLabel, invTitle, invDescription } from "./model";

export function StatusBadge({ status }) {
  const { en } = useLang();
  const x = INVOICE_STATUS[status];
  if (!x) return status ? <Badge>{status}</Badge> : null;
  return <Badge tone={x[0]}>{en ? x[2] : x[1]}</Badge>;
}

function InvoiceRow({ inv, on, locked, onToggle }) {
  const { tr, en } = useLang();
  const cid = "co-cb-" + inv.id;
  const net = inv.remaining;
  const reduced = inv.discount > 0 || inv.paidBefore > 0;
  return (
    <li className={"co-inv" + (on ? " on" : "") + (locked ? " locked" : "")}>
      {/* The whole row toggles; clicks on the checkbox's own label are left to it. */}
      <div
        className="co-inv-hit"
        onClick={(e) => {
          if (locked || (e.target.closest && e.target.closest("label"))) return;
          onToggle(inv);
        }}
      >
        <Checkbox
          id={cid}
          checked={on}
          disabled={locked}
          onChange={() => onToggle(inv)}
          aria-label={invTitle(inv, en)}
          style={{ marginTop: 3 }}
        />
        <span className="co-inv-ic">
          <Icon name={KIND[inv.kind].icon} size={18} />
        </span>
        <span className="co-inv-main">
          <span className="co-inv-t">
            <b>{invTitle(inv, en)}</b>
            <StatusBadge status={inv.status} />
          </span>
          <span className="co-inv-m">
            {kindLabel(inv, en) && (
              <span>
                {tr("النوع", "Type")} <b className="co-type">{kindLabel(inv, en)}</b>
              </span>
            )}
            <span>
              {tr("رقم", "No.")} <Ltr>{inv.id}</Ltr>
            </span>
            <span>
              {tr("الاستحقاق", "Due")} <DateText d={inv.due} />
            </span>
            {inv.from && inv.to && (
              <span>
                {tr("الفترة", "Period")} <DateText d={inv.from} /> – <DateText d={inv.to} />
              </span>
            )}
          </span>
          {invDescription(inv, en) && <span className="co-inv-d">{invDescription(inv, en)}</span>}
        </span>
        <span className="co-inv-r">
          {reduced ? (
            <>
              <span className="co-inv-dk">
                <Money v={inv.amount} className="co-strike" />
                <Money v={net} className="b" />
                {inv.discount > 0 && (
                  <span className="co-disc">
                    {tr("خصم", "Discount")} <Ltr>{"−" + inv.discount.toFixed(3)}</Ltr>
                  </span>
                )}
                {inv.paidBefore > 0 && (
                  <span className="co-part">
                    {tr("مدفوع سابقاً", "Paid earlier")} <Money v={inv.paidBefore} />
                  </span>
                )}
              </span>
              <dl className="co-inv-bd">
                <div>
                  <dt>{tr("المبلغ", "Amount")}</dt>
                  <dd>
                    <Money v={inv.amount} />
                  </dd>
                </div>
                {inv.discount > 0 && (
                  <div className="disc">
                    <dt>{tr("الخصم", "Discount")}</dt>
                    <dd>
                      <Money v={inv.discount} minus />
                    </dd>
                  </div>
                )}
                <div className="net">
                  <dt>{tr("الصافي", "Net amount")}</dt>
                  <dd>
                    <Money v={net} className="b" />
                  </dd>
                </div>
              </dl>
            </>
          ) : (
            <Money v={net} className="b" />
          )}
        </span>
      </div>
    </li>
  );
}

export function ContractCard({ c, sel, onToggle, blocked }) {
  const { tr, en } = useLang();
  const picked = c.invoices.filter((i) => sel.has(i.id));
  const locked = !c.flexible || blocked;
  return (
    <section className="co-ct" aria-labelledby={"co-h-" + c.id}>
      <header className="co-ct-hd">
        <span className="co-ct-ic">
          <Icon name="Business" size={22} />
        </span>
        <div className="co-ct-tt">
          <h3 id={"co-h-" + c.id}>{en ? c.propEn : c.propAr}</h3>
          {(en ? c.areaEn : c.areaAr) && <span>{en ? c.areaEn : c.areaAr}</span>}
        </div>
        <div className="co-ct-tags">
          {(en ? c.typeEn : c.typeAr) && <Tag>{en ? c.typeEn : c.typeAr}</Tag>}
          {c.flexible && <Tag selected>{tr("مرن", "Flexible")}</Tag>}
        </div>
      </header>
      <Dl
        className="co-ct-meta"
        rows={[
          [tr("الوحدة", "Unit"), <Ltr>{en ? c.unit : c.unitAr}</Ltr>],
          (en ? c.floorEn : c.floorAr) && [tr("الطابق", "Floor"), en ? c.floorEn : c.floorAr],
          [tr("رقم العقد", "Contract no."), <Ltr>{c.no}</Ltr>],
          c.start && [tr("تاريخ البدء", "Start date"), <DateText d={c.start} />],
          [tr("الإيجار الشهري", "Monthly rent"), <Money v={c.rent} />],
        ]}
      />
      <p className="co-ct-rule">
        <X name={!locked ? "check" : "lock"} size={15} />
        {blocked
          ? tr("الدفع موقوف لهذا العقد.", "Payment is on hold for this contract.")
          : c.flexible
          ? tr("يرجى اختيار الفواتير بالأسفل", "Please select the invoices below")
          : tr("هذا العقد يتطلب دفع جميع الفواتير معاً.", "This contract requires paying all invoices together.")}
      </p>
      <ul className="co-invs">
        {c.invoices.map((i) => (
          <InvoiceRow key={i.id} inv={i} on={sel.has(i.id)} locked={locked} onToggle={onToggle} />
        ))}
      </ul>
      <footer className="co-ct-ft">
        <span>
          {tr("المحدد", "Selected")} <Ltr>{picked.length}</Ltr> {tr("من", "of")} <Ltr>{c.invoices.length}</Ltr>
        </span>
        <Money v={picked.reduce((s, i) => s + i.remaining, 0)} className="b" />
      </footer>
    </section>
  );
}

export function Breakdown({ t }) {
  const { tr, en } = useLang();
  return (
    <dl className="co-sum-dl">
      {t.groups.length > 1 &&
        t.groups.map((g) => (
          <div key={g.id} className="ct">
            <dt>
              <b>
                {en ? g.contract.propEn : g.contract.propAr} · {en ? g.contract.unit : g.contract.unitAr}
              </b>
              <span>
                <Ltr>{g.contract.no}</Ltr> · <Ltr>{g.n}</Ltr> {tr("فواتير", g.n === 1 ? "invoice" : "invoices")}
              </span>
            </dt>
            <dd>
              <Money v={g.amount} />
            </dd>
          </div>
        ))}
      <div>
        <dt>{tr("المجموع الفرعي", "Subtotal")}</dt>
        <dd>
          <Money v={t.sub} />
        </dd>
      </div>
      {t.discount > 0 && (
        <div className="disc">
          <dt>{tr("الخصم", "Discount")}</dt>
          <dd>
            <Money v={t.discount} minus />
          </dd>
        </div>
      )}
      {t.paidBefore > 0 && (
        <div>
          <dt>{tr("مدفوع سابقاً", "Paid earlier")}</dt>
          <dd>
            <Money v={t.paidBefore} minus />
          </dd>
        </div>
      )}
    </dl>
  );
}

export function PayButtons({ disabled, busy, apple, onPay, compact }) {
  const { tr } = useLang();
  return (
    <div className={"co-paybtns" + (compact ? " compact" : "")}>
      <Button
        size="lg"
        block
        disabled={disabled && !busy}
        loading={busy === "knet"}
        onClick={() => onPay("knet")}
        style={busy && busy !== "knet" ? { opacity: 0.5 } : null}
      >
        {busy === "knet" ? (
          tr("جارٍ التحويل إلى صفحة الدفع…", "Redirecting to payment…")
        ) : (
          <>
            <span className="co-knet">
              <img src={KnetLogo} alt="" />
            </span>
            {tr("ادفع عبر كي نت", "Pay with KNET")}
          </>
        )}
      </Button>
      {apple && (
        <button
          type="button"
          className="co-apple"
          disabled={disabled || !!busy}
          aria-label={tr("ادفع باستخدام Apple Pay", "Pay with Apple Pay")}
          onClick={() => onPay("applepay")}
        >
          {busy === "applepay" ? (
            <>
              <Spinner size={18} color="#fff" />
              {tr("جارٍ التحويل…", "Redirecting…")}
            </>
          ) : (
            <bdi dir="ltr" className="ap">
              <X name="apple" size={20} />
              Pay
            </bdi>
          )}
        </button>
      )}
    </div>
  );
}

// "Pay to": shown only when the tenant owes more than one company.
export function PayTo({ companies, value, onChange }) {
  const { tr, en } = useLang();
  return (
    <div className="co-payto">
      <span className="ov">{tr("الدفع إلى", "Pay to")}</span>
      <div className="co-payto-l" role="group" aria-label={tr("الدفع إلى", "Pay to")}>
        {companies.map((c) => (
          <button key={c.id} type="button" aria-pressed={c.id === value} onClick={() => onChange(c.id)}>
            {en ? c.nameEn : c.nameAr}
          </button>
        ))}
      </div>
      <p>{tr("يتم الدفع لكل شركة على حدة، ولكل منها إيصال مستقل.", "Each company is paid separately and sends its own receipt.")}</p>
    </div>
  );
}

export function Skeleton() {
  const { tr } = useLang();
  const B = ({ w, h = 14 }) => <span className="co-sk" style={{ width: w, height: h }} />;
  return (
    <div className="co-grid" aria-busy="true" aria-label={tr("جارٍ التحميل", "Loading")}>
      <div className="co-col">
        <div className="co-sk-card" style={{ padding: 16 }}>
          <B w="60%" />
        </div>
        {[4, 2].map((n, k) => (
          <div key={k} className="co-sk-card">
            <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
              <B w={44} h={44} />
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
                <B w="40%" h={18} />
                <B w="25%" />
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16 }}>
              {[0, 1, 2, 3].map((x) => (
                <B key={x} w="80%" />
              ))}
            </div>
            {Array.from({ length: n }, (_, x) => (
              <div key={x} style={{ display: "flex", gap: 14, alignItems: "center", paddingTop: 14, borderTop: "1px solid var(--border-hairline)" }}>
                <B w={18} h={18} />
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
                  <B w="45%" />
                  <B w="70%" h={11} />
                </div>
                <B w={90} h={18} />
              </div>
            ))}
          </div>
        ))}
      </div>
      <aside className="co-side">
        <div className="co-sk-card">
          <B w="40%" h={11} />
          <B w="70%" h={40} />
          <B w="100%" />
          <B w="100%" />
          <B w="100%" h={52} />
        </div>
      </aside>
    </div>
  );
}
