function Brand({h=28,mark}){const {theme,lang}=useD();if(mark)return <Logo variant={theme==='dark'?'reverse-mark':'mark'} basePath="assets/logos" height={h}/>;return <Logo variant={theme==='dark'?'reverse-h':'horizontal'} lang={lang} basePath="assets/logos" height={h}/>}
function Status({light}){return <div className="dstat"><span>9:41</span><span className="dstat-r"><i className="sig"></i><i className="bat"></i></span></div>}
function PageTitle({s,small}){const {t}=useD();return <div className="dpt"><div><div className={small?'dpt-t s':'dpt-t'}>{t.overview}</div><div className="dpt-s">{t.period} · {s.ps.length} {t.props} · {t.asOf}</div></div></div>}
function NavItems(){const {t}=useD();return [{key:'d',label:t.dash,icon:'Grid'},{key:'p',label:t.props,icon:'Business'},{key:'t',label:t.tenants,icon:'Person'},{key:'i',label:t.invoices,icon:'Receipt'},{key:'y',label:t.payments,icon:'DocumentText'},{key:'r',label:t.reports,icon:'StatsChart'}]}
function UserChip({compact}){const {t,role,lang}=useD();const name=role==='owner'?(lang==='ar'?'سعود المطيري':'Saud Al-Mutairi'):(lang==='ar'?'ريم الكندري':'Reem Al-Kandari');return <div style={{display:'flex',alignItems:'center',gap:10}}><Avatar name={role==='owner'?'Saud Al-Mutairi':'Reem Al-Kandari'} size={34}/>{!compact&&<div style={{lineHeight:1.2}}><div style={{fontSize:13,fontWeight:700,color:'var(--text-strong)'}}>{name}</div><div style={{fontSize:11,color:'var(--text-muted)'}}>{role==='owner'?t.owner:t.pm}</div></div>}</div>}

function Desktop(){const d=useD();const {t,role,phase}=d;const s=WD.scope(role,null,phase);const nav=NavItems();
return <div className="dscreen" style={{minHeight:1200}}>
<header className="dtop"><Brand h={28}/><nav className="dnav">{nav.map((n,i)=><button key={n.key} className={'dnav-i'+(i===0?' on':'')}><Icon name={n.icon} size={17}/>{n.label}</button>)}</nav><div style={{display:'flex',alignItems:'center',gap:12}}><Prefs/><IconButton name="Notifications" label="Notifications"/><UserChip/></div></header>
<main className="dmain">
<div className="dbar"><PageTitle s={s}/><div style={{display:'flex',gap:12,alignItems:'center'}}><RoleSwitch/><Button variant="outline" size="sm" icon="CloudDownload">{t.reports}</Button></div></div>
<div className="dgrid k6">{KpiSet({s})}</div>
<div className="dgrid" style={{gridTemplateColumns:'minmax(0,2fr) minmax(0,1fr)'}}>
<Card><SectionHead title={t.monthly} sub={t.monthlySub}/><CollectionsChart s={s} h={230}/></Card>
<Card><SectionHead title={t.aging} sub={t.agingSub}/><Aging s={s}/></Card></div>
<Card padding={0}><div style={{padding:'20px 20px 8px'}}><SectionHead title={t.propOverview} sub={`${t.showing} ${s.ps.length} ${t.of} ${s.ps.length}`} action={<Button variant="ghost" size="sm" iconAfter="ChevronForward">{t.viewAll}</Button>}/></div><PropTable s={s}/></Card>
<div className="dgrid" style={{gridTemplateColumns:'repeat(3,minmax(0,1fr))'}}>
<Card><SectionHead title={t.latest} action={<a className="dlink">{t.viewAll}</a>}/><Payments s={s} n={5}/></Card>
<Card><SectionHead title={t.overdue} sub={t.overdueSub} action={<a className="dlink">{t.viewAll}</a>}/><Overdue s={s} n={5}/></Card>
<Card><SectionHead title={t.occTrend} sub={t.occSub}/><OccChart s={s} h={130}/><div style={{height:14}}></div><Overline>{t.vacNow} · {s.vacant} {t.units}</Overline><VacancyList s={s}/></Card></div>
</main></div>}

