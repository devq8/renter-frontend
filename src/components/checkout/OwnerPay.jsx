// Owner wallet top-up: the public page an owner opens from /checkout/op-<token>/
// (backend rentals/owner_topups.py). The owner's MyFatoorah wallet is short for
// a tenant's deposit refund; paying here puts the shortfall in the wallet and
// the refund goes to the tenant's card. Same shell as the tenant checkout.
// Design: CheckoutBody.dc.html views ownerPay, ownerPaid, ownerFailed,
// ownerDone and badLink.
//
// States: loading · bad link · open (pay) · back from MyFatoorah unpaid (try
// again) · paid · cancelled (no longer needed).
import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useLang } from "../auth/flow/lang";
import { getOwnerTopUp, payOwnerTopUp } from "../../utils/api/payment";
import { notify } from "../../utils/toast/notify";
import KnetLogo from "../../assets/images/knet.png";
import { Svg, Money, Ltr, Tag, Spinner, StateCard } from "./ui";
import { Header, Skeleton } from "./parts";
import { kd } from "./model";

const num = (v) => Number(v) || 0;

export default function OwnerPay({ code }) {
  const { tr, en, dir, lang } = useLang();
  const [search] = useSearchParams();
  // MyFatoorah sends the owner back with ?paid=1 (ours) and its own paymentId.
  const returned = search.has("paid") || search.has("paymentId");
  const [retry, setRetry] = useState(false);
  const [busy, setBusy] = useState(false);
  const q = useQuery(["owner-topup", code, returned], () => getOwnerTopUp(code, returned), { retry: false });
  const t = q.data;

  const pay = () => {
    setBusy(true);
    payOwnerTopUp(code, lang)
      .then((r) => {
        window.location.assign(r.payment_url);
      })
      .catch((err) => {
        setBusy(false);
        notify.error(
          tr("تعذّر فتح صفحة الدفع", "Couldn't open the payment page"),
          err?.response?.data?.error && en ? err.response.data.error : tr("حاول مرة أخرى بعد قليل.", "Please try again in a moment.")
        );
      });
  };

  let body;
  if (q.isLoading) {
    body = <Skeleton narrow />;
  } else if (q.isError || !t) {
    body = (
      <StateCard
        icon="link"
        tone="danger"
        title={tr("هذا الرابط غير صالح", "This link isn't valid")}
        text={tr("تواصل مع المرسل للحصول على رابط جديد.", "Ask the sender for a new link.")}
      />
    );
  } else if (t.status === "paid") {
    body = (
      <StateCard
        icon="check"
        tone="success"
        title={tr("تم استلام الدفعة", "Payment received")}
        text={tr("سيتم تحويل مبلغ الاسترداد إلى المستأجر.", "The refund will now be sent to the tenant.")}
      />
    );
  } else if (t.status === "cancelled") {
    body = (
      <StateCard
        icon="info"
        tone="info"
        title={tr("لم يعد هذا الرابط مطلوباً", "This link is no longer needed")}
        text={tr("تمت تغطية مبلغ الاسترداد.", "The refund amount is already covered.")}
      />
    );
  } else if (returned && !retry) {
    body = (
      <StateCard
        icon="x"
        tone="danger"
        title={tr("لم تكتمل عملية الدفع", "The payment wasn't completed")}
        text={tr("لم يتم خصم أي مبلغ. يمكنك المحاولة مرة أخرى.", "Nothing was charged. You can try again.")}
        action={
          <button type="button" className="co-btn pri" onClick={() => setRetry(true)}>
            {tr("حاول مرة أخرى", "Try again")}
          </button>
        }
      />
    );
  } else {
    const place = en ? t.place_en : t.place_ar;
    body = (
      <section className="co-card co-op">
        <Tag tone="info">{tr("استرداد التأمين", "Deposit refund")}</Tag>
        <h1>{tr("دفعة مطلوبة لإتمام الاسترداد", "Payment needed to complete the refund")}</h1>
        {place && <p className="co-op-sub">{place}</p>}
        <div className="co-op-sum">
          <div className="co-op-r">
            <span>{tr("المبلغ المسترد للمستأجر", "Refund to the tenant")}</span>
            <Money v={t.refund_amount} />
          </div>
          <div className="co-op-r">
            <span>{tr("الناقص من محفظتك", "Missing from your wallet")}</span>
            <Money v={t.shortfall} />
          </div>
          {num(t.fee) > 0 && (
            <div className="co-op-r">
              <span>{tr("رسوم الخدمة", "Service fee")}</span>
              <Money v={t.fee} />
            </div>
          )}
          <div className="co-op-r tot">
            <span>{tr("المطلوب دفعه", "To pay")}</span>
            <Money v={t.amount} />
          </div>
        </div>
        <button type="button" className="co-btn pri" disabled={busy} aria-busy={busy || undefined} onClick={pay}>
          {busy ? <Spinner size={18} className="on-dark" /> : <img className="co-knet" src={KnetLogo} alt="" aria-hidden="true" />}
          {tr("ادفع", "Pay")} <Ltr>{kd(t.amount)}</Ltr> {tr("د.ك", "KD")}
        </button>
        {/* The top-up always goes through MyFatoorah (payOwnerTopUp takes no
            payment method), so the design's separate Apple Pay button is left out:
            the owner picks the method on MyFatoorah's page. */}
        <p className="co-sec">
          <Svg name="lock" size={14} />
          {tr("سيتم تحويلك إلى صفحة الدفع الآمنة.", "You'll be redirected to the secure payment page.")}
        </p>
      </section>
    );
  }

  return (
    <div className="co co-page" dir={dir} lang={lang}>
      <Header tenant={null} showTabs={false} />
      <main className="co-wrap co-main">
        {body}
        <p className="co-foot">{tr("مدعوم من وربة · دفع آمن", "Powered by Warba · Secure payment")}</p>
      </main>
    </div>
  );
}
