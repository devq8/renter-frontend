// Turns the dashboard API responses into what the home page shows. Pure, so
// it is tested without rendering (see model.test.js).
//
// Inputs:
//   collections: /api/dashboard/last_collections/ — one entry per property,
//     last_year_collections[0] is the current month, [1] the previous one.
//   overdue: /api/invoices/?status=overdue — flat invoice list.
//   profile: /api/profile/ — used for the greeting name and onboarding steps.

const num = (v) => Number(v) || 0;

export const fmtKD = (n) =>
  num(n).toLocaleString("en-US", {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  });

const pctOf = (part, whole) => (whole > 0 ? Math.round((part / whole) * 100) : 0);

export function monthName(date, en, month = "long") {
  return date.toLocaleString(en ? "en-US" : "ar-KW-u-nu-latn", { month });
}

// Colour tier of a collection rate, as in the design: 90+, 75+, 60+, below.
export const tierOf = (pct) => (pct >= 90 ? 4 : pct >= 75 ? 3 : pct >= 60 ? 2 : 1);

function vacancyLabel(vacant, en) {
  if (en) {
    if (vacant === 0) return "No vacant units";
    return vacant === 1 ? "vacant unit" : "vacant units";
  }
  if (vacant === 0) return "لا توجد وحدات شاغرة";
  if (vacant === 1) return "وحدة شاغرة";
  if (vacant === 2) return "وحدتان شاغرتان";
  return vacant <= 10 ? "وحدات شاغرة" : "وحدة شاغرة";
}

// One of the two boxes on a property card: rent or utility invoices due this
// month, from LastCollectionsSerializer.current_month.
function invoiceTile(paid, total, kind, en) {
  const left = total - paid;
  const t = (ar, english) => (en ? english : ar);
  let sub, color;
  if (total === 0) {
    sub = t("لا توجد فواتير", "No invoices");
    color = "var(--text-muted)";
  } else if (left === 0) {
    sub = t("مكتملة", "All paid");
    color = "var(--success)";
  } else {
    sub = kind === "rent" ? t(`${left} متبقية`, `${left} remaining`) : t(`${left} غير مدفوعة`, `${left} unpaid`);
    color = "var(--warning)";
  }
  return {
    label: kind === "rent" ? t("الإيجارات المدفوعة", "Rent paid") : t("فواتير الخدمات", "Utilities paid"),
    paid,
    total,
    width: pctOf(paid, total),
    sub,
    color,
    aria:
      kind === "rent"
        ? t(`${paid} من ${total} فواتير إيجار مدفوعة`, `${paid} of ${total} rent invoices paid`)
        : t(`${paid} من ${total} فواتير ماء وكهرباء مدفوعة`, `${paid} of ${total} water and electricity invoices paid`),
  };
}

export function buildProperty(p, en) {
  const cur = p.last_year_collections?.[0] || {};
  const prev = p.last_year_collections?.[1] || {};
  const curPaid = num(cur.collections);
  const curBilled = num(cur.total_rents);
  const prevPaid = num(prev.collections);
  const prevBilled = num(prev.total_rents);
  const pct = pctOf(curPaid, curBilled);
  const prevPct = pctOf(prevPaid, prevBilled);
  const unitsTotal = num(p.number_of_units);
  const vacant = Math.min(num(p.vacancies), unitsTotal);
  const occupied = unitsTotal - vacant;
  const occPct = pctOf(occupied, unitsTotal);
  const rent = num(p.total_rents);
  return {
    id: p.id,
    // In the page language, else the other one.
    name: (en ? p.name || p.name_ar : p.name_ar || p.name) || "",
    area: (en ? p.address || p.address_ar : p.address_ar || p.address) || "",
    pct,
    prevPct,
    tier: tierOf(pct),
    billed: curBilled > 0,
    curAmt: curPaid,
    prevAmt: prevPaid,
    rent,
    unitsTotal,
    occupied,
    vacant,
    occPct,
    vacLabel: vacancyLabel(vacant, en),
    tiles: p.current_month
      ? {
          rent: invoiceTile(num(p.current_month.rent_paid), num(p.current_month.rent_total), "rent", en),
          utility: invoiceTile(num(p.current_month.utility_paid), num(p.current_month.utility_total), "utility", en),
        }
      : null,
    // Rent lost to empty units, estimated at the property's average rent.
    vacancyLoss: occupied > 0 ? (rent / occupied) * vacant : 0,
  };
}

