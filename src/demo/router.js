// Answers the GET requests of src/utils/api/* from the demo fixtures, in the
// same shape the Django API returns, so components need no demo branches.
import dayjs from "dayjs";
import * as fx from "./fixtures";

export class DemoNotFound extends Error {}

const DEFAULT_PAGE_SIZE = 20;

function paginate(items, params, ctx) {
  const pageSize = Number(params.page_size) || DEFAULT_PAGE_SIZE;
  const page = Math.max(1, Number(params.page) || 1);
  const start = (page - 1) * pageSize;
  const pageUrl = (n) => {
    const qs = new URLSearchParams({ ...params, page: String(n) });
    return `${ctx.baseURL}/${ctx.path}?${qs.toString()}`;
  };
  return {
    count: items.length,
    next: start + pageSize < items.length ? pageUrl(page + 1) : null,
    previous: page > 1 ? pageUrl(page - 1) : null,
    results: items.slice(start, start + pageSize),
  };
}

const matches = (text, ...fields) => {
  if (!text) return true;
  const needle = String(text).toLowerCase();
  return fields.some((f) =>
    String(f ?? "")
      .toLowerCase()
      .includes(needle),
  );
};

const strip = ({ contractId, propertyId, rentAmount, invoiceIds, ...rest }) =>
  rest;

// Invoices matching the /api/invoices/ query params.
function filterInvoices(p) {
  return fx.invoices.filter(
    (inv) =>
      (!p.contract || inv.contractId === Number(p.contract)) &&
      (!p.tenant || inv.contract.tenant.user.id === Number(p.tenant)) &&
      (!p.status ||
        inv.invoice_status.toLowerCase() === String(p.status).toLowerCase()) &&
      (!p.property || inv.propertyId === Number(p.property)) &&
      (!p.invoice_type || inv.invoice_type === p.invoice_type) &&
      (!p.due_month || String(inv.due_date).slice(0, 7) === p.due_month) &&
      matches(
        p.search,
        inv.invoice_title,
        inv.invoice_title_ar,
        inv.contract.tenant.user.english_name,
        inv.contract.tenant.user.arabic_name,
        inv.contract.unit.property_fk.name,
        inv.contract.unit.property_fk.name_ar,
        inv.id,
      ),
  );
}

const money3 = (n) => (Math.round(n * 1000) / 1000).toFixed(3);
const ym = (d) => String(d).slice(0, 7);

// Same figures as the backend InvoiceSummaryView, from the fixtures.
function invoiceSummary(p) {
  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
  const todayIso = `${todayKey}-${String(today.getDate()).padStart(2, "0")}`;
  const all = fx.invoices;
  const state = (inv) => String(inv.invoice_status).toLowerCase();
  const payable = (inv) => Number(inv.payable_amount) || 0;
  const remaining = (inv) => Number(inv.remaining_amount) || 0;
  const paidOf = (inv) => Math.min(payable(inv), payable(inv) - remaining(inv));
  const sum = (list, f) => list.reduce((a, inv) => a + f(inv), 0);

  const overdue = all.filter((inv) => state(inv) === "overdue");
  const thisMonth = all.filter((inv) => !inv.cancelled && ym(inv.due_date) === todayKey);
  const upcomingAll = all.filter((inv) => state(inv) === "upcoming");
  const nextDue = upcomingAll.map((inv) => inv.due_date).sort()[0];
  const upcoming = nextDue ? upcomingAll.filter((inv) => ym(inv.due_date) === ym(nextDue)) : [];
  const year = all.filter(
    (inv) =>
      ["paid", "overdue"].includes(state(inv)) &&
      String(inv.due_date).slice(0, 4) === String(today.getFullYear()) &&
      inv.due_date <= todayIso,
  );
  const billed = sum(year, payable);

  const statuses = { all: all.length, upcoming: 0, overdue: 0, paid: 0, cancelled: 0 };
  all.forEach((inv) => {
    if (state(inv) in statuses) statuses[state(inv)] += 1;
  });
  const typeCounts = {};
  all.forEach((inv) => {
    typeCounts[inv.invoice_type] = (typeCounts[inv.invoice_type] || 0) + 1;
  });
  const props = {};
  all.forEach((inv) => {
    props[inv.propertyId] = inv.contract.unit.property_fk;
  });
  const filtered = filterInvoices(p);

  return {
    today: todayIso,
    overdue: {
      amount: money3(sum(overdue, remaining)),
      count: overdue.length,
      contracts: new Set(overdue.map((inv) => inv.contractId)).size,
    },
    collected: {
      month: todayKey,
      amount: money3(sum(thisMonth, paidOf)),
      paid: thisMonth.filter((inv) => state(inv) === "paid").length,
      total: thisMonth.length,
    },
    upcoming: { month: nextDue ? ym(nextDue) : null, amount: money3(sum(upcoming, remaining)), count: upcoming.length },
    rate: { year: today.getFullYear(), pct: billed > 0 ? Math.round((sum(year, paidOf) / billed) * 100) : null },
    statuses,
    types: Object.entries(typeCounts)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ name, name_ar: fx.invoiceTypeAr(name), count })),
    months: [...new Set(all.map((inv) => ym(inv.due_date)))].sort().reverse(),
    properties: Object.entries(props)
      .map(([id, prop]) => ({ id: Number(id), name: prop.name, name_ar: prop.name_ar }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    filtered: { count: filtered.length, amount: money3(sum(filtered, payable)) },
  };
}

