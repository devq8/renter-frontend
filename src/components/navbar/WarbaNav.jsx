// App header for every signed-in page, ported from the Claude Design
// component src/design/project/warba/nav.js (WarbaNav). The design's sample
// name, plan and alerts are replaced with the signed-in manager's profile and
// their overdue invoices.
import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import "../../assets/warba/tokens.css";
import "./warba-nav.css";
import icons from "./navIcons";
import logoAr from "../../assets/warba/logos/logo-ar-color-h.png";
import logoEn from "../../assets/warba/logos/logo-en-color-h.png";
import logoArDark from "../../assets/warba/logos/logo-ar-reverse-h.png";
import logoEnDark from "../../assets/warba/logos/logo-en-reverse-h.png";
import avatarImg from "../../assets/warba/avatar.svg";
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
import { supportsDark, useDocTheme, useTheme } from "../../utils/theme";

const SUPPORT_WHATSAPP = "96566600499"; // same number as the site footer

const LINKS = [
  ["home", "/dashboard", "StatsChart", "الرئيسية", "Home"],
  ["properties", "/properties", "Business", "العقارات", "Properties"],
  ["contracts", "/contracts", "DocumentText", "العقود", "Contracts"],
  ["tenants", "/tenants", "Person", "المستأجرون", "Tenants"],
  ["invoices", "/invoices", "Receipt", "الفواتير", "Invoices"],
  ["payments", "/payment", "Cash", "المدفوعات", "Payments"],
  ["meters", "/meters", "Water", "العدادات", "Meters"],
];

// Moon for the dark-mode switch (not in the design's icon set).
function Moon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

function Ic({ name, size = 20 }) {
  const d = icons[name];
  if (!d) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox={d.viewBox}
      fill="none"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: d.body }}
    />
  );
}

// The design's profile circle is a picture (src/design/project/warba/nav.js),
// not initials.
function Avatar() {
  return <img className="wn-avatar" src={avatarImg} alt="" aria-hidden="true" />;
}

const isActive = (pathname, path) =>
  pathname === path || pathname.startsWith(`${path}/`);

