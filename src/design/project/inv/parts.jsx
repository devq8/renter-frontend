const DS = window.WarbaDesignSystem_e413fa;
const { Icon: DSIcon } = DS;

const EXT_ICONS = {
  Time: '<path fill="currentColor" fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20Zm0 1.75a8.25 8.25 0 1 1 0 16.5 8.25 8.25 0 1 1 0-16.5Z"/><path fill="currentColor" d="M11.1 6h1.8v5.45l3.75 2.2-.9 1.55-4.65-2.72Z"/>',
  Attach: '<path d="M16.5 6.75v9.5a4.5 4.5 0 0 1-9 0V5.5a3 3 0 0 1 6 0v10.25a1.5 1.5 0 0 1-3 0V6.75" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/>',
  Mail: '<path fill="currentColor" fill-rule="evenodd" d="M2 4h20v16H2Zm1.75 4.2v10.05h16.5V8.2L12 14.6Zm.9-2.45L12 11.5l7.35-5.75Z"/>',
  Copy: '<path fill="currentColor" d="M8 8h13v13H8Z"/><path fill="currentColor" d="M3 3h13v3.5H6.5V16H3Z"/>',
  PhonePortrait: '<path fill="currentColor" fill-rule="evenodd" d="M5.5 1h13v22h-13Zm1.75 2.5v14.75h9.5V3.5Z"/><path fill="currentColor" d="M10.5 19.5h3v1.75h-3Z"/>',
  ChatBubble: '<path fill="currentColor" d="M2.5 3h19v14.25H9.75L4.5 21.5v-4.25h-2Z"/>',
  Cash: '<path fill="currentColor" fill-rule="evenodd" d="M1 5.5h22v13H1Zm11 3.25a3.25 3.25 0 1 0 0 6.5 3.25 3.25 0 1 0 0-6.5ZM3.5 8v2h2V8Zm15 6v2h2v-2Z"/>',
  Wallet: '<path fill="currentColor" d="M4 3h14v2.5H4Z"/><path fill="currentColor" fill-rule="evenodd" d="M2 7h20v14H2Zm13.5 5.25v3.5H20v-3.5Z"/>',
  Card: '<path fill="currentColor" fill-rule="evenodd" d="M1 4.5h22v15H1Zm1.75 6.25v7h18.5v-7ZM2.75 6.25v1.5h18.5v-1.5Z"/>',
  Refresh: '<path d="M19.25 12a7.25 7.25 0 1 1-2.12-5.13" fill="none" stroke="currentColor" stroke-width="2"/><path fill="currentColor" d="M20.75 2.75v7h-7Z"/>',
  CheckDone: '<path d="M1.75 12.75l4.75 4.75L16.25 7.25M11.25 17.5 21.5 7.25" fill="none" stroke="currentColor" stroke-width="2"/>',
  Check: '<path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" stroke-width="2.25"/>',
  Warning: '<path fill="currentColor" fill-rule="evenodd" d="M12 1.75 1 21.5h22Zm-1 7h2v6.5h-2Zm0 8h2v2h-2Z"/>',
  Code: '<path d="M8 6.5 2.5 12 8 17.5M16 6.5l5.5 5.5-5.5 5.5" fill="none" stroke="currentColor" stroke-width="2"/>',
  ExternalLink: '<path fill="currentColor" d="M14 2.5h7.5V10h-2.25V6.35l-7.6 7.6-1.6-1.6 7.6-7.6H14Z"/><path fill="currentColor" d="M2.5 4.5H11v2.25H4.75v12.5h12.5V13h2.25v8.5h-17Z"/>',
  Lock: '<path fill="currentColor" fill-rule="evenodd" d="M7 9.5V7a5 5 0 0 1 10 0v2.5h2.5v12h-15v-12Zm1.75 0h6.5V7a3.25 3.25 0 0 0-6.5 0Z"/>',
  Sort: '<path fill="currentColor" d="M7 3l4.5 5H8.25v12.5h-2.5V8H2.5Zm10 18-4.5-5h3.25V3.5h2.5V16h3.25Z"/>',
  Settings: '<path fill="currentColor" fill-rule="evenodd" d="M10.2 1.5h3.6l.55 2.9 1.5.62 2.44-1.67 2.55 2.55-1.67 2.44.62 1.5 2.9.55v3.6l-2.9.55-.62 1.5 1.67 2.44-2.55 2.55-2.44-1.67-1.5.62-.55 2.9h-3.6l-.55-2.9-1.5-.62-2.44 1.67-2.55-2.55 1.67-2.44-.62-1.5-2.9-.55v-3.6l2.9-.55.62-1.5L3.3 5.9l2.55-2.55L8.15 5l1.5-.62ZM12 8.25a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 1 0 0-7.5Z"/>',
  LogOut: '<path fill="currentColor" d="M3 3h10.5v4.5h-2V5H5v14h6.5v-2.5h2V21H3Z"/><path fill="currentColor" d="M15.6 7.4 20.2 12l-4.6 4.6-1.4-1.4 2.2-2.2H8.5v-2h7.9l-2.2-2.2Z"/>',
  ImageFile: '<path fill="currentColor" fill-rule="evenodd" d="M2 3.5h20v17H2Zm1.75 1.75v11.2l4.5-5.2 3.75 4.25 2.75-2.75 5.5 5.5V5.25ZM16 7a2 2 0 1 0 0 4 2 2 0 1 0 0-4Z"/>',
};
window.__EXT_ICON_NAMES = Object.keys(EXT_ICONS);
function Icon({ name, size = 18, style, ...rest }) {
  if (EXT_ICONS[name]) return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ flex: "none", ...style }} dangerouslySetInnerHTML={{ __html: EXT_ICONS[name] }} {...rest} />;
  return <DSIcon name={name} size={size} style={{ flex: "none", ...style }} {...rest} />;
}

