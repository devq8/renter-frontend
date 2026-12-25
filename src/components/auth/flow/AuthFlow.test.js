import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AuthFlow from "./AuthFlow";
import instance from "../../../utils/api";

jest.mock("../../../utils/api", () => ({
  __esModule: true,
  default: { post: jest.fn() },
}));

// A JWT the auth layer can decode.
const jwt = () => "x." + btoa(JSON.stringify({ user_id: 1, exp: Date.now() / 1000 + 3600 })) + ".y";
const httpError = (status, data = {}) => Object.assign(new Error("HTTP " + status), { response: { status, data } });

function renderAt(path) {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/signin" element={<AuthFlow initial="signin" />} />
          <Route path="/signup" element={<AuthFlow initial="su1" />} />
          <Route path="/forget-password" element={<AuthFlow initial="forgot" />} />
          <Route path="/reset-password/:uid/:reset_token" element={<AuthFlow initial="newpass" />} />
          <Route path="/dashboard" element={<div>Dashboard page</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const typeCode = async (value) => fireEvent.change(await screen.findByLabelText("Verification code"), { target: { value } });
const click = (name) => fireEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  instance.post.mockReset();
  localStorage.clear();
  sessionStorage.clear();
  localStorage.setItem("lang", "en");
});

describe("sign in", () => {
  test("signs in with the phone number in E164 and opens the dashboard", async () => {
    instance.post.mockResolvedValue({ data: { token: jwt() } });
    renderAt("/signin");
    type("Phone number", "98765432");
    type("Password", "Warba2026");
    click("Sign in");
    expect(await screen.findByText("Dashboard page")).toBeInTheDocument();
    expect(instance.post).toHaveBeenCalledWith("api/auth/signin/", { mobile: "+96598765432", password: "Warba2026" });
    // "Remember me" is ticked by default, so the token outlives the browser session.
    expect(localStorage.getItem("token")).not.toBeNull();
    expect(sessionStorage.getItem("token")).toBeNull();
  });

  test("with Remember me unticked, the token only lives for this session", async () => {
    instance.post.mockResolvedValue({ data: { token: jwt() } });
    renderAt("/signin");
    expect(screen.getByLabelText("Remember me")).toBeChecked();
    fireEvent.click(screen.getByLabelText("Remember me"));
    type("Phone number", "98765432");
    type("Password", "Warba2026");
    click("Sign in");
    expect(await screen.findByText("Dashboard page")).toBeInTheDocument();
    expect(sessionStorage.getItem("token")).not.toBeNull();
    expect(localStorage.getItem("token")).toBeNull();
  });

  test("a remembered session skips sign-in", async () => {
    localStorage.setItem("token", JSON.stringify(jwt()));
    renderAt("/signin");
    expect(await screen.findByText("Dashboard page")).toBeInTheDocument();
  });

  test("the phone is the username browsers save, and an autofilled +965 is dropped", () => {
    renderAt("/signin");
    const phone = screen.getByLabelText("Phone number");
    expect(phone).toHaveAttribute("autocomplete", "username");
    type("Phone number", "+965 9876 5432");
    expect(phone).toHaveValue("9876 5432");
  });

  test("validates the Kuwaiti number before calling the backend", () => {
    renderAt("/signin");
    type("Phone number", "1234");
    type("Password", "x");
    click("Sign in");
    expect(screen.getByText(/Mobile numbers in Kuwait are 8 digits/)).toBeInTheDocument();
    expect(instance.post).not.toHaveBeenCalled();
  });

  test("shows the wrong-details alert on 401 and the lock on 429", async () => {
    instance.post.mockRejectedValueOnce(httpError(401)).mockRejectedValueOnce(httpError(429, { retry_after: 600 }));
    renderAt("/signin");
    type("Phone number", "98765432");
    type("Password", "nope");
    click("Sign in");
    expect(await screen.findByText("Incorrect sign-in details")).toBeInTheDocument();
    click("Sign in");
    expect(await screen.findByText("Account temporarily locked")).toBeInTheDocument();
    expect(screen.getByLabelText("Phone number")).toBeDisabled();
  });

  // The Warba design drops the Apple / Google buttons from sign-in.
  test("offers sign-up, and no Apple or Google sign-in", () => {
    renderAt("/signin");
    expect(screen.queryByRole("button", { name: /Sign in with Apple/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Sign in with Google/ })).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Sign up" }).length).toBeGreaterThan(0);
  });
});