export default function WarbaNav() {
  const { en, dir, tr, toggle } = useLang();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const logout = useLogout();
  const ready = useDemoReady();
  const ref = useRef(null);
  const [open, setOpen] = useState(null); // "acct" | "bell" | "menu" | null
  const [listOpen, setListOpen] = useState(false);
  const { dark, toggle: toggleTheme } = useTheme();
  const pageDark = useDocTheme() === "dark";
  const canDark = supportsDark(pathname);

  // Wait until demo mode is settled: switching mode clears the query cache.
  const { data: profile } = useQuery(["profile"], getProfile, { enabled: ready, retry: 1 });
  // Settings → Notifications, in-app column: which alerts the menu lists.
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
  const name =
    (en ? user.english_name || user.arabic_name : user.arabic_name || user.english_name) || "";
  const companyName = en
    ? company.legal_name || company.legal_name_ar
    : company.legal_name_ar || company.legal_name;
  const role = companyName || tr("مالك", "Owner");
  const plan = planName(company.default_plan, en, company.default_plan_display);
  const acctType = accountLabel({ isAdmin: account?.is_admin, role: company.role }, en);

  const act = activationTag(profile?.onboarding, tr);

  const count = (showOverdue ? overdue?.count || 0 : 0) + (showExpiring ? expiring?.count || 0 : 0);
  const alerts = en
    ? `${count} ${count === 1 ? "alert needs" : "alerts need"} your attention`
    : `${count} تنبيهات تحتاج انتباهك`;

  const endLabel = (d) =>
    new Date(`${d}T00:00:00`).toLocaleDateString(en ? "en-GB" : "ar-KW-u-nu-latn", { day: "numeric", month: "short" });
  const expiringList = (showExpiring ? expiring?.results || [] : []).slice(0, 3).map((c) => {
    const tenant = (en ? c.tenant_name || c.tenant_name_ar : c.tenant_name_ar || c.tenant_name) || "";
    const prop = (en ? c.property_name : c.property_name_ar || c.property_name) || "";
    const where = [prop, c.unit_number && `${tr("وحدة", "Unit")} ${c.unit_number}`].filter(Boolean).join(" · ");
    return (
      <Link key={`c${c.id}`} to={`/contracts/${c.id}`} className="wn-ntf">
        <span className="wn-tile warn">
          <Ic name="DocumentText" size={18} />
        </span>
        <span className="wn-ntf-t">
          <b>{tr("عقد ينتهي قريباً", "Contract expiring soon")}</b>
          <small dir="auto" style={{ textAlign: "start" }}>
            {[tenant, where].filter(Boolean).join(" · ")}
          </small>
          <small>{tr(`ينتهي ${endLabel(c.end_date)}`, `Ends ${endLabel(c.end_date)}`)}</small>
        </span>
        <span className="wn-dot" />
      </Link>
    );
  });
  const ntfList = (showOverdue ? overdue?.results || [] : []).map((inv) => {
    const c = inv.contract || {};
    const tu = c.tenant?.user || {};
    const tenant = (en ? tu.english_name || tu.arabic_name : tu.arabic_name || tu.english_name) || "";
    const pf = c.unit?.property_fk || {};
    const prop = (en ? pf.name || pf.name_ar : pf.name_ar || pf.name) || "";
    const where = [prop, c.unit?.number && `${tr("وحدة", "Unit")} ${c.unit.number}`]
      .filter(Boolean)
      .join(" · ");
    return (
      <Link key={inv.id} to={`/invoices/${inv.id}`} className="wn-ntf">
        <span className="wn-tile err">
          <Ic name="Receipt" size={18} />
        </span>
        <span className="wn-ntf-t">
          <b>{tr("فاتورة متأخرة", "Overdue invoice")}</b>
          <small dir="auto" style={{ textAlign: "start" }}>{[tenant, where].filter(Boolean).join(" · ") || inv.invoice_title}</small>
        </span>
        <span className="wn-dot" />
      </Link>
    );
  });
  const allNtf = [...ntfList, ...expiringList];
  const ntfBody =
    allNtf.length > 0 ? (
      allNtf
    ) : (
      <div className="wn-empty">{tr("لا توجد تنبيهات جديدة", "No new notifications")}</div>
    );
  const allLink = (
    <Link to="/invoices" className="wn-all">
      {tr("عرض كل الفواتير", "View all invoices")}
    </Link>
  );

  const prof = (
    <div className="wn-prof">
      <Avatar />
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
      <div className="wn-g bt">
        {act && (
          <Link
            to="/settings/activation"
            className={`wn-item${onActivation ? " cur" : ""}`}
            aria-current={onActivation ? "page" : undefined}
          >
            <span className="ic">
              <Ic name="Person" size={18} />
            </span>
            <span className="wn-grow">{tr("تفعيل الحساب", "Account activation")}</span>
            <span className={`wn-acttag ${act[1]}`}>{act[0]}</span>
          </Link>
        )}
        <Link
          to="/settings/account"
          className={`wn-item${onSettings ? " cur" : ""}`}
          aria-current={onSettings ? "page" : undefined}
        >
          <span className="ic">
            <Ic name="Settings" size={18} />
          </span>
          {tr("الإعدادات", "Settings")}
        </Link>
        <Link to="/settings/late-payment" className="wn-item">
          <span className="ic">
            <Ic name="DocumentText" size={18} />
          </span>
          {tr("سياسة التأخر في السداد", "Late payment policy")}
        </Link>
        <button type="button" className="wn-item" onClick={toggle} lang={en ? "ar" : "en"}>
          <span className="ic" aria-hidden="true" style={{ fontWeight: 700, fontSize: 13, width: 18, justifyContent: "center" }}>
            {en ? "ع" : "En"}
          </span>
          {en ? "العربية" : "English"}
        </button>
        {canDark && (
          <button type="button" className="wn-item" role="switch" aria-checked={dark} onClick={toggleTheme}>
            <span className="ic">
              <Moon size={18} />
            </span>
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
          <span className="ic wn-wa">
            <Ic name="WhatsApp" size={18} />
          </span>
          <span className="wn-grow wn-help">
            <span>{tr("المساعدة عبر واتساب", "Help on WhatsApp")}</span>
            <small>{tr("تواصل مع فريق الدعم", "Contact the support team")}</small>
          </span>
        </a>
      </div>
      <div className="wn-g bt">
        <button
          type="button"
          className="wn-item danger"
          onClick={() => {
            logout.mutate();
            navigate("/");
          }}
        >
          <span className="ic">
            <Ic name="LogOut" size={18} />
          </span>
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

  return (
    <header ref={ref} className="wn" dir={dir} lang={en ? "en" : "ar"}>
      <div className="wn-in">
        <Link
          to="/dashboard"
          aria-label={tr("وربة المتحدة — الرئيسية", "Warba United — Home")}
          className="wn-logo"
        >
          <img src={en ? (pageDark ? logoEnDark : logoEn) : pageDark ? logoArDark : logoAr} alt={tr("وربة المتحدة العقارية", "Warba United Co.")} />
        </Link>

        <nav className="wn-nav" aria-label={tr("التنقل الرئيسي", "Main navigation")}>
          {links("wn-link")}
        </nav>

        <div className="wn-icons">
          <div className={`wn-dd wn-acct${open === "acct" ? " open" : ""}`}>
            <button
              type="button"
              className="wn-sum"
              aria-expanded={open === "acct"}
              aria-label={count ? `${tr("قائمة الحساب", "Account menu")} · ${alerts}` : tr("قائمة الحساب", "Account menu")}
              onClick={() => toggleOpen("acct")}
            >
              <span className="wn-av">
                <Avatar />
                {count > 0 && (
                  <span className="wn-badge" title={alerts}>
                    {count}
                  </span>
                )}
              </span>
              <span className="wn-name">
                <b>{name}</b>
                <small>{acctType}</small>
              </span>
              <span className="wn-caret">
                <Ic name="CaretDown" size={14} />
              </span>
            </button>
            {open === "acct" && (
              <div className="wn-menu">
                {prof}
                <div className="wn-g">
                  <button
                    type="button"
                    className="wn-item"
                    aria-expanded={listOpen}
                    onClick={() => setListOpen((v) => !v)}
                  >
                    <span className="ic">
                      <Ic name="Notifications" size={18} />
                    </span>
                    <span className="wn-grow">{tr("التنبيهات", "Notifications")}</span>
                    {count > 0 && (
                      <span className="wn-cnt" title={alerts}>
                        {count}
                      </span>
                    )}
                    <span className={`wn-caret${listOpen ? " up" : ""}`}>
                      <Ic name="CaretDown" size={14} />
                    </span>
                  </button>
                  {listOpen && (
                    <div className="wn-nl">
                      {ntfBody}
                      {allLink}
                    </div>
                  )}
                </div>
                {acctItems}
              </div>
            )}
          </div>
        </div>

        <div className="wn-mgrp">
          <button
            type="button"
            className={`wn-mbtn${open === "bell" ? " open" : ""}`}
            aria-expanded={open === "bell"}
            aria-label={tr("التنبيهات", "Notifications")}
            onClick={() => toggleOpen("bell")}
          >
            <Ic name="Notifications" size={22} />
            {count > 0 && <span className="wn-badge">{count}</span>}
          </button>
          <button
            type="button"
            className={`wn-mbtn${open === "menu" ? " open" : ""}`}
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

      {open === "bell" && (
        <div className="wn-panel">
          <div className="wn-g">
            <div className="wn-ph">
              <span>{tr("التنبيهات", "Notifications")}</span>
              {count > 0 && <span className="wn-new">{en ? `${count} new` : `${count} جديدة`}</span>}
            </div>
            {ntfBody}
          </div>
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
