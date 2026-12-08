import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Checkout from "./Checkout";
import { getOwnerTopUp, payOwnerTopUp } from "../../utils/api/payment";

jest.mock("../../utils/api/payment", () => ({
  getOwnerTopUp: jest.fn(),
  payOwnerTopUp: jest.fn(),
  getCheckoutDetails: jest.fn(),
  getPaymentsList: jest.fn(),
  paymentResponse: jest.fn(),
  sendPayment: jest.fn(),
}));
jest.mock("react-toastify", () => ({ toast: Object.assign(jest.fn(), { dismiss: jest.fn() }) }));

const open = {
  status: "pending", amount: "181.000", shortfall: "180.000", fee: "1.000", refund_amount: "300.000",
  owner_name: "Khaled", place_en: "Tower - Unit 5", place_ar: "البرج - وحدة 5", paid_at: null, can_pay: true,
};

const renderAt = (url) => {
  localStorage.setItem("lang", "en");
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[url]}>
        <Routes>
          <Route path="/checkout/:unique_payment_identifier" element={<Checkout />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
};

beforeEach(() => jest.clearAllMocks());

test("an op- link opens the owner's page and pays through MyFatoorah", async () => {
  getOwnerTopUp.mockResolvedValue(open);
  payOwnerTopUp.mockResolvedValue({ payment_url: "https://demo.myfatoorah.com/pay" });
  const assign = jest.fn();
  delete window.location;
  window.location = { assign };
  renderAt("/checkout/op-abc/");
  expect(await screen.findByText("Payment needed to complete the refund")).toBeInTheDocument();
  expect(getOwnerTopUp).toHaveBeenCalledWith("op-abc", false);
  expect(screen.getByText("Tower - Unit 5")).toBeInTheDocument();
  expect(screen.getByText("Service fee")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /^Pay/ }));
  await waitFor(() => expect(assign).toHaveBeenCalledWith("https://demo.myfatoorah.com/pay"));
  expect(payOwnerTopUp).toHaveBeenCalledWith("op-abc", "en");
});

test("back from MyFatoorah: paid", async () => {
  getOwnerTopUp.mockResolvedValue({ ...open, status: "paid", can_pay: false });
  renderAt("/checkout/op-abc/?paid=1&paymentId=0707");
  expect(await screen.findByText("Payment received")).toBeInTheDocument();
  expect(getOwnerTopUp).toHaveBeenCalledWith("op-abc", true);
});

test("back from MyFatoorah unpaid: try again", async () => {
  getOwnerTopUp.mockResolvedValue(open);
  renderAt("/checkout/op-abc/?paid=1");
  expect(await screen.findByText("The payment wasn't completed")).toBeInTheDocument();
});

test("a bad link", async () => {
  getOwnerTopUp.mockRejectedValue({ response: { status: 404 } });
  renderAt("/checkout/op-nope/");
  expect(await screen.findByText("This link isn't valid")).toBeInTheDocument();
});
