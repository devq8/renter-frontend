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
      {/* Text on top, buttons below, at every width: side by side the
          buttons squeezed the text into a narrow column on tablets. */}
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
