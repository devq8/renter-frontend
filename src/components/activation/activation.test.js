import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ActivationPage from "./ActivationPage";
import { activationTag, englishOk, fileProblem, ibanFmt, ibanOk, patchFor, percent, splitPhone, steps, toForm } from "./model";
import * as api from "../../utils/api/profile";
import brand from "../../config/brand";

jest.mock("../../utils/api/profile");
jest.mock("../../utils/toast/notify", () => ({ notify: { success: jest.fn(), info: jest.fn(), warning: jest.fn(), error: jest.fn() } }));

const IBAN = "KW81CBKU0000000000001234560101";
const COMPANY_DOCS = [
  { type: "commercial_license", en: "Commercial license", ar: "الرخصة التجارية" },
  { type: "cr_extract", en: "Commercial registry extract", ar: "شهادة مستخرج السجل التجاري" },
  { type: "auth_signature", en: "Authorized signature certificate", ar: "اعتماد التوقيع" },
  { type: "cid", en: "Civil IDs of the manager and all owners", ar: "البطاقات المدنية" },
  { type: "iban_cert", en: "IBAN certificate from the bank", ar: "شهادة IBAN من البنك" },
];
const doc = (id, type) => ({ id, document_type: type, file_name: `${type}.pdf`, size: 1258291, url: `https://files.test/${type}.pdf` });

const profile = (o = {}) => ({
  user: { english_name: "Abdullah", arabic_name: "عبدالله", email: "a@owner.test", mobile: "98765432", language: "en" },
  company: {
    account_type: "company", legal_name: "", legal_name_ar: "", trade_name: "", address: "", mobile: "", payout_iban: "",
    default_plan_display: "Basic", ...(o.company || {}),
  },
  can_edit_company: o.can_edit_company ?? true,
  onboarding: { approved: false, submitted: false, profile_complete: false, missing: [], ...(o.onboarding || {}) },
  required_documents: o.required_documents || COMPANY_DOCS,
  documents: o.documents || [],
});

const complete = () =>
  profile({
    company: { legal_name: "Rashidi Real Estate Co", legal_name_ar: "شركة الرشيدي", trade_name: "Rashidi", address: "Shuwaikh", payout_iban: IBAN },
    documents: COMPANY_DOCS.map((d, i) => doc(i + 1, d.type)),
    onboarding: { profile_complete: true },
  });

test("model: IBAN, names, phone, files, steps, patch and tag", () => {
  const tr = (ar, en) => en;
  expect(ibanFmt("kw81 cbku0000000000001234560101")).toBe("KW81 CBKU 0000 0000 0000 1234 5601 01");
  expect(ibanOk(IBAN)).toBe(true);
  expect(ibanOk("KW81CBKU00")).toBe(false);
  expect(englishOk("Rashidi Co.")).toBe(true);
  expect(englishOk("شركة")).toBe(false);
  expect(splitPhone("+966512345678")).toEqual({ cc: "+966", digits: "512345678" });
  expect(splitPhone("98765432")).toEqual({ cc: "+965", digits: "98765432" });
  expect(fileProblem({ name: "a.heic", size: 10 }, tr)).toMatch(/PDF or an image/);
  expect(fileProblem({ name: "a.pdf", size: 4 * 1024 * 1024 }, tr)).toBe("File is larger than 3 MB");
  expect(fileProblem({ name: "a.pdf", size: 1000 }, tr)).toBe("");

  const p = complete();
  const f = toForm(p);
  const files = Object.fromEntries(p.documents.map((d) => [d.document_type, d]));
  expect(percent(steps(f, COMPANY_DOCS, files, tr))).toBe(100);
  const half = steps({ ...f, iban: "", biz: "" }, COMPANY_DOCS, { cid: files.cid }, tr);
  expect(half.map((s) => s.v)).toEqual([1, 1, 0, 0, 0.2]);
  expect(steps({ ...f, type: "personal", biz: "" }, COMPANY_DOCS, files, tr)[2]).toMatchObject({ t: "Address", v: 1 });

  const saved = toForm(profile());
  expect(patchFor({ ...saved, addr: "Salmiya", iban: "KW81" }, saved)).toEqual({ address: "Salmiya" });
  expect(patchFor({ ...saved, legal: "شركة" }, saved)).toEqual({});
  expect(patchFor({ ...saved, tphone: "9876" }, saved, { tphone: "bad" })).toEqual({});
  expect(patchFor({ ...saved, type: "personal" }, saved)).toEqual({ account_type: "personal" });

  expect(activationTag({ approved: false, submitted: true }, tr)).toEqual(["Under review", "sent"]);
  expect(activationTag({ approved: false }, tr)).toEqual(["Incomplete", "todo"]);
});

function renderPage() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>
        <ActivationPage />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

