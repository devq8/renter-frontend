const CD = window.WarbaDesignSystem_e413fa;
const coEn = () => document.documentElement.lang === 'en';
const t2 = (ar, en) => (coEn() ? en : ar);
const coKd = (n) => { const [i, f] = Number(n).toFixed(3).split('.'); return i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + f; };
const CoLtr = ({ children, className }) => <bdi dir="ltr" className={'num ' + (className || '')}>{children}</bdi>;
const CoMoney = ({ v, className }) => <span className={'co-money ' + (className || '')}><CoLtr>{coKd(v)}</CoLtr> <span className="u">{t2('د.ك', 'KD')}</span></span>;
const coD = (s) => { const [y, m, d] = s.slice(0, 10).split('-'); return coEn() ? d + '/' + m + '/' + y : d + '\u200F/' + m + '\u200F/' + y; };
const CoRtl = ({ children }) => coEn() ? <CoLtr>{children}</CoLtr> : <bdi dir="rtl" className="num">{children}</bdi>;
const CoDate = ({ d }) => <CoRtl>{coD(d)}</CoRtl>;
const coT12 = (hm) => { let [h, m] = hm.split(':').map(Number); const pm = h >= 12; h = h % 12 || 12; return h + ':' + String(m).padStart(2, '0') + ' ' + (coEn() ? (pm ? 'PM' : 'AM') : (pm ? 'م' : 'ص')); };
const CoDT = ({ d }) => <CoRtl>{coD(d) + (coEn() ? ' · ' : '\u200F · ') + coT12(d.slice(11, 16))}</CoRtl>;
const coMonth = (ym) => { const [y, m] = ym.split('-'); return CO_MONTHS[coEn() ? 'en' : 'ar'][+m - 1] + ' ' + y; };
const coKind = (k) => t2(CO_KIND[k].ar, CO_KIND[k].en);
const coDp = (s) => { const [y, m, d] = s.split('-'); return d + '/' + m + '/' + y; };
const coUtilTitle = (kind, meter) => kind === 'water' ? t2('فاتورة استهلاك المياه - عداد رقم ' + meter, 'Water consumption invoice - Meter No. ' + meter) : t2('فاتورة استهلاك الكهرباء - عداد رقم ' + meter, 'Electricity consumption invoice - Meter No. ' + meter);
const coUtilDesc = (kind, meter, amount, from, to) => { const k = CO_KIND[kind], use = Math.round(amount / k.rate).toLocaleString('en-US'), r = String(k.rate); return t2('عداد رقم ' + meter + ' - الاستهلاك للفترة ' + use + ' ' + k.unitAr + ' بسعر ' + r + ' د.ك/' + k.unitAr + ' للفترة من ' + coDp(from) + ' إلى ' + coDp(to), 'Meter #' + meter + ' - Consumption for the period is ' + use + ' ' + k.unitEn + ' at rate of KD ' + r + '/' + k.unitEn + ' for the period from ' + coDp(from) + ' to ' + coDp(to)); };
const coInvTitle = (i) => i.kind === 'rent' ? t2('فاتورة إيجار - ' + coMonth(i.from.slice(0, 7)), 'Rent invoice - ' + coMonth(i.from.slice(0, 7))) : coUtilTitle(i.kind, i.meter);
const coInvDesc = (i) => i.kind === 'rent' ? (i.descEn ? t2(i.descAr, i.descEn) : null) : coUtilDesc(i.kind, i.meter, i.amount, i.from, i.to);
const coTenantName = (t) => t.companyAr || t.companyEn || t.nameAr || t.nameEn;
const coMethod = (m) => ({ knet: t2('كي نت', 'KNET'), applepay: 'Apple Pay', card: t2('بطاقة ائتمان', 'Card') }[m]);
const CO_STATUS = { overdue: ['danger', 'متأخرة', 'Overdue'], due: ['warning', 'مستحقة', 'Due'], pending: ['neutral', 'قيد الإصدار', 'Pending'] };
const CoStatus = ({ s }) => { const x = CO_STATUS[s]; return <CD.Badge tone={x[0]} dot>{t2(x[1], x[2])}</CD.Badge>; };
const CoPayStatus = ({ s }) => s === 'CAPTURED' ? <CD.Badge tone="success" dot>{t2('مدفوعة', 'Paid')}</CD.Badge> : <CD.Badge tone="danger" dot>{t2('فشلت', 'Failed')}</CD.Badge>;

