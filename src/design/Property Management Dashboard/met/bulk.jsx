const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const hasToday = (m) => !!(last(m) && sameDay(last(m).date, MNOW));
let rowK = 1;
const newRow = (meterId = "", reading = "", fee = "0.000") => ({ k: rowK++, meterId, reading, fee, srv: null, t: {} });

function MeterPicker({ id, value, options, onChange, error, label, autoOpen }) {
  const { tx, lang, rtl, mode } = useEnv();
  const inline = mode === "mobile";
  const [open, setOpen] = React.useState(!!autoOpen);
  React.useEffect(() => { if (autoOpen) setOpen(true); }, [autoOpen]);
  const [q, setQ] = React.useState("");
  const ref = React.useRef();
  const [pos, setPos] = React.useState(null);
  React.useLayoutEffect(() => {
    if (!open || inline) return;
    const place = () => { const b = ref.current && ref.current.querySelector(".cb-btn"); if (!b) return; const B = fixedBase(b), R0 = b.getBoundingClientRect(), r = { left: (R0.left - B.x) / B.k, right: (R0.right - B.x) / B.k, top: (R0.top - B.y) / B.k, bottom: (R0.bottom - B.y) / B.k, width: R0.width / B.k }, vw = B.w, vh = B.h, w = Math.min(Math.max(r.width, 320), vw - 16); let x = rtl ? r.right - w : r.left; x = Math.max(8, Math.min(x, vw - w - 8)); const below = vh - r.bottom - 12, up = below < 240 && r.top > below; setPos({ left: x, width: w, ...(up ? { bottom: vh - r.top + 6 } : { top: r.bottom + 6 }), maxH: Math.max(160, Math.min(320, (up ? r.top : below) - 70)) }); };
    place(); window.addEventListener("scroll", place, true); window.addEventListener("resize", place);
    return () => { window.removeEventListener("scroll", place, true); window.removeEventListener("resize", place); };
  }, [open]);
  React.useEffect(() => {
    if (!open) return;
    const f = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const k = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", f); document.addEventListener("keydown", k);
    setTimeout(() => { const i = ref.current && ref.current.querySelector("input"); i && i.focus(); }, 0);
    return () => { document.removeEventListener("mousedown", f); document.removeEventListener("keydown", k); };
  }, [open]);
  const m = METERS_BY_ID[value];
  const s = q.trim().toLowerCase().replace(/[\s-]/g, "");
  const list = options.filter((o) => !s || o.no.toLowerCase().replace(/-/g, "").includes(s));
  return <div className="cb mf-m" ref={ref}>
    {label && <label htmlFor={id} style={{ fontSize: "var(--fs-body-sm)", fontWeight: "var(--weight-medium)", color: "var(--text-strong)" }}>{label}<span style={{ color: "var(--error)", marginInlineStart: 3 }}>*</span></label>}
    <button id={id} type="button" className={"cb-btn" + (m ? "" : " ph") + (error ? " err" : "")} aria-haspopup="listbox" aria-expanded={open} aria-label={label ? undefined : tx("Meter", "العداد")} aria-invalid={!!error} onClick={() => setOpen((o) => !o)}>
      {m && <Icon name={m.type === "water" ? "Water" : "Flash"} size={16} style={{ color: "var(--accent-press)" }} />}
      <span>{m ? <><b className="num" dir="ltr">{m.no}</b> <span className="muted" style={{ fontSize: 13 }}>· {m.prop[lang]}</span></> : tx("Choose a meter", "اختر عداداً")}</span>
      <Icon name="CaretDown" size={14} />
    </button>
    {open && <div className="cb-pop" role="listbox" aria-label={tx("Meters", "العدادات")} style={inline ? { position: "static", width: "100%", maxWidth: "none", marginTop: 8, animation: "none" } : pos ? { position: "fixed", top: pos.top != null ? pos.top : "auto", bottom: pos.bottom != null ? pos.bottom : "auto", left: pos.left, right: "auto", insetInlineStart: "auto", width: pos.width, zIndex: 1000 } : { visibility: "hidden" }}>
      <div className="cb-s"><DS.SearchBox dir={dirOf(rtl)} size="sm" value={q} onChange={(e) => setQ(typeof e === "string" ? e : e.target.value)} onClear={() => setQ("")} placeholder={tx("Search by meter number", "ابحث برقم العداد")} aria-label={tx("Search meters", "البحث في العدادات")} onKeyDown={(e) => { if (e.key === "Enter" && list.length) { e.preventDefault(); onChange(list[0].id); setOpen(false); setQ(""); } }} /></div>
      <div className="cb-l" style={{ maxHeight: inline ? 240 : pos ? pos.maxH : 260 }}>
        {list.length ? list.map((o) => <button key={o.id} type="button" role="option" aria-selected={o.id === value} className={"cb-o" + (o.id === value ? " hi" : "")} onClick={() => { onChange(o.id); setOpen(false); setQ(""); }}>
          <Icon name={o.type === "water" ? "Water" : "Flash"} size={16} />
          <span><b className="num" dir="ltr" style={{ textAlign: rtl ? "right" : "left" }}>{o.no}</b><small>{o.prop[lang]} · {unitsTxt(o, lang)}</small></span>
        </button>) : <div className="cb-e">{q.trim() ? tx(`No meters match “${q}”`, `لا توجد عدادات تطابق «${q}»`) : tx("No more meters to add", "لا توجد عدادات أخرى للإضافة")}</div>}
      </div>
    </div>}
    {error && <span className="f-err" role="alert"><Icon name="Ban" size={14} />{error}</span>}
  </div>;
}
function LastInfo({ m }) {
  const { tx, lang } = useEnv();
  if (!m) return <div className="bk-last"><small>{tx("Pick a meter to see its last reading", "اختر عداداً لعرض آخر قراءة")}</small></div>;
  const r = last(m);
  return <div className="bk-last">{r ? <><b className="num"><span dir="ltr">{fN(r.value)}</span> {uL(m, lang)}</b><small className="num">{tx("on", "في")} {fDate(r.date, lang)}</small></> : <small>{tx("No readings yet", "لا توجد قراءات بعد")}</small>}</div>;
}
const DAY = 86400000;
function avgOf(m) {
  const rs = m && m.readings; if (!rs || rs.length < 2) return null;
  const days = (rs[0].date - rs[rs.length - 1].date) / DAY; if (days <= 0) return null;
  return (rs[0].value - rs[rs.length - 1].value) / days;
}
const fA = (x) => fN(+x.toFixed(x < 10 ? 2 : x < 100 ? 1 : 0));
function AvgInfo({ m }) {
  const { tx, lang } = useEnv();
  if (!m) return <div className="bk-last"><small>—</small></div>;
  const a = avgOf(m), u = uL(m, lang);
  if (a == null) return <div className="bk-last"><small>{tx("Not enough readings yet", "لا توجد قراءات كافية بعد")}</small></div>;
  return <div className="bk-last"><b className="num"><span dir="ltr">{fA(a)}</span> {u} / {tx("day", "يوم")}</b><small className="num">≈ <span dir="ltr">{fN(Math.round(a * 30))}</span> {u} {tx("per 30 days", "كل 30 يوماً")}</small></div>;
}
function usageWarn(r, tx, lang) {
  const m = METERS_BY_ID[r.meterId], p = m && last(m), a = avgOf(m), v = parseFloat(r.reading);
  if (!p || a == null || isNaN(v) || v <= p.value) return null;
  const days = Math.round((MNOW - p.date) / DAY); if (days < 1) return null;
  const use = v - p.value, exp = a * days, k = use / exp;
  if (k <= 1.5 && k >= 0.5) return null;
  const u = uL(m, lang), U = fN(Math.round(use)), E = fN(Math.round(exp)), K = fN(+k.toFixed(1)), D = daysTx(days, lang);
  return k > 1.5
    ? tx(`Usage looks high: ${U} ${u} in ${D}, about ${K}× the usual ${E} ${u} for this period. Check the reading before saving.`, `الاستهلاك أعلى من المعتاد: ${U} ${u} خلال ${D}، أي نحو ${K} ضعف المعتاد (${E} ${u}) لهذه الفترة. تحقق من القراءة قبل الحفظ.`)
    : tx(`Usage looks low: ${U} ${u} in ${D}, while the usual for this period is about ${E} ${u}. Check the reading before saving.`, `الاستهلاك أقل من المعتاد: ${U} ${u} خلال ${D}، بينما المعتاد لهذه الفترة نحو ${E} ${u}. تحقق من القراءة قبل الحفظ.`);
}
function rowErrors(r, tx) {
  const e = {};
  const m = METERS_BY_ID[r.meterId];
  if (!r.meterId) e.meter = tx("Meter is required", "العداد مطلوب");
  if (r.reading.trim() === "") e.reading = tx("Reading is required", "القراءة مطلوبة");
  else if (m && last(m) && parseFloat(r.reading) <= last(m).value) e.reading = tx(`The new reading must be greater than the last reading of ${fN(last(m).value)}.`, `يجب أن تكون القراءة الجديدة أكبر من آخر قراءة وهي ${fN(last(m).value)}.`);
  const f = parseFloat(r.fee);
  if (r.fee.trim() !== "" && (isNaN(f) || f < 0)) e.fee = tx("Municipality fee cannot be negative", "لا يمكن أن تكون رسوم البلدية سالبة");
  return e;
}
function BulkSkel() {
  const { mode } = useEnv();
  return <div className="wcard" aria-busy="true">{mode !== "mobile" && <div className="sk-row" style={{ borderTop: 0 }}>{[120, 90, 90, 90].map((w, i) => <Skel key={i} w={w} h={10} />)}</div>}
    {[0, 1, 2].map((r) => <div key={r} className="sk-row" style={{ flexWrap: "wrap", gap: 14 }}><Skel w={mode === "mobile" ? "100%" : 260} h={44} r={6} /><Skel w={mode === "mobile" ? "45%" : 160} h={44} r={6} /><Skel w={mode === "mobile" ? "45%" : 160} h={44} r={6} /></div>)}</div>;
}
function initRows(init) {
  const W = METERS, ok = (i, x) => String(last(W[i]).value + x);
  const ex = (i, f) => { const m = W[i], p = last(m), a = avgOf(m), dd = Math.max(1, Math.round((MNOW - p.date) / DAY)); return String(Math.round(p.value + Math.max(1, a * dd * f))); };
  const today = W.filter(hasToday);
  switch (init.bulk) {
    case "filled": case "saving": return [newRow(W[0].id, ex(0, 1), "0.750"), newRow(W[1].id, ex(1, 1.1)), newRow(W[2].id, ex(2, 0.9), "1.250")];
    case "unusual": return [newRow(W[0].id, ex(0, 1), "0.750"), newRow(W[1].id, ex(1, 3.2)), newRow(W[2].id, ex(2, 0.2), "1.250")];
    case "errors": case "formErr": return [
      { ...newRow("", "2210"), t: { all: 1 } },
      { ...newRow(W[0].id, "1500"), t: { all: 1 } },
      { ...newRow(W[1].id, ""), t: { all: 1 } },
      { ...newRow(W[2].id, ok(2, 40), "-2.000"), t: { all: 1 } },
      { ...newRow(today[0].id, ok(W.indexOf(today[0]), 25)), srv: "today", t: { all: 1 } },
    ];
    case "partial": return today.slice(0, 2).map((m) => ({ ...newRow(m.id, String(last(m).value + 30)), srv: "today", t: { all: 1 } }));
    case "allAdded": return W.map((m, i) => newRow(m.id, String((last(m) ? last(m).value : 0) + 20 + i)));
    default: return [newRow(init.pre || "")];
  }
}
function BulkReadings({ meters, state, init, onBack, onDone, onRetry }) {
  const { tx, lang, rtl, mode, toast, scRef } = useEnv();
  const d = dirOf(rtl);
  const pf = "";
  const [rows, setRows] = React.useState(() => initRows(init));
  const [saving, setSaving] = React.useState(init.bulk === "saving");
  const [openK, setOpenK] = React.useState(null);
  const focusEl = (id) => setTimeout(() => { const el = document.getElementById(id); if (el) { el.focus(); el.select && el.select(); } }, 40);
  const addRow = () => { const r = newRow(); setRows((l) => [...l, r]); setOpenK(r.k); };
  const nextFrom = (k) => { const i = rows.findIndex((r) => r.k === k); const nx = rows[i + 1]; if (nx) { if (!nx.meterId) setOpenK(nx.k); else focusEl("nr" + nx.k); } else if (avail.length) addRow(); };
  const enter = (fn) => (ev) => { if (ev.key === "Enter") { ev.preventDefault(); fn(); } };
  React.useEffect(() => {
    if (init.bulk === "allAdded") setTimeout(() => { const el = document.querySelector(".bk-modal .bk-foot"); el && el.scrollIntoView({ block: "end" }); }, 120);
    if (init.bulk === "partial") toast(tx("3 reading(s) saved. Please fix the remaining 2.", "تم حفظ (3) قراءة. يرجى تصحيح (2) المتبقية."), "warning");
    if (init.bulk === "formErr") toast(tx("There are errors in the form. Please fix them before submitting.", "توجد أخطاء في النموذج. يرجى تصحيحها قبل الإرسال."), "danger");
  }, []);
  const nav = (k) => { if (k === "home") location.href = "warba/MainAR.dc.html" + (lang === "en" ? "?lang=en" : ""); if (k === "list") onBack(); };
  const scope = meters.filter((m) => !pf || m.prop.id === pf);
  const used = rows.map((r) => r.meterId).filter(Boolean);
  const avail = scope.filter((m) => !used.includes(m.id));
  const errs = rows.map((r) => rowErrors(r, tx));
  const ready = rows.filter((r, i) => !Object.keys(errs[i]).length && !r.srv).length;
  const warns = rows.filter((r) => usageWarn(r, tx, lang)).length;
  const upd = (k, patch) => setRows((l) => l.map((r) => r.k === k ? { ...r, ...patch } : r));
  const touch = (k, f) => setRows((l) => l.map((r) => r.k === k ? { ...r, t: { ...r.t, [f]: 1 } } : r));
  const srvMsg = tx("There's a new reading for this meter already.", "توجد قراءة جديدة لهذا العداد بالفعل.");
  const submit = () => {
    const bad = errs.some((e) => Object.keys(e).length) || rows.some((r) => r.srv);
    if (bad) { setRows((l) => l.map((r) => ({ ...r, t: { all: 1 } }))); toast(tx("There are errors in the form. Please fix them before submitting.", "توجد أخطاء في النموذج. يرجى تصحيحها قبل الإرسال."), "danger"); return; }
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      const fail = rows.filter((r) => hasToday(METERS_BY_ID[r.meterId]));
      const okR = rows.filter((r) => !fail.includes(r));
      if (!fail.length) { toast(tx("Readings added successfully", "تمت إضافة القراءات بنجاح")); onDone(okR); return; }
      onDone(okR, true);
      setRows(fail.map((r) => ({ ...r, srv: "today", t: { all: 1 } })));
      if (okR.length) toast(tx(`${okR.length} reading(s) saved. Please fix the remaining ${fail.length}.`, `تم حفظ (${okR.length}) قراءة. يرجى تصحيح (${fail.length}) المتبقية.`), "warning");
      else toast(tx("There are errors in the form. Please fix them before submitting.", "توجد أخطاء في النموذج. يرجى تصحيحها قبل الإرسال."), "danger");
    }, 1300);
  };
  const crumbs = [{ key: "home", label: tx("Home", "الرئيسية") }, { key: "list", label: tx("Meters", "العدادات") }, { key: "me", label: tx("Add bulk readings", "إضافة قراءات متعددة") }];
  const mob = mode === "mobile", tab = mode === "tablet";
  let body;
  if (state === "loading") body = <BulkSkel />;
  else if (state === "error") body = <ErrorCard title={tx("We couldn't load your meters", "تعذّر تحميل العدادات")} onRetry={onRetry} extra={<DS.Button variant="ghost" onClick={onBack} dir={d}>{tx("Back to meters", "العودة إلى العدادات")}</DS.Button>} />;
  else if (!meters.length) body = <div className="wcard"><Empty icon="Water" title={tx("No meters to read", "لا توجد عدادات لقراءتها")} msg={tx("Add meters to your properties first. You can then enter their readings here.", "أضف عدادات لعقاراتك أولاً، ثم أدخل قراءاتها هنا.")} action={<DS.Button variant="outline" onClick={onBack} dir={d}>{tx("Back to meters", "العودة إلى العدادات")}</DS.Button>} /></div>;
  else body = <>
    <div className="tool"><div className="tsp"></div><span className="tcount num">{tx(`${avail.length} meters left to add`, `${avail.length} عداداً متبقياً للإضافة`)}</span></div>
    <div className={mob ? "" : "wcard"} style={mob ? undefined : { overflow: "visible" }}>
      {!mob && <div className="bk-h"><span>{tab ? tx("Meter · last reading", "العداد · آخر قراءة") : tx("Meter", "العداد")}</span>{!tab && <span>{tx("Last reading", "آخر قراءة")}</span>}{!tab && <span>{tx("Average consumption", "متوسط الاستهلاك")}</span>}<span>{tx("New reading", "القراءة الجديدة")}</span><span>{tx("Municipality fee", "رسوم البلدية")}</span><span></span></div>}
      <div className="bk-list">
        {rows.map((r, i) => {
          const m = METERS_BY_ID[r.meterId], e = errs[i];
          const sh = (f) => (r.t.all || r.t[f]) ? e[f] : null;
          const mErr = sh("meter") || (r.srv ? srvMsg : null);
          const wn = !sh("reading") && usageWarn(r, tx, lang);
          const opts = scope.filter((x) => x.id === r.meterId || !used.includes(x.id));
          const rm = <DS.IconButton name="Trash" label={tx(`Remove row ${i + 1}`, `إزالة الصف ${i + 1}`)} className="ib-del bk-x" disabled={saving || rows.length === 1} onClick={() => setRows((l) => l.filter((x) => x.k !== r.k))} />;
          const picker = <MeterPicker id={"mp" + r.k} value={r.meterId} options={opts} label={mob ? tx("Meter", "العداد") : undefined} autoOpen={openK === r.k} error={mErr || undefined} onChange={(id) => { upd(r.k, { meterId: id, srv: null }); setOpenK(null); focusEl("nr" + r.k); }} />;
          return <div key={r.k} className={"bk-r" + (mErr || sh("reading") || sh("fee") ? " err" : "")}>
            {mob && <div className="bk-n"><span>{tx(`Reading ${i + 1}`, `القراءة ${i + 1}`)}</span><DS.IconButton name="Trash" label={tx(`Remove row ${i + 1}`, `إزالة الصف ${i + 1}`)} className="ib-del" disabled={saving || rows.length === 1} onClick={() => setRows((l) => l.filter((x) => x.k !== r.k))} /></div>}
            {tab ? <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>{picker}{m && <LastInfo m={m} />}{m && <AvgInfo m={m} />}</div> : picker}
            {!tab && <LastInfo m={m} />}
            {!tab && <AvgInfo m={m} />}
            <div className="mf"><DS.Input dir={d} id={"nr" + r.k} label={mob ? tx("New reading", "القراءة الجديدة") : undefined} aria-label={tx("New reading", "القراءة الجديدة")} required inputMode="decimal" value={r.reading} disabled={saving} suffix={m ? uL(m, lang) : undefined} onChange={(ev) => upd(r.k, { reading: ev.target.value.replace(/[^\d.]/g, "") })} onBlur={() => touch(r.k, "reading")} onKeyDown={enter(() => focusEl("fe" + r.k))} enterKeyHint="next" error={sh("reading") || undefined} /></div>
            <div className="mf mf-f"><DS.Input dir={d} id={"fe" + r.k} label={mob ? tx("Municipality fee", "رسوم البلدية") : undefined} aria-label={tx("Municipality fee", "رسوم البلدية")} inputMode="decimal" value={r.fee} disabled={saving} suffix={tx("KD", "د.ك")} onChange={(ev) => upd(r.k, { fee: ev.target.value.replace(/[^\d.\-]/g, "") })} onBlur={() => { touch(r.k, "fee"); const f = parseFloat(r.fee); if (!isNaN(f) && f >= 0) upd(r.k, { fee: f.toFixed(3) }); else if (r.fee.trim() === "") upd(r.k, { fee: "0.000" }); }} onKeyDown={enter(() => nextFrom(r.k))} enterKeyHint="next" error={sh("fee") || undefined} /></div>
            {!mob && rm}
            {wn && <div className="f-warn bk-wide" role="status"><Icon name="Flag" size={14} />{wn}</div>}
          </div>;
        })}
      </div>
      <div className="bk-foot">
        <DS.Button variant="outline" icon="AddCircle" dir={d} disabled={saving || !avail.length} onClick={addRow}>{tx("Add row", "إضافة قراءة")}</DS.Button>
        {!avail.length && <DS.Alert tone="warning" title={tx("All meters are already added", "تمت إضافة كل العدادات")} style={{ flex: "1 1 280px" }} />}
      </div>
    </div>
  </>;
  const live = state === "normal" && meters.length > 0;
  return <DS.Modal dir={d} width={1120} className={"bk-modal" + (mob ? " sheet" : "")} title={<span className="mh">{tx("Add bulk readings", "إضافة قراءات متعددة")}</span>} onClose={saving ? undefined : onBack}
    footer={<div className="bk-mf">
      {live ? <span className="cnt" aria-live="polite">{tx(<><b>{ready}</b> of <b>{rows.length}</b> rows ready</>, <><b>{ready}</b> من <b>{rows.length}</b> صفوف جاهزة</>)}{warns > 0 && <span className="cnt-w"> · {tx(`${warns} with unusual usage`, `${warns} باستهلاك غير معتاد`)}</span>}</span> : <span />}
      <div className="btns"><DS.Button variant="ghost" onClick={onBack} disabled={saving} dir={d}>{tx("Cancel", "إلغاء")}</DS.Button>{live && <DS.Button variant="primary" loading={saving} onClick={submit} dir={d}>{saving ? tx("Saving…", "جارٍ الحفظ…") : tx("Save readings", "حفظ القراءات")}</DS.Button>}</div>
    </div>}>
    <div className="bk-c">
      <p className="bk-sub">{tx("Choose a meter, then enter its new reading.", "اختر عداداً، ثم أدخل قراءته الجديدة.")}</p>
      {body}
    </div>
  </DS.Modal>;
}
Object.assign(window, { BulkReadings, hasToday });