function findOr404(list, predicate) {
  const item = list.find(predicate);
  if (!item) throw new DemoNotFound();
  return item;
}

const invoicesOfPayment = (payment) =>
  fx.invoices.filter((inv) => payment.invoiceIds.includes(inv.id)).map(strip);

function paymentWithInvoices(payment) {
  return { ...strip(payment), invoices: invoicesOfPayment(payment) };
}

// A payment as the web Payments page receives it (AllPaymentSerializer with
// PaymentListInvoiceSerializer invoices).
function paymentForPage(payment) {
  const invoices = fx.invoices
    .filter((inv) => payment.invoiceIds.includes(inv.id))
    .map((inv) => {
      const c = fx.contracts.find((x) => x.id === inv.contractId) || {};
      const user = c.tenant?.user || {};
      const unit = c.unit || {};
      const prop = unit.property_fk || {};
      return {
        id: inv.id,
        invoice_title: inv.invoice_title,
        invoice_title_ar: inv.invoice_title_ar || "",
        invoice_type: inv.invoice_type,
        invoice_type_ar: inv.invoice_type_ar || "",
        invoice_amount: inv.invoice_amount,
        discount_value: inv.discount_value,
        payable_amount: inv.payable_amount,
        due_date: inv.due_date,
        contract: {
          id: c.id,
          tenant: {
            english_name: user.english_name || "",
            arabic_name: user.arabic_name || "",
            mobile: user.mobile || "",
            unique_payment_identifier: c.tenant?.unique_payment_identifier || "",
          },
          unit: {
            id: unit.id,
            number: unit.number,
            unit_type: unit.unit_type?.name || "",
            unit_type_ar: unit.unit_type?.name_ar || "",
            property: { id: prop.id, name: prop.name, name_ar: prop.name_ar || "" },
          },
        },
      };
    });
  return { ...strip(payment), gateway: "myfatoorah", notification_sent: true, invoices };
}

const PAY_STATUS = { paid: ["captured"] };

function inPayRange(iso, range) {
  if (!range) return true;
  const d = dayjs(iso);
  const now = dayjs();
  if (range === "month") return d.isSame(now, "month");
  if (range === "d7") return !d.isBefore(now.startOf("day").subtract(6, "day"));
  if (range === "last") return d.isSame(now.subtract(1, "month"), "month");
  return true;
}

// ?property / ?unit (ids): a payment with an invoice of it.
const inPlace = (pay, p) =>
  (!p.property && !p.unit) ||
  pay.invoices.some(
    (i) => (!p.property || String(i.contract?.unit?.property?.id) === String(p.property)) && (!p.unit || String(i.contract?.unit?.id) === String(p.unit)),
  );

