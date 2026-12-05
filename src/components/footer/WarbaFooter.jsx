// Shared page footer, ported from the design's WarbaNav footer
// (src/design/Property Management Dashboard/warba/nav.js, the `.wf` block).
// Contacts and the copyright line come from the backend SiteFooter singleton
// (GET /api/site/footer/, edited in Django admin); a blank value hides its icon.
import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import "../../assets/warba/tokens.css";
import "./warba-footer.css";
import icons from "./footerIcons";
import logoArDark from "../../assets/warba/logos/logo-ar-reverse-h.png";
import logoEnDark from "../../assets/warba/logos/logo-en-reverse-h.png";
import { useLang } from "../auth/flow/lang";
import { getSiteFooter } from "../../utils/api/site";

// Shown until the settings load, or if the request fails. Mirrors the backend defaults.
const FALLBACK = {
  email: "info@wuc.com.kw",
  phone: "",
  whatsapp: "96566600499",
  instagram_url: "https://www.instagram.com/wuc.com.kw/",
  x_url: "",
  linkedin_url: "",
  rights_text_en: "Warba United Co. All rights reserved.",
  rights_text_ar: "وربة المتحدة العقارية. جميع الحقوق محفوظة.",
};

const digits = (v) => String(v || "").replace(/\D/g, "");

// [icon, field, href builder, Arabic label, English label], in the design's order.
const CONTACTS = [
  ["Call", "phone", (v) => digits(v) && `tel:+${digits(v)}`, "اتصل بنا", "Call us"],
  ["Mail", "email", (v) => v && `mailto:${v}`, "راسلنا", "Email us"],
  ["Instagram", "instagram_url", (v) => v, "Instagram", "Instagram"],
  ["X", "x_url", (v) => v, "X", "X"],
  ["LinkedIn", "linkedin_url", (v) => v, "LinkedIn", "LinkedIn"],
  ["WhatsApp", "whatsapp", (v) => digits(v) && `https://wa.me/${digits(v)}`, "واتساب", "WhatsApp"],
];

function Ic({ name, size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: icons[name] }}
    />
  );
}

export default function WarbaFooter() {
  const { en, dir, tr } = useLang();
  const { data } = useQuery(["site-footer"], getSiteFooter, {
    staleTime: Infinity,
    retry: false,
  });
  // Only take string fields from the response, so an unexpected shape keeps the fallback.
  const cfg = { ...FALLBACK };
  if (data && typeof data === "object") {
    Object.keys(FALLBACK).forEach((k) => {
      if (typeof data[k] === "string") cfg[k] = data[k];
    });
  }

  const label = tr("تذييل الصفحة", "Site footer");
  const brand = tr("وربة المتحدة العقارية", "Warba United Co.");
  const rights = tr(cfg.rights_text_ar || FALLBACK.rights_text_ar, cfg.rights_text_en || FALLBACK.rights_text_en);

  return (
    <footer className="wf hide-on-print" dir={dir} aria-label={label}>
      <div className="wf-in">
        <Link to="/dashboard" className="wf-logo" aria-label={tr("وربة المتحدة — الرئيسية", "Warba United — Home")}>
          <img src={en ? logoEnDark : logoArDark} alt={brand} />
        </Link>
        <div className="wf-bot">
          <span className="wf-copy">
            <Ic name="Copyright" size={14} />
            <span dir="ltr">{new Date().getFullYear()}</span>
            <span>{rights}</span>
          </span>
          <nav className="wf-legal" aria-label={label}>
            <Link to="/privacy-policy" className="wf-l">
              {tr("سياسة الخصوصية", "Privacy policy")}
            </Link>
          </nav>
        </div>
        <div className="wf-soc" aria-label={tr("الدعم والتواصل · تابعنا", "Support · Follow us")}>
          {CONTACTS.map(([icon, field, toHref, ar, enLabel]) => {
            const href = toHref(cfg[field]);
            if (!href) return null;
            const text = tr(ar, enLabel);
            const external = href.startsWith("http");
            return (
              <a
                key={icon}
                className="wf-s"
                href={href}
                aria-label={text}
                title={text}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                <Ic name={icon} />
              </a>
            );
          })}
        </div>
      </div>
    </footer>
  );
}
