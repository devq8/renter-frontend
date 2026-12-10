// Sign in, forgot password and sign up, from the Claude Design "Auth" handoff
// (src/design/project/Auth.html). One component serves /signin, /signup,
// /forget-password and /reset-password/:uid/:reset_token; the steps in between
// (OTP, account, plan, ...) are local state, as in the design's auth/app.jsx.
import React from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useUser } from "../../../utils/auth";
import "../../../assets/warba/tokens.css";
import "./auth.css";
import { Button, Modal } from "./ds";
import { LangProvider, useLang } from "./lang";
import { TermsContext, nextPath } from "./parts";
import { Done, Forgot, NewPass, OtpScreen, Review, SignIn, Su1, Su2, Su3, Su4, TermsBody } from "./screens";

// Screens that have their own URL.
const PATHS = { signin: "/signin", su1: "/signup", forgot: "/forget-password" };

function Flow({ initial }) {
  const { dir, lang, en, tr } = useLang();
  const navigate = useNavigate();
  const location = useLocation();
  const { uid, reset_token } = useParams();

  const [scr, setScr] = React.useState(initial);
  const [ctx, setCtx] = React.useState("reset");
  const [f, setF] = React.useState(() => (uid && reset_token ? { reset: { uid, token: reset_token } } : {}));
  const [ui, setUi] = React.useState({});
  const [doc, setDoc] = React.useState(null); // { kind: "terms" | "privacy", onAgree }

  // The router keeps this component mounted when the URL moves between the
  // auth routes (e.g. the showcase's "Sign up" button), so follow `initial`.
  const lastInitial = React.useRef(initial);
  React.useEffect(() => {
    if (lastInitial.current === initial) return;
    lastInitial.current = initial;
    setScr(initial);
    setUi({});
  }, [initial]);

  // A remembered session skips sign-in and sign-up: go straight to the dashboard.
  const user = useUser();
  const sessionChecked = React.useRef(false);
  React.useEffect(() => {
    if (sessionChecked.current || user.isLoading) return;
    sessionChecked.current = true;
    if (user.data && (initial === "signin" || initial === "su1")) navigate(nextPath(), { replace: true });
  }, [user.isLoading, user.data, initial, navigate]);

  React.useEffect(() => {
    document.title = en ? "Sign in · Warba United Co." : "تسجيل الدخول · وربة المتحدة العقارية";
  }, [en]);

  // Clear field errors when the language changes, so they don't show in the old one.
  React.useEffect(() => setUi((o) => ({ ...o, err: {} })), [lang]);

  const a = {
    f,
    ui,
    ctx,
    set: (p) => setF((o) => ({ ...o, ...p })),
    setUi: (p) => setUi((o) => ({ ...o, ...p })),
    go: (s, uiPatch, c) => {
      if (c) setCtx(c);
      if (PATHS[s] && location.pathname !== PATHS[s]) {
        lastInitial.current = s;
        navigate(PATHS[s]);
      }
      setScr(s);
      setUi({ ...(uiPatch || {}), err: {}, loading: false, alert: null, cd: undefined, resendKey: Date.now() });
      if (s === "otp") setF((o) => ({ ...o, otp: "" }));
      window.scrollTo(0, 0);
    },
  };

  const screens = {
    signin: SignIn,
    forgot: Forgot,
    otp: OtpScreen,
    newpass: NewPass,
    su1: Su1,
    su2: Su2,
    su3: Su3,
    su4: Su4,
    review: Review,
  };
  let body;
  if (scr === "newpass-done") {
    body = <Done title={tr("تم تغيير كلمة المرور", "Password changed")} text={tr("يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة.", "You can now sign in with your new password.")} btn={tr("تسجيل الدخول", "Sign in")} onClick={() => a.go("signin")} />;
  } else if (scr === "link-expired") {
    body = (
      <Done
        icon="time"
        tone="warning"
        title={tr("انتهت صلاحية الرابط", "This link has expired")}
        text={tr("روابط إعادة التعيين صالحة لمدة ساعة واحدة. اطلب رابطاً جديداً للمتابعة.", "Reset links are valid for one hour. Request a new link to continue.")}
        btn={tr("طلب رابط جديد", "Request a new link")}
        onClick={() => a.go("forgot")}
      />
    );
  } else {
    const Screen = screens[scr] || SignIn;
    body = <Screen key={lang} a={a} />;
  }

  const openTerms = React.useCallback((kind, onAgree) => setDoc({ kind, onAgree }), []);

  return (
    <div className="au-root" dir={dir} lang={lang}>
      <TermsContext.Provider value={openTerms}>{body}</TermsContext.Provider>
      <Modal
        open={!!doc}
        dir={dir}
        width={560}
        closeLabel={tr("إغلاق", "Close")}
        title={doc && doc.kind === "privacy" ? tr("سياسة الخصوصية", "Privacy policy") : tr("الشروط والأحكام", "Terms & conditions")}
        onClose={() => setDoc(null)}
        footer={
          <Button
            onClick={() => {
              doc && doc.onAgree && doc.onAgree();
              setDoc(null);
            }}
          >
            {doc && doc.onAgree ? tr("موافق", "Agree") : tr("إغلاق", "Close")}
          </Button>
        }
      >
        <TermsBody />
      </Modal>
    </div>
  );
}

export default function AuthFlow({ initial = "signin" }) {
  return (
    <LangProvider>
      <Flow initial={initial} />
    </LangProvider>
  );
}
