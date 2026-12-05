// Sample data shown to demo accounts (a company still pending approval).
// Every record here is fictional. Shapes mirror the real DRF responses
// (see src/utils/api/*) so the existing components render them unchanged.
// Dates are relative to today so the demo always looks current.
import dayjs from "dayjs";

const D = "YYYY-MM-DD";
const today = dayjs();
const money = (n) => Number(n).toFixed(3);

// Small deterministic PRNG so the demo looks the same on every visit.
let seed = 7;
const rand = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
const pick = (list) => list[Math.floor(rand() * list.length)];

// ---------- Lookups ----------
export const areas = [
  { id: 1, name: "Salmiya" },
  { id: 2, name: "Hawalli" },
  { id: 3, name: "Jabriya" },
  { id: 4, name: "Salwa" },
];

export const banks = [
  { id: 1, name: "Sample Bank of Kuwait" },
  { id: 2, name: "Demo Commercial Bank" },
];

export const floors = [
  { id: 1, name: "Ground", short_name: "G" },
  { id: 2, name: "First", short_name: "1" },
  { id: 3, name: "Second", short_name: "2" },
  { id: 4, name: "Third", short_name: "3" },
];

export const unitTypes = [
  { id: 1, name: "Apartment" },
  { id: 2, name: "Studio" },
  { id: 3, name: "Shop" },
  { id: 4, name: "Office" },
];

export const invoiceTypes = [
  "Rent",
  "Water Consumption",
  "Electricity Consumption",
  "Internet",
  "Insurance",
  "Admin",
  "Maintenance",
  "Legal",
].map((t) => ({ value: t, label: t }));

export const company = {
  id: 1,
  UID: "demo-company",
  legal_name: "Demo Real Estate Co.",
  address: "Salmiya, Block 10",
  image: null,
  user: { id: 1, english_name: "Demo Manager", arabic_name: "مدير تجريبي" },
};

export const owners = [
  { id: 1, user: { id: 2, english_name: "Sample Holdings" } },
  { id: 2, user: { id: 3, english_name: "Example Family Trust" } },
];

export const latePaymentPolicy = {
  auto_block_enabled: true,
  auto_block_day: 10,
  uses_default: false,
  default: { auto_block_enabled: false, auto_block_day: 15 },
};

// ---------- Properties & units ----------
const propertySeeds = [
  {
    name: "Sample Tower",
    areaId: 1,
    address: "Block 10, Street 5, Building 12",
    owner: 0,
    units: 8,
    rent: [350, 420, 480],
  },
  {
    name: "Demo Residence",
    areaId: 2,
    address: "Block 3, Street 14, Building 7",
    owner: 1,
    units: 6,
    rent: [300, 340, 380],
  },
  {
    name: "Example Plaza",
    areaId: 3,
    address: "Block 1, Street 2, Building 30",
    owner: 0,
    units: 5,
    rent: [550, 650, 800],
  },
];

const areaOf = (id) => areas.find((a) => a.id === id);

export const properties = propertySeeds.map((p, i) => ({
  id: i + 1,
  name: p.name,
  area: areaOf(p.areaId),
  address: p.address,
  PACI: String(18000000 + i * 1371),
  manager: [company.id],
  owner: [owners[p.owner].id],
  owner_name: [owners[p.owner].user.english_name],
  bank_name: banks[i % banks.length],
  beneficiary: owners[p.owner].user.english_name,
  IBAN: `KW00DEMO000000000000000000${i + 1}`,
}));

let unitId = 0;
export const units = [];
propertySeeds.forEach((p, pi) => {
  for (let u = 0; u < p.units; u += 1) {
    unitId += 1;
    const floor = floors[Math.min(Math.floor(u / 2), floors.length - 1)];
    const type =
      pi === 2 ? unitTypes[u < 2 ? 2 : 3] : unitTypes[u % 4 === 3 ? 1 : 0];
    units.push({
      id: unitId,
      number: String((floor.id - 1) * 100 + (u % 2) + 1),
      floor,
      unit_type: type,
      area: 60 + Math.round(rand() * 90),
      property_fk: { id: pi + 1, name: p.name, area: areaOf(p.areaId).name },
      rentAmount: p.rent[u % p.rent.length],
      vacant: true,
    });
  }
});