// Onboarding steps shown until Warba approves the company. Phone is verified
// at sign-up, so it is always done.
export function buildActivation(profile, en) {
  const o = profile?.onboarding;
  if (!o || o.approved) return null;
  const missing = new Set((o.missing || []).map((m) => m.key));
  const required = profile.required_documents || [];
  const docsMissing = required.filter((d) => missing.has(`document:${d.type}`)).length;
  const docsDone = required.length - docsMissing;
  const t = (ar, english) => (en ? english : ar);
  const steps = [
    { label: t("تم التحقق من رقم الهاتف", "Phone number verified"), done: true },
    {
      label: t("الاسم القانوني", "Legal name"),
      done: !missing.has("legal_name") && !missing.has("legal_name_ar"),
    },
    {
      label: profile.company?.account_type === "personal" ? t("العنوان", "Address") : t("بيانات الشركة", "Company details"),
      done: !missing.has("address") && !missing.has("trade_name"),
    },
    { label: t("الحساب البنكي", "Bank account"), done: !missing.has("iban") },
    {
      label: en
        ? `Documents (${docsDone} of ${required.length})`
        : `المستندات (${docsDone} من ${required.length})`,
      done: docsMissing === 0,
    },
  ];
  const pct = o.profile_complete
    ? 100
    : Math.round((steps.filter((s) => s.done).length / steps.length) * 100);
  if (o.profile_complete && !o.submitted)
    return {
      pct,
      steps,
      title: t("جاهز لإرسال طلب التفعيل", "Ready to submit for activation"),
      sub: t(
        "اكتملت بياناتك. أرسل طلب التفعيل لتراجعه وربة وتفعّل حسابك.",
        "Your details are complete. Submit the activation request so Warba can review and activate your account.",
      ),
      cta: t("إرسال الطلب", "Submit request"),
    };
  return o.submitted
    ? {
        pct,
        steps,
        title: t("حسابك قيد المراجعة", "Your account is under review"),
        sub: t(
          "اكتملت بياناتك، وتراجعها وربة الآن لتفعيل حسابك.",
          "Your details are complete. Warba is reviewing them to activate your account.",
        ),
        cta: t("عرض الطلب", "View request"),
      }
    : {
        pct,
        steps,
        title: t("أكمل تفعيل حسابك", "Complete your account activation"),
        sub: t(
          "أضف بيانات شركتك ومستنداتها لتراجع وربة حسابك وتفعّله.",
          "Add your company details and documents so Warba can review and activate your account.",
        ),
        cta: t("إكمال البيانات", "Complete details"),
      };
}

// `person` is any { english_name, arabic_name }: the profile's user, or the
// decoded login token when the profile is unavailable (admins, owners).
export function firstName(person, en) {
  const u = person || {};
  const full = (en ? u.english_name || u.arabic_name : u.arabic_name || u.english_name) || "";
  return full.trim().split(/\s+/)[0] || "";
}

export function buildDashboard({ collections = [], overdue = [], profile, person, en, now = new Date() }) {
  const properties = collections.map((p) => buildProperty(p, en));
  const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const curMonth = monthName(now, en);
  const prevMonth = monthName(prevDate, en);
  const unit = en ? "KD" : "د.ك";
  // In Arabic, figures inside a sentence are isolated so the bidi algorithm
  // keeps "93%" and "5,530.000" in reading order.
  const iso = (x) => (en ? x : `\u2066${x}\u2069`);

  let curPaid = 0, curBilled = 0, prevPaid = 0, prevBilled = 0;
  for (const p of collections) {
    const c = p.last_year_collections?.[0] || {};
    const pr = p.last_year_collections?.[1] || {};
    curPaid += num(c.collections);
    curBilled += num(c.total_rents);
    prevPaid += num(pr.collections);
    prevBilled += num(pr.total_rents);
  }
  const units = properties.reduce((s, p) => s + p.unitsTotal, 0);
  const occupied = properties.reduce((s, p) => s + p.occupied, 0);
  const loss = properties.reduce((s, p) => s + p.vacancyLoss, 0);

  const overdueRent = overdue.filter((inv) => !inv.invoice_type || inv.invoice_type === "Rent");
  const overdueAmt = overdueRent.reduce(
    (s, inv) => s + num(inv.remaining_amount ?? inv.total_due ?? inv.payable_amount),
    0,
  );
  const n = overdueRent.length;

  const hour = now.getHours();
  const name = firstName(profile?.user || person, en);
  const greet = en
    ? (hour < 12 ? "Good morning" : "Good evening") + (name ? `, ${name}` : "")
    : (hour < 12 ? "صباح الخير" : "مساء الخير") + (name ? `، ${name}` : "");

  return {
    unit,
    greet,
    monthLabel: `${curMonth} ${now.getFullYear()}`,
    summary: en
      ? `· ${properties.length} ${properties.length === 1 ? "property" : "properties"} · ${units} units`
      : `· ${properties.length} عقارات · ${units} وحدة`,
    curMonth,
    prevMonth,
    // Row labels on the property cards have 42px; English uses "Nov", "Oct".
    curMonthShort: en ? monthName(now, en, "short") : curMonth,
    prevMonthShort: en ? monthName(prevDate, en, "short") : prevMonth,
    properties,
    activation: buildActivation(profile, en),
    stats: {
      collected: {
        label: en ? `Collected in ${curMonth}` : `المحصّل في ${curMonth}`,
        value: fmtKD(curPaid),
        delta: `${prevMonth}: ${iso(fmtKD(prevPaid))} ${unit} · ${iso(`${pctOf(prevPaid, prevBilled)}%`)}`,
      },
      due: {
        value: fmtKD(Math.max(0, curBilled - curPaid)),
        delta: `${prevMonth}: ${iso(fmtKD(Math.max(0, prevBilled - prevPaid)))} ${unit}`,
      },
      overdue: {
        value: fmtKD(overdueAmt),
        delta: en
          ? n === 0 ? "No overdue invoices" : `${n} overdue ${n === 1 ? "invoice" : "invoices"}`
          : n === 0 ? "لا توجد فواتير متأخرة" : n === 1 ? "فاتورة متأخرة واحدة" : `${n} فواتير متأخرة`,
        dir: n > 0 ? "down" : "up",
      },
      occupancy: {
        pct: pctOf(occupied, units),
        occupied,
        units,
        loss: fmtKD(loss),
      },
    },
  };
}
