// Contract details, ported from the Claude Design file
// ../mullak_frontend_web/src/design/mullak/ContractDetailsBody.dc.html (ContractDetails / ContractDetailsAr
// boards). See model.js for how each figure is derived.
//
// Not here, because the backend has no endpoint for them yet
// (rentals/APIs/urls.py): the design's "Change status" dialog, the alert's
// "Send follow-up" button and the invoice-table column search / type filter.
import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import "../../../assets/warba/tokens.css";
import "./contract-details.css";
import KpiCarousel from "../../../utils/KpiCarousel";
import { initialsOf } from "../../../utils/InitialsAvatar";
import { LangProvider, useLang } from "../../auth/flow/lang";
import { getContractDetails } from "../../../utils/api/contracts";
import { getInvoices } from "../../../utils/api/invoices";
import { fmtKD } from "../../dashboard/home/model";
import { buildContract, waNumber } from "./model";
import EndContractModal from "../end/EndContractModal";
import { EditContractModal, RenewContractModal } from "../terms/TermsModals";
import DepositCard from "./DepositCard";
import { useAccount } from "../../../utils/auth/account";
import { Badge, Btn, Crumbs, Dots, IC, Ico, Kpi, Pop, chevFwd } from "../ui";

const PAGE = 10;

// "KD 650.000" / "650.000 د.ك" (design money()).
const money = (n, en) => (en ? `KD ${fmtKD(n)}` : `${fmtKD(n)} د.ك`);

function CopyButton({ value, label, tr }) {
  const [done, setDone] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  const txt = done ? tr("تم النسخ", "Copied") : tr("نسخ", "Copy");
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
    <button type="button" className={`cd-cpy${done ? " ok" : ""}`} onClick={copy} title={txt} aria-label={label ? `${txt} ${label}` : txt} disabled={!value}>
      <Ico d={done ? IC.tick : IC.copy} size={16} />
      {done && (
        <span className="cd-cpy-tip" role="status">
          {txt}
        </span>
      )}
    </button>
  );
}

function Header({ vm, tr, onNewInvoice, onEnd, onPayLink, onEdit, onRenew }) {
  const signed = vm.docs.find((d) => d.signed) || vm.docs[0];
  const running = vm.status !== "ended";
  const more = tr("إجراءات أخرى", "More actions");
  return (
    <div className="cd-head">
      <div className="cd-htitle">
        <div className="cd-htrow">
          <span className="cd-hico" aria-hidden="true">
            <Ico d={IC.doc} size={22} />
          </span>
          <h1 className="ct-h1 cd-h1" dir="auto">
            {vm.tenant}
          </h1>
          <Badge tone={vm.tone} className="cd-hbadge" title={vm.statusLabel}>
            <span className="cd-hl">{vm.statusLabel}</span>
          </Badge>
        </div>
        <span className="cd-hsub">
          <span dir="auto">{vm.propName}</span>
          {vm.unitTxt && <> · {vm.unitTxt}</>} ·{" "}
          <span className="num">
            {tr("عقد", "Contract")} <bdi dir="ltr">№{vm.id}</bdi>
          </span>
        </span>
      </div>
      <div className="cd-acts">
        <Pop label={more} button={<Dots size={20} horizontal />} minWidth={260}>
          {running && (
            <button type="button" role="menuitem" className="ct-mi" onClick={onEdit}>
              <span className="tile" aria-hidden="true">
                <Ico d={IC.pencil} size={16} />
              </span>
              {tr("تعديل العقد", "Edit contract")}
            </button>
          )}
          {running && (
            <button type="button" role="menuitem" className="ct-mi" onClick={onRenew}>
              <span className="tile" aria-hidden="true">
                <Ico d={IC.cal} size={16} />
              </span>
              {tr("تجديد العقد", "Renew contract")}
            </button>
          )}
          {signed && (
            <a href={signed.url} target="_blank" rel="noopener noreferrer" download className="ct-mi" role="menuitem">
              <span className="tile" aria-hidden="true">
                <Ico d={IC.download} size={16} />
              </span>
              {tr("تنزيل نسخة من العقد", "Download contract copy")}
            </a>
          )}
          {running && (
            <>
              <span className="ct-mdiv" />
              <button type="button" role="menuitem" className="ct-mi del" onClick={onEnd}>
                <Ico d={IC.ban} size={16} />
                {tr("إنهاء العقد", "End contract")}
              </button>
            </>
          )}
        </Pop>
        {vm.pending > 0 && vm.payId && (
          <Btn variant="outline" onClick={onPayLink} aria-label={tr("رابط الدفع", "Payment link")} title={tr("رابط الدفع", "Payment link")}>
            <Ico d={IC.link} size={18} />
            <span className="cd-blbl">{tr("رابط الدفع", "Payment link")}</span>
          </Btn>
        )}
        <Btn onClick={onNewInvoice} aria-label={tr("فاتورة جديدة", "New invoice")} title={tr("فاتورة جديدة", "New invoice")}>
          <Ico d={IC.plus} size={18} />
          <span className="cd-blbl">{tr("فاتورة جديدة", "New invoice")}</span>
        </Btn>
      </div>
    </div>
  );
}

