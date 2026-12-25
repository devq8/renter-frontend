// Tenant checkout: the public page a tenant opens from their payment link.
// Warba design: ../mullak_frontend_web/src/design/mullak/CheckoutBody.dc.html (wrappers Checkout,
// CheckoutHistory, CheckoutReceipt, OwnerPay and their *Ar variants).
//
// One page, four views, each on its own URL so links and the browser's Back
// button keep working:
//   /checkout/:uid                       view="checkout"  pick invoices and pay
//   /payments/:uid                       view="history"   payment history tab
//   /payments/:uid/:payment_id           view="receipt"   one payment's receipt
//   /checkout/response?data=…            view="response"  back from Hesabe
//   /checkout/response?payment_id=…&uid=…                 back from MyFatoorah
//
// Paying: POST /api/checkout/request/ returns the gateway URL and the browser
// goes there (Hesabe or MyFatoorah, chosen by the backend). Apple Pay is
// offered only when the browser supports it and the payment stays on Hesabe.
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import "../../assets/warba/tokens.css";
import "./checkout.css";
import { LangProvider, useLang } from "../auth/flow/lang";
import { getCheckoutDetails, getPaymentsList, paymentResponse, sendPayment } from "../../utils/api/payment";
import { notify } from "../../utils/toast/notify";
import { buildCheckout, defaultSelection, toggleInvoice, totals, usesMyFatoorah, paymentRequest, shapePayment } from "./model";
import { Svg, Ltr, Money, Alert, StateCard } from "./ui";
import { Header, ContractCard, Breakdown, PayButtons, PayTo, Skeleton } from "./parts";
import { History, Receipt } from "./history";
import OwnerPay from "./OwnerPay";

export { Header };

function useApplePay() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    try {
      const s = typeof window !== "undefined" && window.ApplePaySession;
      setOk(!!(s && typeof s.canMakePayments === "function" && s.canMakePayments()));
    } catch (e) {
      setOk(false);
    }
  }, []);
  return ok;
}

export function BadLink() {
  const { tr } = useLang();
  return (
    <StateCard
      icon="link"
      tone="danger"
      title={tr("هذا الرابط غير صالح", "This link isn't valid")}
      text={tr("تواصل مع المرسل للحصول على رابط جديد.", "Ask the sender for a new link.")}
    />
  );
}

// The page's own footer line.
export function PoweredBy() {
  const { tr } = useLang();
  return <p className="co-foot">{tr("مدعوم من وربة · دفع آمن", "Powered by Warba · Secure payment")}</p>;
}

// ---------- checkout tab ----------

