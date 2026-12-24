import { render, screen, waitFor, fireEvent, act } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import TenantRegister from "./TenantRegister";
import { getManagerName, sendOTPCode, verifyOTPCode } from "../../../utils/api/utils";
import { addTenant } from "../../../utils/api/tenants";

jest.mock("../../../utils/api/utils", () => ({
  getManagerName: jest.fn(),
  sendOTPCode: jest.fn(),
  verifyOTPCode: jest.fn(),
}));
jest.mock("../../../utils/api/tenants", () => ({ addTenant: jest.fn() }));
jest.mock("../../../utils/toast/notify", () => ({ notify: { success: jest.fn(), error: jest.fn() } }));

function open(uid = "abc123") {
  localStorage.setItem("lang", "en");
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[`/signup/tenant/${uid}`]}>
        <Routes>
          <Route path="/signup/tenant/:uid" element={<TenantRegister />} />
          <Route path="/signin" element={<p>Sign-in page</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

const next = () => fireEvent.click(screen.getByRole("button", { name: /^(Next|التالي)/ }));
const type = (label, value) => fireEvent.change(screen.getByLabelText(new RegExp("^(" + label + ")")), { target: { value } });

beforeEach(() => {
  jest.clearAllMocks();
  window.scrollTo = () => {};
  Element.prototype.scrollIntoView = () => {};
});

test("an unknown invite link shows the invalid-link screen, with no form", async () => {
  getManagerName.mockRejectedValue({ response: { status: 404 } });
  open("nope");
  expect(await screen.findByText("This invite link is invalid or has expired")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /^Next/ })).toBeNull();
});

// Fills every step with valid answers and stops on the review step.
async function walkToReview() {
  fireEvent.click(screen.getByLabelText(/Individual|فرد/));
  next();
  type("English name|الاسم بالإنجليزية", "Fahad Al-Mutairi");
  type("Arabic name|الاسم بالعربية", "فهد المطيري");
  next();
  type("WhatsApp number|رقم واتساب", "66600499");
  fireEvent.click(screen.getByRole("button", { name: /Send code|إرسال الرمز/ }));
  await waitFor(() => expect(sendOTPCode).toHaveBeenCalledWith("+96566600499"));
  fireEvent.change(await screen.findByLabelText(/Verification code|رمز التحقق/), { target: { value: "4719" } });
  await screen.findByText(/Number verified|تم تأكيد الرقم/);
  next();
  type("Email|البريد الإلكتروني", "fahad@example.com");
  type("Password|كلمة المرور", "Warba2026!");
  type("Confirm password|تأكيد كلمة المرور", "Warba2026!");
  next();
  type("Civil ID|الرقم المدني", "285041201234");
  type("Address|العنوان", "Khaitan - Block 9");
  next();
  expect(screen.getByRole("button", { name: /^(Next|التالي)/ })).toBeDisabled();
  await act(async () => {
    fireEvent.change(document.querySelector('input[type="file"]'), { target: { files: [new File(["x"], "civil-id.jpg", { type: "image/jpeg" })] } });
  });
  expect(screen.getByText("civil-id.jpg")).toBeInTheDocument();
  next();
}

function happyBackend() {
  getManagerName.mockResolvedValue({ data: { legal_name: "Gulf Line Trading Co.", user: {} } });
  sendOTPCode.mockResolvedValue({ data: {} });
  verifyOTPCode.mockResolvedValue({ data: { phone_token: "tok-1" } });
  addTenant.mockResolvedValue({ data: {} });
}

test("registers a tenant through every step", async () => {
  happyBackend();
  open();
  expect(await screen.findByText("Gulf Line Trading Co.")).toBeInTheDocument();
  // Next stays disabled until a type is chosen.
  expect(screen.getByRole("button", { name: /^Next/ })).toBeDisabled();
  await walkToReview();
  expect(screen.getByText("Review your information")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Register" }));
  expect(await screen.findByText("Your information has been submitted successfully.")).toBeInTheDocument();

  const [fd, uid] = addTenant.mock.calls[0];
  expect(uid).toBe("abc123");
  expect(fd.get("mobile")).toBe("66600499");
  expect(fd.get("phone_token")).toBe("tok-1");
  expect(fd.get("cid")).toBe("285041201234");
  expect(fd.get("files[0]").name).toBe("civil-id.jpg");

  fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
  expect(await screen.findByText("Sign-in page")).toBeInTheDocument();
});

test("a refused registration shows the backend's message in Arabic, and the form stays", async () => {
  happyBackend();
  addTenant.mockRejectedValue({
    response: { status: 400, data: { error: ["This mobile number is already registered. / رقم الهاتف مسجل بحساب آخر."] } },
  });
  open();
  localStorage.setItem("lang", "ar");
  fireEvent.click(await screen.findByRole("button", { name: "العربية" }));
  await screen.findByText("Gulf Line Trading Co.");
  await walkToReview();
  fireEvent.click(screen.getByRole("button", { name: "تسجيل" }));
  expect(await screen.findByText("رقم الهاتف مسجل بحساب آخر.")).toBeInTheDocument();
  expect(screen.getByText("راجع معلوماتك")).toBeInTheDocument();
});

test("a wrong code shows the error and keeps the step locked", async () => {
  getManagerName.mockResolvedValue({ data: { legal_name: "Al Noor", user: {} } });
  sendOTPCode.mockResolvedValue({ data: {} });
  verifyOTPCode.mockRejectedValue({ response: { status: 400 } });
  open();
  await screen.findByText("Al Noor");
  fireEvent.click(screen.getByLabelText(/Individual/));
  next();
  type("English name", "Fahad");
  type("Arabic name", "فهد");
  next();
  type("WhatsApp number", "66600499");
  fireEvent.click(screen.getByRole("button", { name: /Send code/ }));
  fireEvent.change(await screen.findByLabelText("Verification code"), { target: { value: "0000" } });
  expect(await screen.findByText("Verification failed. Please try again.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /^Next/ })).toBeDisabled();
});

test("an expired number check sends the tenant back to verify WhatsApp again", async () => {
  const { notify } = require("../../../utils/toast/notify");
  notify.warning = jest.fn();
  happyBackend();
  addTenant.mockRejectedValue({ response: { status: 400, data: { phone_token: ["Verify your mobile number first."] } } });
  open();
  await screen.findByText("Gulf Line Trading Co.");
  await walkToReview();
  fireEvent.click(screen.getByRole("button", { name: "Register" }));
  expect(await screen.findByRole("button", { name: /Send code/ })).toBeInTheDocument();
  expect(screen.getByText("Verify WhatsApp number")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /^Next/ })).toBeDisabled();
  expect(notify.warning).toHaveBeenCalledWith("Verify your number again", expect.stringMatching(/expired/));
});
