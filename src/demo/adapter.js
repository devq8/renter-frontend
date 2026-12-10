// Demo mode switch and the axios adapter that replaces the network for demo
// accounts. When demo mode is on, data requests never leave the browser:
// GETs are answered from ./fixtures and every write is refused.
import { toast } from "react-toastify";
import { DemoNotFound, resolveDemoGet } from "./router";

export const DEMO_BLOCKED_MESSAGE =
  "Demo account: subscribe to enable saving changes.";
export const DEMO_BLOCKED_MESSAGE_AR =
  "حساب تجريبي: اشترك لتتمكن من حفظ التغييرات.";

let demoMode = false;
export const isDemoMode = () => demoMode;
export const setDemoMode = (value) => {
  demoMode = !!value;
};

// Requests that must reach the backend even in demo mode: signing in, the
// account status check that decides demo mode in the first place, the
// contact form a prospect uses to ask for a subscription, and the manager's
// own profile and settings, which they complete to get approved, and the
// public site settings (footer contacts).
const PASSTHROUGH = [
  /^\/?api\/auth\//,
  /^\/?api\/account\//,
  /^\/?api\/contact\//,
  /^\/?api\/profile\//,
  /^\/?api\/late-payment-policy\//,
  /^\/?api\/settings\//,
  /^\/?api\/site\//,
];
export const shouldUseDemoAdapter = (url = "") =>
  demoMode && !PASSTHROUGH.some((re) => re.test(url));

// Components show their own "Error adding ..." toast when a mutation fails.
// For a demo block that is noise next to the demo notice, so error toasts
// fired right after a block are dropped.
let suppressErrorToastsUntil = 0;
const originalToastError = toast.error;
toast.error = (...args) => {
  if (Date.now() < suppressErrorToastsUntil) return null;
  return originalToastError(...args);
};

function showDemoNotice() {
  suppressErrorToastsUntil = Date.now() + 1500;
  toast.info(`${DEMO_BLOCKED_MESSAGE}\n${DEMO_BLOCKED_MESSAGE_AR}`, {
    toastId: "demo-blocked",
    style: { whiteSpace: "pre-line" },
  });
}

function splitUrl(config) {
  const [path, query = ""] = (config.url || "").split("?");
  const params = Object.fromEntries(new URLSearchParams(query));
  Object.entries(config.params || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null) params[k] = String(v);
  });
  return { path, params };
}

function errorResponse(config, status, data) {
  const error = new Error(data.detail);
  error.config = config;
  error.isAxiosError = true;
  error.response = { status, statusText: "", data, headers: {}, config };
  return error;
}

export async function demoAdapter(config) {
  const method = (config.method || "get").toLowerCase();
  const { path, params } = splitUrl(config);

  if (method !== "get") {
    showDemoNotice();
    // Shaped like the backend's demo 403 (rentals/middleware.py), plus the
    // keys some forms read for their message.
    throw errorResponse(config, 403, {
      detail: DEMO_BLOCKED_MESSAGE,
      error: DEMO_BLOCKED_MESSAGE,
      error_ar: DEMO_BLOCKED_MESSAGE_AR,
      name: [DEMO_BLOCKED_MESSAGE],
      demo: true,
      success: [],
      errors: [],
    });
  }

  try {
    const data = resolveDemoGet(path, params, config.baseURL);
    // Detach from the fixtures so a component mutating a response can't
    // change what the next request returns.
    return {
      data: JSON.parse(JSON.stringify(data)),
      status: 200,
      statusText: "OK",
      headers: {},
      config,
      request: {},
    };
  } catch (e) {
    if (e instanceof DemoNotFound) {
      throw errorResponse(config, 404, { detail: "Not found." });
    }
    throw e;
  }
}
