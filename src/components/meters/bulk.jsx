// Add bulk readings (design ../mullak_frontend_web/src/design/mullak/MetersBody.dc.html, modal=bulk) and
// Add reading for one meter (MeterDetailsBody.dc.html, modal=bulk, `single`):
// one row per meter: pick a meter, see its last reading and average use, enter
// the new reading and the municipality fee. POST /api/meters/bulk-meter-readings/
// saves what it can: saved rows leave, failed rows stay with the server's
// reason. The reading date is the day it's saved (set by the backend). After a
// full save, a summary window lists what was saved.
import React, { useEffect, useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notify } from "../../utils/toast/notify";
import { addBulkReadings } from "../../utils/api/meters";
import { fmtDate, fmtKD } from "../invoices/model";
import { bulkPayload, fA, fN, rowErrors, serverRowError, usageWarn } from "./model";
import { Alert, Btn, Dialog, IC, Pop, Svg, typeIc } from "./ui";

let rowK = 1;
const newRow = (meterId = "") => ({ k: rowK++, meterId: meterId ? String(meterId) : "", reading: "", fee: "0.000", srv: null, t: {} });

// The meter picker's list (design pkOpen popover).
function PickerList({ options, value, onPick, tr, dir }) {
  const [q, setQ] = useState("");
  const s = q.trim().toLowerCase().replace(/[\s-]/g, "");
  const list = options.filter((o) => !s || o.search.includes(s) || o.prop.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <div className="mt-psearch">
        <Svg d={IC.search} size={16} />
        <input
          className="mt-pin"
          type="search"
          dir={dir}
          value={q}
          autoFocus
          onChange={(e) => setQ(e.target.value)}
          placeholder={tr("ابحث برقم العداد", "Search by meter number")}
          aria-label={tr("ابحث برقم العداد", "Search by meter number")}
          onKeyDown={(e) => {
            if (e.key === "Enter" && list.length) {
              e.preventDefault();
              onPick(list[0]);
            }
          }}
        />
      </div>
      <div className="mt-plist" role="listbox" aria-label={tr("العدادات", "Meters")}>
        {list.map((o) => (
          <button key={o.id} type="button" className="mt-po" role="option" aria-selected={String(o.id) === value} onClick={() => onPick(o)}>
            <span className="mt-tile sm">
              <Svg d={typeIc(o.type)} size={15} />
            </span>
            <span className="mt-st">
              <b className="num">
                <bdi dir="ltr">{o.no}</bdi>
              </b>
              <small>
                {o.prop}
                {o.unitsTxt && ` · ${o.unitsTxt}`}
              </small>
            </span>
          </button>
        ))}
        {!list.length && <span className="mt-pnone">{q.trim() ? tr("لا توجد عدادات مطابقة", "No meters match") : tr("تمت إضافة جميع العدادات", "All meters are already added")}</span>}
      </div>
    </>
  );
}

function MeterFace({ m, tr }) {
  if (!m) return <span className="mt-ph-t">{tr("اختر عداداً", "Choose a meter")}</span>;
  return (
    <>
      <span className="mt-tile sm">
        <Svg d={typeIc(m.type)} size={15} />
      </span>
      <span className="mt-st">
        <b className="num">
          <bdi dir="ltr">{m.no}</bdi>
        </b>
        <small className="mt-ell">
          {m.prop}
          {m.unitsTxt && ` · ${m.unitsTxt}`}
        </small>
      </span>
    </>
  );
}

function LastInfo({ m, tr, en }) {
  if (!m)
    return (
      <div className="bkinfo num mt-bkl1">
        <b className="mt-noM mt-faint">—</b>
      </div>
    );
  return (
    <div className="bkinfo num mt-bkl1">
      {m.last ? (
        <>
          <b>
            <span dir="ltr">{fN(m.last.value)}</span> {m.unitTxt}
          </b>
          <small>
            {tr("بتاريخ ", "on ")}
            {fmtDate(m.last.date, en)}
          </small>
        </>
      ) : (
        <>
          <b className="mt-mute w5">{tr("لا توجد قراءات بعد", "No readings yet")}</b>
          <small>
            {tr("القراءة الأولى ", "Starting reading ")}
            <span dir="ltr">{fN(m.initial.value)}</span> {m.unitTxt}
          </small>
        </>
      )}
    </div>
  );
}

