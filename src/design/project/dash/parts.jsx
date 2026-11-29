const {Card,Badge,Table,Tabs,ProgressBar,Icon,IconButton,Button,Avatar,Logo}=window.WarbaDesignSystem_e413fa;
const DashCtx=React.createContext(null);
const useD=()=>React.useContext(DashCtx);
function useW(){const r=React.useRef(null);const[w,setW]=React.useState(0);React.useLayoutEffect(()=>{if(!r.current)return;setW(r.current.getBoundingClientRect().width);const o=new ResizeObserver(e=>setW(e[0].contentRect.width));o.observe(r.current);return()=>o.disconnect()},[]);return[r,w]}
const pn=(p,lang)=>lang==='ar'?p.ar:p.en;
const PB=id=>WD.P.find(p=>p.id===id);
const tone=(r,pend)=>pend?'neutral':r>=95?'success':r>=90?'warning':'danger';
const toneLabel=(r,t)=>r>=95?t.onTrack:r>=90?t.below:t.atRisk;

function Money({v,size=15,weight=700,unit=true,muted}){const {t}=useD();const s=WD.fmt(v);const [i,d]=s.split('.');
return <span className="dm" style={{fontSize:size,fontWeight:weight,color:muted?'var(--text-muted)':'var(--text-strong)'}}>{i}<span style={{fontSize:'.62em',fontWeight:500,color:'var(--text-muted)'}}>.{d}</span>{unit&&<span style={{fontSize:Math.max(11,size*.42),fontWeight:500,color:'var(--text-muted)',marginInlineStart:4}}>{t.kd}</span>}</span>}

function Overline({children,style}){return <div className="dov" style={style}>{children}</div>}

function SectionHead({title,sub,action}){return <div className="dsh"><div><div className="dsh-t">{title}</div>{sub&&<div className="dsh-s">{sub}</div>}</div>{action}</div>}

function Kpi({icon,label,children,sub,delta,progress,progressTone,compact,inverse}){
return <div className={'dkpi'+(compact?' c':'')+(inverse?' inv':'')}>
<div className="dkpi-h"><Overline style={inverse?{color:'var(--camel-60)'}:null}>{label}</Overline>{icon&&!compact&&<span className="dkpi-i"><Icon name={icon} size={18}/></span>}</div>
<div className="dkpi-v">{children}</div>
{progress!=null&&<ProgressBar value={progress} tone={progressTone||'accent'} height={6}/>}
{(sub||delta!=null)&&<div className="dkpi-s">{delta!=null&&<span style={{color:delta>=0?'var(--success)':'var(--error)',display:'inline-flex',alignItems:'center',gap:2,fontWeight:700}}><Icon name={delta>=0?'ArrowUp':'ArrowDown'} size={13}/>{Math.abs(delta).toFixed(1)}%</span>}{sub&&<span>{sub}</span>}</div>}
</div>}

