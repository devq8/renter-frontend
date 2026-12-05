const DS = window.WarbaDesignSystem_e413fa;
const EXT_IC = {
  WhatsApp: '<path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.85 9.85 0 0 0 12.04 2Zm5.8 14.1c-.24.68-1.42 1.3-1.95 1.35-.5.05-.97.23-3.27-.68-2.77-1.09-4.52-3.93-4.66-4.11-.13-.18-1.11-1.48-1.11-2.82 0-1.34.7-2 .95-2.28.25-.27.54-.34.72-.34l.52.01c.17 0 .39-.06.61.47.24.56.79 1.92.86 2.06.07.14.11.3.02.48-.09.18-.14.3-.27.46-.14.16-.29.36-.41.48-.14.14-.28.29-.12.56.16.27.71 1.17 1.52 1.9 1.05.93 1.93 1.22 2.2 1.36.27.14.43.11.59-.07.16-.18.68-.79.86-1.06.18-.27.36-.23.61-.14.25.09 1.59.75 1.86.89.27.14.45.2.52.32.07.11.07.66-.17 1.33Z"/>',
  EyeOff: '<path d="M3 3l18 18M10.6 5.2A9.9 9.9 0 0 1 12 5c5 0 8.7 4.2 9.8 7-.5 1.2-1.4 2.6-2.7 3.9M6.6 6.6C4.4 8 2.9 10.1 2.2 12c1.1 2.8 4.8 7 9.8 7 1.6 0 3.1-.4 4.4-1.1M9.9 9.9a3 3 0 0 0 4.2 4.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  Lock: '<path fill="currentColor" fill-rule="evenodd" d="M7 9.5V7a5 5 0 0 1 10 0v2.5h2.5v12h-15v-12Zm1.75 0h6.5V7a3.25 3.25 0 0 0-6.5 0Z"/>',
  Mail: '<path fill="currentColor" fill-rule="evenodd" d="M2 4h20v16H2Zm1.75 4.2v10.05h16.5V8.2L12 14.6Zm.9-2.45L12 11.5l7.35-5.75Z"/>',
  Refresh: '<path d="M19.25 12a7.25 7.25 0 1 1-2.12-5.13" fill="none" stroke="currentColor" stroke-width="2"/><path fill="currentColor" d="M20.75 2.75v7h-7Z"/>',
  Warning: '<path fill="currentColor" fill-rule="evenodd" d="M12 1.75 1 21.5h22Zm-1 7h2v6.5h-2Zm0 8h2v2h-2Z"/>',
  IdCard: '<path fill="currentColor" fill-rule="evenodd" d="M1.5 4.5h21v15h-21Zm1.75 1.75v11.5h17.5V6.25ZM8 8.5a2.25 2.25 0 1 1 0 4.5 2.25 2.25 0 0 1 0-4.5Zm-3.75 7.75c.4-1.6 1.9-2.5 3.75-2.5s3.35.9 3.75 2.5ZM13.5 9h5.5v1.75h-5.5Zm0 3.5h4v1.75h-4Z"/>',
  Location: '<path fill="currentColor" fill-rule="evenodd" d="M12 1.5a7.5 7.5 0 0 1 7.5 7.5c0 5.25-7.5 13.5-7.5 13.5S4.5 14.25 4.5 9A7.5 7.5 0 0 1 12 1.5Zm0 4.75a2.75 2.75 0 1 0 0 5.5 2.75 2.75 0 0 0 0-5.5Z"/>',
};
function Icon({ name, size = 18, style, ...rest }) {
  if (EXT_IC[name]) return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flex: "none", ...style }} dangerouslySetInnerHTML={{ __html: EXT_IC[name] }} {...rest} />;
  return <DS.Icon name={name} size={size} aria-hidden="true" style={{ flex: "none", ...style }} {...rest} />;
}
const Env = React.createContext(null);
const useEnv = () => React.useContext(Env);
const MON = { en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], ar: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"] };
const MONL = { en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], ar: MON.ar };
const fDate = (d, lang) => fNum(d, lang);
const fNum = (d, lang) => { const dd = String(d.getDate()).padStart(2, "0"), mm = String(d.getMonth() + 1).padStart(2, "0"); return lang === "ar" ? `${d.getFullYear()}/${mm}/${dd}` : `${dd}/${mm}/${d.getFullYear()}`; };
const fPeriod = (a, b, lang) => lang === "ar" ? `${fNum(a, lang)} إلى ${fNum(b, lang)}` : `${fNum(a, lang)} – ${fNum(b, lang)}`;
const kd = (n) => { const [i, f] = Number(n).toFixed(3).split("."); return i.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "." + f; };
const fSize = (b) => b >= 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB";
const daysTx = (n, lang) => lang === "ar" ? (n === 1 ? "يوم واحد" : n === 2 ? "يومان" : n <= 10 ? `${n} أيام` : `${n} يوماً`) : `${n} day${n === 1 ? "" : "s"}`;
const fMobile = (m) => `+965 ${m.slice(0, 4)} ${m.slice(4)}`;

