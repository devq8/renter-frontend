const coCt = (id) => CO_CONTRACTS.find((c) => c.id === id);
const coItemMeter = (it) => (CO_METERS[it.c] || {})[it.title[0]] || '210329030145522';
const coItemRange = (ym) => { const [y, m] = ym.split('-').map(Number), last = new Date(y, m, 0).getDate(); return [ym + '-01', ym + '-' + last]; };
const coItemTitle = (it) => it.title[0] === 'rent' ? t2('فاتورة إيجار - ' + coMonth(it.title[1]), 'Rent invoice - ' + coMonth(it.title[1])) : coUtilTitle(it.title[0], it.meter || coItemMeter(it));
const coItemDesc = (it) => {
  if (it.desc) return t2(it.desc[0], it.desc[1]);
  if (it.title[0] !== 'rent') { const [f, t] = it.range || coItemRange(it.title[1]); return coUtilDesc(it.title[0], it.meter || coItemMeter(it), it.amount, f, t); }
  const c = coCt(it.c), m = coMonth(it.title[1]).split(' ')[0], shop = c.typeEn === 'Shop';
  return t2('إيجار شهر ' + m + (shop ? ' للمحل ' : ' للوحدة ') + c.unit, m + ' rent for ' + (shop ? 'shop ' : 'unit ') + c.unit);
};
const coPrint = (el) => { if (!el) return; el.classList.add('co-printable'); document.body.classList.add('co-printing'); setTimeout(() => { window.print(); el.classList.remove('co-printable'); document.body.classList.remove('co-printing'); }, 30); };