describe("forgot password", () => {
  test("phone, WhatsApp code, new password", async () => {
    instance.post.mockImplementation((url) => {
      if (url.includes("verify_code")) return Promise.resolve({ data: { uid: "MQ", token: "tok" } });
      return Promise.resolve({ data: {} });
    });
    renderAt("/forget-password");
    type("Phone number", "98765432");
    click("Send code");
    await waitFor(() => expect(instance.post).toHaveBeenCalledWith("/api/auth/reset_password/send_code/", { phone: "+96598765432" }));

    await typeCode("1234");
    await waitFor(() => expect(instance.post).toHaveBeenCalledWith("/api/auth/reset_password/verify_code/", { phone: "+96598765432", code: "1234" }));
    expect(await screen.findByText("New password", { selector: "h1" }, { timeout: 2000 })).toBeInTheDocument();

    type("New password", "NewPass2026");
    type("Confirm password", "NewPass2026");
    click("Save password");
    expect(await screen.findByText("Password changed")).toBeInTheDocument();
    expect(instance.post).toHaveBeenCalledWith("/api/auth/reset_password_confirm/MQ/tok/", { new_password: "NewPass2026" });
  });

  test("an unknown number shows a field error", async () => {
    instance.post.mockRejectedValue(httpError(404));
    renderAt("/forget-password");
    type("Phone number", "98765432");
    click("Send code");
    expect(await screen.findByText("There's no account with this number.")).toBeInTheDocument();
  });

  test("a wrong code shows an error and keeps the user on the code screen", async () => {
    instance.post.mockImplementation((url) => (url.includes("verify_code") ? Promise.reject(httpError(400)) : Promise.resolve({ data: {} })));
    renderAt("/forget-password");
    type("Phone number", "98765432");
    click("Send code");
    await typeCode("0000");
    expect(await screen.findByText("Incorrect code. Check the code and try again.")).toBeInTheDocument();
  });

  test("an expired reset link from the email shows the expired screen", async () => {
    instance.post.mockRejectedValue(httpError(400, { error: "Invalid token or user!" }));
    renderAt("/reset-password/MQ/old");
    type("New password", "NewPass2026");
    type("Confirm password", "NewPass2026");
    click("Save password");
    expect(await screen.findByText("This link has expired")).toBeInTheDocument();
  });
});