// The summary's `properties`: the properties and units payments are for.
function paymentPlaces() {
  const props = new Map();
  fx.payments.map(paymentForPage).forEach((pay) =>
    pay.invoices.forEach(({ contract }) => {
      const u = contract?.unit;
      if (!u?.property) return;
      if (!props.has(u.property.id)) props.set(u.property.id, { id: u.property.id, name: u.property.name, name_ar: u.property.name_ar, units: new Map() });
      props.get(u.property.id).units.set(u.id, { id: u.id, number: u.number, number_ar: u.number_ar || "", type: u.unit_type, type_ar: u.unit_type_ar });
    }),
  );
  return [...props.values()]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((x) => ({ ...x, units: [...x.units.values()].sort((a, b) => String(a.number).localeCompare(String(b.number), undefined, { numeric: true })) }));
}

// Transfers with ?property / ?unit: only those carrying its payments, with its part.
function placedTransfers(p) {
  return demoTransfers()
    .map((t) => {
      if (!p.property && !p.unit) return { ...t, total: t.amount };
      const mine = t.items.filter((pay) => inPlace(paymentForPage(pay), p));
      return { ...t, items: mine, payments: mine.length, total: t.amount, amount: mine.reduce((a, x) => a + Number(x.payment_amount), 0).toFixed(3) };
    })
    .filter((t) => t.payments > 0);
}

const invoiceTenant = (id) => fx.invoices.find((i) => i.id === id)?.contract.tenant.user.id;

function filterPayments(p) {
  const mine = (raw) => !p.tenant || raw.invoiceIds.some((id) => invoiceTenant(id) === Number(p.tenant));
  const list = fx.payments.filter(mine).map(paymentForPage).filter((pay) => {
    const t = pay.invoices[0]?.contract || {};
    return (
      (!p.status || (PAY_STATUS[p.status] || [p.status]).includes(pay.payment_status)) &&
      (!p.payment_method || pay.payment_method === p.payment_method) &&
      (!p.id || String(pay.id) === String(p.id)) &&
      (!p.no || String(pay.id).includes(p.no)) &&
      (!p.invoice || pay.invoices.some((i) => String(i.id).includes(p.invoice))) &&
      matches(p.who, t.tenant?.english_name, t.tenant?.arabic_name, t.unit?.number, t.unit?.property?.name, t.unit?.property?.name_ar) &&
      inPlace(pay, p) &&
      matches(p.search, pay.reference_token, pay.reference_id, pay.id, t.tenant?.english_name, t.tenant?.arabic_name, t.tenant?.mobile) &&
      inPayRange(pay.payment_date, p.range)
    );
  });
  return p.ordering === "payment_date" ? list.reverse() : list;
}

// Demo bank account and weekly transfers of the captured online payments.
const DEMO_ACCOUNT = {
  supplier_code: 1,
  holder: "", // empty, so pages show `owner` in the page's language
  owner: { en: fx.company.legal_name, ar: fx.company.legal_name_ar },
  bank: { en: fx.banks[0].name, ar: fx.banks[0].name_ar },
  iban_last4: "0001",
  iban_masked: "KW00 •••• •••• 0001",
  since: "2025-03-02",
  status: "verified",
  properties: [],
};

function demoTransfers() {
  const online = fx.payments.filter((pay) => pay.payment_status === "captured" && pay.payment_method !== "CASH");
  const weeks = new Map();
  online.forEach((pay) => {
    const monday = dayjs(pay.payment_date).startOf("week").add(8, "day");
    if (monday.isAfter(dayjs())) return; // not transferred yet
    const key = monday.format("YYYY-MM-DD");
    if (!weeks.has(key)) weeks.set(key, []);
    weeks.get(key).push(pay);
  });
  return [...weeks.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([date, items], i) => ({
      id: i + 1,
      reference: `${date.slice(0, 4)}${String(900 - i).padStart(6, "0")}`,
      date,
      amount: items.reduce((a, x) => a + Number(x.payment_amount), 0).toFixed(3),
      payments: items.length,
      complete: true,
      account: DEMO_ACCOUNT,
      items,
    }));
}

