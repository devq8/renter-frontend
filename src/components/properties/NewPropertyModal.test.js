import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import NewPropertyModal, { toPayload } from "./NewPropertyModal";
import { LangProvider } from "../auth/flow/lang";

const mockCreate = jest.fn();
jest.mock("../../utils/api/properties", () => ({
  createProperty: (...args) => mockCreate(...args),
}));
jest.mock("../../utils/api/utils", () => ({
  getAreas: async () => ({
    data: [
      { id: 1, name: "Sharq", name_ar: "شرق" },
      { id: 2, name: "Khaitan", name_ar: "خيطان" },
    ],
  }),
}));

function setup({ lang = "en" } = {}) {
  localStorage.setItem("lang", lang);
  const onClose = jest.fn();
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <LangProvider>
        <MemoryRouter initialEntries={["/properties"]}>
          <Routes>
            <Route path="/properties" element={<NewPropertyModal open onClose={onClose} />} />
            <Route path="/properties/:id" element={<p>details page</p>} />
          </Routes>
        </MemoryRouter>
      </LangProvider>
    </QueryClientProvider>,
  );
  return { onClose };
}

beforeEach(() => mockCreate.mockReset());

test("the payload carries each language in its own field, trimmed", () => {
  const p = toPayload({
    type: "commercial", nameAr: " خيطان ١٣ ", nameEn: " Khaitan 13 ", offAr: "", offEn: "Khaled Ali",
    area: "2", addrAr: "", addrEn: "Block 9", paci: "123",
  });
  expect(p).toEqual({
    name: "Khaitan 13", name_ar: "خيطان ١٣", official_name: "Khaled Ali", official_name_ar: "",
    property_type: "commercial", area: "2", PACI: "123", address: "Block 9", address_ar: "",
  });
});

test("Add property needs both names and an area, then saves and opens the property", async () => {
  mockCreate.mockResolvedValue({ id: 42 });
  setup();
  const add = screen.getByRole("button", { name: "Add property" });
  expect(add).toBeDisabled();

  fireEvent.change(screen.getByLabelText(/Property name \(Arabic\)/), { target: { value: "خيطان ١٣" } });
  await screen.findByRole("option", { name: "Khaitan" });
  fireEvent.change(screen.getByLabelText(/^Area/), { target: { value: "2" } });
  expect(add).toBeDisabled();
  fireEvent.change(screen.getByLabelText(/Property name \(English\)/), { target: { value: "Khaitan 13" } });
  fireEvent.click(screen.getByRole("radio", { name: /Industrial/ }));
  fireEvent.change(screen.getByLabelText(/PACI/), { target: { value: "12a34" } });
  expect(screen.getByLabelText(/PACI/)).toHaveValue("1234");

  expect(add).toBeEnabled();
  fireEvent.click(add);

  await screen.findByText("details page");
  const [fields, docs] = mockCreate.mock.calls[0];
  expect(fields).toMatchObject({ name: "Khaitan 13", name_ar: "خيطان ١٣", area: "2", property_type: "industrial", PACI: "1234" });
  expect(docs).toEqual([]);
});

test("documents are listed with their title and sent with the property", async () => {
  mockCreate.mockResolvedValue({ id: 7 });
  setup();
  fireEvent.change(screen.getByLabelText("Document title"), { target: { value: "Ownership deed" } });
  const file = new File(["%PDF"], "deed.pdf", { type: "application/pdf" });
  fireEvent.change(screen.getByLabelText("Upload"), { target: { files: [file] } });
  expect(screen.getByText("Ownership deed")).toBeInTheDocument();
  expect(screen.getByText("deed.pdf")).toBeInTheDocument();
  expect(screen.getByLabelText("Document title")).toHaveValue("");

  fireEvent.change(screen.getByLabelText(/Property name \(Arabic\)/), { target: { value: "شرق" } });
  fireEvent.change(screen.getByLabelText(/Property name \(English\)/), { target: { value: "Sharq" } });
  await screen.findByRole("option", { name: "Sharq" });
  fireEvent.change(screen.getByLabelText(/^Area/), { target: { value: "1" } });
  fireEvent.click(screen.getByRole("button", { name: "Add property" }));
  await waitFor(() => expect(mockCreate).toHaveBeenCalled());
  expect(mockCreate.mock.calls[0][1]).toEqual([{ file, title: "Ownership deed" }]);
});

test("a backend error shows under its field and keeps the modal open", async () => {
  mockCreate.mockRejectedValue({ response: { data: { name: ["A property with this name already exists."] } } });
  const { onClose } = setup({ lang: "ar" });
  fireEvent.change(screen.getByLabelText(/اسم العقار \(عربي\)/), { target: { value: "شرق" } });
  fireEvent.change(screen.getByLabelText(/اسم العقار \(إنجليزي\)/), { target: { value: "Sharq" } });
  await screen.findByRole("option", { name: "شرق" });
  fireEvent.change(screen.getByLabelText(/^المنطقة/), { target: { value: "1" } });
  fireEvent.click(screen.getByRole("button", { name: "إضافة العقار" }));
  const msg = await screen.findByText("A property with this name already exists.");
  expect(screen.getByLabelText(/اسم العقار \(إنجليزي\)/)).toHaveAttribute("aria-invalid", "true");
  expect(msg).toBeInTheDocument();
  expect(onClose).not.toHaveBeenCalled();
});

test("Escape and Cancel close the modal", () => {
  const { onClose } = setup();
  fireEvent.keyDown(document, { key: "Escape" });
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(onClose).toHaveBeenCalledTimes(2);
});