const coLoad = (u) => new Promise((res, rej) => { const s = document.createElement('script'); s.src = u; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
const coLoadPdf = async () => {
  if (!window.html2canvas) await coLoad('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
  if (!window.jspdf) await coLoad('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
};
async function coDownload(el, name) {
  if (!el) return;
  await coLoadPdf();
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  const wrap = document.createElement('div'); wrap.className = 'co-pdf-wrap'; wrap.dir = document.documentElement.dir;
  const clone = el.cloneNode(true); clone.querySelectorAll('.co-noprint').forEach((n) => n.remove()); wrap.appendChild(clone); document.body.appendChild(wrap);
  try {
    const cv = await window.html2canvas(clone, { scale: 2, backgroundColor: '#ffffff', useCORS: true, scrollX: 0, scrollY: -window.scrollY, windowWidth: document.documentElement.clientWidth });
    const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
    const mx = 30, my = 18, pw = 210 - mx * 2, ph = 297 - my * 2;
    const pxPerMm = cv.width / pw, sliceH = Math.floor(ph * pxPerMm);
    for (let y = 0, i = 0; y < cv.height; y += sliceH, i++) {
      const h2 = Math.min(sliceH, cv.height - y), part = document.createElement('canvas');
      part.width = cv.width; part.height = h2; part.getContext('2d').drawImage(cv, 0, y, cv.width, h2, 0, 0, cv.width, h2);
      if (i) pdf.addPage();
      pdf.addImage(part.toDataURL('image/jpeg', 0.95), 'JPEG', mx, my, pw, h2 / pxPerMm);
    }
    pdf.save(name + '.pdf');
  } finally { wrap.remove(); }
}

function CoResult({ r, onPrint, onHistory, onRetry, onClose }) {
  const ref = React.useRef(null);
  const ok = r.ok, cts = [...new Set(r.items.map((i) => i.c))].map(coCt);
  return (
    <section ref={ref} className={'co-res ' + (ok ? 'ok' : 'bad')} role="status" aria-live="polite" data-screen-label="Payment result">
      <div className="co-res-hd">
        <span className="co-res-mk"><CoX name={ok ? 'check' : 'x'} size={28}></CoX></span>
        <div className="co-res-tt">
          <h2>{ok ? t2('تمت عملية الدفع بنجاح', 'Payment completed successfully') : t2('تعذّرت معالجة عملية الدفع', 'Payment failed')}</h2>
          <p>{ok ? t2('تم استلام دفعتك وإرسال الإيصال إلى بريدك الإلكتروني.', 'We received your payment. A receipt has been sent to your email.') : t2('تعذّرت معالجة عملية الدفع. يرجى المحاولة مرة أخرى.', "We couldn't process your payment. Please try again.")}</p>
        </div>
        <div className="co-res-amt"><span className="ov">{ok ? t2('المبلغ المدفوع', 'Amount paid') : t2('المبلغ', 'Amount')}</span><CoMoney v={r.amount}></CoMoney></div>
        <button type="button" className="co-x co-noprint" aria-label={t2('إغلاق', 'Close')} onClick={onClose}><CD.Icon name="Close" size={18}></CD.Icon></button>
      </div>
      <div className="co-res-bd">
        <CoDl rows={[
          [t2('المبلغ', 'Amount'), <CoMoney v={r.amount}></CoMoney>],
          [t2('رسوم إدارية', 'Admin charges'), <CoMoney v={0}></CoMoney>],
          [t2('طريقة الدفع', 'Method'), coMethod(r.method)],
          [t2('التاريخ والوقت', 'Date & time'), <CoDT d={r.at}></CoDT>],
          [t2('رقم العقد', 'Contract no.'), <span className="co-stack">{cts.map((c) => <CoLtr key={c.id}>{c.no}</CoLtr>)}</span>],
          [t2('اسم المبنى', 'Building name'), <span className="co-stack">{cts.map((c) => <span key={c.id}>{t2(c.propAr, c.propEn)}</span>)}</span>],
        ]}></CoDl>
        <div className="co-res-refs">
          <span className="ov">{t2('المراجع', 'References')}</span>
          <CoRefs rows={[
            [t2('رمز النتيجة', 'Result code'), ok ? 'CAPTURED' : 'NOT CAPTURED'],
            [t2('رقم الدفعة', 'Payment ID'), r.paymentId],
            [t2('رقم الطلب', 'Order no.'), r.paymentNo],
            [t2('رقم التفويض', 'Auth ID'), ok ? r.authId : null],
            [t2('رقم المعاملة', 'Transaction ID'), r.transId],
            [t2('رقم التتبع', 'Track ID'), r.trackId],
            [t2('مرجع البنك', 'Bank reference'), ok ? r.bankRef : null],
          ]}></CoRefs>
        </div>
      </div>
      <div className="co-res-ft co-noprint">
        {ok ? <React.Fragment>
          <CD.Button variant="outline" icon="Print" onClick={() => coPrint(ref.current)}>{t2('طباعة الإيصال', 'Print receipt')}</CD.Button>
          <CD.Button variant="ghost" icon="List" onClick={onHistory}>{t2('عرض سجل المدفوعات', 'View payment history')}</CD.Button>
        </React.Fragment> : <CD.Button onClick={onRetry}>{t2('حاول مرة أخرى', 'Try again')}</CD.Button>}
      </div>
    </section>
  );
}

function CoReceipt({ p, onClose, page, backLabel, onRetry }) {
  const ref = React.useRef(null);
  const [dl, setDl] = React.useState(false);
  React.useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose(); document.addEventListener('keydown', k);
    if (!page) document.body.style.overflow = 'hidden'; else window.scrollTo({ top: 0 });
    ref.current && ref.current.focus({ preventScroll: true });
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, []);
  const groups = [...new Set(p.items.map((i) => i.c))].map((id) => ({ c: coCt(id), items: p.items.filter((i) => i.c === id) }));
  const sub = p.items.reduce((s, i) => s + i.amount, 0);
  return (
    <div className={page ? 'co-rc-page' : 'co-ov'} onClick={(e) => !page && e.target === e.currentTarget && onClose()}>
      <aside ref={ref} tabIndex={-1} className="co-drawer" role={page ? 'region' : 'dialog'} aria-modal={page ? undefined : 'true'} aria-labelledby="rc-h" data-screen-label="Receipt">
        <header className="co-dr-hd co-noprint">
          <button type="button" className="co-back" onClick={onClose}><CD.Icon name={coEn() ? 'ArrowBack' : 'ArrowForward'} size={20}></CD.Icon>{backLabel || (page ? t2('سجل المدفوعات', 'Payment history') : t2('رجوع', 'Back'))}</button>
          {!page && <button type="button" className="co-x" aria-label={t2('إغلاق', 'Close')} onClick={onClose}><CD.Icon name="Close" size={18}></CD.Icon></button>}
        </header>
        <div className="co-dr-bd">
          <div className="co-rc-top">
            <CD.Logo variant="horizontal" lang={coEn() ? 'en' : 'ar'} basePath="assets/logos" height={56} alt={t2('وربة المتحدة العقارية', 'Warba United Co.')}></CD.Logo>
            <span className="ov">{t2('إيصال دفع', 'Payment receipt')}</span>
          </div>
          <div className={'co-rc-hero ' + (p.status === 'CAPTURED' ? 'ok' : 'bad')} role="status">
            <span className="mk"><CoX name={p.status === 'CAPTURED' ? 'check' : 'x'} size={30}></CoX></span>
            <b className="st">{p.status === 'CAPTURED' ? t2('تم الدفع بنجاح', 'Payment successful') : t2('تم رفض الدفع', 'Payment rejected')}</b>
            <CoMoney v={p.amount} className="amt"></CoMoney>
            <span className="meta"><span id="rc-h">{t2('وصل الدفع #', 'Receipt no.')} <CoLtr>{p.paymentNo}</CoLtr></span><span aria-hidden="true">·</span><CoDT d={p.at}></CoDT></span>
          </div>
          <CoDl rows={[
            [t2('المستأجر', 'Tenant'), coTenantName(CO_TENANT)],
            [t2('طريقة الدفع', 'Method'), coMethod(p.method)],
            [t2('التاريخ والوقت', 'Date & time'), <CoDT d={p.at}></CoDT>],
          ]}></CoDl>
          <div className="co-rc-items">
            <span className="ov">{t2('الفواتير', 'Invoices')}</span>
            {groups.map((g) => (
              <div key={g.c.id} className="co-rc-g">
                <div className="co-rc-gh"><b>{t2(g.c.propAr, g.c.propEn)}</b><span>{t2('الوحدة', 'Unit')} <CoLtr>{g.c.unit}</CoLtr> · {t2(g.c.floorAr, g.c.floorEn)} · {t2('عقد رقم', 'Contract no.')} <CoLtr>{g.c.no}</CoLtr></span></div>
                <ul>{g.items.map((i) => <li key={i.no}><span><span className="tl"><b><span className="ty">{coKind(i.title[0])}</span> · {coItemTitle(i)}</b><span className="d">{t2('فاتورة رقم', 'Invoice no.')} <CoLtr>{i.no}</CoLtr></span></span><span className="d">{coItemDesc(i)}</span></span><CoMoney v={i.amount}></CoMoney></li>)}</ul>
              </div>
            ))}
            <dl className="co-sum-dl">
              <div><dt>{t2('المجموع الفرعي', 'Subtotal')}</dt><dd><CoMoney v={sub}></CoMoney></dd></div>
              <div><dt>{t2('الخصم', 'Discount')}</dt><dd><CoMoney v={p.discount}></CoMoney></dd></div>
              <div className="tot"><dt>{t2('المبلغ الإجمالي', 'Total amount')}</dt><dd><CoMoney v={p.amount}></CoMoney></dd></div>
            </dl>
          </div>
          <div className="co-rc-refs">
            <span className="ov">{t2('المراجع', 'References')}</span>
            <CoRefs rows={[
              [t2('رقم الدفعة', 'Payment no.'), p.paymentNo],
              [t2('رمز المرجع', 'Reference token'), p.token],
              [t2('معرّف الدفعة', 'Payment ID'), p.paymentId],
              [t2('رقم التفويض', 'Authorization ID'), p.status === 'CAPTURED' ? p.authId : null],
              [t2('رقم المعاملة', 'Transaction ID'), p.transId],
              [t2('مرجع البنك', 'Bank reference'), p.status === 'CAPTURED' ? p.bankRef : null],
            ]}></CoRefs>
          </div>
        </div>
        <footer className="co-dr-ft co-noprint">
          {onRetry && <CD.Button onClick={onRetry}>{t2('حاول مرة أخرى', 'Try again')}</CD.Button>}
          <CD.Button variant="outline" icon="Print" onClick={() => coPrint(ref.current)}>{t2('طباعة', 'Print')}</CD.Button>
          <CD.Button variant="outline" icon="CloudDownload" loading={dl} onClick={() => { setDl(true); coDownload(ref.current, 'Receipt-' + p.paymentNo).catch((err) => { console.error(err); alert(t2('تعذّر تنزيل الإيصال. يرجى المحاولة لاحقاً.', 'Could not download the receipt. Please try again later.')); }).finally(() => setDl(false)); }}>{t2('تنزيل الإيصال', 'Download receipt')}</CD.Button>
          <CD.Button variant="ghost" onClick={onClose} style={{ marginInlineStart: 'auto' }}>{t2('رجوع', 'Back')}</CD.Button>
        </footer>
      </aside>
    </div>
  );
}

function CoHistory({ list, onOpen }) {
  const per = 5, [n, setN] = React.useState(per), [busy, setBusy] = React.useState(false), end = React.useRef(null);
  const rows = list.slice(0, n), more = n < list.length;
  React.useEffect(() => {
    if (!more || !end.current) return;
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting && !busy) { setBusy(true); setTimeout(() => { setN((x) => x + per); setBusy(false); }, 600); } }, { rootMargin: '200px' });
    io.observe(end.current); return () => io.disconnect();
  }, [more, busy, n]);
  if (!list.length) return <div className="co-card"><CD.EmptyState icon="Receipt" title={t2('لا توجد مدفوعات بعد.', 'No payments yet.')} message={t2('ستظهر هنا مدفوعاتك وإيصالاتها بعد أول عملية دفع.', 'Your payments and receipts will appear here after your first payment.')}></CD.EmptyState></div>;
  const dir = coEn() ? 'ltr' : 'rtl';
  return (
    <div className="co-hist">
      <div className="co-card co-hist-t">
        <CD.Table dir={dir} onRowClick={onOpen} rows={rows.map((p) => ({ ...p, id: p.paymentNo }))} columns={[
          { key: 'no', header: t2('رقم الدفعة', 'Payment no.'), render: (p) => <b className="co-strong"><CoLtr>{p.paymentNo}</CoLtr></b> },
          { key: 'at', header: t2('تاريخ الدفع', 'Paid on'), nowrap: true, render: (p) => <CoDT d={p.at}></CoDT> },
          { key: 'm', header: t2('طريقة الدفع', 'Method'), render: (p) => coMethod(p.method) },
          { key: 'n', header: t2('الفواتير', 'Invoices'), align: 'center', render: (p) => <CoLtr>{p.items.length}</CoLtr> },
          { key: 'amt', header: t2('المبلغ', 'Amount'), align: 'end', nowrap: true, render: (p) => <CoMoney v={p.amount} className="b"></CoMoney> },
          { key: 's', header: t2('الحالة', 'Status'), render: (p) => <CoPayStatus s={p.status}></CoPayStatus> },
          { key: 'go', header: '', width: 40, render: () => <span className="co-chev"><CD.Icon name={coEn() ? 'ChevronForward' : 'ChevronBack'} size={18}></CD.Icon></span> },
        ]}></CD.Table>
      </div>
      <ul className="co-hist-c">{rows.map((p) => (
        <li key={p.paymentNo}><button type="button" onClick={() => onOpen(p)}>
          <span className="a"><b><CoLtr>{p.paymentNo}</CoLtr></b><CoPayStatus s={p.status}></CoPayStatus></span>
          <span className="m"><CoDT d={p.at}></CoDT> · {coMethod(p.method)} · <CoLtr>{p.items.length}</CoLtr> {t2('فواتير', p.items.length === 1 ? 'invoice' : 'invoices')}</span>
          <span className="z"><CoMoney v={p.amount} className="b"></CoMoney><CD.Icon name={coEn() ? 'ChevronForward' : 'ChevronBack'} size={18}></CD.Icon></span>
        </button></li>
      ))}</ul>
      <div className="co-hist-ft" ref={end} aria-live="polite">
        {more ? <span className="co-hist-ld"><CD.Spinner size={18}></CD.Spinner>{t2('جارٍ تحميل المزيد…', 'Loading more…')}</span>
          : <span>{t2('عرض جميع المدفوعات', 'Showing all payments')} (<CoLtr>{list.length}</CoLtr>)</span>}
      </div>
    </div>
  );
}

Object.assign(window, { CoResult, CoReceipt, CoHistory, coCt, coPrint });
