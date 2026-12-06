// Light / dark theme for the Warba pages. The design (src/design/project)
// drives dark mode only through [data-theme="dark"] tokens, so the theme is
// set as data-theme on <html>. The choice is kept in localStorage; with none
// saved, the system preference is used.
//
// Pages not yet rebuilt on the Warba tokens (Tailwind/MUI) stay light: see
// supportsDark().
import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

const KEY = "theme";
const CHANGE = "warba-theme-change";

export const readTheme = () => {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch (e) {}
  try {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  } catch (e) {
    return "light";
  }
};

// Routes whose pages are built on the Warba tokens and so render correctly in
// dark mode. Everything else is forced light.
const DARK_ROUTES = [
  /^\/dashboard\/?$/,
  /^\/properties\/?$/,
  /^\/properties\/[^/]+\/?$/,
  /^\/contracts\/?$/,
  /^\/contracts\/(?!new_contract)[^/]+\/?$/,
  /^\/invoices\/?$/,
  /^\/signin\/?$/,
  /^\/signup\/?$/,
  /^\/forget-password\/?$/,
  /^\/reset-password\//,
  /^\/signup\/tenant\/[^/]+\/?$/,
  // Tenant checkout, the gateway's return page, and payment history and receipts.
  /^\/checkout\//,
  /^\/payments\//,
];
export const supportsDark = (pathname) => DARK_ROUTES.some((re) => re.test(pathname || ""));

export function useTheme() {
  const [theme, setThemeState] = useState(readTheme);

  useEffect(() => {
    const sync = () => setThemeState(readTheme());
    window.addEventListener(CHANGE, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CHANGE, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const setTheme = useCallback((next) => {
    try {
      localStorage.setItem(KEY, next);
    } catch (e) {}
    setThemeState(next);
    window.dispatchEvent(new Event(CHANGE));
  }, []);

  const toggle = useCallback(() => setTheme(readTheme() === "dark" ? "light" : "dark"), [setTheme]);

  return { theme, dark: theme === "dark", setTheme, toggle };
}

// The theme a given page actually renders in.
export function usePageTheme(pathname) {
  const { theme } = useTheme();
  return supportsDark(pathname) ? theme : "light";
}

// Applies the page theme to <html>. Mount once, inside the router.
export function ThemeRoot() {
  const { pathname } = useLocation();
  const theme = usePageTheme(pathname);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);
  return null;
}

// The theme currently on <html> (what the page renders in). Router-free, so
// shared pieces like the logo can use it anywhere.
const docTheme = () =>
  (typeof document !== "undefined" && document.documentElement.getAttribute("data-theme")) === "dark" ? "dark" : "light";

export function useDocTheme() {
  const [theme, setTheme] = useState(docTheme);
  useEffect(() => {
    if (typeof MutationObserver === "undefined") return undefined;
    const mo = new MutationObserver(() => setTheme(docTheme()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    setTheme(docTheme());
    return () => mo.disconnect();
  }, []);
  return theme;
}
