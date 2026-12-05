(function () {
  const U = {
    sal: { en: "Salmiya Tower", ar: "برج السالمية" }, haw: { en: "Hawalli Residence", ar: "مجمع حولي السكني" }, jab: { en: "Jabriya Gardens", ar: "حدائق الجابرية" },
    fah: { en: "Fahaheel Mall", ar: "مجمع الفحيحيل" }, mng: { en: "Mangaf Court", ar: "مجمع المنقف" }, shq: { en: "Sharq Heights", ar: "أبراج شرق" },
  };
  let INV_NO = 1096;
  const inv = (t, en, ar, amt) => ({ no: INV_NO--, invoice_type: t, invoice_title: { en, ar }, payable_amount: amt });
  const rent = (m, ma, a) => inv("Rent", m + " rent", "إيجار " + ma, a);
  const P = (id, d, st, me, tn, unit, invoices, refs, mob, sent) => ({
    id, payment_date: new Date(d), payment_status: st, payment_method: me,
    payment_amount: invoices.reduce((s, x) => s + x.payable_amount, 0), invoices,
    tenant: { en: tn[0], ar: tn[1], mobile: mob }, unit,
    reference_token: refs ? refs[0] : null, transaction_id: refs ? refs[1] : null, bank_reference: refs ? refs[2] : null, authorization_id: refs ? refs[3] : null,
    notification_sent: sent,
  });
  window.PAYMENTS = [
    P(1287, "2026-11-28T14:32", "captured", "KNET", ["Abdullah Al-Mutairi", "عبدالله المطيري"], { en: "Flat 12 · " + U.sal.en, ar: "شقة 12 · " + U.sal.ar }, [rent("November", "نوفمبر", 450)], ["84a1f0c2e9b3d7f1", "202633212874", "633212874110", "A7F201"], "99812244", true),
    P(1286, "2026-11-27T11:05", "captured", "APPLE_PAY", ["Fatma Al-Rashidi", "فاطمة الرشيدي"], { en: "Flat 4B · " + U.haw.en, ar: "شقة 4B · " + U.haw.ar }, [rent("November", "نوفمبر", 380), inv("Water", "Water · October", "مياه · أكتوبر", 12.5), inv("Electricity", "Electricity · October", "كهرباء · أكتوبر", 27.75)], ["c19e7a03b2f4d851", "202633118902", "633118902447", "B30C94"], "66054190", true),
    P(1285, "2026-11-27T09:18", "pending", "KNET", ["Mohammed Al-Enezi", "محمد العنزي"], { en: "Villa 7 · " + U.jab.en, ar: "فيلا 7 · " + U.jab.ar }, [rent("November", "نوفمبر", 520)], ["5f2d9e8a71c0b346", null, null, null], "50127788", false),
    P(1284, "2026-11-26T18:44", "failed", "CREDITCARD", ["Noura Al-Kandari", "نورة الكندري"], { en: "Flat 21 · " + U.shq.en, ar: "شقة 21 · " + U.shq.ar }, [rent("November", "نوفمبر", 610)], ["e07b44c9a1d82f63", "202633010455", null, null], "97743016", false),
    P(1283, "2026-11-26T10:02", "captured", "CASH", ["Yousef Al-Hajri", "يوسف الهاجري"], { en: "Flat 3 · " + U.mng.en, ar: "شقة 3 · " + U.mng.ar }, [rent("November", "نوفمبر", 300)], null, "55290318", true),
    P(1282, "2026-11-25T16:20", "attempted", "CREDITCARD", ["Sara Al-Otaibi", "سارة العتيبي"], { en: "Flat 9 · " + U.sal.en, ar: "شقة 9 · " + U.sal.ar }, [inv("Water", "Water · October", "مياه · أكتوبر", 18.25)], ["9ad3b6f2e4c71058", null, null, null], "60918832", false),
    P(1281, "2026-11-24T13:11", "expired", "KNET", ["Bader Al-Ajmi", "بدر العجمي"], { en: "Flat 15 · " + U.haw.en, ar: "شقة 15 · " + U.haw.ar }, [rent("November", "نوفمبر", 475)], ["2b8f0d6c93e1a745", null, null, null], "94416207", false),
    P(1280, "2026-11-23T08:47", "cancelled", "APPLE_PAY", ["Hessa Al-Shammari", "حصة الشمري"], { en: "Flat 6 · " + U.jab.en, ar: "شقة 6 · " + U.jab.ar }, [inv("Electricity", "Electricity · October", "كهرباء · أكتوبر", 33.6)], ["71c4e2a9f05b3d86", null, null, null], "51873390", false),
    P(1279, "2026-11-22T12:30", "captured", "DEPOSIT", ["Khalid Al-Dosari", "خالد الدوسري"], { en: "Flat 2 · " + U.mng.en, ar: "شقة 2 · " + U.mng.ar }, [rent("November", "نوفمبر", 395)], null, "65502981", true),
    P(1278, "2026-11-21T15:55", "captured", "CREDITCARD", ["Ahmad Al-Fadhli", "أحمد الفضلي"], { en: "Shop 3 · " + U.fah.en, ar: "محل 3 · " + U.fah.ar }, [rent("November", "نوفمبر", 1250)], ["d6a05f1e8b2c9473", "202632874410", "632874410093", "C51E77"], "99027415", true),
  ];
  const TR = (k, on, st) => ({ tr: k, on: new Date(on), st });
  Object.assign(PAYMENTS.find((p) => p.id === 1287), { transfer: TR("TRF-0048", "2026-11-30T10:00", "scheduled") });
  Object.assign(PAYMENTS.find((p) => p.id === 1286), { transfer: TR("TRF-0048", "2026-11-30T10:00", "scheduled") });
  Object.assign(PAYMENTS.find((p) => p.id === 1278), { transfer: TR("TRF-0047", "2026-11-24T10:00", "done") });
  window.TRANSFERS = [
    { id: "TRF-0048", on: new Date("2026-11-30T10:00"), st: "scheduled", n: 14, amt: 6180.25, ref: null },
    { id: "TRF-0047", on: new Date("2026-11-24T10:00"), st: "done", n: 31, amt: 13420, ref: "KFH24112026-88310" },
    { id: "TRF-0046", on: new Date("2026-11-17T10:00"), st: "done", n: 28, amt: 12045.5, ref: "KFH17112026-71942" },
    { id: "TRF-0045", on: new Date("2026-11-10T10:00"), st: "done", n: 26, amt: 11210.75, ref: "KFH10112026-60457" },
  ];
  const POOL = PAYMENTS.filter((p) => ["KNET", "CREDITCARD", "APPLE_PAY"].includes(p.payment_method));
  const AMTS = [300, 325, 350, 380, 395, 420, 450, 475, 520, 610];
  let seed = 7, pid = 1270;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  TRANSFERS.filter((t) => t.st === "done").forEach((t) => {
    const items = [], from = new Date(t.on - 7 * 864e5);
    let sum = 0;
    if (t.id === "TRF-0047") { const p = PAYMENTS.find((x) => x.id === 1278); items.push(p); sum += p.payment_amount; }
    while (items.length < t.n - 1) {
      const b = POOL[Math.floor(rnd() * POOL.length)];
      const amt = AMTS[Math.floor(rnd() * AMTS.length)];
      const dt = new Date(+from + rnd() * 6 * 864e5); dt.setHours(8 + Math.floor(rnd() * 12), Math.floor(rnd() * 60));
      const rentI = { ...b.invoices[0], no: 2000 + items.length * 3 + pid % 7, invoice_type: "Rent", invoice_title: { en: "November rent", ar: "إيجار نوفمبر" }, payable_amount: amt };
      const invs = items.length % 4 === 1 ? [{ ...rentI, payable_amount: amt - 27.75 }, { no: rentI.no + 1, invoice_type: "Water", invoice_title: { en: "Water · October", ar: "مياه · أكتوبر" }, payable_amount: 12.5 }, { no: rentI.no + 2, invoice_type: "Electricity", invoice_title: { en: "Electricity · October", ar: "كهرباء · أكتوبر" }, payable_amount: 15.25 }] : [rentI];
      items.push({ ...b, id: pid--, payment_date: dt, payment_status: "captured", payment_amount: amt, invoices: invs, notification_sent: true, transfer: { tr: t.id, on: t.on, st: "done" } });
      sum += amt;
    }
    const last = Math.round((t.amt - sum) * 1000) / 1000;
    const b = POOL[0], dt = new Date(+from + 3 * 864e5 + 5 * 36e5);
    items.push({ ...b, id: pid--, payment_date: dt, payment_status: "captured", payment_amount: last, invoices: [{ ...b.invoices[0], no: 2990 + pid % 7, invoice_type: "Rent", invoice_title: { en: "November rent", ar: "إيجار نوفمبر" }, payable_amount: last }], notification_sent: true, transfer: { tr: t.id, on: t.on, st: "done" } });
    t.payments = items.sort((x, y) => y.payment_date - x.payment_date);
    t.from = new Date(Math.min(...items.map((x) => +x.payment_date))); t.to = new Date(Math.max(...items.map((x) => +x.payment_date)));
  });
  window.BANK = { holder: { en: "Khaled Abdullah", ar: "خالد عبدالله" }, bank: { en: "Kuwait Finance House", ar: "بيت التمويل الكويتي" }, iban: "KW81KFHO0000000000001029384756", acct: "1029384756", swift: "KFHOKWKW", sched: { en: "Weekly, every Monday", ar: "أسبوعياً، كل يوم اثنين" }, since: new Date("2025-03-02") };
  window.PAY_TOTAL = 248;
  window.PAY_KPI = { toTrKd: 6180.25, toTrN: 14, trKd: 36676.25, trN: 85, trCount: 3, odKd: 3940, odN: 11, collected: 48265.5, pendingN: 6, pendingKd: 2145.75, failedN: 9, countN: 132 };
})();
