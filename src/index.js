import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import "./assets/warba/tokens.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { applyInitialTheme } from "./utils/theme";
import { ThemeProvider } from "@material-tailwind/react";
import ScrollTop from "./utils/scrollTop/ScrollTop";

applyInitialTheme();

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <ThemeProvider>
      <App />
      <ScrollTop />
    </ThemeProvider>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
