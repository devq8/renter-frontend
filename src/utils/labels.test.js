import { planName, accountLabel, PLAN_NAMES, ROLE_NAMES } from "./labels";

// ── planName ──────────────────────────────────────────────────────────────────

describe("planName – known codes", () => {
  for (const [code, names] of Object.entries(PLAN_NAMES)) {
    it(`${code} en`, () => expect(planName(code, true)).toBe(names.en));
    it(`${code} ar`, () => expect(planName(code, false)).toBe(names.ar));
  }
});

describe("planName – fallback via display string", () => {
  it("extracts English when code is unknown", () => {
    expect(planName("future_plan", true, "Future Plan / الباقة المستقبلية")).toBe("Future Plan");
  });
  it("extracts Arabic when code is unknown", () => {
    expect(planName("future_plan", false, "Future Plan / الباقة المستقبلية")).toBe("الباقة المستقبلية");
  });
  it("returns the whole display string when it has no slash separator", () => {
    expect(planName("unknown", true, "Plain label")).toBe("Plain label");
  });
  it("returns empty string when both code and display are absent", () => {
    expect(planName(null, true)).toBe("");
    expect(planName(undefined, false, undefined)).toBe("");
  });
});

// ── accountLabel ──────────────────────────────────────────────────────────────

describe("accountLabel – admin takes priority", () => {
  it("shows Admin in English", () =>
    expect(accountLabel({ isAdmin: true, role: "accountant" }, true)).toBe("Admin"));
  it("shows Arabic admin label", () =>
    expect(accountLabel({ isAdmin: true, role: "accountant" }, false)).toBe("مدير النظام"));
});

describe("accountLabel – company roles", () => {
  for (const [code, names] of Object.entries(ROLE_NAMES)) {
    it(`${code} en`, () =>
      expect(accountLabel({ isAdmin: false, role: code }, true)).toBe(names.en));
    it(`${code} ar`, () =>
      expect(accountLabel({ isAdmin: false, role: code }, false)).toBe(names.ar));
  }
});

describe("accountLabel – owner fallback", () => {
  it("falls back to English Owner account", () =>
    expect(accountLabel({}, true)).toBe("Owner account"));
  it("falls back to Arabic حساب مالك", () =>
    expect(accountLabel({}, false)).toBe("حساب مالك"));
  it("unknown role uses owner fallback", () =>
    expect(accountLabel({ role: "unknown_role" }, true)).toBe("Owner account"));
});