function Money({ v, due, dash }) {
  const { tx } = useEnv();
  if (dash && !v) return <span className="num muted">—</span>;
  return <span className={"num money" + (due && v > 0 ? " due" : "")}><span dir="ltr">{kd(v)}</span> {tx("KD", "د.ك")}</span>;
}
const CC = [
  { c: '+965', iso: 'KW', n: 8, s: ['41', '5', '6', '9'], ex: '9876 5432', ar: 'الكويت', en: 'Kuwait' },
  { c: '+966', iso: 'SA', n: 9, s: '5', ex: '5123 45678', ar: 'السعودية', en: 'Saudi Arabia' },
  { c: '+971', iso: 'AE', n: 9, s: '5', ex: '5012 34567', ar: 'الإمارات', en: 'the UAE' },
  { c: '+974', iso: 'QA', n: 8, s: '3567', ex: '3312 3456', ar: 'قطر', en: 'Qatar' },
  { c: '+973', iso: 'BH', n: 8, s: '3', ex: '3600 1234', ar: 'البحرين', en: 'Bahrain' },
  { c: '+968', iso: 'OM', n: 8, s: '79', ex: '9212 3456', ar: 'عُمان', en: 'Oman' },
  { c: '+20', iso: 'EG', n: 10, s: '1', ex: '1001 234567', ar: 'مصر', en: 'Egypt' },
  { c: '+962', iso: 'JO', n: 9, s: '7', ex: '7901 23456', ar: 'الأردن', en: 'Jordan' },
  { c: '+961', iso: 'LB', n: 8, s: '378', ex: '7112 3456', ar: 'لبنان', en: 'Lebanon' },
  { c: '+964', iso: 'IQ', n: 10, s: '7', ex: '7912 345678', ar: 'العراق', en: 'Iraq' },
  { c: '+963', iso: 'SY', n: 9, s: '9', ex: '9441 23456', ar: 'سوريا', en: 'Syria' },
  { c: '+970', iso: 'PS', n: 9, s: '5', ex: '5991 23456', ar: 'فلسطين', en: 'Palestine' },
  { c: '+212', iso: 'MA', n: 9, s: '67', ex: '6501 23456', ar: 'المغرب', en: 'Morocco' },
  { c: '+213', iso: 'DZ', n: 9, s: '567', ex: '5512 34567', ar: 'الجزائر', en: 'Algeria' },
  { c: '+216', iso: 'TN', n: 8, s: '2459', ex: '2012 3456', ar: 'تونس', en: 'Tunisia' },
  { c: '+249', iso: 'SD', n: 9, s: '19', ex: '9112 31234', ar: 'السودان', en: 'Sudan' },
  { c: '+967', iso: 'YE', n: 9, s: '7', ex: '7123 45678', ar: 'اليمن', en: 'Yemen' },
  { c: '+91', iso: 'IN', n: 10, s: '6789', ex: '9123 456789', ar: 'الهند', en: 'India' },
  { c: '+92', iso: 'PK', n: 10, s: '3', ex: '3012 345678', ar: 'باكستان', en: 'Pakistan' },
  { c: '+63', iso: 'PH', n: 10, s: '9', ex: '9051 234567', ar: 'الفلبين', en: 'the Philippines' },
  { c: '+880', iso: 'BD', n: 10, s: '1', ex: '1812 345678', ar: 'بنغلاديش', en: 'Bangladesh' },
  { c: '+94', iso: 'LK', n: 9, s: '7', ex: '7123 45678', ar: 'سريلانكا', en: 'Sri Lanka' },
  { c: '+977', iso: 'NP', n: 10, s: '9', ex: '9841 234567', ar: 'نيبال', en: 'Nepal' },
  { c: '+44', iso: 'GB', n: 10, s: '7', ex: '7400 123456', ar: 'المملكة المتحدة', en: 'the UK' },
  { c: '+1', iso: 'US', n: 10, s: '23456789', ex: '2015 550123', ar: 'الولايات المتحدة', en: 'the US' },
  { c: '+90', iso: 'TR', n: 10, s: '5', ex: '5012 345678', ar: 'تركيا', en: 'Turkey' },
  { c: '+98', iso: 'IR', n: 10, s: '9', ex: '9121 234567', ar: 'إيران', en: 'Iran' },
];
const ccPre = (s) => Array.isArray(s) ? s : s.split("");
const ccStarts = (s, tx) => { const d = ccPre(s); return d.length === 1 ? d[0] : d.slice(0, -1).join(tx(", ", "، ")) + tx(" or ", " أو ") + d[d.length - 1]; };
const ccPhoneErr = (v, cc, tx) => {
  const k = CC.find((x) => x.c === cc);
  if (!v) return tx("Enter the tenant's WhatsApp number", "أدخل رقم واتساب المستأجر");
  if (!cc || cc === "+") return tx("Enter the country code", "أدخل رمز الدولة");
  if (!k) return v.length < 6 ? tx("Phone number is too short", "رقم الهاتف قصير جداً") : null;
  if (v.length !== k.n || !ccPre(k.s).some((x) => v.startsWith(x))) return tx("Mobile numbers in " + k.en + " are " + k.n + " digits and start with " + ccStarts(k.s, tx), "رقم الهاتف في " + k.ar + " يتكوّن من " + k.n + " أرقام ويبدأ بـ " + ccStarts(k.s, tx));
  return null;
};
const ccFind = (c) => CC.find((x) => x.c === c);
function CcPrefix({ cc, onCc, disabled }) {
  const { tx } = useEnv();
  const hit = ccFind(cc);
  return <span className="kw-cc" dir="ltr"><span className="kw-flag">{hit ? <img src={hit.iso === "KW" ? "assets/flags/kw.svg" : "https://cdn.jsdelivr.net/gh/lipis/flag-icons@7.2.3/flags/4x3/" + hit.iso.toLowerCase() + ".svg"} alt={hit.iso} width="20" height="15" /> : <span className="kw-flag-x" aria-hidden="true" />}</span>
    <input className="kw-cc-in" type="text" inputMode="tel" autoComplete="tel-country-code" aria-label={tx("Country code", "رمز الدولة")} dir="ltr" disabled={disabled} value={cc} onChange={(e) => onCc("+" + e.target.value.replace(/\D/g, "").slice(0, 4))} style={{ width: Math.max(3, cc.length) + "ch" }} /></span>;
}
const KwPrefix = () => <span className="kw-cc" dir="ltr"><span className="kw-flag"><img src="assets/flags/kw.svg" alt="KW" width="20" height="15" /></span><b>+965</b></span>;
const fmtPh = (v) => (v || "").replace(/^(\d{4})(\d)/, "$1 $2");
const Ltr = ({ children, className = "" }) => <span className={"ltr num " + className}>{children}</span>;
function Skel({ w = "100%", h = 14, r = 4, style }) { return <span className="skel" style={{ width: w, height: h, borderRadius: r, flex: "none", ...style }} />; }

