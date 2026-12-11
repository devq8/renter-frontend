import { itemsLabel } from "./InvoiceList";

test("invoice count in the table footer, with the Arabic number forms", () => {
  expect(itemsLabel(1, true)).toBe("1 invoice");
  expect(itemsLabel(205, true)).toBe("205 invoices");
  expect(itemsLabel(1, false)).toBe("فاتورة واحدة");
  expect(itemsLabel(2, false)).toBe("فاتورتان");
  expect(itemsLabel(10, false)).toBe("10 فواتير");
  expect(itemsLabel(11, false)).toBe("11 فاتورة");
});
