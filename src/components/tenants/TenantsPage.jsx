// Tenants list, ported from the Claude Design file src/design/Property Management
// Dashboard/ten/list.jsx (TenantsList). Rows: /api/tenants/, each with the
// caller's figures (their own contracts with the tenant; all companies for an
// admin, who also sees whom the tenant rents from). Desktop: a table with
// filters in the headers, sorting and a totals row; tablet: fewer columns and
// a row menu; phones: search and cards. A row opens the tenant (/tenants/:id).
//
// Only admins edit a tenant (a profile is shared by every company the tenant
// rents from); there is no delete. See model.js.
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { LangProvider, useLang } from "../auth/flow/lang";
import { Button, Spinner } from "../auth/flow/ds";
import { StatCard, ChevronPattern } from "../dashboard/home/parts";
import KpiCarousel from "../../utils/KpiCarousel";
import { useAccount } from "../../utils/auth/account";
import { getTenantRows } from "../../utils/api/tenants";
import { kd } from "../payments/parts";
import { WTable } from "../payments/table";
import { buildSummary, buildTenant, filterTenants, sortTenants } from "./model";
import { Crumbs, Empty, ErrorCard, GCard, Icon, Ltr, Money, NatCell, RowMenu, Skel, StatusBadge, Who, useCopyLink, useMode, useReveal, useReminder } from "./common";
import { EditTenantModal, InviteModal } from "./modals";

function Actions({ t, mode, tr, dir, en, onEdit, isAdmin }) {
  const [copied, copy] = useCopyLink(t, tr);
  const r = useReminder(t, { tr, en });
  const stop = (f) => (e) => {
    e.stopPropagation();
    f();
  };
  const edit = isAdmin ? [{ icon: "Pencil", label: tr("تعديل المستأجر", "Edit tenant"), on: () => onEdit(t) }] : [];
  if (mode === "tablet")
    return (
      <div className="acts">
        <RowMenu
          tr={tr}
          dir={dir}
          items={[
            { icon: "Link", label: tr("نسخ رابط الدفع", "Copy checkout link"), on: copy, disabled: !t.upi },
            { icon: "Notifications", label: r.label, disabled: r.off, on: r.send },
            ...(edit.length ? [{ sep: true }, ...edit] : []),
          ]}
        />
      </div>
    );
  const copyLbl = copied ? tr("تم النسخ", "Copied") : tr("نسخ رابط الدفع", "Copy checkout link");
  return (
    <div className="acts">
      <button type="button" className={`ib${copied ? " ib-ok" : ""}`} aria-label={copyLbl} title={copyLbl} disabled={!t.upi} onClick={stop(copy)}>
        <Icon name={copied ? "Checkmark" : "Link"} size={18} />
      </button>
      <span className="ib-wrap" title={r.label} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="ib" aria-label={r.label} disabled={r.off} onClick={stop(r.send)}>
          <Icon name="Notifications" size={18} />
        </button>
      </span>
      {isAdmin && <RowMenu tr={tr} dir={dir} items={edit} />}
    </div>
  );
}

