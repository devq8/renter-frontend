// Shared pieces of the Tenants pages (design ten/parts.jsx): icons, the row menu,
// the person cell, status badges, phone cards, empty and error states, copying
// the checkout link and sending a reminder.
import React, { useEffect, useRef, useState } from "react";
import ReactDOM from "react-dom";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import "../../assets/warba/tokens.css";
import "../dashboard/home/home.css";
import "../payments/payments.css";
import "./tenants.css";
import { notify } from "../../utils/toast/notify";
import { remindTenant } from "../../utils/api/tenants";
import { Badge, kd } from "../payments/parts";
import { Button } from "../auth/flow/ds";
import { checkoutUrl, reminderState } from "./model";
import icons from "./icons";

export function Icon({ name, size = 18, style, ...rest }) {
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
      {...rest}
    />
  );
}

// The design's three layouts: phone < 640px, tablet < 1100px.
export function useMode() {
  const read = () => {
    const w = typeof window === "undefined" ? 1440 : window.innerWidth;
    return w < 640 ? "mobile" : w < 1100 ? "tablet" : "desktop";
  };
  const [mode, setMode] = useState(read);
  useEffect(() => {
    const on = () => setMode(read());
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return mode;
}

// "1,250.000 KD", red when owed (`due`), a dash for nothing (`dash`).
export function Money({ v, due, dash, unit }) {
  if (dash && !v) return <span className="num muted">—</span>;
  return (
    <span className={`num money${due && v > 0 ? " due" : ""}`}>
      <span dir="ltr">{kd(v)}</span> {unit}
    </span>
  );
}

export const Ltr = ({ children, className = "" }) => <span className={`ltr num ${className}`}>{children}</span>;

const STATUS = {
  active: ["success", "نشط", "Active"],
  inactive: ["neutral", "غير نشط", "Inactive"],
  expired: ["neutral", "منتهٍ", "Expired"],
  paid: ["success", "مدفوعة", "Paid"],
  due: ["warning", "غير مدفوعة", "Not paid"],
  overdue: ["danger", "متأخرة", "Overdue"],
  pending: ["info", "قادمة", "Upcoming"],
  cancelled: ["neutral", "ملغاة", "Cancelled"],
};
export const statusText = (s, tr) => {
  const m = STATUS[s] || STATUS.inactive;
  return tr(m[1], m[2]);
};
export function StatusBadge({ s, tr }) {
  const m = STATUS[s] || STATUS.inactive;
  return <Badge tone={m[0]}>{tr(m[1], m[2])}</Badge>;
}

// The design's tenant initials (ten/parts.jsx tInitials): first letter of the first
// name and of the family name without "Al-" / "ال"; Arabic letters kept apart with
// a zero-width non-joiner so they don't join into a word.
export function tInitials(name, en) {
  const w = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!w.length) return "";
  const fam = w.length > 1 ? w[w.length - 1] : "";
  const clean = en ? fam.replace(/^al[-\s]?(?=.{2,})/i, "") : fam.replace(/^ال(?=.{2,})/, "");
  const a = [...w[0]][0] || "";
  const b = [...clean][0] || "";
  return en ? (a + b).toUpperCase() : b ? a + "\u200C" + b : a;
}

export function TAvatar({ t, size = 36, en }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, flex: "none", borderRadius: "50%", background: "var(--accent-soft)", color: "var(--accent-press)", display: "inline-flex", alignItems: "center", justifyContent: "center", overflow: "hidden", fontFamily: "var(--font-sans)", fontWeight: "var(--weight-bold)", fontSize: Math.round(size * 0.38), letterSpacing: "0.01em", lineHeight: 1 }}
    >
      {(() => {
        const name = en ? t.nameEn || t.nameAr : t.nameAr || t.nameEn;
        return tInitials(name, !/[\u0600-\u06FF]/.test(name || ""));
      })()}
    </span>
  );
}

export function Who({ t, sub, size = 36, en }) {
  return (
    <div className="who">
      <TAvatar t={t} size={size} en={en} />
      <span>
        <b dir="auto">{t.name}</b>
        {sub}
      </span>
    </div>
  );
}

export function NatCell({ nat }) {
  if (!nat) return "—";
  return (
    <span className="nat-c">
      {nat.flag && <span aria-hidden="true">{nat.flag}</span>}
      {nat.txt}
    </span>
  );
}

export function Crumbs({ en, tr, items }) {
  const sep = (
    <span className="sep" aria-hidden="true">
      <Icon name={en ? "ChevronForward" : "ChevronBack"} size={15} />
    </span>
  );
  return (
    <nav className="wp-crumbs" aria-label={tr("مسار التنقل", "Breadcrumb")}>
      <Link to="/dashboard">{tr("الرئيسية", "Home")}</Link>
      {items.map(([label, to], i) => (
        <React.Fragment key={i}>
          {sep}
          {to ? <Link to={to}>{label}</Link> : <span aria-current="page">{label}</span>}
        </React.Fragment>
      ))}
    </nav>
  );
}