function CheckoutTab({ data, loading, error, onHistory }) {
  const { tr, en } = useLang();
  const applePay = useApplePay();
  const [companyId, setCompanyId] = useState(null);
  const co = useMemo(() => buildCheckout(data, companyId), [data, companyId]);
  const [sel, setSel] = useState(() => new Set());
  const [busy, setBusy] = useState(null);
  const [warn, setWarn] = useState(false);
  const [sheet, setSheet] = useState(false);

  // Everything owed starts selected, again whenever the company changes.
  useEffect(() => {
    setSel(defaultSelection(co.contracts));
    setWarn(false);
  }, [co]);

  if (loading) return <Skeleton />;
  if (error) return <BadLink />;

  const { contracts, blocked } = co;
  const t = totals(contracts, sel);
  const none = !contracts.length;
  const payOff = t.total <= 0 || blocked || none;
  const apple = applePay && !usesMyFatoorah(co.gateway, t.total);

  const toggle = (inv) => {
    const c = contracts.find((x) => x.invoices.includes(inv));
    setSel((s) => toggleInvoice(s, c, inv, { blocked }));
    setWarn(false);
  };

  const pay = async (method) => {
    if (busy) return;
    if (t.total <= 0) {
      setWarn(true);
      return;
    }
    setBusy(method);
    try {
      const res = await sendPayment(
        paymentRequest({ contracts, tenant: co.tenant, selected: t.picked.map((i) => i.id), total: t.total, method })
      );
      const url = res && res.data && res.data.payment_url;
      if (!url) throw new Error("Payment URL not provided in response");
      window.location.href = url;
    } catch (err) {
      setBusy(null);
      const d = (err && err.response && err.response.data) || {};
      notify.error(
        tr("تعذّر بدء عملية الدفع", "Payment couldn't start"),
        (en ? d.error : d.error_ar || d.error) || tr("يرجى المحاولة لاحقاً.", "Please try again later.")
      );
    }
  };

  if (none) {
    return (
      <>
        {co.companies.length > 1 && <PayTo companies={co.companies} value={co.companyId} onChange={setCompanyId} />}
        <StateCard
          icon="check"
          tone="success"
          wide
          title={tr("لا مستحقات عليك", "All caught up")}
          text={tr("لا توجد فواتير للدفع.", "You have no invoices to pay.")}
          action={
            <button type="button" className="co-btn out" onClick={onHistory}>
              {tr("عرض سجل المدفوعات", "View payment history")}
            </button>
          }
        />
      </>
    );
  }

  const count = (
    <span>
      {tr("تم اختيار", "Selected")} <Ltr>{t.picked.length}</Ltr> {tr("من", "of")} <Ltr>{t.open.length}</Ltr> {tr("فواتير", "invoices")}
    </span>
  );
  const warnEl = (warn || (t.total <= 0 && !blocked)) && (
    <p className="co-warn" role="alert">
      <Svg name="info" size={15} />
      {tr("اختر فاتورة واحدة على الأقل.", "Select at least one invoice.")}
    </p>
  );
  const secure = (
    <p className="co-sec">
      <Svg name="lock" size={14} />
      {tr("سيتم تحويلك إلى صفحة الدفع الآمنة.", "You'll be redirected to the secure payment page.")}
    </p>
  );

  return (
    <>
      <div className="co-grid">
        <div className="co-col">
          {co.companies.length > 1 && <PayTo companies={co.companies} value={co.companyId} onChange={setCompanyId} />}
          {blocked ? (
            <Alert tone="danger" title={tr("الدفع موقوف", "Payment is on hold")}>
              {en ? co.blockedMessage.en : co.blockedMessage.ar}
            </Alert>
          ) : (
            t.picked.length === 0 && <Alert tone="info">{tr("اختر الفواتير التي تريد دفعها.", "Select the invoices you want to pay.")}</Alert>
          )}
          {contracts.map((c) => (
            <ContractCard key={c.id} c={c} sel={sel} onToggle={toggle} blocked={blocked} />
          ))}
        </div>
        <aside className="co-side co-card" aria-label={tr("ملخص الدفع", "Payment summary")}>
          <span className="co-side-n">{count}</span>
          <Breakdown t={t} />
          <div className="co-side-tot">
            <span>{tr("المبلغ الإجمالي", "Total amount")}</span>
            <Money v={t.total} className="co-total" />
          </div>
          <PayButtons disabled={payOff} busy={busy} apple={apple} onPay={pay} />
          {warnEl}
          {secure}
        </aside>
      </div>
      <PoweredBy />

      {sheet && <div className="co-bar-bk" aria-hidden="true" onClick={() => setSheet(false)} />}
      <div className={"co-bar" + (sheet ? " open" : "")} role="region" aria-label={tr("ملخص الدفع", "Payment summary")}>
        <button type="button" className="co-bar-tot" aria-expanded={sheet} onClick={() => setSheet(!sheet)}>
          <span className="l">
            <span>{tr("الإجمالي المطلوب", "Total to pay")}</span>
            <span className="n">{count}</span>
          </span>
          <Money v={t.total} className="co-total-s" />
          <Svg name={sheet ? "caretDown" : "caretUp"} size={16} />
        </button>
        {sheet && (
          <div className="co-bar-dl">
            <Breakdown t={t} />
          </div>
        )}
        {warnEl}
        <PayButtons disabled={payOff} busy={busy} apple={apple} onPay={pay} />
      </div>
    </>
  );
}

// ---------- page ----------

