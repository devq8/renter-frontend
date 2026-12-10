import { useQuery } from "@tanstack/react-query";
import React, { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";
import dayjs from "dayjs";
import { getContracts } from "../../utils/api/contracts";
import InitialsAvatar from "../../utils/InitialsAvatar";
import Spinner from "../../utils/Spinner";
import { useLang } from "../auth/flow/lang";
import { ContractModal } from "../properties/details/ContractModal";

// KWD: 3 decimal places per CLAUDE.md
function kd(n) {
  return Number(n || 0).toLocaleString("en-US", {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  });
}

// Derive visual status from backend contract object
function deriveStatus(c) {
  if (c.status === "BLOCKED") return "blocked";
  if (c.status === "EXPIRED") return "expired";
  const daysLeft = dayjs(c.end_date).diff(dayjs(), "day");
  if (daysLeft <= 0) return "expired";
  if (daysLeft <= 60) return "expiring";
  return "active";
}

// Arabic plural helper for TermBar
function arLeft(n) {
  const mo = (v) =>
    v === 1 ? "شهر" : v === 2 ? "شهران" : v <= 10 ? `${v} أشهر` : `${v} شهراً`;
  const yr = (v) =>
    v === 1 ? "سنة" : v === 2 ? "سنتان" : v <= 10 ? `${v} سنوات` : `${v} سنة`;
  if (n <= 99) {
    if (n === 1) return "متبقٍ يوم واحد";
    if (n === 2) return "متبقٍ يومان";
    if (n <= 10) return `متبقٍ ${n} أيام`;
    return `متبقٍ ${n} يوماً`;
  }
  const y = Math.floor(n / 365);
  const m = Math.round((n - y * 365) / 30.4);
  if (!y) return "متبقٍ " + mo(Math.max(1, m));
  return "متبقٍ " + yr(y) + (m ? " و" + mo(m) : "");
}

function enLeft(n) {
  if (n <= 99) return `${n} day${n === 1 ? "" : "s"} left`;
  const y = Math.floor(n / 365);
  const m = Math.round((n - y * 365) / 30.4);
  if (!y) return `${Math.max(1, m)} month${m === 1 ? "" : "s"} left`;
  return `${y} year${y === 1 ? "" : "s"}${m ? ` ${m} month${m === 1 ? "" : "s"}` : ""} left`;
}

function StatusBadge({ status, en }) {
  const cfg = {
    active:   { label: en ? "Active"        : "ساري",             bg: "var(--success-tint)", color: "var(--success)" },
    expiring: { label: en ? "Expiring soon" : "ينتهي قريباً",     bg: "var(--warning-tint)", color: "var(--warning)" },
    expired:  { label: en ? "Expired"       : "منتهي الصلاحية",   bg: "var(--surface-sunken)", color: "var(--text-muted)" },
    blocked:  { label: en ? "Blocked"       : "محظور",            bg: "var(--error-tint)",   color: "var(--error)" },
  }[status] || { label: status, bg: "var(--surface-sunken)", color: "var(--text-muted)" };

  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      padding: "2px 8px", borderRadius: 999,
      background: cfg.bg, color: cfg.color,
      fontSize: 12, fontWeight: 700, whiteSpace: "nowrap",
    }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: "currentColor", flexShrink: 0 }} />
      {cfg.label}
    </span>
  );
}

function TermBar({ start, end, status, en }) {
  const startD = dayjs(start);
  const endD = dayjs(end);
  const total = endD.diff(startD, "day");
  const elapsed = dayjs().diff(startD, "day");
  const pct = total > 0 ? Math.max(0, Math.min(100, Math.round((elapsed / total) * 100))) : 100;
  const daysLeft = endD.diff(dayjs(), "day");

  const barColor =
    status === "blocked"  ? "var(--error)" :
    status === "expiring" ? "var(--warning)" :
    status === "expired"  ? "var(--border-strong)" :
    "var(--raisin-black)";

  let leftText;
  if (status === "expired") {
    leftText = en
      ? `Expired ${Math.abs(daysLeft)} days ago`
      : `انتهى منذ ${Math.abs(daysLeft)} يوماً`;
  } else {
    leftText = en ? enLeft(daysLeft) : arLeft(daysLeft);
  }

  const leftColor = status === "expiring" ? "var(--warning-fg)" : "var(--text-muted)";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <span style={{
        fontSize: 13, color: "var(--text-strong)",
        whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums",
        direction: "ltr", textAlign: en ? "left" : "right",
      }}>
        {startD.format("DD/MM/YYYY")} – {endD.format("DD/MM/YYYY")}
      </span>
      <div style={{
        height: 6, borderRadius: 999, background: "var(--surface-sunken)",
        overflow: "hidden", display: "flex",
      }}>
        <span style={{
          display: "block", height: "100%", borderRadius: 999,
          background: barColor, width: `${pct}%`,
        }} />
      </div>
      <span style={{ fontSize: 12, color: leftColor }}>{leftText}</span>
    </div>
  );
}

