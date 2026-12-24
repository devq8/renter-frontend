// Language for the auth screens. Arabic by default, as in the design; the
// choice is kept in localStorage under "lang" so it survives a reload.
import React from "react";

const LangContext = React.createContext(null);
const KEY = "lang";

const readLang = () => {
  try {
    return localStorage.getItem(KEY) === "en" ? "en" : "ar";
  } catch (e) {
    return "ar";
  }
};

export function LangProvider({ children }) {
  const [lang, setLang] = React.useState(readLang);
  const value = React.useMemo(() => {
    const en = lang === "en";
    return {
      lang,
      en,
      dir: en ? "ltr" : "rtl",
      tr: (ar, english) => (en ? english : ar),
      toggle: () => {
        const next = en ? "ar" : "en";
        try {
          localStorage.setItem(KEY, next);
        } catch (e) {}
        setLang(next);
        window.dispatchEvent(new Event(CHANGE));
      },
    };
  }, [lang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useLang = () => React.useContext(LangContext);

const CHANGE = "mullak-lang-change";

// For UI outside any LangProvider (e.g. the app-wide ToastContainer).
export function useStoredLang() {
  const [lang, setLang] = React.useState(readLang);
  React.useEffect(() => {
    const sync = () => setLang(readLang());
    window.addEventListener(CHANGE, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CHANGE, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return lang;
}
