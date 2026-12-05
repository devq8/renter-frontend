const CO_TENANT = { companyAr: '', companyEn: '', nameAr: 'عبدالله فهد الرشيدي', nameEn: 'Abdullah Fahad Al-Rashidi', civilId: '289031501234', phone: '+965 9876 5432', email: 'abdullah.rashidi@outlook.com' };
const CO_MF_THRESHOLD = 3000;
const CO_MONTHS = { en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'] };
const CO_KIND = {
  rent: { ar: 'إيجار', en: 'Rent', icon: 'Home' },
  water: { ar: 'استهلاك المياه', en: 'Water Consumption', icon: 'Water', rate: 0.25, unitAr: 'م³', unitEn: 'm³' },
  electricity: { ar: 'استهلاك الكهرباء', en: 'Electricity Consumption', icon: 'Flash', rate: 0.005, unitAr: 'ك.و.س', unitEn: 'kWh' },
};
const CO_CONTRACTS = [
  { id: 'c1', no: 'WUC-C-2024-0187', propAr: 'مجمع وربة السكني', propEn: 'Warba Residential Complex', areaAr: 'السالمية، قطعة 10', areaEn: 'Salmiya, Block 10', unit: 'A-12', floorAr: 'الطابق الثالث', floorEn: '3rd floor', start: '2024-02-01', rent: 450, typeAr: 'شقة', typeEn: 'Apartment', flexible: true,
    invoices: [
      { id: 'i1', no: 'INV-10471', kind: 'rent', amount: 450, status: 'overdue', issued: '2026-09-01', due: '2026-09-05', from: '2026-09-01', to: '2026-09-30', descAr: 'إيجار شهر سبتمبر للوحدة A-12', descEn: 'September rent for unit A-12' },
      { id: 'i2', no: 'INV-10518', kind: 'rent', amount: 450, discount: 45, status: 'overdue', issued: '2026-10-01', due: '2026-10-05', from: '2026-10-01', to: '2026-10-31', descAr: 'إيجار شهر أكتوبر للوحدة A-12', descEn: 'October rent for unit A-12' },
      { id: 'i3', no: 'INV-10533', kind: 'water', amount: 18.25, status: 'overdue', issued: '2026-10-12', due: '2026-10-20', from: '2026-09-10', to: '2026-10-09', meter: '210329030145522' },
      { id: 'i4', no: 'INV-10562', kind: 'rent', amount: 450, status: 'due', issued: '2026-11-01', due: '2026-11-30', from: '2026-11-01', to: '2026-11-30', descAr: 'إيجار شهر نوفمبر للوحدة A-12', descEn: 'November rent for unit A-12' },
    ] },
  { id: 'c2', no: 'WUC-C-2023-0442', propAr: 'برج الشويخ التجاري', propEn: 'Shuwaikh Commercial Tower', areaAr: 'الشويخ الصناعية، قطعة 2', areaEn: 'Shuwaikh Industrial, Block 2', unit: 'S-04', floorAr: 'الطابق الأرضي', floorEn: 'Ground floor', start: '2023-06-15', rent: 850, typeAr: 'محل', typeEn: 'Shop', flexible: false,
    invoices: [
      { id: 'i5', no: 'INV-10570', kind: 'rent', amount: 850, status: 'due', issued: '2026-11-01', due: '2026-11-30', from: '2026-11-01', to: '2026-11-30', descAr: 'إيجار شهر نوفمبر للمحل S-04', descEn: 'November rent for shop S-04' },
      { id: 'i6', no: 'INV-10588', kind: 'electricity', amount: 64.75, status: 'pending', issued: '2026-11-20', due: '2026-12-10', from: '2026-08-04', to: '2026-11-14', meter: '210329030178711' },
    ] },
];
const CO_METERS = { c1: { water: '210329030145522' }, c2: { electricity: '210329030178711' } };
const CO_BLOCK_MSG = {
  ar: 'الدفع الإلكتروني للعقد WUC-C-2024-0187 موقوف مؤقتاً. يرجى التواصل مع مدير العقار على 1840000.',
  en: 'Online payment for contract WUC-C-2024-0187 is on hold. Please contact Warba United Co. on 1840000.',
};
const coRefs = (seed) => ({
  paymentNo: 'WUC-PAY-2026-0' + (1400 + seed),
  token: 'a7f3c91e2b' + (40 + seed) + 'd6e8f0b4c5a1937e2d8f6b0c',
  paymentId: '1002026' + (33012345678 + seed * 7919),
  authId: String(583921 + seed * 37),
  transId: '2026' + (330123456 + seed * 911),
  bankRef: '6330' + (12000451 + seed * 53),
});
const coItem = (c, title, no, amount) => ({ c, title, no, amount });
const CO_HISTORY = [
  { seed: 72, at: '2026-08-31T19:42', method: 'knet', status: 'CAPTURED', discount: 0, items: [coItem('c1', ['rent', '2026-08'], 'INV-10422', 450), coItem('c1', ['water', '2026-08'], 'INV-10431', 16.5), coItem('c2', ['rent', '2026-08'], 'INV-10440', 850)] },
  { seed: 71, at: '2026-08-31T19:36', method: 'knet', status: 'FAILED', discount: 0, items: [coItem('c1', ['rent', '2026-08'], 'INV-10422', 450), coItem('c1', ['water', '2026-08'], 'INV-10431', 16.5), coItem('c2', ['rent', '2026-08'], 'INV-10440', 850)] },
  { seed: 68, at: '2026-08-02T10:15', method: 'applepay', status: 'CAPTURED', discount: 0, items: [coItem('c2', ['rent', '2026-07'], 'INV-10385', 850), coItem('c2', ['electricity', '2026-07'], 'INV-10391', 71.2)] },
  { seed: 66, at: '2026-07-28T21:03', method: 'knet', status: 'CAPTURED', discount: 22.5, items: [coItem('c1', ['rent', '2026-07'], 'INV-10377', 450)] },
  { seed: 61, at: '2026-07-01T08:50', method: 'card', status: 'CAPTURED', discount: 0, items: [coItem('c1', ['rent', '2026-06'], 'INV-10329', 450), coItem('c1', ['water', '2026-06'], 'INV-10334', 14.75)] },
  { seed: 58, at: '2026-06-30T17:22', method: 'knet', status: 'CAPTURED', discount: 0, items: [coItem('c2', ['rent', '2026-06'], 'INV-10338', 850), coItem('c2', ['electricity', '2026-06'], 'INV-10342', 58.4)] },
  { seed: 54, at: '2026-06-03T12:09', method: 'applepay', status: 'CAPTURED', discount: 0, items: [coItem('c1', ['rent', '2026-05'], 'INV-10281', 450)] },
  { seed: 51, at: '2026-05-31T20:47', method: 'knet', status: 'CAPTURED', discount: 0, items: [coItem('c2', ['rent', '2026-05'], 'INV-10290', 850)] },
].map((p) => ({ ...p, ...coRefs(p.seed), amount: p.items.reduce((s, i) => s + i.amount, 0) - p.discount }));

Object.assign(window, { CO_METERS, CO_TENANT, CO_MF_THRESHOLD, CO_MONTHS, CO_KIND, CO_CONTRACTS, CO_BLOCK_MSG, CO_HISTORY, coRefs });
