import {
  dateProblem,
  meterView,
  metersValid,
  sharedBilling,
  invoiceList,
  depositMode,
  depositMath,
  canDeduct,
  buildPayload,
  stepForError,
} from "./model";

const elec = {
  id: 7,
  meter_number: "E-1",
  meter_type: "electricity",
  unit: "kWh",
  unit_ar: "ك.و.س",
  rate: "0.005",
  last_reading: 1000,
  last_reading_date: "2026-11-01",
  average_per_day: 10,
  percentage: 100,
  shared_with: [],
};

describe("dateProblem", () => {
  const ctx = { today: "2026-12-06", start: "2026-01-01" };
  it("needs a date in the contract's range, not in the future", () => {
    expect(dateProblem("", ctx)).toBe("required");
    expect(dateProblem("2026-12-07", ctx)).toBe("future");
    expect(dateProblem("2025-12-31", ctx)).toBe("beforeStart");
    expect(dateProblem("2026-12-06", ctx)).toBeNull();
  });
});

describe("meterView", () => {
  it("bills usage times rate, plus the fee", () => {
    const m = meterView(elec, { reading: "1300", fee: "1.5" }, "2026-12-01");
    expect(m.use).toBe(300);
    expect(m.usageAmt).toBe(1.5);
    expect(m.feeAmt).toBe(1.5);
    expect(m.total).toBe(3);
    expect(m.bills).toBe(true);
    expect(m.unusual).toBeNull(); // 300 used over 30 days at 10/day is the usual
  });

  it("refuses a reading below the last one", () => {
    const m = meterView(elec, { reading: "900" }, "2026-12-01");
    expect(m.low).toBe(true);
    expect(metersValid([m])).toBe(false);
  });

  it("needs a reading for every meter", () => {
    expect(metersValid([meterView(elec, {}, "2026-12-01")])).toBe(false);
    expect(metersValid([meterView(elec, { reading: "1000" }, "2026-12-01")])).toBe(true);
  });

  it("flags unusual usage", () => {
    expect(meterView(elec, { reading: "2000" }, "2026-12-01").unusual.kind).toBe("high");
    expect(meterView(elec, { reading: "1050" }, "2026-12-01").unusual.kind).toBe("low");
  });

  it("refuses a moved reading on or before the last reading date", () => {
    const m = meterView(elec, { reading: "1100" }, "2026-11-01");
    expect(m.dateClash).toBe(true);
    expect(meterView(elec, { reading: "1000" }, "2026-11-01").dateClash).toBe(false);
  });

  it("bills only this contract's share on a shared meter, and needs shares at 100%", () => {
    const shared = { ...elec, percentage: 60, shared_with: [{ contract_id: 9, unit: "2", tenant: "B", percentage: 40 }] };
    const m = meterView(shared, { reading: "2000" }, "2026-12-01");
    expect(m.total).toBe(3); // 1000 kWh * 0.005 * 60%
    expect(sharedBilling([m])).toHaveLength(1);
    const broken = { ...shared, shared_with: [{ contract_id: 9, percentage: 30 }] };
    expect(meterView(broken, { reading: "2000" }, "2026-12-01").sharesBad).toBe(true);
    // Not billing anything: the shares don't matter and no confirmation is needed.
    const idle = meterView(broken, { reading: "1000" }, "2026-12-01");
    expect(idle.sharesBad).toBe(false);
    expect(sharedBilling([idle])).toHaveLength(0);
  });
});

describe("invoiceList", () => {
  it("adds the new meter invoices to the unpaid ones", () => {
    const views = [meterView(elec, { reading: "1300" }, "2026-12-01")];
    const r = invoiceList({ invoices: [{ id: 1, amount: "250.000" }] }, views);
    expect(r.rows).toHaveLength(2);
    expect(r.total).toBe(251.5);
    expect(r.needDecision).toBe(true);
    expect(invoiceList({ invoices: [] }, []).needDecision).toBe(false);
  });
});

