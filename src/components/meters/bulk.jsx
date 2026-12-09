// Add bulk readings (design met/bulk.jsx BulkReadings): one row per meter — pick
// a meter, see its last reading and average use, enter the new reading and the
// municipality fee. POST /api/meters/bulk-meter-readings/ saves what it can:
// saved rows leave, failed rows stay with the server's reason. The reading
// date is the day it's saved (set by the backend).
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert, Button } from "../auth/flow/ds";
import { notify } from "../../utils/toast/notify";
import { addBulkReadings } from "../../utils/api/meters";
import { fmtDate } from "../invoices/model";
import { Icon } from "../tenants/common";
import { Win } from "./modals";
import { bulkPayload, fA, fN, rowErrors, serverRowError, usageWarn } from "./model";

let rowK = 1;
const newRow = (meterId = "") => ({ k: rowK++, meterId: meterId ? String(meterId) : "", reading: "", fee: "0.000", srv: null, t: {} });

function MeterPicker({ id, value, options, byId, onChange, error, label, autoOpen, tr, en, dir, inline }) {
  const [open, setOpen] = useState(!!autoOpen);
  const [q, setQ] = useState("");
  const [pos, setPos] = useState(null);
  const ref = useRef(null);
  useEffect(() => {
    if (autoOpen) setOpen(true);
  }, [autoOpen]);
  useLayoutEffect(() => {
    if (!open || inline) return undefined;
    const place = () => {
      const b = ref.current && ref.current.querySelector(".cb-btn");
      if (!b) return;
      const r = b.getBoundingClientRect();
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const w = Math.min(Math.max(r.width, 320), vw - 16);
      let x = dir === "rtl" ? r.right - w : r.left;
      x = Math.max(8, Math.min(x, vw - w - 8));
      const below = vh - r.bottom - 12;
      const up = below < 240 && r.top > below;
      setPos({ left: x, width: w, ...(up ? { bottom: vh - r.top + 6 } : { top: r.bottom + 6 }), maxH: Math.max(160, Math.min(320, (up ? r.top : below) - 70)) });
    };
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [open, inline, dir]);
  useEffect(() => {
    if (!open) return undefined;
    const out = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const key = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", out);
    document.addEventListener("keydown", key);
    setTimeout(() => ref.current?.querySelector(".cb-s input")?.focus(), 0);
    return () => {
      document.removeEventListener("mousedown", out);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  const m = byId[value];
  const s = q.trim().toLowerCase().replace(/[\s-]/g, "");
  const list = options.filter((o) => !s || o.search.includes(s));
  const pick = (o) => {
    onChange(String(o.id));
    setOpen(false);
    setQ("");
  };
  return (
    <div className="cb mf-m" ref={ref}>
      {label && (
        <label htmlFor={id} style={{ fontSize: 14, fontWeight: 500, color: "var(--text-strong)" }}>
          {label}
          <span style={{ color: "var(--error)", marginInlineStart: 3 }}>*</span>
        </label>
      )}
      <button id={id} type="button" className={`cb-btn${m ? "" : " ph"}${error ? " err" : ""}`} aria-haspopup="listbox" aria-expanded={open} aria-label={label ? undefined : tr("العداد", "Meter")} aria-invalid={!!error} onClick={() => setOpen((o) => !o)}>
        {m && <Icon name={m.type === "water" ? "Water" : "Flash"} size={16} style={{ color: "var(--accent-press)" }} />}
        <span>
          {m ? (
            <>
              <b className="num" dir="ltr">
                {m.no}
              </b>{" "}
              <span className="muted" style={{ fontSize: 13 }}>
                · {m.prop}
              </span>
            </>
          ) : (
            tr("اختر عداداً", "Choose a meter")
          )}
        </span>
        <Icon name="CaretDown" size={14} />
      </button>
      {open && (
        <div
          className="cb-pop"
          role="listbox"
          aria-label={tr("العدادات", "Meters")}
          style={inline ? { position: "static", width: "100%", marginTop: 8 } : pos ? { position: "fixed", top: pos.top ?? "auto", bottom: pos.bottom ?? "auto", left: pos.left, width: pos.width } : { visibility: "hidden", position: "fixed" }}
        >
          <div className="cb-s">
            <div className="sbox sm">
              <Icon name="Search" size={16} />
              <input
                type="search"
                dir={dir}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={tr("ابحث برقم العداد", "Search by meter number")}
                aria-label={tr("البحث في العدادات", "Search meters")}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && list.length) {
                    e.preventDefault();
                    pick(list[0]);
                  }
                }}
              />
            </div>
          </div>
          <div className="cb-l" style={{ maxHeight: inline ? 240 : pos ? pos.maxH : 260 }}>
            {list.length ? (
              list.map((o) => (
                <button key={o.id} type="button" role="option" aria-selected={String(o.id) === value} className={`cb-o${String(o.id) === value ? " hi" : ""}`} onClick={() => pick(o)}>
                  <Icon name={o.type === "water" ? "Water" : "Flash"} size={16} />
                  <span>
                    <b className="num" dir="ltr" style={{ textAlign: dir === "rtl" ? "right" : "left" }}>
                      {o.no}
                    </b>
                    <small>
                      {o.prop}
                      {o.unitsTxt && ` · ${o.unitsTxt}`}
                    </small>
                  </span>
                </button>
              ))
            ) : (
              <div className="cb-e">{q.trim() ? tr(`لا توجد عدادات تطابق «${q}»`, `No meters match “${q}”`) : tr("لا توجد عدادات أخرى للإضافة", "No more meters to add")}</div>
            )}
          </div>
        </div>
      )}
      {error && (
        <span className="f-err" role="alert">
          <Icon name="Ban" size={14} />
          {error}
        </span>
      )}
    </div>
  );
}

function LastInfo({ m, tr, en }) {
  if (!m) return <div className="bk-last"><small>{tr("اختر عداداً لعرض آخر قراءة", "Pick a meter to see its last reading")}</small></div>;
  const r = m.last || (m.initial.date ? { value: m.initial.value, date: m.initial.date } : null);
  return (
    <div className="bk-last">
      {r ? (
        <>
          <b className="num">
            <span dir="ltr">{fN(r.value)}</span> {m.unitTxt}
          </b>
          <small className="num">
            {tr("في", "on")} {fmtDate(r.date, en)}
            {!m.last && ` · ${tr("القراءة الابتدائية", "starting reading")}`}
          </small>
        </>
      ) : (
        <small>{tr("لا توجد قراءات بعد", "No readings yet")}</small>
      )}
    </div>
  );
}

function AvgInfo({ m, tr }) {
  if (!m) return <div className="bk-last"><small>—</small></div>;
  if (m.avg == null) return <div className="bk-last"><small>{tr("لا توجد قراءات كافية بعد", "Not enough readings yet")}</small></div>;
  return (
    <div className="bk-last">
      <b className="num">
        <span dir="ltr">{fA(m.avg)}</span> {m.unitTxt} / {tr("يوم", "day")}
      </b>
      <small className="num">
        ≈ <span dir="ltr">{fN(Math.round(m.avg * 30))}</span> {m.unitTxt} {tr("كل 30 يوماً", "per 30 days")}
      </small>
    </div>
  );
}

function NumInput({ id, label, value, onChange, onBlur, onKeyDown, suffix, error, disabled, ariaLabel }) {
  return (
    <div className="mf">
      {label && <label htmlFor={id}>{label}</label>}
      <div className={`ninput${error ? " err" : ""}`}>
        <input id={id} aria-label={ariaLabel} inputMode="decimal" enterKeyHint="next" value={value} onChange={onChange} onBlur={onBlur} onKeyDown={onKeyDown} disabled={disabled} aria-invalid={!!error} />
        {suffix && <span>{suffix}</span>}
      </div>
      {error && (
        <span className="f-err" role="alert">
          <Icon name="Ban" size={14} />
          {error}
        </span>
      )}
    </div>
  );
}

export default function BulkReadings({ meters, preset, tr, en, dir, mode, onClose }) {
  const qc = useQueryClient();
  const today = useMemo(() => new Date(), []);
  const byId = useMemo(() => Object.fromEntries(meters.map((m) => [String(m.id), m])), [meters]);
  const [rows, setRows] = useState(() => [newRow(preset)]);
  const [openK, setOpenK] = useState(preset ? null : rows[0].k);
  const mob = mode === "mobile";
  const tab = mode === "tablet";
  const used = rows.map((r) => r.meterId).filter(Boolean);
  const avail = meters.filter((m) => !used.includes(String(m.id)));
  const errs = rows.map((r) => rowErrors(r, byId[r.meterId], en, today));
  const ready = rows.filter((r, i) => !Object.keys(errs[i]).length && !r.srv).length;
  const warns = rows.filter((r) => usageWarn(byId[r.meterId], r.reading, today, en)).length;
  const upd = (k, patch) => setRows((l) => l.map((r) => (r.k === k ? { ...r, ...patch } : r)));
  const touch = (k, f) => setRows((l) => l.map((r) => (r.k === k ? { ...r, t: { ...r.t, [f]: 1 } } : r)));
  const focusEl = (id) =>
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.focus();
        el.select && el.select();
      }
    }, 40);
  const addRow = () => {
    const r = newRow();
    setRows((l) => [...l, r]);
    setOpenK(r.k);
  };
  const nextFrom = (k) => {
    const i = rows.findIndex((r) => r.k === k);
    const nx = rows[i + 1];
    if (nx) {
      if (!nx.meterId) setOpenK(nx.k);
      else focusEl(`nr${nx.k}`);
    } else if (avail.length) addRow();
  };
  const enter = (fn) => (ev) => {
    if (ev.key === "Enter") {
      ev.preventDefault();
      fn();
    }
  };
  const formErr = () => notify.error(tr("توجد أخطاء في النموذج", "There are errors in the form"), tr("يرجى تصحيحها قبل الإرسال.", "Please fix them before submitting."));
  const save = useMutation((list) => addBulkReadings(bulkPayload(list)), {
    onSuccess: (_, list) => {
      qc.invalidateQueries(["meters"]);
      qc.invalidateQueries(["invoices"]);
      notify.success(tr("تمت إضافة القراءات بنجاح", "Readings added successfully"), tr(`تم حفظ ${list.length} قراءة`, `${list.length} ${list.length === 1 ? "reading" : "readings"} saved`));
      onClose();
    },
    onError: (e, list) => {
      const data = e?.response?.data || {};
      if (!data.errors) {
        notify.error(tr("تعذّر حفظ القراءات", "Couldn't save the readings"), data.detail || tr("حاول مرة أخرى.", "Please try again."));
        return;
      }
      qc.invalidateQueries(["meters"]);
      const failed = Object.fromEntries((data.errors || []).map((x) => [String(x.meter_id), serverRowError(x.error, en)]));
      const saved = (data.success || []).length;
      setRows(list.filter((r) => failed[r.meterId]).map((r) => ({ ...r, srv: failed[r.meterId], t: { all: 1 } })));
      if (saved) notify.warning(tr(`تم حفظ (${saved}) قراءة`, `${saved} reading(s) saved`), tr(`يرجى تصحيح (${Object.keys(failed).length}) المتبقية.`, `Please fix the remaining ${Object.keys(failed).length}.`));
      else formErr();
    },
  });
  const saving = save.isLoading;
  const submit = () => {
    const bad = errs.some((x) => Object.keys(x).length) || rows.some((r) => r.srv);
    if (bad) {
      setRows((l) => l.map((r) => ({ ...r, t: { all: 1 } })));
      formErr();
      return;
    }
    save.mutate(rows);
  };
  const live = meters.length > 0;
  let body;
  if (!live)
    body = (
      <div className="bk-card">
        <div className="empty">
          <span className="empty-ic">
            <Icon name="Water" size={28} />
          </span>
          <b className="hd">{tr("لا توجد عدادات لقراءتها", "No meters to read")}</b>
          <span>{tr("أضف عدادات لعقاراتك أولاً، ثم أدخل قراءاتها هنا.", "Add meters to your properties first. You can then enter their readings here.")}</span>
        </div>
      </div>
    );
  else
    body = (
      <>
        <div className="tool">
          <div className="tsp" />
          <span className="tcount num">{tr(`${avail.length} عداداً متبقياً للإضافة`, `${avail.length} meters left to add`)}</span>
        </div>
        <div className="bk-card">
          {!mob && (
            <div className="bk-h">
              <span>{tab ? tr("العداد · آخر قراءة", "Meter · last reading") : tr("العداد", "Meter")}</span>
              {!tab && <span>{tr("آخر قراءة", "Last reading")}</span>}
              {!tab && <span>{tr("متوسط الاستهلاك", "Average consumption")}</span>}
              <span>{tr("القراءة الجديدة", "New reading")}</span>
              <span>{tr("رسوم البلدية", "Municipality fee")}</span>
              <span />
            </div>
          )}
          <div className="bk-list">
            {rows.map((r, i) => {
              const m = byId[r.meterId];
              const e = errs[i];
              const sh = (f) => (r.t.all || r.t[f] ? e[f] : null);
              const mErr = sh("meter") || r.srv;
              const wn = !sh("reading") && usageWarn(m, r.reading, today, en);
              const opts = meters.filter((x) => String(x.id) === r.meterId || !used.includes(String(x.id)));
              const remove = () => setRows((l) => l.filter((x) => x.k !== r.k));
              const picker = (
                <MeterPicker
                  id={`mp${r.k}`}
                  value={r.meterId}
                  options={opts}
                  byId={byId}
                  label={mob ? tr("العداد", "Meter") : undefined}
                  autoOpen={openK === r.k}
                  error={mErr || undefined}
                  tr={tr}
                  en={en}
                  dir={dir}
                  inline={mob}
                  onChange={(id) => {
                    upd(r.k, { meterId: id, srv: null });
                    setOpenK(null);
                    focusEl(`nr${r.k}`);
                  }}
                />
              );
              return (
                <div key={r.k} className={`bk-r${mErr || sh("reading") || sh("fee") ? " err" : ""}`}>
                  {mob && (
                    <div className="bk-n">
                      <span>{tr(`القراءة ${i + 1}`, `Reading ${i + 1}`)}</span>
                      <button type="button" className="ib-x" aria-label={tr(`إزالة الصف ${i + 1}`, `Remove row ${i + 1}`)} disabled={saving || rows.length === 1} onClick={remove}>
                        <Icon name="Trash" size={18} />
                      </button>
                    </div>
                  )}
                  {tab ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
                      {picker}
                      {m && <LastInfo m={m} tr={tr} en={en} />}
                      {m && <AvgInfo m={m} tr={tr} />}
                    </div>
                  ) : (
                    picker
                  )}
                  {!tab && <LastInfo m={m} tr={tr} en={en} />}
                  {!tab && <AvgInfo m={m} tr={tr} />}
                  <NumInput
                    id={`nr${r.k}`}
                    label={mob ? tr("القراءة الجديدة", "New reading") : undefined}
                    ariaLabel={tr("القراءة الجديدة", "New reading")}
                    value={r.reading}
                    disabled={saving}
                    suffix={m ? m.unitTxt : undefined}
                    onChange={(ev) => upd(r.k, { reading: ev.target.value.replace(/[^\d]/g, ""), srv: null })}
                    onBlur={() => touch(r.k, "reading")}
                    onKeyDown={enter(() => focusEl(`fe${r.k}`))}
                    error={sh("reading") || undefined}
                  />
                  <NumInput
                    id={`fe${r.k}`}
                    label={mob ? tr("رسوم البلدية", "Municipality fee") : undefined}
                    ariaLabel={tr("رسوم البلدية", "Municipality fee")}
                    value={r.fee}
                    disabled={saving}
                    suffix={tr("د.ك", "KD")}
                    onChange={(ev) => upd(r.k, { fee: ev.target.value.replace(/[^\d.-]/g, "") })}
                    onBlur={() => {
                      touch(r.k, "fee");
                      const f = parseFloat(r.fee);
                      if (!isNaN(f) && f >= 0) upd(r.k, { fee: f.toFixed(3) });
                      else if (r.fee.trim() === "") upd(r.k, { fee: "0.000" });
                    }}
                    onKeyDown={enter(() => nextFrom(r.k))}
                    error={sh("fee") || undefined}
                  />
                  {!mob && (
                    <button type="button" className="ib-x bk-x" aria-label={tr(`إزالة الصف ${i + 1}`, `Remove row ${i + 1}`)} disabled={saving || rows.length === 1} onClick={remove}>
                      <Icon name="Trash" size={18} />
                    </button>
                  )}
                  {wn && (
                    <div className="f-warn bk-wide" role="status">
                      <Icon name="Flag" size={14} />
                      {wn}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="bk-foot">
            <Button variant="outline" disabled={saving || !avail.length} onClick={addRow}>
              <Icon name="AddCircle" size={18} />
              {tr("إضافة قراءة", "Add row")}
            </Button>
            {!avail.length && (
              <div style={{ flex: "1 1 280px" }}>
                <Alert tone="warning" title={tr("تمت إضافة كل العدادات", "All meters are already added")} />
              </div>
            )}
          </div>
        </div>
      </>
    );
  return (
    <Win
      mode={mode}
      dir={dir}
      tr={tr}
      width={1120}
      title={tr("إضافة قراءات متعددة", "Add bulk readings")}
      onClose={onClose}
      busy={saving}
      footer={(close) => (
        <div className="bk-mf">
          {live ? (
            <span className="cnt" aria-live="polite">
              {en ? (
                <>
                  <b>{ready}</b> of <b>{rows.length}</b> rows ready
                </>
              ) : (
                <>
                  <b>{ready}</b> من <b>{rows.length}</b> صفوف جاهزة
                </>
              )}
              {warns > 0 && <span className="cnt-w"> · {tr(`${warns} باستهلاك غير معتاد`, `${warns} with unusual usage`)}</span>}
            </span>
          ) : (
            <span />
          )}
          <div className="btns">
            <Button variant="ghost" onClick={close} disabled={saving}>
              {tr("إلغاء", "Cancel")}
            </Button>
            {live && (
              <Button loading={saving} onClick={submit}>
                {saving ? tr("جارٍ الحفظ…", "Saving…") : tr("حفظ القراءات", "Save readings")}
              </Button>
            )}
          </div>
        </div>
      )}
    >
      <div className="bk-c">
        <p className="bk-sub">{tr("اختر عداداً، ثم أدخل قراءته الجديدة. تُسجَّل القراءة بتاريخ اليوم.", "Choose a meter, then enter its new reading. It is recorded with today's date.")}</p>
        {body}
      </div>
    </Win>
  );
}