const CO_XI = {
  check: '<path d="M5 12.5l4.2 4.2L19 7" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  x: '<path d="M7 7l10 10M17 7 7 17" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5" stroke="currentColor" stroke-width="1.7"/>',
  globe: '<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.6"/><path d="M3.5 12h17M12 3.5c2.3 2.4 3.4 5.2 3.4 8.5s-1.1 6.1-3.4 8.5c-2.3-2.4-3.4-5.2-3.4-8.5S9.7 5.9 12 3.5Z" stroke="currentColor" stroke-width="1.6"/>',
  apple: '<path fill="currentColor" d="M16.37 12.6c-.02-2.3 1.88-3.4 1.97-3.46-1.07-1.57-2.74-1.78-3.33-1.8-1.42-.14-2.77.83-3.49.83-.72 0-1.83-.81-3.01-.79-1.55.02-2.98.9-3.78 2.29-1.61 2.8-.41 6.94 1.16 9.21.77 1.11 1.68 2.36 2.88 2.31 1.16-.05 1.6-.75 3-.75s1.79.75 3.01.73c1.24-.02 2.03-1.130 2.79-2.25.88-1.29 1.24-2.53 1.26-2.6-.03-.01-2.42-.93-2.460-3.72ZM14.08 5.84c.64-.77 1.07-1.85.95-2.92-.92.04-2.03.61-2.69 1.38-.59.68-1.11 1.78-.97 2.83 1.02.08 2.070-.52 2.71-1.29Z"/>',
};
const CoX = ({ name, size = 20 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" dangerouslySetInnerHTML={{ __html: CO_XI[name] }}></svg>;

function CoCopy({ v }) {
  const [ok, setOk] = React.useState(false);
  const go = () => { try { navigator.clipboard && navigator.clipboard.writeText(v); } catch (e) {} setOk(true); setTimeout(() => setOk(false), 1400); };
  return <button type="button" className={'co-copy co-noprint' + (ok ? ' ok' : '')} aria-label={t2('نسخ', 'Copy')} title={ok ? t2('تم النسخ', 'Copied') : t2('نسخ', 'Copy')} onClick={go}><CoX name={ok ? 'check' : 'copy'} size={15}></CoX></button>;
}
function CoRefs({ rows }) {
  return (
    <dl className="co-refs">{rows.filter((r) => r[1]).map(([k, v]) => (
      <div key={k}><dt>{k}</dt><dd><CoLtr className="co-ref" >{v}</CoLtr><CoCopy v={v}></CoCopy></dd></div>
    ))}</dl>
  );
}
const CoDl = ({ rows, className, id }) => <dl id={id} className={'co-dl ' + (className || '')}>{rows.filter(Boolean).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;

function CoPayButtons({ total, disabled, busy, apple, onPay, compact }) {
  return (
    <div className={'co-paybtns' + (compact ? ' compact' : '')}>
      <CD.Button size="lg" block disabled={disabled && !busy} loading={busy === 'knet'} onClick={() => onPay('knet')} style={busy && busy !== 'knet' ? { opacity: .5 } : null}>
        {busy === 'knet' ? t2('جارٍ التحويل إلى صفحة الدفع…', 'Redirecting to payment…') : <React.Fragment><span className="co-knet"><img src="assets/pay/knet.png" alt=""></img></span>{t2('ادفع عبر كي نت', 'Pay with KNET')}</React.Fragment>}
      </CD.Button>
      {apple && <button type="button" className="co-apple" disabled={disabled || !!busy} aria-label={t2('ادفع باستخدام Apple Pay', 'Pay with Apple Pay')} onClick={() => onPay('applepay')}>
        {busy === 'applepay' ? <React.Fragment><CD.Spinner size={18} color="#fff"></CD.Spinner>{t2('جارٍ التحويل…', 'Redirecting…')}</React.Fragment> : <bdi dir="ltr" className="ap"><CoX name="apple" size={20}></CoX>Pay</bdi>}
      </button>}
    </div>
  );
}

function CoInvoiceRow({ inv, on, locked, onToggle }) {
  const cid = 'cb-' + inv.id;
  return (
    <li className={'co-inv' + (on ? ' on' : '') + (locked ? ' locked' : '')}>
      <label htmlFor={cid} className="co-inv-hit">
        <CD.Checkbox id={cid} checked={on} disabled={locked} onChange={() => onToggle(inv)} aria-label={coInvTitle(inv)}></CD.Checkbox>
        <span className="co-inv-ic"><CD.Icon name={CO_KIND[inv.kind].icon} size={18}></CD.Icon></span>
        <span className="co-inv-main">
          <span className="co-inv-t"><b>{coInvTitle(inv)}</b><CoStatus s={inv.status}></CoStatus></span>
          <span className="co-inv-m">
            <span>{t2('النوع', 'Type')} <b className="co-type">{coKind(inv.kind)}</b></span>
            <span>{t2('رقم', 'No.')} <CoLtr>{inv.no}</CoLtr></span>
            <span>{t2('الاستحقاق', 'Due')} <CoDate d={inv.due}></CoDate></span>
            <span>{t2('الفترة', 'Period')} <CoDate d={inv.from}></CoDate> – <CoDate d={inv.to}></CoDate></span>
          </span>
          {coInvDesc(inv) && <span className="co-inv-d">{coInvDesc(inv)}</span>}
        </span>
        <span className="co-inv-r">
          {inv.discount ? <React.Fragment>
            <span className="co-inv-dk"><CoMoney v={inv.amount} className="co-strike"></CoMoney><CoMoney v={inv.amount - inv.discount} className="b"></CoMoney><span className="co-disc">{t2('خصم', 'Discount')} <CoLtr>{'−' + coKd(inv.discount)}</CoLtr></span></span>
            <dl className="co-inv-bd">
              <div><dt>{t2('المبلغ', 'Amount')}</dt><dd><CoMoney v={inv.amount}></CoMoney></dd></div>
              <div className="disc"><dt>{t2('الخصم', 'Discount')}</dt><dd><span className="co-money"><CoLtr>{'−' + coKd(inv.discount)}</CoLtr> <span className="u">{t2('د.ك', 'KD')}</span></span></dd></div>
              <div className="net"><dt>{t2('الصافي', 'Net amount')}</dt><dd><CoMoney v={inv.amount - inv.discount} className="b"></CoMoney></dd></div>
            </dl>
          </React.Fragment> : <CoMoney v={inv.amount} className="b"></CoMoney>}
        </span>
      </label>
    </li>
  );
}

function CoContract({ c, sel, onToggle, blocked }) {
  const picked = c.invoices.filter((i) => sel.has(i.id));
  return (
    <section className="co-ct" aria-labelledby={'h-' + c.id}>
      <header className="co-ct-hd">
        <span className="co-ct-ic"><CD.Icon name="Business" size={22}></CD.Icon></span>
        <div className="co-ct-tt">
          <h3 id={'h-' + c.id}>{t2(c.propAr, c.propEn)}</h3>
          <span>{t2(c.areaAr, c.areaEn)}</span>
        </div>
        <div className="co-ct-tags">
          <CD.Tag>{t2(c.typeAr, c.typeEn)}</CD.Tag>
          {c.flexible && <CD.Tag selected>{t2('مرن', 'Flexible')}</CD.Tag>}
        </div>
      </header>
      <CoDl className="co-ct-meta" rows={[
        [t2('الوحدة', 'Unit'), <CoLtr>{c.unit}</CoLtr>],
        [t2('الطابق', 'Floor'), t2(c.floorAr, c.floorEn)],
        [t2('رقم العقد', 'Contract no.'), <CoLtr>{c.no}</CoLtr>],
        [t2('تاريخ البدء', 'Start date'), <CoDate d={c.start}></CoDate>],
        [t2('الإيجار الشهري', 'Monthly rent'), <CoMoney v={c.rent}></CoMoney>],
      ]}></CoDl>
      <p className="co-ct-rule">
        <CoX name={c.flexible ? 'check' : 'lock'} size={15}></CoX>
        {blocked ? t2('الدفع موقوف لهذا العقد.', 'Payment is on hold for this contract.')
          : c.flexible ? t2('يرجى اختيار الفواتير بالأسفل', 'Please select the invoices below')
          : t2('هذا العقد يتطلب دفع جميع الفواتير معاً.', 'This contract requires paying all invoices together.')}
      </p>
      <ul className="co-invs">{c.invoices.map((i) => <CoInvoiceRow key={i.id} inv={i} on={sel.has(i.id)} locked={!c.flexible || blocked} onToggle={onToggle}></CoInvoiceRow>)}</ul>
      <footer className="co-ct-ft">
        <span>{t2('المحدد', 'Selected')} <CoLtr>{picked.length}</CoLtr> {t2('من', 'of')} <CoLtr>{c.invoices.length}</CoLtr></span>
        <CoMoney v={picked.reduce((s, i) => s + i.amount - (i.discount || 0), 0)} className="b"></CoMoney>
      </footer>
    </section>
  );
}

function CoBreakdown({ sub, discount, groups }) {
  return (
    <dl className="co-sum-dl">
      {groups && groups.map((g) => <div key={g.id} className="ct"><dt><b>{g.name}</b><span><CoLtr>{g.no}</CoLtr> · <CoLtr>{g.n}</CoLtr> {t2('فواتير', g.n === 1 ? 'invoice' : 'invoices')}</span></dt><dd><CoMoney v={g.amt}></CoMoney></dd></div>)}
      <div><dt>{t2('المجموع الفرعي', 'Subtotal')}</dt><dd><CoMoney v={sub}></CoMoney></dd></div>
      {discount > 0 && <div className="disc"><dt>{t2('الخصم', 'Discount')}</dt><dd><span className="co-money"><CoLtr>{'−' + coKd(discount)}</CoLtr> <span className="u">{t2('د.ك', 'KD')}</span></span></dd></div>}
    </dl>
  );
}

function CoSkeleton() {
  const B = ({ w, h = 14 }) => <span className="co-sk" style={{ width: w, height: h }}></span>;
  return (
    <div className="co-grid" aria-busy="true" aria-label={t2('جارٍ التحميل', 'Loading')}>
      <div className="co-col">
        <div className="co-sk-card" style={{ padding: 16 }}><B w="60%"></B></div>
        {[4, 2].map((n, k) => <div key={k} className="co-sk-card">
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}><B w={44} h={44}></B><div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}><B w="40%" h={18}></B><B w="25%"></B></div></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>{[0, 1, 2, 3].map((x) => <B key={x} w="80%"></B>)}</div>
          {Array.from({ length: n }, (_, x) => <div key={x} style={{ display: 'flex', gap: 14, alignItems: 'center', paddingTop: 14, borderTop: '1px solid var(--border-hairline)' }}><B w={18} h={18}></B><div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}><B w="45%"></B><B w="70%" h={11}></B></div><B w={90} h={18}></B></div>)}
        </div>)}
      </div>
      <aside className="co-side"><div className="co-sk-card"><B w="40%" h={11}></B><B w="70%" h={40}></B><B w="100%"></B><B w="100%"></B><B w="100%" h={52}></B></div></aside>
    </div>
  );
}

Object.assign(window, { coUtilTitle, coUtilDesc, coInvDesc, CD, coEn, t2, coKd, CoLtr, CoMoney, CoDate, CoDT, coD, coMonth, coKind, coInvTitle, coTenantName, coMethod, CoStatus, CoPayStatus, CoX, CoCopy, CoRefs, CoDl, CoPayButtons, CoInvoiceRow, CoContract, CoBreakdown, CoSkeleton });
