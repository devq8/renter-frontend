// Contract details, ported from the Claude Design file
// src/design/project/warba/ContractDetailsAR.dc.html (Arabic RTL, with the
// English LTR variant). See model.js for how each figure is derived.
//
// The design's renew, edit, change-status and send-reminder dialogs are not
// here: the backend has no endpoints for them yet (rentals/APIs/urls.py).
import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import "../../../assets/warba/tokens.css";
import "../../dashboard/home/home.css";
import "../../properties/properties.css";
import "./contract-details.css";
import { StatCard, ChevronPattern } from "../../dashboard/home/parts";
import { Alert, Button } from "../../auth/flow/ds";
import InitialsAvatar from "../../../utils/InitialsAvatar";
import KpiCarousel from "../../../utils/KpiCarousel";
import HeaderFilter, { FilterOption } from "../../../utils/HeaderFilter";
import { LangProvider, useLang } from "../../auth/flow/lang";
import { getContractDetails } from "../../../utils/api/contracts";
import { getInvoices } from "../../../utils/api/invoices";
import { fmtKD } from "../../dashboard/home/model";
import { buildContract, waNumber } from "./model";
import EndContractModal from "../end/EndContractModal";
import { EditContractModal, RenewContractModal } from "../terms/TermsModals";
import DepositCard from "./DepositCard";
import { useAccount } from "../../../utils/auth/account";
import icons from "./icons";

const PAGE = 10;

function Icon({ name, size = 20, style }) {
  const d = icons[name];
  if (!d) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox={d.viewBox}
      fill="none"
      aria-hidden="true"
      style={{ display: "block", flex: "none", ...style }}
      dangerouslySetInnerHTML={{ __html: d.body }}
    />
  );
}

function Badge({ tone, dot, children }) {
  return (
    <span className={`wc-badge ${tone}`}>
      {dot && <i />}
      {children}
    </span>
  );
}

const WaGlyph = ({ size = 16 }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="#25D366" style={{ flexShrink: 0 }}>
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.85 9.85 0 0 0 12.04 2Zm5.8 14.1c-.24.68-1.42 1.3-1.95 1.35-.5.05-.97.23-3.27-.68-2.77-1.09-4.52-3.93-4.66-4.11-.13-.18-1.11-1.48-1.11-2.82 0-1.34.7-2 .95-2.28.25-.27.54-.34.72-.34l.52.01c.17 0 .39-.06.61.47.24.56.79 1.92.86 2.06.07.14.11.3.02.48-.09.18-.14.3-.27.46-.14.16-.29.36-.41.48-.14.14-.28.29-.12.56.16.27.71 1.17 1.52 1.9 1.05.93 1.93 1.22 2.2 1.36.27.14.43.11.59-.07.16-.18.68-.79.86-1.06.18-.27.36-.23.61-.14.25.09 1.59.75 1.86.89.27.14.45.2.52.32.07.11.07.66-.17 1.33Z" />
  </svg>
);
const SmsGlyph = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 5h16v11H9l-5 4V5Z" />
    <path d="M8 10h8M8 13h5" />
  </svg>
);
const MailGlyph = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="var(--info, #3b7bd8)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </svg>
);
const FlexGlyph = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 11a8 8 0 0 0-14.3-4.9L4 8" />
    <path d="M4 3v5h5" />
    <path d="M4 13a8 8 0 0 0 14.3 4.9L20 16" />
    <path d="M20 21v-5h-5" />
  </svg>
);
const CopyGlyph = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6">
    <rect x="8.5" y="8.5" width="11" height="11" rx="2" />
    <path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" />
  </svg>
);

function CopyButton({ value, tr }) {
  const [done, setDone] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  const label = done ? tr("تم النسخ", "Copied") : tr("نسخ", "Copy");
  const copy = () => {
    const ok = () => {
      setDone(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setDone(false), 1500);
    };
    if (navigator.clipboard) navigator.clipboard.writeText(value).then(ok, ok);
    else ok();
  };
  return (
    <button type="button" className="wc-cpy" onClick={copy} title={label} aria-label={label} disabled={!value}>
      {done ? (
        <span style={{ color: "var(--success)", display: "inline-flex" }}>
          <Icon name="Checkmark" size={15} />
        </span>
      ) : (
        <CopyGlyph />
      )}
      {done && (
        <span className="wc-cpy-tip" role="status">
          {label}
        </span>
      )}
    </button>
  );
}

