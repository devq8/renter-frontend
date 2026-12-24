// Hooks shared by the Tenants pages: revealing a long list a page at a time,
// copying a tenant's payment link and sending a WhatsApp reminder. The markup
// pieces live in ui.jsx.
import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notify } from "../../utils/toast/notify";
import { remindTenant } from "../../utils/api/tenants";
import { checkoutUrl, reminderState } from "./model";

// Show `page` more rows each time the sentinel scrolls into view (design useInfinite).
export function useReveal(items, page = 12) {
  const [n, setN] = useState(page);
  const [sent, setSent] = useState(null);
  useEffect(() => setN(page), [items, page]);
  const done = n >= items.length;
  useEffect(() => {
    if (done || !sent || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver((es) => es[0].isIntersecting && setN((x) => x + page), { rootMargin: "80px" });
    io.observe(sent);
    return () => io.disconnect();
  }, [done, sent, page, n]);
  return { shown: items.slice(0, n), done, total: items.length, sent: setSent, more: () => setN((x) => x + page) };
}

// Copy the tenant's checkout link: [copied, copy].
export function useCopyLink(t, tr) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = () => {
    const url = checkoutUrl(t.upi);
    if (!url) return;
    const done = () => {
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
      notify.success(tr("تم نسخ رابط الدفع", "Payment link copied"), t.name);
    };
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, done);
    else done();
  };
  return [copied, copy];
}

// WhatsApp reminder (POST /api/tenants/<id>/remind/): at most one a day for the
// caller's contracts; the bell is off when nothing is due or one was just sent.
export function useReminder(t, { tr, en }) {
  const qc = useQueryClient();
  const [sentAt, setSentAt] = useState(null);
  const at = sentAt || t.lastReminder;
  const { recent, ago } = reminderState(at, new Date(), en);
  const noDue = !(t.due > 0);
  const m = useMutation(() => remindTenant(t.id), {
    onSuccess: (d) => {
      setSentAt(d?.sent_at ? new Date(d.sent_at) : new Date());
      notify.success(tr("تم إرسال التذكير", "Reminder sent"), tr(`أُرسل تذكير عبر واتساب إلى ${t.name}`, `WhatsApp reminder sent to ${t.name}`));
      qc.invalidateQueries(["tenants"]);
    },
    onError: (e) => {
      const d = e?.response?.data || {};
      if (d.code === "recently_sent") {
        if (d.sent_at) setSentAt(new Date(d.sent_at));
        notify.info(tr("أُرسل تذكير مؤخراً", "A reminder went out recently"), tr("يمكنك إرسال تذكير آخر بعد 24 ساعة.", "You can send another after 24 hours."));
      } else if (d.code === "nothing_to_send")
        notify.warning(
          tr("لم يُرسل التذكير", "Reminder not sent"),
          tr("لا يوجد عقد عليه مبلغ مستحق ويستقبل الإشعارات عبر واتساب.", "No contract has a balance and WhatsApp notifications."),
        );
      else notify.error(tr("تعذّر إرسال التذكير", "Couldn't send the reminder"), tr("حاول مرة أخرى.", "Please try again."));
    },
  });
  const label = noDue
    ? tr("لا توجد مبالغ للتذكير", "Nothing due to remind")
    : recent
      ? tr(`أُرسل تذكير ${ago}. يمكنك إرسال تذكير آخر بعد 24 ساعة.`, `Reminder sent ${ago}. You can send another after 24 hours.`)
      : tr("إرسال تذكير بالدفع", "Send payment reminder");
  // `after` runs once the request settles (the confirm window closes).
  return { send: (after) => m.mutate(undefined, { onSettled: () => after && after() }), busy: m.isLoading, off: noDue || recent || m.isLoading, label };
}
