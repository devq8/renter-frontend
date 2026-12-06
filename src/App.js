import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./App.css";
import AuthFlow from "./components/auth/flow/AuthFlow";
import TenantRegister from "./components/auth/tenant/TenantRegister";
import Layout from "./components/Layout";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import "dayjs/locale/en-gb";
import Home from "./components/home/Home";
import PrivacyPolicy from "./components/privacypolicy/PrivacyPolicy";
import "./assets/css/tailwind.css";
import "./assets/scss/tailwind.scss";
import "./assets/scss/icons.scss";
import { CheckoutView } from "./components/checkout/Checkout";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./utils/toast/toast.css";
import { useStoredLang } from "./components/auth/flow/lang";
import { ThemeRoot } from "./utils/theme";
import { CssVarsProvider } from "@mui/joy/styles";
import CssBaseline from "@mui/joy/CssBaseline";
import GlobalStyles from "@mui/joy/GlobalStyles";
import Sheet from "@mui/joy/Sheet";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale={"en-gb"}>
        <GlobalStyles
          styles={{
            ":root": {
              "--Collapsed-breakpoint": "769px", // form will stretch when viewport is below `769px`
              "--Cover-width": "50vw", // must be `vw` only
              "--Form-maxWidth": "800px",
              "--Transition-duration": "0.4s", // set to `none` to disable transition
            },
          }}
        />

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
      </LocalizationProvider>
    </QueryClientProvider>
  );
}

function LangToasts() {
  const lang = useStoredLang();
  const ar = lang === "ar";
  // Warba toasts (utils/toast): top inline-end corner, newest nearest the
  // edge, at most 3 on screen, pause while hovered.
  return (
    <ToastContainer
      rtl={ar}
      position={ar ? "top-left" : "top-right"}
      newestOnTop
      limit={3}
      pauseOnHover
    />
  );
}

export default App;
