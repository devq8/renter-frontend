import { useNavigate } from "react-router";
import language from "../utils/language";

const t = (key, lan) => language[key][lan];

// Shown to demo accounts on every in-app page, in English and Arabic.
export default function DemoBanner() {
  const navigate = useNavigate();
  return (
    <div className="mx-auto max-w-7xl mt-3 px-4 hide-on-print">
      <div className="flex flex-col md:flex-row md:items-center gap-3 rounded-md border border-[#BD9A5F] bg-[#FBF7EF] px-4 py-3 text-sm text-[#1C1F2A]">
        <span className="self-start md:self-center rounded-full bg-[#BD9A5F] px-3 py-0.5 text-xs font-semibold uppercase tracking-wide text-white">
          {t("demo.badge", "en")} · {t("demo.badge", "ar")}
        </span>
        <div className="flex-1 space-y-0.5">
          <p>{t("demo.message", "en")}</p>
          <p dir="rtl" className="text-right">
            {t("demo.message", "ar")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/settings/profile")}
          className="self-start md:self-center whitespace-nowrap rounded-md border border-[#1C1F2A] px-4 py-2 text-xs font-semibold text-[#1C1F2A] hover:bg-white"
        >
          {t("demo.profile", "en")} / {t("demo.profile", "ar")}
        </button>
        <a
          href="/#contact"
          className="self-start md:self-center whitespace-nowrap rounded-md bg-[#1C1F2A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#BD9A5F]"
        >
          {t("demo.cta", "en")} / {t("demo.cta", "ar")}
        </a>
      </div>
    </div>
  );
}
