import { Link } from "react-router-dom";
import { useLang } from "../../components/auth/flow/lang";

export default function NoAccess({ backTo = "/", error }) {
  const { tr } = useLang() || {};
  const t = (ar, en) => (tr ? tr(ar, en) : en);

  const is403 = error?.response?.status === 403;

  return (
    <div style={{ display: "flex", justifyContent: "center", padding: "40px 16px" }}>
      <div style={{
        background: "var(--surface-card)",
        border: "1px solid var(--border-hairline)",
        borderRadius: 14,
        boxShadow: "0 2px 4px rgb(60 72 88 / .10)",
        padding: "48px 40px 44px",
        maxWidth: 460, width: "100%",
        display: "flex", flexDirection: "column", alignItems: "center",
        textAlign: "center",
      }}>
        {/* Lock badge */}
        <div style={{
          width: 72, height: 72, borderRadius: 20,
          background: "var(--sec-bg)",
          display: "flex", alignItems: "center", justifyContent: "center",
          marginBottom: 24,
          outline: "1.5px solid rgba(189,154,95,.35)", outlineOffset: 6,
        }}>
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <rect x="6" y="14" width="20" height="14" rx="3" fill="#BD9A5F" fillOpacity=".25" stroke="#BD9A5F" strokeWidth="1.6"/>
            <path d="M10 14v-4a6 6 0 0 1 12 0v4" stroke="#BD9A5F" strokeWidth="1.8" strokeLinecap="round"/>
            <circle cx="16" cy="21" r="2" fill="#BD9A5F"/>
            <line x1="16" y1="23" x2="16" y2="25" stroke="#BD9A5F" strokeWidth="1.6" strokeLinecap="round"/>
          </svg>
        </div>

        <h2 style={{ margin: "0 0 10px", fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.2, color: "var(--text-strong)" }}>
          {t("ليس لديك صلاحية الوصول", "You don't have access")}
        </h2>
        <p style={{ margin: "0 0 24px", fontSize: 14, lineHeight: 1.6, color: "var(--text-muted)", maxWidth: 320 }}>
          {is403
            ? t("حسابك غير مرتبط بملف مدير. تواصل مع مديرك لربط الحساب.", "Your account isn't linked to a manager profile. Ask your administrator to link your account to a company.")
            : t("ليس لديك الصلاحية للوصول إلى هذه الصفحة.", "You don't have permission to access this page.")}
        </p>

        {is403 && (
          <div style={{
            display: "flex", alignItems: "flex-start", gap: 10,
            background: "var(--accent-soft)", border: "1px solid var(--accent)",
            borderRadius: 10, padding: "12px 14px",
            textAlign: "start", width: "100%", marginBottom: 24,
          }}>
            <svg style={{ flexShrink: 0, marginTop: 1 }} width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="7" stroke="#BD9A5F" strokeWidth="1.4"/>
              <line x1="8" y1="5" x2="8" y2="8.5" stroke="#BD9A5F" strokeWidth="1.5" strokeLinecap="round"/>
              <circle cx="8" cy="11" r=".8" fill="#BD9A5F"/>
            </svg>
            <span style={{ fontSize: 13, lineHeight: 1.55, color: "var(--text-body)" }}>
              {t("403 — الحساب الحالي غير مرتبط بأي ملف مدير.", "403 — Current user is not associated with any manager profile.")}
            </span>
          </div>
        )}

        <div style={{ width: "100%", height: 1, background: "var(--border-hairline)", marginBottom: 24 }} />

        <Link
          to={backTo}
          style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
            padding: "11px 24px", borderRadius: 9,
            background: "var(--sec-bg)", color: "#fff", border: "1px solid var(--sec-border)",
            fontSize: 14, fontWeight: 700, textDecoration: "none",
            letterSpacing: "0.01em", width: "100%",
          }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M9 3L4 8l5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          {t("رجوع", "Back")}
        </Link>
      </div>
    </div>
  );
}
