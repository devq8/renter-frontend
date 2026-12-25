// Payment history and receipt (../mullak_frontend_web/src/design/mullak/CheckoutBody.dc.html, views
// "history" and "receipt"). The receipt is also the result screen after the
// gateway sends the tenant back (/checkout/response).
import React from "react";
import { useLang } from "../auth/flow/lang";
import { logoColor, logoReverse, logoAlt } from "../../assets/warba/logos";
import { Svg, Ltr, Money, DateText, DateTime, PayStatus, PayMark, Refs, Spinner, Alert, StateCard } from "./ui";
import {
  methodLabel,
  kindLabel,
  invTitle,
  invDescription,
  EMPTY_HISTORY_FILTER,
  filterHistory,
  historyMonths,
  historyMethods,
  activeFilters,
  monthLabel,
  payMonth,
} from "./model";
import { notify } from "../../utils/toast/notify";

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
  // An off-screen copy at print width, inside .co so the page styles apply.
  const wrap = document.createElement("div");
  wrap.className = "co co-page co-pdf-wrap";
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
  wait: ["clock", "الدفع قيد التأكيد", "Payment is being confirmed"],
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
      {p.state === "bad" && (
        <Alert tone="danger">{tr("لم تكتمل عملية الدفع. لم يتم خصم أي مبلغ.", "The payment wasn't completed. Nothing was charged.")}</Alert>
      )}
      {p.state === "wait" && (
        <Alert tone="warning">
          {tr("ستحصل على الإيصال بعد تأكيد البنك للدفع.", "You'll get the receipt once the bank confirms the payment.")}
        </Alert>
      )}
      <section ref={ref} tabIndex={-1} className="co-card co-rc" aria-labelledby="co-rc-h">
        <div className="co-rc-bd">
          <div className="co-rc-top">
            <img className="lt" src={logoColor(en)} alt={logoAlt(en)} />
            <img className="dk" src={logoReverse(en)} alt="" aria-hidden="true" />
            <span className="co-ov">{tr("إيصال دفع", "Payment receipt")}</span>
          </div>
          <div className={"co-rc-hero " + (HERO[p.state] ? p.state : "bad")} role="status">
            <span className="mk">
              <Svg name={hero[0]} size={30} w={2.6} />
            </span>
            <h1 className="st">{en ? hero[2] : hero[1]}</h1>
            <Money v={p.amount} className="amt" />
            <span className="meta">
              <span id="co-rc-h" className="no">
                {tr("وصل الدفع #", "Receipt no.")} <Ltr>{p.no}</Ltr>
              </span>
              {p.at && <span aria-hidden="true">·</span>}
              {p.at && <DateTime d={p.at} />}
            </span>
          </div>
          <dl className="co-rc-dl">
            {tenantName && (
              <div>
                <dt>{tr("المستأجر", "Tenant")}</dt>
                <dd>{tenantName}</dd>
              </div>
            )}
            <div>
              <dt>{tr("طريقة الدفع", "Method")}</dt>
              <dd>
                <PayMark method={p.method} />
                {methodLabel(p.method, en)}
              </dd>
            </div>
          </dl>
          {p.contracts.length > 0 && (
            <div className="co-rc-sec">
              <span className="co-ov">{tr("الفواتير", "Invoices")}</span>
              {p.contracts.map((c) => (
                <div key={c.id} className="co-rc-g">
                  <div className="co-rc-gh">
                    <b>{en ? c.propEn : c.propAr}</b>
                    <span>
                      {tr("الوحدة", "Unit")} <Ltr>{en ? c.unit : c.unitAr}</Ltr>
                      {(en ? c.floorEn : c.floorAr) && (
                        <>
                          {" "}
                          · {tr("الدور", "Floor")} {en ? c.floorEn : c.floorAr}
                        </>
                      )}{" "}
                      · {tr("رقم العقد", "Contract no.")} <Ltr>{c.no}</Ltr>
                    </span>
                  </div>
                  <ul>
                    {c.items.map((i) => (
                      <li key={i.id}>
                        <span className="tl">
                          <b>
                            {kindLabel(i, en) && <span className="ty">{kindLabel(i, en)}</span>}
                            {kindLabel(i, en) && " · "}
                            {invTitle(i, en)}
                          </b>
                          <span className="d">
                            {tr("فاتورة رقم", "Invoice no.")} <Ltr>{i.id}</Ltr>
                          </span>
                          {invDescription(i, en) && <span className="d">{invDescription(i, en)}</span>}
                        </span>
                        <Money v={i.amount} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <dl className="co-rc-tot">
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
          <div className="co-rc-sec">
            <span className="co-ov">{tr("المراجع", "References")}</span>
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
        <div className="co-rc-acts co-noprint">
          {onRetry && (
            <button type="button" className="co-btn pri" onClick={onRetry}>
              {tr("حاول مرة أخرى", "Try again")}
            </button>
          )}
          {ok && (
            <button type="button" className="co-btn out" onClick={() => printEl(ref.current)}>
              <Svg name="print" size={18} />
              {tr("طباعة", "Print")}
            </button>
          )}
          {ok && (
            <button
              type="button"
              className="co-btn out"
              disabled={saving}
              aria-busy={saving || undefined}
              onClick={() => {
                setSaving(true);
                downloadPdf(ref.current, `Receipt-${p.no}`)
                  .catch(() =>
                    notify.error(
                      tr("تعذّر تنزيل الإيصال", "Couldn't download the receipt"),
                      tr("حاول مرة أخرى، أو استخدم الطباعة.", "Try again, or use Print.")
                    )
                  )
                  .finally(() => setSaving(false));
              }}
            >
              {saving ? <Spinner size={18} /> : <Svg name="download" size={18} />}
              {tr("تحميل الإيصال", "Download receipt")}
            </button>
          )}
          <button type="button" className="co-btn gh co-rc-back" onClick={onBack}>
            {backLabel || tr("رجوع", "Back")}
          </button>
        </div>
      </section>
    </div>
  );
}

// ---------- history ----------

const PER = 10;
const ST = [
  ["ok", "مدفوعة", "Paid"],
  ["wait", "قيد التأكيد", "Confirming"],
  ["bad", "فشلت", "Failed"],
];

// One radio option in a column-header menu.
function Opt({ on, label, n, onPick }) {
  return (
    <button type="button" className="co-ho" role="menuitemradio" aria-checked={on} onClick={onPick}>
      <span className="co-radio" aria-hidden="true" />
      {label}
      {n != null && <span className="n num">{n}</span>}
    </button>
  );
}

export function History({ list, loading, onOpen }) {
  const { tr, en } = useLang();
  const [n, setN] = React.useState(PER);
  const [f, setF] = React.useState(EMPTY_HISTORY_FILTER);
  const [pop, setPop] = React.useState(null); // open column menu: { k, top, x }
  const [fl, setFl] = React.useState(false); // phone filter panel
  const box = React.useRef(null);
  const end = React.useRef(null);

  const rows = React.useMemo(() => filterHistory(list, f), [list, f]);
  const more = n < rows.length;
  const hasIO = typeof IntersectionObserver !== "undefined";
  React.useEffect(() => {
    if (!more || !end.current || !hasIO) return undefined;
    const io = new IntersectionObserver((es) => es[0].isIntersecting && setN((x) => x + PER), { rootMargin: "200px" });
    io.observe(end.current);
    return () => io.disconnect();
  }, [more, n, hasIO]);

  // Menus close on Escape and on a click outside them.
  React.useEffect(() => {
    if (!pop && !fl) return undefined;
    const down = (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (pop && !t.closest("[data-pop]") && !t.closest("[data-hf]")) setPop(null);
      if (fl && !t.closest("[data-fl]")) setFl(false);
    };
    const key = (e) => {
      if (e.key !== "Escape") return;
      if (pop) setPop(null);
      else setFl(false);
    };
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down, true);
      document.removeEventListener("keydown", key);
    };
  }, [pop, fl]);

  if (loading) return <StateCard busy wide title={tr("جارٍ التحميل…", "Loading…")} />;
  if (!list.length)
    return (
      <StateCard
        icon="receipt"
        wide
        title={tr("لا توجد مدفوعات بعد", "No payments yet")}
        text={tr("ستظهر هنا مدفوعاتك وإيصالاتها بعد أول عملية دفع.", "Your payments and receipts will appear here after your first payment.")}
      />
    );

  const set = (k, v) => {
    setF((x) => ({ ...x, [k]: v }));
    setN(PER);
  };
  const reset = () => {
    setF(EMPTY_HISTORY_FILTER);
    setPop(null);
    setFl(false);
    setN(PER);
  };
  const months = historyMonths(list);
  const methods = historyMethods(list);
  const count = (fn) => list.filter(fn).length;
  const nFilters = activeFilters(f);
  const shown = rows.slice(0, n);

  const openMenu = (k) => (e) => {
    if (pop && pop.k === k) return setPop(null);
    const b = e.currentTarget.getBoundingClientRect();
    const r = box.current ? box.current.getBoundingClientRect() : { top: 0, left: 0, right: 0 };
    setPop({ k, top: b.bottom - r.top + 8, x: en ? b.left - r.left : r.right - b.right });
  };
  const hdr = (k, label, icon, on) => (
    <button
      type="button"
      className={"co-thf" + (on || (pop && pop.k === k) ? " on" : "")}
      data-hf={k}
      aria-haspopup="menu"
      aria-expanded={!!pop && pop.k === k}
      onClick={openMenu(k)}
    >
      {label}
      <Svg name={icon} size={14} w={2.2} />
    </button>
  );
  const pick = (k, v) => () => {
    set(k, v);
    setPop(null);
  };
  const methodOpts = [["", tr("كل الطرق", "All methods")], ...methods.map((m) => [m, methodLabel(m, en)])];
  const stOpts = [["", tr("كل الحالات", "All statuses")], ...ST.map(([k, a, e]) => [k, en ? e : a])];
  const monthOpts = [["", tr("كل الأشهر", "All months")], ...months.map((m) => [m, monthLabel(m, en)])];
  const sel = (id, label, k, opts) => (
    <div className="co-field">
      <label htmlFor={id}>{label}</label>
      <div className="ctl">
        <select id={id} value={f[k]} onChange={(e) => set(k, e.target.value)}>
          {opts.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <span className="caret">
          <Svg name="caretDown" size={18} />
        </span>
      </div>
    </div>
  );

  return (
    <section className="co-card co-hist" ref={box}>
      <div className="co-hist-hd">
        <h1>{tr("سجل المدفوعات", "Payment history")}</h1>
        <div className="co-fltr" data-fl="1">
          <button
            type="button"
            className="co-fbtn"
            aria-haspopup="dialog"
            aria-expanded={fl}
            aria-label={tr("تصفية", "Filters")}
            title={tr("تصفية", "Filters")}
            onClick={() => setFl(!fl)}
          >
            <Svg name="filter" size={20} />
            {nFilters > 0 && <span className="co-fcount num">{nFilters}</span>}
          </button>
          {fl && (
            <div className="co-fpop" role="dialog" aria-label={tr("تصفية", "Filters")}>
              <div className="co-fpop-hd">
                <b>{tr("تصفية", "Filters")}</b>
                <button type="button" className="co-lnk" onClick={reset}>
                  {tr("إعادة تعيين", "Reset")}
                </button>
              </div>
              {sel("co-f-month", tr("تاريخ الدفع", "Paid on"), "month", monthOpts)}
              {sel("co-f-method", tr("طريقة الدفع", "Method"), "method", methodOpts)}
              {sel("co-f-st", tr("الحالة", "Status"), "st", stOpts)}
            </div>
          )}
        </div>
      </div>
      {!rows.length && (
        <div className="co-hist-none">
          <b>{tr("لا توجد مدفوعات مطابقة", "No payments match")}</b>
          <button type="button" className="co-lnk" onClick={reset}>
            {tr("إعادة تعيين الفلاتر", "Reset filters")}
          </button>
        </div>
      )}
      {rows.length > 0 && (
        <div className="co-hist-t">
          <table>
            <thead>
              <tr>
                <th>{tr("رقم الدفعة", "Payment no.")}</th>
                <th>{hdr("date", tr("تاريخ الدفع", "Paid on"), "sort", !!f.month || f.sort === "asc")}</th>
                <th>{hdr("method", tr("طريقة الدفع", "Method"), "lines", !!f.method)}</th>
                <th>{tr("الفواتير", "Invoices")}</th>
                <th>{tr("المبلغ", "Amount")}</th>
                <th>{hdr("st", tr("الحالة", "Status"), "lines", !!f.st)}</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => (
                <tr
                  key={p.id}
                  tabIndex={0}
                  onClick={() => onOpen(p)}
                  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen(p))}
                  aria-label={tr(`عرض إيصال الدفعة ${p.no}`, `Open receipt for payment ${p.no}`)}
                >
                  <td className="strong">
                    <Ltr>{p.no}</Ltr>
                  </td>
                  <td>
                    <DateText d={p.at} />
                  </td>
                  <td>
                    <span className="co-meth">
                      <PayMark method={p.method} />
                      {methodLabel(p.method, en)}
                    </span>
                  </td>
                  <td>
                    <Ltr>{p.count}</Ltr>
                  </td>
                  <td className="strong">
                    <Money v={p.amount} />
                  </td>
                  <td>
                    <PayStatus state={p.state} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pop && (
        <div
          className="co-pop"
          data-pop="1"
          role="menu"
          aria-label={{ date: tr("تاريخ الدفع", "Paid on"), method: tr("طريقة الدفع", "Method"), st: tr("الحالة", "Status") }[pop.k]}
          style={{ top: pop.top, [en ? "left" : "right"]: Math.max(0, pop.x) }}
        >
          {pop.k === "date" && (
            <>
              <span className="co-pop-l">{tr("الشهر", "Month")}</span>
              {monthOpts.map(([v, l]) => (
                <Opt key={v} on={f.month === v} label={l} n={v ? count((p) => payMonth(p) === v) : list.length} onPick={pick("month", v)} />
              ))}
              <span className="co-pop-sep" />
              <span className="co-pop-l">{tr("الترتيب", "Sort")}</span>
              <Opt on={f.sort !== "asc"} label={tr("الأحدث أولاً", "Newest first")} onPick={pick("sort", "desc")} />
              <Opt on={f.sort === "asc"} label={tr("الأقدم أولاً", "Oldest first")} onPick={pick("sort", "asc")} />
            </>
          )}
          {pop.k === "method" &&
            methodOpts.map(([v, l]) => (
              <Opt
                key={v}
                on={f.method === v}
                label={l}
                n={v ? count((p) => String(p.method || "").toUpperCase() === v) : list.length}
                onPick={pick("method", v)}
              />
            ))}
          {pop.k === "st" &&
            stOpts.map(([v, l]) => (
              <Opt key={v} on={f.st === v} label={l} n={v ? count((p) => p.state === v) : list.length} onPick={pick("st", v)} />
            ))}
        </div>
      )}
      <ul className="co-hist-c">
        {shown.map((p) => (
          <li key={p.id}>
            <button type="button" onClick={() => onOpen(p)}>
              <span className="a">
                <b>
                  <Ltr>{p.no}</Ltr>
                </b>
                <PayStatus state={p.state} />
              </span>
              <span className="m">
                <DateText d={p.at} /> ·{" "}
                <span className="co-meth">
                  <PayMark method={p.method} />
                  {methodLabel(p.method, en)}
                </span>{" "}
                · <Ltr>{p.count}</Ltr> {tr("الفواتير", p.count === 1 ? "invoice" : "invoices")}
              </span>
              <span className="z">
                <Money v={p.amount} className="b" />
                <Svg name={en ? "chevRight" : "chevLeft"} size={18} />
              </span>
            </button>
          </li>
        ))}
      </ul>
      {more && (
        <div className="co-inf" ref={end} role="status">
          {hasIO ? (
            <>
              <Spinner size={16} />
              {tr("جارٍ تحميل المزيد…", "Loading more…")}
            </>
          ) : (
            <button type="button" className="co-lnk" onClick={() => setN((x) => x + PER)}>
              {tr("عرض المزيد", "Show more")}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
