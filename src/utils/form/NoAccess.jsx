// "You don't have access" card, styled as the Warba design's empty states:
// white card with a 2px line and 20px radius, a navy lock tile, a navy pill button.
import { Link } from "react-router-dom";
import { useLang } from "../../components/auth/flow/lang";
import "./wf.css";

const S = {
  wrap: { display: "flex", justifyContent: "center", padding: "40px 16px" },
  card: {
    background: "var(--mkb-FFFFFF, #FFFFFF)",
    border: "2px solid var(--mkl-E6E2DA, #E6E2DA)",
    borderRadius: 20,
    padding: "40px 32px 32px",
    maxWidth: 460,
    width: "100%",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    fontFamily: "var(--font-sans)",
  },
  tile: {
    width: 64,
    height: 64,
    borderRadius: 20,
    background: "var(--mkb-F7F6F2, #F7F6F2)",
    color: "var(--mkt-1C1F2A, #1C1F2A)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  h2: { margin: "0 0 8px", fontSize: 22, fontWeight: 600, lineHeight: 1.4, color: "var(--mkt-1C1F2A, #1C1F2A)" },
  p: { margin: "0 0 24px", fontSize: 15, lineHeight: 1.6, color: "var(--mkt-7A7D85, #7A7D85)", maxWidth: 340 },
  note: {
    display: "flex",
    alignItems: "flex-start",
    gap: 10,
    background: "var(--mkb-E2EFF3, #E2EFF3)",
    color: "var(--mkt-2E7D9A, #2E7D9A)",
    borderRadius: 12,
    padding: "12px 14px",
    textAlign: "start",
    width: "100%",
    boxSizing: "border-box",
    marginBottom: 24,
    fontSize: 13,
    lineHeight: 1.55,
  },
};

export default function NoAccess({ backTo = "/", error }) {
  const { tr, en } = useLang() || {};
  const t = (ar, english) => (tr ? tr(ar, english) : english);

  const is403 = error?.response?.status === 403;

  return (
    <div style={S.wrap}>
      <div style={S.card}>
        <div style={S.tile} aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>

        <h2 style={S.h2}>{t("ليس لديك صلاحية الوصول", "You don't have access")}</h2>
        <p style={S.p}>
          {is403
            ? t("حسابك غير مرتبط بملف مدير. تواصل مع مديرك لربط الحساب.", "Your account isn't linked to a manager profile. Ask your administrator to link your account to a company.")
            : t("ليس لديك الصلاحية للوصول إلى هذه الصفحة.", "You don't have permission to access this page.")}
        </p>

        {is403 && (
          <div style={S.note}>
            <svg style={{ flexShrink: 0, marginTop: 1 }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01" />
            </svg>
            <span>{t("403 — الحساب الحالي غير مرتبط بأي ملف مدير.", "403 — Current user is not associated with any manager profile.")}</span>
          </div>
        )}

        <Link to={backTo} className="np-btn primary" style={{ width: "100%" }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={en === false ? { transform: "scaleX(-1)" } : undefined}>
            <path d="M15 18l-6-6 6-6" />
          </svg>
          {t("رجوع", "Back")}
        </Link>
      </div>
    </div>
  );
}
