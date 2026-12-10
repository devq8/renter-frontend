// Tenant checkout: the public page a tenant opens from their payment link.
// Ported from the Claude Design page "Tenant Checkout"
// (src/design/Property Management Dashboard/Tenant Checkout.html + co/*).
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
import { Alert, Button, Logo, Spinner } from "../auth/flow/ds";
import { getCheckoutDetails, getPaymentsList, paymentResponse, sendPayment } from "../../utils/api/payment";
import { notify } from "../../utils/toast/notify";
import {
  buildCheckout,
  defaultSelection,
  toggleInvoice,
  totals,
  usesMyFatoorah,
  paymentRequest,
  shapePayment,
  initials,
} from "./model";
import { Icon, X, Ltr, Money, Tabs, EmptyState } from "./ui";
import { ContractCard, Breakdown, PayButtons, PayTo, Skeleton } from "./parts";
import { History, Receipt } from "./history";
import { useUser } from "../../utils/auth";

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

// ---------- header ----------

function Header({ tenant, tab, onTab, count, showTabs }) {
  const { tr, en, toggle } = useLang();
  // Names only: the page is public, so no civil ID, phone or email here.
  const name = tenant ? (en ? tenant.nameEn : tenant.nameAr) : "";
  return (
    <header className="co-hd">
      <div className="co-wrap co-hd-in">
        <Logo lang={en ? "en" : "ar"} height={64} alt={tr("وربة المتحدة العقارية", "Warba United Co.")} />
        <span style={{ flex: 1 }} />
        <button
          type="button"
          className="co-lang"
          lang={en ? "ar" : "en"}
          aria-label={en ? "عربي" : "English"}
          title={en ? "عربي" : "English"}
          onClick={toggle}
        >
          <X name="globe" size={20} />
        </button>
      </div>
      {tenant && (
        <div className="co-wrap co-tenant">
          <span className="co-av" aria-hidden="true">
            <span style={{ width: 40, height: 40, borderRadius: "50%", background: "var(--accent-soft)" }} />
            <span>{initials(name, en)}</span>
          </span>
          <div className="co-tn">
            <span className="ov">{tr("المستأجر", "Tenant")}</span>
            <b title={name}>{name}</b>
          </div>
        </div>
      )}
      {showTabs && (
        <div className="co-wrap co-tabs">
          <Tabs
            label={tr("الدفع", "Checkout")}
            active={tab}
            onSelect={onTab}
            items={[
              { key: "checkout", label: tr("الدفع", "Checkout"), icon: "Receipt", count },
              { key: "history", label: tr("سجل المدفوعات", "Payment history"), icon: "List" },
            ]}
          />
        </div>
      )}
    </header>
  );
}

function BadLink() {
  const { tr } = useLang();
  return (
    <div className="co-card">
      <EmptyState
        icon="Ban"
        title={tr("رابط الدفع غير صالح", "This payment link isn't valid")}
        message={tr(
          "تأكد من فتح الرابط كما وصلك، أو تواصل مع إدارة العقار للحصول على رابط جديد.",
          "Open the link exactly as you received it, or ask your property manager for a new one."
        )}
      />
    </div>
  );
}

// Payment history needs a login (the payment link alone opens only checkout and receipts).
function SignInForHistory({ upi }) {
  const { tr } = useLang();
  const navigate = useNavigate();
  return (
    <div className="co-card">
      <EmptyState
        icon="List"
        title={tr("سجّل الدخول لعرض سجل المدفوعات", "Sign in to see your payment history")}
        message={tr(
          "لحماية بياناتك، يظهر سجل المدفوعات بعد تسجيل الدخول إلى حسابك.",
          "To keep your details safe, your payment history shows after you sign in to your account."
        )}
        action={
          <Button onClick={() => navigate(`/signin?next=${encodeURIComponent(`/payments/${upi}`)}`)}>
            {tr("تسجيل الدخول", "Sign in")}
          </Button>
        }
      />
    </div>
  );
}