beforeEach(() => {
  jest.resetAllMocks();
  localStorage.setItem("lang", "en");
  window.scrollTo = jest.fn();
});

test("form: autosaves, uploads, and shows what's missing on submit", async () => {
  api.getProfile.mockResolvedValue(profile());
  api.updateProfile.mockImplementation(async (patch) => profile({ company: patch }));
  api.uploadProfileDocument.mockResolvedValue({});
  renderPage();
  expect(await screen.findByRole("heading", { name: "Account activation" })).toBeInTheDocument();
  expect(await screen.findByText("0 of 5")).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText("Company legal name (English)"), { target: { value: "Rashidi Co" } });
  fireEvent.change(screen.getByLabelText("Address"), { target: { value: "Shuwaikh" } });
  await waitFor(() => expect(api.updateProfile).toHaveBeenCalledWith({ legal_name: "Rashidi Co", address: "Shuwaikh" }), { timeout: 2000 });

  const file = new File(["%PDF"], "license.pdf", { type: "application/pdf" });
  fireEvent.change(screen.getByLabelText("Commercial license"), { target: { files: [file] } });
  await waitFor(() => expect(api.uploadProfileDocument).toHaveBeenCalledWith(expect.objectContaining({ documentType: "commercial_license", file })));

  const big = new File(["x"], "big.pdf", { type: "application/pdf" });
  Object.defineProperty(big, "size", { value: 5 * 1024 * 1024 });
  fireEvent.change(screen.getByLabelText("Commercial registry extract"), { target: { files: [big] } });
  expect(await screen.findByText("File is larger than 3 MB")).toBeInTheDocument();

  fireEvent.click(screen.getAllByRole("button", { name: "Submit for activation" })[0]);
  expect(await screen.findByText("Enter the IBAN")).toBeInTheDocument();
  expect(screen.getByText("Enter the trade name")).toBeInTheDocument();
  expect(screen.getByText("Enter the Arabic legal name")).toBeInTheDocument();
  expect(api.submitActivation).not.toHaveBeenCalled();
});

test("form: a complete request submits and turns into the review state", async () => {
  api.getProfile.mockResolvedValue(complete());
  const sent = complete();
  sent.onboarding.submitted = true;
  api.submitActivation.mockResolvedValue(sent);
  renderPage();
  expect(await screen.findByText("Ready to submit")).toBeInTheDocument();
  await act(async () => {
    fireEvent.click(screen.getAllByRole("button", { name: "Submit for activation" })[0]);
  });
  await waitFor(() => expect(api.submitActivation).toHaveBeenCalled());
  expect(api.updateProfile).not.toHaveBeenCalled();
  expect(await screen.findByText("Activation request submitted")).toBeInTheDocument();
  expect(screen.getByText("Warba review")).toBeInTheDocument();
  expect(screen.getByText("Under review")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Submit for activation" })).not.toBeInTheDocument();
});

test("active account: banner and view-only details", async () => {
  const p = complete();
  Object.assign(p.onboarding, { submitted: true, approved: true });
  api.getProfile.mockResolvedValue(p);
  renderPage();
  expect(await screen.findByText("Your account is activated")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Submit for activation" })).not.toBeInTheDocument();
  expect(screen.getByText("Submitted details")).toBeInTheDocument();
  expect(screen.getByText("KW81 CBKU 0000 0000 0000 1234 5601 01")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "View Commercial license" })).toHaveAttribute("href", "https://files.test/commercial_license.pdf");
  expect(screen.getByRole("link", { name: brand.email })).toHaveAttribute("href", expect.stringContaining("mailto:" + brand.email));
});

test("view-only member: note and the submitted details", async () => {
  api.getProfile.mockResolvedValue({ ...complete(), can_edit_company: false });
  renderPage();
  expect(await screen.findByText("Only the account manager can change activation details.")).toBeInTheDocument();
  expect(screen.getByText("Submitted details")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Submit for activation" })).not.toBeInTheDocument();
});

test("personal account lists its own documents and no trade name", async () => {
  api.getProfile.mockResolvedValue(
    profile({
      company: { account_type: "personal" },
      required_documents: [
        { type: "ownership_deed", en: "Property ownership certificate", ar: "شهادة ملكية العقار" },
        { type: "cid", en: "Owner's civil ID", ar: "البطاقة المدنية للمالك" },
        { type: "iban_cert", en: "IBAN certificate from the bank", ar: "شهادة IBAN من البنك" },
      ],
    })
  );
  renderPage();
  expect(await screen.findByText("Property ownership certificate")).toBeInTheDocument();
  expect(screen.queryByLabelText("Trade name")).not.toBeInTheDocument();
  expect(screen.getByLabelText("Full name as on your civil ID (English)")).toBeInTheDocument();
});