describe("deposit", () => {
  const dep = { status: "paid", paid: "300.000", amount: "300.000", held_by: "company" };
  it("knows what can be done", () => {
    expect(depositMode(null)).toBe("none");
    expect(depositMode({ status: "none" })).toBe("none");
    expect(depositMode({ status: "unpaid" })).toBe("unpaid");
    expect(depositMode({ ...dep, existing_refund: { id: 1 } })).toBe("existing");
    expect(depositMode(dep)).toBe("settle");
    expect(canDeduct(dep)).toBe(true);
    expect(canDeduct({ ...dep, held_by: "owner" })).toBe(false);
    // The backend's flag wins: an owner-held deposit in the owner's MyFatoorah wallet can pay invoices.
    expect(canDeduct({ ...dep, held_by: "owner", can_deduct: true, refund_route: "owner_wallet" })).toBe(true);
    expect(canDeduct({ ...dep, can_deduct: false })).toBe(false);
  });

  it("deducts what is owed, oldest first, and refunds the rest", () => {
    expect(depositMath({ deposit: dep, action: "deduct", owed: 120 })).toMatchObject({ applied: 120, refund: 180, after: 0 });
    expect(depositMath({ deposit: dep, action: "deduct", owed: 500 })).toMatchObject({ applied: 300, refund: 0, after: 200 });
  });

  it("refunds all, part or nothing", () => {
    expect(depositMath({ deposit: dep, action: "refund_all", owed: 50 })).toMatchObject({ refund: 300, after: 50 });
    expect(depositMath({ deposit: dep, action: "partial", partial: "100", owed: 0 })).toMatchObject({ kept: 200, refund: 100 });
    expect(depositMath({ deposit: dep, action: "partial", partial: "301", owed: 0 }).partialBad).toBe(true);
    expect(depositMath({ deposit: dep, action: "keep_all", owed: 0 })).toMatchObject({ kept: 300, refund: 0 });
  });
});

describe("buildPayload", () => {
  const views = [meterView(elec, { reading: "1300", fee: "2" }, "2026-12-01")];
  const dep = { status: "paid", paid: "300.000", held_by: "company" };

  it("sends JSON without photos", () => {
    const b = buildPayload({ date: "2026-12-01", views, decision: "cancel", confirmShared: false, deposit: dep, action: "partial", partial: "100" });
    expect(b).toEqual({
      move_out_date: "2026-12-01",
      meters: [{ meter_id: 7, reading: 1300, municipality_fee: "2.000" }],
      invoices: "cancel",
      confirm_shared_meters: false,
      deposit: { action: "partial", refund_amount: "100.000" },
    });
  });

  it("leaves the deposit out when there is nothing to settle", () => {
    const b = buildPayload({ date: "2026-12-01", views, decision: "keep", deposit: { status: "unpaid" }, action: "refund_all" });
    expect(b.deposit).toBeUndefined();
  });

  it("sends FormData with photos", () => {
    const photo = new File(["x"], "m.jpg", { type: "image/jpeg" });
    const b = buildPayload({ date: "2026-12-01", views, decision: "keep", deposit: dep, action: "refund_all", photos: { 7: photo } });
    expect(b).toBeInstanceOf(FormData);
    expect(JSON.parse(b.get("meters"))[0].reading).toBe(1300);
    expect(JSON.parse(b.get("deposit"))).toEqual({ action: "refund_all" });
    expect(b.get("photo_7")).toBeInstanceOf(File);
  });
});

it("maps backend errors to their step", () => {
  expect(stepForError("move_out_date", "move_out_date")).toBe(0);
  expect(stepForError("meters.7", "reading_low")).toBe(1);
  expect(stepForError("confirm_shared_meters", "shared_meters")).toBe(1);
  expect(stepForError("invoices", "invoices")).toBe(2);
  expect(stepForError("deposit.refund_amount", "refund_amount")).toBe(3);
  expect(stepForError(undefined, "accounting")).toBe(4);
});