describe("sign up", () => {
  // Steps 1 to 3: phone + WhatsApp code, account details, account type and terms.
  // "Create account" then opens the plan popup; picking a plan creates the account.
  async function toPlans() {
    renderAt("/signup");
    expect(screen.getByRole("heading", { name: "Owner sign up" })).toBeInTheDocument();
    type("WhatsApp number", "98765432");
    click("Send code");
    await waitFor(() => expect(instance.post).toHaveBeenCalledWith("/api/auth/send_verification/", { phone: "+96598765432" }));
    await typeCode("1234");
    expect(await screen.findByText("Your account", {}, { timeout: 2000 })).toBeInTheDocument();
    expect(instance.post).toHaveBeenCalledWith("/api/auth/verify_code/", { phone: "+96598765432", code: "1234" });

    type("Full name in Arabic", "عبدالله الرشيدي");
    type("Full name in English", "Abdullah Al-Rashidi");
    type("Email", "abdullah@example.com");
    type("Password", "Warba2026");
    type("Confirm password", "Warba2026");
    fireEvent.click(screen.getAllByRole("button", { name: "Next" })[0]); // the form's, not the tour's

    fireEvent.click(screen.getByRole("radio", { name: /Personally owned/ }));
    type("Number of buildings", "3");
    type("Total number of units", "15");
    click("Create account");
    expect(screen.getByText("Agree to the terms to continue")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText(/I agree to the/));
    click("Create account");
    expect(screen.getByRole("dialog", { name: "Welcome to Warba! Choose your plan" })).toBeInTheDocument();
  }
  const respond = (signup) => (url) => {
    if (url.includes("signup")) return signup();
    return Promise.resolve({ data: url.includes("verify_code") ? { phone_token: "signed-token" } : {} });
  };

  test("phone, code, account, type and plan create the account", async () => {
    instance.post.mockImplementation(respond(() => Promise.resolve({ data: { token: jwt() } })));
    await toPlans();

    jest.useFakeTimers();
    try {
      fireEvent.click(screen.getAllByRole("radio", { name: "Select plan" })[1]); // Plus
      expect(screen.getByRole("heading", { name: "Setting up your account on Plus Plan…" })).toBeInTheDocument();
      await waitFor(() =>
        expect(instance.post).toHaveBeenCalledWith("api/auth/signup/", {
          english_name: "Abdullah Al-Rashidi",
          arabic_name: "عبدالله الرشيدي",
          email: "abdullah@example.com",
          mobile: "+96598765432",
          password: "Warba2026",
          plan: "rc_plus",
          account_type: "personal",
          phone_token: "signed-token",
          declared_buildings: 3,
          declared_units: 15,
        })
      );
      await act(async () => {
        jest.advanceTimersByTime(10000);
      });
      expect(screen.getByText("Your account is ready!")).toBeInTheDocument();
    } finally {
      jest.useRealTimers();
    }
    click("Get started");
    expect(await screen.findByText("Dashboard page")).toBeInTheDocument();
  });

  test("mismatched passwords stop step 2", async () => {
    instance.post.mockImplementation(respond(() => Promise.resolve({ data: {} })));
    renderAt("/signup");
    type("WhatsApp number", "98765432");
    click("Send code");
    await typeCode("1234");
    expect(await screen.findByText("Your account", {}, { timeout: 2000 })).toBeInTheDocument();
    type("Full name in Arabic", "عبدالله");
    type("Full name in English", "Abdullah");
    type("Email", "abdullah@example.com");
    type("Password", "Warba2026");
    type("Confirm password", "Warba2027");
    fireEvent.click(screen.getAllByRole("button", { name: "Next" })[0]); // the form's, not the tour's
    expect(screen.getByText("Passwords don't match")).toBeInTheDocument();
    expect(screen.getByText("Your account")).toBeInTheDocument();
  });

  test("an existing account is shown in the plan popup", async () => {
    instance.post.mockImplementation(respond(() => Promise.reject(httpError(400, { email: ["user with this email already exists."] }))));
    await toPlans();
    fireEvent.click(screen.getAllByRole("radio", { name: "Select plan" })[0]);
    expect(await screen.findByText("Account already exists")).toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Welcome to Warba! Choose your plan" })).toBeInTheDocument();
  });

  test("an expired phone verification sends the user back to step 1", async () => {
    instance.post.mockImplementation(respond(() => Promise.reject(httpError(400, { phone_token: ["Verify your mobile number first."] }))));
    await toPlans();
    fireEvent.click(screen.getAllByRole("radio", { name: "Select plan" })[1]);
    expect(await screen.findByText("Verification expired")).toBeInTheDocument();
    expect(screen.getByLabelText("WhatsApp number")).toHaveValue("9876 5432");
  });

  test("a registered number is caught on step 1", async () => {
    instance.post.mockRejectedValue(httpError(409));
    renderAt("/signup");
    type("WhatsApp number", "98765432");
    click("Send code");
    expect(await screen.findByText("This number is already registered.")).toBeInTheDocument();
  });
});

test("switches to Arabic", () => {
  renderAt("/signin");
  fireEvent.click(screen.getAllByText("عربي")[0]);
  expect(screen.getByRole("heading", { name: "تسجيل الدخول" })).toBeInTheDocument();
  expect(localStorage.getItem("lang")).toBe("ar");
});