function useInfinite(items, { page = 12, delay = 800, startAll = false, forceLoading = false } = {}) {
  const { scRef } = useEnv();
  const [n, setN] = React.useState(startAll ? items.length : page);
  const [loading, setLoading] = React.useState(false);
  const sent = React.useRef();
  const first = React.useRef(true);
  React.useEffect(() => { if (first.current) { first.current = false; return; } setN(page); setLoading(false); }, [items]);
  const done = n >= items.length;
  React.useEffect(() => {
    if (done || loading || forceLoading) return;
    const el = sent.current; if (!el) return;
    let tm;
    const io = new IntersectionObserver((es) => {
      if (es[0].isIntersecting) { io.disconnect(); setLoading(true); tm = setTimeout(() => { setN((x) => x + page); setLoading(false); }, delay); }
    }, { root: scRef.current, rootMargin: "80px" });
    io.observe(el);
    return () => io.disconnect();
  }, [done, loading, n, items, forceLoading]);
  return { shown: items.slice(0, n), loading: loading || forceLoading, done: done && !forceLoading, sent, total: items.length };
}
function MoreRow({ inf, what, inTable }) {
  const { tx } = useEnv();
  if (inf.total === 0) return null;
  return <div ref={inf.sent} className={"more" + (inTable ? " in-t" : "")} aria-live="polite">
    {inf.loading ? <><DS.Spinner size={18} />{tx(`Loading more ${what[0]}…`, `جارٍ تحميل المزيد من ${what[1]}…`)}</> : inf.done && !inTable ? <><Icon name="CheckmarkCircle" size={16} />{tx("All loaded", "تم تحميل الكل")}</> : null}
  </div>;
}
function TFoot({ inf, right }) {
  const { tx } = useEnv();
  const n = Math.min(inf.shown.length, inf.total);
  return <div className="tfoot tf-c"><span className="tf-l"></span><span className="tf-m">{tx(`Showing ${n} of ${inf.total}`, `عرض ${n} من ${inf.total}`)}{inf.done && <span className="tf-done"><Icon name="CheckmarkCircle" size={14} />{tx("All loaded", "تم تحميل الكل")}</span>}</span><span className="tf-r">{right}</span></div>;
}
const XG = {
  Wifi: '<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.2a9.5 9.5 0 0 1 13 0M8.6 15.4a5 5 0 0 1 6.8 0"/><circle cx="12" cy="18.6" r="1.1" fill="currentColor" stroke="none"/>',
  Shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6L12 3Z"/><path d="m8.8 12.2 2.2 2.2 4.3-4.4"/>',
  Construct: '<path d="M14.7 6.3a4 4 0 0 0-5.3 5.2L3.8 17.1a1.6 1.6 0 0 0 2.3 2.3l5.6-5.6a4 4 0 0 0 5.2-5.3l-2.4 2.4-2.2-.4-.4-2.2 2.8-2Z"/>',
  Car: '<path d="M5 16.5V12l1.8-4.6A2 2 0 0 1 8.7 6h6.6a2 2 0 0 1 1.9 1.4L19 12v4.5"/><path d="M4 12h16v4.5H4z"/><path d="M6.5 16.5V19M17.5 16.5V19"/><circle cx="7.6" cy="14.2" r=".9" fill="currentColor" stroke="none"/><circle cx="16.4" cy="14.2" r=".9" fill="currentColor" stroke="none"/>',
  Sparkles: '<path d="M10 3.5 11.6 8l4.4 1.6-4.4 1.6L10 15.7l-1.6-4.5L4 9.6 8.4 8 10 3.5Z"/><path d="M17.5 14l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z"/>',
};
function XIcon({ name, size = 16 }) {
  if (!XG[name]) return <Icon name={name} size={size} />;
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: XG[name] }} />;
}
const fixedBase = (el) => { let a = el && el.parentElement; while (a && a !== document.documentElement) { const c = getComputedStyle(a); if (c.transform !== "none" || c.filter !== "none" || c.perspective !== "none" || /paint|layout|strict|content/.test(c.contain || "") || c.willChange.includes("transform")) { const r = a.getBoundingClientRect(), k = a.offsetWidth ? r.width / a.offsetWidth : 1; return { x: r.left, y: r.top, k: k || 1, w: a.clientWidth, h: a.clientHeight }; } a = a.parentElement; } return { x: 0, y: 0, k: 1, w: document.documentElement.clientWidth, h: window.innerHeight }; };
const placePop = (d) => {
  const pop = d && d.querySelector(".cf-pop"), sm = d && d.querySelector("summary"); if (!pop || !sm) return;
  const B = fixedBase(pop), R = sm.getBoundingClientRect(), r = { left: (R.left - B.x) / B.k, right: (R.right - B.x) / B.k, bottom: (R.bottom - B.y) / B.k }, rtl = getComputedStyle(d).direction === "rtl", vw = B.w;
  Object.assign(pop.style, { position: "fixed", top: Math.round(r.bottom + 6) + "px", insetInlineStart: "auto", insetInlineEnd: "auto", right: "auto", zIndex: 1000 });
  const w = pop.offsetWidth; let x = rtl ? r.left : r.right - w; x = Math.max(8, Math.min(x, vw - w - 8)); pop.style.left = Math.round(x) + "px";
};
const usePopClose = (ref) => React.useEffect(() => { const f = (e) => { if (ref.current && ref.current.open && !ref.current.contains(e.target)) ref.current.open = false; }; const sc = (e) => { const d = ref.current; if (d && d.open && !(e.target && e.target.nodeType === 1 && d.contains(e.target))) placePop(d); }; document.addEventListener("mousedown", f); window.addEventListener("scroll", sc, true); window.addEventListener("resize", sc); return () => { document.removeEventListener("mousedown", f); window.removeEventListener("scroll", sc, true); window.removeEventListener("resize", sc); }; }, []);
function ColFilter({ label, opts, value, onChange }) {
  const { tx } = useEnv();
  const ref = React.useRef();
  usePopClose(ref);
  const pick = (v) => { onChange(v); ref.current.open = false; };
  const t = tx("Filter by ", "تصفية حسب ") + label;
  return <details className="cf" ref={ref} onToggle={(e) => { if (e.currentTarget.open) placePop(e.currentTarget); }}><summary className={"cf-b" + (value ? " on" : "")} aria-label={t} title={t}><svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 5h18l-7 8.5V19l-4 2v-7.5L3 5Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" fill={value ? "currentColor" : "none"} /></svg></summary>
    <div className="cf-pop" role="listbox">{[["", tx("All", "الكل")], ...opts].map(([v, l]) => <button key={v || "all"} type="button" role="option" aria-selected={value === v} className={"cf-o" + (value === v ? " on" : "")} onClick={() => pick(v)}><span className="cf-ck">{value === v && <Icon name="Checkmark" size={14} />}</span>{l}</button>)}</div>
  </details>;
}
function ColSearch({ label, value, onChange, placeholder, text }) {
  const { tx, rtl } = useEnv();
  const ref = React.useRef();
  usePopClose(ref);
  const t = tx("Search ", "البحث في ") + label;
  return <details className="cf" ref={ref} onToggle={(e) => { if (e.currentTarget.open) { placePop(e.currentTarget); } if (e.currentTarget.open) setTimeout(() => { const i = ref.current && ref.current.querySelector("input"); i && i.focus(); }, 0); }}>
    <summary className={"cf-b" + (value ? " on" : "")} aria-label={t} title={t}><Icon name="Search" size={12} /></summary>
    <div className="cf-pop cf-s"><DS.SearchBox dir={rtl ? "rtl" : "ltr"} size="sm" value={value} onChange={(e) => onChange(((v) => text ? v : v.replace(/[^\d]/g, ""))(typeof e === "string" ? e : e.target.value))} onClear={() => onChange("")} placeholder={placeholder} aria-label={t} onKeyDown={(e) => { if (e.key === "Enter" || e.key === "Escape") ref.current.open = false; }} /></div>
  </details>;
}
function WTable({ cols, rows, onRow, className = "", sort, onSort, filters, onFilter, foot }) {
  return <div className="wt-s"><table className={"wt " + className}>
    <thead><tr>{cols.map((c) => { const on = sort && sort.key === c.key; return <th key={c.key} style={{ width: c.w, textAlign: c.align === "end" ? "end" : "start" }} aria-sort={c.sort ? (on ? (sort.dir === "asc" ? "ascending" : "descending") : "none") : undefined}>
      {c.search && onFilter ? <span className="th-f">{c.header}<ColSearch text={c.search.text} label={c.header} placeholder={c.search.ph} value={(filters || {})[c.key] || ""} onChange={(v) => onFilter(c.key, v)} /></span> : c.filter && onFilter ? <span className="th-f">{c.header}<ColFilter label={c.header} opts={c.filter.opts} value={(filters || {})[c.key] || ""} onChange={(v) => onFilter(c.key, v)} /></span> : c.sort && onSort ? <button type="button" className={"th-s" + (on ? " on" : "")} onClick={() => onSort(c.key)}>{c.header}<span className={"th-ar" + (on && sort.dir === "asc" ? " up" : "")}><Icon name="ArrowDown" size={13} /></span></button> : c.header}</th>; })}</tr></thead>
    <tbody>{rows.map((r) => <tr key={r.id} className={onRow ? "prow" : undefined} tabIndex={onRow ? 0 : undefined} onClick={onRow ? () => onRow(r) : undefined} onKeyDown={onRow ? (e) => e.key === "Enter" && e.target === e.currentTarget && onRow(r) : undefined}>
      {cols.map((c) => <td key={c.key} style={{ textAlign: c.align === "end" ? "end" : "start", whiteSpace: c.nowrap ? "nowrap" : undefined }}>{c.render(r)}</td>)}
    </tr>)}</tbody>
    {foot && <tfoot className="wt-ft"><tr>{cols.map((c) => <td key={c.key} style={{ textAlign: c.align === "end" ? "end" : "start", whiteSpace: "nowrap" }}>{foot[c.key]}</td>)}</tr></tfoot>}
  </table></div>;
}
function GCard({ head, facts, onClick, foot, flat }) {
  return <div className={"gcard" + (onClick ? " link" : "") + (flat ? " flat" : "")} role={onClick ? "button" : undefined} tabIndex={onClick ? 0 : undefined} onClick={onClick} onKeyDown={onClick ? (e) => e.key === "Enter" && e.target === e.currentTarget && onClick() : undefined}>
    <div className="gc-h">{head}</div>
    <div className="gc-b">{facts.map(([k, v, cls], i) => <div key={i} className={"fact " + (cls || "")}><span className="ov">{k}</span><b>{v}</b></div>)}</div>
    {foot}
  </div>;
}
function AccentStat(props) {
  const { rtl } = useEnv();
  const id = "w" + React.useId().replace(/[^a-z0-9]/gi, "");
  return <div className="accent-stat">
    <DS.StatCard accent {...props} />
    <svg aria-hidden="true" className="chev"><defs><pattern id={id + "p"} width="48" height="48" patternUnits="userSpaceOnUse"><path d="M24 4 L42 22 L35 29 L24 18 L13 29 L6 22 Z" style={{ fill: "var(--camel)" }} /><path d="M24 30 L31 37 L24 44 L17 37 Z" style={{ fill: "var(--camel)" }} /></pattern><linearGradient id={id + "g"} x1={rtl ? 1 : 0} x2={rtl ? 0 : 1} y1="0" y2="0"><stop offset="0.35" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#fff" stopOpacity="1" /></linearGradient><mask id={id + "m"}><rect width="100%" height="100%" fill={`url(#${id}g)`} /></mask></defs><rect width="100%" height="100%" fill={`url(#${id}p)`} mask={`url(#${id}m)`} /></svg>
  </div>;
}
function StatsSkel() { return <div className="stats" aria-hidden="true">{[0, 1, 2, 3].map((i) => <Skel key={i} h={128} r={14} />)}</div>; }
function PageHead({ title, sub, lead, actions }) {
  return <div className="phd">
    <div className="phd-l">{lead}<div className="phd-t"><h1 className="brand">{title}</h1>{sub && <span className="phd-s">{sub}</span>}</div></div>
    {actions && <div className="phd-a">{actions}</div>}
  </div>;
}
function StatusBadge({ s }) {
  const { tx } = useEnv();
  const M = {
    active: ["success", "Active", "نشط"], inactive: ["neutral", "Inactive", "غير نشط"],
    expired: ["neutral", "Expired", "منتهٍ"],
    paid: ["success", "Paid", "مدفوعة"], due: ["warning", "Not paid", "غير مدفوعة"], overdue: ["danger", "Overdue", "متأخرة"], pending: ["info", "Upcoming", "قادمة"], cancelled: ["neutral", "Cancelled", "ملغاة"],
    ppaid: ["success", "Paid", "ناجحة"], pfailed: ["danger", "Failed", "فاشلة"], ppending: ["info", "Pending", "قيد المعالجة"],
  };
  const m = M[s] || M.inactive;
  return <DS.Badge tone={m[0]} dot dir={useEnv().rtl ? "rtl" : "ltr"}>{tx(m[1], m[2])}</DS.Badge>;
}
function TBreadcrumb({ items, onNav }) {
  const { rtl } = useEnv();
  return <DS.Breadcrumb dir={rtl ? "rtl" : "ltr"} items={items} onNavigate={onNav} />;
}
function Empty({ icon, title, msg, action, compact }) {
  return <DS.EmptyState icon={icon} title={<span className="hd">{title}</span>} message={msg} action={action} compact={compact} />;
}
function ErrorCard({ title, onRetry, extra }) {
  const { tx } = useEnv();
  return <div className="tcard"><Empty icon="Ban" title={title} msg={tx("Something went wrong on our side. Check your connection and try again.", "حدث خطأ من جهتنا. تحقق من اتصالك وحاول مرة أخرى.")}
    action={<div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}><DS.Button variant="primary" onClick={onRetry}><Icon name="Refresh" size={18} />{tx("Try again", "حاول مرة أخرى")}</DS.Button>{extra}</div>} /></div>;
}
Object.assign(window, { fixedBase, XIcon, fNum, ccPhoneErr, CC, ccFind, CcPrefix, KwPrefix, fmtPh, DS, Icon, Env, useEnv, MON, MONL, fDate, fPeriod, kd, fSize, daysTx, fMobile, Money, Ltr, Skel, useInfinite, MoreRow, TFoot, WTable, GCard, AccentStat, StatsSkel, PageHead, StatusBadge, TBreadcrumb, Empty, ErrorCard });