// "More" dropdown: closes on outside click and Escape, like the design's <details>.
function MoreMenu({ label, children }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const out = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const key = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", out, true);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", out, true);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  return (
    <div className="wc-dd" ref={ref}>
      <button type="button" className="wc-icbtn" aria-label={label} title={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Icon name="EllipsisHorizontal" size={20} />
      </button>
      {open && (
        <div className="wc-menu" role="menu" onClick={() => setOpen(false)}>
          {children}
        </div>
      )}
    </div>
  );
}

function Header({ vm, en, tr, onNewInvoice, onEnd, onPayLink, onEdit, onRenew }) {
  const signed = vm.docs.find((d) => d.signed) || vm.docs[0];
  return (
    <div className="wc-head">
      <div style={{ display: "flex", alignItems: "center", gap: 16, minWidth: 0 }}>
        <span className="wc-hico">
          <Icon name="DocumentText" size={28} />
        </span>
        <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
          <div className="wc-htrow">
            <h1 className="brand greet" dir="auto">
              {vm.tenant}
            </h1>
            <span title={vm.statusLabel} style={{ display: "inline-flex" }}>
              <Badge tone={vm.tone} dot>
                <span className="wc-hl">{vm.statusLabel}</span>
              </Badge>
            </span>
            {vm.flex && (
              <span className="wc-hchip" title={tr("مرن", "Flexible")}>
                <FlexGlyph />
                <span className="wc-hl">{tr("مرن", "Flexible")}</span>
              </span>
            )}
          </div>
          <span style={{ color: "var(--text-muted)" }}>
            <span dir="auto">{vm.propName}</span>
            {vm.unitTxt && <> · {vm.unitTxt}</>} ·{" "}
            <span className="num">
              {tr("عقد", "Contract")} №{vm.id}
            </span>
          </span>
        </div>
      </div>
      <div className="wc-actions">
        <MoreMenu label={tr("المزيد", "More")}>
          {vm.status !== "ended" && (
            <button type="button" className="wc-mi" role="menuitem" onClick={onEdit}>
              <span className="wc-tile">
                <Icon name="Pencil" size={16} />
              </span>
              {tr("تعديل العقد", "Edit contract")}
            </button>
          )}
          {signed && (
            <a href={signed.url} target="_blank" rel="noopener noreferrer" download className="wc-mi" role="menuitem">
              <span className="wc-tile">
                <Icon name="CloudDownload" size={16} />
              </span>
              {tr("تحميل نسخة العقد", "Download contract copy")}
            </a>
          )}
          <button type="button" className="wc-mi" role="menuitem" onClick={onNewInvoice}>
            <span className="wc-tile">
              <Icon name="Receipt" size={16} />
            </span>
            {tr("فاتورة جديدة", "New invoice")}
          </button>
          {vm.status !== "ended" && (
            <div className="wc-msep">
              <button type="button" className="wc-mi danger" role="menuitem" onClick={onEnd}>
                <span className="ic">
                  <Icon name="Ban" size={18} />
                </span>
                {tr("إنهاء العقد", "End contract")}
              </button>
            </div>
          )}
        </MoreMenu>
        {vm.pending > 0 && vm.payId && (
          <Button variant="outline" onClick={onPayLink} aria-label={tr("رابط الدفع", "Payment link")}>
            <Icon name="Notifications" size={18} />
            <span className="wc-blbl">{tr("رابط الدفع", "Payment link")}</span>
          </Button>
        )}
        {vm.status !== "ended" ? (
          <Button variant="primary" onClick={onRenew} aria-label={tr("تجديد العقد", "Renew contract")}>
            <Icon name="Calendar" size={18} />
            <span className="wc-blbl">{tr("تجديد العقد", "Renew contract")}</span>
          </Button>
        ) : (
          <Button variant="primary" onClick={onNewInvoice} aria-label={tr("فاتورة جديدة", "New invoice")}>
            <Icon name="Receipt" size={18} />
            <span className="wc-blbl">{tr("فاتورة جديدة", "New invoice")}</span>
          </Button>
        )}
      </div>
    </div>
  );
}

