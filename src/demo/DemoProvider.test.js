import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import DemoProvider from "./DemoProvider";
import { isDemoMode, setDemoMode } from "./adapter";
import { getAccount } from "../utils/api/account";

jest.mock("../utils/api/account", () => ({ getAccount: jest.fn() }));

function renderProvider() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  qc.setQueryData(["properties"], ["cached from another session"]);
  render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>
        <DemoProvider user={{ user_id: 7 }}>
          <p>page content</p>
        </DemoProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return qc;
}

beforeEach(() => localStorage.setItem("lang", "en"));
afterEach(() => setDemoMode(false));

test("a pending company gets the banner, demo mode and a clean cache", async () => {
  getAccount.mockResolvedValue({
    is_admin: false,
    company_status: "pending",
    is_demo: true,
  });
  const qc = renderProvider();
  expect(await screen.findByText("page content")).toBeInTheDocument();
  expect(screen.getByText(/You are viewing sample data/)).toBeInTheDocument();
  // One language at a time: the selected one (English here).
  expect(screen.queryByText(/أنت تشاهد بيانات تجريبية/)).toBeNull();
  expect(screen.getByRole("button", { name: "Complete account activation" })).toBeInTheDocument();
  expect(isDemoMode()).toBe(true);
  expect(qc.getQueryData(["properties"])).toBeUndefined();
});

test("an approved company runs normally", async () => {
  getAccount.mockResolvedValue({
    is_admin: false,
    company_status: "approved",
    is_demo: false,
  });
  renderProvider();
  expect(await screen.findByText("page content")).toBeInTheDocument();
  expect(screen.queryByText(/You are viewing sample data/)).toBeNull();
  expect(isDemoMode()).toBe(false);
});

test("pages wait while the signed-in user is still being read", () => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>
        <DemoProvider user={undefined} userLoading header={<p>header</p>}>
          <p>page content</p>
        </DemoProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  // The header shows, but no page renders (and so no request goes out) yet.
  expect(screen.getByText("header")).toBeInTheDocument();
  expect(screen.queryByText("page content")).toBeNull();
});