function StatCard({ label, value, unit, sub, accent = false }) {
  return (
    <div style={{
      position: "relative",
      display: "flex", flexDirection: "column", gap: 12,
      padding: "20px 20px 16px",
      background: accent ? "var(--raisin-black)" : "var(--surface-card)",
      border: "1px solid var(--border-hairline)",
      borderRadius: 14, boxShadow: "var(--shadow-sm)",
      overflow: "hidden",
    }}>
      <span style={{
        fontSize: 11, fontWeight: 700, letterSpacing: "0.04em",
        color: accent ? "rgba(255,255,255,0.65)" : "var(--text-muted)",
      }}>
        {label}
      </span>
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{
          fontSize: 32, fontWeight: 700, lineHeight: 1,
          color: accent ? "#fff" : "var(--text-strong)",
          fontVariantNumeric: "tabular-nums",
        }}>
          {value}
        </span>
        {unit && (
          <span style={{
            fontSize: 13, fontWeight: 500,
            color: accent ? "rgba(255,255,255,0.65)" : "var(--text-muted)",
          }}>
            {unit}
          </span>
        )}
      </div>
      {sub && (
        <span style={{
          fontSize: 12,
          color: accent ? "rgba(255,255,255,0.55)" : "var(--text-muted)",
        }}>
          {sub}
        </span>
      )}
      {accent && (
        <svg aria-hidden="true" style={{
          position: "absolute", inset: 0, width: "100%", height: "100%",
          pointerEvents: "none", opacity: 0.14, borderRadius: 14,
        }}>
          <defs>
            <pattern id="wchev" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M24 4 L42 22 L35 29 L24 18 L13 29 L6 22 Z" fill="#bd9a5f" />
              <path d="M24 30 L31 37 L24 44 L17 37 Z" fill="#bd9a5f" />
            </pattern>
            <linearGradient id="wfade" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
              <stop offset="1" stopColor="#fff" stopOpacity="1" />
            </linearGradient>
            <mask id="wmask">
              <rect width="100%" height="100%" fill="url(#wfade)" />
            </mask>
          </defs>
          <rect width="100%" height="100%" fill="url(#wchev)" mask="url(#wmask)" />
        </svg>
      )}
    </div>
  );
}

