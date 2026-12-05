(function () {
  let seed = 20261127;
  const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const digits = (n) => Array.from({ length: n }, () => Math.floor(rnd() * 10)).join("");
  const NOW = new Date(2026, 10, 27);
  const day = 86400000;
  const FIRST = [["Ahmad", "أحمد", "m"], ["Mohammad", "محمد", "m"], ["Fahad", "فهد", "m"], ["Abdullah", "عبدالله", "m"], ["Yousef", "يوسف", "m"], ["Hamad", "حمد", "m"], ["Saad", "سعد", "m"], ["Bader", "بدر", "m"], ["Nasser", "ناصر", "m"], ["Omar", "عمر", "m"], ["Ali", "علي", "m"], ["Talal", "طلال", "m"], ["Mishari", "مشاري", "m"], ["Faisal", "فيصل", "m"], ["Fatima", "فاطمة", "f"], ["Noura", "نورة", "f"], ["Maryam", "مريم", "f"], ["Sara", "سارة", "f"], ["Hessa", "حصة", "f"], ["Lulwa", "لولوة", "f"], ["Reem", "ريم", "f"]];
  const LAST = [["Al-Mutairi", "المطيري"], ["Al-Ajmi", "العجمي"], ["Al-Enezi", "العنزي"], ["Al-Rashidi", "الرشيدي"], ["Al-Shammari", "الشمري"], ["Al-Kandari", "الكندري"], ["Al-Hajri", "الهاجري"], ["Al-Otaibi", "العتيبي"], ["Al-Dosari", "الدوسري"], ["Al-Fadhli", "الفضلي"], ["Al-Azmi", "العازمي"], ["Behbehani", "بهبهاني"], ["Al-Qattan", "القطان"], ["Al-Ghanim", "الغانم"], ["Al-Saleh", "الصالح"]];
  const EXPAT = [["Rahul Menon", "راهول مينون"], ["Maria Santos", "ماريا سانتوس"], ["Ahmed Hassan", "أحمد حسن"], ["John Mathew", "جون ماثيو"], ["Imran Qureshi", "عمران قريشي"], ["Ayesha Siddiqui", "عائشة صديقي"], ["Mahmoud Fawzi", "محمود فوزي"], ["Priya Nair", "بريا ناير"], ["Karim Haddad", "كريم حداد"]];
  const NATS = [{ en: "Indian", ar: "هندي" }, { en: "Filipino", ar: "فلبيني" }, { en: "Egyptian", ar: "مصري" }, { en: "Indian", ar: "هندي" }, { en: "Pakistani", ar: "باكستاني" }, { en: "Pakistani", ar: "باكستانية" }, { en: "Egyptian", ar: "مصري" }, { en: "Indian", ar: "هندية" }, { en: "Lebanese", ar: "لبناني" }];
  const MANAGERS = [{ en: "Khaled Abdullah", ar: "خالد عبدالله" }, { en: "Sara Al-Hamad", ar: "سارة الحمد" }, { en: "Yousef Al-Nasser", ar: "يوسف الناصر" }, { en: "Dana Al-Roumi", ar: "دانة الرومي" }];
  const AREAS = [["Khaitan", "خيطان"], ["Salmiya", "السالمية"], ["Hawalli", "حولي"], ["Jabriya", "الجابرية"], ["Mangaf", "المنقف"], ["Fintas", "الفنطاس"], ["Sharq", "شرق"], ["Farwaniya", "الفروانية"]];
  const COMPANIES = [["Gulf Line Trading Co.", "شركة خط الخليج التجارية"], ["Noor Al-Bahar Restaurants", "مطاعم نور البحر"], ["Al-Wasl Logistics", "الوصل للخدمات اللوجستية"], ["Bayan Medical Clinic", "عيادة بيان الطبية"], ["Sadeem Tech Solutions", "سديم للحلول التقنية"]];
  const SPONSORS = [["Al-Ghanim Trading Co.", "شركة الغانم التجارية"], ["Gulf Engineering Group", "مجموعة الخليج الهندسية"], ["Al-Sayer Holding", "الساير القابضة"]];
  const PROPS = [["Warba Tower", "برج وربة"], ["Salmiya Residence", "سكن السالمية"], ["Khaitan Gardens", "حدائق خيطان"], ["Sharq Business Center", "مركز شرق للأعمال"], ["Mangaf Plaza", "المنقف بلازا"]];
  const METHODS = ["knet", "knet", "visa", "applepay", "cash"];
  const DOCS = [["Civil ID — front", "البطاقة المدنية — الأمام", "jpg"], ["Civil ID — back", "البطاقة المدنية — الخلف", "jpg"], ["Passport", "جواز السفر", "pdf"], ["Marriage certificate", "عقد الزواج", "pdf"], ["Wife civil ID", "البطاقة المدنية للزوجة", "jpg"], ["Child civil ID", "البطاقة المدنية للابن", "jpg"], ["Wife passport", "جواز سفر الزوجة", "pdf"]];
  let invNo = 10420, payNo = 24800;
  const T = [];
  for (let i = 0; i < 46; i++) {
    let nameEn, nameAr, kw = true;
    let nat = { en: "Kuwaiti", ar: "كويتي" };
    if (i % 6 === 5) { const k = (i / 6 | 0) % EXPAT.length, e = EXPAT[k]; nameEn = e[0]; nameAr = e[1]; kw = false; nat = NATS[k]; }
    else { const f = FIRST[(i * 7) % FIRST.length], l = LAST[(i * 4 + (i / 5 | 0)) % LAST.length]; nameEn = f[0] + " " + l[0]; nameAr = f[1] + " " + l[1]; }
    const company = i % 9 === 4 ? COMPANIES[(i / 9 | 0) % COMPANIES.length] : null;
    const status = i % 5 === 3 ? "inactive" : "active";
    const area = AREAS[i % AREAS.length];
    const blk = 1 + Math.floor(rnd() * 12), st = 1 + Math.floor(rnd() * 40), bl = 1 + Math.floor(rnd() * 60);
    const yy = String(70 + Math.floor(rnd() * 30)).padStart(2, "0"), mm = String(1 + Math.floor(rnd() * 12)).padStart(2, "0"), dd = String(1 + Math.floor(rnd() * 28)).padStart(2, "0");
    const em = nameEn.toLowerCase().replace(/al-/g, "al").replace(/[^a-z ]/g, "").split(" ").join(".");
    const t = {
      id: "t" + (i + 1), nameEn, nameAr, nat, company: company && { en: company[0], ar: company[1] },
      email: i % 7 === 6 ? "" : em + (company ? "@" + company[0].split(" ")[0].toLowerCase() + ".com.kw" : pick(["@gmail.com", "@outlook.com", "@hotmail.com"])),
      mobile: pick(["5", "6", "6", "9"]) + digits(7),
      civilId: "2" + yy + mm + dd + digits(5),
      manager: i % 10 < 7 ? MANAGERS[0] : MANAGERS[1 + (i % 3)], status,
      address: { en: `${area[0]} - Block ${blk} - Street ${st} - Building ${bl}`, ar: `${area[1]} - قطعة ${blk} - شارع ${st} - مبنى ${bl}` },
      sponsor: kw ? null : (() => { const s = SPONSORS[i % SPONSORS.length]; return { en: s[0], ar: s[1] }; })(),
      paci: i % 4 === 2 ? "" : digits(8),
    };
    const owes = status === "active" ? rnd() < 0.45 : i % 10 === 3;
    const nC = status === "inactive" ? 1 + Math.floor(rnd() * 2) : 1 + Math.floor(rnd() * 3);
    const contracts = [], invoices = [];
    for (let c = 0; c < nC; c++) {
      const p = PROPS[(i + c * 2) % PROPS.length];
      const rent = 250 + Math.floor(rnd() * 38) * 25;
      const active = status === "active" && (c === 0 || rnd() < 0.5);
      const startMonthsAgo = active ? 4 + Math.floor(rnd() * 14) : 14 + Math.floor(rnd() * 12);
      const start = new Date(NOW.getFullYear(), NOW.getMonth() - startMonthsAgo, 1);
      const end = active ? new Date(start.getFullYear() + (startMonthsAgo > 11 ? 2 : 1), start.getMonth(), 0) : new Date(start.getFullYear() + 1, start.getMonth(), 0);
      if (active && i % 8 === 1 && c === 0) end.setTime(NOW.getTime() + 18 * day);
      const ct = { id: "c" + i + c, prop: { en: p[0], ar: p[1] }, kind: pick(["apt", "apt", "shop", "office"]), unit: String((1 + Math.floor(rnd() * 18)) * (1 + Math.floor(rnd() * 6)) + 0), start, end, rent, active, flexible: rnd() < 0.3, pending: 0 };
      contracts.push(ct);
      const last = active ? new Date(NOW.getFullYear(), NOW.getMonth() + 1, 1) : new Date(end.getFullYear(), end.getMonth(), 1);
      for (let m = new Date(start); m <= last; m = new Date(m.getFullYear(), m.getMonth() + 1, 1)) {
        const due = new Date(m.getFullYear(), m.getMonth(), 5);
        const pEnd = new Date(m.getFullYear(), m.getMonth() + 1, 0);
        invoices.push({ id: "i" + invNo, no: invNo++, type: "rent", month: m, period: [m, pEnd], due, amount: rent, contract: ct.id });
        const ex = (type, amt, off = 0) => invoices.push({ id: "i" + invNo, no: invNo++, type, month: m, period: [m, pEnd], due: new Date(due.getTime() + off * day), amount: amt, contract: ct.id });
        if (+m === +new Date(start.getFullYear(), start.getMonth(), 1) || m.getTime() <= start.getTime()) { ex("deposit", rent); ex("contract", 25); }
        if (ct.kind === "apt" && i % 3 === 0) ex("internet", 15);
        if (ct.kind !== "apt" && i % 2 === 0) ex("service", 20 + (i % 4) * 5);
        if (i % 4 === 1) ex("parking", 10);
        if (m.getMonth() === 0) ex("govfees", 30, 20);
        if (m.getMonth() === 6) ex("municipality", 12.5, 20);
        if (rnd() < 0.08) ex(rnd() < 0.5 ? "maintenance" : "cleaning", 15 + Math.floor(rnd() * 60000) / 1000, 7);
        if (m.getMonth() % 3 === 0) invoices.push({ id: "i" + invNo, no: invNo++, type: rnd() < 0.5 ? "water" : "electricity", month: m, period: [m, pEnd], due: new Date(due.getTime() + 10 * day), amount: 8 + Math.floor(rnd() * 45000) / 1000, contract: ct.id });
      }
    }
    invoices.sort((a, b) => b.due - a.due);
    let unpaidLeft = owes ? 1 + Math.floor(rnd() * 3) : 0;
    invoices.forEach((v) => {
      if (v.due > NOW) { v.status = "pending"; return; }
      if (unpaidLeft > 0 && v.type === "rent") { unpaidLeft--; v.status = NOW - v.due > 30 * day ? "overdue" : "due"; return; }
      if (unpaidLeft > 0 && rnd() < 0.5) { v.status = NOW - v.due > 30 * day ? "overdue" : "due"; return; }
      v.status = v.type !== "rent" && rnd() < 0.12 ? "cancelled" : "paid";
    });
    invoices.forEach((v) => { if (v.status === "due" || v.status === "overdue") contracts.find((c) => c.id === v.contract).pending += v.amount; });
    const paid = invoices.filter((v) => v.status === "paid").slice().reverse();
    const payments = [];
    for (let k = 0; k < paid.length;) {
      const n = Math.min(paid.length - k, rnd() < 0.7 ? 1 : 2 + Math.floor(rnd() * 2));
      const grp = paid.slice(k, k + n); k += n;
      const on = new Date(grp[grp.length - 1].due.getTime() - Math.floor(rnd() * 4) * day + (9 + Math.floor(rnd() * 9)) * 3600000);
      if (rnd() < 0.06) payments.push({ id: "p" + payNo, no: "PAY-" + payNo++, on: new Date(on.getTime() - 2 * day), method: pick(METHODS.slice(0, 4)), count: n, invNos: grp.map((v) => v.no), amount: grp.reduce((s, v) => s + v.amount, 0), status: "pfailed" });
      payments.push({ id: "p" + payNo, no: "PAY-" + payNo++, on, method: pick(METHODS), count: n, invNos: grp.map((v) => v.no), amount: grp.reduce((s, v) => s + v.amount, 0), status: "ppaid" });
    }
    payments.reverse();
    const nd = i % 11 === 7 ? 0 : 2 + Math.floor(rnd() * 5);
    const documents = DOCS.slice(0, nd).map((d, k) => ({ id: "d" + i + k, en: d[0], ar: d[1], ext: d[2], size: d[2] === "pdf" ? 400000 + Math.floor(rnd() * 3000000) : 150000 + Math.floor(rnd() * 1800000), on: new Date(contracts[0].start.getTime() - (3 + k) * day) }));
    t.contracts = contracts.sort((a, b) => b.start - a.start); t.invoices = invoices; t.payments = payments; t.documents = documents;
    t.due = invoices.filter((v) => v.status === "due" || v.status === "overdue").reduce((s, v) => s + v.amount, 0);
    t.overdue = invoices.filter((v) => v.status === "overdue").reduce((s, v) => s + v.amount, 0);
    T.push(t);
  }
  const TDOCS = [["civil-id-front.jpg", "البطاقة-المدنية-امام.jpg", 1.2], ["civil-id-back.jpg", "البطاقة-المدنية-خلف.jpg", 1.1], ["passport.pdf", "جواز-السفر.pdf", 2.4], ["marriage-certificate.pdf", "عقد-الزواج.pdf", 0.9]];
  T.forEach((t, k) => { const n = k % 6 === 4 ? 0 : 2 + (k % 3); t.docs = TDOCS.slice(0, n).map((x, j) => ({ id: t.id + "d" + j, name: x[0], nameAr: x[1], size: x[2] * 1048576 })); });
  const COURTS = [["Capital Court · Rent Circuit", "محكمة العاصمة · دائرة الإيجارات"], ["Hawalli Court · Rent Circuit", "محكمة حولي · دائرة الإيجارات"], ["Farwaniya Court · Rent Circuit", "محكمة الفروانية · دائرة الإيجارات"]];
  T.forEach((t, k) => { if (t.overdue > 0 && k % 4 === 1) { const c = COURTS[k % 3]; t.legal = { no: "2026/" + (1400 + k * 37), court: { en: c[0], ar: c[1] }, stage: k % 8 === 1 ? { en: "Judgment issued, enforcement in progress", ar: "صدر الحكم وجارٍ التنفيذ" } : { en: "Next hearing 14 Dec 2026", ar: "الجلسة القادمة 14 ديسمبر 2026" } }; } });
  T.forEach((t, k) => { t.mobileOk = k % 5 !== 3; t.emailOk = !!t.email && k % 4 !== 2; });
  T.forEach((t, k) => { if (t.due > 0 && k % 3 === 0) t.lastReminder = new Date(NOW.getTime() - (2 + (k % 5) * 3) * 3600000); });
  window.TENANTS = T;
  window.NOW = NOW;
  window.UKIND_T = { apt: ["Apartment", "شقة"], shop: ["Shop", "محل"], office: ["Office", "مكتب"] };
  window.MANAGERS = MANAGERS;
})();
