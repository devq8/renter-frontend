// Owner wallet top-up: the public page an owner opens from /checkout/op-<token>/
// (backend rentals/owner_topups.py). The owner's MyFatoorah wallet is short for
// a tenant's deposit refund; paying here puts the shortfall in the wallet and
// the refund goes to the tenant's card. Same shell as the tenant checkout.
//
// States: loading · bad link · open (pay) · back from MyFatoorah unpaid (try
// again) · paid · cancelled (no longer needed).
import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useLang } from "../auth/flow/lang";
import { Alert, Button } from "../auth/flow/ds";
import { getOwnerTopUp, payOwnerTopUp } from "../../utils/api/payment";
import { notify } from "../../utils/toast/notify";
import { Money, EmptyState, Ltr } from "./ui";
import { Skeleton } from "./parts";
import { Header } from "./Checkout";

const num = (v) => Number(v) || 0;

export default function OwnerPay({ code }) {
  const { tr, en, dir, lang } = useLang();
  const [search] = useSearchParams();
  // MyFatoorah sends the owner back with ?paid=1 (ours) and its own paymentId.
  const returned = search.has("paid") || search.has("paymentId");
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
    body = <Skeleton />;
  } else if (q.isError || !t) {
    body = (
      <div className="co-card">
        <EmptyState
          icon="Ban"
          title={tr("الرابط غير صالح", "This link isn't valid")}
          message={tr("تأكد من فتح الرابط كما وصلك، أو تواصل معنا.", "Make sure you opened the link exactly as you received it, or contact us.")}
        />
      </div>
    );
  } else if (t.status === "paid") {
    body = (
      <div className="co-res ok">
        <div className="co-res-hd">
          <span className="co-res-mk" aria-hidden="true">
            ✓
          </span>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <b style={{ fontSize: "var(--fs-h4)", color: "var(--text-strong)" }}>{tr("تم استلام الدفعة", "Payment received")}</b>
            <span>
              <Money v={t.amount} />
            </span>
          </div>
        </div>
        <p style={{ margin: 0, padding: "18px 24px", lineHeight: "var(--lh-normal)" }}>
          {tr(
            "شكراً لكم. تم إيداع المبلغ في محفظتكم على ماي فاتورة، وسيُرد التأمين إلى بطاقة المستأجر.",
            "Thank you. The amount is in your MyFatoorah wallet, and the deposit is being refunded to your tenant's card."
          )}
        </p>
      </div>
    );
  } else if (t.status === "cancelled") {
    body = (
      <div className="co-card">
        <EmptyState
          icon="CheckmarkCircle"
          title={tr("لم يعد هذا الرابط مطلوباً", "This link is no longer needed")}
          message={tr("لا يلزمكم دفع أي مبلغ. لأي استفسار تواصلوا معنا.", "There's nothing to pay. If you have a question, please contact us.")}
        />
      </div>
    );
  } else {
    const place = en ? t.place_en : t.place_ar;
    const kd = tr("د.ك", "KD");
    body = (
      <>
        {returned && (
          <Alert tone="danger" title={tr("لم تكتمل عملية الدفع", "The payment wasn't completed")}>
            {tr("لم يُخصم أي مبلغ. يمكنكم المحاولة مرة أخرى.", "Nothing was charged. You can try again.")}
          </Alert>
        )}
        <div className="co-card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <span className="ov">{tr("استرداد التأمين", "Deposit refund")}</span>
            <h1 className="brand" style={{ margin: 0, fontSize: "var(--fs-h3)", color: "var(--text-strong)" }}>
              {tr("مطلوب إيداع لإتمام الاسترداد", "Payment needed to complete the refund")}
            </h1>
            <p style={{ margin: 0, lineHeight: "var(--lh-normal)" }}>
              {en ? (
                <>
                  Hello{t.owner_name ? ` ${t.owner_name}` : ""}, the security deposit refund for your tenant at <b dir="auto">{place}</b> requires a
                  payment of <Ltr>{num(t.amount).toFixed(3)}</Ltr> {kd} to complete. Please pay below to complete the process.
                </>
              ) : (
                <>
                  مرحباً{t.owner_name ? ` ${t.owner_name}` : ""}، يتطلب استرداد التأمين للمستأجر في <b dir="auto">{place}</b> إيداع مبلغ{" "}
                  <Ltr>{num(t.amount).toFixed(3)}</Ltr> {kd} لإتمام عملية الاسترداد. يرجى الدفع أدناه لإتمام العملية.
                </>
              )}
            </p>
          </div>
          <div className="co-op-sum">
            <div>
              <span>{tr("المبلغ المسترد للمستأجر", "Refund to the tenant")}</span>
              <Money v={t.refund_amount} />
            </div>
            <div>
              <span>{tr("الناقص في محفظتكم", "Missing from your wallet")}</span>
              <Money v={t.shortfall} />
            </div>
            {num(t.fee) > 0 && (
              <div>
                <span>{tr("رسوم الخدمة", "Service fee")}</span>
                <Money v={t.fee} />
              </div>
            )}
            <div className="tot">
              <span>{tr("المطلوب", "To pay")}</span>
              <Money v={t.amount} />
            </div>
          </div>
          <p style={{ margin: 0, fontSize: "var(--fs-body-sm)", color: "var(--text-muted)", lineHeight: "var(--lh-normal)" }}>
            {tr(
              "يُودع المبلغ في محفظتكم على ماي فاتورة، ثم يُرد التأمين إلى بطاقة المستأجر مباشرة.",
              "The amount goes into your MyFatoorah wallet, and the deposit is then refunded straight to your tenant's card."
            )}
          </p>
          <Button size="lg" block loading={busy} onClick={pay}>
            {tr("ادفع", "Pay")} <Ltr>{num(t.amount).toFixed(3)}</Ltr> {kd}
          </Button>
        </div>
      </>
    );
  }

  return (
    <div className="co-page" dir={dir} lang={lang}>
      <Header tenant={null} showTabs={false} />
      <main className="co-wrap co-main" style={{ maxWidth: 640 }}>
        {body}
      </main>
    </div>
  );
}