function AvgInfo({ m, tr }) {
  if (!m || m.avg == null)
    return (
      <div className="bkinfo num mt-bkl2">
        <b className="mt-noM mt-faint">—</b>
      </div>
    );
  return (
    <div className="bkinfo num mt-bkl2">
      <b>
        <span dir="ltr">{fA(m.avg)}</span> {m.unitTxt}
        {tr(" / يوم", " / day")}
      </b>
      <small>
        ≈ <span dir="ltr">{fN(Math.round(m.avg * 30))}</span> {m.unitTxt} {tr("كل 30 يوماً", "per 30 days")}
      </small>
    </div>
  );
}

function NumField({ id, cls, label, value, onChange, onBlur, onKeyDown, suffix, error, disabled, ph, mode }) {
  return (
    <div className={`np-field ${cls}`}>
      <label className="mt-mlab" htmlFor={id}>
        {label}
      </label>
      <div className="ctl">
        <input
          id={id}
          className="hs num"
          dir="ltr"
          inputMode={mode}
          enterKeyHint="next"
          placeholder={ph}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          onKeyDown={onKeyDown}
          disabled={disabled}
          aria-label={label}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : undefined}
        />
        {suffix && <span className="sfx">{suffix}</span>}
      </div>
      {error && (
        <span className="err" id={`${id}-err`} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

// What was saved (design bd / sv windows).
function Saved({ list, single, tr, en, onClose }) {
  const today = fmtDate(new Date(), en);
  const kd = (n) => (en ? `KD ${fmtKD(n)}` : `${fmtKD(n)} د.ك`);
  const feeTot = list.reduce((a, x) => a + x.fee, 0);
  const lead = (
    <span className="mt-tile ok" aria-hidden="true">
      <Svg d={IC.check} size={20} sw={2.2} />
    </span>
  );
  // TODO(mullak): the backend's bulk response doesn't return the invoices it
  // created (amount per unit) or whether tenants were informed; the design's
  // Subtotal / Invoice amount columns need those fields.
  const inv = (
    <Alert tone="ok" title={tr("تم إنشاء الفواتير", "Invoices created")}>
      {tr(" أُنشئت فاتورة لكل وحدة حسب نسبتها من كل عداد.", " An invoice was created for each unit by its share of each meter.")}
    </Alert>
  );
  if (single) {
    const x = list[0];
    const u = x.m.unitTxt;
    const kv = [
      [tr("القراءة السابقة", "Previous reading"), `${fN(x.prev)} ${u}`],
      [tr("القراءة الجديدة", "New reading"), `${fN(x.value)} ${u}`],
      [tr("الاستهلاك", "Usage"), `${fN(x.value - x.prev)} ${u}`],
      [tr("رسوم البلدية", "Municipality fee"), kd(x.fee)],
    ];
    return (
      <Dialog id="sv" width={720} lead={lead} title={tr("تم حفظ القراءة", "Reading saved")} sub={tr(`بتاريخ ${today}`, `On ${today}`)} closeLabel={tr("إغلاق", "Close")} onClose={onClose} footer={<Btn onClick={onClose}>{tr("تم", "Done")}</Btn>} bodyClass="pad">
        <dl className="mt-kvs">
          {kv.map(([k, v]) => (
            <div key={k} className="mt-kv">
              <dt>{k}</dt>
              <dd className="num">{v}</dd>
            </div>
          ))}
        </dl>
        {inv}
        {x.m.links.length > 0 && (
          <table className="mt-st-t">
            <thead>
              <tr>
                <th>{tr("الوحدة", "Unit")}</th>
                <th>{tr("المستأجر", "Tenant")}</th>
                <th className="w1">{tr("النسبة", "Share")}</th>
              </tr>
            </thead>
            <tbody>
              {x.m.links.map((l) => (
                <tr key={l.id} className="num">
                  <td className="mt-strong">{l.unitTxt}</td>
                  <td className="mt-strong-c">{l.tenant || "—"}</td>
                  <td>
                    <span dir="ltr">{fN(l.share)} %</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Dialog>
    );
  }
  const n = list.length;
  return (
    <Dialog
      id="bd"
      width={900}
      lead={lead}
      title={tr("تم حفظ القراءات", "Readings saved")}
      sub={tr(`تم حفظ ${n} قراءات بتاريخ ${today}`, `${n} ${n === 1 ? "reading" : "readings"} saved on ${today}`)}
      closeLabel={tr("إغلاق", "Close")}
      onClose={onClose}
      footer={<Btn onClick={onClose}>{tr("تم", "Done")}</Btn>}
      bodyClass="bd"
    >
      <div className="mt-bd-a">{inv}</div>
      <div className="mt-bd-t">
        <table className="mt-st-t">
          <thead>
            <tr>
              <th>{tr("العداد", "Meter")}</th>
              <th className="w1">{tr("القراءة السابقة", "Previous")}</th>
              <th className="w1">{tr("القراءة الجديدة", "New reading")}</th>
              <th className="w1">{tr("الاستهلاك", "Usage")}</th>
              <th className="w1 kdc">{tr("رسوم البلدية", "Municipality fee")}</th>
            </tr>
          </thead>
          <tbody>
            {list.map((x) => (
              <tr key={x.m.id} className="num">
                <td>
                  <span className="mt-st">
                    <b className="mt-strong">
                      <bdi dir="ltr">{x.m.no}</bdi>
                    </b>
                    <small>
                      {x.m.prop}
                      {x.m.unitsTxt && ` · ${x.m.unitsTxt}`}
                    </small>
                  </span>
                </td>
                {[x.prev, x.value, x.value - x.prev].map((v, i) => (
                  <td key={i}>
                    <span className="mt-vu">
                      <b dir="ltr">{fN(v)}</b>
                      <small>{x.m.unitTxt}</small>
                    </span>
                  </td>
                ))}
                <td className="kdc">
                  <b className="mt-strong">{kd(x.fee)}</b>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="num">
              <td colSpan={4}>{tr(`الإجمالي · ${n} عدادات`, `Total · ${n} ${n === 1 ? "meter" : "meters"}`)}</td>
              <td className="kdc">{kd(feeTot)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </Dialog>
  );
}

export default function BulkReadings({ meters, preset, single, tr, en, dir, onClose }) {
  const qc = useQueryClient();
  const today = useMemo(() => new Date(), []);
  const byId = useMemo(() => Object.fromEntries(meters.map((m) => [String(m.id), m])), [meters]);
  const [rows, setRows] = useState(() => [newRow(preset)]);
  const [pk, setPk] = useState(null); // { k, el }
  const [saved, setSaved] = useState(null);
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
  const openPk = (k) =>
    setTimeout(() => {
      const el = document.getElementById(`mp${k}`);
      if (el) setPk({ k, el });
    }, 0);
  // Opens the first row's picker when there's no meter yet.
  useEffect(() => {
    if (!preset && meters.length) openPk(rows[0].k);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const addRow = () => {
    const r = newRow();
    setRows((l) => [...l, r]);
    openPk(r.k);
  };
  const nextFrom = (k) => {
    if (single) return;
    const i = rows.findIndex((r) => r.k === k);
    const nx = rows[i + 1];
    if (nx) {
      if (!nx.meterId) openPk(nx.k);
      else focusEl(`nr${nx.k}`);
    } else if (avail.length) addRow();
  };
  const enter = (fn) => (ev) => {
    if (ev.key === "Enter") {
      ev.preventDefault();
      fn();
    }
  };
  const formErr = () => notify.error(tr("يوجد أخطاء في النموذج", "There are errors in the form"), tr("يرجى تصحيحها قبل الإرسال.", "Please fix them before submitting."));
  const save = useMutation((list) => addBulkReadings(bulkPayload(list)), {
    onSuccess: (_, list) => {
      qc.invalidateQueries(["meters"]);
      qc.invalidateQueries(["invoices"]);
      notify.success(single ? tr("تم حفظ القراءة", "Reading saved") : tr("تمت إضافة القراءات بنجاح", "Readings added successfully"), tr(`تم حفظ ${list.length} قراءة`, `${list.length} ${list.length === 1 ? "reading" : "readings"} saved`));
      setSaved(
        list.map((r) => {
          const m = byId[r.meterId];
          return { m, prev: m.last ? m.last.value : m.initial.value, value: Number(r.reading), fee: parseFloat(r.fee) || 0 };
        }),
      );
    },
    onError: (e, list) => {
      const data = e?.response?.data || {};
      if (!data.errors) {
        notify.error(tr("تعذّر حفظ القراءات", "Couldn't save the readings"), data.detail || tr("حاول مرة أخرى.", "Please try again."));
        return;
      }
      qc.invalidateQueries(["meters"]);
      const failed = Object.fromEntries((data.errors || []).map((x) => [String(x.meter_id), serverRowError(x.error, en)]));
      const ok = (data.success || []).length;
      setRows(list.filter((r) => failed[r.meterId]).map((r) => ({ ...r, srv: failed[r.meterId], t: { all: 1 } })));
      if (ok) notify.warning(tr(`تم حفظ (${ok}) قراءة`, `${ok} reading(s) saved`), tr(`يرجى تصحيح (${Object.keys(failed).length}) المتبقية.`, `Please fix the remaining ${Object.keys(failed).length}.`));
      else formErr();
    },
  });
  const saving = save.isLoading;
  const submit = () => {
    const bad = !rows.length || errs.some((x) => Object.keys(x).length) || rows.some((r) => r.srv);
    if (bad) {
      setRows((l) => l.map((r) => ({ ...r, t: { all: 1 } })));
      formErr();
      return;
    }
    save.mutate(rows);
  };

  if (saved) return <Saved list={saved} single={single} tr={tr} en={en} onClose={onClose} />;

  const live = meters.length > 0;
  const left = avail.length;
  const pkRow = pk && rows.find((r) => r.k === pk.k);
  const title = single ? tr("إضافة قراءة", "Add reading") : tr("إضافة قراءات متعددة", "Add bulk readings");
  const sub = single ? tr("أدخل القراءة الجديدة لهذا العداد. تُسجّل بتاريخ اليوم.", "Enter the new reading for this meter. It is recorded with today's date.") : tr("اختر العداد، ثم أدخل قراءته الجديدة. تُسجّل بتاريخ اليوم.", "Choose a meter, then enter its new reading. It is recorded with today's date.");
  return (
    <>
      <Dialog
        id="bk"
        width={1120}
        title={title}
        sub={sub}
        closeLabel={tr("إغلاق", "Close")}
        onClose={onClose}
        busy={saving}
        bodyClass="mt-bkl"
        footer={
          <>
            {live ? (
              <span className="mt-cnt num" aria-live="polite">
                <b>{ready}</b> {tr("من", "of")} <b>{rows.length}</b> {tr("صفوف جاهزة", "rows ready")}
                {warns > 0 && <span className="w"> · {tr(`${warns} باستهلاك غير معتاد`, `${warns} with unusual usage`)}</span>}
              </span>
            ) : (
              <span className="mt-cnt" />
            )}
            <Btn kind="ghost" onClick={onClose} disabled={saving}>
              {tr("إلغاء", "Cancel")}
            </Btn>
            {live && (
              <Btn icon={IC.check} loading={saving} onClick={submit}>
                {saving ? tr("جارٍ الحفظ…", "Saving…") : single ? tr("حفظ القراءة", "Save reading") : tr("حفظ القراءات", "Save readings")}
              </Btn>
            )}
          </>
        }
      >
        {!live ? (
          <div className="mt-empty">
            <span className="mt-empty-ic" aria-hidden="true">
              <Svg d={IC.gauge} size={24} />
            </span>
            <span className="mt-empty-t">{tr("لا توجد عدادات لقراءتها", "No meters to read")}</span>
            <span className="mt-empty-b">{tr("أضف عدادات لعقاراتك أولاً، ثم أدخل قراءاتها هنا.", "Add meters to your properties first. You can then enter their readings here.")}</span>
          </div>
        ) : (
          <>
            {!single && <div className="mt-left num">{tr(`عدادات متبقية للإضافة: ${left}`, `${left} ${left === 1 ? "meter" : "meters"} left to add`)}</div>}
            <div className="bkrow bkh mt-bkh">
              <span>
                <span className="mt-hm">{tr("العداد", "Meter")}</span>
                <span className="mt-hmt">{tr("العداد · آخر قراءة", "Meter · last reading")}</span>
              </span>
              <span>{tr("آخر قراءة", "Last reading")}</span>
              <span>{tr("متوسط الاستهلاك", "Average consumption")}</span>
              <span>{tr("القراءة الجديدة", "New reading")}</span>
              <span>{tr("رسوم البلدية", "Municipality fee")}</span>
              <span />
            </div>
            {rows.map((r, i) => {
              const m = byId[r.meterId];
              const e = errs[i];
              const sh = (f) => (r.t.all || r.t[f] ? e[f] : null);
              const mErr = sh("meter") || r.srv;
              const wn = !sh("reading") && usageWarn(m, r.reading, today, en);
              const remove = () => setRows((l) => l.filter((x) => x.k !== r.k));
              const delBtn = (cls) =>
                !single && (
                  <button type="button" className={`mt-ibtn sm ${cls}`} aria-label={tr(`إزالة الصف ${i + 1}`, `Remove row ${i + 1}`)} title={tr("إزالة الصف", "Remove row")} disabled={saving || rows.length === 1} onClick={remove}>
                    <Svg d={IC.trash} size={18} />
                  </button>
                );
              return (
                <div key={r.k} className={`bkr${mErr || sh("reading") || sh("fee") ? " bad" : ""}`}>
                  <div className="bkrow">
                    <div className="mt-bkn">
                      <span>{tr(`القراءة ${i + 1}`, `Reading ${i + 1}`)}</span>
                      {delBtn("")}
                    </div>
                    <div className="mt-bkp">
                      <span className="mt-mlab">{tr("العداد", "Meter")}</span>
                      {single ? (
                        <div className="pkb static">
                          <MeterFace m={m} tr={tr} />
                        </div>
                      ) : (
                        <button
                          id={`mp${r.k}`}
                          type="button"
                          className="pkb"
                          aria-haspopup="listbox"
                          aria-expanded={!!pk && pk.k === r.k}
                          data-invalid={mErr ? "true" : undefined}
                          aria-describedby={mErr ? `mp${r.k}-err` : undefined}
                          aria-label={m ? undefined : tr("العداد", "Meter")}
                          disabled={saving}
                          onClick={(ev) => {
                            const el = ev.currentTarget;
                            setPk((p) => (p && p.k === r.k ? null : { k: r.k, el }));
                          }}
                        >
                          <MeterFace m={m} tr={tr} />
                          <Svg d={IC.caret} size={18} className="mt-caret" />
                        </button>
                      )}
                      {mErr && (
                        <span id={`mp${r.k}-err`} className="err" role="alert">
                          {mErr}
                        </span>
                      )}
                    </div>
                    <LastInfo m={m} tr={tr} en={en} />
                    <AvgInfo m={m} tr={tr} />
                    <NumField
                      id={`nr${r.k}`}
                      cls="mt-bkv"
                      label={tr("القراءة الجديدة", "New reading")}
                      mode="numeric"
                      ph="0"
                      value={r.reading}
                      disabled={saving}
                      suffix={m ? m.unitTxt : "—"}
                      onChange={(ev) => upd(r.k, { reading: ev.target.value.replace(/[^\d]/g, ""), srv: null })}
                      onBlur={() => touch(r.k, "reading")}
                      onKeyDown={enter(() => focusEl(`fe${r.k}`))}
                      error={sh("reading") || undefined}
                    />
                    <NumField
                      id={`fe${r.k}`}
                      cls="mt-bkf"
                      label={tr("رسوم البلدية", "Municipality fee")}
                      mode="decimal"
                      ph="0.000"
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
                    {delBtn("mt-bkx") || <span className="mt-bkx" />}
                  </div>
                  {wn && (
                    <div className="mt-bkw">
                      <Alert tone="warn">
                        <span className="num" role="status">
                          {wn}
                        </span>
                      </Alert>
                    </div>
                  )}
                </div>
              );
            })}
            {!single && (
              <div className="mt-bkfoot">
                <Btn kind="outline" sm icon={IC.plus} disabled={saving || !left} onClick={addRow}>
                  {tr("إضافة صف", "Add row")}
                </Btn>
                {!left && <Alert tone="info" className="sm" title={null}>{tr("تمت إضافة جميع العدادات", "All meters are already added")}</Alert>}
              </div>
            )}
          </>
        )}
      </Dialog>
      {pk && pkRow && !single && (
        <Pop anchor={pk.el} dir={dir} width={Math.max(300, pk.el.getBoundingClientRect().width)} label={tr("اختر عداداً", "Choose a meter")} onClose={() => setPk(null)} className="mt-pk">
          <PickerList
            options={meters.filter((x) => String(x.id) === pkRow.meterId || !used.includes(String(x.id)))}
            value={pkRow.meterId}
            tr={tr}
            dir={dir}
            onPick={(o) => {
              upd(pk.k, { meterId: String(o.id), srv: null });
              const k = pk.k;
              setPk(null);
              focusEl(`nr${k}`);
            }}
          />
        </Pop>
      )}
    </>
  );
}
