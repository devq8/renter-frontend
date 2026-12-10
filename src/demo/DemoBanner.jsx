import { useNavigate } from "react-router";
import language from "../utils/language";
import { useLang, useStoredLang } from "../components/auth/flow/lang";

// Shown to demo accounts on every in-app page, in the selected language.
export default function DemoBanner() {
  const navigate = useNavigate();
  const ctx = useLang();
  const stored = useStoredLang();
  const lan = ctx?.lang || stored || "ar";
  const t = (key) => language[key][lan];
  return (
    <div className="mx-auto max-w-7xl mt-3 px-4 hide-on-print" dir={lan === "ar" ? "rtl" : "ltr"}>
      {/* Text on top, buttons below, at every width: side by side the
          buttons squeezed the text into a narrow column on tablets. */}
      <div className="flex flex-col gap-3 rounded-md border border-[#BD9A5F] bg-[#FBF7EF] px-4 py-3 text-sm text-[#1C1F2A] text-start">
        <div className="flex flex-col sm:flex-row sm:items-start gap-3">
          <span className="self-start whitespace-nowrap rounded-full bg-[#BD9A5F] px-3 py-0.5 text-xs font-semibold uppercase tracking-wide text-white">
            {t("demo.badge")}
          </span>
          <p className="flex-1 min-w-0">{t("demo.message")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate("/settings/activation")}
            className="rounded-md border border-[#1C1F2A] px-4 py-2 text-xs font-semibold text-[#1C1F2A] hover:bg-white"
          >
            {t("demo.profile")}
          </button>
          <a
            href="/#contact"
            className="rounded-md bg-[#1C1F2A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#BD9A5F]"
          >
            {t("demo.cta")}
          </a>
        </div>
      </div>
    </div>
  );
}