// A card on phones (design GCard); `flat` inside a tab.
export function GCard({ head, facts, onClick, flat }) {
  return (
    <div
      className={`gcard${onClick ? " link" : ""}${flat ? " flat" : ""}`}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={onClick ? (e) => e.key === "Enter" && e.target === e.currentTarget && onClick() : undefined}
    >
      <div className="gc-h">{head}</div>
      <div className="gc-b">
        {facts.map(([k, v, cls], i) => (
          <div key={i} className={`fact ${cls || ""}`}>
            <span className="ov">{k}</span>
            <b>{v}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Skel({ w = "100%", h = 14, r = 4, style }) {
  return <span className="skel" style={{ width: w, height: h, borderRadius: r, flex: "none", ...style }} />;
}

export function Empty({ icon, title, msg, action, compact }) {
  return (
    <div className="empty" style={compact ? { padding: "32px 20px" } : undefined}>
      <span className="empty-ic">
        <Icon name={icon} size={28} />
      </span>
      <b className="hd">{title}</b>
      {msg && <span>{msg}</span>}
      {action}
    </div>
  );
}

export function ErrorCard({ title, onRetry, extra, tr }) {
  return (
    <div className="wcard">
      <Empty
        icon="Ban"
        title={title}
        msg={tr("حدث خطأ من جهتنا. تحقق من اتصالك وحاول مرة أخرى.", "Something went wrong on our side. Check your connection and try again.")}
        action={
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
            <Button onClick={onRetry}>
              <Icon name="Refresh" size={18} />
              {tr("حاول مرة أخرى", "Try again")}
            </Button>
            {extra}
          </div>
        }
      />
    </div>
  );
}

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

// The ⋮ menu of a row (design RowMenu), portalled so the table can't clip it.
export function RowMenu({ items, tr, dir }) {
  const [pos, setPos] = useState(null);
  const btn = useRef(null);
  const pop = useRef(null);
  useEffect(() => {
    if (!pos) return undefined;
    const close = (e) => {
      if (e && e.target && ((pop.current && pop.current.contains(e.target)) || (btn.current && btn.current.contains(e.target)))) return;
      setPos(null);
    };
    const key = (e) => e.key === "Escape" && setPos(null);
    document.addEventListener("pointerdown", close, true);
    document.addEventListener("scroll", close, true);
    document.addEventListener("keydown", key);
    pop.current?.querySelector("button")?.focus();
    return () => {
      document.removeEventListener("pointerdown", close, true);
      document.removeEventListener("scroll", close, true);
      document.removeEventListener("keydown", key);
    };
  }, [pos]);
  const toggle = (e) => {
    e.stopPropagation();
    if (pos) return setPos(null);
    const r = btn.current.getBoundingClientRect();
    const w = 220;
    const vw = document.documentElement.clientWidth;
    setPos({ top: r.bottom + 6, left: Math.max(8, Math.min(dir === "rtl" ? r.left : r.right - w, vw - w - 8)), width: w });
  };
  return (
    <span className="rm" onClick={(e) => e.stopPropagation()}>
      <button ref={btn} type="button" className={`tn-rm-b${pos ? " on" : ""}`} aria-haspopup="menu" aria-expanded={!!pos} aria-label={tr("خيارات", "Options")} title={tr("خيارات", "Options")} onClick={toggle}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <circle cx="12" cy="5" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="12" cy="19" r="2" />
        </svg>
      </button>
      {pos &&
        ReactDOM.createPortal(
          <div ref={pop} className="tn-rm-pop" role="menu" dir={dir} style={pos}>
            {items.map((it, i) =>
              it.sep ? (
                <div key={i} className="tn-rm-div" />
              ) : (
                <button
                  key={i}
                  type="button"
                  role="menuitem"
                  className={`tn-rm-o${it.danger ? " danger" : ""}`}
                  disabled={!!it.disabled}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (it.disabled) return;
                    setPos(null);
                    it.on();
                  }}
                >
                  <Icon name={it.icon} size={16} />
                  <span>{it.label}</span>
                </button>
              ),
            )}
          </div>,
          document.body,
        )}
    </span>
  );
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
      notify.success(tr("تم نسخ رابط الدفع", "Checkout link copied"), t.name);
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
      : tr("إرسال تذكير", "Send a reminder");
  return { send: () => m.mutate(), busy: m.isLoading, off: noDue || recent || m.isLoading, label };
}
