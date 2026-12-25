// Settings for the app's single <ToastContainer> (App.js), so plain
// toast.success()/toast.error() calls look and behave like notify() toasts
// (see ./notify.jsx and the design's Toasts.dc.html artboard).
import React from "react";
import { toast, cssTransition } from "react-toastify";
import { ToastBadge, CloseX, DURATION } from "./notify";

const TONE = { success: "success", error: "danger", warning: "warning", info: "info" };

// icon prop: the design's coloured circle. Untyped toast("…") calls get the
// success circle, which is what those calls announce in this app.
export function ToastIcon({ type }) {
  return <ToastBadge tone={TONE[type] || "success"} />;
}

// closeButton prop: only errors can be closed by hand.
export function ToastClose({ closeToast, type }) {
  return type === "error" ? <CloseX onClick={closeToast} /> : null;
}

// Fade up 8px in 0.2 s; fade out. Keyframes live in toast.css.
export const FadeUp = cssTransition({
  enter: "wt-in",
  exit: "wt-out",
  collapse: false,
});

export const AUTO_CLOSE = DURATION.success;

// Rules the container props can't express, for notify() and plain calls alike:
// - one toast at a time: when a toast shows, the others are closed (their exit
//   fade overlays the new one, see .wt-out in toast.css);
// - errors stay until closed, and errors are announced with role="alert".
// Done once, by wrapping react-toastify's own methods, so the components that
// import `toast` directly (and their tests, which mock react-toastify) need no
// change. The demo adapter also wraps toast.error; the two compose in either
// order because this wrapper only fills in defaults.
let applied = false;
export function applyToastDefaults() {
  if (applied) return;
  applied = true;

  const shown = new Set();
  toast.onChange(({ id, status }) => {
    if (status === "added") {
      shown.forEach((other) => other !== id && toast.dismiss(other));
      shown.clear();
      shown.add(id);
    } else if (status === "removed") {
      shown.delete(id);
    }
  });

  ["success", "info", "warning", "error"].forEach((type) => {
    const original = toast[type];
    toast[type] = (content, opts = {}) => {
      const options = { role: type === "error" ? "alert" : "status", ...opts };
      if (type === "error" && opts.autoClose === undefined) options.autoClose = false;
      return original(content, options);
    };
  });
  toast.warn = toast.warning;
}
