// Shows an "unable to connect" card instead of the page when the API base URL
// does not answer. Styled as the Warba design's empty states (white card,
// 2px line, 20px radius, navy text).
import React, { useState, useEffect } from "react";
import Disconnect from "../assets/images/disconnect.png";
import api from "./api/index";
import { useLang } from "../components/auth/flow/lang";

const card = {
  maxWidth: 520,
  width: "100%",
  margin: "40px auto",
  padding: "40px 32px",
  boxSizing: "border-box",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 12,
  textAlign: "center",
  background: "var(--mkb-FFFFFF, #FFFFFF)",
  border: "2px solid var(--mkl-E6E2DA, #E6E2DA)",
  borderRadius: 20,
  color: "var(--mkt-7A7D85, #7A7D85)",
  fontFamily: "var(--font-sans)",
};

function ConnectionChecker({ children }) {
  const [isConnected, setIsConnected] = useState(true);
  const lang = useLang();
  const tr = (ar, en) => (lang ? lang.tr(ar, en) : en);

  useEffect(() => {
    const checkConnection = async () => {
      try {
        await fetch(api.defaults.baseURL);
        // Any HTTP response means the backend is reachable; let the auth
        // flow handle 401/403. Only a thrown network error means unreachable.
        setIsConnected(true);
      } catch (error) {
        setIsConnected(false);
      }
    };
    checkConnection();
  }, []);

  if (!isConnected) {
    return (
      <div style={{ padding: "0 16px" }} dir={lang?.dir}>
        <div role="alert" style={card}>
          <img src={Disconnect} alt="" aria-hidden="true" style={{ width: "min(240px, 70%)", height: "auto" }} />
          <h1 style={{ margin: 0, fontSize: 22, lineHeight: 1.4, fontWeight: 600, color: "var(--mkt-1C1F2A, #1C1F2A)" }}>
            {tr("تعذّر الاتصال", "Unable to connect")}
          </h1>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6 }}>
            {tr(
              "يبدو أن هناك مشكلة. نعمل على حلّها، حاول مرة أخرى بعد قليل.",
              "Looks like something went wrong. We're working on it, please try again shortly.",
            )}
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export default ConnectionChecker;