function FilterPanel({ en, tr, statusFilter, setStatusFilter, propFilter, setPropFilter, propOpts, onReset }) {
  return (
    <div style={{
      display: "flex", flexDirection: "column", gap: 14, padding: 16,
      background: "var(--surface-card)", border: "1px solid var(--border-hairline)",
      borderRadius: 14, boxShadow: "var(--shadow-lg)", width: 280,
      position: "absolute", top: 52, insetInlineEnd: 0, zIndex: 20,
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <b style={{ fontSize: 15, color: "var(--text-strong)" }}>{tr("تصفية", "Filter")}</b>
        <button
          onClick={onReset}
          style={{
            border: 0, background: "none", padding: 0, fontFamily: "inherit",
            fontSize: 13, fontWeight: 700, color: "var(--camel)", cursor: "pointer",
          }}
        >
          {tr("إعادة تعيين", "Reset")}
        </button>
      </div>

      <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span style={{ fontSize: 13, fontWeight: 500, color: "var(--text-muted)" }}>{tr("الحالة", "Status")}</span>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          style={{
            height: 40, padding: en ? "0 36px 0 12px" : "0 12px 0 36px",
            borderRadius: 8, border: "1px solid var(--border-hairline)",
            background: "var(--surface-card)", color: "var(--text-strong)",
            fontSize: 14, fontFamily: "inherit", appearance: "none", cursor: "pointer",
          }}
        >
          <option value="all">{tr("الكل", "All")}</option>
          <option value="active">{tr("سارية", "Active")}</option>
          <option value="expiring">{tr("تنتهي قريباً", "Expiring soon")}</option>
          <option value="overdue">{tr("متأخرة السداد", "Overdue")}</option>
          <option value="ended">{tr("منتهية", "Ended / Expired")}</option>
          <option value="blocked">{tr("محظورة", "Blocked")}</option>
        </select>
      </label>

      <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span style={{ fontSize: 13, fontWeight: 500, color: "var(--text-muted)" }}>{tr("العقار", "Property")}</span>
        <select
          value={propFilter}
          onChange={e => setPropFilter(e.target.value)}
          style={{
            height: 40, padding: en ? "0 36px 0 12px" : "0 12px 0 36px",
            borderRadius: 8, border: "1px solid var(--border-hairline)",
            background: "var(--surface-card)", color: "var(--text-strong)",
            fontSize: 14, fontFamily: "inherit", appearance: "none", cursor: "pointer",
          }}
        >
          <option value="all">{tr("جميع العقارات", "All properties")}</option>
          {propOpts.map(o => (
            <option key={o.id} value={String(o.id)}>
              {en ? (o.name || o.name_ar) : (o.name_ar || o.name)}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

function ContractList() {
  const navigate = useNavigate();
  const { en, dir, tr } = useLang();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [propFilter, setPropFilter] = useState("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);

  const { data: contracts = [], isLoading } = useQuery(["contracts"], getContracts);

  const enriched = useMemo(
    () => contracts.map(c => ({ ...c, _status: deriveStatus(c) })),
    [contracts],
  );

  const propOpts = useMemo(() => {
    const seen = new Map();
    enriched.forEach(c => {
      const p = c.unit?.property_fk;
      if (p && !seen.has(p.id)) seen.set(p.id, { id: p.id, name: p.name, name_ar: p.name_ar });
    });
    return [...seen.values()].sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  }, [enriched]);

  const rows = useMemo(() => {
    const q = search.toLowerCase().trim();
    return enriched
      .filter(c => {
        if (statusFilter === "all") return true;
        if (statusFilter === "active") return ["active", "expiring"].includes(c._status);
        if (statusFilter === "expiring") return c._status === "expiring";
        if (statusFilter === "overdue") return Number(c.total_pending_amount) > 0;
        if (statusFilter === "ended") return c._status === "expired";
        if (statusFilter === "blocked") return c._status === "blocked";
        return true;
      })
      .filter(c => propFilter === "all" || String(c.unit?.property_fk?.id) === propFilter)
      .filter(c => {
        if (!q) return true;
        return [
          c.tenant?.user?.english_name,
          c.tenant?.user?.arabic_name,
          String(c.id),
          c.unit?.number,
          c.unit?.number_ar,
          c.unit?.property_fk?.name,
          c.unit?.property_fk?.name_ar,
          c.tenant?.user?.mobile,
        ].some(v => v?.toLowerCase().includes(q));
      });
  }, [enriched, statusFilter, propFilter, search]);

  // Stats
  const inForce = enriched.filter(c => ["active", "expiring", "blocked"].includes(c._status));
  const expiring60 = enriched.filter(c => c._status === "expiring");
  const withOverdue = enriched.filter(c => Number(c.total_pending_amount) > 0);
  const totalOwed = withOverdue.reduce((s, c) => s + Number(c.total_pending_amount || 0), 0);
  const totalRent = inForce.reduce((s, c) => s + Number(c.rent || 0), 0);
  const shownRent = rows
    .filter(c => ["active", "expiring", "blocked"].includes(c._status))
    .reduce((s, c) => s + Number(c.rent || 0), 0);

  const kdLabel = tr("د.ك", "KD");
  const filterCount = [statusFilter, propFilter].filter(x => x && x !== "all").length;

  return (
    <div dir={dir} style={{ minHeight: "100vh", background: "var(--bg-page)" }}>
      <main style={{
        maxWidth: 1360, width: "100%", boxSizing: "border-box",
        margin: "0 auto", padding: "24px 40px 48px",
        display: "flex", flexDirection: "column", gap: 24,
      }}>
        {/* Breadcrumb */}
        <nav style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--text-muted)" }}>
          <a
            href="/dashboard"
            onClick={e => { e.preventDefault(); navigate("/dashboard"); }}
            style={{ color: "var(--text-muted)", textDecoration: "none" }}
          >
            {tr("الرئيسية", "Home")}
          </a>
          <span>/</span>
          <span style={{ color: "var(--text-strong)", fontWeight: 500 }}>{tr("العقود", "Contracts")}</span>
        </nav>

        {/* Page header */}
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <h1 style={{
              margin: 0, fontSize: 34, lineHeight: 1.2, fontWeight: 700,
              color: "var(--text-strong)",
              fontFamily: "'Loew Next Arabic', 'IBM Plex Sans Arabic', sans-serif",
            }}>
              {tr("العقود", "Contracts")}
            </h1>
            <span style={{ color: "var(--text-muted)" }}>
              {tr("جميع عقود الإيجار في عقاراتك", "All lease contracts across your properties")}
            </span>
          </div>
          <button
            onClick={() => setNewOpen(true)}
            style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              height: 44, padding: "0 20px", borderRadius: 8,
              background: "var(--accent)", color: "#fff", border: "none",
              fontSize: 14, fontWeight: 700, fontFamily: "inherit", cursor: "pointer",
              transition: "background 0.15s",
            }}
            onMouseEnter={e => e.currentTarget.style.background = "var(--accent-hover)"}
            onMouseLeave={e => e.currentTarget.style.background = "var(--accent)"}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            {tr("عقد جديد", "New contract")}
          </button>
        </div>

        {/* Stats grid */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 20,
        }}>
          <StatCard
            accent
            label={tr("العقود السارية", "CONTRACTS IN FORCE")}
            value={String(inForce.length)}
            unit={tr(`من ${enriched.length} عقد`, `of ${enriched.length}`)}
            sub={tr(
              `${expiring60.length} تنتهي خلال 60 يوماً`,
              `${expiring60.length} expiring within 60 days`,
            )}
          />
          <StatCard
            label={tr("قيمة الإيجارات الشهرية", "MONTHLY CONTRACT VALUE")}
            value={kd(totalRent)}
            unit={kdLabel}
            sub={tr(
              `بعد الخصم · ${inForce.length} عقد`,
              `Net of discounts · ${inForce.length} contracts`,
            )}
          />
          <StatCard
            label={tr("الإيجارات المتأخرة", "OVERDUE RENT")}
            value={kd(totalOwed)}
            unit={kdLabel}
            sub={tr(
              `${withOverdue.length} عقود مع تأخر سداد`,
              `${withOverdue.length} contract${withOverdue.length === 1 ? "" : "s"} with overdue rent`,
            )}
          />
          <StatCard
            label={tr("تنتهي خلال 60 يوماً", "EXPIRING WITHIN 60 DAYS")}
            value={String(expiring60.length)}
            unit={tr("عقود", "contracts")}
            sub={tr("بحاجة إلى مراجعة التجديد", "Review for renewal")}
          />
        </div>

        {/* Table section */}
        <section style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Toolbar */}
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
            {/* Search */}
            <div style={{ flex: "1 1 240px", maxWidth: 360 }}>
              <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                <svg
                  width="16" height="16" viewBox="0 0 24 24" fill="none"
                  aria-hidden="true"
                  style={{
                    position: "absolute", [en ? "left" : "right"]: 12,
                    color: "var(--text-muted)", pointerEvents: "none", flexShrink: 0,
                  }}
                >
                  <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
                  <path d="m17 17 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
                <input
                  type="text"
                  placeholder={tr("ابحث بالمستأجر أو رقم العقد أو الوحدة", "Search tenant, contract or unit")}
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  style={{
                    width: "100%", height: 44,
                    padding: en ? "0 12px 0 36px" : "0 36px 0 12px",
                    border: "1px solid var(--border-hairline)",
                    borderRadius: 8, background: "var(--surface-card)",
                    color: "var(--text-strong)", fontSize: 14, fontFamily: "inherit",
                    outline: "none", boxSizing: "border-box",
                    textAlign: en ? "left" : "right",
                  }}
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    style={{
                      position: "absolute", [en ? "right" : "left"]: 10,
                      display: "flex", background: "none", border: "none",
                      cursor: "pointer", color: "var(--text-muted)", padding: 2,
                    }}
                    aria-label={tr("مسح البحث", "Clear search")}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path d="M18 6 6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  </button>
                )}
              </div>
            </div>

            <div style={{ flex: "1 1 0", minWidth: 0 }} />

            {/* Filter */}
            <div style={{ position: "relative", flexShrink: 0 }}>
              <button
                onClick={() => setFilterOpen(o => !o)}
                aria-label={tr("تصفية", "Filter")}
                title={tr("تصفية", "Filter")}
                style={{
                  width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center",
                  border: "1px solid var(--border-hairline)", borderRadius: 8,
                  background: filterOpen || filterCount > 0 ? "var(--accent-soft)" : "var(--surface-card)",
                  color: filterOpen || filterCount > 0 ? "var(--accent-press)" : "var(--text-strong)",
                  cursor: "pointer", transition: "background 0.15s",
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M3 5h18l-7 8.5V19l-4 2v-7.5L3 5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                </svg>
                {filterCount > 0 && (
                  <span style={{
                    position: "absolute", top: -6, insetInlineEnd: -6,
                    minWidth: 18, height: 18, padding: "0 4px",
                    borderRadius: 9, background: "var(--accent-press)", color: "#fff",
                    fontSize: 11, fontWeight: 700,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    border: "2px solid var(--surface-card)", pointerEvents: "none",
                    fontVariantNumeric: "tabular-nums",
                  }}>
                    {filterCount}
                  </span>
                )}
              </button>
              {filterOpen && (
                <>
                  <div style={{ position: "fixed", inset: 0, zIndex: 10 }} onClick={() => setFilterOpen(false)} />
                  <FilterPanel
                    en={en}
                    tr={tr}
                    statusFilter={statusFilter}
                    setStatusFilter={setStatusFilter}
                    propFilter={propFilter}
                    setPropFilter={setPropFilter}
                    propOpts={propOpts}
                    onReset={() => { setStatusFilter("all"); setPropFilter("all"); }}
                  />
                </>
              )}
            </div>
          </div>

          {/* Table */}
          {isLoading ? (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "40vh" }}>
              <Spinner />
            </div>
          ) : (
            <div style={{
              display: "flex", flexDirection: "column",
              background: "var(--surface-card)", border: "1px solid var(--border-hairline)",
              borderRadius: 14, boxShadow: "var(--shadow-sm)", overflow: "hidden",
            }}>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ fontSize: 12, color: "var(--text-muted)" }}>
                      {[
                        { label: tr("العقد", "Contract"),          style: { width: "1%", whiteSpace: "nowrap" } },
                        { label: tr("المستأجر", "Tenant"),         style: { minWidth: 200 } },
                        { label: tr("العقار · الوحدة", "Property · Unit"), style: { minWidth: 170 } },
                        { label: tr("مدة العقد", "Term"),          style: { minWidth: 220 } },
                        { label: tr("الإيجار الشهري", "Monthly rent"), style: { width: "1%", whiteSpace: "nowrap" } },
                        { label: tr("المتأخر", "Overdue"),         style: { width: "1%", whiteSpace: "nowrap" } },
                        { label: tr("الحالة", "Status"),           style: { width: "1%", whiteSpace: "nowrap" } },
                      ].map(({ label, style }, i) => (
                        <th
                          key={i}
                          style={{
                            fontWeight: 700, textAlign: "start",
                            padding: i === 0 ? "14px 16px" : "14px 12px",
                            borderBottom: "1px solid var(--border-hairline)",
                            ...style,
                          }}
                        >
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(c => {
                      const u = c.tenant?.user || {};
                      const name = (en ? u.english_name || u.arabic_name : u.arabic_name || u.english_name) || "";
                      const phone = u.mobile || "";
                      const p = c.unit?.property_fk || {};
                      const propName = (en ? p.name || p.name_ar : p.name_ar || p.name) || "";
                      const unitNo = c.unit?.number || "";
                      const ut = c.unit?.unit_type || {};
                      const unitType = (en ? ut.name || ut.name_ar : ut.name_ar || ut.name) || "";
                      const owed = Number(c.total_pending_amount || 0);
                      const owedInvCount = Number(c.total_pending_invoices || 0);
                      const owedSub = owed > 0
                        ? (owedInvCount === 1
                          ? tr("فاتورة متأخرة", "1 overdue invoice")
                          : tr(`${owedInvCount} فواتير متأخرة`, `${owedInvCount} overdue invoices`))
                        : tr("لا يوجد", "None");

                      return (
                        <tr
                          key={c.id}
                          onClick={() => navigate(`/contracts/${c.id}`)}
                          style={{
                            fontSize: 14, borderBottom: "1px solid var(--border-hairline)",
                            cursor: "pointer",
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = "var(--surface-sunken)"}
                          onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                        >
                          {/* Contract No + payment type chip */}
                          <td style={{ padding: "14px 16px", whiteSpace: "nowrap" }}>
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
                              <span style={{
                                fontWeight: 700, color: "var(--text-strong)",
                                fontSize: 15, fontVariantNumeric: "tabular-nums",
                              }}>
                                #{c.id}
                              </span>
                              <span style={{
                                display: "inline-flex", alignItems: "center",
                                fontSize: 11, fontWeight: 700, padding: "1px 6px",
                                borderRadius: 2, whiteSpace: "nowrap",
                                background: c.flexible ? "var(--accent-soft)" : "var(--surface-sunken)",
                                color: c.flexible ? "var(--accent-press)" : "var(--text-muted)",
                              }}>
                                {c.flexible ? tr("مرن", "Flexible") : tr("ثابت", "Fixed")}
                              </span>
                            </div>
                          </td>

                          {/* Tenant: avatar + name + phone */}
                          <td style={{ padding: "14px 12px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <InitialsAvatar name={name} size={36} />
                              <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                                <span style={{ fontWeight: 700, color: "var(--text-strong)" }}>{name}</span>
                                <span style={{
                                  fontSize: 12, color: "var(--text-muted)",
                                  fontVariantNumeric: "tabular-nums", direction: "ltr",
                                  textAlign: "start",
                                }}>
                                  {phone}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Property · Unit */}
                          <td style={{ padding: "14px 12px" }}>
                            <div style={{ display: "flex", flexDirection: "column" }}>
                              <span style={{ fontWeight: 700, color: "var(--text-strong)" }}>{propName}</span>
                              <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                                {tr("وحدة", "Unit")} {unitNo}{unitType ? ` · ${unitType}` : ""}
                              </span>
                            </div>
                          </td>

                          {/* Term: date range + progress bar */}
                          <td style={{ padding: "14px 12px" }}>
                            <TermBar start={c.start_date} end={c.end_date} status={c._status} en={en} />
                          </td>

                          {/* Monthly rent */}
                          <td style={{ padding: "14px 12px", whiteSpace: "nowrap" }}>
                            <span style={{
                              fontWeight: 700, color: "var(--text-strong)",
                              fontVariantNumeric: "tabular-nums",
                            }}>
                              {kd(c.rent)} {kdLabel}
                            </span>
                          </td>

                          {/* Overdue */}
                          <td style={{ padding: "14px 12px", whiteSpace: "nowrap" }}>
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
                              <span style={{
                                fontWeight: 700,
                                color: owed > 0 ? "var(--error)" : "var(--text-muted)",
                                fontVariantNumeric: "tabular-nums",
                              }}>
                                {owed > 0 ? `${kd(owed)} ${kdLabel}` : "—"}
                              </span>
                              <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                                {owedSub}
                              </span>
                            </div>
                          </td>

                          {/* Status */}
                          <td style={{ padding: "14px 12px", whiteSpace: "nowrap" }}>
                            <StatusBadge status={c._status} en={en} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Empty state */}
              {rows.length === 0 && (
                <div style={{
                  display: "flex", flexDirection: "column", alignItems: "center",
                  gap: 6, padding: "48px 16px", textAlign: "center",
                }}>
                  <span style={{ fontWeight: 700, color: "var(--text-strong)" }}>
                    {tr("لا توجد عقود مطابقة", "No contracts match")}
                  </span>
                  <span style={{ fontSize: 14, color: "var(--text-muted)" }}>
                    {tr("جرّب فلتراً أو كلمة بحث مختلفة.", "Try a different filter or search term.")}
                  </span>
                </div>
              )}

              {/* Table footer */}
              <div style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                gap: 12, padding: "12px 16px",
                borderTop: "1px solid var(--border-hairline)",
                background: "var(--surface-sunken)",
                fontSize: 13, color: "var(--text-muted)",
              }}>
                <span>
                  {tr(
                    `عرض ${rows.length} من ${enriched.length}`,
                    `Showing ${rows.length} of ${enriched.length}`,
                  )}
                </span>
                <span style={{ fontVariantNumeric: "tabular-nums" }}>
                  {tr("إجمالي الإيجار المعروض:", "Monthly rent shown:")}{" "}
                  <b style={{ color: "var(--text-strong)" }}>{kd(shownRent)} {kdLabel}</b>
                </span>
              </div>
            </div>
          )}
        </section>
      </main>
      <ContractModal open={newOpen} onClose={() => setNewOpen(false)} en={en} dir={dir} />
    </div>
  );
}

export default ContractList;
