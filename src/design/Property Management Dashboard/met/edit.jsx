function EditMeterModal({ m, preset, onClose, onSaved }) {
  const { tx, lang, rtl, mode } = useEnv();
  const d = dirOf(rtl);
  const isNew = !m.id;
  const [v, setV] = React.useState(() => ({ no: m.no, type: m.type, prop: m.prop.id, unit: m.type === "water" ? m.unit : "m3", units: m.units.length ? m.units.map((u) => ({ no: u.no, share: String(u.share) })) : [{ no: "", share: "100" }] }));
  const [touched, setTouched] = React.useState(false);
  const [saving, setSaving] = React.useState(preset === "saving");
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }));
  const setProp = (e) => { const p = e.target.value; setV((s) => ({ ...s, prop: p, units: p === m.prop.id && m.units.length ? m.units.map((u) => ({ no: u.no, share: String(u.share) })) : [{ no: "", share: "100" }] })); };
  const setU = (i, k, val) => setV((s) => ({ ...s, units: s.units.map((u, j) => j === i ? { ...u, [k]: val } : u) }));
  const pu = PUNITS[v.prop];
  const total = Math.round(v.units.reduce((s, u) => s + (parseFloat(u.share) || 0), 0) * 100) / 100;
  const err = {};
  if (!v.no.trim()) err.no = tx("Meter number is required", "رقم العداد مطلوب");
  v.units.forEach((u, i) => {
    if (!u.no) err["u" + i] = tx("Unit is required", "الوحدة مطلوبة");
    const n = parseFloat(u.share);
    if (u.share === "" || isNaN(n)) err["s" + i] = tx("Share is required", "الحصة مطلوبة");
    else if (n <= 0 || n > 100) err["s" + i] = tx("Enter 0.01 to 100", "أدخل من 0.01 إلى 100");
  });
  const show = (k) => touched && err[k];
  const save = () => { setTouched(true); if (Object.keys(err).length) return; setSaving(true); setTimeout(() => onSaved(m, v), 1200); };
  const sheet = mode === "mobile";
  return <DS.Modal dir={d} width={640} className={sheet ? "sheet" : undefined} title={<span className="mh">{isNew ? tx("Add meter", "إضافة عداد") : tx("Edit meter", "تعديل العداد")}</span>} onClose={saving ? undefined : onClose}
    footer={<><DS.Button variant="ghost" onClick={onClose} disabled={saving} dir={d}>{tx("Cancel", "إلغاء")}</DS.Button><DS.Button variant="primary" loading={saving} onClick={save} dir={d}>{saving ? tx("Saving…", "جارٍ الحفظ…") : isNew ? tx("Add meter", "إضافة عداد") : tx("Save changes", "حفظ التغييرات")}</DS.Button></>}>
    <form className="fg" noValidate onSubmit={(e) => { e.preventDefault(); save(); }}>
      <DS.Input id={"em-no" + (m.id || "new")} dir={d} label={tx("Meter number", "رقم العداد")} required value={v.no} onChange={set("no")} error={show("no") || undefined} disabled={saving} />
      <DS.Select id={"em-ty" + m.id} dir={d} label={tx("Type", "النوع")} required value={v.type} onChange={set("type")} disabled={saving} options={[{ value: "water", label: tx("Water", "ماء") }, { value: "electricity", label: tx("Electricity", "كهرباء") }]} />
      <div className={v.type === "water" ? "" : "full"}><DS.Select id={"em-pr" + m.id} dir={d} label={tx("Property", "العقار")} required value={v.prop} onChange={setProp} disabled={saving} options={MPROPS.map((p) => ({ value: p.id, label: p[lang] }))} /></div>
      {v.type === "water" && <DS.Select id={"em-wu" + m.id} dir={d} label={tx("Water unit", "وحدة الماء")} required value={v.unit} onChange={set("unit")} disabled={saving} options={[{ value: "m3", label: tx("Cubic meters (m³)", "متر مكعب (م³)") }, { value: "gal", label: tx("Imperial gallons (gal)", "جالون إمبراطوري (gal)") }]} />}
      <div className="full sh-l">
        <div className="sh-h"><span>{tx("Units served", "الوحدات المخدومة")}<span style={{ color: "var(--error)", marginInlineStart: 3 }}>*</span></span><span>{tx("Share %", "الحصة %")}</span><span></span></div>
        {v.units.map((u, i) => {
          const taken = v.units.filter((x, j) => j !== i).map((x) => x.no);
          const opts = [{ value: "", label: tx("Choose a unit", "اختر وحدة") }, ...pu.filter((x) => !taken.includes(x.no)).map((x) => ({ value: x.no, label: `${unitLbl(x, lang)}${x.tenant ? " · " + x.tenant[lang] : " · " + tx("Vacant", "شاغرة")}` }))];
          return <div key={i} className="sh-r">
            <DS.Select dir={d} aria-label={tx(`Unit ${i + 1}`, `الوحدة ${i + 1}`)} value={u.no} onChange={(e) => setU(i, "no", e.target.value)} options={opts} error={show("u" + i) || undefined} disabled={saving} />
            <DS.Input dir={d} aria-label={tx(`Share for unit ${i + 1}`, `حصة الوحدة ${i + 1}`)} inputMode="decimal" value={u.share} onChange={(e) => setU(i, "share", e.target.value.replace(/[^\d.]/g, ""))} suffix="%" error={show("s" + i) || undefined} disabled={saving} />
            <DS.IconButton name="Trash" label={tx("Remove unit", "إزالة الوحدة")} className="ib-del" disabled={saving || v.units.length === 1} onClick={() => setV((s) => ({ ...s, units: s.units.filter((_, j) => j !== i) }))} />
          </div>;
        })}
        <div><DS.Button variant="ghost" icon="AddCircle" size="sm" dir={d} disabled={saving || v.units.length >= pu.length} onClick={() => setV((s) => ({ ...s, units: [...s.units, { no: "", share: "" }] }))}>{tx("Add unit", "إضافة وحدة")}</DS.Button></div>
        <div className={"sh-t" + (total !== 100 ? " bad" : "")} aria-live="polite"><span>{tx("Total share", "إجمالي الحصص")}</span><b dir="ltr">{fN(total)} %</b></div>
        {total !== 100 && <DS.Alert tone="warning" title={tx("Shares don't add up to 100 %", "مجموع الحصص لا يساوي 100 %")}>{tx(`The total is ${fN(total)} %. Usage will not be fully split between the units until the shares add up to 100 %.`, `المجموع ${fN(total)} %. لن يُوزَّع الاستهلاك بالكامل على الوحدات حتى يصبح مجموع الحصص 100 %.`)}</DS.Alert>}
      </div>
    </form>
  </DS.Modal>;
}
window.EditMeterModal = EditMeterModal;