function TermsCard({ vm, tr }) {
  const n = vm.notify;
  return (
    <div className="wc-card">
      <div className="wc-card-h">
        <h2 className="brand">{tr("تفاصيل العقد", "Contract terms")}</h2>
        <span className={`wc-chip ${vm.flex ? "on" : ""}`}>{vm.payLong}</span>
      </div>
      <div style={{ padding: "20px 20px 4px", display: "flex", flexDirection: "column", gap: 10 }}>
        <div className="wc-term">
          <span style={{ width: `${vm.elapsed}%`, background: vm.barColor }} />
          {!vm.done && <i style={{ insetInlineStart: `${vm.elapsed}%` }} />}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, fontSize: 13 }}>
          <span className="num" style={{ color: "var(--text-muted)" }}>
            {tr("البداية", "Start")} ·{" "}
            <b dir="ltr" style={{ color: "var(--text-strong)" }}>
              {vm.startTxt}
            </b>
          </span>
          <span style={{ color: "var(--text-strong)", fontWeight: 700, whiteSpace: "nowrap" }}>{vm.termMid}</span>
          <span className="num" style={{ color: "var(--text-muted)" }}>
            {tr("النهاية", "End")} ·{" "}
            <b dir="ltr" style={{ color: "var(--text-strong)" }}>
              {vm.endTxt}
            </b>
          </span>
        </div>
      </div>
      <div className="wc-facts">
        {vm.facts.map((f) => (
          <div className="wc-fact" key={f.k}>
            <span className="wc-ov">{f.k}</span>
            <b
              className="num"
              dir={f.ltr ? "ltr" : undefined}
              style={{ color: f.accent ? "var(--accent-press)" : f.muted ? "var(--text-muted)" : "var(--text-strong)" }}
            >
              {f.v}
            </b>
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{f.s}</span>
          </div>
        ))}
      </div>
      <div className="wc-fsec">
        <span className="wc-ov">{tr("الإشعارات", "Notifications")}</span>
      </div>
      <div className="wc-facts wc-facts-n">
        <div className="wc-fact">
          <span className="wc-ov">{tr("طريقة الإشعار", "Notification method")}</span>
          <b style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            {n.key === "wa" && <WaGlyph />}
            {n.key === "sms" && <SmsGlyph />}
            {n.key === "em" && <MailGlyph />}
            {n.label}
          </b>
        </div>
        <div className="wc-fact">
          <span className="wc-ov">{tr("هاتف الإشعار", "Notification mobile")}</span>
          <span className="wc-vrow">
            {n.phone && <CopyButton value={n.phone.replace(/\s/g, "")} tr={tr} />}
            <b className="num" dir="ltr">
              {n.phone || "—"}
            </b>
          </span>
        </div>
        <div className="wc-fact">
          <span className="wc-ov">{tr("بريد الإشعار", "Notification email")}</span>
          <span className="wc-vrow">
            {n.email && <CopyButton value={n.email} tr={tr} />}
            <b dir="ltr" style={{ overflowWrap: "anywhere", minWidth: 0 }}>
              {n.email || "—"}
            </b>
          </span>
        </div>
      </div>
    </div>
  );
}