function paymentSummary() {
  const now = dayjs();
  const paid = fx.payments.filter((pay) => pay.payment_status === "captured");
  const sum = (xs) => xs.reduce((a, x) => a + Number(x.payment_amount), 0);
  const month = paid.filter((pay) => dayjs(pay.payment_date).isSame(now, "month"));
  const prevStart = now.subtract(1, "month").startOf("month");
  const prevEnd = prevStart.add(now.diff(now.startOf("month")), "ms");
  const prev = paid.filter((pay) => !dayjs(pay.payment_date).isBefore(prevStart) && dayjs(pay.payment_date).isBefore(prevEnd));
  const overdue = filterInvoices({ status: "overdue" });
  const amount = sum(month);
  const before = sum(prev);
  return {
    today: now.format("YYYY-MM-DD"),
    collected: {
      month: now.format("YYYY-MM"),
      amount: amount.toFixed(3),
      count: month.length,
      previous: before.toFixed(3),
      change_pct: before > 0 ? Math.round(((amount - before) / before) * 1000) / 10 : null,
    },
    overdue: { amount: overdue.reduce((a, i) => a + Number(i.remaining_amount || 0), 0).toFixed(3), count: overdue.length },
    to_transfer: { amount: "0.000", count: 0 },
    transferred: (() => {
      const month = demoTransfers().filter((t) => dayjs(t.date).isSame(now, "month"));
      return {
        amount: month.reduce((a, t) => a + Number(t.amount), 0).toFixed(3),
        transfers: month.length,
        payments: month.reduce((a, t) => a + t.payments, 0),
      };
    })(),
    total: fx.payments.length,
    properties: paymentPlaces(),
  };
}

function tenantByUpi(upi) {
  return findOr404(fx.tenants, (t) => t.unique_payment_identifier === upi);
}

// The unit as the checkout and payment serializers send it (BasicUnitSerializer).
const checkoutUnit = (c) => ({
  number: c.unit.number,
  floor_name: c.unit.floor_name,
  floor_name_ar: c.unit.floor_name_ar,
  unit_type: c.unit.unit_type,
  property_fk: {
    name: c.unit.property_fk.name,
    name_ar: c.unit.property_fk.name_ar,
    area: c.unit.property_fk.area,
  },
});

function checkoutDetails(upi) {
  const tenant = tenantByUpi(upi);
  const own = fx.contracts.filter(
    (c) => c.tenant.user.id === tenant.user.id && c.status !== "EXPIRED",
  );
  const blocked = own.some((c) => c.status === "BLOCKED");
  return {
    is_blocked: blocked,
    // Demo data has one company.
    blocked_company_ids: blocked ? [1] : [],
    blocked_message:
      "This is sample data: the contract is blocked for late payment.",
    blocked_message_ar: "بيانات تجريبية: العقد موقوف بسبب التأخر في السداد.",
    gateway_config: { myfatoorah_enabled: false },
    tenant: { user: tenant.user, cid: tenant.cid || "" },
    contracts: own.map((c) => ({
      id: c.id,
      flexible: c.flexible,
      status: c.status,
      rent: c.rent,
      start_date: c.start_date,
      total_pending_amount: c.total_pending_amount,
      company_id: 1,
      company_name: fx.company.legal_name,
      company_name_ar: fx.company.legal_name_ar,
      unit: checkoutUnit(c),
      invoices: fx.invoices
        .filter(
          (inv) =>
            inv.contractId === c.id &&
            !["Paid", "Cancelled"].includes(inv.invoice_status),
        )
        .map(strip),
    })),
  };
}

// A payment as PaymentsListSerializer / SimplePaymentSerializer send it:
// its invoices grouped under their contracts.
function paymentForTenant(payment) {
  const invs = fx.invoices.filter((inv) => payment.invoiceIds.includes(inv.id));
  const byContract = new Map();
  invs.forEach((inv) => {
    const c = fx.contracts.find((x) => x.id === inv.contractId);
    if (!c) return;
    if (!byContract.has(c.id)) {
      byContract.set(c.id, {
        id: c.id,
        status: c.status,
        rent: c.rent,
        unit: checkoutUnit(c),
        invoices: [],
      });
    }
    byContract.get(c.id).invoices.push({
      ...strip(inv),
      amount_allocated: inv.payable_amount,
    });
  });
  const first = invs[0];
  return {
    ...strip(payment),
    unique_payment_identifier: first
      ? first.contract.tenant.unique_payment_identifier
      : "",
    tenant_name: first ? first.contract.tenant.user.english_name : "",
    tenant_name_ar: first ? first.contract.tenant.user.arabic_name : "",
    contracts: [...byContract.values()],
  };
}