// ---------- Tenants ----------
const tenantNames = [
  ["Sample Tenant One", "مستأجر تجريبي ١"],
  ["Sample Tenant Two", "مستأجر تجريبي ٢"],
  ["Demo Trading Co.", "شركة تجريبية للتجارة"],
  ["Sample Tenant Four", "مستأجر تجريبي ٤"],
  ["Sample Tenant Five", "مستأجر تجريبي ٥"],
  ["Example Clinic", "عيادة تجريبية"],
  ["Sample Tenant Seven", "مستأجر تجريبي ٧"],
  ["Sample Tenant Eight", "مستأجر تجريبي ٨"],
  ["Demo Café", "مقهى تجريبي"],
  ["Sample Tenant Ten", "مستأجر تجريبي ١٠"],
  ["Sample Tenant Eleven", "مستأجر تجريبي ١١"],
  ["Sample Tenant Twelve", "مستأجر تجريبي ١٢"],
];

export const tenants = tenantNames.map(([en, ar], i) => ({
  cid: String(280010100000 + i * 7919),
  address: `Block ${i + 1}, Street ${((i * 3) % 20) + 1}`,
  sponsor: "",
  paci: String(30000000 + i * 211),
  amount_due: 0,
  unique_payment_identifier: `demo-tenant-${i + 1}`,
  manager: {
    legal_name: company.legal_name,
    user: { english_name: company.user.english_name },
  },
  user: {
    id: 101 + i,
    english_name: en,
    arabic_name: ar,
    email: `tenant${i + 1}@example.com`,
    mobile: String(55500100 + i * 37),
    is_active: true,
    company_name_en: "",
    company_name_ar: "",
  },
}));

// ---------- Contracts ----------
// 14 occupied units get an active contract; unit 5 is blocked for late payment.
// Two vacant units keep an expired contract in the history.
const occupiedUnitIds = [1, 2, 3, 4, 5, 6, 9, 10, 11, 12, 14, 15, 16, 18];
const expiredUnitIds = [7, 13];

export const contracts = [];
const contractUnit = (unit) => ({
  id: unit.id,
  number: unit.number,
  floor: unit.floor.name, // contracts and invoices serialize floor as a string
  unit_type: { name: unit.unit_type.name },
  property_fk: unit.property_fk,
});

function makeContract(unit, tenant, start, end, status) {
  const id = contracts.length + 1;
  const contract = {
    id,
    status,
    flexible: false,
    start_date: start.format(D),
    end_date: end.format(D),
    first_payment_date: start.format(D),
    days_to_expire: Math.max(0, end.diff(today, "day")),
    rent: money(unit.rentAmount),
    total_pending_amount: 0,
    notification_method: id % 3 === 0 ? "eml" : "wap",
    get_notification_method_display: id % 3 === 0 ? "Email" : "WhatsApp",
    notification_mobile: tenant.user.mobile,
    notification_email: tenant.user.email,
    tenant: {
      unique_payment_identifier: tenant.unique_payment_identifier,
      user: { ...tenant.user },
    },
    unit: contractUnit(unit),
  };
  contracts.push(contract);
  return contract;
}

occupiedUnitIds.forEach((uid, i) => {
  const unit = units.find((u) => u.id === uid);
  const tenant = tenants[i % tenants.length];
  const start = today.subtract(6 + (i % 10), "month").startOf("month");
  const end =
    i === 3
      ? today.add(20, "day")
      : start
          .add(1, "year")
          .subtract(1, "day")
          .add(i % 4 === 0 ? 1 : 0, "year");
  const status = uid === 5 ? "BLOCKED" : "ACTIVE";
  makeContract(unit, tenant, start, end, status);
  unit.vacant = false;
});

