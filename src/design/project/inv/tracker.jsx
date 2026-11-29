const WEEKDAYS = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const FILTERS = { all: () => true, notif: (e) => e.type === "notif" || e.type === "reminder", pay: (e) => ["attempt", "paid", "overdue"].includes(e.type), edits: (e) => ["edit", "cancelled", "reactivated"].includes(e.type) };
const ATTEMPT_TONE = { "فاشلة": "danger", "منتهية": "danger", "ملغاة": "neutral", "قيد المعالجة": "warning" };

function dayLabel(d, now) {
  const n = dayDiff(now, d);
  const base = `${WEEKDAYS[d.getDay()]}، ${fDate(d)}`;
  return n === 0 ? "اليوم · " + base : n === 1 ? "أمس · " + base : base;
}
function Actor({ name }) {
  return name ? <span className="actor"><DS.Avatar name={name} size={18} />{name}</span> : <span className="actor auto"><Icon name="Refresh" size={12} />تلقائي</span>;
}
function Delivery({ e }) {
  if (!e.delivered) return null;
  return <span className="dlv"><Icon name="CheckDone" size={15} style={{ color: e.read ? "var(--info)" : "var(--text-muted)" }} />وصلت {fTime(e.delivered)}{e.read && <> · قُرئت {fTime(e.read)}</>}</span>;
}
function ChannelLine({ e }) {
  return <span className="chl"><ChannelMark id={e.channel} size={16} /><span>{PAY[e.channel].label}</span>{e.to && <Ltr style={{ color: "var(--text-muted)" }}>{e.to}</Ltr>}
    {e.state === "failed" ? <StateChip tone="danger" icon="Close">فشل</StateChip> : <StateChip tone="success" icon="Check">أُرسل</StateChip>}</span>;
}

function EventRow({ e, sc, delivery, onShowPayment, onResend, last, full }) {
  let tone = "acc", icon = "Notifications", title = "", body = null, actor = undefined, time = true;
  switch (e.type) {
    case "created": icon = "Receipt"; title = "أُنشئت الفاتورة"; body = <p>{e.detail}</p>; actor = e.actor; break;
    case "notif":
      title = e.state === "failed" ? "لم يُرسل إشعار الفاتورة" : "أُرسل إشعار الفاتورة"; tone = e.state === "failed" ? "err" : "acc"; actor = e.actor;
      body = <><ChannelLine e={e} />
        {e.state === "failed" && <span className="fail">السبب: {e.reason}<TextLink icon="Refresh" onClick={() => onResend && onResend(e)}>إعادة الإرسال</TextLink></span>}
        {delivery && e.state === "sent" && <Delivery e={e} />}</>; break;
    case "reminder": icon = "Time"; title = "تذكير بالرصيد المستحق"; actor = e.actor;
      body = <><p>يشمل هذه الفاتورة و{e.others === 1 ? "فاتورة أخرى" : e.others + " أخرى"}</p><ChannelLine e={e} />{delivery && e.state === "sent" && <Delivery e={e} />}</>; break;
    case "overdue": icon = "Flag"; tone = "err"; title = "أصبحت الفاتورة متأخرة"; time = false; body = <p>مرّ تاريخ الاستحقاق دون دفع</p>; actor = null; break;
    case "attempt": icon = "Card"; tone = "mut"; title = "محاولة دفع لم تكتمل";
      body = <><span className="chl"><PayMark id={e.method} h={22} /><span>{PAY[e.method].label} عبر {PAY[e.gateway].label}</span><StateChip tone={ATTEMPT_TONE[e.state]}>{e.state}</StateChip></span><p className="muted">{e.reason}</p></>; break;
    case "paid": icon = "Check"; tone = "ok"; title = "سُجّل الدفع"; actor = sc.payment && sc.payment.recordedBy ? sc.payment.recordedBy : null; body = <TextLink iconEnd="ChevronBack" onClick={onShowPayment}>عرض تفاصيل الدفع</TextLink>; break;
    case "edit": icon = "Pencil"; tone = "mut"; title = "عُدّلت الفاتورة"; actor = e.actor;
      body = <ul className="diff">{e.changes.map(([l, a, b], i) => <li key={i}><span className="muted">{l}:</span> <s>{a}</s> <span className="arr">←</span> <b>{b}</b></li>)}</ul>; break;
    case "cancelled": icon = "Ban"; tone = "mut"; title = "أُلغيت الفاتورة"; actor = e.actor; body = e.reason ? <p>السبب: {e.reason}</p> : null; break;
    case "reactivated": icon = "Refresh"; tone = "acc"; title = "أُعيد تفعيل الفاتورة"; actor = e.actor; break;
  }
  return <div className={"ev" + (last ? " last" : "") + (e.fresh ? " fresh" : "")} data-type={e.type}>
    <span className={"ev-dot " + tone}><Icon name={icon} size={16} /></span>
    <div className="ev-b">
      <div className="ev-h"><b>{title}</b><span className="ev-m">{time && <time title={fDT(e.t)}>{full ? fDT(e.t) : fTime(e.t)}</time>}{actor !== undefined && <Actor name={actor} />}</span></div>
      {body && <div className="ev-d">{body}</div>}
    </div>
  </div>;
}

