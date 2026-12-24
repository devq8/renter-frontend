import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import SettingsPage from "./SettingsPage";
import { acctStatus, isDirty, payloads, toState, validate, wantsInApp } from "./model";
import * as profileApi from "../../utils/api/profile";
import * as settingsApi from "../../utils/api/settings";
import * as lateApi from "../../utils/api/latePayment";

jest.mock("../../utils/api/profile");
jest.mock("../../utils/api/settings");
jest.mock("../../utils/api/latePayment");
jest.mock("../../utils/api/auth");
jest.mock("../../utils/toast/notify", () => ({ notify: { success: jest.fn(), info: jest.fn(), warning: jest.fn(), error: jest.fn() } }));

const profile = (o = {}) => ({
  user: { english_name: "Abdullah", arabic_name: "عبدالله", email: "a@owner.test", email_verified: true, mobile: "98765432", language: "en" },
  company: o.company === null ? null : { account_type: "company", legal_name: "Co", legal_name_ar: "شركة", trade_name: "", address: "", mobile: "", payout_iban: "" },
  can_edit_company: true,
  onboarding: o.company === null ? null : { approved: false, submitted: true, profile_complete: true, missing: [] },
  required_documents: [],
  documents: [],
});
const ns = (o = {}) => ({
  email: "a@owner.test",
  mobile: "+96598765432",
  email_on: true,
  whatsapp_on: true,
  whatsapp_ready: false,
  events: { paid: [1, 1, 0], payout: [1, 1, 0], overdue: [1, 1, 1], expiring: [1, 1, 1], signed: [1, 1, 0], activation: [1, 1, 1], security: [1, 1, 0] },
  locked: { security: [0, 1] },
  expiring_days: 60,
  reminders: o.reminders === null ? null : { enabled: true, before: true, before_days: 3, on_due: true, overdue: true, overdue_every: 7, whatsapp: true, sms: false, email: false },
  can_edit_reminders: true,
  ...o,
});

test("model: state, payloads, validation, in-app", () => {
  const tr = (ar, en) => en;
  const saved = toState(profile(), ns());
  const s = { ...saved, nameEn: "Abdullah K", ev: { ...saved.ev, paid: [1, 0, 0] }, rem: { ...saved.rem, sms: true } };
  expect(isDirty(s, saved)).toBe(true);
  const p = payloads(s, saved);
  expect(p.profile).toEqual({ english_name: "Abdullah K" });
  expect(p.settings.events.paid).toEqual([1, 0, 0]);
  expect(p.settings.reminders).toMatchObject({ sms: true, before_days: 3, overdue_every: 7 });
  expect(payloads(saved, saved)).toEqual({ profile: null, settings: null });
  expect(Object.keys(validate({ ...saved, email: "x", rem: { ...saved.rem, wa: false } }, tr)).sort()).toEqual(["email", "rem"]);
  expect(wantsInApp(ns({ events: { ...ns().events, overdue: [0, 1, 1] } }), "overdue")).toBe(false);
  expect(wantsInApp(undefined, "overdue")).toBe(true);
  expect(acctStatus(null)).toBeNull();
  expect(acctStatus({ approved: true })).toBe("active");
  expect(acctStatus({ submitted: true })).toBe("sent");
  expect(acctStatus({ profile_complete: true, missing: [] })).toBe("ready");
  expect(acctStatus({ profile_complete: true, missing: ["civil_id"] })).toBe("pending");
});

function renderAt(path) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/settings/:tab" element={<SettingsPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

beforeEach(() => {
  jest.resetAllMocks();
  localStorage.setItem("lang", "en");
  window.scrollTo = jest.fn();
  profileApi.getProfile.mockResolvedValue(profile());
  settingsApi.getNotificationSettings.mockResolvedValue(ns());
});