expiredUnitIds.forEach((uid, i) => {
  const unit = units.find((u) => u.id === uid);
  const tenant = tenants[(i + 5) % tenants.length];
  const end = today.subtract(2 + i, "month").endOf("month");
  makeContract(
    unit,
    tenant,
    end.subtract(1, "year").add(1, "day"),
    end,
    "EXPIRED",
  );
});

// ---------- Invoices & payments ----------
export const invoices = [];
export const payments = [];
const methods = ["KNET", "KNET", "KNET", "CREDITCARD", "APPLE_PAY", "CASH"];

const invoiceContract = (c) => ({
  id: c.id,
  tenant: {
    unique_payment_identifier: c.tenant.unique_payment_identifier,
    user: { english_name: c.tenant.user.english_name },
  },
  unit: {
    number: c.unit.number,
    floor: c.unit.floor,
    property_fk: { name: c.unit.property_fk.name },
  },
});

// Arabic invoice titles, as the backend now sends them.
const AR_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const TYPE_AR = { Rent: "إيجار", Water: "مياه", Electricity: "كهرباء" };

function addInvoice(
  contract,
  monthStart,
  type,
  amount,
  paid,
  cancelled = false,
) {
  const id = 1000 + invoices.length + 1;
  const due = monthStart.add(4, "day");
  let status;
  if (cancelled) status = "Cancelled";
  else if (paid) status = "Paid";
  else if (due.isAfter(today, "day")) status = "Upcoming";
  else status = "Overdue";

  const label = monthStart.format("MMM YYYY");
  const invoice = {
    id,
    invoice_type: type,
    invoice_title: type === "Rent" ? `Rent ${label}` : `${type} ${label}`,
    invoice_title_ar: `${type === "Rent" ? "إيجار شهر" : TYPE_AR[type] || type} ${AR_MONTHS[monthStart.month()]} ${monthStart.year()}`,
    invoice_type_ar: TYPE_AR[type] || "",
    invoice_date: monthStart.format(D),
    from_date: monthStart.format(D),
    to_date: monthStart.endOf("month").format(D),
    due_date: due.format(D),
    invoice_amount: money(amount),
    discount_value: money(0),
    payable_amount: money(amount),
    remaining_amount: money(
      status === "Paid" || status === "Cancelled" ? 0 : amount,
    ),
    amount_allocated: money(status === "Paid" ? amount : 0),
    invoice_status: status,
    cancelled,
    description: "",
    documents: [],
    payments: [],
    payment: null,
    payment_date: null,
    contract: invoiceContract(contract),
    contractId: contract.id,
    propertyId: contract.unit.property_fk.id,
  };

  if (status === "Paid") {
    const paidOn = due
      .subtract(Math.floor(rand() * 6), "day")
      .hour(9 + Math.floor(rand() * 10))
      .minute(Math.floor(rand() * 60));
    const payment = {
      id: 5000 + payments.length + 1,
      payment_date: paidOn.toISOString(),
      payment_status: "captured",
      payment_method: pick(methods),
      payment_amount: money(amount),
      reference_id: `DEMO${100000 + payments.length}`,
      reference_token: `DEMO-${(700000 + payments.length * 13).toString(36).toUpperCase()}`,
      invoiceIds: [id],
    };
    payments.push(payment);
    invoice.payment_date = payment.payment_date;
    invoice.payment = { payment_date: payment.payment_date };
    invoice.payments = [
      {
        id: payment.id,
        payment_status: payment.payment_status,
        payment_method: payment.payment_method,
        reference_id: payment.reference_id,
        reference_token: payment.reference_token,
        payment_date: payment.payment_date,
      },
    ];
  }
  invoices.push(invoice);
  return invoice;
}

