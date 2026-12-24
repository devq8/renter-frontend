import dayjs from "dayjs";
import { EMPTY_FILTERS, buildRow, buildStats, contractStatus, filterRows, shownTotals, texts } from "./listModel";

const TODAY = dayjs("2026-10-31");
const contract = (over = {}) => ({
  id: 1,
  status: "ACTIVE",
  flexible: false,
  start_date: "2026-01-01",
  end_date: "2027-06-30",
  rent: "400.000",
  total_overdue_amount: 0,
  total_overdue_invoices: 0,
  tenant: { user: { english_name: "Amal Jassim", arabic_name: "أمل جاسم", mobile: "97872210" } },
  unit: { number: "512", property_fk: { id: 3, name: "Khaitan 13", name_ar: "خيطان ١٣" }, unit_type: { name: "Flat", name_ar: "شقة" } },
  ...over,
});

test("status: backend status first, then the end date", () => {
  expect(contractStatus(contract({ status: "BLOCKED" }), TODAY)).toBe("blocked");
  expect(contractStatus(contract({ status: "ENDED" }), TODAY)).toBe("ended");
  expect(contractStatus(contract({ status: "EXPIRED", end_date: "2027-01-01" }), TODAY)).toBe("expired");
  expect(contractStatus(contract({ end_date: "2026-10-15" }), TODAY)).toBe("expired");
  expect(contractStatus(contract({ end_date: "2026-12-30" }), TODAY)).toBe("expiring");
  expect(contractStatus(contract({ end_date: "2026-12-31" }), TODAY)).toBe("active");
});

test("row: design texts in both languages", () => {
  const en = buildRow(contract({ end_date: "2026-11-30", flexible: true, total_overdue_amount: 800, total_overdue_invoices: 2 }), true, TODAY);
  expect(en).toMatchObject({
    no: "1",
    tenant: "Amal Jassim",
    phone: "+965 9787 2210",
    prop: "Khaitan 13",
    unitTxt: "Unit 512",
    typeTxt: "Flat",
    payTxt: "Flexible",
    status: "expiring",
    stLabel: "Expiring soon",
    leftTxt: "30 days left",
    netTxt: "400.000",
    discTxt: "No discount",
    owedTxt: "800.000",
    owedSub: "2 overdue invoices",
  });
  const ar = buildRow(contract({ status: "ENDED", move_out_date: "2026-07-31", total_overdue_amount: 400, total_overdue_invoices: 1 }), false, TODAY);
  expect(ar).toMatchObject({ tenant: "أمل جاسم", prop: "خيطان ١٣", unitTxt: "وحدة 512", stLabel: "منتهي", leftTxt: "منذ 3 أشهر", owedSub: "فاتورة متأخرة", payTxt: "ثابت" });
  expect(buildRow(contract(), true, TODAY)).toMatchObject({ owedTxt: "—", owedSub: "None" });
  expect(buildRow(contract({ rent_discount: "30.000" }), true, TODAY)).toMatchObject({ netTxt: "370.000", discTxt: "After KD 30.000 discount", netAmt: "KD 370.000" });
  expect(buildRow(contract({ rent_discount: "30.000" }), false, TODAY)).toMatchObject({ discTxt: "بعد خصم 30.000 د.ك", netAmt: "370.000 د.ك" });
  // Older backend without the count: the amount shows, the count is left out.
  expect(buildRow(contract({ total_overdue_amount: 5, total_overdue_invoices: undefined }), true, TODAY).owedSub).toBe("");
});

test("long terms read in years and months", () => {
  const t = texts(true);
  expect(t.left(700)).toBe("1 year 11 months left");
  expect(t.since(20)).toBe("Since 20 days");
  expect(texts(false).left(40)).toBe("متبقٍ 40 يوماً");
});

test("filters, sorting, stats and footer totals", () => {
  const all = [
    contract({ id: 1, unit: { number: "2", property_fk: { id: 1, name: "B" } }, total_overdue_amount: 100, total_overdue_invoices: 1 }),
    contract({ id: 2, status: "BLOCKED", unit: { number: "1", property_fk: { id: 1, name: "B" } }, total_overdue_amount: 300, total_overdue_invoices: 3, flexible: true }),
    contract({ id: 3, status: "ENDED", unit: { number: "9", property_fk: { id: 2, name: "A" } } }),
    contract({ id: 4, end_date: "2026-11-20", unit: { number: "10", property_fk: { id: 2, name: "A" } } }),
  ].map((c) => buildRow(c, true, TODAY));
  const ids = (f) => filterRows(all, { ...EMPTY_FILTERS, ...f }, true).map((r) => r.id);
  expect(ids({})).toEqual([3, 4, 2, 1]); // property, then unit number
  expect(ids({ hSt: "blocked" })).toEqual([2]);
  expect(ids({ hPay: "flex" })).toEqual([2]);
  expect(ids({ hOw: "yes", hSort: "desc" })).toEqual([2, 1]);
  expect(ids({ prop: "2" })).toEqual([3, 4]);
  expect(ids({ qNo: "4" })).toEqual([4]);
  expect(ids({ qTen: "9787" })).toEqual([3, 4, 2, 1]);
  expect(ids({ tab: "ended" })).toEqual([3]);

  expect(buildStats(all, true)).toMatchObject({
    active: "3",
    activeU: "of 4 contracts",
    activeD: "1 expiring within 60 days",
    rent: "1,200.000",
    owed: "400.000",
    owedD: "4 invoices · 2 contracts",
    exp: "1",
  });
  expect(shownTotals(all.filter((r) => r.id !== 2))).toEqual({ rent: "800.000", owed: "100.000", rentN: 800, owedN: 100, owedC: "var(--error)" });
});
