// Payment history and receipt, ported from src/design/Property Management
// Dashboard/co/history.jsx. The receipt is also the result screen after the
// gateway sends the tenant back (/checkout/response).
import React from "react";
import { useLang } from "../auth/flow/lang";
import { Button, Logo, Spinner } from "../auth/flow/ds";
import { Icon, X, Ltr, Money, DateTime, Badge, EmptyState, Refs, Dl } from "./ui";
import { methodLabel, kindLabel, invTitle, invDescription } from "./model";
import { notify } from "../../utils/toast/notify";

export function PayStatus({ state }) {
  const { tr } = useLang();
  if (state === "ok") return <Badge tone="success">{tr("مدفوعة", "Paid")}</Badge>;
  if (state === "wait") return <Badge tone="warning">{tr("قيد التأكيد", "Confirming")}</Badge>;
  return <Badge tone="danger">{tr("فشلت", "Failed")}</Badge>;
}

// Print only the receipt card. It prints in the light theme: in dark mode the
// text is white, and printers drop the dark background.
export function printEl(el) {
  if (!el) return;
  const html = document.documentElement;
  const theme = html.getAttribute("data-theme");
  html.setAttribute("data-theme", "light");
  el.classList.add("co-printable");
  document.body.classList.add("co-printing");
  setTimeout(() => {
    window.print();
    el.classList.remove("co-printable");
    document.body.classList.remove("co-printing");
    if (theme) html.setAttribute("data-theme", theme);
  }, 30);
}

// Save the receipt card as an A4 PDF. The PDF libraries are loaded only when a
// tenant asks for the download, so the checkout page itself stays light.
export async function downloadPdf(el, name) {
  if (!el) return;
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import("html2canvas"), import("jspdf")]);
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  // An off-screen copy at print width, inside .co-page so the page styles apply.
  const wrap = document.createElement("div");
  wrap.className = "co-page co-pdf-wrap";
  // A receipt prints on white paper, so it is drawn in the light theme even in dark mode.
  wrap.setAttribute("data-theme", "light");
  wrap.dir = el.closest("[dir]")?.getAttribute("dir") || document.documentElement.dir || "ltr";
  const clone = el.cloneNode(true);
  clone.querySelectorAll(".co-noprint").forEach((n) => n.remove());
  wrap.appendChild(clone);
  document.body.appendChild(wrap);
  try {
    const cv = await html2canvas(clone, {
      scale: 2,
      backgroundColor: "#ffffff",
      useCORS: true,
      scrollX: 0,
      scrollY: -window.scrollY,
      windowWidth: document.documentElement.clientWidth,
    });
    const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
    const mx = 30, my = 18, pw = 210 - mx * 2, ph = 297 - my * 2;
    const pxPerMm = cv.width / pw;
    const sliceH = Math.floor(ph * pxPerMm);
    for (let y = 0, i = 0; y < cv.height; y += sliceH, i++) {
      const h = Math.min(sliceH, cv.height - y);
      const part = document.createElement("canvas");
      part.width = cv.width;
      part.height = h;
      part.getContext("2d").drawImage(cv, 0, y, cv.width, h, 0, 0, cv.width, h);
      if (i) pdf.addPage();
      pdf.addImage(part.toDataURL("image/jpeg", 0.95), "JPEG", mx, my, pw, h / pxPerMm);
    }
    pdf.save(`${name}.pdf`);
  } finally {
    wrap.remove();
  }
}

const HERO = {
  ok: ["check", "تم الدفع بنجاح", "Payment successful"],
  wait: ["clock", "جارٍ تأكيد الدفع", "Confirming your payment"],
  bad: ["x", "تم رفض الدفع", "Payment rejected"],
};