function Delta({v,u}){return <span style={{color:v>=0?'var(--success)':'var(--error)',display:'inline-flex',alignItems:'center',gap:2,fontWeight:700}}><Icon name={v>=0?'ArrowUp':'ArrowDown'} size={13}/>{Math.abs(v).toFixed(1)}{u}</span>}
function KpiSet({s,compact,hero}){const {t,role}=useD();const big=compact?22:28;
const items=[
<div key="c" className={'dkpi span2'+(compact?' c':'')}>
<div className="dkpi-h"><Overline>{t.rentColl} · {t.period}</Overline>{!compact&&<span className="dkpi-i"><Icon name="Receipt" size={18}/></span>}</div>
<div className="dkc-row"><div style={{minWidth:0}}><Money v={s.collected} size={big}/><div className="dkpi-s" style={{marginTop:4}}>{t.ofIssued} <b style={{color:'var(--text-strong)'}}>{WD.fmt(s.billed)}</b> {t.kd}</div></div><div className="dkc-rate"><span className="dnum" style={{fontSize:big}}>{s.rate.toFixed(1)}%</span><Overline>{t.collRate}</Overline></div></div>
<ProgressBar value={s.rate} tone={s.rate>=95?'success':'accent'} height={6}/>
<div className="dkpi-prev"><span>{t.lastMonth} · <b style={{color:'var(--text-strong)'}}>{WD.fmt(s.prevColl)}</b> · {s.prevRate.toFixed(1)}%</span><span style={{display:'inline-flex',gap:10}}>{s.delta!=null&&<Delta v={s.delta} u="%"/>}<Delta v={s.rate-s.prevRate} u={' '+t.pts}/></span></div></div>,
<Kpi key="o" icon="DocumentText" label={t.outstanding} sub={<span><b style={{color:'var(--error)'}}>{WD.fmt(s.over30)}</b> {t.kd} {t.over30}</span>} compact={compact}><Money v={s.outstanding} size={big}/></Kpi>,
<Kpi key="oc" icon="Business" label={t.occupancy} progress={s.occPct} progressTone="navy" sub={`${s.occ}/${s.units} ${t.units} · ${s.vacant} ${t.vacant}`} compact={compact}><span className="dnum" style={{fontSize:big}}>{s.occPct.toFixed(1)}%</span></Kpi>,
<Kpi key="v" icon="Flag" label={t.vacLoss} sub={t.perMonth} compact={compact}><Money v={s.vacLoss} size={big}/></Kpi>,
<Kpi key="n" icon="CheckmarkCircle" label={t.payables} sub={role==='pm'?`${new Set(s.ps.map(p=>p.own)).size} ${t.ownersN}`:null} compact={compact}><Money v={s.net} size={big}/></Kpi>];
return items}

function CollectionsChart({s,h=210,months=12}){const {lang,dir,t}=useD();const[r,w]=useW();const data=s.hist.slice(12-months);const labels=s.months(lang).slice(12-months);
const pl=40,pb=24,pt=8,W=Math.max(w,100),ih=h-pb-pt,iw=W-pl;const max=Math.max(...data.map(d=>d.b))*1.12;const gw=iw/data.length;const bw=Math.min(14,gw*.32);
const X=i=>{const x=pl+gw*i+gw/2;return dir==='rtl'?W-x+pl-0:x};const Y=v=>pt+ih-(v/max)*ih;
const ticks=[0,.33,.66,1].map(f=>max/1.12*f);
return <div><div className="dleg"><span><i style={{background:'var(--border-strong)'}}></i>{t.billed}</span><span><i style={{background:'var(--accent)'}}></i>{t.collected}</span></div>
<div ref={r} style={{width:'100%'}}>{w>0&&<svg width={W} height={h} style={{display:'block'}}>
{ticks.map((v,i)=><g key={i}><line x1={dir==='rtl'?0:pl} x2={dir==='rtl'?W-pl:W} y1={Y(v)} y2={Y(v)} stroke="var(--border-hairline)"/><text x={dir==='rtl'?W-pl+6:pl-8} y={Y(v)+4} textAnchor={dir==='rtl'?'start':'end'} className="dax">{Math.round(v/1000)}k</text></g>)}
{data.map((d,i)=>{const last=i===data.length-1;const cx=dir==='rtl'?(W-pl)-(gw*i+gw/2):X(i);return <g key={i} opacity={last?1:.85}>
<rect x={cx-bw-1} y={Y(d.b)} width={bw} height={ih+pt-Y(d.b)} rx="2" fill="var(--border-strong)"/>
<rect x={cx+1} y={Y(d.c)} width={bw} height={ih+pt-Y(d.c)} rx="2" fill={last?'var(--accent-press)':'var(--accent)'}/>
<text x={cx} y={h-6} textAnchor="middle" className="dax" style={last?{fontWeight:700,fill:'var(--text-strong)'}:null}>{labels[i]}</text></g>})}
</svg>}</div></div>}

const AG_COL=['var(--camel-40)','var(--accent)','var(--warning)','var(--error)'];
function Aging({s,compact}){const {t}=useD();const tot=s.outstanding||1;const L=[t.b1,t.b2,t.b3,t.b4];
return <div className="dag"><div className="dag-total"><Money v={s.outstanding} size={compact?20:26}/></div>
<div className="dag-bar">{s.aging.map((v,i)=>v>0&&<span key={i} style={{flex:v,background:AG_COL[i]}}></span>)}</div>
<div className="dag-rows">{s.aging.map((v,i)=><div key={i} className="dag-row"><span className="dag-k"><i style={{background:AG_COL[i]}}></i>{L[i]}</span><span className="dag-p">{Math.round(v/tot*100)}%</span><Money v={v} size={13} unit={false}/></div>)}</div></div>}

