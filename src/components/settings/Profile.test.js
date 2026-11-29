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
  api.getPayoutBanks.mockResolvedValue([{ id: 7, name: "Sample Bank" }]);
});

test("a pending manager sees what is missing and the activation steps", async () => {
  api.getProfile.mockResolvedValue(profile());
  renderProfile();
  expect(await screen.findByText(/Company address/)).toBeInTheDocument();
  expect(
    screen.getByText(/Warba creates your MyFatoorah payout account/),
  ).toBeInTheDocument();
  expect(screen.getAllByText("Not uploaded yet")).toHaveLength(2);
});

test("saving the company sends only its fields", async () => {
  api.getProfile.mockResolvedValue(profile());
  api.updateProfile.mockImplementation(async () => profile());
  renderProfile();
  const address = await screen.findByLabelText("Address (English)");
  fireEvent.change(address, { target: { value: "Salmiya" } });
  fireEvent.click(screen.getAllByRole("button", { name: "Save" })[1]);
  await waitFor(() => expect(api.updateProfile).toHaveBeenCalled());
  expect(api.updateProfile.mock.calls[0][0]).toEqual({
    legal_name: "New Co",
    legal_name_ar: "شركة",
    address: "Salmiya",
    address_ar: "",
    company_mobile: "51234567",
  });
});

test("bank details are read-only once sent to MyFatoorah", async () => {
  api.getProfile.mockResolvedValue(
    profile({
      company: {
        payout_locked: true,
        payout_holder: "New Co",
        payout_iban: "KW81CBKU0000000000001234560101",
        payout_bank_name: "Sample Bank",
      },
      onboarding: {
        supplier_created: true,
        supplier_status: "Pending",
        profile_complete: true,
        missing: [],
      },
      documents: [
        {
          id: 1,
          document_type: "cid",
          file_name: "cid.pdf",
          sent_to_myfatoorah: true,
        },
      ],
    }),
  );
  renderProfile();
  expect(
    await screen.findByText(/These details were sent to MyFatoorah/),
  ).toBeInTheDocument();
  expect(screen.getByLabelText("IBAN")).toBeDisabled();
  expect(screen.getByText(/cid.pdf · sent to MyFatoorah/)).toBeInTheDocument();
  expect(screen.getByText("Status: Pending")).toBeInTheDocument();
});

test("an approved account shows as active", async () => {
  api.getProfile.mockResolvedValue(
    profile({
      onboarding: { approved: true, profile_complete: true, missing: [] },
    }),
  );
  renderProfile();
  expect(await screen.findByText(/Your account is active/)).toBeInTheDocument();
});