function NotYourHistory() {
  const { tr } = useLang();
  return (
    <div className="co-card">
      <EmptyState
        icon="Ban"
        title={tr("لا يمكنك عرض هذا السجل", "You can't view this history")}
        message={tr(
          "سجل المدفوعات هذا لحساب آخر. سجّل الدخول بالحساب الصحيح أو تواصل مع إدارة العقار.",
          "This payment history belongs to another account. Sign in with the right account, or ask your property manager."
        )}
      />
    </div>
  );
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

  const count = (
    <span>
      {tr("تم اختيار", "Selected")} <Ltr>{t.picked.length}</Ltr> {tr("من", "of")} <Ltr>{t.open.length}</Ltr> {tr("فواتير", "invoices")}
    </span>
  );
  const warnEl = (warn || (t.total <= 0 && !none && !blocked)) && (
    <p className="co-warn" role="alert">
      <Icon name="InformationCircle" size={15} />
      {tr("اختر فاتورة واحدة على الأقل.", "Select at least one invoice.")}
    </p>
  );
  const notice = blocked ? (
    <Alert tone="danger" title={tr("الدفع موقوف", "Payment is on hold")}>
      {en ? co.blockedMessage.en : co.blockedMessage.ar}
    </Alert>
  ) : none ? (
    <Alert tone="success">{tr("لا توجد فواتير مستحقة عليك.", "You have no invoices to pay.")}</Alert>
  ) : (
    <Alert tone="info">{tr("اختر الفواتير التي تريد دفعها.", "Select the invoices you want to pay.")}</Alert>
  );

  return (
    <>
      <div className={"co-grid" + (none ? " none" : "")}>
        <div className="co-col">
          {co.companies.length > 1 && <PayTo companies={co.companies} value={co.companyId} onChange={setCompanyId} />}
          {notice}
          {none ? (
            <div className="co-card">
              <EmptyState
                icon="CheckmarkCircle"
                title={tr("لا توجد فواتير مستحقة", "All caught up")}
                message={tr("ستظهر هنا الفواتير الجديدة عند إصدارها.", "New invoices will appear here when they are issued.")}
                action={
                  <Button variant="outline" onClick={onHistory}>
                    <Icon name="List" size={18} />
                    {tr("عرض سجل المدفوعات", "View payment history")}
                  </Button>
                }
              />
            </div>
          ) : (
            contracts.map((c) => <ContractCard key={c.id} c={c} sel={sel} onToggle={toggle} blocked={blocked} />)
          )}
        </div>
        {!none && (
          <aside className="co-side">
            <div className="co-sum">
              <span className="co-sum-n">{count}</span>
              <Breakdown t={t} />
              <div className="co-sum-tot">
                <span className="ov">{tr("المبلغ الإجمالي", "Total to pay")}</span>
                <Money v={t.total} className="co-total" />
              </div>
              <PayButtons disabled={payOff} busy={busy} apple={apple} onPay={pay} />
              {warnEl}
              <p className="co-sec">
                <X name="lock" size={14} />
                {tr("سيتم تحويلك إلى صفحة الدفع الآمنة.", "You'll be redirected to the secure payment page.")}
              </p>
            </div>
          </aside>
        )}
      </div>

      {!none && sheet && <div className="co-bar-bk" aria-hidden="true" onClick={() => setSheet(false)} />}
      {!none && (
        <div className={"co-bar" + (sheet ? " open" : "")}>
          <button type="button" className="co-bar-tot" aria-expanded={sheet} onClick={() => setSheet(!sheet)}>
            <span className="l">
              <span className="ov">{tr("المبلغ الإجمالي", "Total to pay")}</span>
              <span className="n">{count}</span>
            </span>
            <Money v={t.total} className="co-total-s" />
            <Icon name={sheet ? "CaretDown" : "CaretUp"} size={16} />
          </button>
          {sheet && <Breakdown t={t} />}
          {warnEl}
          <PayButtons disabled={payOff} busy={busy} apple={apple} onPay={pay} compact />
        </div>
      )}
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
  const userQ = useUser();
  const signedIn = !!userQ.data;
  const historyQ = useQuery(["payments", upi, userQ.data && userQ.data.user_id], () => getPaymentsList(upi), {
    enabled: !!upi && view === "history" && signedIn,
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
    document.title = en ? "Checkout · Warba United Co." : "الدفع · وربة المتحدة العقارية";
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
      body = (
        <div className="co-card" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: 48 }}>
          <Spinner size={28} />
          <span style={{ color: "var(--text-muted)" }}>{tr("جارٍ التحقق من عملية الدفع…", "Checking your payment…")}</span>
        </div>
      );
    } else if (!payment) {
      body = (
        <div className="co-card">
          <EmptyState
            icon="Ban"
            title={tr("تعذّر العثور على عملية الدفع", "We couldn't find this payment")}
            message={tr(
              "إذا تم خصم المبلغ فسيصلك الإيصال بالبريد الإلكتروني. يمكنك أيضاً مراجعة سجل المدفوعات.",
              "If you were charged, the receipt will reach you by email. You can also check your payment history."
            )}
            action={upi && <Button variant="outline" onClick={goHistory}>{tr("عرض سجل المدفوعات", "View payment history")}</Button>}
          />
        </div>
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
          backLabel={fromGateway && upi ? tr("العودة إلى الدفع", "Back to checkout") : tr("سجل المدفوعات", "Payment history")}
          onBack={upi ? back : () => navigate(-1)}
          onRetry={fromGateway && payment.state === "bad" && upi ? back : null}
        />
      );
    }
  } else if (view === "history") {
    const st = historyQ.error && historyQ.error.response && historyQ.error.response.status;
    body = userQ.isLoading ? (
      <History list={[]} loading onOpen={() => {}} />
    ) : !signedIn ? (
      <SignInForHistory upi={upi} />
    ) : historyQ.isError ? (
      st === 404 || st === 403 ? <NotYourHistory /> : <BadLink />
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
    <div className="co-page" dir={dir} lang={lang}>
      <Header tenant={tenant} tab={tab} onTab={onTab} count={owed} showTabs={!wantsPayment && !!upi && !checkoutQ.isError} />
      <main className={"co-wrap co-main" + (hasBar ? " has-bar" : "")}>{body}</main>
    </div>
  );
}

// Public pages can be reached outside the app Layout (the gateway return
// route sits in App.js), so provide the language when nobody else does.
function WithLang({ children }) {
  return useLang() ? children : <LangProvider>{children}</LangProvider>;
}

export function CheckoutView({ view = "checkout" }) {
  return (
    <WithLang>
      <CheckoutPage view={view} />
    </WithLang>
  );
}

export default function Checkout() {
  return <CheckoutView view="checkout" />;
}