function Tablet(){const {t,role,phase}=useD();const s=WD.scope(role,null,phase);
return <div className="dscreen">
<Status/><header className="dtop t"><Brand h={24}/><div style={{flex:1}}></div><Prefs/><IconButton name="Notifications" label="Notifications"/><UserChip compact/></header>
<div className="dtnav"><Tabs items={NavItems()} active="d"/></div>
<main className="dmain t">
<PageTitle s={s}/><RoleSwitch/>
<div className="dgrid k3">{KpiSet({s})}</div>
<Card><SectionHead title={t.monthly} sub={t.monthlySub}/><CollectionsChart s={s} h={210}/></Card>
<div className="dgrid" style={{gridTemplateColumns:'repeat(2,minmax(0,1fr))'}}>
<Card><SectionHead title={t.aging} sub={t.agingSub}/><Aging s={s} compact/></Card>
<Card><SectionHead title={t.occTrend} sub={t.occSub}/><OccChart s={s} h={120}/><div style={{height:10}}></div><VacancyList s={s}/></Card></div>
<SectionHead title={t.propOverview} action={<a className="dlink">{t.viewAll}</a>}/>
<div className="dgrid" style={{gridTemplateColumns:'repeat(2,minmax(0,1fr))',marginTop:-6}}>{s.ps.map(p=><PropCard key={p.id} p={p}/>)}</div>
<div className="dgrid" style={{gridTemplateColumns:'repeat(2,minmax(0,1fr))'}}>
<Card><SectionHead title={t.latest} action={<a className="dlink">{t.viewAll}</a>}/><Payments s={s} n={5} dense/></Card>
<Card><SectionHead title={t.overdue} sub={t.overdueSub} action={<a className="dlink">{t.viewAll}</a>}/><Overdue s={s} n={5} dense/></Card></div>
</main></div>}

function TabBar(){const {t}=useD();const it=[['Grid',t.home],['Business',t.props],['Receipt',t.invoices],['Person',t.tenants],['Menu',t.more]];return <nav className="dtab-bar">{it.map(([ic,l],i)=><button key={l} className={i===0?'on':''}><Icon name={ic} size={22}/><span>{l}</span></button>)}</nav>}

function Phone(){const {t,role,phase}=useD();const s=WD.scope(role,null,phase);const k=KpiSet({s,compact:true});
return <div className="dscreen phone">
<Status/><header className="dtop m"><Brand mark h={30}/><div style={{flex:1,minWidth:0}}><div style={{fontSize:16,fontWeight:700,color:'var(--text-strong)'}}>{t.dash}</div><div className="dpt-s">{t.period}</div></div><Prefs/></header>
<main className="dmain m">
<RoleSwitch/>
<div className="dhero"><div style={{flex:1,minWidth:0}}><Overline style={{color:'var(--camel-60)'}}>{t.collected} · {t.period}</Overline><div className="dhero-v">{WD.fmt(s.collected)}<span>{t.kd}</span></div><div className="dhero-s">{s.delta!=null&&<span style={{color:'#8FD872',display:'inline-flex',alignItems:'center',gap:2}}><Icon name="ArrowUp" size={13}/>{s.delta.toFixed(1)}%</span>} {t.vsAug}</div></div>
<Ring v={s.rate} size={84} stroke={8}><span style={{fontSize:17,fontWeight:900,color:'#fff'}}>{s.rate.toFixed(0)}%</span><span style={{fontSize:9,color:'var(--camel-60)',fontWeight:700,letterSpacing:'.08em'}}>{t.target} 95</span></Ring></div>
<div className="dgrid" style={{gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:10}}>{k.slice(1)}</div>
<Card padding={16}><SectionHead title={t.monthly} sub={t.monthlySub}/><CollectionsChart s={s} h={170} months={6}/></Card>
<Card padding={16}><SectionHead title={t.aging} sub={t.agingSub}/><Aging s={s} compact/></Card>
<SectionHead title={t.propOverview} action={<a className="dlink">{t.viewAll}</a>}/>
<div style={{display:'flex',flexDirection:'column',gap:10,marginTop:-6}}>{s.ps.map(p=><PropCard key={p.id} p={p}/>)}</div>
<Card padding={16}><SectionHead title={t.overdue} action={<a className="dlink">{t.viewAll}</a>}/><Overdue s={s} n={3} dense/></Card>
<Card padding={16}><SectionHead title={t.latest} action={<a className="dlink">{t.viewAll}</a>}/><Payments s={s} n={4} dense/></Card>
<Card padding={16}><SectionHead title={t.occTrend} sub={t.occSub}/><OccChart s={s} h={110}/></Card>
</main><TabBar/></div>}

