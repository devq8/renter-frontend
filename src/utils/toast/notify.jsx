// Warba toasts, from the "Toast notifications" artboard of the Claude Design
// canvas (Shared parts › Toasts.dc.html): a navy pill at the bottom centre with
// a coloured circle for the type, on top of react-toastify so the app keeps its
// single <ToastContainer> (App.js, configured in ./container.jsx).
//
//   notify.success("Payment saved")
//   notify.error("KNET payment failed", "No money was taken.", { actions: [{ label: "Try again", onClick }] })
//   const id = notify.loading("Uploading readings…"); … notify.dismiss(id)
//
// Rules from the design: success, info and warning hide after 2.6 s (6 s when
// they carry an action); errors stay until closed and are the only ones with
// a close button. One toast at a time: a new one replaces the old. At most one
// action, in gold text. Errors are announced with role="alert", the rest
// politely.
import React from "react";
import { toast } from "react-toastify";
// The library's stylesheet must load before ours (same specificity, so the
// later one wins). Importing it here fixes the order whichever module loads
// notify first.
import "react-toastify/dist/ReactToastify.css";
import "./toast.css";

export const DURATION = { success: 2600, info: 2600, warning: 2600, danger: false, loading: false };
export const ACTION_DURATION = 6000;

// The design's 12px glyphs on a 24px grid, drawn white inside the circle.
export const GLYPH = {
  success: "M20 6L9 17l-5-5",
  danger: "M18 6L6 18M6 6l12 12",
  warning: "M12 6v7M12 18h.01",
  info: "M12 11v7M12 6h.01",
};

const isAr = () =>
  typeof document !== "undefined" && document.documentElement.dir === "rtl";

// The coloured circle (or the loading spinner) that starts every toast.
export function ToastBadge({ tone = "success" }) {
  if (tone === "loading") return <span className="wt-spin" aria-hidden="true" />;
  const d = GLYPH[tone] || GLYPH.info;
  return (
    <span className={`wt-ic wt-ic--${GLYPH[tone] ? tone : "info"}`} aria-hidden="true">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <path d={d} />
      </svg>
    </span>
  );
}

export function CloseX({ onClick, label }) {
  const text = label || (isAr() ? "إغلاق" : "Close");
  return (
    <button type="button" className="wt-x" aria-label={text} title={text} onClick={onClick}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
        <path d="M18 6L6 18M6 6l12 12" />
      </svg>
    </button>
  );
}

export function WarbaToast({ tone = "success", title, message, actions = [], closeToast, closeLabel }) {
  const action = actions[0];
  return (
    <div className={"wt" + (message ? " wt--tall" : "")} data-tone={tone}>
      <ToastBadge tone={tone} />
      {message ? (
        <span className="wt-tx">
          <span className="wt-t">{title}</span>
          <span className="wt-m">{message}</span>
        </span>
      ) : (
        <span className="wt-t">{title}</span>
      )}
      {action && (
        <button
          type="button"
          className="wt-a"
          onClick={() => {
            if (action.onClick) action.onClick();
            if (closeToast) closeToast();
          }}
        >
          {action.label}
        </button>
      )}
      {tone === "danger" && <CloseX onClick={closeToast} label={closeLabel} />}
    </div>
  );
}

function show(tone, title, message, { actions = [], autoClose, toastId } = {}) {
  // One at a time: ./container.jsx closes the old toast when this one shows.
  // Errors and loading stay; a toast with an action stays 6 s.
  const duration =
    autoClose !== undefined
      ? autoClose
      : DURATION[tone] && actions.length
      ? ACTION_DURATION
      : DURATION[tone];
  return toast(
    ({ closeToast }) => (
      <WarbaToast tone={tone} title={title} message={message} actions={actions} closeToast={closeToast} />
    ),
    {
      toastId,
      className: `wt-host wt-${tone}${message ? " wt-tall" : ""}`,
      icon: false,
      closeButton: false,
      autoClose: duration,
      hideProgressBar: true,
      closeOnClick: false,
      draggable: false,
      role: tone === "danger" ? "alert" : "status",
    }
  );
}

export const notify = {
  success: (title, message, opts) => show("success", title, message, opts),
  info: (title, message, opts) => show("info", title, message, opts),
  warning: (title, message, opts) => show("warning", title, message, opts),
  error: (title, message, opts) => show("danger", title, message, opts),
  loading: (title, opts) => show("loading", title, undefined, opts),
  dismiss: (id) => toast.dismiss(id),
};

export default notify;
