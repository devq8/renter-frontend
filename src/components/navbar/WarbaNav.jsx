// App header for every signed-in page, ported from the Claude Design file
// ../mullak_frontend_web/src/design/mullak/Main.dc.html (header.wn): navy bar with the reverse logo,
// the section links, the notifications bell and the account menu; a bell and
// a burger panel on phones. The design's sample name, plan and alerts are
// replaced with the signed-in manager's profile, their overdue invoices and
// the contracts ending soon.
import React, { useEffect, useId, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import "../../assets/warba/tokens.css";
import "./warba-nav.css";
import icons, { FILLED } from "./navIcons";
import { logoReverse, logoAlt } from "../../assets/warba/logos";
import { useLang } from "../auth/flow/lang";
import { useLogout, useUser } from "../../utils/auth";
import { useAccount } from "../../utils/auth/account";
import { getProfile } from "../../utils/api/profile";
import { activationTag } from "../activation/model";
import { wantsInApp } from "../settings/model";
import { getNotificationSettings } from "../../utils/api/settings";
import { getExpiringContracts, getOverdueInvoicesPage } from "../../utils/api/dashboard";
import { useDemoReady } from "../../demo/DemoProvider";
import { planName, accountLabel } from "../../utils/labels";
import { supportsDark, useTheme } from "../../utils/theme";
import brand from "../../config/brand";

const SUPPORT_WHATSAPP = brand.whatsapp;

const LINKS = [
  ["home", "/dashboard", "StatsChart", "الرئيسية", "Home"],
  ["properties", "/properties", "Business", "العقارات", "Properties"],
  ["contracts", "/contracts", "DocumentText", "العقود", "Contracts"],
  ["tenants", "/tenants", "Person", "المستأجرون", "Tenants"],
  ["invoices", "/invoices", "Receipt", "الفواتير", "Invoices"],
  ["payments", "/payment", "Cash", "المدفوعات", "Payments"],
  ["meters", "/meters", "Water", "العدادات", "Meters"],
];

function Ic({ name, size = 20, className }) {
  const d = icons[name];
  if (!d) return null;
  const filled = FILLED.has(name);
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke={filled ? "none" : "currentColor"}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

// The design's profile circle: a grey silhouette, not initials.
function Avatar({ size = 40 }) {
  const art = Math.round(size * 0.85);
  return (
    <span className="wn-av" style={{ width: size, height: size }} aria-hidden="true">
      <svg width={art} height={art} viewBox="0 0 34 34">
        <circle cx="17" cy="13" r="7" fill="#767880" />
        <path d="M3 34c0-8 6.3-13 14-13s14 5 14 13z" fill="#767880" />
      </svg>
    </span>
  );
}

const isActive = (pathname, path) => pathname === path || pathname.startsWith(`${path}/`);

export default function WarbaNav() {
  const { en, dir, tr, toggle } = useLang();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const logout = useLogout();
  const ready = useDemoReady();
  const ref = useRef(null);
  const knobId = `wn-knobs-${useId().replace(/:/g, "")}`;
  const [open, setOpen] = useState(null); // "bell" | "acct" | "mnotif" | "menu" | null
  const { dark, toggle: toggleTheme } = useTheme();
  const canDark = supportsDark(pathname);

  // Wait until demo mode is settled: switching mode clears the query cache.
  const { data: profile } = useQuery(["profile"], getProfile, { enabled: ready, retry: 1 });
  // Settings → Notifications, in-app column: which alerts the bell lists.
  const { data: notifySettings } = useQuery(["notificationSettings"], getNotificationSettings, {
    enabled: ready,
    retry: 0,
    staleTime: 5 * 60 * 1000,
  });
  const showOverdue = wantsInApp(notifySettings, "overdue");
  const showExpiring = wantsInApp(notifySettings, "expiring");
  const { data: overdue } = useQuery(
    ["nav", "overdueInvoices"],
    () => getOverdueInvoicesPage({ pageSize: 3 }),
    { enabled: ready, retry: 1 },
  );
  const { data: expiring } = useQuery(
    ["nav", "expiringContracts"],
    () => getExpiringContracts({ days: 30 }),
    { enabled: ready, retry: 1 },
  );

  // Close menus on navigation, outside clicks and Escape.
  useEffect(() => setOpen(null), [pathname]);
  useEffect(() => {
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(null);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(null);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  // Vertical wheel scrolls the link row sideways when it overflows.
  useEffect(() => {
    const nv = ref.current && ref.current.querySelector(".wn-nav");
    if (!nv) return undefined;
    const onWheel = (e) => {
      if (nv.scrollWidth <= nv.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      nv.scrollLeft += (getComputedStyle(nv).direction === "rtl" ? -1 : 1) * e.deltaY;
    };
    nv.addEventListener("wheel", onWheel, { passive: false });
    return () => nv.removeEventListener("wheel", onWheel);
  }, []);

  const toggleOpen = (key) => setOpen((cur) => (cur === key ? null : key));

  // Profile is only served to company members; the login token has the name.
  const { data: authUser } = useUser();
  const { data: account } = useAccount();
  const user = profile?.user || authUser || {};
  const company = profile?.company || {};
  const name = (en ? user.english_name || user.arabic_name : user.arabic_name || user.english_name) || "";
  const plan = planName(company.default_plan, en, company.default_plan_display);
  const acctType = accountLabel({ isAdmin: account?.is_admin, role: company.role }, en);
  const act = activationTag(profile?.onboarding, tr);

  const count = (showOverdue ? overdue?.count || 0 : 0) + (showExpiring ? expiring?.count || 0 : 0);
  const notifAria = count
    ? tr(`التنبيهات، ${count} جديدة`, `Notifications, ${count} new`)
    : tr("التنبيهات", "Notifications");
  const notifTitle = tr("التنبيهات", "Notifications");

  const endLabel = (d) =>
    new Date(`${d}T00:00:00`).toLocaleDateString(en ? "en-GB" : "ar-KW-u-nu-latn", { day: "numeric", month: "short" });
  const ntf = (key, to, kind, icon, title, body, time) => (
    <Link key={key} to={to} className="wn-ntf">
      <span className={`wn-tile ${kind}`} aria-hidden="true">
        <Ic name={icon} size={20} />
      </span>
      <span className="wn-ntf-t">
        <b>{title}</b>
        {body && (
          <small className="num" dir="auto">
            {body}
          </small>
        )}
        {time && <small className="t">{time}</small>}
      </span>
      <span className="wn-dot" aria-label={tr("غير مقروء", "Unread")} />
    </Link>
  );
  const overdueList = (showOverdue ? overdue?.results || [] : []).map((inv) => {
    const c = inv.contract || {};
    const tu = c.tenant?.user || {};
    const tenant = (en ? tu.english_name || tu.arabic_name : tu.arabic_name || tu.english_name) || "";
    const where = [c.unit?.property_fk?.name, c.unit?.number && `${tr("وحدة", "Unit")} ${c.unit.number}`]
      .filter(Boolean)
      .join(" · ");
    return ntf(
      inv.id,
      `/invoices/${inv.id}`,
      "late",
      "Receipt",
      tr("فاتورة متأخرة", "Overdue invoice"),
      [tenant, where].filter(Boolean).join(" · ") || inv.invoice_title,
    );
  });
  const expiringList = (showExpiring ? expiring?.results || [] : []).slice(0, 3).map((c) => {
    const tenant = (en ? c.tenant_name || c.tenant_name_ar : c.tenant_name_ar || c.tenant_name) || "";
    const prop = (en ? c.property_name : c.property_name_ar || c.property_name) || "";
    const where = [prop, c.unit_number && `${tr("وحدة", "Unit")} ${c.unit_number}`].filter(Boolean).join(" · ");
    return ntf(
      `c${c.id}`,
      `/contracts/${c.id}`,
      "due",
      "DocumentText",
      tr("عقد ينتهي قريباً", "Contract expiring soon"),
      [tenant, where].filter(Boolean).join(" · "),
      tr(`ينتهي ${endLabel(c.end_date)}`, `Ends ${endLabel(c.end_date)}`),
    );
  });
  const allNtf = [...overdueList, ...expiringList];
  const ntfBody =
    allNtf.length > 0 ? allNtf : <div className="wn-empty">{tr("لا توجد تنبيهات جديدة", "No new notifications")}</div>;
  // TODO(mullak): the design has "Mark all as read" and "View all notifications";
  // there is no read state or notifications page on the backend yet.
  const allLink = (
    <Link to="/invoices" className="wn-all">
      {tr("عرض كل الفواتير", "View all invoices")}
      <Ic name={en ? "ChevronForward" : "ChevronBack"} size={16} />
    </Link>
  );
  const ntfHead = (
    <div className="wn-ph">
      <span>{notifTitle}</span>
      {count > 0 && <span className="wn-new num">{en ? `${count} new` : `${count} جديدة`}</span>}
    </div>
  );

  const prof = (
    <div className="wn-prof">
      <svg className="wn-knobs" aria-hidden="true">
        <defs>
          <pattern id={knobId} width="48" height="48" patternUnits="userSpaceOnUse">
            {/* Warba chevron (Mullak draws its key motif here). */}
            <path d="M24 4 L42 22 L35 29 L24 18 L13 29 L6 22 Z" fill="#2F3340" />
            <path d="M24 30 L31 37 L24 44 L17 37 Z" fill="#2F3340" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${knobId})`} />
      </svg>
      <Avatar size={48} />
      <div>
        <b>{name || tr("حسابي", "My account")}</b>
        <div className="wn-tags">
          <span className="t1">{acctType}</span>
          {plan && <span className="t2">{plan}</span>}
        </div>
      </div>
    </div>
  );

  const onSettings = pathname.startsWith("/settings") && pathname !== "/settings/activation";
  const onActivation = pathname === "/settings/activation";
  const acctItems = (
    <>
      <div className="wn-g">
        {act && (
          <Link
            to="/settings/activation"
            className={`wn-item${onActivation ? " cur" : ""}`}
            aria-current={onActivation ? "page" : undefined}
          >
            <Ic name="Person" size={18} className="ic" />
            <span className="wn-grow">{tr("تفعيل الحساب", "Account activation")}</span>
            <span className={`wn-acttag ${act[1]}`}>{act[0]}</span>
          </Link>
        )}
        <Link
          to="/settings/account"
          className={`wn-item${onSettings ? " cur" : ""}`}
          aria-current={onSettings ? "page" : undefined}
        >
          <Ic name="Settings" size={18} className="ic" />
          <span className="wn-grow">{tr("الإعدادات", "Settings")}</span>
        </Link>
        <Link to="/settings/late-payment" className="wn-item">
          <Ic name="Flag" size={18} className="ic" />
          <span className="wn-grow">{tr("سياسة التأخر في السداد", "Late payment policy")}</span>
        </Link>
        <button type="button" className="wn-item" onClick={toggle} lang={en ? "ar" : "en"}>
          <Ic name="Globe" size={18} className="ic" />
          <span className="wn-grow">{en ? "العربية" : "English"}</span>
        </button>
        {canDark && (
          <button type="button" className="wn-item" role="switch" aria-checked={dark} onClick={toggleTheme}>
            <Ic name="Moon" size={18} className="ic" />
            <span className="wn-grow">{tr("الوضع الداكن", "Dark mode")}</span>
            <span className={`wn-switch${dark ? " on" : ""}`} aria-hidden="true">
              <i />
            </span>
          </button>
        )}
        <a
          href={`https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(tr("المساعدة", "Help"))}`}
          target="_blank"
          rel="noopener noreferrer"
          className="wn-item"
        >
          <Ic name="WhatsApp" size={18} className="ic wn-wa" />
          <span className="wn-grow wn-help">
            <span>{tr("المساعدة عبر واتساب", "Help on WhatsApp")}</span>
            <small>{tr("تواصل مع فريق الدعم", "Contact the support team")}</small>
          </span>
        </a>
      </div>
      <div className="wn-g">
        <button
          type="button"
          className="wn-item danger"
          onClick={() => {
            logout.mutate();
            navigate("/");
          }}
        >
          <Ic name="LogOut" size={18} className={`ic${en ? "" : " flip"}`} />
          {tr("تسجيل الخروج", "Log out")}
        </button>
      </div>
    </>
  );

  const links = (cls) =>
    LINKS.map(([key, path, icon, ar, english]) => {
      const on = isActive(pathname, path);
      return (
        <Link key={key} to={path} className={`${cls}${on ? " on" : ""}`} aria-current={on ? "page" : undefined}>
          <Ic name={icon} size={20} />
          {tr(ar, english)}
        </Link>
      );
    });

  const badge = count > 0 && <span className="wn-badge num">{count}</span>;

  return (
    <header ref={ref} className="wn" dir={dir} lang={en ? "en" : "ar"}>
      <div className="wn-in">
        <Link to="/dashboard" aria-label={tr("وربة، الرئيسية", "Warba, Home")} className="wn-logo">
          <img src={logoReverse(en)} alt={logoAlt(en)} />
        </Link>

        <nav className="wn-nav" aria-label={tr("التنقل الرئيسي", "Main navigation")}>
          {links("nl")}
        </nav>

        <div className="wn-icons">
          <div className="wn-dd">
            <button
              type="button"
              className={`wn-bell${open === "bell" ? " open" : ""}`}
              aria-expanded={open === "bell"}
              aria-haspopup="dialog"
              aria-label={notifAria}
              onClick={() => toggleOpen("bell")}
            >
              <Ic name="Notifications" size={22} />
              {badge}
            </button>
            {open === "bell" && (
              <div className="wn-pop wn-npop" role="dialog" aria-label={notifTitle}>
                {ntfHead}
                <div className="wn-nl">{ntfBody}</div>
                {allLink}
              </div>
            )}
          </div>
          <div className={`wn-dd wn-acct${open === "acct" ? " open" : ""}`}>
            <button
              type="button"
              className="wn-pbtn"
              aria-expanded={open === "acct"}
              aria-haspopup="true"
              aria-label={tr("قائمة الحساب", "Account menu")}
              onClick={() => toggleOpen("acct")}
            >
              <Avatar size={40} />
              <span className="wn-name">
                <b>{name}</b>
                <small>{acctType}</small>
              </span>
              <Ic name="CaretDown" size={16} className="wn-caret" />
            </button>
            {open === "acct" && (
              <div className="wn-pop wn-menu">
                {prof}
                {acctItems}
              </div>
            )}
          </div>
        </div>

        <div className="wn-mgrp">
          <button
            type="button"
            className="wn-mbtn"
            aria-expanded={open === "mnotif"}
            aria-label={notifAria}
            onClick={() => toggleOpen("mnotif")}
          >
            <Ic name="Notifications" size={22} />
            {badge}
          </button>
          <button
            type="button"
            className="wn-mbtn wn-burg"
            aria-expanded={open === "menu"}
            aria-label={tr("القائمة", "Menu")}
            onClick={() => toggleOpen("menu")}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              {["l1", "l2", "l3"].map((c, i) => (
                <path key={c} className={c} d={`M4 ${7 + i * 5}h16`} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              ))}
            </svg>
          </button>
        </div>
      </div>

      {open === "mnotif" && (
        <div className="wn-panel" role="dialog" aria-label={notifTitle}>
          {ntfHead}
          <div className="wn-g">{ntfBody}</div>
          {allLink}
        </div>
      )}
      {open === "menu" && (
        <div className="wn-panel">
          {prof}
          <nav className="wn-g" aria-label={tr("التنقل الرئيسي", "Main navigation")}>
            {links("wn-mitem")}
          </nav>
          {acctItems}
        </div>
      )}
    </header>
  );
}