const INVOICE_STATE = { Paid: "paid", Overdue: "overdue", Cancelled: "cancelled" };
const stateOf = (inv) => INVOICE_STATE[inv.invoice_status] || "upcoming";
const paymentOf = (inv) =>
  fx.payments.find((pay) => pay.invoiceIds.includes(inv.id)) || null;

// One invoice as the Invoice details page gets it (backend rentals/invoice_page.py).
function invoicePage(inv) {
  const c = inv.contract;
  const unit = c.unit;
  const type = unit.unit_type;
  const prop = fx.properties.find((p) => p.id === unit.property_fk.id);
  const tenant = fx.tenants.find((t) => t.user.id === c.tenant.user.id);
  const user = tenant.user;
  const state = stateOf(inv);
  const open = state === "overdue" || state === "upcoming";
  const pay = paymentOf(inv);

  const line = (i) => {
    const u = i.contract.unit;
    return {
      id: i.id,
      title: i.invoice_title,
      title_ar: i.invoice_title_ar,
      type: i.invoice_type,
      type_ar: i.invoice_type_ar,
      date: i.invoice_date,
      from: i.from_date,
      to: i.to_date,
      due: i.due_date,
      amount: i.payable_amount,
      description: i.description,
      description_ar: i.description_ar,
      contract: i.contractId,
      place: {
        property: u.property_fk.name,
        property_ar: u.property_fk.name_ar,
        unit: u.number,
        unit_type: u.unit_type.name,
        unit_type_ar: u.unit_type.name_ar,
      },
    };
  };
  const recent = fx.invoices
    .filter((i) => i.contract.tenant.user.id === user.id && i.id !== inv.id)
    .slice(0, 10)
    .map((i) => {
      const p = paymentOf(i);
      return {
        ...line(i),
        status: stateOf(i),
        paid_on: p ? p.payment_date : null,
        method: p ? p.payment_method : "",
      };
    });

  const events = [
    { type: "created", at: `${inv.invoice_date}T07:00:00Z`, actor: null },
  ];
  if (pay)
    events.push({ type: "paid", at: pay.payment_date, actor: null, payment: pay.id, method: pay.payment_method });
  if (state === "overdue")
    events.push({ type: "overdue", at: dayjs(inv.due_date).add(1, "day").toISOString(), actor: null });

  return {
    invoice: {
      ...line(inv),
      amount: inv.invoice_amount,
      discount: inv.discount_value,
      payable: inv.payable_amount,
      paid: money3(Number(inv.amount_allocated)),
      remaining: inv.remaining_amount,
      status: state,
      cancelled_at: null,
      cancelled_by: null,
    },
    contract: {
      id: c.id,
      status: c.status,
      start: c.start_date,
      end: c.end_date,
      rent: c.rent,
      deposit: c.deposit_amount,
      notify: c.notification_method,
      notify_mobile: c.notification_mobile,
      notify_email: c.notification_email,
      property: { id: prop.id, en: prop.name, ar: prop.name_ar, address: prop.address, address_ar: prop.address_ar },
      unit: { number: unit.number, type: type.name, type_ar: type.name_ar, floor: unit.floor_name, floor_ar: unit.floor_name_ar },
      overdue: c.total_overdue_amount,
      overdue_count: c.total_overdue_invoices,
    },
    tenant: {
      id: user.id,
      en: user.english_name,
      ar: user.arabic_name,
      mobile: user.mobile,
      email: user.email,
      cid: tenant.cid,
      nationality: "KW",
      upi: tenant.unique_payment_identifier,
      avg_pay_day: null,
    },
    payment: pay && {
      id: pay.id,
      date: pay.payment_date,
      status: pay.payment_status,
      method: pay.payment_method,
      gateway: pay.payment_method === "CASH" ? "" : "myfatoorah",
      amount: pay.payment_amount,
      share: inv.amount_allocated,
      reference_id: pay.reference_id,
      reference_token: pay.reference_token,
      others: [],
    },
    attempts: [],
    documents: [],
    recent,
    events,
    last_reminder: null,
    can: {
      edit: open,
      cancel: open,
      reactivate: state === "cancelled",
      remind: open,
      lock: state === "paid" ? "paid" : null,
      mine: true,
    },
  };
}