function AlertBar({ alert }) {
  return (
    <div role="alert" className={`cd-alert ${alert.tone}`}>
      <Ico d={alert.tone === "info" ? IC.info : IC.alert} size={20} className="cd-alert-ic" />
      <div className="cd-alert-b">
        <span className="tt">{alert.title}</span>
        <span className="num bd">{alert.body}</span>
      </div>
      {/* TODO(mullak): needs backend endpoint for the design's "Send follow-up" reminder button. */}
    </div>
  );
}

function TermsCard({ vm, tr }) {
  const n = vm.notify;
  return (
    <section className="cd-card" aria-labelledby="cd-terms">
      <div className="cd-chd">
        <h2 id="cd-terms">{tr("تفاصيل العقد", "Contract terms")}</h2>
        <Badge tone="navy" dot={false}>
          {vm.payLong}
        </Badge>
      </div>
      <div className="cd-cbd cd-terms">
        <div className="cd-tline" data-st={vm.status}>
          <div className="cd-tbar">
            <span className="fill" style={{ width: `${vm.elapsed}%` }} />
            {!vm.done && <span className="mark" style={{ insetInlineStart: `${vm.elapsed}%` }} />}
          </div>
          <div className="cd-tdates num">
            <span>
              {tr("البداية", "Start")} · <b dir="ltr">{vm.startTxt}</b>
            </span>
            <span className="mid">{vm.termMid}</span>
            <span>
              {tr("النهاية", "End")} · <b dir="ltr">{vm.endTxt}</b>
            </span>
          </div>
        </div>
        <div className="cd-facts">
          {vm.facts.map((f) => (
            <div className="cd-tile" key={f.k}>
              <span className="k">{f.k}</span>
              <span className={`v num${f.accent ? " accent" : ""}${f.muted ? " muted" : ""}`} dir={f.ltr ? "ltr" : undefined}>
                {f.v}
              </span>
              {f.s && <span className="s">{f.s}</span>}
            </div>
          ))}
        </div>
        <div className="cd-notif">
          <span className="ct-ov cd-lbl">{tr("الإشعارات", "Notifications")}</span>
          <div className="cd-nfacts">
            <div className="cd-nrow">
              <span className={`cd-nic ${n.key || "none"}`} aria-hidden="true">
                <Ico d={n.key === "em" ? "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6" : IC.chat} size={18} />
              </span>
              <div className="cd-ncol">
                <span className="k">{tr("طريقة الإشعار", "Notification method")}</span>
                <span className="v">{n.label}</span>
              </div>
            </div>
            <div className="cd-nrow cd-fwide">
              <div className="cd-ncol">
                <span className="k">{tr("هاتف الإشعار", "Notification mobile")}</span>
                <span className="v num vr">
                  <bdi dir="ltr">{n.phone || "—"}</bdi>
                </span>
              </div>
              {n.phone && <CopyButton value={n.phone.replace(/\s/g, "")} label={tr("هاتف الإشعار", "Notification mobile")} tr={tr} />}
            </div>
            <div className="cd-nrow cd-fwide">
              <div className="cd-ncol">
                <span className="k">{tr("بريد الإشعار", "Notification email")}</span>
                <span className="v vr">
                  <bdi dir="ltr">{n.email || "—"}</bdi>
                </span>
              </div>
              {n.email && <CopyButton value={n.email} label={tr("بريد الإشعار", "Notification email")} tr={tr} />}
            </div>
          </div>
        </div>
      </div>
    </section>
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
    ["all", tr("الكل", "All"), vm.invoices.all.length, "var(--mkb-7A7D85,#7A7D85)"],
    ["unpaid", tr("غير مدفوعة", "Unpaid"), vm.invoices.unpaid.length, "var(--mkb-B5271C,#B5271C)"],
    ["paid", tr("مدفوعة", "Paid"), vm.invoices.paid.length, "var(--mkb-2F7D1B,#2F7D1B)"],
  ];
  const pick = (k) => {
    setFilter(k);
    setShown(PAGE);
  };
  const go = (id) => navigate(`/invoices/${id}`);
  const flTitle = tr("تصفية الفواتير", "Filter invoices");
  const options = tabs.map(([k, label, count, col]) => (
    <button key={k} type="button" role="menuitemradio" aria-checked={filter === k} className="ct-mi cd-fopt" onClick={() => pick(k)}>
      <span className="dot" style={{ background: col }} aria-hidden="true" />
      {label}
      <span className="ct num">{count}</span>
    </button>
  ));

  return (
    <section className="cd-card cd-invcard" aria-labelledby="cd-inv">
      <div className="cd-chd">
        <h2 id="cd-inv">{tr("الفواتير", "Invoices")}</h2>
        {!loading && !error && (
          <span className="num cd-invcount">{tr(`${list.length} فاتورة`, `${list.length} ${list.length === 1 ? "invoice" : "invoices"}`)}</span>
        )}
        {/* Phones (cards, no table header): the same filter as a funnel in the card header. */}
        <span className="cd-invfl">
          <Pop label={flTitle} button={<Ico d="M3 5h18l-7 8.5V19l-4 2v-7.5L3 5Z" size={20} sw={1.8} />} btnClass="cd-fbtn" minWidth={200} menuRole="menu">
            {options}
          </Pop>
          {filter !== "all" && (
            <span className="cd-fcount num" aria-hidden="true">
              1
            </span>
          )}
        </span>
      </div>
      {loading ? (
        <div className="cd-invload" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="ct-skel" />
          ))}
        </div>
      ) : error ? (
        <p className="cd-invmsg err">{tr("تعذّر تحميل الفواتير.", "Could not load the invoices.")}</p>
      ) : list.length === 0 ? (
        <p className="cd-invmsg">
          {filter === "all" ? (
            tr("لا توجد فواتير.", "No invoices.")
          ) : (
            <>
              {tr("لا توجد فواتير بهذه الحالة.", "No invoices with this status.")}{" "}
              <button type="button" className="ct-lnk" onClick={() => pick("all")}>
                {tr("عرض كل الفواتير", "Show all invoices")}
              </button>
            </>
          )}
        </p>
      ) : (
        <>
          <table className="cd-invt">
            <thead>
              <tr>
                <th scope="col">{tr("رقم الفاتورة", "Invoice no.")}</th>
                <th scope="col">{tr("الوصف", "Description")}</th>
                <th scope="col">{tr("تاريخ الاستحقاق", "Due date")}</th>
                <th scope="col" className="kdc">
                  {tr("المبلغ", "Amount")}
                </th>
                <th scope="col">
                  <Pop
                    label={flTitle}
                    button={
                      <>
                        {tr("الحالة", "Status")}
                        <Ico d={IC.funnel} size={14} />
                      </>
                    }
                    btnClass={`cd-thf${filter !== "all" ? " on" : ""}`}
                    align="start"
                    minWidth={200}
                  >
                    {options}
                  </Pop>
                </th>
                <th scope="col" className="c-r" aria-hidden="true" />
              </tr>
            </thead>
            <tbody>
              {visible.map((v) => (
                <tr
                  key={v.id}
                  className="cd-prow"
                  tabIndex={0}
                  onClick={() => go(v.id)}
                  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), go(v.id))}
                >
                  <td className="num no">№{v.id}</td>
                  <td>
                    <div className="cd-desc">
                      <span dir="auto" className="tt">
                        {v.title}
                      </span>
                      <span className="sb">{v.sub}</span>
                    </div>
                  </td>
                  <td className="num nw">
                    <span dir="ltr">{v.due}</span>
                  </td>
                  <td className="num kdc amt">{money(v.amount, en)}</td>
                  <td>
                    <Badge tone={v.tone}>{v.label}</Badge>
                  </td>
                  <td className="c-r" aria-hidden="true">
                    <Ico d={chevFwd(en)} size={18} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="cd-invcards">
            {visible.map((v) => (
              <Link key={v.id} to={`/invoices/${v.id}`} className="cd-icard">
                <span className="cd-ich">
                  <span className="cd-ict">
                    <span dir="auto" className="tt">
                      {v.title}
                    </span>
                    <span className="num sb" dir="ltr">
                      №{v.id}
                    </span>
                  </span>
                  <Badge tone={v.tone}>{v.label}</Badge>
                </span>
                <span className="cd-icb">
                  <span className="cd-icf">
                    <span className="k">{tr("المبلغ", "Amount")}</span>
                    <span className="num v">{money(v.amount, en)}</span>
                  </span>
                  <span className="cd-icf">
                    <span className="k">{tr("تاريخ الاستحقاق", "Due date")}</span>
                    <span className="num v">
                      <span dir="ltr">{v.due}</span>
                    </span>
                    <span className="k">{v.sub}</span>
                  </span>
                </span>
              </Link>
            ))}
          </div>
          <div ref={sentinel} className="cd-invfoot num">
            <span>{tr(`عرض ${visible.length} من ${list.length}`, `Showing ${visible.length} of ${list.length}`)}</span>
            {more ? (
              <button type="button" className="ct-lnk" onClick={() => setShown((n) => n + PAGE)}>
                {tr("مرّر لتحميل المزيد", "Scroll to load more")}
              </button>
            ) : (
              list.length > PAGE && <span>{tr("تم عرض جميع الفواتير", "All invoices loaded")}</span>
            )}
          </div>
        </>
      )}
    </section>
  );
}

