import { useNavigate } from "react-router";
import language from "../utils/language";
import "./demo-banner.css";
import { useLang, useStoredLang } from "../components/auth/flow/lang";

// Shown to demo accounts on every in-app page, in the selected language.
export default function DemoBanner() {
  const navigate = useNavigate();
  const ctx = useLang();
  const stored = useStoredLang();
  const lan = ctx?.lang || stored || "ar";
  const t = (key) => language[key][lan];
  return (
    <div className="demo-bn hide-on-print" dir={lan === "ar" ? "rtl" : "ltr"}>
      {/* One row on desktop, buttons at the end; on tablets and phones the
          buttons drop below the text (demo-banner.css). */}
      <div className="demo-bn-card">
        <div className="demo-bn-top">
          <span className="demo-bn-badge">{t("demo.badge")}</span>
          <p className="demo-bn-msg">{t("demo.message")}</p>
        </div>
        <div className="demo-bn-acts">
          <button type="button" onClick={() => navigate("/settings/activation")} className="demo-bn-btn sec">
            {t("demo.profile")}
          </button>
          <a href="/#contact" className="demo-bn-btn pri">
            {t("demo.cta")}
          </a>
        </div>
      </div>
    </div>
  );
}
