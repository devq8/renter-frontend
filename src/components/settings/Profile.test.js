import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Profile from "./Profile";
import * as api from "../../utils/api/profile";

jest.mock("../../utils/api/profile");
jest.mock("react-toastify", () => ({
  toast: { success: jest.fn(), error: jest.fn(), info: jest.fn() },
}));

const profile = (overrides = {}) => ({
  user: {
    english_name: "New Manager",
    arabic_name: "مدير",
    email: "m@x.test",
    mobile: "51234567",
    language: "en",
  },
  company: {
    legal_name: "New Co",
    legal_name_ar: "شركة",
    address: "",
    address_ar: "",
    mobile: "51234567",
    status: "pending",
    status_display: "Pending approval / بانتظار الموافقة",
    default_plan: "rc_basic",
    default_plan_display: "Rent Collection (Basic)",
    payout_holder: "",
    payout_iban: "",
    payout_bank_id: null,
    payout_bank_name: "",
    payout_locked: false,
    ...overrides.company,
  },
  can_edit_company: true,
  onboarding: {
    status: "pending",
    profile_complete: false,
    approved: false,
    missing: [{ key: "address", en: "Company address", ar: "عنوان الشركة" }],
    supplier_created: false,
    supplier_status: "",
    supplier_active: false,
    ...overrides.onboarding,
  },
  required_documents: [
    { type: "cid", label: "Civil ID / بطاقة مدنية" },
    { type: "iban_cert", label: "IBAN Certificate / شهادة الآيبان" },
  ],
  documents: overrides.documents || [],
});

function renderProfile() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  jest.resetAllMocks();
});

test("company details live on the Account activation page", async () => {
  api.getProfile.mockResolvedValue(profile());
  renderProfile();
  expect(await screen.findByText(/Status: Incomplete/)).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: /Open account activation/ }),
  ).toBeInTheDocument();
  expect(screen.queryByLabelText("IBAN")).not.toBeInTheDocument();
});

test("saving the account sends the account fields", async () => {
  api.getProfile.mockResolvedValue(profile());
  api.updateProfile.mockImplementation(async () => profile());
  renderProfile();
  const name = await screen.findByLabelText("Name (English)");
  fireEvent.change(name, { target: { value: "Renamed" } });
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(api.updateProfile).toHaveBeenCalled());
  expect(api.updateProfile.mock.calls[0][0]).toMatchObject({
    english_name: "Renamed",
  });
});

test("activation status follows the request", async () => {
  api.getProfile.mockResolvedValue(
    profile({ onboarding: { submitted: true, profile_complete: true, missing: [] } }),
  );
  renderProfile();
  expect(await screen.findByText(/Status: Under review/)).toBeInTheDocument();
});

test("an approved account shows as active", async () => {
  api.getProfile.mockResolvedValue(
    profile({
      onboarding: { approved: true, profile_complete: true, missing: [] },
    }),
  );
  renderProfile();
  expect(await screen.findByText(/Status: Active/)).toBeInTheDocument();
});
