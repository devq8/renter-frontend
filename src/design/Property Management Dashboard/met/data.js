(function () {
  let seed = 4417;
  const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const NOW = new Date(2026, 10, 27);
  const PROPS = [
    { id: "p1", en: "Warba Tower", ar: "برج وربة" },
    { id: "p2", en: "Salmiya Residence", ar: "سكن السالمية" },
    { id: "p3", en: "Khaitan Gardens", ar: "حدائق خيطان" },
    { id: "p4", en: "Sharq Business Center", ar: "مركز شرق للأعمال" },
  ];
  const NAMES = [["Ahmad Al-Mutairi", "أحمد المطيري"], ["Fatima Al-Ajmi", "فاطمة العجمي"], ["Fahad Al-Enezi", "فهد العنزي"], ["Noura Al-Rashidi", "نورة الرشيدي"], ["Yousef Al-Shammari", "يوسف الشمري"], ["Maryam Al-Kandari", "مريم الكندري"], ["Rahul Menon", "راهول مينون"], ["Hamad Al-Hajri", "حمد الهاجري"], ["Sara Al-Otaibi", "سارة العتيبي"], ["Bader Al-Dosari", "بدر الدوسري"], ["Maria Santos", "ماريا سانتوس"], ["Nasser Al-Fadhli", "ناصر الفضلي"], ["Hessa Al-Azmi", "حصة العازمي"], ["Omar Behbehani", "عمر بهبهاني"], ["Ahmed Hassan", "أحمد حسن"], ["Reem Al-Qattan", "ريم القطان"], ["Talal Al-Ghanim", "طلال الغانم"], ["Priya Nair", "بريا ناير"], ["Faisal Al-Saleh", "فيصل الصالح"], ["Karim Haddad", "كريم حداد"]];
  const UNITS = {};
  let ctr = 3100, inv = 10600, ni = 0;
  PROPS.forEach((p, pi) => {
    UNITS[p.id] = Array.from({ length: 36 }, (_, k) => {
      const no = String(pi === 3 ? 101 + k : 1 + k);
      const n = NAMES[(ni++ * 7) % NAMES.length];
      const vacant = k % 11 === 10;
      const kind = pi === 3 ? (k < 6 ? "shop" : "office") : k < 4 ? "shop" : "apt";
      return { no, kind, tenant: vacant ? null : { en: n[0], ar: n[1] }, contract: vacant ? null : ctr++, status: vacant ? null : (k % 9 === 4 ? "expired" : "active") };
    });
  });
  const SHARES = { 1: [100], 2: [50, 50], 3: [34, 33, 33], 4: [25, 25, 25, 25] };
  const BAD = { 3: [30, 30, 30], 9: [60, 50], 17: [40, 40], 26: [25, 25, 25, 20], 33: [70, 20, 20], 40: [50, 45] };
  const TODAY = [5, 14, 22, 37];
  const M = [];
  for (let i = 0; i < 44; i++) {
    const p = PROPS[i % 4];
    const type = i % 3 === 1 ? "electricity" : "water";
    const unit = type === "water" ? (i % 5 === 2 ? "gal" : "m3") : "kWh";
    const pu = UNITS[p.id];
    const bad = BAD[i];
    const nu = bad ? bad.length : [1, 2, 3, 3, 2, 4, 1, 3][i % 8];
    const start = ((i / 4 | 0) * 3) % 30;
    const shares = bad || SHARES[nu];
    const units = shares.map((s, k) => ({ ...pu[start + k], share: s }));
    const no = (type === "water" ? "W-" : "E-") + String(20410 + i * 37 + ri(0, 9));
    const readings = [];
    const nR = i === 43 ? 0 : i % 7 === 3 ? 4 : 14;
    let val = type === "electricity" ? ri(18000, 52000) : unit === "gal" ? ri(90000, 240000) : ri(400, 1900);
    if (i === 0) val = 1360;
    const dates = [];
    const today = TODAY.includes(i);
    for (let r = 0; r < nR; r++) dates.push(r === 0 ? (today ? new Date(NOW) : new Date(2026, 10, ri(2, 20))) : new Date(2026, 10 - r, ri(1, 8)));
    dates.sort((a, b) => a - b);
    const usages = dates.map(() => type === "electricity" ? ri(320, 1850) : unit === "gal" ? ri(3200, 15800) : ri(12, 60));
    const out = [];
    dates.forEach((d, r) => {
      if (r > 0) val += usages[r];
      out.push({ id: "r" + i + "-" + r, date: d, value: val, usage: r === 0 ? null : usages[r], fee: rnd() < 0.55 ? ri(0, 2000) / 1000 : 0, photo: rnd() < 0.55, invoice: null });
    });
    if (i === 0 && out.length) { const dl = 1520 - out[out.length - 1].value; out.forEach((x) => (x.value += dl)); }
    out.reverse();
    const invoices = [];
    const rate = type === "electricity" ? 0.005 : unit === "gal" ? 0.0022 : 0.6;
    out.forEach((rd, r) => {
      if (rd.usage == null || (r === 0 && today)) return;
      rd.invoice = inv;
      const pTo = rd.date, pFrom = out[r + 1].date;
      units.forEach((u) => {
        if (!u.tenant) return;
        const amount = Math.round((rd.usage * rate + rd.fee) * (u.share / 100) * 1000) / 1000;
        const status = r === 0 ? (i % 4 === 1 ? "pending" : "due") : r === 1 && i % 5 === 0 ? "overdue" : r === 1 && i % 6 === 2 ? "due" : "paid";
        invoices.push({ id: "v" + inv + u.no, no: inv++, tenant: u.tenant, unit: u.no, kind: u.kind, period: [pFrom, pTo], amount, status });
      });
    });
    const oldest = out.length ? out[out.length - 1].date : new Date(2026, 10, 18);
    const created = new Date(oldest.getFullYear(), oldest.getMonth(), Math.max(1, oldest.getDate() - ri(3, 20)));
    M.push({ id: "m" + (i + 1), no, type, unit, prop: p, units, readings: out, invoices, created });
  }
  const UNIT_LBL = { m3: ["m³", "م³"], gal: ["gal", "جالون"], kWh: ["kWh", "ك.و.س"] };
  const KIND = { apt: ["Apartment", "شقة"], shop: ["Shop", "محل"], office: ["Office", "مكتب"] };
  const unitLbl = (u, lang) => (KIND[u.kind] || KIND.apt)[lang === "ar" ? 1 : 0] + " " + u.no;
  Object.assign(window, { UKIND: KIND, unitLbl, METERS: M, MPROPS: PROPS, PUNITS: UNITS, MNOW: NOW, UNIT_LBL });
})();
