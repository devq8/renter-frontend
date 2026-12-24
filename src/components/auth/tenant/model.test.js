import { EMPTY, MB, addFiles, fileSize, managerName, needsReverify, pickLang, sendCodeError, signupError, signupForm, stepValid, validate } from "./model";

const tr = (ar, en) => en; // English messages
const filled = {
  ...EMPTY,
  type: "individual",
  nameEn: "Fahad Al-Mutairi",
  nameAr: "فهد المطيري",
  wa: "66600499",
  otp: "verified",
  phoneToken: "tok",
  email: "fahad@example.com",
  pw: "Warba2026!",
  pw2: "Warba2026!",
  civilId: "285041201234",
  address: "Khaitan - Block 9",
};
const file = (name, size = MB) => ({ name, size });

describe("validation", () => {
  test("a complete form has no errors and every step passes", () => {
    const E = validate(filled, tr);
    expect(E).toEqual({});
    for (let n = 1; n <= 7; n++) expect(stepValid(n, filled, E, [file("id.jpg")])).toBe(true);
  });

  test("step 1 needs a type, and a company needs both names, Arabic in Arabic letters", () => {
    expect(stepValid(1, EMPTY, validate(EMPTY, tr), [])).toBe(false);
    const co = { ...filled, type: "company", coEn: "Gulf Line", coAr: "Gulf" };
    expect(validate(co, tr).coAr).toBe("Use Arabic letters only");
    expect(stepValid(1, co, validate(co, tr), [])).toBe(false);
    const ok = { ...co, coAr: "الخط الخليجي" };
    expect(stepValid(1, ok, validate(ok, tr), [])).toBe(true);
  });

  test("names, mobile, email, passwords and civil ID", () => {
    const E = validate({ ...filled, nameAr: "Fahad", wa: "2245", email: "x@", pw: "short", pw2: "other", civilId: "123" }, tr);
    expect(E.nameAr).toBe("Use Arabic letters only");
    expect(E.wa).toBe("Enter an 8-digit Kuwaiti mobile number");
    expect(E.email).toBe("Enter a valid email address");
    expect(E.pw).toBe("Use at least 8 characters");
    expect(E.pw2).toBe("Passwords don't match");
    expect(E.civilId).toBe("Civil ID must be 12 digits");
  });

  test("the WhatsApp step passes only once the code is verified", () => {
    const d = { ...filled, otp: "sent" };
    expect(stepValid(3, d, validate(d, tr), [])).toBe(false);
  });

  test("the documents step needs at least one file", () => {
    expect(stepValid(6, filled, {}, [])).toBe(false);
  });
});

describe("files", () => {
  test("refuses files over 5 MB and past 10 files, keeps the rest", () => {
    const r = addFiles([], [file("a.jpg"), file("big.pdf", 6 * MB), file("b.pdf")], tr);
    expect(r.files.map((f) => f.name)).toEqual(["a.jpg", "b.pdf"]);
    expect(r.errors).toEqual(["big.pdf — File is larger than 5 MB"]);
    const ten = Array.from({ length: 10 }, (_, i) => file(`f${i}.jpg`));
    const full = addFiles(ten, [file("eleven.jpg")], tr);
    expect(full.files).toHaveLength(10);
    expect(full.errors).toEqual(["You can upload up to 10 files"]);
  });

  test("sizes", () => {
    expect(fileSize(1.2 * MB)).toBe("1.2 MB");
    expect(fileSize(300 * 1024)).toBe("300 KB");
  });
});

describe("signup request", () => {
  test("sends the fields TenantCreateSerializer reads, files as files[i]", () => {
    const fd = signupForm({ ...filled, nameEn: " Fahad ", sponsor: "", paci: "17384920" }, [new File(["x"], "id.jpg"), new File(["y"], "p.pdf")]);
    const v = Object.fromEntries([...fd.entries()].filter(([k]) => !k.startsWith("files")));
    expect(v).toEqual({
      english_name: "Fahad",
      arabic_name: "فهد المطيري",
      company_name_en: "",
      company_name_ar: "",
      mobile: "66600499",
      email: "fahad@example.com",
      password: "Warba2026!",
      cid: "285041201234",
      address: "Khaitan - Block 9",
      sponsor: "",
      paci: "17384920",
      mobile_verified: "true",
      phone_token: "tok",
    });
    expect(fd.get("files[0]").name).toBe("id.jpg");
    expect(fd.get("files[1]").name).toBe("p.pdf");
  });

  test("company names only for a company", () => {
    const fd = signupForm({ ...filled, type: "company", coEn: "Gulf Line", coAr: "الخط الخليجي" }, []);
    expect(fd.get("company_name_en")).toBe("Gulf Line");
    expect(fd.get("company_name_ar")).toBe("الخط الخليجي");
    const person = signupForm({ ...filled, coEn: "left over" }, []);
    expect(person.get("company_name_en")).toBe("");
  });
});

describe("invite and errors", () => {
  test("manager name: legal name, else the account holder in the page language", () => {
    expect(managerName({ legal_name: "Al Noor Real Estate", user: { english_name: "Khaled" } }, true)).toBe("Al Noor Real Estate");
    expect(managerName({ legal_name: "", user: { english_name: "Khaled", arabic_name: "خالد" } }, false)).toBe("خالد");
    expect(managerName({ legal_name: null, user: { english_name: "Khaled" } }, false)).toBe("Khaled");
    expect(managerName(undefined, true)).toBe("");
  });

  test("bilingual backend messages show the page language's half", () => {
    const msg = "This mobile number is already registered. / رقم الهاتف مسجل بحساب آخر.";
    expect(pickLang(msg, true)).toBe("This mobile number is already registered.");
    expect(pickLang(msg, false)).toBe("رقم الهاتف مسجل بحساب آخر.");
    expect(pickLang("Plain / slash", false)).toBe("Plain / slash");
    const err = { response: { status: 400, data: { error: [msg] } } };
    expect(signupError(err, tr, false)).toBe("رقم الهاتف مسجل بحساب آخر.");
  });

  test("a refused phone token means verify again; other errors don't", () => {
    expect(needsReverify({ response: { status: 400, data: { phone_token: ["Verify your mobile number first."] } } })).toBe(true);
    expect(needsReverify({ response: { status: 400, data: { error: ["taken"] } } })).toBe(false);
    expect(needsReverify(new Error("network"))).toBe(false);
  });

  test("send code: number taken, too many requests", () => {
    expect(sendCodeError({ response: { status: 409 } }, tr, true)).toMatch(/already registered/);
    expect(sendCodeError({ response: { status: 429 } }, tr, true)).toMatch(/Too many requests/);
    expect(sendCodeError(new Error("network"), tr, true)).toMatch(/couldn't send/);
  });
});
