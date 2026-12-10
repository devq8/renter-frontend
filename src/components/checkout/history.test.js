import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import instance from "../../utils/api";
import { CheckoutView } from "./Checkout";
import { LangProvider } from "../auth/flow/lang";
import { nextPath } from "../auth/flow/parts";

jest.mock("../../utils/api", () => ({ __esModule: true, default: { get: jest.fn(), post: jest.fn() } }));

const tenant = { user: { id: 7, english_name: "Abdullah Al-Rashidi", arabic_name: "عبدالله الرشيدي" } };

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  window.scrollTo = () => {};
  instance.get.mockReset();
  instance.get.mockImplementation((url) =>
    url.startsWith("/api/checkout/")
      ? Promise.resolve({ data: { tenant, contracts: [] } })
      : Promise.reject(new Error("unexpected " + url))
  );
});

const renderAt = (url, pattern, view) =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <LangProvider>
        <MemoryRouter initialEntries={[url]}>
          <Routes>
            <Route path={pattern} element={<CheckoutView view={view} />} />
            <Route path="/signin" element={<p>Sign-in page</p>} />
          </Routes>
        </MemoryRouter>
      </LangProvider>
    </QueryClientProvider>
  );

test("payment history asks a signed-out visitor to sign in and never loads payments", async () => {
  renderAt("/payments/abc123", "/payments/:unique_payment_identifier", "history");
  expect(await screen.findByText("سجّل الدخول لعرض سجل المدفوعات")).toBeInTheDocument();
  expect(instance.get).not.toHaveBeenCalledWith(expect.stringContaining("/api/payments/"));
});

test("checkout shows the tenant's name but no civil ID, phone or email", async () => {
  instance.get.mockImplementation(() =>
    Promise.resolve({ data: { tenant: { ...tenant, cid: "289031501234", user: { ...tenant.user, mobile: "98765432", email: "a@b.c" } }, contracts: [] } })
  );
  renderAt("/checkout/abc123", "/checkout/:unique_payment_identifier", "checkout");
  expect(await screen.findByText("عبدالله الرشيدي")).toBeInTheDocument();
  expect(screen.queryByText(/289031501234/)).toBeNull();
  expect(screen.queryByText(/9876/)).toBeNull();
  expect(screen.queryByText("a@b.c")).toBeNull();
  expect(screen.queryByText("الرقم المدني")).toBeNull();
});

test("nextPath only follows same-site paths", () => {
  expect(nextPath("?next=%2Fpayments%2Fabc")).toBe("/payments/abc");
  expect(nextPath("?next=https://evil.example")).toBe("/dashboard");
  expect(nextPath("?next=//evil.example")).toBe("/dashboard");
  expect(nextPath("")).toBe("/dashboard");
});
