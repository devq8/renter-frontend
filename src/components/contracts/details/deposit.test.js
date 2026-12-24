import { buildDeposit } from "./deposit";

const NOW = new Date("2026-12-08T09:00:00");

const refund = (over = {}) => ({
  id: 7,
  status: "approved",
  deposit_amount: "300.000",
  deductions_total: "250.000",
  refund_amount: "50.000",
  refund_method: "",
  reference: "",
  refund_date: null,
  can_gateway_refund: true,
  gateway_reference: "",
  gateway_error: "",
  waiting_for_balance: false,
  approved_at: "2026-12-05T10:00:00Z",
  pending_reason: null,
  deductions: [{ id: 1, reason: "unpaid_invoice", reason_display: "Unpaid invoice", description: "Rent 11/2026", amount: "250.000" }],
  ...over,
});
const dep = (over, held_by = "owner") => ({ amount: "300.000", held_by, refund: refund(over) });

test("no refund: no card", () => {
  expect(buildDeposit({ deposit: null, en: true })).toBeNull();
  expect(buildDeposit({ deposit: { amount: "300.000", refund: null }, en: true })).toBeNull();
});

test("owner-held refund waiting for the wallet: days waiting, retry and mark paid", () => {
  const vm = buildDeposit({ deposit: dep({ pending_reason: "owner_balance", waiting_for_balance: true }), en: true, isAdmin: true, now: NOW });
  expect(vm.tone).toBe("warning");
  expect(vm.label).toBe("Waiting for the owner's wallet");
  expect(vm.note.title).toBe("Waiting 2 days for the owner's wallet");
  expect(vm.note.body).toContain("50.000 KD");
  expect(vm.rows.map((r) => r.k)).toEqual(["Deposit", "Kept", "Refund to the tenant", "Held by"]);
  expect(vm.rows.find((r) => r.k === "Held by").v).toBe("The owner");
  expect(vm.rows.find((r) => r.k === "Kept").items).toEqual([{ id: 1, label: "Rent 11/2026", n: "250.000" }]);
  expect(vm.actions.map((a) => [a.key, a.label])).toEqual([
    ["topup_quote", "Send the owner a payment link"],
    ["gateway_refund", "Try again now"],
    ["mark_paid", "Mark paid"],
  ]);
});

test("owner's payment link: waiting, then paid", () => {
  const tu = { id: 3, status: "pending", amount: "181.000", link: "https://mullak.example/checkout/op-abc/", sent_at: "2026-12-08T10:00:00Z" };
  const vm = buildDeposit({ deposit: dep({ pending_reason: "owner_balance", topup: tu }), en: true, isAdmin: true, now: NOW });
  expect(vm.topup).toMatchObject({ status: "pending", title: "Payment link sent to the owner: 181.000 KD", sub: "Sent 08/12/2026" });
  expect(vm.actions.map((a) => a.key)).not.toContain("topup_quote");
  const paid = buildDeposit({ deposit: dep({ pending_reason: "owner_balance", topup: { ...tu, status: "paid", paid_at: "2026-12-09" } }), en: true, isAdmin: true });
  expect(paid.topup.title).toBe("The owner paid 181.000 KD on 09/12/2026");
  expect(paid.actions.map((a) => a.key)).toContain("topup_quote");
});

test("Arabic wording", () => {
  const vm = buildDeposit({ deposit: dep({ pending_reason: "owner_balance" }), en: false, now: NOW });
  expect(vm.label).toBe("بانتظار محفظة المالك");
  expect(vm.note.title).toBe("بانتظار محفظة المالك منذ يومين");
});

test("approved today: since today", () => {
  const vm = buildDeposit({ deposit: dep({ pending_reason: "owner_balance", approved_at: "2026-12-08T07:00:00" }), en: true, now: NOW });
  expect(vm.note.title).toBe("Waiting for the owner's wallet since today");
});

test("only staff get actions", () => {
  expect(buildDeposit({ deposit: dep(), en: true }).actions).toEqual([]);
});

test("not refundable to the card: the owner pays, then mark paid", () => {
  const vm = buildDeposit({ deposit: dep({ can_gateway_refund: false }), en: true, isAdmin: true });
  expect(vm.label).toBe("To pay manually");
  expect(vm.note.title).toBe("The owner refunds the tenant");
  expect(vm.actions.map((a) => [a.key, a.variant])).toEqual([["mark_paid", "primary"]]);
  const co = buildDeposit({ deposit: dep({ can_gateway_refund: false }, "company"), en: true });
  expect(co.note.title).toBe("Pay the tenant manually");
});

test("refused for another reason shows the gateway error", () => {
  const vm = buildDeposit({ deposit: dep({ gateway_error: "Invalid data" }, "company"), en: true });
  expect(vm.note).toMatchObject({ tone: "danger", body: "Invalid data" });
});

test("sent to MyFatoorah: check status", () => {
  const vm = buildDeposit({ deposit: dep({ status: "processing", gateway_reference: "327516" }), en: true, isAdmin: true });
  expect(vm.label).toBe("Sent to MyFatoorah");
  expect(vm.note.body).toContain("327516");
  expect(vm.actions.map((a) => a.key)).toEqual(["check_gateway"]);
});

test("refunded: date, method and reference, no actions", () => {
  const vm = buildDeposit({
    deposit: dep({ status: "paid", refund_method: "gateway", refund_date: "2026-12-07", gateway_reference: "327516", deductions_total: "0.000", refund_amount: "300.000" }),
    en: true,
    isAdmin: true,
  });
  expect(vm.tone).toBe("success");
  expect(vm.note).toBeNull();
  expect(vm.rows.map((r) => [r.k, r.n || r.v])).toEqual([
    ["Deposit", "300.000"],
    ["Refund to the tenant", "300.000"],
    ["Held by", "The owner"],
    ["Refunded on", "07/12/2026"],
    ["Method", "Card (MyFatoorah)"],
    ["Reference", "327516"],
  ]);
  expect(vm.actions).toEqual([]);
});

test("fees the owner owes (staff only field)", () => {
  const vm = buildDeposit({ deposit: dep({ owner_fees: { total: "1.000", collected: "0.000", left: "1.000" } }), en: true });
  expect(vm.fees).toMatchObject({ n: "1.000", done: false });
  expect(vm.fees.s).toContain("0.000 KD");
  expect(buildDeposit({ deposit: dep(), en: true }).fees).toBeNull();
});

test("draft can be approved", () => {
  const vm = buildDeposit({ deposit: dep({ status: "draft" }), en: true, isAdmin: true });
  expect(vm.label).toBe("Draft");
  expect(vm.actions.map((a) => a.key)).toEqual(["approve"]);
});