function Tile({ k, children, ltr }) {
  return (
    <div className="cd-tile">
      <span className="k">{k}</span>
      <span className="v num vr">{ltr ? <bdi dir="ltr">{children || "—"}</bdi> : children || "—"}</span>
    </div>
  );
}

function TenantCard({ vm, tr }) {
  const phone = vm.phone.replace(/\s/g, "");
  const ini = initialsOf(vm.tenantEn);
  return (
    <section className="cd-card" aria-labelledby="cd-ten">
      <div className="cd-chd">
        <h2 id="cd-ten">{tr("المستأجر", "Tenant")}</h2>
        {phone && (
          <div className="cd-cbtns">
            <a className="ct-btn ico sm cd-wa" href={`https://wa.me/${waNumber(phone)}`} target="_blank" rel="noopener noreferrer" title={tr("واتساب", "WhatsApp")} aria-label={tr("واتساب", "WhatsApp")}>
              <Ico d={IC.chat} size={16} />
            </a>
            <a className="ct-btn ico sm" href={`tel:${phone}`} title={tr("اتصال", "Call")} aria-label={tr("اتصال", "Call")}>
              <Ico d={IC.phone} size={16} />
            </a>
          </div>
        )}
      </div>
      <div className="cd-cbd">
        <div className="cd-who">
          <span className="cd-tav" aria-hidden="true">
            {ini.map((ch, i) => (
              <span key={i}>{ch}</span>
            ))}
          </span>
          <div className="cd-whot">
            <span dir="auto" className="tt">
              {vm.tenant}
            </span>
            <span className="num sb">{vm.since}</span>
          </div>
        </div>
        <div className="cd-tiles1">
          <Tile k={tr("الرقم المدني", "Civil ID")} ltr>
            {vm.civil}
          </Tile>
          <Tile k={tr("الهاتف", "Mobile")} ltr>
            {vm.phone}
          </Tile>
          <Tile k={tr("البريد الإلكتروني", "Email")} ltr>
            {vm.email}
          </Tile>
        </div>
      </div>
    </section>
  );
}

