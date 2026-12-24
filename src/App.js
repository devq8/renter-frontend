import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
// The old landing-template CSS, scoped to the landing page and privacy policy
// (their .legacy-public root) so it cannot restyle the app screens.
// Before App.css, so Tailwind's utilities (lg_992:block, …) override it.
import "./assets/css/legacy-public.css";
import "./App.css";
import AuthFlow from "./components/auth/flow/AuthFlow";
import TenantRegister from "./components/auth/tenant/TenantRegister";
import Layout from "./components/Layout";
import Home from "./components/home/Home";
import PrivacyPolicy from "./components/privacypolicy/PrivacyPolicy";
import "./assets/scss/icons.scss";
import { CheckoutView } from "./components/checkout/Checkout";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./utils/toast/toast.css";
import { ToastIcon, ToastClose, FadeUp, AUTO_CLOSE, applyToastDefaults } from "./utils/toast/container";
import { useStoredLang } from "./components/auth/flow/lang";
import { ThemeRoot } from "./utils/theme";

const queryClient = new QueryClient();
applyToastDefaults();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/*" element={<Layout />} />
          <Route path="/signin" element={<AuthFlow initial="signin" />} />
          <Route
            path="/forget-password"
            element={<AuthFlow initial="forgot" />}
          />
          <Route
            path="/reset-password/:uid/:reset_token"
            element={<AuthFlow initial="newpass" />}
          />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/signup" element={<AuthFlow initial="su1" />} />
          <Route path="/signup/tenant/:uid" element={<TenantRegister />} />
          {/* Hesabe and MyFatoorah send the tenant back here after paying. */}
          <Route
            path="/checkout/response"
            element={<CheckoutView view="response" />}
          />
          <Route path="/" element={<Home />} />
        </Routes>
        <ThemeRoot />
        <LangToasts />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

function LangToasts() {
  const lang = useStoredLang();
  const ar = lang === "ar";
  // Warba toasts (utils/toast): one dark pill at a time, bottom centre;
  // 2.6 s, errors stay; no timer bar.
  return (
    <ToastContainer
      rtl={ar}
      position="bottom-center"
      autoClose={AUTO_CLOSE}
      hideProgressBar
      closeOnClick={false}
      draggable={false}
      pauseOnHover
      icon={ToastIcon}
      closeButton={ToastClose}
      transition={FadeUp}
    />
  );
}

export default App;