test("account: edit the name and save from the bar", async () => {
  profileApi.updateProfile.mockImplementation(async (p) => ({ ...profile(), user: { ...profile().user, ...p } }));
  renderAt("/settings/account");
  const name = await screen.findByLabelText("Name (English)");
  expect(screen.getByText("Verified")).toBeInTheDocument();
  expect(screen.getByText("+965 9876 5432")).toBeInTheDocument();
  fireEvent.change(name, { target: { value: "Abdullah K" } });
  expect(screen.getByText("You have unsaved changes")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
  await waitFor(() => expect(profileApi.updateProfile).toHaveBeenCalledWith({ english_name: "Abdullah K" }));
  expect(settingsApi.updateNotificationSettings).not.toHaveBeenCalled();
  expect(await screen.findByText("Settings saved")).toBeInTheDocument();
});

test("notifications: matrix, WhatsApp coming soon, reminders", async () => {
  settingsApi.updateNotificationSettings.mockImplementation(async () => ns());
  renderAt("/settings/notifications");
  const paidEmail = await screen.findByLabelText("Payment received · Email");
  expect(screen.getByLabelText("Security alerts · Email")).toBeDisabled();
  expect(screen.getByLabelText("Payment received · WhatsApp")).toBeDisabled();
  expect(screen.getAllByText("Coming soon").length).toBeGreaterThan(0);
  expect(paidEmail).toHaveAttribute("role", "checkbox");
  expect(paidEmail).toHaveAttribute("aria-checked", "true");
  fireEvent.click(paidEmail);
  expect(paidEmail).toHaveAttribute("aria-checked", "false");
  fireEvent.change(screen.getByLabelText("Days before due date"), { target: { value: "5" } });
  fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
  await waitFor(() => expect(settingsApi.updateNotificationSettings).toHaveBeenCalled());
  const body = settingsApi.updateNotificationSettings.mock.calls[0][0];
  expect(body.events.paid).toEqual([1, 0, 0]);
  expect(body.reminders.before_days).toBe(5);
});

test("security: password rules and change", async () => {
  profileApi.changePassword.mockResolvedValue({});
  renderAt("/settings/security");
  fireEvent.click(await screen.findByRole("button", { name: "Change password" }));
  expect(await screen.findByText("Enter your current password")).toBeInTheDocument();
  expect(screen.getByText("The new password doesn't meet the requirements")).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Current password"), { target: { value: "old-pass1" } });
  fireEvent.change(screen.getByLabelText("New password"), { target: { value: "new-pass12" } });
  expect(screen.getByText("Strong password")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Change password" }));
  await waitFor(() => expect(profileApi.changePassword).toHaveBeenCalledWith({ currentPassword: "old-pass1", newPassword: "new-pass12" }));
  expect(await screen.findByText("Password changed")).toBeInTheDocument();
  expect(screen.queryByText("Google")).not.toBeInTheDocument();
});

test("late payment tab saves the block day", async () => {
  lateApi.getLatePaymentPolicy.mockResolvedValue({ auto_block_enabled: true, auto_block_day: 20, uses_default: true, default: { auto_block_enabled: true, auto_block_day: 20 } });
  lateApi.updateLatePaymentPolicy.mockResolvedValue({ auto_block_enabled: true, auto_block_day: 12, uses_default: false, default: {} });
  renderAt("/settings/late-payment");
  fireEvent.change(await screen.findByLabelText("Block day"), { target: { value: "12" } });
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(lateApi.updateLatePaymentPolicy).toHaveBeenCalledWith({ auto_block_enabled: true, auto_block_day: 12 }));
  expect(await screen.findByText("Overdue follow-up policy saved")).toBeInTheDocument();
  const side = within(screen.getByRole("navigation", { name: "Settings sections" }));
  expect(side.getByRole("button", { name: /Overdue follow-up policy/ })).toHaveAttribute("aria-current", "page");
  expect(side.getByText("In review")).toBeInTheDocument();
});

test("late payment: auto-block switch and the default", async () => {
  lateApi.getLatePaymentPolicy.mockResolvedValue({ auto_block_enabled: true, auto_block_day: 20, uses_default: false, default: { auto_block_enabled: true, auto_block_day: 20 } });
  lateApi.updateLatePaymentPolicy.mockResolvedValue({ auto_block_enabled: false, auto_block_day: 20, uses_default: false, default: {} });
  lateApi.resetLatePaymentPolicy.mockResolvedValue({ auto_block_enabled: true, auto_block_day: 20, uses_default: true, default: {} });
  renderAt("/settings/late-payment");
  const sw = await screen.findByRole("switch", { name: "Auto-block overdue contracts" });
  expect(screen.getByText("Your account has its own setting.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
  fireEvent.click(sw);
  expect(sw).toHaveAttribute("aria-checked", "false");
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(lateApi.updateLatePaymentPolicy).toHaveBeenCalledWith({ auto_block_enabled: false, auto_block_day: 20 }));
  fireEvent.click(screen.getByRole("button", { name: "Use the default" }));
  await waitFor(() => expect(lateApi.resetLatePaymentPolicy).toHaveBeenCalled());
  expect(await screen.findByText("The default now applies")).toBeInTheDocument();
});

test("users without a company: no activation, late payment or tenant reminders", async () => {
  profileApi.getProfile.mockResolvedValue(profile({ company: null }));
  settingsApi.getNotificationSettings.mockResolvedValue(ns({ reminders: null, can_edit_reminders: false }));
  renderAt("/settings/notifications");
  await screen.findByText("Notifications you receive");
  const side = within(screen.getByRole("navigation", { name: "Settings sections" }));
  expect(side.queryByText("Account activation")).not.toBeInTheDocument();
  expect(side.queryByText("Late payment")).not.toBeInTheDocument();
  expect(screen.queryByText("Tenant reminders")).not.toBeInTheDocument();
});