function CheckoutPage({ view }) {
  const { tr, en, dir, lang } = useLang();
  const navigate = useNavigate();
  const params = useParams();
  const [search] = useSearchParams();

  // The payment this view shows, if any: a receipt, or the gateway's answer.
  const paymentId = params.payment_id || search.get("payment_id");
  const gatewayData = view === "response" ? search.get("data") : null;
  const wantsPayment = view === "receipt" || view === "response";
  const paymentQ = useQuery(
    ["checkout-payment", view, gatewayData, paymentId, params.unique_payment_identifier || search.get("uid")],
    () => paymentResponse(gatewayData, gatewayData ? null : paymentId, params.unique_payment_identifier || search.get("uid")),
    { enabled: wantsPayment && !!(gatewayData || paymentId), retry: false }
  );
  const payment = useMemo(() => {
    const p = paymentQ.data && paymentQ.data.data && paymentQ.data.data.payment;
    return p && p.id != null ? shapePayment(p) : null;
  }, [paymentQ.data]);

  const upi = params.unique_payment_identifier || search.get("uid") || (payment && payment.upi) || "";

  const checkoutQ = useQuery(["CheckoutItems", upi], () => getCheckoutDetails(upi), { enabled: !!upi, retry: false });
  const historyQ = useQuery(["payments", upi], () => getPaymentsList(upi), {
    enabled: !!upi && view === "history",
    retry: false,
  });

  const data = checkoutQ.data && checkoutQ.data.data;
  const co = useMemo(() => buildCheckout(data), [data]);
  const tenant = data ? co.tenant : null;
  const history = useMemo(() => {
    const list = historyQ.data && historyQ.data.data && historyQ.data.data.payments;
    return (list || []).map(shapePayment);
  }, [historyQ.data]);

  useEffect(() => {
    document.title = en ? "Checkout · Warba" : "الدفع · وربة";
  }, [en]);

  const goCheckout = () => navigate(`/checkout/${upi}`);
  const goHistory = () => navigate(`/payments/${upi}`);
  const onTab = (k) => {
    window.scrollTo({ top: 0 });
    if (k === "history") goHistory();
    else goCheckout();
  };

  let body;
  if (wantsPayment) {
    if (paymentQ.isLoading && (gatewayData || paymentId)) {
      body = <StateCard busy title={tr("جارٍ التحقق من الدفع…", "Checking your payment…")} text={tr("لا تغلق هذه الصفحة.", "Don't close this page.")} />;
    } else if (!payment) {
      body = (
        <StateCard
          icon="search"
          title={tr("لم نعثر على هذه الدفعة", "We couldn't find this payment")}
          text={tr("تأكد من الرابط أو تواصل مع المالك.", "Check the link or contact the owner.")}
          action={
            upi && (
              <button type="button" className="co-btn out" onClick={goHistory}>
                {tr("عرض سجل المدفوعات", "View payment history")}
              </button>
            )
          }
        />
      );
    } else {
      // Back from the gateway: return to checkout; from history: back to the list.
      const fromGateway = view === "response";
      const back = fromGateway ? () => navigate(`/checkout/${upi}`, { replace: true }) : goHistory;
      body = (
        <Receipt
          key={payment.id}
          p={payment}
          // The party of the paid contract, which may differ from the one being paid now.
          tenantName={(en ? payment.tenantEn : payment.tenantAr) || (tenant ? (en ? tenant.nameEn : tenant.nameAr) : "")}
          backLabel={fromGateway && upi ? tr("العودة إلى الدفع", "Back to checkout") : tr("رجوع", "Back")}
          onBack={upi ? back : () => navigate(-1)}
          onRetry={fromGateway && payment.state === "bad" && upi ? back : null}
        />
      );
    }
  } else if (view === "history") {
    body = historyQ.isError ? (
      <BadLink />
    ) : (
      <History list={history} loading={historyQ.isLoading} onOpen={(p) => navigate(`/payments/${upi}/${p.id}`)} />
    );
  } else {
    body = <CheckoutTab data={data} loading={checkoutQ.isLoading} error={checkoutQ.isError} onHistory={goHistory} />;
  }

  const tab = view === "history" ? "history" : "checkout";
  const owed = data ? co.contracts.reduce((n, c) => n + c.invoices.length, 0) : null;
  const hasBar = view === "checkout" && data && co.contracts.length > 0;
  return (
    <div className="co co-page" dir={dir} lang={lang}>
      <Header
        tenant={tenant}
        tab={tab}
        onTab={onTab}
        count={owed}
        showTabs={!wantsPayment && !!upi && !checkoutQ.isError}
      />
      <main className={"co-wrap co-main" + (hasBar ? " has-bar" : "")}>
        {body}
        {!hasBar && <PoweredBy />}
      </main>
    </div>
  );
}

// Public pages can be reached outside the app Layout (the gateway return
// route sits in App.js), so provide the language when nobody else does.
export function WithLang({ children }) {
  return useLang() ? children : <LangProvider>{children}</LangProvider>;
}

export function CheckoutView({ view = "checkout" }) {
  return (
    <WithLang>
      <CheckoutPage view={view} />
    </WithLang>
  );
}

// /checkout/op-<token>/ is an owner's wallet top-up link, not a tenant's
// (the WhatsApp template's button only allows /checkout/{{5}}/).
export default function Checkout() {
  const { unique_payment_identifier: code = "" } = useParams();
  if (code.startsWith("op-")) {
    return (
      <WithLang>
        <OwnerPay code={code} />
      </WithLang>
    );
  }
  return <CheckoutView view="checkout" />;
}