export function Receipt({ p, tenantName, onBack, backLabel, onRetry }) {
  const { tr, en } = useLang();
  const ref = React.useRef(null);
  const [saving, setSaving] = React.useState(false);
  React.useEffect(() => {
    window.scrollTo({ top: 0 });
    if (ref.current) ref.current.focus({ preventScroll: true });
  }, []);
  const ok = p.state === "ok";
  const hero = HERO[p.state] || HERO.bad;
  return (
    <div className="co-rc-page">
      <aside ref={ref} tabIndex={-1} className="co-drawer" role="region" aria-labelledby="co-rc-h">
        <header className="co-dr-hd co-noprint">
          <button type="button" className="co-back" onClick={onBack}>
            <Icon name={en ? "ArrowBack" : "ArrowForward"} size={20} />
            {backLabel}
          </button>
        </header>
        <div className="co-dr-bd">
          <div className="co-rc-top">
            <Logo lang={en ? "en" : "ar"} height={56} alt={tr("وربة المتحدة العقارية", "Warba United Co.")} />
            <span className="ov">{tr("إيصال دفع", "Payment receipt")}</span>
          </div>
          <div className={"co-rc-hero " + p.state} role="status">
            <span className="mk">
              <X name={hero[0]} size={30} />
            </span>
            <b className="st">{en ? hero[2] : hero[1]}</b>
            <Money v={p.amount} className="amt" />
            {p.state === "wait" && (
              <span className="meta">
                {tr("سيصلك الإيصال عند تأكيد البنك للعملية.", "You'll get the receipt once the bank confirms the payment.")}
              </span>
            )}
            <span className="meta">
              <span id="co-rc-h">
                {tr("وصل الدفع #", "Receipt no.")} <Ltr>{p.no}</Ltr>
              </span>
              {p.at && <span aria-hidden="true">·</span>}
              {p.at && <DateTime d={p.at} />}
            </span>
          </div>
          <Dl
            rows={[
              tenantName && [tr("المستأجر", "Tenant"), tenantName],
              [tr("طريقة الدفع", "Method"), methodLabel(p.method, en)],
              p.at && [tr("التاريخ والوقت", "Date & time"), <DateTime d={p.at} />],
            ]}
          />
          {p.contracts.length > 0 && (
            <div className="co-rc-items">
              <span className="ov">{tr("الفواتير", "Invoices")}</span>
              {p.contracts.map((c) => (
                <div key={c.id} className="co-rc-g">
                  <div className="co-rc-gh">
                    <b>{en ? c.propEn : c.propAr}</b>
                    <span>
                      {tr("الوحدة", "Unit")} <Ltr>{en ? c.unit : c.unitAr}</Ltr>
                      {(en ? c.floorEn : c.floorAr) && <> · {en ? c.floorEn : c.floorAr}</>} · {tr("عقد رقم", "Contract no.")}{" "}
                      <Ltr>{c.no}</Ltr>
                    </span>
                  </div>
                  <ul>
                    {c.items.map((i) => (
                      <li key={i.id}>
                        <span>
                          <span className="tl">
                            <b>
                              {kindLabel(i, en) && <span className="ty">{kindLabel(i, en)} · </span>}
                              {invTitle(i, en)}
                            </b>
                            <span className="d">
                              {tr("فاتورة رقم", "Invoice no.")} <Ltr>{i.id}</Ltr>
                            </span>
                          </span>
                          {invDescription(i, en) && <span className="d">{invDescription(i, en)}</span>}
                        </span>
                        <Money v={i.amount} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <dl className="co-sum-dl">
                <div>
                  <dt>{tr("المجموع الفرعي", "Subtotal")}</dt>
                  <dd>
                    <Money v={p.sub} />
                  </dd>
                </div>
                <div>
                  <dt>{tr("الخصم", "Discount")}</dt>
                  <dd>
                    <Money v={p.discount} minus={p.discount > 0} />
                  </dd>
                </div>
                <div className="tot">
                  <dt>{ok ? tr("المبلغ المدفوع", "Amount paid") : tr("المبلغ الإجمالي", "Total amount")}</dt>
                  <dd>
                    <Money v={p.amount} />
                  </dd>
                </div>
              </dl>
            </div>
          )}
          <div className="co-rc-refs">
            <span className="ov">{tr("المراجع", "References")}</span>
            <Refs
              rows={[
                [tr("رقم الدفعة", "Payment no."), p.no],
                [tr("رمز المرجع", "Reference token"), p.refs.token],
                [tr("معرّف الدفعة", "Payment ID"), p.refs.paymentId],
                [tr("رقم التفويض", "Authorization ID"), ok ? p.refs.authId : null],
                [tr("رقم المعاملة", "Transaction ID"), p.refs.transId],
                [tr("مرجع البنك", "Bank reference"), ok ? p.refs.bankRef : null],
              ]}
            />
          </div>
        </div>
        <footer className="co-dr-ft co-noprint">
          {onRetry && <Button onClick={onRetry}>{tr("حاول مرة أخرى", "Try again")}</Button>}
          {ok && (
            <Button
              variant="outline"
              loading={saving}
              disabled={saving}
              onClick={() => {
                setSaving(true);
                downloadPdf(ref.current, `Receipt-${p.no}`)
                  .catch(() =>
                    notify.error(
                      tr("تعذّر تنزيل الإيصال", "Couldn't download the receipt"),
                      tr("حاول مرة أخرى، أو استخدم الطباعة.", "Try again, or use Print."),
                    ),
                  )
                  .finally(() => setSaving(false));
              }}
            >
              <Icon name="CloudDownload" size={18} />
              {tr("تنزيل الإيصال", "Download receipt")}
            </Button>
          )}
          {ok && (
            <Button variant="outline" onClick={() => printEl(ref.current)}>
              <Icon name="Print" size={18} />
              {tr("طباعة", "Print")}
            </Button>
          )}
          <Button variant="ghost" onClick={onBack} style={{ marginInlineStart: "auto" }}>
            {tr("رجوع", "Back")}
          </Button>
        </footer>
      </aside>
    </div>
  );
}

const PER = 10;

export function History({ list, loading, onOpen }) {
  const { tr, en } = useLang();
  const [n, setN] = React.useState(PER);
  const end = React.useRef(null);
  const more = n < list.length;
  React.useEffect(() => {
    if (!more || !end.current || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver((es) => es[0].isIntersecting && setN((x) => x + PER), { rootMargin: "200px" });
    io.observe(end.current);
    return () => io.disconnect();
  }, [more, n]);

  if (loading)
    return (
      <div className="co-card" style={{ display: "flex", justifyContent: "center", padding: 48 }}>
        <Spinner size={28} />
      </div>
    );
  if (!list.length)
    return (
      <div className="co-card">
        <EmptyState
          icon="Receipt"
          title={tr("لا توجد مدفوعات بعد.", "No payments yet.")}
          message={tr("ستظهر هنا مدفوعاتك وإيصالاتها بعد أول عملية دفع.", "Your payments and receipts will appear here after your first payment.")}
        />
      </div>
    );
  const rows = list.slice(0, n);
  const chev = <Icon name={en ? "ChevronForward" : "ChevronBack"} size={18} />;
  const count = (p) => (
    <>
      <Ltr>{p.count}</Ltr> {tr("فواتير", p.count === 1 ? "invoice" : "invoices")}
    </>
  );
  return (
    <div className="co-hist">
      <div className="co-card co-hist-t">
        <table className="co-tbl">
          <thead>
            <tr>
              <th>{tr("رقم الدفعة", "Payment no.")}</th>
              <th>{tr("تاريخ الدفع", "Paid on")}</th>
              <th>{tr("طريقة الدفع", "Method")}</th>
              <th className="mid">{tr("الفواتير", "Invoices")}</th>
              <th className="end">{tr("المبلغ", "Amount")}</th>
              <th>{tr("الحالة", "Status")}</th>
              <th aria-hidden="true" />
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr
                key={p.id}
                tabIndex={0}
                onClick={() => onOpen(p)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen(p))}
                aria-label={tr(`عرض إيصال الدفعة ${p.no}`, `Open receipt for payment ${p.no}`)}
              >
                <td>
                  <b className="co-strong">
                    <Ltr>{p.no}</Ltr>
                  </b>
                </td>
                <td className="nw">
                  <DateTime d={p.at} />
                </td>
                <td>{methodLabel(p.method, en)}</td>
                <td className="mid">
                  <Ltr>{p.count}</Ltr>
                </td>
                <td className="end nw">
                  <Money v={p.amount} className="b" />
                </td>
                <td>
                  <PayStatus state={p.state} />
                </td>
                <td>
                  <span className="co-chev">{chev}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="co-hist-c">
        {rows.map((p) => (
          <li key={p.id}>
            <button type="button" onClick={() => onOpen(p)}>
              <span className="a">
                <b>
                  <Ltr>{p.no}</Ltr>
                </b>
                <PayStatus state={p.state} />
              </span>
              <span className="m">
                <DateTime d={p.at} /> · {methodLabel(p.method, en)} · {count(p)}
              </span>
              <span className="z">
                <Money v={p.amount} className="b" />
                {chev}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className="co-hist-ft" ref={end} aria-live="polite">
        {more ? (
          <Button variant="ghost" size="sm" onClick={() => setN((x) => x + PER)}>
            {tr("عرض المزيد", "Show more")}
          </Button>
        ) : (
          <span>
            {tr("عرض جميع المدفوعات", "Showing all payments")} (<Ltr>{list.length}</Ltr>)
          </span>
        )}
      </div>
    </div>
  );
}
