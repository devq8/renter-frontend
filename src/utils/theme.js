// Light / dark theme. The Warba design (../mullak_frontend_web/src/design/mullak) drives dark mode
// only through [data-theme="dark"] tokens (src/assets/warba/tokens.css), so
// the theme is set as data-theme on <html>.
//
// The theme follows the system (prefers-color-scheme) and updates live when
// the system changes. The switch in the user menu only stores an override
// while it differs from the system: switching back to what the system shows
// clears it, so the page is linked to the system again.
import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

const KEY = "theme-choice";
// The old key kept any toggle forever, cutting the page off from the system.
const LEGACY_KEY = "theme";
const CHANGE = "mullak-theme-change";
const QUERY = "(prefers-color-scheme: dark)";

const mql = () => {
  try {
    return typeof window !== "undefined" && window.matchMedia ? window.matchMedia(QUERY) : null;
  } catch (e) {
    return null;
  }
};

export const systemTheme = () => (mql()?.matches ? "dark" : "light");

const savedChoice = () => {
  try {
    localStorage.removeItem(LEGACY_KEY);
    const saved = localStorage.getItem(KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch (e) {}
  return null;
};

export const readTheme = () => savedChoice() || systemTheme();

// Set the theme on <html> straight away (before React's first paint).
export const applyInitialTheme = () => {
  try {
    document.documentElement.setAttribute("data-theme", readTheme());
  } catch (e) {}
};

// Every page is built on the Warba tokens, so every route can render dark.
// Kept as a function so a page that can't (a future legacy screen) can opt out.
export const supportsDark = () => true;

export function useTheme() {
  const [theme, setThemeState] = useState(readTheme);

  useEffect(() => {
    const sync = () => setThemeState(readTheme());
    window.addEventListener(CHANGE, sync);
    window.addEventListener("storage", sync);
    const m = mql();
    if (m) {
      if (m.addEventListener) m.addEventListener("change", sync);
      else if (m.addListener) m.addListener(sync);
    }
    sync();
    return () => {
      window.removeEventListener(CHANGE, sync);
      window.removeEventListener("storage", sync);
      if (m) {
        if (m.removeEventListener) m.removeEventListener("change", sync);
        else if (m.removeListener) m.removeListener(sync);
      }
    };
  }, []);

  const setTheme = useCallback((next) => {
    try {
      if (next === systemTheme()) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, next);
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
