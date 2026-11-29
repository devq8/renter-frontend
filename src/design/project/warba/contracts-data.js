window.WarbaContracts = (() => {
  const TODAY = new Date(2026, 9, 31);
  const PROPS = {
    'sharq-22': { ar: 'شرق ٢٢', en: 'Sharq 22', areaAr: 'شرق · خلف برج الحمرا', areaEn: 'Sharq · Behind Al Hamra Tower' },
    'khaitan-13': { ar: 'خيطان ١٣', en: 'Khaitan 13', areaAr: 'خيطان · قطعة ٩ شارع ٢٥', areaEn: 'Khaitan · Block 9, Street 25' },
    'shuwaikh-4': { ar: 'الشويخ ٤', en: 'Shuwaikh 4', areaAr: 'الشويخ · شارع الزينة', areaEn: 'Shuwaikh · Al Zeina St' },
    'farwaniya-18': { ar: 'الفروانية ١٨', en: 'Farwaniya 18', areaAr: 'الفروانية · شارع المطافي', areaEn: 'Farwaniya · Al Matafi St' },
    'salmiya-33': { ar: 'السالمية ٣٣', en: 'Salmiya 33', areaAr: 'السالمية · قطعة ١٠', areaEn: 'Salmiya · Block 10' },
    'hawalli-25': { ar: 'حولي ٢٥', en: 'Hawalli 25', areaAr: 'حولي · شارع بيروت', areaEn: 'Hawalli · Beirut St' },
  };
  const TYPES = { flat: ['شقة', 'Flat'], shop: ['محل', 'Shop'], office: ['مكتب', 'Office'], store: ['مخزن', 'Store'] };
  const NAT = { KW: ['كويتي', 'Kuwaiti'], EG: ['مصري', 'Egyptian'], IN: ['هندي', 'Indian'], PH: ['فلبيني', 'Filipino'], SY: ['سوري', 'Syrian'], JO: ['أردني', 'Jordanian'] };
  const raw = [
    [1058, 'sharq-22', '801', 'flat', 8, 140, 'طارق محمود عيسى', 'Tarek Mahmoud Eissa', '+965 5512 8890', '287061204417', 'JO', '2026-10-01', '2027-09-30', 700, 0, false, true, 0],
    [1055, 'salmiya-33', '502', 'flat', 5, 160, 'نورة خالد الرشيدي', 'Noura Khaled Al-Rashidi', '+965 9900 3412', '290031500873', 'KW', '2026-09-01', '2027-08-31', 780, 30, true, true, 1],
    [1052, 'farwaniya-18', '401', 'flat', 4, 110, 'أحمد سمير حسن', 'Ahmed Samir Hassan', '+965 6021 7745', '288111902356', 'EG', '2026-02-01', '2027-01-31', 380, 0, false, true, 1],
    [1051, 'sharq-22', '102', 'shop', 1, 75, 'محمد أشرف عبدالرحمن', 'Mohamed Ashraf Abdelrahman', '+965 6655 1200', '295121500987', 'EG', '2025-12-01', '2026-11-30', 900, 0, true, true, 0],
    [1049, 'khaitan-13', '512', 'flat', 5, 105, 'أمل جاسم البناي', 'Amal Jassim Al-Banai', '+965 9787 2210', '292050800614', 'KW', '2026-05-01', '2027-04-30', 400, 0, false, true, 0],
    [1047, 'shuwaikh-4', '3', 'office', 1, 120, 'فيصل ناصر العنزي', 'Faisal Nasser Al-Enezi', '+965 9655 0198', '285020300271', 'KW', '2026-04-01', '2028-03-31', 1200, 50, true, false, 0],
    [1044, 'sharq-22', '305', 'flat', 3, 135, 'عبدالعزيز فهد علي', 'Abdulaziz Fahad Ali', '+965 9876 5432', '289010112345', 'KW', '2023-03-01', '2027-02-28', 650, 0, false, true, 2],
    [1041, 'salmiya-33', '101', 'flat', 1, 95, 'ماريا سانتوس', 'Maria Santos', '+965 5040 6631', '291082201148', 'PH', '2025-12-01', '2026-11-30', 520, 0, false, true, 0],
    [1038, 'khaitan-13', '704', 'flat', 7, 115, 'سارة يوسف المطيري', 'Sara Yousef Al-Mutairi', '+965 6699 4120', '293120400538', 'KW', '2026-06-01', '2027-05-31', 420, 0, true, true, 0],
    [1036, 'hawalli-25', '1', 'shop', 0, 60, 'بدر سعود الهاجري', 'Bader Saud Al-Hajri', '+965 9944 7703', '284071000165', 'KW', '2025-03-01', '2027-02-28', 1100, 0, false, true, 3, 'blocked'],
    [1033, 'farwaniya-18', '203', 'flat', 2, 100, 'جوزيف ماثيو', 'Joseph Mathew', '+965 5523 9017', '286040700992', 'IN', '2025-07-01', '2026-06-30', 360, 0, false, true, 0, 'ended'],
    [1029, 'khaitan-13', '210', 'flat', 2, 105, 'راجيش كومار', 'Rajesh Kumar', '+965 6510 3384', '287090601273', 'IN', '2025-09-01', '2026-08-31', 410, 0, false, true, 0],
    [1024, 'shuwaikh-4', '2', 'store', 0, 40, 'سلمان علي الكندري', 'Salman Ali Al-Kandari', '+965 9812 6650', '283111200449', 'KW', '2025-05-01', '2026-10-15', 300, 0, false, true, 1],
    [1019, 'hawalli-25', '6', 'flat', 2, 90, 'عمر خليل الحمد', 'Omar Khalil Al-Hamad', '+965 6633 1872', '289121700354', 'SY', '2025-01-01', '2026-12-20', 450, 0, false, true, 1],
  ];
  const D = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const day = 86400000;
  const fmtD = (d) => String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
  const kd = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  const MON = { ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
  const ST = {
    active: { ar: 'ساري', en: 'Active', tone: 'success' },
    expiring: { ar: 'ينتهي قريباً', en: 'Expiring soon', tone: 'warning' },
    expired: { ar: 'منتهي الصلاحية', en: 'Expired', tone: 'neutral' },
    ended: { ar: 'منتهي', en: 'Ended', tone: 'neutral' },
    blocked: { ar: 'محظور', en: 'Blocked', tone: 'danger' },
  };
  const build = (r, en) => {
    const [no, pid, unit, type, floor, area, tAr, tEn, phone, civil, nat, s, e, rent, disc, flex, block, owedN, stO] = r;
    const P = PROPS[pid], start = D(s), end = D(e);
    const total = Math.round((end - start) / day), left = Math.round((end - TODAY) / day);
    const status = stO || (left < 0 ? 'expired' : left <= 60 ? 'expiring' : 'active');
    const net = rent - disc, owed = owedN * net;
    const months = Math.round(total / 30.4);
    const L = en ? 'en' : 'ar';
    return {
      no, pid, unit, type, floor, area, civil, phone, nat, flex, block, owedN, status, rent, disc, net, owed, start, end, total, left, months,
      tenant: en ? tEn : tAr, tenantAr: tAr, tenantEn: tEn,
      email: tEn.split(' ')[0][0].toLowerCase() + '.' + tEn.split(' ').slice(-1)[0].toLowerCase().replace('al-', 'al') + '@mail.com',
      prop: en ? P.en : P.ar, propArea: en ? P.areaEn : P.areaAr,
      unitTxt: (en ? 'Unit ' : 'وحدة ') + unit, typeTxt: TYPES[type][en ? 1 : 0], natTxt: NAT[nat][en ? 1 : 0],
      startTxt: fmtD(start), endTxt: fmtD(end),
      elapsed: Math.max(0, Math.min(100, Math.round((TODAY - start) / (end - start) * 100))),
      stLabel: ST[status][L], tone: ST[status].tone,
      payTxt: flex ? (en ? 'Flexible' : 'مرن') : (en ? 'Fixed' : 'ثابت'),
      href: 'ContractDetailsAR.dc.html?c=' + no + (en ? '&lang=en' : ''),
    };
  };
  const invoices = (c, en) => {
    const out = []; const L = en ? 'en' : 'ar';
    let y = c.start.getFullYear(), m = c.start.getMonth(), i = 0;
    const lastY = Math.min(2026 * 12 + 9, c.end.getFullYear() * 12 + c.end.getMonth());
    while (y * 12 + m <= lastY) { out.push({ y, m, i: ++i }); m++; if (m > 11) { m = 0; y++; } }
    const n = out.length;
    const rows = out.map((o, k) => {
      const overdue = k >= n - c.owedN;
      const due = new Date(o.y, o.m, 1), late = Math.round((TODAY - due) / day);
      const pd = new Date(o.y, o.m, 1 + ((o.i * 3) % 5));
      return { no: c.no + '-' + String(o.i).padStart(2, '0'), title: (en ? 'Rent · ' : 'إيجار · ') + MON[L][o.m] + ' ' + o.y, dueTxt: fmtD(due), amt: c.net, paid: !overdue, late, paidTxt: fmtD(pd), y: o.y, m: o.m };
    });
    rows.unshift({ no: c.no + '-00', title: en ? 'Security deposit' : 'مبلغ التأمين', dueTxt: fmtD(c.start), amt: c.rent, paid: true, late: 0, paidTxt: fmtD(new Date(c.start.getTime() - 3 * day)), dep: true });
    return rows.reverse();
  };
  const pad = (n) => String(n).padStart(2, '0');
  const IST = { paid: { ar: 'مدفوع', en: 'Paid', tone: 'success' }, overdue: { ar: 'متأخر', en: 'Overdue', tone: 'danger' }, due: { ar: 'قادم', en: 'Upcoming', tone: 'warning' }, cancelled: { ar: 'ملغي', en: 'Cancelled', tone: 'neutral' } };
  const enrich = (c, v, en) => {
    const L = en ? 'en' : 'ar', dep = !!v.dep;
    const due = dep ? c.start : new Date(v.y, v.m, 1);
    const issued = dep ? new Date(c.start.getTime() - 7 * day) : new Date(v.y, v.m, -5);
    const status = v.upcoming ? 'due' : v.paid ? 'paid' : 'overdue';
    const seed = c.no * 100 + Number(v.no.split('-')[1]);
    return { ...v, id: v.no, c, dep, due, issued, status, stLabel: IST[status][L], tone: IST[status].tone,
      dueTxt: fmtD(due), issuedTxt: fmtD(issued), monthTxt: dep ? '' : MON[L][v.m] + ' ' + v.y,
      periodTxt: dep ? fmtD(c.start) + ' – ' + fmtD(c.end) : fmtD(due) + ' – ' + fmtD(new Date(v.y, v.m + 1, 0)),
      late: status === 'overdue' ? v.late : 0, gross: c.rent, disc: dep ? 0 : c.disc, amt: dep ? c.rent : c.net,
      ref: 'HSB' + String((seed * 7919) % 100000000).padStart(8, '0'), txn: String((seed * 104729) % 10000000000).padStart(10, '0'), rcpt: 'R-' + (20000 + (seed % 9000)),
      href: 'InvoiceDetailsAR.dc.html?i=' + v.no + (en ? '&lang=en' : ''), ts: due.getTime() };
  };
  const allInvoices = (en) => {
    const out = [], L = en ? 'en' : 'ar';
    raw.forEach((r) => {
      const c = build(r, en), rows = invoices(c, en);
      rows.forEach((v) => out.push(enrich(c, v, en)));
      if (['active', 'expiring', 'blocked'].includes(c.status) && c.end >= new Date(2026, 10, 1)) {
        const i = rows.length;
        out.push(enrich(c, { no: c.no + '-' + pad(i), title: (en ? 'Rent · ' : 'إيجار · ') + MON[L][10] + ' 2026', amt: c.net, paid: false, upcoming: true, late: 0, y: 2026, m: 10 }, en));
      }
    });
    return out.sort((a, b) => b.ts - a.ts || b.c.no - a.c.no);
  };
  return {
    TODAY, PROPS, ST, IST, kd, fmtD, MON, allInvoices,
    getInvoice: (id, en) => { const all = allInvoices(en); return all.find((v) => v.id === id) || all.find((v) => v.id === '1044-08'); },
    list: (en) => raw.map((r) => build(r, en)),
    get: (no, en) => { const r = raw.find((q) => q[0] === no) || raw.find((q) => q[0] === 1044); return build(r, en); },
    invoices,
  };
})();
