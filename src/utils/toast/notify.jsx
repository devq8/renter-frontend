// Warba toasts, ported from the Claude Design page
// src/design/Property Management Dashboard/Toast Notifications.html, on top of
// react-toastify so the app keeps its single <ToastContainer> (App.js).
//
//   notify.success("Payment recorded", "450.000 KD received for invoice 1044.")
//   notify.error(title, message, { actions: [{ label: "Try again", onClick }] })
//
// Behaviour from the design: success and info leave after 5 s, warnings after
// 8 s, errors stay until dismissed. The 3 px timer bar (react-toastify's own,
// restyled in toast.css) pauses while the toast is hovered or focused. Errors
// are announced with role="alert", everything else politely.
import React from "react";
import { toast } from "react-toastify";
import { Icon } from "../../components/auth/flow/ds";
import "./toast.css";

export const DURATION = { success: 5000, info: 5000, warning: 8000, danger: false };
const ICON = { success: "CheckmarkCircle", danger: "Ban", warning: "Flag", info: "InformationCircle" };

const isAr = () =>
  typeof document !== "undefined" && document.documentElement.dir === "rtl";

export function WarbaToast({ tone = "success", title, message, actions = [], closeToast, closeLabel }) {
  const close = closeLabel || (isAr() ? "إغلاق" : "Dismiss");
  return (
    <div className="wt" data-tone={tone}>
      <span className="wt-ic">
        <Icon name={ICON[tone] || ICON.info} size={20} />
      </span>
      <div className="wt-bd">
        <span className="wt-t">{title}</span>
        {message && <span className="wt-m">{message}</span>}
        {actions.length > 0 && (
          <div className="wt-acts">
            {actions.slice(0, 2).map((a, i) => (
              <button
                key={a.label}
                type="button"
                className={"wt-a" + (i ? " sec2" : "")}
                onClick={() => {
                  if (a.onClick) a.onClick();
                  if (closeToast) closeToast();
                }}
              >
                {a.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <button type="button" className="wt-x" aria-label={close} title={close} onClick={closeToast}>
        <Icon name="Close" size={18} />
      </button>
    </div>
  );
}

function show(tone, title, message, { actions, autoClose, toastId } = {}) {
  const duration = autoClose !== undefined ? autoClose : DURATION[tone];
  return toast(
    ({ closeToast }) => (
      <WarbaToast tone={tone} title={title} message={message} actions={actions} closeToast={closeToast} />
    ),
    {
      toastId,
      className: `wt-host wt-${tone}`,
      icon: false,
      closeButton: false,
      autoClose: duration,
      hideProgressBar: !duration,
      pauseOnHover: true,
      pauseOnFocusLoss: true,
      role: tone === "danger" ? "alert" : "status",
    }
  );
}

export const notify = {
  success: (title, message, opts) => show("success", title, message, opts),
  info: (title, message, opts) => show("info", title, message, opts),
  warning: (title, message, opts) => show("warning", title, message, opts),
  error: (title, message, opts) => show("danger", title, message, opts),
  dismiss: (id) => toast.dismiss(id),
};

export default notify;