function UnitCard({ vm, en, tr }) {
  return (
    <section className="cd-card" aria-labelledby="cd-unit">
      <div className="cd-chd">
        <h2 id="cd-unit">{tr("الوحدة", "Unit")}</h2>
        {vm.propId && (
          <Link to={`/properties/${vm.propId}`} className="ct-lnk">
            {tr("عرض العقار", "View property")}
            <Ico d={chevFwd(en)} size={14} />
          </Link>
        )}
      </div>
      <div className="cd-cbd">
        <div className="cd-who">
          <span className="cd-uico" aria-hidden="true">
            <Ico d={IC.building} size={22} />
          </span>
          <div className="cd-whot">
            <span className="tt">
              <span dir="auto">{vm.propName}</span>
              {vm.unitTxt && <> · {vm.unitTxt}</>}
            </span>
            {vm.area && (
              <span dir="auto" className="sb">
                {vm.area}
              </span>
            )}
          </div>
        </div>
        <div className="cd-tiles2">
          <Tile k={tr("النوع", "Type")}>{vm.unitType}</Tile>
          <Tile k={tr("الطابق", "Floor")}>{vm.floor}</Tile>
        </div>
      </div>
    </section>
  );
}

function DocsCard({ vm, tr }) {
  return (
    <section className="cd-card" aria-labelledby="cd-docs">
      <div className="cd-chd">
        <h2 id="cd-docs">{tr("المستندات", "Documents")}</h2>
      </div>
      <div className="cd-cbd cd-docs">
        {vm.docs.length === 0 ? (
          <p className="cd-none">{tr("لا توجد مستندات.", "No documents.")}</p>
        ) : (
          vm.docs.map((d) => (
            <div className="cd-doc" key={d.id}>
              <span className="ic" aria-hidden="true">
                <Ico d={IC.doc} size={18} />
              </span>
              <div className="cd-whot">
                <span dir="auto" className="tt">
                  {d.title}
                </span>
                <span className="num sb ell" dir="ltr">
                  {d.file} · {d.date}
                </span>
              </div>
              <a className="cd-cpy" href={d.url} target="_blank" rel="noopener noreferrer" download title={tr("تنزيل", "Download")} aria-label={`${tr("تنزيل", "Download")} ${d.title}`}>
                <Ico d={IC.download} size={18} />
              </a>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

function ActivityCard({ vm, tr }) {
  if (!vm.acts.length) return null;
  return (
    <section className="cd-card" aria-labelledby="cd-act">
      <div className="cd-chd">
        <h2 id="cd-act">{tr("النشاط", "Activity")}</h2>
      </div>
      <div className="cd-cbd cd-acts-l">
        {vm.acts.map((a, i) => (
          <div className="cd-tl" key={i}>
            <div className="rail">
              <span className="dot" style={a.ring ? { border: `3px solid ${a.ring}`, background: "var(--mkb-FFFFFF,#FFFFFF)" } : { background: a.dot }} />
              {i < vm.acts.length - 1 && <span className="line" />}
            </div>
            <div className="txt">
              <span dir="auto" className="tt">
                {a.t}
              </span>
              <span className="num sb">
                <span dir="ltr">{a.d}</span>
                {a.s}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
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

  const crumbs = <Crumbs en={en} tr={tr} items={[{ to: "/contracts", label: tr("العقود", "Contracts") }, { label: <bdi dir="ltr">№{id}</bdi> }]} />;

  // The deposit's paid date for the edit dialog (the deposit summary has none).
  const depPaidAt = (() => {
    const dep = contractQ.data?.deposit;
    if (!dep?.invoice_id || !contractQ.data) return "";
    return buildContract({ contract: contractQ.data, invoices: invoicesQ.data || [], en }).depPaidAt;
  })();

  let body;
  if (contractQ.isLoading) {
    body = (
      <div className="cd-loading" aria-busy="true">
        <div className="ct-skel" style={{ minHeight: 64 }} />
        <div className="cd-kpis">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="ct-skel" style={{ minHeight: 132 }} />
          ))}
        </div>
        <div className="ct-skel" style={{ minHeight: 320 }} />
      </div>
    );
  } else if (contractQ.isError || !contractQ.data) {
    const notFound = contractQ.error?.response?.status === 404;
    body = (
      <div className="cd-empty" role="alert">
        <span className="ic" aria-hidden="true">
          <Ico d={IC.doc} size={24} />
        </span>
        <span className="tt">
          {notFound ? tr("لم يتم العثور على هذا العقد.", "This contract was not found.") : tr("تعذّر تحميل العقد. حاول مرة أخرى.", "Could not load the contract. Please try again.")}
        </span>
        <Link to="/contracts" className="ct-lnk">
          {tr("العودة إلى العقود", "Back to contracts")}
        </Link>
      </div>
    );
  } else {
    const vm = buildContract({ contract: contractQ.data, invoices: invoicesQ.data || [], en });
    const s = vm.stats;
    const kd = tr("د.ك", "KD");
    const owed = Number(String(s.owed).replace(/,/g, "")) > 0;
    body = (
      <>
        <Header
          vm={vm}
          tr={tr}
          onNewInvoice={() => navigate(`/contracts/${vm.id}/new_invoice`)}
          onEnd={() => setEnding(true)}
          onPayLink={() => navigate(`/checkout/${vm.payId}`)}
          onEdit={() => setDialog("edit")}
          onRenew={() => setDialog("renew")}
        />
        {vm.alert && <AlertBar alert={vm.alert} />}
        <KpiCarousel className="cd-kpis" tr={tr} aria-label={tr("ملخص العقد", "Contract at a glance")}>
          <Kpi navy label={tr("الإيجار الشهري", "Monthly rent")} icon={IC.receipt} value={s.rent} unit={kd} delta={s.rentD} />
          <Kpi
            label={tr("المدفوع حتى الآن", "Paid to date")}
            icon={IC.check}
            iconTone="success"
            value={invoicesQ.isLoading ? "…" : s.paid}
            unit={kd}
            delta={invoicesQ.isLoading ? null : s.paidD}
            deltaTone="success"
          />
          <Kpi
            label={tr("المبلغ المتأخر", "Overdue amount")}
            icon={IC.alert}
            iconTone="danger"
            value={s.owed}
            unit={kd}
            delta={invoicesQ.isLoading ? null : s.owedD}
            deltaTone={owed ? "danger" : "success"}
          />
          <Kpi label={tr("المدة المتبقية", "Remaining term")} icon={IC.cal} iconTone="navy" value={s.left} unit={s.leftU} delta={s.leftD} />
        </KpiCarousel>
        <div className="cd-cols">
          <div className="cd-mcol">
            <TermsCard vm={vm} tr={tr} />
            <InvoicesCard key={`${vm.id}-${lang}`} vm={vm} en={en} tr={tr} loading={invoicesQ.isLoading} error={invoicesQ.isError} />
          </div>
          <aside className="cd-side">
            <DepositCard contractId={id} deposit={contractQ.data.deposit} en={en} tr={tr} isAdmin={isAdmin} Badge={Badge} />
            <TenantCard vm={vm} tr={tr} />
            <UnitCard vm={vm} en={en} tr={tr} />
            <DocsCard vm={vm} tr={tr} />
            <ActivityCard vm={vm} tr={tr} />
          </aside>
        </div>
      </>
    );
  }

  return (
    <div className="ct-page cd" dir={dir} lang={lang}>
      <main className="ct-main">
        {crumbs}
        {body}
      </main>
      {contractQ.data && contractQ.data.status !== "ENDED" && (
        <>
          <EditContractModal open={dialog === "edit"} contract={contractQ.data} depPaidAt={depPaidAt} onClose={closeDialog} en={en} dir={dir} />
          <RenewContractModal open={dialog === "renew"} contract={contractQ.data} onClose={closeDialog} en={en} dir={dir} />
        </>
      )}
      <EndContractModal
        open={ending}
        contractId={id}
        onClose={closeEnd}
        onDone={() => {
          closeEnd();
          invoicesQ.refetch();
          contractQ.refetch();
        }}
        en={en}
        dir={dir}
      />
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