// A meter as the Meters page gets it (backend meters/overview.py meter_json).
function meterRow(mt) {
  const water = mt.get_meter_type_display === "Water";
  const gal = mt.get_water_unit_display === "Imperial Gallon";
  const c = fx.contracts.find((x) => x.id === mt.contract);
  const prop = fx.properties.find((p) => p.name === mt.property_fk) || {};
  return {
    id: mt.id,
    number: mt.meter_number,
    type: water ? "water" : "electric",
    water_unit: water ? (gal ? "imperial_gallon" : "cubic_meter") : null,
    unit: water ? (gal ? { en: "gal", ar: "غالون" } : { en: "m³", ar: "م³" }) : { en: "kWh", ar: "ك.و.س" },
    property: { id: prop.id ?? null, en: mt.property_fk, ar: prop.name_ar },
    created_at: mt.last_reading_date,
    initial: { value: 0, date: null },
    last: { value: Number(mt.last_reading), date: mt.last_reading_date, usage: null },
    avg_per_day: null,
    readings_count: 1,
    share_total: c ? 100 : 0,
    links: c ? [{ id: mt.id, percentage: 100, contract: { id: c.id, status: c.status, running: c.status !== "EXPIRED", unit: { id: c.unit.id, number: c.unit.number, type: c.unit.unit_type.name, type_ar: c.unit.unit_type.name_ar }, tenant: { en: c.tenant.user.english_name, ar: c.tenant.user.arabic_name } } }] : [],
    can_delete: false,
  };
}

// A tenant with the Tenants page figures (backend rentals/tenant_overview.py).
function tenantRow(t) {
  const today = new Date().toISOString().slice(0, 10);
  const mine = fx.contracts.filter((c) => c.tenant.user.id === t.user.id);
  const running = mine.filter((c) => ["ACTIVE", "BLOCKED"].includes(c.status));
  const open = fx.invoices.filter((i) => i.contract.tenant.user.id === t.user.id && !i.cancelled && i.invoice_status !== "Paid" && String(i.due_date) <= today);
  const sum = (list, f) => list.reduce((a, x) => a + (Number(f(x)) || 0), 0);
  const due = sum(open, (i) => i.remaining_amount);
  const starts = mine.map((c) => c.start_date).filter(Boolean).sort();
  return {
    ...t,
    nationality: t.nationality || "KW",
    amount_due: money3(due),
    all_contracts: mine.length,
    active_contracts: running.length,
    figures: {
      contracts: mine.length,
      active: running.length,
      rent: money3(sum(running, (c) => c.rent)),
      due: money3(due),
      overdue: money3(sum(open.filter((i) => i.invoice_status === "Overdue"), (i) => i.remaining_amount)),
      since: starts[0] || null,
      status: running.length ? "active" : "inactive",
      last_reminder: null,
    },
    companies: [],
    verified: { mobile: true, email: false },
    is_company: !!t.user.company_name_en,
    linked_companies: 1,
  };
}

// Lookup lists: ?language=ar puts the Arabic in `name`, as the backend does.
const named = (list, p) =>
  p.language === "ar" ? list.map((x) => ({ ...x, name: x.name_ar })) : list;