function ListSkeleton({ mode }) {
  if (mode === "mobile")
    return (
      <div className="pgrid" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className="gcard">
            <div className="gc-h">
              <Skel w={40} h={40} r={20} />
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
                <Skel w="60%" h={14} />
                <Skel w="80%" h={11} />
              </div>
            </div>
            <div className="gc-b">
              {[0, 1, 2, 3].map((k) => (
                <div key={k} className="fact" style={{ gap: 8 }}>
                  <Skel w={60} h={9} />
                  <Skel w={100} h={13} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  const cols = mode === "tablet" ? [200, 120, 90, 70, 100] : [240, 100, 120, 120, 100, 70, 100];
  return (
    <div className="wcard" aria-busy="true">
      <div className="sk-row" style={{ borderTop: 0 }}>
        {cols.map((w, i) => (
          <Skel key={i} w={w * 0.4} h={10} />
        ))}
      </div>
      {Array.from({ length: 8 }).map((_, r) => (
        <div key={r} className="sk-row">
          {cols.map((w, i) =>
            i === 0 ? (
              <div key={i} style={{ display: "flex", gap: 10, alignItems: "center", width: w }}>
                <Skel w={36} h={36} r={18} />
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 7 }}>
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
    </div>
  );
}

function TenantsView() {
  const { en, dir, lang, tr } = useLang();
  const mode = useMode();
  const tablet = mode === "tablet";
  const navigate = useNavigate();
  const isAdmin = !!useAccount().data?.is_admin;
  const unit = tr("د.ك", "KD");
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
  const open = (t) => navigate(`/tenants/${t.id}`);
  const onFilter = (k, v) => setCf((o) => ({ ...o, [k]: v }));
  const onSort = (k) => setSort((o) => (o && o.key === k ? (o.dir === "desc" ? { key: k, dir: "asc" } : null) : { key: k, dir: "desc" }));

  const civ = (t) => (
    <small className="num">
      <Ltr>{t.civilId}</Ltr>
    </small>
  );
  const due = (t) => <Money v={t.due} due dash unit={unit} />;
  const natOpts = [...new Map(all.filter((t) => t.nat).map((t) => [t.natCode, t.nat.txt])).entries()].sort((a, b) => a[1].localeCompare(b[1], lang));
  const statusOpts = [...new Set(all.map((t) => t.status))].map((k) => [k, k === "active" ? tr("نشط", "Active") : tr("غير نشط", "Inactive")]);
  const act = {
    key: "a",
    header: <span className="sr">{tr("الإجراءات", "Actions")}</span>,
    align: "end",
    nowrap: true,
    render: (t) => <Actions t={t} mode={mode} tr={tr} dir={dir} en={en} isAdmin={isAdmin} onEdit={setEditing} />,
  };
  const status = { key: "s", header: tr("الحالة", "Status"), filter: { opts: statusOpts }, nowrap: true, render: (t) => <StatusBadge s={t.status} tr={tr} /> };
  const cols = tablet
    ? [
        {
          key: "n",
          header: tr("المستأجر", "Tenant"),
          search: { text: true, ph: tr("الاسم أو الرقم المدني", "Name or civil ID") },
          render: (t) => (
            <Who
              t={t}
              en={en}
              sub={
                <>
                  {civ(t)}
                  <small>
                    <NatCell nat={t.nat} />
                    {isAdmin && t.companiesTxt && <> · {t.companiesTxt}</>}
                  </small>
                </>
              }
            />
          ),
        },
        {
          key: "k",
          header: tr("العقود", "Contracts"),
          nowrap: true,
          render: (t) => (
            <div className="stack">
              <span className="num strong">{tr(`${t.active} نشطة`, `${t.active} active`)}</span>
              <small className="num">{tr(`من ${t.contracts}`, `of ${t.contracts}`)}</small>
            </div>
          ),
        },
        { key: "mc", header: tr("الهاتف", "Mobile"), search: { ph: tr("رقم الهاتف", "Mobile number") }, nowrap: true, render: (t) => <Ltr>{t.mobile}</Ltr> },
        { key: "d", header: tr("المبلغ المستحق", "Amount due"), sort: true, align: "end", nowrap: true, render: due },
        status,
        act,
      ]
    : [
        { key: "n", header: tr("المستأجر", "Tenant"), search: { text: true, ph: tr("الاسم أو الرقم المدني", "Name or civil ID") }, render: (t) => <Who t={t} en={en} sub={civ(t)} /> },
        { key: "m", header: tr("الهاتف", "Mobile"), search: { ph: tr("رقم الهاتف", "Mobile number") }, nowrap: true, render: (t) => <Ltr>{t.mobile}</Ltr> },
        { key: "nt", header: tr("الجنسية", "Nationality"), filter: { opts: natOpts }, nowrap: true, render: (t) => <NatCell nat={t.nat} /> },
        { key: "ka", header: tr("العقود النشطة", "Active contracts"), sort: true, align: "end", nowrap: true, render: (t) => <span className="num strong">{t.active}</span> },
        { key: "kt", header: tr("إجمالي العقود", "Total contracts"), sort: true, align: "end", nowrap: true, render: (t) => <span className="num">{t.contracts}</span> },
        { key: "r", header: tr("إجمالي الإيجار الشهري", "Total monthly rent"), sort: true, align: "end", nowrap: true, render: (t) => <Money v={t.rent} dash unit={unit} /> },
        ...(isAdmin ? [{ key: "g", header: tr("المؤجر", "Rents from"), nowrap: true, render: (t) => <span title={t.companies.join(" · ")}>{t.companiesTxt || "—"}</span> }] : []),
        { key: "d", header: tr("المبلغ المستحق", "Amount due"), sort: true, align: "end", nowrap: true, render: due },
        status,
        act,
      ];
  // Admins get the "Rents from" column too, so the others give up some room.
  const COLW = tablet
    ? { k: 92, mc: 130, d: 120, s: 100, a: 52 }
    : isAdmin
      ? { m: 116, nt: 112, ka: 96, kt: 92, r: 140, g: 130, d: 132, s: 100, a: 116 }
      : { m: 140, nt: 120, ka: 120, kt: 120, r: 160, d: 140, s: 120, a: 96 };
  const shownRent = inf.shown.reduce((a, t) => a + t.rent, 0);
  const shownDue = inf.shown.reduce((a, t) => a + t.due, 0);
  const countTxt = tr(`عرض ${inf.shown.length} من ${inf.total} مستأجر`, `Showing ${inf.shown.length} of ${inf.total} ${inf.total === 1 ? "tenant" : "tenants"}`);
  const foot = {
    n: (
      <span className="tf-cnt">
        {countTxt}
        {inf.done && (
          <span className="tf-done">
            <Icon name="CheckmarkCircle" size={14} />
            {tr("تم تحميل الكل", "All loaded")}
          </span>
        )}
      </span>
    ),
    r: (
      <b className="num">
        <span dir="ltr">{kd(shownRent)}</span> {unit}
      </b>
    ),
    d: (
      <b className={`num${shownDue > 0 ? " due" : ""}`}>
        <span dir="ltr">{kd(shownDue)}</span> {unit}
      </b>
    ),
  };
  const filtered = Object.values(cf).some(Boolean) || !!q.trim();

  let body;
  if (listQ.isLoading) body = <ListSkeleton mode={mode} />;
  else if (listQ.isError) body = <ErrorCard tr={tr} title={tr("تعذّر تحميل المستأجرين", "We couldn't load your tenants")} onRetry={() => listQ.refetch()} />;
  else if (!all.length)
    body = (
      <div className="wcard">
        <Empty
          icon="Person"
          title={tr("لا يوجد مستأجرون بعد", "No tenants yet")}
          msg={tr("يظهر المستأجرون هنا بعد تسجيلهم عبر رابط الدعوة وربطهم بأحد عقودك.", "Tenants appear here once they register through your invite link and are linked to one of your contracts.")}
        />
      </div>
    );
  else if (!list.length && mode === "mobile")
    body = (
      <div className="wcard">
        <Empty
          icon="Search"
          title={tr(`لا يوجد مستأجرون يطابقون «${q}»`, `No tenants match “${q}”`)}
          msg={tr("جرّب اسماً أو رقم هاتف أو رقماً مدنياً أو بريداً مختلفاً.", "Try a different name, mobile, civil ID or email.")}
          action={
            <Button variant="outline" onClick={() => setQ("")}>
              {tr("مسح البحث", "Clear search")}
            </Button>
          }
        />
      </div>
    );
  else if (mode === "mobile")
    body = (
      <div className="pgrid">
        {inf.shown.map((t) => (
          <GCard
            key={t.id}
            onClick={() => open(t)}
            head={
              <>
                <Who t={t} en={en} size={40} sub={<small>{t.email ? <span dir="ltr">{t.email}</span> : tr("لا يوجد بريد", "No email")}</small>} />
                <StatusBadge s={t.status} tr={tr} />
              </>
            }
            facts={[
              [tr("الهاتف", "Mobile"), <Ltr>{t.mobile}</Ltr>],
              [tr("الرقم المدني", "Civil ID"), <Ltr>{t.civilId}</Ltr>],
              [tr("الجنسية", "Nationality"), <NatCell nat={t.nat} />],
              [tr("العقود", "Contracts"), <span className="num">{tr(`${t.active} نشطة من ${t.contracts}`, `${t.active} active of ${t.contracts}`)}</span>],
              ...(isAdmin ? [[tr("المؤجر", "Rents from"), t.companiesTxt || "—"]] : []),
              [tr("المبلغ المستحق", "Amount due"), due(t)],
            ]}
          />
        ))}
        <div ref={inf.sent} className="more" aria-live="polite">
          {inf.done ? (
            <>
              <Icon name="CheckmarkCircle" size={16} />
              {tr("تم تحميل الكل", "All loaded")}
            </>
          ) : (
            <>
              <Spinner size={18} />
              {tr("جارٍ تحميل المزيد من المستأجرين…", "Loading more tenants…")}
            </>
          )}
        </div>
      </div>
    );
  else
    body = (
      <div className="wcard">
        <WTable
          cols={cols.map((c) => ({ ...c, w: COLW[c.key] }))}
          rows={inf.shown}
          onRow={open}
          className="in-card wt-fix"
          filters={cf}
          onFilter={onFilter}
          sort={sort}
          onSort={onSort}
          tr={tr}
          dir={dir}
          foot={list.length ? foot : null}
        />
        {!list.length && filtered && (
          <Empty
            compact
            icon="Search"
            title={tr("لا توجد نتائج تطابق هذه التصفية", "Nothing matches this filter")}
            action={
              <Button variant="outline" size="sm" onClick={() => setCf({})}>
                {tr("مسح التصفية", "Clear filter")}
              </Button>
            }
          />
        )}
        {!inf.done && (
          <div ref={inf.sent} className="more in-t" aria-live="polite">
            <Spinner size={18} />
            {tr("جارٍ تحميل المزيد من المستأجرين…", "Loading more tenants…")}
          </div>
        )}
      </div>
    );

  const ready = !listQ.isLoading && !listQ.isError && all.length > 0;
  const sub = ready ? tr(`${all.length} مستأجراً مرتبطين بعقودك`, `${all.length} tenants linked to your contracts`) : tr("المستأجرون المرتبطون بعقودك", "Tenants linked to your contracts");
  const inviteLbl = tr("إرسال رابط التسجيل", "Send signup link");
  return (
    <div className={`wh-root pay tn is-${mode}`} dir={dir} lang={lang}>
      <main className="page">
        <Crumbs en={en} tr={tr} items={[[tr("المستأجرون", "Tenants")]]} />
        <div className="phd">
          <div className="phd-l">
            <div className="phd-t">
              <h1 className="brand">{tr("المستأجرون", "Tenants")}</h1>
              <span className="phd-s">{sub}</span>
            </div>
          </div>
          {!listQ.isError && (
            <div className="phd-a">
              {mode === "mobile" ? (
                <button type="button" className="phd-ico" onClick={() => setInviting(true)} aria-label={inviteLbl} title={inviteLbl}>
                  <Icon name="WhatsApp" size={20} />
                </button>
              ) : (
                <Button onClick={() => setInviting(true)}>
                  <Icon name="WhatsApp" size={18} />
                  {inviteLbl}
                </Button>
              )}
            </div>
          )}
        </div>

        {listQ.isLoading && (
          <div className="stats" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <Skel key={i} h={128} r={14} />
            ))}
          </div>
        )}
        {ready && (
          <KpiCarousel className="stats" tr={tr}>
            <div className="accent-stat wh-stat">
              <StatCard
                accent
                arrow={false}
                label={tr("المستأجرون", "Tenants")}
                value={String(s.total)}
                unit={tr("مستأجراً", "tenants")}
                iconNode={<Icon name="Person" size={20} />}
                delta={tr(`${s.active} نشط · ${s.inactive} غير نشط`, `${s.active} active · ${s.inactive} inactive`)}
              />
              <ChevronPattern en={en} />
            </div>
            <div className="wh-stat">
              <StatCard
                arrow={false}
                label={tr("المستأجرون النشطون", "Active tenants")}
                value={String(s.active)}
                unit={tr(`من ${s.total}`, `of ${s.total}`)}
                iconNode={<Icon name="CheckmarkCircle" size={20} />}
                delta={tr("لديهم عقد ساري", "With a contract in force")}
                deltaDir="up"
              />
            </div>
            <div className="wh-stat">
              <StatCard
                arrow={false}
                label={tr("المبالغ المستحقة", "Amount due")}
                value={kd(s.due)}
                unit={unit}
                iconNode={<Icon name="Notifications" size={20} />}
                delta={tr(`${s.owing} مستأجراً عليهم مبالغ`, `${s.owing} ${s.owing === 1 ? "tenant owes" : "tenants owe"} rent`)}
                deltaDir="down"
              />
            </div>
            <div className="wh-stat">
              <StatCard
                arrow={false}
                label={tr("المبالغ المتأخرة", "Overdue amount")}
                value={kd(s.overdue)}
                unit={unit}
                iconNode={<Icon name="Flag" size={20} />}
                delta={tr("تجاوزت تاريخ الاستحقاق", "Past the due date")}
                deltaDir="down"
              />
            </div>
          </KpiCarousel>
        )}

        <section className="sec">
          {ready && mode === "mobile" && (
            <div className="tool">
              <div className="srch">
                <div className="sbox">
                  <Icon name="Search" size={18} />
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
                      <Icon name="Close" size={16} />
                    </button>
                  )}
                </div>
              </div>
              {q.trim() && (
                <span className="tool-m" aria-live="polite">
                  {tr(`${list.length} من ${all.length} مطابق`, `${list.length} of ${all.length} match`)}
                </span>
              )}
            </div>
          )}
          {body}
        </section>
      </main>
      {inviting && <InviteModal tr={tr} en={en} dir={dir} mode={mode} onClose={() => setInviting(false)} onExisting={(id) => navigate(`/tenants/${id}`)} />}
      {editing && <EditTenantModal t={editing} tr={tr} en={en} dir={dir} mode={mode} onClose={() => setEditing(null)} />}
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