function DuoOpen(){const {t,role,lang,phase}=useD();const[sel,setSel]=React.useState(null);const all=WD.scope(role,null,phase);const valid=sel&&all.ids.includes(sel)?sel:null;const s=WD.scope(role,valid,phase);const k=KpiSet({s,compact:true});const nav=NavItems();
const Row=({id,title,sub,rate})=><button className={'dduo-li'+((valid||null)===id?' on':'')} onClick={()=>setSel(id)}><div style={{flex:1,minWidth:0,textAlign:'start'}}><div className="dli-t dtrunc">{title}</div><div className="dli-s dtrunc">{sub}</div></div><Badge tone={tone(rate,all.start)} style={{fontSize:11,padding:'2px 7px'}}>{rate.toFixed(1)}%</Badge></button>;
return <div className="dscreen duo">
<aside className="drail"><Brand mark h={28}/>{nav.slice(0,5).map((n,i)=><span key={n.key} className={'drail-i'+(i===0?' on':'')} title={n.label}><Icon name={n.icon} size={20}/></span>)}</aside>
<section className="dduo-list"><div className="dduo-lh"><Overline>{t.props}</Overline><RoleSwitch small/></div>
<Row id={null} title={t.allProps} sub={`${all.ps.length} ${t.props} · ${all.units} ${t.units}`} rate={all.rate}/>
{all.ps.map(p=><Row key={p.id} id={p.id} title={pn(p,lang)} sub={`${p.occ}/${p.units} ${t.occupied} · ${p.vacant} ${t.vacant}`} rate={p.rate*100}/>)}</section>
<main className="dduo-main"><div className="dbar" style={{marginBottom:0}}><div><div className="dpt-t s">{valid?pn(PB(valid),lang):t.overview}</div><div className="dpt-s">{t.period} · {t.asOf}</div></div><Prefs/></div>
<div className="dgrid k3" style={{gap:10}}>{k}</div>
<div className="dgrid" style={{gridTemplateColumns:'minmax(0,1.4fr) minmax(0,1fr)',gap:10,flex:1}}>
<Card padding={14}><SectionHead title={t.monthly}/><CollectionsChart s={s} h={170} months={6}/></Card>
<Card padding={14}><SectionHead title={t.aging}/><Aging s={s} compact/></Card></div></main></div>}
const PB=id=>WD.P.find(p=>p.id===id);

function DuoPortrait(){const {t,role,phase}=useD();const s=WD.scope(role,null,phase);const k=KpiSet({s,compact:true});
return <div className="dscreen duo-p">
<Status/><header className="dtop m"><Brand h={22}/><div style={{flex:1}}></div><Prefs/><UserChip compact/></header>
<main className="dmain m" style={{gap:10}}>
<div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12}}><div><div className="dpt-t s">{t.overview}</div><div className="dpt-s">{t.period} · {s.ps.length} {t.props}</div></div><RoleSwitch small/></div>
<div className="dgrid k3" style={{gap:10}}>{k}</div>
<Card padding={14}><SectionHead title={t.monthly} sub={t.monthlySub}/><CollectionsChart s={s} h={100}/></Card>
<div className="dgrid" style={{gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:10}}>
<Card padding={14}><SectionHead title={t.aging}/><Aging s={s} compact/></Card>
<Card padding={14}><SectionHead title={t.overdue} action={<a className="dlink">{t.viewAll}</a>}/><Overdue s={s} n={3} dense/></Card></div>
</main></div>}

function DuoCover(){const {t,role,lang,phase}=useD();const s=WD.scope(role,null,phase);
return <div className="dscreen cover">
<Status/><div className="dcov">
<div style={{display:'flex',alignItems:'center',gap:10}}><Brand mark h={26}/><div style={{flex:1}}><div style={{fontSize:14,fontWeight:700,color:'var(--text-strong)'}}>{t.period}</div><div className="dpt-s">{role==='owner'?t.owner:t.pm} · {s.ps.length} {t.props}</div></div><Prefs/></div>
<div className="dcov-hero"><Ring v={s.rate} size={128} stroke={11}><span style={{fontSize:28,fontWeight:900,color:'var(--text-strong)',letterSpacing:'-.02em'}}>{s.rate.toFixed(1)}%</span><span className="dov">{t.collRate}</span></Ring>
<div style={{minWidth:0}}><Overline>{t.collected}</Overline><Money v={s.collected} size={24} weight={900}/><div className="dkpi-s" style={{marginTop:6}}>{s.delta!=null&&<span style={{color:'var(--success)',fontWeight:700}}>+{s.delta.toFixed(1)}%</span>} {t.vsAug}</div></div></div>
<div className="dcov-g"><div><Overline>{t.outstanding}</Overline><Money v={s.outstanding} size={15} unit={false}/></div><div><Overline>{t.occupancy}</Overline><span className="dnum" style={{fontSize:15}}>{s.occPct.toFixed(1)}%</span></div><div><Overline>{t.vacant}</Overline><span className="dnum" style={{fontSize:15}}>{s.vacant}</span></div></div>
<div><Overline style={{marginBottom:4}}>{t.overdue}</Overline><Overdue s={s} n={3} dense/></div>
<div className="dcov-hint"><Icon name="SwapVertical" size={16}/>{t.openFull}</div></div></div>}

Object.assign(window,{Desktop,Tablet,Phone,DuoOpen,DuoPortrait,DuoCover});
