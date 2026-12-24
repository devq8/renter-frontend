import { Link } from "react-router-dom";
import { useLang } from "./auth/flow/lang";
import { IC, Ico } from "./contracts/ui";
import "../assets/warba/tokens.css";
import "./contracts/ui.css";
import "./contracts/details/contract-details.css";

export default function NotFoundPage() {
  const { dir, lang, tr } = useLang();
  return (
    <div className="ct-page" dir={dir} lang={lang}>
      <main className="ct-main">
        <div className="cd-empty" role="main">
          <span className="ic" aria-hidden="true">
            <Ico d={IC.alert} size={24} />
          </span>
          <span className="tt">{tr("الصفحة غير موجودة", "Page not found")}</span>
          <span style={{ fontSize: 14, color: "var(--mkt-7A7D85,#7A7D85)" }}>
            {tr(
              "تعذّر العثور على الصفحة التي تبحث عنها.",
              "The page you're looking for doesn't exist.",
            )}
          </span>
          <Link to="/dashboard" className="ct-lnk" style={{ marginTop: 4 }}>
            {tr("الذهاب إلى الرئيسية", "Go to dashboard")}
          </Link>
        </div>
      </main>
    </div>
  );
}
