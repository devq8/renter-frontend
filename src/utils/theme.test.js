import { render, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ThemeRoot, supportsDark, useTheme } from "./theme";

describe("supportsDark", () => {
  it("allows the pages built on the Warba tokens", () => {
    ["/dashboard", "/properties", "/properties/12", "/contracts", "/contracts/7", "/invoices", "/signin",
      "/signup/tenant/abc123", "/checkout/Rf7Dci", "/checkout/response", "/payments/Rf7Dci", "/payments/Rf7Dci/12"].forEach((p) =>
      expect(supportsDark(p)).toBe(true),
    );
  });
  it("keeps the older pages light", () => {
    ["/tenants", "/meters", "/payment", "/invoices/3", "/contracts/new_contract", "/properties/1/new_unit"].forEach((p) =>
      expect(supportsDark(p)).toBe(false),
    );
  });
});

describe("ThemeRoot", () => {
  let toggle;
  function Toggle() {
    toggle = useTheme().toggle;
    return null;
  }
  const mount = (path) =>
    render(
      <MemoryRouter initialEntries={[path]}>
        <ThemeRoot />
        <Toggle />
      </MemoryRouter>,
    );

  beforeEach(() => localStorage.setItem("theme", "light"));

  it("applies the saved theme on a dark-capable page and persists toggles", () => {
    mount("/dashboard");
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    act(() => toggle());
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(localStorage.getItem("theme")).toBe("dark");
  });

  it("forces light on pages without dark support", () => {
    localStorage.setItem("theme", "dark");
    mount("/tenants");
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
  });
});