function TrackerStats({ sc }) {
  const ev = sc.events;
  const msgs = ev.filter((e) => (e.type === "notif" || e.type === "reminder") && e.state === "sent");
  const last = msgs[msgs.length - 1];
  const attempts = ev.filter((e) => e.type === "attempt" || e.type === "paid").length;
  const v = (t) => <span className="sv">{t}</span>;
  const st = { boxShadow: "none", background: "var(--bg-raised)", padding: 16, gap: 10 };
  return <div className="stats">
    <DS.StatCard label="آخر إشعار" icon="Notifications" value={last ? <span className="sv-rel">{rel(last.t, sc.now)}<ChannelMark id={last.channel} size={16} /></span> : v("—")} style={st} />
    <DS.StatCard label="عدد الإشعارات" icon="Notifications" value={v(ev.filter((e) => e.type === "notif").length)} style={st} />
    <DS.StatCard label="عدد التذكيرات" icon="Time" value={v(ev.filter((e) => e.type === "reminder").length)} style={st} />
    <DS.StatCard label="محاولات الدفع" icon="Card" value={v(attempts)} style={st} />
  </div>;
}
function attemptInsight(sc) {
  const f = sc.events.filter((e) => e.type === "attempt");
  if (!f.length) return null;
  const m = PAY[f[0].method].label, n = f.length === 1 ? "مرة واحدة" : f.length === 2 ? "مرتين" : f.length + " مرات";
  if (sc.payment) return `حاول المستأجر الدفع ${n} عبر ${m} ولم تنجح، ثم دفع عبر ${PAY[sc.payment.method].label}.`;
  return `حاول المستأجر الدفع ${n} عبر ${m} ولم تنجح.`;
}

function Tracker({ sc, onShowPayment, delay }) {
  const ev = sc.events;
  const created = ev.find((e) => e.type === "created");
  const rems = ev.filter((e) => e.type === "reminder" && e.state === "sent");
  const lastRem = rems[rems.length - 1];
  const atts = ev.filter((e) => e.type === "attempt" && created && e.t > created.t);
  const lastAtt = atts[atts.length - 1];
  const canc = sc.status === "cancelled" && [...ev].reverse().find((e) => e.type === "cancelled");
  const steps = [
    { k: "c", icon: "Receipt", tone: "done", title: "أُنشئت الفاتورة", t: created && created.t },
    lastRem ? { k: "r", icon: "Notifications", tone: "done", title: "آخر تذكير للمستأجر", t: lastRem.t, ch: lastRem.channel } : { k: "r", icon: "Notifications", tone: "pending", title: "آخر تذكير للمستأجر", note: "لم يُرسل تذكير بعد" },
    lastAtt && { k: "a", icon: "Card", tone: "err", title: "آخر محاولة دفع", t: lastAtt.t, note: lastAtt.state, mark: lastAtt.method },
    canc ? { k: "x", icon: "Ban", tone: "mut", title: "أُلغيت الفاتورة", t: canc.t }
      : sc.payment ? { k: "p", icon: "Check", tone: "ok", title: "تم الدفع", t: sc.payment.at, link: true }
      : { k: "p", icon: "Card", tone: "pending", title: "الدفع", note: "لم تُدفع بعد" },
  ].filter(Boolean);
  return <SectionCard icon="Time" title="سجل الفاتورة" delay={delay} id="tracker">
    <ol className="stp" style={{ "--n": steps.length }}>
      {steps.map((s, i) => <li key={s.k} className={"stp-i " + s.tone + (steps[i + 1] && steps[i + 1].tone !== "pending" ? " next-done" : "")}>
        <span className="stp-dot"><Icon name={s.icon} size={18} /></span>
        <span className="stp-t">{s.title}</span>
        {s.t ? <span className="stp-d num"><Ltr>{`${s.t.getDate()}/${s.t.getMonth() + 1}/${s.t.getFullYear()}`}</Ltr> · {fTime(s.t)}</span> : <span className="stp-h">{s.note}</span>}
        {s.t && s.note && <span className="stp-n">{s.mark && <PayMark id={s.mark} h={18} />}{s.note}</span>}
        {s.ch && <span className="stp-n"><ChannelMark id={s.ch} size={14} />{PAY[s.ch].label}</span>}
      </li>)}
    </ol>
  </SectionCard>;
}

function AuditCard({ sc, delay, onShowPayment }) {
  const [open, setOpen] = React.useState(new URLSearchParams(location.search).get("audit") === "1");
  const list = sc.events.filter((e) => ["created", "edit", "cancelled", "reactivated", "paid"].includes(e.type)).sort((a, b) => b.t - a.t);
  const last = list[0];
  return <DS.Card padding={0} className="sc" id="audit" style={{ animation: `wb-rise var(--duration-slow) var(--ease-out) ${delay}ms both` }}>
    <button type="button" className="sc-h audit-h" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
      <span className="sc-ic"><Icon name="DocumentText" size={18} /></span>
      <span className="audit-tt"><span className="sc-t">السجل</span><small>{countAr(list.length, "حدث واحد", "حدثان", "أحداث", "حدثاً")}{last && <> · آخرها {rel(last.t, sc.now)}</>}</small></span>
      <Icon name="CaretDown" size={18} style={{ marginInlineStart: "auto", color: "var(--text-muted)", transform: open ? "rotate(180deg)" : "none", transition: "transform var(--duration) var(--ease-standard)" }} />
    </button>
    {open && <div className="sc-b audit-b"><div className="tml">{list.map((e, i) => <EventRow key={e.id} e={e} sc={sc} onShowPayment={onShowPayment} last={i === list.length - 1} full />)}</div></div>}
  </DS.Card>;
}

Object.assign(window, { AuditCard, Tracker, EventRow, TrackerStats });
