// Shared page footer, ported from the Warba design's footer
// (../mullak_frontend_web/src/design/mullak/Main.dc.html, footer.navy / .wf-in): navy bar with the
// reverse logo, the copyright line, the privacy link and the contact icons.
// Contacts and the copyright line can be overridden by the backend SiteFooter
// singleton (GET /api/site/footer/, edited in Django admin); until it loads,
// or where a field is not a string, the Warba details in src/config/brand.js
// are used. A blank value hides its icon.
import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import "../../assets/warba/tokens.css";
import "./warba-footer.css";
import icons from "./footerIcons";
import { logoReverse, logoAlt } from "../../assets/warba/logos";
import brand from "../../config/brand";
import { useLang } from "../auth/flow/lang";
import { getSiteFooter } from "../../utils/api/site";

// Shown until the settings load, or if the request fails.
const FALLBACK = {
  email: brand.email,
  phone: "",
  whatsapp: brand.whatsapp,
  instagram_url: brand.instagram_url,
  x_url: "",
  linkedin_url: "",
  rights_text_en: `${brand.name.en}. All rights reserved.`,
  rights_text_ar: `${brand.name.ar}. جميع الحقوق محفوظة.`,
};

const digits = (v) => String(v || "").replace(/\D/g, "");

// [icon, field, href builder, Arabic label, English label], in the design's order.
const CONTACTS = [
  ["Call", "phone", (v) => digits(v) && `tel:+${digits(v)}`, "اتصل بنا", "Call us"],
  ["Mail", "email", (v) => v && `mailto:${v}`, "راسلنا", "Email us"],
  ["Instagram", "instagram_url", (v) => v, "Instagram", "Instagram"],
  ["X", "x_url", (v) => v, "إكس (تويتر)", "X (Twitter)"],
  ["LinkedIn", "linkedin_url", (v) => v, "لينكدإن", "LinkedIn"],
  ["WhatsApp", "whatsapp", (v) => digits(v) && `https://wa.me/${digits(v)}`, "واتساب", "WhatsApp"],
];

function Ic({ name, size = 20 }) {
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
  const { dir, tr, en } = useLang();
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
  const rights = tr(cfg.rights_text_ar || FALLBACK.rights_text_ar, cfg.rights_text_en || FALLBACK.rights_text_en);

  return (
    <footer className="wf hide-on-print" dir={dir} aria-label={label}>
      <div className="wf-in">
        <Link to="/dashboard" className="wf-logo" aria-label={tr("وربة، الرئيسية", "Warba, Home")}>
          <img src={logoReverse(en)} alt={logoAlt(en)} />
        </Link>
        <div className="wf-bot">
          <span className="wf-copy">
            <span dir="ltr" className="num">
              © {new Date().getFullYear()}
            </span>
            <span>{rights}</span>
          </span>
          <Link to="/privacy-policy" className="wf-l">
            {tr("سياسة الخصوصية", "Privacy policy")}
          </Link>
        </div>
        <div className="wf-soc" role="group" aria-label={tr("الدعم والتواصل", "Support and contact")}>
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
