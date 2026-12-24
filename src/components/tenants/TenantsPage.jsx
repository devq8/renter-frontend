// Tenants list (Warba design: ../mullak_frontend_web/src/design/mullak/TenantsBody.dc.html). Rows:
// /api/tenants/, each with the caller's figures (their own contracts with the
// tenant; all companies for an admin, who also sees whom the tenant rents
// from). Desktop: a table with filters and sorting in the headers and a totals
// row; tablet: fewer columns, row actions in the ⋮ menu; phones: search and
// cards. A row opens the tenant (/tenants/:id).
//
// Only admins edit a tenant (a profile is shared by every company the tenant
// rents from); there is no delete. See model.js.
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { LangProvider, useLang } from "../auth/flow/lang";
import KpiCarousel from "../../utils/KpiCarousel";
import { useAccount } from "../../utils/auth/account";
import { getTenantRows } from "../../utils/api/tenants";
import { buildSummary, buildTenant, filterTenants, sortTenants } from "./model";
import { useCopyLink, useReminder, useReveal } from "./common";
import { Amt, Avatar, Btn, Crumbs, DI, Empty, ErrorCard, GCard, HeadPop, Kpi, KpiNavy, Menu, More, PopLbl, PopOpt, PopSearch, PopSep, Skel, Status, Table, kd, useMode } from "./ui";
import { EditTenantModal, InviteModal, RemindModal } from "./modals";

// Copy the payment link, remind (after a confirm window), and the ⋮ menu: view,
// and edit for admins. On tablets everything sits in the menu.
function Actions({ t, mode, tr, en, dir, onOpen, onEdit, isAdmin }) {
  const [copied, copy] = useCopyLink(t, tr);
  const r = useReminder(t, { tr, en });
  const [asking, setAsking] = useState(false);
  const tablet = mode === "tablet";
  const copyLbl = copied ? tr("تم النسخ", "Copied") : tr("نسخ رابط الدفع", "Copy payment link");
  const stop = (f) => (e) => {
    e.stopPropagation();
    f();
  };
  return (
    <div className="tp-acts" onClick={(e) => e.stopPropagation()}>
      {!tablet && (
        <>
          <button type="button" className={`tp-ib${copied ? " ok" : ""}`} aria-label={copyLbl} title={copyLbl} disabled={!t.upi} onClick={stop(copy)}>
            <DI name={copied ? "check" : "copy"} size={16} />
          </button>
          <span className="tp-ibw" title={r.label}>
            <button type="button" className="tp-ib" aria-label={r.label} disabled={r.off} onClick={stop(() => setAsking(true))}>
              <DI name="bell" size={16} />
            </button>
          </span>
        </>
      )}
      <Menu
        label={tr("خيارات", "Options")}
        items={[
          tablet && { icon: "link", label: tr("نسخ رابط الدفع", "Copy payment link"), on: copy, disabled: !t.upi },
          tablet && { icon: "bell", label: r.label, on: () => setAsking(true), disabled: r.off },
          tablet && { sep: true },
          { icon: "eye", label: tr("عرض المستأجر", "View tenant"), on: () => onOpen(t) },
          isAdmin && { icon: "edit", label: tr("تعديل المستأجر", "Edit tenant"), on: () => onEdit(t) },
        ]}
      />
      {asking && <RemindModal t={t} r={r} tr={tr} en={en} dir={dir} onClose={() => setAsking(false)} />}
    </div>
  );
}