contracts.forEach((c, ci) => {
  const start = dayjs(c.start_date);
  const end = dayjs(c.end_date);
  const last =
    c.status === "EXPIRED"
      ? end.startOf("month")
      : today.add(1, "month").startOf("month");
  for (
    let m = start.startOf("month");
    !m.isAfter(last);
    m = m.add(1, "month")
  ) {
    const monthsAgo = today.startOf("month").diff(m, "month");
    let paid = monthsAgo > 0;
    if (c.status === "BLOCKED" && monthsAgo <= 2) paid = false; // two months overdue → blocked
    if (monthsAgo === 0) paid = ci % 3 !== 0; // this month: about a third still unpaid
    if (monthsAgo < 0) paid = false; // next month is upcoming
    addInvoice(c, m, "Rent", Number(c.rent), paid);

    // Utility invoices for the residential towers, last three months only.
    if (c.unit.property_fk.id !== 3 && monthsAgo >= 1 && monthsAgo <= 3) {
      addInvoice(
        c,
        m,
        "Water Consumption",
        4 + Math.round(rand() * 900) / 100,
        monthsAgo > 1 || ci % 4 !== 0,
      );
    }
  }
});
// One cancelled admin fee, so the "Cancelled" filter has something to show.
addInvoice(
  contracts[1],
  today.subtract(1, "month").startOf("month"),
  "Admin",
  15,
  false,
  true,
);

// Newest first, like the API.
invoices.sort((a, b) =>
  a.invoice_date < b.invoice_date
    ? 1
    : a.invoice_date > b.invoice_date
      ? -1
      : b.id - a.id,
);
payments.sort((a, b) => (a.payment_date < b.payment_date ? 1 : -1));

// Pending balances on contracts and tenants.
contracts.forEach((c) => {
  c.total_pending_amount = invoices
    .filter(
      (inv) => inv.contractId === c.id && inv.invoice_status === "Overdue",
    )
    .reduce((sum, inv) => sum + Number(inv.payable_amount), 0);
});
tenants.forEach((t) => {
  t.amount_due = money(
    contracts
      .filter((c) => c.tenant.user.id === t.user.id)
      .reduce((sum, c) => sum + c.total_pending_amount, 0),
  );
});

// Active contract summary on each unit (PropertyDetails units table).
units.forEach((u) => {
  const c = contracts.find(
    (ct) => ct.unit.id === u.id && ct.status !== "EXPIRED",
  );
  u.active_contract = c
    ? {
        id: c.id,
        rent: c.rent,
        start_date: c.start_date,
        end_date: c.end_date,
        total_pending_amount: c.total_pending_amount,
        tenant: {
          user: {
            english_name: c.tenant.user.english_name,
            mobile: c.tenant.user.mobile,
          },
        },
      }
    : null;
});

// ---------- Meters ----------
export const meters = [];
properties.forEach((p) => {
  const propUnits = units.filter((u) => u.property_fk.id === p.id);
  const groups = [
    propUnits.slice(0, Math.ceil(propUnits.length / 2)),
    propUnits.slice(Math.ceil(propUnits.length / 2)),
  ];
  groups.forEach((group, gi) => {
    const water = !(p.id === 3 && gi === 1);
    const lastDate = today.subtract(1, "month").endOf("month");
    const contractOfGroup = contracts.find(
      (c) => c.status !== "EXPIRED" && group.some((u) => u.id === c.unit.id),
    );
    meters.push({
      id: meters.length + 1,
      meter_number: `${water ? "W" : "E"}-${p.id}${gi + 1}${String(4500 + meters.length * 17)}`,
      property_fk: p.name,
      get_meter_type_display: water ? "Water" : "Electric",
      get_water_unit_display: water
        ? p.id === 2
          ? "Imperial Gallon"
          : "Cubic Meter"
        : null,
      last_reading: String(1200 + Math.round(rand() * 8000)),
      last_reading_date: lastDate.format(D),
      total_percentage: 100,
      unit_number: group.map((u) => u.number),
      contract: contractOfGroup ? contractOfGroup.id : null,
    });
  });
});

