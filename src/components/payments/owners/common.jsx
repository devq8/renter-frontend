// Shared pieces of the Owner transfers pages (admin): the page shell with the
// admin gate, the filters kept in the URL, and the period picker.
import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import "../../../assets/warba/tokens.css";
import "../payments.css";
import "./owners.css";
import { LangProvider, useLang } from "../../auth/flow/lang";
import { Note, Spin } from "../parts";
import { useAccount } from "../../../utils/auth/account";
import { Icon, useMode } from "../parts";
import { Select } from "../table";
import { EMPTY_OWNER_FILTERS, OWNER_RANGES } from "./model";

export { useMode };

const KEYS = Object.keys(EMPTY_OWNER_FILTERS);

// Period and filters live in the URL, so the owner page keeps the list's period
// and the back link returns to the same view.
export function useOwnerFilters() {
  const [params, setParams] = useSearchParams();
  const f = Object.fromEntries(KEYS.map((k) => [k, params.get(k) ?? EMPTY_OWNER_FILTERS[k]]));
  const set = (patch) => {
    const next = { ...f, ...patch };
    const out = {};
    KEYS.forEach((k) => {
      if (next[k] && next[k] !== EMPTY_OWNER_FILTERS[k]) out[k] = next[k];
    });
    if (next.range !== "custom") {
      delete out.from;
      delete out.to;
    }
    setParams(out, { replace: true });
  };
  const qs = params.toString();
  return [f, set, qs ? `?${qs}` : ""];
}

// Text typed in a search box reaches the query after 350 ms.
export function useDebounced(value, ms = 350) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

// The design's Period select (with its label above) and, for a custom range,
// the From and To dates.
export function PeriodFields({ f, set, tr, en }) {
  return (
    <div className="ot-period">
      <Select label={tr("الفترة", "Period")} value={f.range} onChange={(range) => set({ range })} options={OWNER_RANGES.map(([k, e, a]) => [k, en ? e : a])} />
      {f.range === "custom" && (
        <>
          <label className="ds-field ot-d">
            <span>{tr("من", "From")}</span>
            <input type="date" className="ot-date" aria-label={tr("من تاريخ", "From")} value={f.from} max={f.to || undefined} onChange={(e) => set({ from: e.target.value })} />
          </label>
          <label className="ds-field ot-d">
            <span>{tr("إلى", "To")}</span>
            <input type="date" className="ot-date" aria-label={tr("إلى تاريخ", "To")} value={f.to} min={f.from || undefined} onChange={(e) => set({ to: e.target.value })} />
          </label>
        </>
      )}
    </div>
  );
}

export function Crumbs({ en, tr, items }) {
  const sep = (
    <span className="sep" aria-hidden="true">
      <Icon name={en ? "ChevronForward" : "ChevronBack"} size={15} />
    </span>
  );
  return (
    <nav className="wp-crumbs" aria-label={tr("مسار التنقل", "Breadcrumb")}>
      <Link to="/dashboard">{tr("الرئيسية", "Home")}</Link>
      {sep}
      <Link to="/payment">{tr("المدفوعات", "Payments")}</Link>
      {items.map(([label, to], i) => (
        <React.Fragment key={i}>
          {sep}
          {to ? <Link to={to}>{label}</Link> : <span aria-current="page">{label}</span>}
        </React.Fragment>
      ))}
    </nav>
  );
}

// The page frame: only platform admins (/api/account/ is_admin) get the content.
function Gate({ children }) {
  const { en, dir, lang, tr } = useLang();
  const mode = useMode();
  const account = useAccount();
  let body;
  if (account.isLoading)
    body = (
      <div className="mk-inf" role="status">
        <Spin />
      </div>
    );
  else if (!account.data?.is_admin)
    body = (
      <Note tone="warning" title={tr("غير متاح", "Not available")}>
        {tr("هذه الصفحة متاحة لمسؤولي النظام فقط.", "This page is for administrators only.")}
      </Note>
    );
  else body = children({ en, dir, lang, tr, mode });
  return (
    <div className={`wh-root pay py ot-page is-${mode}`} dir={dir} lang={lang}>
      <main className="page">{body}</main>
    </div>
  );
}

// Inside the app Layout the language comes from its provider; standalone
// (tests) the page brings its own.
export function OwnerShell({ children }) {
  const outer = useLang();
  if (outer) return <Gate>{children}</Gate>;
  return (
    <LangProvider>
      <Gate>{children}</Gate>
    </LangProvider>
  );
}