function ListSkeleton({ mode }) {
  if (mode === "mobile")
    return (
      <div className="tp-pgrid" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className="tp-gcard">
            <div className="tp-gc-h">
              <Skel w={40} h={40} r={20} />
              <div className="tp-stack" style={{ flex: 1, gap: 8 }}>
                <Skel w="60%" h={14} />
                <Skel w="80%" h={11} />
              </div>
            </div>
            <div className="tp-gc-b">
              {[0, 1, 2, 3].map((k) => (
                <div key={k} className="tp-tf" style={{ gap: 8 }}>
                  <Skel w={60} h={9} />
                  <Skel w={100} h={13} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  const cols = mode === "tablet" ? [200, 90, 120, 110, 90, 40] : [240, 120, 110, 70, 70, 120, 120, 90, 110];
  return (
    <section className="tp-card" aria-busy="true">
      <div className="tp-skrow" style={{ borderTop: 0 }}>
        {cols.map((w, i) => (
          <Skel key={i} w={w * 0.4} h={10} />
        ))}
      </div>
      {Array.from({ length: 8 }).map((_, r) => (
        <div key={r} className="tp-skrow">
          {cols.map((w, i) =>
            i === 0 ? (
              <div key={i} style={{ display: "flex", gap: 10, alignItems: "center", width: w }}>
                <Skel w={36} h={36} r={18} />
                <div className="tp-stack" style={{ flex: 1, gap: 7 }}>
                  <Skel w="75%" h={12} />
                  <Skel w="90%" h={10} />
                </div>
              </div>
            ) : (
              <Skel key={i} w={w * (0.55 + ((r + i) % 3) * 0.15)} h={12} />
            ),
          )}
        </div>
      ))}
    </section>
  );
}

function TenantsView() {
  const { en, dir, lang, tr } = useLang();
  const mode = useMode();
  const tablet = mode === "tablet";
  const navigate = useNavigate();
  const isAdmin = !!useAccount().data?.is_admin;
  const [q, setQ] = useState("");
  const [cf, setCf] = useState({});
  const [sort, setSort] = useState(null);
  const [inviting, setInviting] = useState(false);
  const [editing, setEditing] = useState(null);

  const listQ = useQuery(["tenants", "rows"], getTenantRows);
  const all = useMemo(() => (listQ.data || []).map((t) => buildTenant(t, en)), [listQ.data, en]);
  const list = useMemo(() => filterTenants(all, cf, q), [all, cf, q]);
  const sorted = useMemo(() => sortTenants(list, sort, en), [list, sort, en]);
  const inf = useReveal(sorted, 12);
  const s = useMemo(() => buildSummary(all), [all]);
  const late = all.filter((t) => t.overdue > 0).length;
  const open = (t) => navigate(`/tenants/${t.id}`);
  const setF = (k, v) => setCf((o) => ({ ...o, [k]: v }));
  const filtered = Object.values(cf).some(Boolean) || !!q.trim();

  // ---- Header filters (design th / hb) ----
  const cnt = (pred) => all.filter(pred).length;
  const allL = tr("الكل", "All");
  const clear = (close, patch) => (
    <>
      <PopSep />
      <button
        type="button"
        className="tp-lnk"
        onClick={() => {
          patch();
          close();
        }}
      >
        {tr("مسح", "Clear")}
      </button>
    </>
  );
  const opt = (key, on, pick, label, n, close) => (
    <PopOpt
      key={key}
      on={on}
      n={n}
      onPick={() => {
        pick();
        close();
      }}
    >
      {label}
    </PopOpt>
  );
  const searchHead = (key, label, title, o = {}) => (
    <HeadPop label={label} title={title} icon="search" active={!!cf[key]} width={o.w || 260}>
      {(close) => (
        <>
          <PopSearch value={cf[key] || ""} onChange={(v) => setF(key, v)} placeholder={title} dir={o.ltr ? "ltr" : dir} numeric={o.numeric} onDone={close} />
          {cf[key] && clear(close, () => setF(key, ""))}
        </>
      )}
    </HeadPop>
  );
  const natOpts = [...new Map(all.filter((t) => t.nat).map((t) => [t.natCode, t.nat])).values()].sort((a, b) => a.txt.localeCompare(b.txt, lang));
  const natHead = (
    <HeadPop label={tr("الجنسية", "Nationality")} title={tr("التصفية حسب الجنسية", "Filter by nationality")} active={!!cf.nt}>
      {(close) => (
        <>
          {opt("all", !cf.nt, () => setF("nt", ""), allL, all.length, close)}
          {natOpts.map((n) =>
            opt(
              n.code,
              cf.nt === n.code,
              () => setF("nt", n.code),
              <>
                {n.flag && <span aria-hidden="true">{n.flag}</span>} {n.txt}
              </>,
              cnt((t) => t.natCode === n.code),
              close,
            ),
          )}
        </>
      )}
    </HeadPop>
  );
  const sortOpts = (key, close) => [
    opt("none", !sort || sort.key !== key, () => setSort(null), tr("الترتيب الافتراضي", "Default order"), null, close),
    opt("desc", sort?.key === key && sort.dir === "desc", () => setSort({ key, dir: "desc" }), tr("الأعلى أولاً", "Highest first"), null, close),
    opt("asc", sort?.key === key && sort.dir === "asc", () => setSort({ key, dir: "asc" }), tr("الأقل أولاً", "Lowest first"), null, close),
  ];
  const rentHead = (
    <HeadPop label={tr("إجمالي الإيجار الشهري", "Total monthly rent")} title={tr("ترتيب حسب الإيجار", "Sort by rent")} icon="sort" active={sort?.key === "r"} end={en}>
      {(close) => (
        <>
          <PopLbl>{tr("الترتيب", "Sort")}</PopLbl>
          {sortOpts("r", close)}
        </>
      )}
    </HeadPop>
  );
  const dueHead = (
    <HeadPop label={tr("المبلغ المستحق", "Amount due")} title={tr("ترتيب وتصفية حسب المستحق", "Sort and filter by amount due")} icon="sort" active={sort?.key === "d" || !!cf.d} end={en} width={240}>
      {(close) => (
        <>
          <PopLbl>{tr("الترتيب", "Sort")}</PopLbl>
          {sortOpts("d", close)}
          <PopSep />
          <PopLbl>{tr("التصفية", "Filter")}</PopLbl>
          {opt("all", !cf.d, () => setF("d", ""), allL, all.length, close)}
          {opt("yes", cf.d === "yes", () => setF("d", "yes"), tr("عليه مبلغ مستحق", "Has amount due"), s.owing, close)}
          {opt("over", cf.d === "over", () => setF("d", "over"), tr("عليه مبلغ متأخر", "Has overdue amount"), late, close)}
          {opt("none", cf.d === "none", () => setF("d", "none"), tr("لا يوجد مستحق", "Nothing due"), all.length - s.owing, close)}
        </>
      )}
    </HeadPop>
  );
  const stHead = (
    <HeadPop label={tr("الحالة", "Status")} title={tr("التصفية حسب الحالة", "Filter by status")} active={!!cf.s} width={200}>
      {(close) => (
        <>
          {opt("all", !cf.s, () => setF("s", ""), allL, all.length, close)}
          {opt("active", cf.s === "active", () => setF("s", "active"), tr("نشط", "Active"), s.active, close)}
          {opt("inactive", cf.s === "inactive", () => setF("s", "inactive"), tr("غير نشط", "Inactive"), s.inactive, close)}
        </>
      )}
    </HeadPop>
  );

  // ---- Cells ----
  const nat = (t) =>
    t.nat ? (
      <span className="nw">
        {t.nat.flag && (
          <span aria-hidden="true" className="tp-flag" style={{ marginInlineEnd: 8 }}>
            {t.nat.flag}
          </span>
        )}
        {t.nat.txt}
      </span>
    ) : (
      <span className="tp-mut">—</span>
    );
  const who = (t, extra) => (
    <div className="tp-who">
      <Avatar name={t.avatarName} size={36} />
      <span>
        <span className="tp-tnl" dir="auto">
          {t.name}
        </span>
        <span className="tp-sub num" dir="ltr">
          {t.civilId}
        </span>
        {extra}
        {isAdmin && t.companiesTxt && (
          <span className="tp-sub" title={t.companies.join(" · ")}>
            {tr("يستأجر من ", "Rents from ")}
            {t.companiesTxt}
          </span>
        )}
      </span>
    </div>
  );
  // Overdue: red "Overdue"; owed: amber; nothing: "Nothing due".
  // TODO(mullak): the design shows "Due 15/12/2026" for an amount that is due
  // but not yet late; that needs a next-due-date field on /api/tenants/ rows.
  const due = (t) => (
    <div className="tp-stack">
      <span className={`num tp-strong ${t.overdue > 0 ? "tp-red" : t.due > 0 ? "tp-amber" : "tp-mut"}`}>{t.due > 0 ? <Amt v={t.due} en={en} /> : "—"}</span>
      {(t.overdue > 0 || !(t.due > 0)) && <span className={`tp-sub${t.overdue > 0 ? " tp-red" : ""}`}>{t.overdue > 0 ? tr("متأخر", "Overdue") : tr("لا يوجد", "Nothing due")}</span>}
    </div>
  );
  const actions = (t) => <Actions t={t} mode={mode} tr={tr} en={en} dir={dir} isAdmin={isAdmin} onOpen={open} onEdit={setEditing} />;
  const mobileCell = (t) => (
    <span className="num tp-strong" dir="ltr" style={{ fontWeight: 400 }}>
      {t.mobileFull}
    </span>
  );
  const tenantHead = searchHead("n", tr("المستأجر", "Tenant"), tr("الاسم أو الرقم المدني", "Name or civil ID"), { w: 280 });
  const mobHead = searchHead(tablet ? "mc" : "m", tr("الهاتف", "Mobile"), tr("رقم الهاتف", "Mobile number"), { ltr: true, numeric: true, w: 240 });
  const cols = tablet
    ? [
        { key: "n", head: tenantHead, render: (t) => who(t, <span className="tp-sub">{nat(t)}</span>) },
        {
          key: "k",
          head: tr("العقود", "Contracts"),
          w: 92,
          nowrap: true,
          render: (t) => (
            <div className="tp-stack">
              <span className="num tp-strong">{tr(`${t.active} نشطة`, `${t.active} active`)}</span>
              <span className="num tp-sub">{tr(`من ${t.contracts}`, `of ${t.contracts}`)}</span>
            </div>
          ),
        },
        { key: "mc", head: mobHead, w: 130, nowrap: true, render: mobileCell },
        { key: "d", head: dueHead, w: 120, align: "end", nowrap: true, render: due },
        { key: "s", head: stHead, w: 100, nowrap: true, render: (t) => <Status s={t.status} tr={tr} /> },
        { key: "a", head: <span className="sr-only">{tr("الإجراءات", "Actions")}</span>, w: 52, render: actions },
      ]
    : [
        { key: "n", head: tenantHead, render: (t) => who(t) },
        { key: "m", head: mobHead, nowrap: true, render: mobileCell },
        { key: "nt", head: natHead, nowrap: true, render: nat },
        { key: "ka", head: tr("العقود السارية", "Active contracts"), cls: "wrap", render: (t) => <span className="num tp-strong">{t.active}</span> },
        { key: "kt", head: tr("إجمالي العقود", "Total contracts"), cls: "wrap", render: (t) => <span className="num">{t.contracts}</span> },
        { key: "r", head: rentHead, align: "end", nowrap: true, render: (t) => (t.rent ? <span className="tp-strong"><Amt v={t.rent} en={en} /></span> : <span className="tp-mut">—</span>) },
        { key: "d", head: dueHead, align: "end", nowrap: true, render: due },
        { key: "s", head: stHead, nowrap: true, render: (t) => <Status s={t.status} tr={tr} /> },
        { key: "a", head: tr("الإجراءات", "Actions"), cls: "tp-end", nowrap: true, render: actions },
      ];

  const shownRent = inf.shown.reduce((a, t) => a + t.rent, 0);
  const shownDue = inf.shown.reduce((a, t) => a + t.due, 0);
  const anyLate = inf.shown.some((t) => t.overdue > 0);
  const countTxt = tr(`عرض ${inf.shown.length} من ${inf.total} مستأجراً`, `Showing ${inf.shown.length} of ${inf.total} ${inf.total === 1 ? "tenant" : "tenants"}`);
  const showing = (
    <>
      <span>{countTxt}</span>
      {inf.done && (
        <span className="tp-ok-l">
          <DI name="check" size={14} />
          {tr("تم تحميل الكل", "All loaded")}
        </span>
      )}
    </>
  );
  const dueTot = (
    <b className={anyLate ? "tp-red" : undefined}>
      <Amt v={shownDue} en={en} />
    </b>
  );
  const foot = tablet
    ? [{ content: showing, span: 3 }, { content: dueTot, cls: "kdc" }, { span: 2 }]
    : [
        { content: showing, span: 5 },
        {
          content: (
            <b>
              <Amt v={shownRent} en={en} />
            </b>
          ),
          cls: "kdc",
        },
        { content: dueTot, cls: "kdc" },
        { span: 2 },
      ];
  const loadingMore = tr("جارٍ تحميل المزيد…", "Loading more…");

  let body;
  if (listQ.isLoading) body = <ListSkeleton mode={mode} />;
  else if (listQ.isError) body = <ErrorCard tr={tr} title={tr("تعذّر تحميل المستأجرين", "We couldn't load your tenants")} onRetry={() => listQ.refetch()} />;
  else if (!all.length)
    body = (
      <section className="tp-card">
        <Empty
          icon="users"
          title={tr("لا يوجد مستأجرون بعد", "No tenants yet")}
          msg={tr("يظهر المستأجرون هنا بعد تسجيلهم عبر رابط الدعوة وربطهم بأحد عقودك.", "Tenants appear here once they register through your invite link and are linked to one of your contracts.")}
          action={
            <Btn icon="wa" onClick={() => setInviting(true)}>
              {tr("إرسال رابط التسجيل", "Send signup link")}
            </Btn>
          }
        />
      </section>
    );
  else if (mode === "mobile")
    body = (
      <div className="tp-pgrid">
        {!list.length && (
          <Empty
            compact
            icon="search"
            title={q.trim() ? tr(`لا يوجد مستأجرون يطابقون «${q.trim()}»`, `No tenants match “${q.trim()}”`) : tr("لا يوجد ما يطابق هذا الفلتر", "Nothing matches this filter")}
            msg={tr("جرّب اسماً أو رقم هاتف أو رقماً مدنياً أو بريداً مختلفاً.", "Try a different name, mobile, civil ID or email.")}
            action={
              <Btn
                variant="outline"
                onClick={() => {
                  setQ("");
                  setCf({});
                }}
              >
                {tr("مسح البحث", "Clear search")}
              </Btn>
            }
          />
        )}
        {inf.shown.map((t) => (
          <GCard
            key={t.id}
            onClick={() => open(t)}
            head={
              <>
                <div className="tp-who">
                  <Avatar name={t.avatarName} size={40} />
                  <span>
                    <span className="tp-tnl" dir="auto">
                      {t.name}
                    </span>
                    <span className="tp-sub" dir={t.email ? "ltr" : undefined}>
                      {t.email || tr("لا يوجد بريد", "No email")}
                    </span>
                  </span>
                </div>
                <Status s={t.status} tr={tr} />
              </>
            }
            facts={[
              [
                tr("الهاتف", "Mobile"),
                <span className="num" dir="ltr">
                  {t.mobileFull}
                </span>,
              ],
              [
                tr("الرقم المدني", "Civil ID"),
                <span className="num" dir="ltr">
                  {t.civilId || "—"}
                </span>,
              ],
              [tr("الجنسية", "Nationality"), nat(t)],
              [tr("العقود", "Contracts"), <span className="num">{tr(`${t.active} نشطة من ${t.contracts}`, `${t.active} active of ${t.contracts}`)}</span>],
              [tr("المبلغ المستحق", "Amount due"), <span className={t.overdue > 0 ? "tp-red" : t.due > 0 ? "tp-amber" : "tp-mut"}>{t.due > 0 ? <Amt v={t.due} en={en} /> : "—"}</span>],
              ...(isAdmin && t.companiesTxt ? [[tr("يستأجر من", "Rents from"), t.companiesTxt]] : []),
            ]}
          />
        ))}
        {list.length > 0 &&
          (inf.done ? (
            <div className="tp-done">
              <DI name="check" size={16} />
              {tr("تم تحميل الكل", "All loaded")}
            </div>
          ) : (
            <More ref={inf.sent}>{loadingMore}</More>
          ))}
      </div>
    );
  else
    body = (
      <section className="tp-card" aria-label={tr("المستأجرون", "Tenants")}>
        <Table cols={cols} rows={inf.shown} onRow={open} className={tablet ? "tab fix" : ""} foot={list.length ? foot : null} />
        {!inf.done && <More ref={inf.sent}>{loadingMore}</More>}
        {!list.length && filtered && (
          <Empty
            icon="users"
            title={tr("لا يوجد ما يطابق هذا الفلتر", "Nothing matches this filter")}
            msg={tr("جرّب فلتراً أو كلمة بحث مختلفة.", "Try a different filter or search term.")}
            action={
              <button
                type="button"
                className="tp-lnk"
                onClick={() => {
                  setCf({});
                  setSort(null);
                }}
              >
                {tr("مسح الفلتر", "Clear filter")}
              </button>
            }
          />
        )}
      </section>
    );

  const ready = !listQ.isLoading && !listQ.isError && all.length > 0;
  const sub = ready ? tr(`${all.length} مستأجراً مرتبطاً بعقودك`, `${all.length} tenants linked to your contracts`) : tr("المستأجرون المرتبطون بعقودك", "Tenants linked to your contracts");
  const inviteLbl = tr("إرسال رابط التسجيل", "Send signup link");
  return (
    <div className="tnp" dir={dir} lang={lang}>
      <main className="tp-page">
        <Crumbs en={en} tr={tr} items={[[tr("المستأجرون", "Tenants")]]} />
        <div className="tp-phd list">
          <div className="tp-pht">
            <h1 className="tp-h1">{tr("المستأجرون", "Tenants")}</h1>
            <span className="tp-phs">{sub}</span>
          </div>
          {!listQ.isError &&
            (mode === "mobile" ? (
              <button type="button" className="tp-inv-ico" onClick={() => setInviting(true)} aria-label={inviteLbl} title={inviteLbl}>
                <DI name="wa" size={20} />
              </button>
            ) : (
              <Btn icon="wa" onClick={() => setInviting(true)}>
                {inviteLbl}
              </Btn>
            ))}
        </div>

        {listQ.isLoading && (
          <div className="tp-kpis" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <Skel key={i} h={136} r={20} />
            ))}
          </div>
        )}
        {ready && (
          <KpiCarousel className="tp-kpis" tr={tr} aria-label={tr("ملخص المستأجرين", "Tenants at a glance")} role="region">
            <KpiNavy label={tr("المستأجرون", "Tenants")} icon="users" value={String(s.total)} unit={tr("مستأجراً", "tenants")} delta={tr(`${s.active} نشط · ${s.inactive} غير نشط`, `${s.active} active · ${s.inactive} inactive`)} />
            <Kpi label={tr("المستأجرون النشطون", "Active tenants")} icon="userCheck" value={String(s.active)} unit={tr(`من ${s.total}`, `of ${s.total}`)} delta={tr("لديهم عقد ساري", "With a contract in force")} />
            <Kpi
              label={tr("المبلغ المستحق", "Amount due")}
              icon="cash"
              value={kd(s.due)}
              unit={tr("د.ك", "KD")}
              delta={tr(`${s.owing} مستأجرين عليهم إيجار`, `${s.owing} ${s.owing === 1 ? "tenant owes" : "tenants owe"} rent`)}
              deltaTone={s.owing ? "warning" : "muted"}
            />
            <Kpi
              label={tr("المبلغ المتأخر", "Overdue amount")}
              icon="alert"
              tone="danger"
              value={kd(s.overdue)}
              unit={tr("د.ك", "KD")}
              delta={tr(`تجاوز تاريخ الاستحقاق · ${late} مستأجرين`, `Past the due date · ${late} ${late === 1 ? "tenant" : "tenants"}`)}
              deltaTone="danger"
            />
          </KpiCarousel>
        )}

        {ready && mode === "mobile" && (
          <div className="tp-tool">
            <div className="tp-sbox">
              <DI name="search" size={18} />
              <input
                type="search"
                dir={dir}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={tr("ابحث بالاسم أو الهاتف أو الرقم المدني أو البريد", "Search by name, mobile, civil ID or email")}
                aria-label={tr("البحث في المستأجرين", "Search tenants")}
              />
              {q && (
                <button type="button" aria-label={tr("مسح", "Clear")} onClick={() => setQ("")}>
                  <DI name="close" size={16} />
                </button>
              )}
            </div>
            {q.trim() && (
              <span className="tp-qm num" aria-live="polite">
                {tr(`${list.length} من ${all.length} مطابق`, `${list.length} of ${all.length} match`)}
              </span>
            )}
          </div>
        )}
        {body}
      </main>
      {inviting && <InviteModal tr={tr} en={en} dir={dir} onClose={() => setInviting(false)} onExisting={(id) => navigate(`/tenants/${id}`)} />}
      {editing && <EditTenantModal t={editing} tr={tr} en={en} dir={dir} onClose={() => setEditing(null)} />}
    </div>
  );
}

// Inside the app Layout the language comes from its provider (the nav's
// language switch); standalone (tests) the page brings its own.
export default function TenantsPage() {
  const outer = useLang();
  if (outer) return <TenantsView />;
  return (
    <LangProvider>
      <TenantsView />
    </LangProvider>
  );
}