// [pattern, handler(match, params, ctx)]. First match wins, so specific paths
// come before their catch-all neighbours.
const routes = [
  // Contracts
  [/^api\/contracts\/$/, (m, p, ctx) => paginate(fx.contracts.filter((c) => !p.tenant || c.tenant.user.id === Number(p.tenant)), p, ctx)],
  [
    /^api\/contracts\/(\d+)\/$/,
    (m) => findOr404(fx.contracts, (c) => c.id === Number(m[1])),
  ],
  // The New invoice modal's rent-month picker (rentals/rent_months.py).
  [
    /^api\/contracts\/(\d+)\/rent-months\/$/,
    (m) => {
      const c = findOr404(fx.contracts, (x) => x.id === Number(m[1]));
      const taken = fx.invoices
        .filter((inv) => inv.contractId === c.id && inv.invoice_type === "Rent" && !inv.cancelled)
        .map((inv) => inv.from_date.slice(0, 7));
      return {
        contract: c.id,
        first: c.first_payment_date.slice(0, 7),
        last: c.end_date.slice(0, 7),
        taken: [...new Set(taken)].sort(),
        rent: Number(c.rent).toFixed(3),
        due_day: 5,
      };
    },
  ],

  // Dashboard
  [
    /^api\/dashboard\/last_collections\/$/,
    (m, p, ctx) => paginate(fx.lastCollections, p, ctx),
  ],
  [
    /^api\/dashboard\/expiring_contracts\/$/,
    (m, p, ctx) => paginate(fx.expiringContracts(Number(p.days) || 30), p, ctx),
  ],
  [
    /^api\/dashboard\/overdue_invoices\/$/,
    (m, p, ctx) => paginate(filterInvoices({ ...p, status: "overdue" }).map(strip), p, ctx),
  ],
  [
    /^api\/dashboard\/last_invoices\/$/,
    (m, p, ctx) => paginate(fx.invoices.slice(0, 10).map(strip), p, ctx),
  ],

  // Invoices
  [
    /^api\/invoices\/$/,
    (m, p, ctx) => paginate(filterInvoices(p).map(strip), p, ctx),
  ],
  [/^api\/invoices\/summary\/$/, (m, p) => invoiceSummary(p)],
  [/^api\/invoices\/(\d+)\/page\/$/, (m) => invoicePage(findOr404(fx.invoices, (inv) => inv.id === Number(m[1])))],
  [
    /^api\/invoices\/(\d+)\/$/,
    (m) => strip(findOr404(fx.invoices, (inv) => inv.id === Number(m[1]))),
  ],

  // Settings
  [/^api\/late-payment-policy\/$/, () => fx.latePaymentPolicy],

  // Meters
  [/^api\/meters\/all\/$/, () => ({ results: fx.meters.map(meterRow), can_edit: true })],
  [/^api\/meters\/options\/$/, () => ({ properties: fx.properties.map((p) => ({ id: p.id, en: p.name, ar: p.name_ar, contracts: [] })) })],
  [/^api\/meters\/(\d+)\/$/, (m) => ({ ...meterRow(findOr404(fx.meters, (mt) => mt.id === Number(m[1]))), readings: [], invoices: [], can_edit: true })],
  [
    /^api\/meters\/list\/$/,
    (m, p, ctx) => {
      const list = fx.meters.filter(
        (mt) =>
          (!p.contract ||
            (p.contract === "not_null"
              ? mt.contract !== null
              : mt.contract === Number(p.contract))) &&
          matches(p.search, mt.meter_number, mt.property_fk, fx.properties.find((x) => x.name === mt.property_fk)?.name_ar),
      );
      return paginate(list, p, ctx);
    },
  ],
  [
    /^api\/meters\/list\/(\d+)\/$/,
    (m) => findOr404(fx.meters, (mt) => mt.contract === Number(m[1])),
  ],

  // Payments
  [/^api\/payments\/all\/$/, (m, p, ctx) => paginate(filterPayments(p), p, ctx)],
  [/^api\/payments\/summary\/$/, () => paymentSummary()],
  [/^api\/payments\/transfers\/$/, (m, p, ctx) => paginate(placedTransfers(p).map(({ items, ...t }) => t), p, ctx)],
  [
    /^api\/payments\/transfers\/(\d+)\/$/,
    (m, p) => {
      const t = findOr404(placedTransfers(p), (x) => x.id === Number(m[1]));
      const pays = t.items.map((pay) => paymentForPage(pay));
      const dates = pays.map((x) => x.payment_date).sort();
      return {
        ...t,
        items: pays.map((pay) => ({ mf_invoice_id: String(pay.id), amount: pay.payment_amount, payment: pay })),
        period: { from: dates[0]?.slice(0, 10) || null, to: dates[dates.length - 1]?.slice(0, 10) || null },
      };
    },
  ],
  [/^api\/payments\/bank-accounts\/$/, () => ({ results: [DEMO_ACCOUNT] })],
  [
    /^api\/payments\/$/,
    (m, p) => {
      const tenant = tenantByUpi(p.uid);
      const ownInvoiceIds = new Set(
        fx.invoices
          .filter(
            (inv) =>
              inv.contract.tenant.user.id === tenant.user.id,
          )
          .map((inv) => inv.id),
      );
      return {
        tenant: { user: tenant.user },
        payments: fx.payments
          .filter((pay) => pay.invoiceIds.some((id) => ownInvoiceIds.has(id)))
          .map(paymentForTenant),
      };
    },
  ],
  [
    /^api\/checkout\/receipt\/(\d+)\/$/,
    (m) =>
      paymentWithInvoices(
        findOr404(fx.payments, (pay) => pay.id === Number(m[1])),
      ),
  ],
  [
    // Receipt by payment id (the gateway's encrypted `data` has no demo form).
    /^api\/checkout\/response\/$/,
    (m, p) => {
      if (!p.payment_id) throw new DemoNotFound();
      const pay = findOr404(fx.payments, (x) => x.id === Number(p.payment_id));
      const out = paymentForTenant(pay);
      if (p.uid && out.unique_payment_identifier !== p.uid) throw new DemoNotFound();
      return { status: true, code: 1, message: "Transaction Success", payment: out };
    },
  ],
  [
    /^api\/checkout\/([^/]+)\/$/,
    (m) => checkoutDetails(decodeURIComponent(m[1])),
  ],

  // Properties & units
  [/^api\/properties\/$/, (m, p, ctx) => paginate(fx.properties, p, ctx)],
  [
    /^api\/properties\/(\d+)\/$/,
    (m) => {
      const overview = fx.propertyOverview(Number(m[1]));
      if (!overview) throw new DemoNotFound();
      return overview;
    },
  ],
  [
    /^api\/units\/details\/(\d+)\/$/,
    (m) => strip(findOr404(fx.units, (u) => u.id === Number(m[1]))),
  ],
  [
    /^api\/units\/(\d+)\/$/,
    (m, p, ctx) =>
      paginate(
        fx.units.filter((u) => u.property_fk.id === Number(m[1])).map(strip),
        p,
        ctx,
      ),
  ],
  [
    /^api\/units\/$/,
    (m, p, ctx) => {
      const wantVacant =
        p.vacant === undefined || p.vacant === ""
          ? null
          : String(p.vacant) === "true";
      const list = fx.units.filter(
        (u) => wantVacant === null || u.vacant === wantVacant,
      );
      return paginate(list.map(strip), p, ctx);
    },
  ],

  // Tenants
  [/^api\/tenants\/$/, (m, p, ctx) => paginate(fx.tenants.map(tenantRow), p, ctx)],
  [/^api\/tenants\/(\d+)\/documents\/$/, () => ({ results: [] })],
  [
    /^api\/tenants\/(\d+)\/$/,
    (m) => ({ ...tenantRow(findOr404(fx.tenants, (t) => t.user.id === Number(m[1]))), documents: 0 }),
  ],

  // Companies, owners and lookups
  [/^api\/managers\/$/, (m, p, ctx) => paginate([fx.company], p, ctx)],
  [/^api\/managers\/([^/]+)\/$/, () => fx.company],
  [/^api\/owners\/$/, (m, p, ctx) => paginate(fx.owners, p, ctx)],
  [/^api\/banks\/$/, (m, p) => named(fx.banks, p)],
  [/^api\/areas\/$/, (m, p) => named(fx.areas, p)],
  [/^api\/floors\/$/, (m, p) => named(fx.floors, p)],
  [/^api\/unit_types\/$/, (m, p) => named(fx.unitTypes, p)],
  [
    /^api\/invoice_types\/$/,
    (m, p) => named(fx.invoiceTypes, p).map((t, i) => ({ value: fx.invoiceTypes[i].name, label: t.name })),
  ],
  [/^api\/invoices\/types\/$/, () => fx.invoiceTypes],
];

// Returns the response body for a GET, or throws DemoNotFound.
export function resolveDemoGet(path, params, baseURL) {
  const normalized = path.replace(/^\/+/, "").replace(/\/?$/, "/");
  const ctx = { path: normalized, baseURL };
  for (const [pattern, handler] of routes) {
    const m = normalized.match(pattern);
    if (m) return handler(m, params, ctx);
  }
  // Anything the demo doesn't know about is empty, never a real request.
  return { count: 0, next: null, previous: null, results: [] };
}