function InvoicesCard({ vm, en, tr, loading, error }) {
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");
  const [shown, setShown] = useState(PAGE);
  const sentinel = useRef(null);
  const list = vm.invoices[filter];
  const visible = list.slice(0, shown);
  const more = shown < list.length;

  // Load the next page when the end of the list scrolls into view.
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !more || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && setShown((n) => n + PAGE), { rootMargin: "120px" });
    io.observe(el);
    return () => io.disconnect();
  }, [more, filter, shown]);

  const tabs = [
    ["all", tr("الكل", "All"), vm.invoices.all.length],
    ["unpaid", tr("غير مدفوعة", "Unpaid"), vm.invoices.unpaid.length],
    ["paid", tr("مدفوعة", "Paid"), vm.invoices.paid.length],
  ];
  const pick = (k) => {
    setFilter(k);
    setShown(PAGE);
  };
  const kd = tr("د.ك", "KD");
  const go = (id) => navigate(`/invoices/${id}`);
  // The Status column's filter (All / Unpaid / Paid); picking closes the popover.
  const statusOptions = (close) =>
    tabs.map(([k, label, count]) => (
      <FilterOption key={k} checked={filter === k} count={count} onSelect={() => (pick(k), close())}>
        {label}
      </FilterOption>
    ));

  return (
    <div className="wc-card">
      <div className="wc-card-h" style={{ paddingBlock: 0, flexWrap: "wrap" }}>
        <h2 className="brand" style={{ padding: "16px 0" }}>
          {tr("الفواتير", "Invoices")}
        </h2>
        {/* Phones (cards, no table header): the same filter as a funnel in the card header. */}
        <span className="wc-invfl">
          <HeaderFilter label="" title={tr("تصفية الفواتير", "Filter invoices")} icon="funnel" active={filter !== "all"}>
            {statusOptions}
          </HeaderFilter>
        </span>
      </div>
      {loading ? (
        <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 10 }} aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="wc-skel" style={{ minHeight: 44 }} />
          ))}
        </div>
      ) : error ? (
        <p style={{ margin: 0, padding: 20, color: "var(--error)" }}>{tr("تعذّر تحميل الفواتير.", "Could not load the invoices.")}</p>
      ) : list.length === 0 ? (
        <p style={{ margin: 0, padding: 20, color: "var(--text-muted)" }}>
          {filter === "all" ? (
            tr("لا توجد فواتير.", "No invoices.")
          ) : (
            <>
              {tr("لا توجد فواتير بهذه الحالة.", "No invoices with this status.")}{" "}
              <button type="button" className="wp-link" onClick={() => pick("all")}>
                {tr("عرض كل الفواتير", "Show all invoices")}
              </button>
            </>
          )}
        </p>
      ) : (
        <>
          <div style={{ overflowX: "auto" }}>
            <table className="wc-invt">
              <thead>
                <tr>
                  <th>{tr("الفاتورة", "Invoice")}</th>
                  <th>{tr("البيان", "Description")}</th>
                  <th className="c-due">{tr("تاريخ الاستحقاق", "Due date")}</th>
                  <th>{tr("المبلغ", "Amount")}</th>
                  <th>
                    <HeaderFilter label={tr("الحالة", "Status")} title={tr("تصفية الفواتير", "Filter invoices")} icon="funnel" active={filter !== "all"}>
                      {statusOptions}
                    </HeaderFilter>
                  </th>
                  <th className="c-r" aria-hidden="true" />
                </tr>
              </thead>
              <tbody>
                {visible.map((v) => (
                  <tr
                    key={v.id}
                    className="wc-prow"
                    tabIndex={0}
                    onClick={() => go(v.id)}
                    onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), go(v.id))}
                  >
                    <td className="num" style={{ fontWeight: 700, color: "var(--text-strong)" }}>
                      №{v.id}
                    </td>
                    <td>
                      <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                        <span dir="auto" className="wc-ell" style={{ color: "var(--text-strong)" }}>
                          {v.title}
                        </span>
                        <span className="wc-ell" style={{ fontSize: 12, color: "var(--text-muted)" }}>
                          {v.sub}
                        </span>
                      </div>
                    </td>
                    <td className="num c-due">
                      <span dir="ltr">{v.due}</span>
                    </td>
                    <td className="num" style={{ fontWeight: 700, color: "var(--text-strong)" }}>
                      <span dir="ltr">{fmtKD(v.amount)}</span> {kd}
                    </td>
                    <td>
                      <Badge tone={v.tone}>{v.label}</Badge>
                    </td>
                    <td className="c-r" style={{ color: "var(--text-muted)" }}>
                      <Icon name={en ? "ChevronForward" : "ChevronBack"} size={18} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="wc-invcards">
              {visible.map((v) => (
                <Link key={v.id} to={`/invoices/${v.id}`} className="wc-gcard">
                  <div style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid var(--border-hairline)" }}>
                    <div style={{ display: "flex", flexDirection: "column", minWidth: 0, flex: 1 }}>
                      <span dir="auto" style={{ fontWeight: 700, color: "var(--text-strong)" }}>
                        {v.title}
                      </span>
                      <span className="num" style={{ fontSize: 12, color: "var(--text-muted)" }}>
                        <span dir="ltr">№{v.id}</span>
                      </span>
                    </div>
                    <Badge tone={v.tone} dot>
                      {v.label}
                    </Badge>
                  </div>
                  <div style={{ padding: "14px 16px", display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
                    <div className="wc-fact">
                      <span className="wc-ov">{tr("المبلغ", "Amount")}</span>
                      <b className="num">
                        <span dir="ltr">{fmtKD(v.amount)}</span> {kd}
                      </b>
                    </div>
                    <div className="wc-fact">
                      <span className="wc-ov">{tr("تاريخ الاستحقاق", "Due date")}</span>
                      <b className="num">
                        <span dir="ltr">{v.due}</span>
                      </b>
                      <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{v.sub}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
          <div ref={sentinel} className="wc-invfoot">
            <span>{tr(`عرض ${visible.length} من ${list.length}`, `Showing ${visible.length} of ${list.length}`)}</span>
            {more ? (
              <button type="button" className="wc-more" onClick={() => setShown((n) => n + PAGE)}>
                {tr("مرّر لتحميل المزيد", "Scroll to load more")}
              </button>
            ) : (
              list.length > PAGE && <span>{tr("تم عرض جميع الفواتير", "All invoices loaded")}</span>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function Kv({ k, children, ltr, num }) {
  return (
    <div className="wc-kv">
      <span>{k}</span>
      <b className={num ? "num" : undefined} dir={ltr ? "ltr" : "auto"}>
        {children || "—"}
      </b>
    </div>
  );
}

function TenantCard({ vm, tr }) {
  const phone = vm.phone.replace(/\s/g, "");
  return (
    <div className="wc-card">
      <div className="wc-card-h">
        <h2 className="brand">{tr("المستأجر", "Tenant")}</h2>
        {phone && (
          <div style={{ display: "flex", gap: 8 }}>
            <a className="wc-cbtn" href={`https://wa.me/${waNumber(phone)}`} target="_blank" rel="noopener noreferrer" title={tr("واتساب", "WhatsApp")} aria-label={tr("واتساب", "WhatsApp")}>
              <WaGlyph size={18} />
            </a>
            <a className="wc-cbtn" href={`tel:${phone}`} title={tr("اتصال", "Call")} aria-label={tr("اتصال", "Call")}>
              <Icon name="Call" size={18} />
            </a>
          </div>
        )}
      </div>
      <div style={{ padding: "16px 20px 6px", display: "flex", alignItems: "center", gap: 12 }}>
        <InitialsAvatar name={vm.tenantEn} size={48} />
        <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
          <span dir="auto" style={{ fontWeight: 700, color: "var(--text-strong)", fontSize: 16 }}>
            {vm.tenant}
          </span>
          <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{vm.since}</span>
        </div>
      </div>
      <div style={{ padding: "4px 20px 8px" }}>
        <Kv k={tr("الرقم المدني", "Civil ID")} ltr num>
          {vm.civil}
        </Kv>
        <Kv k={tr("الهاتف", "Mobile")} ltr num>
          {vm.phone}
        </Kv>
        <Kv k={tr("البريد الإلكتروني", "Email")} ltr>
          {vm.email}
        </Kv>
      </div>
    </div>
  );
}

function UnitCard({ vm, tr }) {
  return (
    <div className="wc-card">
      <div className="wc-card-h">
        <h2 className="brand">{tr("الوحدة", "Unit")}</h2>
        {vm.propId && (
          <Link to={`/properties/${vm.propId}`} style={{ fontSize: 14, fontWeight: 700 }}>
            {tr("عرض العقار", "View property")}
          </Link>
        )}
      </div>
      <div style={{ padding: "16px 20px 6px", display: "flex", alignItems: "center", gap: 12 }}>
        <span className="wc-uico">
          <Icon name="Business" size={20} />
        </span>
        <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
          <span style={{ fontWeight: 700, color: "var(--text-strong)", fontSize: 15 }}>
            <span dir="auto">{vm.propName}</span>
            {vm.unitTxt && <> · {vm.unitTxt}</>}
          </span>
          {vm.area && (
            <span dir="auto" style={{ fontSize: 13, color: "var(--text-muted)" }}>
              {vm.area}
            </span>
          )}
        </div>
      </div>
      <div style={{ padding: "4px 20px 8px" }}>
        <Kv k={tr("النوع", "Type")}>{vm.unitType}</Kv>
        <Kv k={tr("الطابق", "Floor")}>{vm.floor}</Kv>
      </div>
    </div>
  );
}

function DocsCard({ vm, tr }) {
  return (
    <div className="wc-card">
      <div className="wc-card-h">
        <h2 className="brand">{tr("المستندات", "Documents")}</h2>
      </div>
      <div style={{ padding: 8, display: "flex", flexDirection: "column", gap: 2 }}>
        {vm.docs.length === 0 ? (
          <p style={{ margin: 0, padding: "10px 12px", fontSize: 14, color: "var(--text-muted)" }}>{tr("لا توجد مستندات.", "No documents.")}</p>
        ) : (
          vm.docs.map((d) => (
            <div className="wc-doc" key={d.id}>
              <span className="wc-tile">
                <Icon name="DocumentText" size={16} />
              </span>
              <div style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
                <span dir="auto" style={{ fontSize: 14, fontWeight: 700, color: "var(--text-strong)" }}>
                  {d.title}
                </span>
                <span className="num wc-ell" dir="ltr" style={{ fontSize: 12, color: "var(--text-muted)", textAlign: "start" }}>
                  {d.file} · {d.date}
                </span>
              </div>
              <a className="wc-icbtn sm" href={d.url} target="_blank" rel="noopener noreferrer" download title={tr("تحميل", "Download")} aria-label={tr("تحميل", "Download")}>
                <Icon name="CloudDownload" size={18} />
              </a>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function ActivityCard({ vm, tr }) {
  if (!vm.acts.length) return null;
  return (
    <div className="wc-card">
      <div className="wc-card-h">
        <h2 className="brand">{tr("سجل النشاط", "Activity")}</h2>
      </div>
      <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column" }}>
        {vm.acts.map((a, i) => (
          <div className="wc-tl" key={i}>
            <i style={a.ring ? { background: "var(--surface-card)", border: `2px solid ${a.ring}` } : { background: a.dot }} />
            <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
              <span dir="auto" style={{ fontSize: 14, color: "var(--text-strong)", fontWeight: 500 }}>
                {a.t}
              </span>
              <span className="num" style={{ fontSize: 12, color: "var(--text-muted)" }}>
                <span dir="ltr">{a.d}</span>
                {a.s}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ContractDetailsView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { en, dir, lang, tr } = useLang();
  const isAdmin = !!useAccount().data?.is_admin;
  // ?end=1 / ?edit=1 / ?renew=1 open those dialogs (the Contracts list's row menu
  // and the old /contracts/:id/end route land here).
  const [params, setParams] = useSearchParams();
  const [ending, setEnding] = useState(params.get("end") === "1");
  const [dialog, setDialog] = useState(params.get("edit") === "1" ? "edit" : params.get("renew") === "1" ? "renew" : null);
  const dropParam = (k) => {
    if (params.has(k)) {
      params.delete(k);
      setParams(params, { replace: true });
    }
  };
  const closeEnd = () => {
    setEnding(false);
    dropParam("end");
  };
  const closeDialog = () => {
    setDialog(null);
    dropParam("edit");
    dropParam("renew");
  };

  const contractQ = useQuery(["contract", id], () => getContractDetails(id).then((r) => r.data));
  const invoicesQ = useQuery(["invoices", id], () => getInvoices({ contract_id: id }));

  const crumbs = (
    <nav className="wp-crumbs" aria-label={tr("مسار التنقل", "Breadcrumb")}>
      <Link to="/dashboard">{tr("الرئيسية", "Home")}</Link>
      <span className="sep" aria-hidden="true">
        <Icon name={en ? "ChevronForward" : "ChevronBack"} size={15} />
      </span>
      <Link to="/contracts">{tr("العقود", "Contracts")}</Link>
      <span className="sep" aria-hidden="true">
        <Icon name={en ? "ChevronForward" : "ChevronBack"} size={15} />
      </span>
      <span aria-current="page" className="num">
        №{id}
      </span>
    </nav>
  );

  // The deposit's paid date for the edit dialog (the deposit summary has none).
  const depPaidAt = (() => {
    const dep = contractQ.data?.deposit;
    if (!dep?.invoice_id || !contractQ.data) return "";
    return buildContract({ contract: contractQ.data, invoices: invoicesQ.data || [], en }).depPaidAt;
  })();

  let body;
  if (contractQ.isLoading) {
    body = (
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }} aria-busy="true">
        <div className="wc-skel" style={{ minHeight: 64 }} />
        <div className="wc-stats">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="wc-skel" style={{ minHeight: 132 }} />
          ))}
        </div>
        <div className="wc-skel" style={{ minHeight: 320 }} />
      </div>
    );
  } else if (contractQ.isError || !contractQ.data) {
    const notFound = contractQ.error?.response?.status === 404;
    body = (
      <div className="wp-empty">
        {notFound ? tr("لم يتم العثور على هذا العقد.", "This contract was not found.") : tr("تعذّر تحميل العقد. حاول مرة أخرى.", "Could not load the contract. Please try again.")}{" "}
        <Link to="/contracts" style={{ fontWeight: 700 }}>
          {tr("العودة إلى العقود", "Back to contracts")}
        </Link>
      </div>
    );
  } else {
    const vm = buildContract({ contract: contractQ.data, invoices: invoicesQ.data || [], en });
    const s = vm.stats;
    const kd = tr("د.ك", "KD");
    body = (
      <>
        <Header
          vm={vm}
          en={en}
          tr={tr}
          onNewInvoice={() => navigate(`/contracts/${vm.id}/new_invoice`)}
          onEnd={() => setEnding(true)}
          onPayLink={() => navigate(`/checkout/${vm.payId}`)}
          onEdit={() => setDialog("edit")}
          onRenew={() => setDialog("renew")}
        />
        {vm.alert && (
          <Alert tone={vm.alert.tone} title={vm.alert.title} style={{ width: "100%" }}>
            {vm.alert.body}
          </Alert>
        )}
        <KpiCarousel className="wc-stats" tr={tr}>
          <div className="wh-stat" style={{ "--surface-inverse": "#1c1f2a", "--text-on-inverse": "#ffffff" }}>
            <StatCard accent arrow={false} label={tr("الإيجار الشهري", "Monthly rent")} value={s.rent} unit={kd} icon="Receipt" delta={s.rentD} />
            <ChevronPattern en={en} />
          </div>
          <div className="wh-stat">
            <StatCard
              arrow={false}
              label={tr("المدفوع حتى الآن", "Paid to date")}
              value={invoicesQ.isLoading ? "…" : s.paid}
              unit={kd}
              iconNode={<Icon name="CheckmarkCircle" size={20} />}
              delta={invoicesQ.isLoading ? null : s.paidD}
            />
          </div>
          <div className="wh-stat">
            <StatCard
              arrow={false}
              label={tr("المبلغ المتأخر", "Overdue amount")}
              value={s.owed}
              unit={kd}
              icon="Notifications"
              delta={invoicesQ.isLoading ? null : s.owedD}
              deltaDir="down"
            />
          </div>
          <div className="wh-stat">
            <StatCard
              arrow={false}
              label={tr("المدة المتبقية", "Remaining term")}
              value={s.left}
              unit={s.leftU}
              iconNode={<Icon name="Calendar" size={20} />}
              delta={s.leftD}
              deltaDir={s.leftDir}
            />
          </div>
        </KpiCarousel>
        <div className="wc-cols">
          <section className="wc-mcol">
            <TermsCard vm={vm} tr={tr} />
            <InvoicesCard key={`${vm.id}-${lang}`} vm={vm} en={en} tr={tr} loading={invoicesQ.isLoading} error={invoicesQ.isError} />
          </section>
          <aside className="wc-side">
            <DepositCard contractId={id} deposit={contractQ.data.deposit} en={en} tr={tr} isAdmin={isAdmin} Badge={Badge} />
            <TenantCard vm={vm} tr={tr} />
            <UnitCard vm={vm} tr={tr} />
            <DocsCard vm={vm} tr={tr} />
            <ActivityCard vm={vm} tr={tr} />
          </aside>
        </div>
      </>
    );
  }

  return (
    <div className="wh-root wc-root" dir={dir} lang={lang} style={{ fontFamily: en ? "var(--font-sans)" : "var(--font-arabic)" }}>
      <main className="wc-main">
        {crumbs}
        {body}
      </main>
      {contractQ.data && contractQ.data.status !== "ENDED" && (
        <>
          <EditContractModal open={dialog === "edit"} contract={contractQ.data} depPaidAt={depPaidAt} onClose={closeDialog} en={en} dir={dir} />
          <RenewContractModal open={dialog === "renew"} contract={contractQ.data} onClose={closeDialog} en={en} dir={dir} />
        </>
      )}
      <EndContractModal open={ending} contractId={id} onClose={closeEnd} onDone={() => { closeEnd(); invoicesQ.refetch(); contractQ.refetch(); }} en={en} dir={dir} />
    </div>
  );
}

// Inside the app Layout the language comes from its provider (the nav's
// language switch); standalone (tests) the page brings its own.
export default function ContractDetailsPage() {
  const outer = useLang();
  if (outer) return <ContractDetailsView />;
  return (
    <LangProvider>
      <ContractDetailsView />
    </LangProvider>
  );
}