// ---------- Dashboard ----------
// Per property: units, vacancies and the last 6 months of billed vs collected
// rent, newest month first (index 0 is the current month).
export const lastCollections = properties.map((p) => {
  const propUnits = units.filter((u) => u.property_fk.id === p.id);
  const months = [];
  for (let k = 0; k < 6; k += 1) {
    const m = today.subtract(k, "month").startOf("month").format(D);
    const rent = invoices.filter(
      (inv) =>
        inv.propertyId === p.id &&
        inv.invoice_type === "Rent" &&
        inv.invoice_date === m,
    );
    months.push({
      month: m,
      total_rents: money(
        rent.reduce((s, inv) => s + Number(inv.payable_amount), 0),
      ),
      collections: money(
        rent
          .filter((inv) => inv.invoice_status === "Paid")
          .reduce((s, inv) => s + Number(inv.payable_amount), 0),
      ),
    });
  }
  return {
    id: p.id,
    name: p.name,
    address: `${p.area.name}, ${p.address}`,
    number_of_units: propUnits.length,
    vacancies: propUnits.filter((u) => u.vacant).length,
    // Monthly rent of the property's running (active or blocked) contracts
    // (Property.total_rents).
    total_rents: money(
      contracts
        .filter((c) => c.unit.property_fk.id === p.id && ["ACTIVE", "BLOCKED"].includes(c.status))
        .reduce((s, c) => s + Number(c.rent), 0),
    ),
    last_year_collections: months,
    current_month: currentMonthCounts(p.id),
    // For the properties page (see LastCollections in the backend).
    name_ar: p.name_ar || "",
    address_ar: p.address_ar || "",
    area: p.area,
    property_type: "residential",
    company_name: company.legal_name,
    company_name_ar: company.legal_name || "",
    ...overdueRent(p.id),
    expiring_contracts: expiringContracts(30).filter((c) => c.property_name === p.name).length,
  };
});

// Past-due rent with a balance left on one property.
function overdueRent(propertyId) {
  const late = invoices.filter(
    (inv) =>
      inv.propertyId === propertyId &&
      inv.invoice_type === "Rent" &&
      inv.invoice_status === "Overdue",
  );
  return {
    overdue_rent_count: late.length,
    overdue_rent_amount: money(late.reduce((s, inv) => s + Number(inv.remaining_amount), 0)),
  };
}

// Rent and utility invoices due this month and how many are paid
// (LastCollectionsSerializer.get_current_month).
function currentMonthCounts(propertyId) {
  const counts = { rent_paid: 0, rent_total: 0, utility_paid: 0, utility_total: 0 };
  invoices
    .filter(
      (inv) =>
        inv.propertyId === propertyId &&
        inv.invoice_status !== "Cancelled" &&
        dayjs(inv.due_date).isSame(today, "month"),
    )
    .forEach((inv) => {
      const kind =
        inv.invoice_type === "Rent"
          ? "rent"
          : ["Water Consumption", "Electricity Consumption"].includes(inv.invoice_type)
          ? "utility"
          : null;
      if (!kind) return;
      counts[`${kind}_total`] += 1;
      if (inv.invoice_status === "Paid") counts[`${kind}_paid`] += 1;
    });
  return counts;
}

// Running contracts ending within `days` days, soonest first (ExpiringContractsView).
export function expiringContracts(days = 30) {
  const limit = today.add(days, "day");
  return contracts
    .filter(
      (c) =>
        ["ACTIVE", "BLOCKED"].includes(c.status) &&
        !dayjs(c.end_date).isBefore(today, "day") &&
        !dayjs(c.end_date).isAfter(limit, "day"),
    )
    .sort((a, b) => a.end_date.localeCompare(b.end_date) || a.id - b.id)
    .map((c) => ({
      id: c.id,
      end_date: c.end_date,
      status: c.status,
      tenant_name: c.tenant.user.english_name,
      tenant_name_ar: c.tenant.user.arabic_name,
      unit_number: c.unit.number,
      property_name: c.unit.property_fk.name,
      property_name_ar: c.unit.property_fk.name_ar || "",
    }));
}

export function propertyOverview(id) {
  const p = properties.find((x) => x.id === id);
  if (!p) return null;
  const summary = lastCollections.find((x) => x.id === id);
  const active = contracts.filter(
    (c) => c.unit.property_fk.id === id && c.status !== "EXPIRED",
  );
  return {
    ...p,
    number_of_units: summary.number_of_units,
    vacancies: summary.vacancies,
    total_rents: money(active.reduce((s, c) => s + Number(c.rent), 0)),
  };
}