function OccChart({s,h=120}){const {lang,dir}=useD();const[r,w]=useW();const pct=s.occT.map(v=>v/s.units*100);const mn=Math.floor(Math.min(...pct)/5)*5-5,mx=100;
const W=Math.max(w,100),pt=6,pb=20,ih=h-pt-pb;const X=i=>{const x=6+(W-12)*i/11;return dir==='rtl'?W-x:x};const Y=v=>pt+ih-(v-mn)/(mx-mn)*ih;
const line=pct.map((v,i)=>`${i?'L':'M'}${X(i)},${Y(v)}`).join(' ');
const lb=s.months(lang);
return <div ref={r} style={{width:'100%'}}>{w>0&&<svg width={W} height={h} style={{display:'block'}}>
{[mn,(mn+mx)/2,mx].map((v,i)=><line key={i} x1="0" x2={W} y1={Y(v)} y2={Y(v)} stroke="var(--border-hairline)" strokeDasharray={i===2?'':'3 3'}/>)}
<path d={`${line} L${X(11)},${pt+ih} L${X(0)},${pt+ih} Z`} fill="var(--accent-soft)"/>
<path d={line} fill="none" stroke="var(--accent)" strokeWidth="2"/>
<circle cx={X(11)} cy={Y(pct[11])} r="4" fill="var(--accent)" stroke="var(--surface-card)" strokeWidth="2"/>
{[0,3,6,9,11].map(i=><text key={i} x={X(i)} y={h-4} textAnchor="middle" className="dax">{lb[i]}</text>)}
</svg>}</div>}

function VacancyList({s}){const {t,lang}=useD();return <div className="dvl">{s.ps.filter(p=>p.vacant>0).sort((a,b)=>b.vacant-a.vacant).map(p=><div key={p.id} className="dvl-r"><span className="dtrunc">{pn(p,lang)}</span><span className="dvl-n">{p.vacant} <span>{t.vacant}</span></span><Money v={p.vacLoss} size={12} unit={false} muted/></div>)}</div>}

function Payments({s,n=5,dense}){const {t,lang}=useD();if(!s.pay.length)return <div className="dempty"><span className="dempty-i"><Icon name="Receipt" size={20}/></span><div className="dli-t">{t.noPay}</div><div className="dli-s" style={{textWrap:'pretty'}}>{t.noPaySub}</div></div>;return <div className="dlist">{s.pay.slice(0,n).map((x,i)=><div key={i} className={'dli'+(dense?' d':'')}>
<Avatar name={x.en} size={dense?30:36}/><div className="dli-m"><div className="dli-t dtrunc">{lang==='ar'?x.ar:x.en}</div><div className="dli-s dtrunc">{pn(PB(x.p),lang)} · {x.unit} · {lang==='ar'?x.tAr:x.tEn}</div></div>
<div className="dli-e"><Money v={x.amt} size={dense?13:14}/><div className="dli-s">{lang==='ar'?x.mAr:x.mEn}</div></div></div>)}</div>}

function Overdue({s,n=5,dense}){const {t,lang}=useD();return <div className="dlist">{s.ovd.slice(0,n).map((x,i)=><div key={i} className={'dli'+(dense?' d':'')}>
<div className="dli-m"><div className="dli-t dtrunc">{lang==='ar'?x.ar:x.en}</div><div className="dli-s dtrunc">{pn(PB(x.p),lang)} · {x.unit}</div></div>
<div className="dli-e"><Money v={x.amt} size={dense?13:14}/><div style={{marginTop:3}}><Badge tone={x.days>60?'danger':'warning'} style={{fontSize:11,padding:'2px 7px'}}>{x.days} {t.daysOver}</Badge></div></div></div>)}</div>}

