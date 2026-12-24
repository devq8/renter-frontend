// Checkout building blocks (../mullak_frontend_web/src/design/mullak/CheckoutBody.dc.html), wired to
// the live checkout data (see model.js): page header, contract cards with
// their invoices, the payment summary and the pay buttons.
import React, { useState } from "react";
import { useLang } from "../auth/flow/lang";
import { logoReverse, logoAlt } from "../../assets/warba/logos";
import KnetLogo from "../../assets/images/knet.png";
import AppleMark from "../../assets/images/pay-applepay.svg";
import { Svg, Ltr, Money, DateText, Tag, StatusTag, Spinner } from "./ui";
import { kindLabel, invTitle, invDescription, fmtPhone, initials } from "./model";

// ---------- header ----------

// Navy bar (logo, language), then the tenant and the Checkout / Payment
// history tabs on white.
export function Header({ tenant, tab, onTab, count, showTabs }) {
  const { tr, en, toggle } = useLang();
  const [open, setOpen] = useState(false);
  const name = tenant ? (en ? tenant.nameEn : tenant.nameAr) : "";
  const other = en ? "العربية" : "English";
  const rows = tenant
    ? [
        tenant.civilId && [tr("الرقم المدني", "Civil ID"), <Ltr>{tenant.civilId}</Ltr>],
        tenant.mobile && [tr("الهاتف", "Phone"), <Ltr>{fmtPhone(tenant.mobile)}</Ltr>],
        tenant.email && [tr("البريد", "Email"), <Ltr>{tenant.email}</Ltr>],
      ].filter(Boolean)
    : [];
  return (
    <header className="co-hd">
      <div className="co-hd-bar">
        <div className="co-wrap co-hd-in">
          <img className="co-logo" src={logoReverse(en)} alt={logoAlt(en)} />
          <span className="co-flex" />
          <button type="button" className="co-hd-lang" lang={en ? "ar" : "en"} aria-label={other} title={other} onClick={toggle}>
            <Svg name="globe" size={20} />
          </button>
        </div>
      </div>
      {tenant && (
        <div className="co-wrap">
          <div className={"co-tenant" + (open ? " open" : "")}>
            <span className="co-av" aria-hidden="true">
              {initials(name, en)}
            </span>
            <div className="co-tn">
              <span className="co-ov">{tr("المستأجر", "Tenant")}</span>
              <b title={name}>{name}</b>
            </div>
            {rows.length > 0 && (
              <>
                <button
                  type="button"
                  className="co-tn-tg"
                  aria-expanded={open}
                  aria-controls="co-tn-dl"
                  aria-label={open ? tr("إخفاء بيانات المستأجر", "Hide tenant details") : tr("عرض بيانات المستأجر", "Show tenant details")}
                  onClick={() => setOpen(!open)}
                >
                  {tr("التفاصيل", "Details")}
                  <Svg name={open ? "caretUp" : "caretDown"} size={16} />
                </button>
                <dl className="co-tn-dl" id="co-tn-dl">
                  {rows.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}
          </div>
        </div>
      )}
      {showTabs && (
        <div className="co-wrap">
          <div role="tablist" aria-label={tr("الدفع", "Checkout")} className="co-tabs">
            {[
              { key: "checkout", label: tr("الدفع", "Checkout"), icon: "receipt", count },
              { key: "history", label: tr("سجل المدفوعات", "Payment history"), icon: "list" },
            ].map((it) => (
              <button
                key={it.key}
                type="button"
                role="tab"
                className="co-ttab"
                aria-selected={it.key === tab}
                onClick={() => onTab(it.key)}
              >
                <Svg name={it.icon} size={17} />
                {it.label}
                {it.count != null && <span className="cnt num">{it.count}</span>}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

// ---------- contract card ----------

const KIND_ICON = { rent: "rent", water: "water", electricity: "electricity", other: "fee" };

function InvoiceRow({ inv, on, locked, onToggle }) {
  const { tr, en } = useLang();
  const reduced = inv.discount > 0 || inv.paidBefore > 0;
  const kind = kindLabel(inv, en);
  const desc = invDescription(inv, en);
  const flip = () => {
    if (!locked) onToggle(inv);
  };
  return (
    <div
      className={"co-inv" + (on ? " on" : "") + (locked ? " locked" : "")}
      role="checkbox"
      aria-checked={on}
      aria-disabled={locked || undefined}
      aria-label={invTitle(inv, en)}
      tabIndex={locked ? -1 : 0}
      onClick={flip}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          flip();
        }
      }}
    >
      <span className="co-cb" aria-hidden="true">
        {on && <Svg name="check" size={12} w={3.5} />}
      </span>
      <span className={"co-kind" + (inv.status === "Overdue" ? " late" : "")} aria-hidden="true">
        <Svg name={KIND_ICON[inv.kind] || "fee"} size={16} />
      </span>
      <div className="co-inv-main">
        <div className="co-inv-t">
          <b>{invTitle(inv, en)}</b>
          <StatusTag status={inv.status} />
        </div>
        <div className="co-im">
          {kind && (
            <span>
              {tr("النوع", "Type")}: {kind}
            </span>
          )}
          <span>
            {tr("رقم", "No.")}: <Ltr>{inv.id}</Ltr>
          </span>
          {inv.due && (
            <span>
              {tr("الاستحقاق", "Due")}: <DateText d={inv.due} />
            </span>
          )}
          {inv.from && inv.to && (
            <span>
              {tr("الفترة", "Period")}: <DateText d={inv.from} /> – <DateText d={inv.to} />
            </span>
          )}
        </div>
        {desc && <div className="co-inv-d">{desc}</div>}
      </div>
      <div className="co-inv-r">
        {reduced && (
          <s className="co-strike">
            <Money v={inv.amount} />
          </s>
        )}
        <Money v={inv.remaining} className="co-net" />
        {inv.discount > 0 && (
          <span className="co-disc num">
            {tr("خصم", "Discount")} <bdi dir="ltr">{"−" + inv.discount.toFixed(3)}</bdi>
          </span>
        )}
        {inv.paidBefore > 0 && (
          <span className="co-paid">
            {tr("مدفوع سابقاً", "Paid earlier")} <Money v={inv.paidBefore} />
          </span>
        )}
      </div>
    </div>
  );
}

export function ContractCard({ c, sel, onToggle, blocked }) {
  const { tr, en } = useLang();
  const picked = c.invoices.filter((i) => sel.has(i.id));
  const locked = !c.flexible || blocked;
  const area = en ? c.areaEn : c.areaAr;
  const type = en ? c.typeEn : c.typeAr;
  const floor = en ? c.floorEn : c.floorAr;
  const rule = blocked
    ? tr("الدفع موقوف لهذا العقد.", "Payment is on hold for this contract.")
    : c.flexible
    ? tr(
        "اختر الفواتير أدناه. تُدفع الأقدم أولاً، وتُدفع فواتير الشهر الواحد معاً.",
        "Select the invoices below. Older months are paid first, and all invoices of one month are paid together."
      )
    : tr("يتطلب هذا العقد دفع جميع الفواتير معاً.", "This contract requires paying all invoices together.");
  return (
    <section className="co-card co-ct" aria-labelledby={"co-h-" + c.id}>
      <div className="co-ct-hd">
        <span className="co-tile" aria-hidden="true">
          <Svg name="building" size={22} />
        </span>
        <div className="co-ct-tt">
          <h3 id={"co-h-" + c.id}>{en ? c.propEn : c.propAr}</h3>
          {area && <span>{area}</span>}
        </div>
        <div className="co-ct-tags">
          {type && <Tag>{type}</Tag>}
          {c.flexible && <Tag tone="info">{tr("مرن", "Flexible")}</Tag>}
        </div>
      </div>
      <dl className="co-meta">
        <div>
          <dt>{tr("الوحدة", "Unit")}</dt>
          <dd>
            <Ltr>{en ? c.unit : c.unitAr}</Ltr>
          </dd>
        </div>
        {floor && (
          <div>
            <dt>{tr("الدور", "Floor")}</dt>
            <dd>{floor}</dd>
          </div>
        )}
        <div>
          <dt>{tr("رقم العقد", "Contract no.")}</dt>
          <dd>
            <Ltr>{c.no}</Ltr>
          </dd>
        </div>
        {c.start && (
          <div>
            <dt>{tr("تاريخ البداية", "Start date")}</dt>
            <dd>
              <DateText d={c.start} />
            </dd>
          </div>
        )}
        <div>
          <dt>{tr("الإيجار الشهري", "Monthly rent")}</dt>
          <dd>
            <Money v={c.rent} />
          </dd>
        </div>
      </dl>
      <p className="co-rule">
        <Svg name={locked ? "lock" : "checkSquare"} size={16} />
        {rule}
      </p>
      <div role="group" aria-label={tr("الفواتير", "Invoices")}>
        {c.invoices.map((i) => (
          <InvoiceRow key={i.id} inv={i} on={sel.has(i.id)} locked={locked} onToggle={onToggle} />
        ))}
      </div>
      <div className="co-ct-ft">
        <span>
          {tr("تم اختيار", "Selected")} <Ltr>{picked.length}</Ltr> {tr("من", "of")} <Ltr>{c.invoices.length}</Ltr>
        </span>
        <b>
          <Money v={picked.reduce((s, i) => s + i.remaining, 0)} />
        </b>
      </div>
    </section>
  );
}

// ---------- summary ----------

// Per-contract groups, then subtotal, discount and what was paid earlier.
export function Breakdown({ t }) {
  const { tr, en } = useLang();
  return (
    <div className="co-bd">
      {t.groups
        .filter((g) => g.n > 0)
        .map((g) => (
          <div key={g.id} className="co-bd-g">
            <span>
              <b>
                {en ? g.contract.propEn : g.contract.propAr} · {tr("الوحدة", "Unit")} {en ? g.contract.unit : g.contract.unitAr}
              </b>
              <span>
                <Ltr>{g.contract.no}</Ltr> · <Ltr>{g.n}</Ltr> {tr("فواتير", g.n === 1 ? "invoice" : "invoices")}
              </span>
            </span>
            <Money v={g.amount} className="b" />
          </div>
        ))}
      <div className="co-bd-r first">
        <span>{tr("المجموع الفرعي", "Subtotal")}</span>
        <Money v={t.sub} className="b" />
      </div>
      {t.discount > 0 && (
        <div className="co-bd-r">
          <span>{tr("الخصم", "Discount")}</span>
          <Money v={t.discount} minus className="b disc" />
        </div>
      )}
      {t.paidBefore > 0 && (
        <div className="co-bd-r">
          <span>{tr("مدفوع سابقاً", "Paid earlier")}</span>
          <Money v={t.paidBefore} minus className="b" />
        </div>
      )}
    </div>
  );
}

export function PayButtons({ disabled, busy, apple, onPay }) {
  const { tr } = useLang();
  return (
    <div className="co-paybtns">
      <button
        type="button"
        className="co-btn pri"
        disabled={disabled || !!busy}
        aria-busy={busy === "knet" || undefined}
        onClick={() => onPay("knet")}
      >
        {busy === "knet" ? (
          <>
            <Spinner size={18} className="on-dark" />
            {tr("جارٍ التحويل إلى صفحة الدفع…", "Redirecting to payment…")}
          </>
        ) : (
          <>
            <img className="co-knet" src={KnetLogo} alt="" aria-hidden="true" />
            {tr("الدفع عبر كي نت", "Pay with KNET")}
          </>
        )}
      </button>
      {apple && (
        <button
          type="button"
          className="co-btn blk"
          disabled={disabled || !!busy}
          aria-busy={busy === "applepay" || undefined}
          aria-label={tr("الدفع باستخدام Apple Pay", "Pay with Apple Pay")}
          onClick={() => onPay("applepay")}
        >
          {busy === "applepay" ? (
            <>
              <Spinner size={18} className="on-dark" />
              {tr("جارٍ التحويل…", "Redirecting…")}
            </>
          ) : (
            <img className="co-apple" src={AppleMark} alt="" aria-hidden="true" />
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
    <div className="co-card co-payto">
      <span className="co-ov">{tr("الدفع إلى", "Pay to")}</span>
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

export function Skeleton({ narrow }) {
  const { tr } = useLang();
  const B = ({ w, h = 14 }) => <span className="co-sk" style={{ width: w, height: h }} />;
  if (narrow) {
    return (
      <div className="co-card co-sk-card co-narrow" aria-busy="true" aria-label={tr("جارٍ التحميل", "Loading")}>
        <B w="30%" h={22} />
        <B w="70%" h={26} />
        <B w="50%" />
        <B w="100%" />
        <B w="100%" />
        <B w="100%" h={48} />
      </div>
    );
  }
  return (
    <div className="co-grid" aria-busy="true" aria-label={tr("جارٍ التحميل", "Loading")}>
      <div className="co-col">
        {[3, 2].map((n, k) => (
          <div key={k} className="co-card co-sk-card">
            <div className="co-sk-row">
              <B w={44} h={44} />
              <div className="co-sk-col">
                <B w="40%" h={18} />
                <B w="25%" />
              </div>
            </div>
            <div className="co-sk-grid">
              {[0, 1, 2, 3, 4].map((x) => (
                <B key={x} w="80%" />
              ))}
            </div>
            {Array.from({ length: n }, (_, x) => (
              <div key={x} className="co-sk-row line">
                <B w={20} h={20} />
                <div className="co-sk-col">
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
        <div className="co-card co-sk-card">
          <B w="40%" h={11} />
          <B w="100%" h={56} />
          <B w="70%" h={40} />
          <B w="100%" h={48} />
        </div>
      </aside>
    </div>
  );
}