const PAY = {
  applepay: { file: "applepay", label: "Apple Pay", w: 2.4 },
  knet: { img: "assets/pay/knet.png", label: "KNET", w: 1.53, bare: true },
  visa: { file: "visa", label: "Visa", w: 2.6 },
  mastercard: { file: "mastercard", label: "Mastercard", w: 1.55 },
  myfatoorah: { img: "assets/pay/myfatoorah.png", tile: true, label: "MyFatoorah" },
  hesabe: { file: "hesabe", label: "Hesabe", w: 3.2 },
  whatsapp: { file: "whatsapp", label: "واتساب", w: 1 },
  cash: { icon: "Cash", label: "نقداً" },
  deposit: { icon: "Wallet", label: "من مبلغ التأمين" },
  card: { icon: "Card", label: "بطاقة ائتمان" },
  email: { icon: "Mail", label: "البريد الإلكتروني" },
  push: { icon: "PhonePortrait", label: "إشعار التطبيق" },
  sms: { icon: "ChatBubble", label: "رسالة نصية" },
};
function PayMark({ id, h = 24 }) {
  const p = PAY[id]; if (!p) return null;
  if (id === "whatsapp") return <img src="assets/pay/whatsapp.svg" alt="واتساب" style={{ height: h * 0.8, width: h * 0.8, display: "block", flex: "none" }} />;
  const w = Math.round(h * 1.6);
  if (p.icon) return <span className="pm pm-ic" style={{ height: h, width: w }}><Icon name={p.icon} size={Math.round(h * 0.62)} /></span>;
  const src = p.img || `assets/pay/${p.file}.svg`;
  return <span className={"pm" + (p.img && !p.tile ? " pm-full" : "")} style={{ height: h, width: w, padding: p.img && !p.tile ? 0 : `${Math.round(h * 0.16)}px ${Math.round(h * 0.18)}px` }}><img src={src} alt={p.label} style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} /></span>;
}
function ChannelMark({ id, size = 16 }) {
  if (id === "whatsapp") return <img src="assets/pay/whatsapp.svg" alt="واتساب" style={{ width: size, height: size, display: "block", flex: "none" }} />;
  return <Icon name={PAY[id].icon} size={size} style={{ color: "var(--text-muted)" }} />;
}

const MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const D = (m, d, h = 0, mi = 0, y = 2026) => new Date(y, m - 1, d, h, mi);
const fDate = (d, yr = true) => `${d.getDate()} ${MONTHS[d.getMonth()]}${yr ? " " + d.getFullYear() : ""}`;
const fTime = (d) => { let h = d.getHours(); const m = String(d.getMinutes()).padStart(2, "0"); const s = h >= 12 ? "م" : "ص"; h = h % 12 || 12; return `${h}:${m} ${s}`; };
const fPeriod = (a, b) => a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear() ? `${a.getDate()} – ${b.getDate()} ${MONTHS[b.getMonth()]} ${b.getFullYear()}` : `${fDate(a, a.getFullYear() !== b.getFullYear())} – ${fDate(b)}`;
const fDT = (d) => `${fDate(d)} - ${fTime(d)}`;
const countAr = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : n <= 10 ? `${n} ${few}` : `${n} ${many}`;
const daysAr = (n) => countAr(n, "يوم", "يومين", "أيام", "يوماً");
const rel = (d, now) => {
  const mins = Math.round((now - d) / 60000);
  if (mins < 1) return "الآن";
  if (mins < 60) return "منذ " + countAr(mins, "دقيقة", "دقيقتين", "دقائق", "دقيقة");
  const h = Math.floor(mins / 60);
  if (h < 24) return "منذ " + countAr(h, "ساعة", "ساعتين", "ساعات", "ساعة");
  return "منذ " + daysAr(Math.floor(h / 24));
};
const kd = (n) => { const [i, f] = Number(n).toFixed(3).split("."); return i.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "." + f; };
function Money({ v, size, weight = 700, unitSize, strike, style, noUnit }) {
  return <span className="num" style={{ fontWeight: weight, fontSize: size, whiteSpace: "nowrap", ...style }}><span style={{ textDecoration: strike ? "line-through" : "none" }}>{kd(v)}</span>{!noUnit && <span style={{ fontSize: unitSize || "0.72em", fontWeight: 500, marginInlineStart: "0.3em", color: "var(--text-muted)", textDecoration: "none", display: "inline-block" }}>د.ك</span>}</span>;
}
const Ltr = ({ children, style }) => <span dir="ltr" className="num" style={{ unicodeBidi: "isolate", display: "inline-block", ...style }}>{"\u2066"}{children}{"\u2069"}</span>;

function useCopy() {
  const [k, setK] = React.useState(null);
  return [k, (key, text) => { try { navigator.clipboard && navigator.clipboard.writeText(text); } catch (e) {} setK(key); clearTimeout(window.__cpT); window.__cpT = setTimeout(() => setK(null), 1400); }];
}
function CopyBtn({ text, label = "نسخ" }) {
  const [done, setDone] = React.useState(false);
  return <button type="button" className="copyb" aria-label={label} title={done ? "نُسخ" : label} onClick={(e) => { e.stopPropagation(); try { navigator.clipboard && navigator.clipboard.writeText(text); } catch (er) {} setDone(true); setTimeout(() => setDone(false), 1400); }}>
    {done ? <Icon name="Check" size={15} style={{ color: "var(--success)", animation: "pop .28s var(--ease-out)" }} /> : <Icon name="Copy" size={15} />}
  </button>;
}

function SectionCard({ icon, title, action, children, id, pad = 28, style, bodyStyle, delay = 0 }) {
  return <DS.Card id={id} padding={0} className="sc" style={{ animation: `wb-rise var(--duration-slow) var(--ease-out) ${delay}ms both`, ...style }}>
    <div className="sc-h" style={{ padding: `${pad - 4}px ${pad}px 0` }}>
      <span className="sc-ic"><Icon name={icon} size={18} /></span>
      <h2 className="sc-t">{title}</h2>
      {action && <div style={{ marginInlineStart: "auto", display: "flex", alignItems: "center", gap: 8 }}>{action}</div>}
    </div>
    <div className="sc-b" style={{ padding: `16px ${pad}px ${pad}px`, ...bodyStyle }}>{children}</div>
  </DS.Card>;
}
function Rows({ children, style }) { return <div className="rows" style={style}>{children}</div>; }
function Row({ label, children, mono, sub, onClick, chevron }) {
  return <div className={"row" + (onClick ? " row-btn" : "")} onClick={onClick}>
    <span className="row-l">{label}</span>
    <span className={"row-v" + (mono ? " mono" : "")}>{children}</span>
    {chevron && <Icon name="ChevronBack" size={16} style={{ color: "var(--text-muted)" }} />}
  </div>;
}
function TextLink({ children, icon, iconEnd, onClick, href, danger, style }) {
  return <a href={href || "#"} className={"tl" + (danger ? " tl-d" : "")} style={style} onClick={(e) => { if (!href) e.preventDefault(); onClick && onClick(e); }}>
    {icon && <Icon name={icon} size={15} />}<span>{children}</span>{iconEnd && <Icon name={iconEnd} size={14} />}
  </a>;
}
function StateChip({ tone, children, icon }) {
  return <DS.Badge tone={tone} style={{ padding: "2px 8px", fontSize: 12 }}>{icon && <Icon name={icon} size={12} />}{children}</DS.Badge>;
}
function Skel({ w = "100%", h = 14, r = 4, style }) { return <span className="skel" style={{ width: w, height: h, borderRadius: r, ...style }} />; }

Object.assign(window, { fPeriod, DS, Icon, PAY, PayMark, ChannelMark, MONTHS, D, fDate, fTime, fDT, rel, daysAr, countAr, kd, Money, Ltr, useCopy, CopyBtn, SectionCard, Rows, Row, TextLink, StateChip, Skel });
