import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import WarbaNav from "./WarbaNav";
import { LangProvider } from "../auth/flow/lang";

let mockLoggedOut = false;
let mockIsAdmin = false;
let mockRole = null;

jest.mock("../../utils/auth", () => ({
  useLogout: () => ({ mutate: () => (mockLoggedOut = true) }),
  useUser: () => ({ data: null }),
}));
jest.mock("../../utils/auth/account", () => ({
  useAccount: () => ({ data: { is_admin: mockIsAdmin } }),
}));
jest.mock("../../utils/api/profile", () => ({
  getProfile: async () => ({
    user: { english_name: "Khaled Abdullah", arabic_name: "خالد عبدالله" },
    company: {
      legal_name: "Demo Co.",
      legal_name_ar: "شركة تجريبية",
      default_plan: "rc_basic",
      default_plan_display: "Basic Plan / الباقة الأساسية",
      role: mockRole,
    },
    onboarding: { approved: false, profile_complete: true, submitted: true, missing: [] },
  }),
}));
jest.mock("../../utils/api/settings", () => ({
  getNotificationSettings: async () => null,
}));
jest.mock("../../utils/api/dashboard", () => ({
  getExpiringContracts: async () => ({
    count: 1,
    results: [
      {
        id: 9,
        end_date: "2026-12-20",
        status: "ACTIVE",
        tenant_name: "Sara Ali",
        tenant_name_ar: "سارة علي",
        unit_number: "5",
        property_name: "Khaitan 13",
        property_name_ar: "خيطان ١٣",
      },
    ],
  }),
  getOverdueInvoicesPage: async () => ({
    count: 2,
    results: [
      {
        id: 41,
        invoice_title: "Rent",
        contract: {
          tenant: { user: { english_name: "Bilal Khaled", arabic_name: "بلال خالد" } },
          unit: { number: "3", property_fk: { name: "Sharq 22" } },
        },
      },
    ],
  }),
}));

function renderNav(path = "/contracts/7", lang = "en") {
  localStorage.setItem("lang", lang);
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <LangProvider>
        <MemoryRouter initialEntries={[path]}>
          <WarbaNav />
        </MemoryRouter>
      </LangProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  mockLoggedOut = false;
  mockIsAdmin = false;
  mockRole = null;
});
afterEach(() => localStorage.clear());

test("marks the current section and shows the manager and alert count", async () => {
  renderNav();
  const current = screen.getAllByRole("link", { current: "page" });
  expect(current.map((a) => a.textContent)).toEqual(["Contracts"]);
  expect(await screen.findByText("Khaled Abdullah")).toBeInTheDocument();
  // company name is no longer shown in the collapsed button (it shows account type instead)
  expect(screen.getByText("Owner account")).toBeInTheDocument();
  // 2 overdue invoices + 1 expiring contract
  await waitFor(() => expect(screen.getAllByText("3").length).toBeGreaterThan(0));
});

test("account menu lists overdue invoices, activation status and logs out", async () => {
  renderNav();
  await screen.findByText("Khaled Abdullah");
  fireEvent.click(screen.getByRole("button", { name: /Account menu/ }));
  expect(screen.getByText("Under review")).toBeInTheDocument();
  const menu = within(document.querySelector(".wn-menu"));
  fireEvent.click(menu.getByRole("button", { name: /Notifications/ }));
  const item = screen.getByText("Overdue invoice").closest("a");
  expect(item).toHaveAttribute("href", "/invoices/41");
  expect(item).toHaveTextContent("Bilal Khaled · Sharq 22 · Unit 3");
  const contract = menu.getByText("Contract expiring soon").closest("a");
  expect(contract).toHaveAttribute("href", "/contracts/9");
  expect(contract).toHaveTextContent("Sara Ali · Khaitan 13 · Unit 5");
  expect(contract).toHaveTextContent("Ends 20 Dec");
  fireEvent.click(menu.getByRole("button", { name: "Log out" }));
  expect(mockLoggedOut).toBe(true);
});

test("Arabic by default, and the menu switches language", async () => {
  renderNav("/dashboard", "ar");
  expect(screen.getByRole("banner")).toHaveAttribute("dir", "rtl");
  expect(screen.getAllByRole("link", { current: "page" })[0]).toHaveTextContent("الرئيسية");
  expect(await screen.findByText("خالد عبدالله")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /قائمة الحساب/ }));
  fireEvent.click(screen.getByRole("button", { name: "English" }));
  expect(screen.getByRole("banner")).toHaveAttribute("dir", "ltr");
  expect(localStorage.getItem("lang")).toBe("en");
});

test("shows localized plan name in the account menu (en)", async () => {
  renderNav();
  fireEvent.click(await screen.findByRole("button", { name: /Account menu/ }));
  expect(screen.getByText("Basic Plan")).toBeInTheDocument();
});

test("shows localized plan name in the account menu (ar)", async () => {
  renderNav("/dashboard", "ar");
  fireEvent.click(await screen.findByRole("button", { name: /قائمة الحساب/ }));
  expect(screen.getByText("الباقة الأساسية")).toBeInTheDocument();
});

test("shows Owner account for a regular user (no role, no admin)", async () => {
  renderNav();
  fireEvent.click(await screen.findByRole("button", { name: /Account menu/ }));
  // text appears in both the button subtitle and the open menu tag
  expect(screen.getAllByText("Owner account").length).toBeGreaterThanOrEqual(1);
});

test("shows Admin label when is_admin is true", async () => {
  mockIsAdmin = true;
  renderNav();
  fireEvent.click(await screen.findByRole("button", { name: /Account menu/ }));
  expect(screen.getAllByText("Admin").length).toBeGreaterThanOrEqual(1);
});

test("shows company role label for a member (en)", async () => {
  mockRole = "accountant";
  renderNav();
  fireEvent.click(await screen.findByRole("button", { name: /Account menu/ }));
  expect(screen.getAllByText("Accountant").length).toBeGreaterThanOrEqual(1);
});

test("shows company role label for a member (ar)", async () => {
  mockRole = "accountant";
  renderNav("/dashboard", "ar");
  fireEvent.click(await screen.findByRole("button", { name: /قائمة الحساب/ }));
  expect(screen.getAllByText("المحاسب").length).toBeGreaterThanOrEqual(1);
});
