import { render, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ThemeRoot, supportsDark, useTheme } from "./theme";

describe("supportsDark", () => {
  it("allows dark mode on every page", () => {
    ["/", "/dashboard", "/properties/12", "/contracts/7", "/invoices/3", "/tenants", "/meters", "/payment",
      "/settings/account", "/signin", "/signup/tenant/abc123", "/checkout/Rf7Dci", "/privacy-policy"].forEach((p) =>
      expect(supportsDark(p)).toBe(true),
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

  beforeEach(() => localStorage.setItem("theme-choice", "light"));

  it("applies the saved theme and persists toggles", () => {
    mount("/dashboard");
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    act(() => toggle());
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(localStorage.getItem("theme-choice")).toBe("dark");
  });
});

describe("following the system theme", () => {
  let systemDark, listeners, toggle;
  function Toggle() {
    toggle = useTheme().toggle;
    return null;
  }
  const mount = () =>
    render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <ThemeRoot />
        <Toggle />
      </MemoryRouter>,
    );
  const html = () => document.documentElement.getAttribute("data-theme");
  const setSystem = (dark) => {
    systemDark = dark;
    act(() => listeners.forEach((l) => l({ matches: dark })));
  };

  beforeEach(() => {
    localStorage.clear();
    systemDark = false;
    listeners = new Set();
    window.matchMedia = jest.fn(() => ({
      get matches() {
        return systemDark;
      },
      addEventListener: (_, l) => listeners.add(l),
      removeEventListener: (_, l) => listeners.delete(l),
    }));
  });
  afterEach(() => {
    delete window.matchMedia;
  });

  it("uses the system theme and follows it live", () => {
    systemDark = true;
    mount();
    expect(html()).toBe("dark");
    setSystem(false);
    expect(html()).toBe("light");
    setSystem(true);
    expect(html()).toBe("dark");
  });

  it("drops the old saved choice so existing users follow the system", () => {
    localStorage.setItem("theme", "light");
    systemDark = true;
    mount();
    expect(html()).toBe("dark");
    expect(localStorage.getItem("theme")).toBeNull();
  });

  it("keeps a switch that differs from the system, and relinks when switched back", () => {
    mount();
    expect(html()).toBe("light");
    act(() => toggle());
    expect(html()).toBe("dark");
    expect(localStorage.getItem("theme-choice")).toBe("dark");
    act(() => toggle());
    expect(html()).toBe("light");
    expect(localStorage.getItem("theme-choice")).toBeNull();
    setSystem(true);
    expect(html()).toBe("dark");
  });
});