function PropTable({s}){const {t,lang,role,dir}=useD();const cols=[
{key:'n',header:t.property,render:p=><div style={{display:'flex',alignItems:'center',gap:10}}><span className="dthumb"><Icon name="Business" size={16}/></span><div><div style={{fontWeight:700,color:'var(--text-strong)'}}>{pn(p,lang)}</div><div style={{fontSize:12,color:'var(--text-muted)'}}>{lang==='ar'?p.areaAr:p.areaEn} · {t[p.type]}</div></div></div>},
...(role==='pm'?[{key:'o',header:t.ownerCol,render:p=><span style={{fontSize:12}}>{WD.OWNERS[p.own][lang]}</span>}]:[]),
{key:'oc',header:t.occupancy,width:150,render:p=><div style={{display:'flex',alignItems:'center',gap:8}}><ProgressBar value={p.occ/p.units*100} tone="navy" height={5} style={{width:70}}/><span className="dtab">{p.occ}/{p.units}</span></div>},
{key:'c',header:`${t.collected} · ${t.sep}`,align:'end',render:p=><Money v={p.collected} size={13} unit={false}/>},
{key:'r',header:t.collRate,align:'end',render:p=><Badge tone={tone(p.rate*100,p.pending)}>{(p.rate*100).toFixed(1)}%</Badge>},
{key:'out',header:t.outstanding,align:'end',render:p=><Money v={p.outstanding} size={13} unit={false}/>},
{key:'v',header:t.vacLoss,align:'end',render:p=><Money v={p.vacLoss} size={13} unit={false} muted/>}];
return <Table columns={cols} rows={s.ps} dense dir={dir} onRowClick={()=>{}}/>}

function PropCard({p}){const {t,lang,role}=useD();const r=p.rate*100;return <div className="dpc">
<div className="dpc-h"><span className="dthumb"><Icon name="Business" size={16}/></span><div style={{flex:1,minWidth:0}}><div className="dli-t dtrunc">{pn(p,lang)}</div><div className="dli-s dtrunc">{lang==='ar'?p.areaAr:p.areaEn} · {t[p.type]}{role==='pm'?` · ${WD.OWNERS[p.own][lang]}`:''}</div></div><Badge tone={tone(r,p.pending)}>{r.toFixed(1)}%</Badge></div>
<div className="dpc-g"><div><Overline>{t.collected}</Overline><Money v={p.collected} size={14} unit={false}/></div><div><Overline>{t.outstanding}</Overline><Money v={p.outstanding} size={14} unit={false}/></div></div>
<div style={{display:'flex',alignItems:'center',gap:8}}><ProgressBar value={p.occ/p.units*100} tone="navy" height={5}/><span className="dtab" style={{whiteSpace:'nowrap'}}>{p.occ}/{p.units} · {p.vacant} {t.vacant}</span></div></div>}

function Ring({v,size=120,stroke=10,children}){const r=(size-stroke)/2,c=2*Math.PI*r;return <div style={{position:'relative',width:size,height:size,flex:'none'}}><svg width={size} height={size} style={{transform:'rotate(-90deg)'}}><circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--fill-soft)" strokeWidth={stroke}/><circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--accent)" strokeWidth={stroke} strokeDasharray={`${c*v/100} ${c}`} strokeLinecap="round"/>
<circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--text-strong)" strokeWidth="2" strokeDasharray={`1.5 ${c}`} strokeDashoffset={-c*.95+.75}/></svg><div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}>{children}</div></div>}

function RoleSwitch(){return null}
function Prefs(){const {t,theme,setTheme,setLang}=useD();return <div style={{display:'flex',gap:4,alignItems:'center'}}>
<button className="dpill" onClick={()=>setLang(l=>l==='en'?'ar':'en')}>{t.lang}</button>
<IconButton name={theme==='dark'?'Eye':'Toggle'} label={theme==='dark'?t.light:t.dark} onClick={()=>setTheme(x=>x==='dark'?'light':'dark')}/></div>}

Object.assign(window,{DashCtx,useD,Money,Overline,SectionHead,Kpi,KpiSet,CollectionsChart,Aging,OccChart,VacancyList,Payments,Overdue,PropTable,PropCard,Ring,RoleSwitch,Prefs,pn,tone,toneLabel});
