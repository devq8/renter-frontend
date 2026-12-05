(function(){
const P=[
{id:'p1',en:'Salmiya Tower',ar:'برج السالمية',areaEn:'Salmiya',areaAr:'السالمية',type:'res',units:48,occ:45,rent:380,rate:.962,aging:[2280,760,380,0],own:'o1',occT:[44,44,45,43,44,45,45,46,45,44,45,45]},
{id:'p2',en:'Hawalli Plaza',ar:'هوالي بلازا',areaEn:'Hawalli',areaAr:'حولي',type:'com',units:24,occ:21,rent:950,rate:.905,aging:[3800,1900,950,950],own:'o1',occT:[22,22,22,21,21,22,22,21,21,21,20,21]},
{id:'p3',en:'Jabriya Residence',ar:'سكن الجابرية',areaEn:'Jabriya',areaAr:'الجابرية',type:'res',units:32,occ:31,rent:420,rate:.984,aging:[840,420,0,0],own:'o1',occT:[30,30,31,31,31,30,31,31,32,31,31,31]},
{id:'p4',en:'Fintas Mixed-Use',ar:'مجمع الفنطاس',areaEn:'Fintas',areaAr:'الفنطاس',type:'mix',units:36,occ:30,rent:520,rate:.89,aging:[3120,1560,1040,520],own:'o2',occT:[33,33,32,32,31,31,30,30,31,30,30,30]},
{id:'p5',en:'Mangaf Complex',ar:'مجمع المنقف',areaEn:'Mangaf',areaAr:'المنقف',type:'res',units:60,occ:54,rent:310,rate:.94,aging:[3100,1240,620,310],own:'o1',occT:[52,53,53,54,52,53,54,55,54,53,54,54]},
{id:'p6',en:'Sharq Offices',ar:'مكاتب شرق',areaEn:'Sharq',areaAr:'شرق',type:'com',units:18,occ:17,rent:1400,rate:.97,aging:[2800,1400,0,0],own:'o2',occT:[16,16,17,17,17,17,16,16,17,17,17,17]}];
P.forEach(p=>{p.billed=p.occ*p.rent;p.collected=Math.round(p.billed*p.rate);p.outstanding=p.aging.reduce((a,b)=>a+b,0);p.vacant=p.units-p.occ;p.vacLoss=p.vacant*p.rent;p.dso=Math.round(6+(1-p.rate)*120)});
const OWNERS={o1:{en:'Al-Mutairi Holding',ar:'شركة المطيري القابضة'},o2:{en:'Al-Khaled Real Estate',ar:'الخالد العقارية'}};
const MONTHS={en:['Oct','Nov','Dec','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep'],ar:['أكت','نوف','ديس','ينا','فبر','مار','أبر','ماي','يون','يول','أغس','سبت']};
const MF=[.93,.95,.9,.97,.96,.92,.95,.97,.94,.9,.93,1];
const RF=[.94,.95,.91,.96,.95,.93,.94,.96,.95,.92,.93,1];
const PAY=[
{en:'Fahad Al-Ajmi',ar:'فهد العجمي',unit:'A-1204',p:'p1',amt:380,mEn:'KNET',mAr:'كي نت',tEn:'Today, 10:42',tAr:'اليوم، 10:42'},
{en:'Noor Trading Co.',ar:'شركة نور التجارية',unit:'S-03',p:'p6',amt:1400,mEn:'Bank transfer',mAr:'تحويل بنكي',tEn:'Today, 09:15',tAr:'اليوم، 09:15'},
{en:'Mariam Al-Shatti',ar:'مريم الشطي',unit:'B-207',p:'p5',amt:310,mEn:'KNET',mAr:'كي نت',tEn:'Today, 08:03',tAr:'اليوم، 08:03'},
{en:'Yousef Behbehani',ar:'يوسف بهبهاني',unit:'J-11',p:'p3',amt:420,mEn:'KNET',mAr:'كي نت',tEn:'Yesterday, 21:30',tAr:'أمس، 21:30'},
{en:'Al-Salem Pharmacy',ar:'صيدلية السالم',unit:'G-02',p:'p2',amt:950,mEn:'Cheque',mAr:'شيك',tEn:'Yesterday, 13:12',tAr:'أمس، 13:12'},
{en:'Hessa Al-Rashidi',ar:'حصة الرشيدي',unit:'F-305',p:'p4',amt:520,mEn:'KNET',mAr:'كي نت',tEn:'Yesterday, 11:48',tAr:'أمس، 11:48'},
{en:'Abdullah Al-Enezi',ar:'عبدالله العنزي',unit:'A-0810',p:'p1',amt:380,mEn:'KNET',mAr:'كي نت',tEn:'1 Oct, 18:20',tAr:'1 أكتوبر، 18:20'}];
const OVD=[
{en:'Gulf Lines Logistics',ar:'خطوط الخليج للنقل',unit:'G-05',p:'p2',amt:2850,days:94},
{en:'Khaled Al-Fadhli',ar:'خالد الفضلي',unit:'F-112',p:'p4',amt:1560,days:67},
{en:'Sara Al-Hajri',ar:'سارة الهاجري',unit:'B-014',p:'p5',amt:930,days:72},
{en:'Bader Al-Otaibi',ar:'بدر العتيبي',unit:'A-0503',p:'p1',amt:760,days:41},
{en:'Delta Consulting',ar:'دلتا للاستشارات',unit:'S-09',p:'p6',amt:1400,days:33},
{en:'Ahmad Dashti',ar:'أحمد دشتي',unit:'F-208',p:'p4',amt:1040,days:38}];
const T={
en:{dash:'Dashboard',props:'Properties',tenants:'Tenants',invoices:'Invoices',payments:'Payments',reports:'Reports',overview:'Portfolio overview',owner:'Owner',pm:'Property manager',period:'September 2026',asOf:'Updated 2 Oct 2026, 10:45',allProps:'All properties',
collected:'Collected',collRate:'Collection rate',target:'Target',outstanding:'Outstanding receivables',occupancy:'Occupancy',vacLoss:'Vacancy loss',netOwner:'Net to owner',payables:'Owner payables',ownersN:'owners',dso:'Avg. days to collect',days:'days',vsAug:'vs Aug',units:'units',vacant:'vacant',occupied:'occupied',over30:'over 30 days',perMonth:'per month',afterFee:'after 5% management fee',
monthly:'Monthly collections',monthlySub:'Billed vs collected, last 12 months',billed:'Billed',aging:'Receivables aging',agingSub:'Outstanding by days past due',b1:'0–30 days',b2:'31–60 days',b3:'61–90 days',b4:'90+ days',
occTrend:'Occupancy trend',occSub:'Occupied units, last 12 months',vacNow:'Vacant now',latest:'Latest rent collections',viewAll:'View all',overdue:'Overdue tenants',overdueSub:'Sorted by amount',daysOver:'days overdue',
propOverview:'Property overview',property:'Property',type:'Type',res:'Residential',com:'Commercial',mix:'Mixed-use',ownerCol:'Owner',showing:'Showing',of:'of',
lang:'العربية',theme:'Theme',light:'Light',dark:'Dark',home:'Home',more:'More',openFull:'Unfold to see the full dashboard',today:'Today',remind:'Send reminder',onTrack:'On track',below:'Below target',atRisk:'At risk',status:'Status',scope:'Scope',search:'Search tenant, unit, invoice',noPay:'No payments received yet',lastMonth:'August 2026',rentColl:'Rent collection',ofIssued:'of',vsPrev:'vs Aug',pts:'pts',noPaySub:'Rent for October was issued on 1 Oct. Payments will appear here as tenants pay.',pending:'Pending',vsSep:'vs Sep',sep:'Sep',kd:'KD',vsTarget:'vs 95% target'},
ar:{dash:'لوحة التحكم',props:'العقارات',tenants:'المستأجرون',invoices:'الفواتير',payments:'المدفوعات',reports:'التقارير',overview:'نظرة عامة على المحفظة',owner:'المالك',pm:'مدير العقار',period:'سبتمبر 2026',asOf:'آخر تحديث 2 أكتوبر 2026، 10:45',allProps:'كل العقارات',
collected:'المحصّل',collRate:'نسبة التحصيل',target:'المستهدف',outstanding:'الذمم المستحقة',occupancy:'نسبة الإشغال',vacLoss:'خسارة الشواغر',netOwner:'صافي المالك',payables:'مستحقات الملاك',ownersN:'ملاك',dso:'متوسط أيام التحصيل',days:'يوم',vsAug:'مقارنة بأغسطس',units:'وحدة',vacant:'شاغرة',occupied:'مشغولة',over30:'أكثر من 30 يوماً',perMonth:'شهرياً',afterFee:'بعد رسوم إدارة 5%',
monthly:'التحصيل الشهري',monthlySub:'المفوتر مقابل المحصّل، آخر 12 شهراً',billed:'المفوتر',aging:'أعمار الذمم',agingSub:'المستحق حسب أيام التأخير',b1:'0–30 يوماً',b2:'31–60 يوماً',b3:'61–90 يوماً',b4:'+90 يوماً',
occTrend:'اتجاه الإشغال',occSub:'الوحدات المشغولة، آخر 12 شهراً',vacNow:'الشواغر حالياً',latest:'آخر تحصيلات الإيجار',viewAll:'عرض الكل',overdue:'المستأجرون المتأخرون',overdueSub:'حسب المبلغ',daysOver:'يوم تأخير',
propOverview:'ملخص العقارات',property:'العقار',type:'النوع',res:'سكني',com:'تجاري',mix:'متعدد الاستخدام',ownerCol:'المالك',showing:'عرض',of:'من',
lang:'English',theme:'المظهر',light:'فاتح',dark:'داكن',home:'الرئيسية',more:'المزيد',openFull:'افتح الجهاز لعرض لوحة التحكم كاملة',today:'اليوم',remind:'إرسال تذكير',onTrack:'ضمن المستهدف',below:'دون المستهدف',atRisk:'معرّض للخطر',status:'الحالة',scope:'النطاق',search:'ابحث عن مستأجر، وحدة، فاتورة',noPay:'لم يتم استلام أي دفعات بعد',lastMonth:'أغسطس 2026',rentColl:'تحصيل الإيجارات',ofIssued:'من أصل',vsPrev:'مقارنة بأغسطس',pts:'نقطة',noPaySub:'صدرت فواتير إيجار أكتوبر في 1 أكتوبر. ستظهر الدفعات هنا عند السداد.',pending:'قيد الانتظار',vsSep:'مقارنة بسبتمبر',sep:'سبت',kd:'د.ك',vsTarget:'مقابل مستهدف 95%'}};
function startP(p){const a=p.aging;return {...p,collected:0,rate:0,pending:true,aging:[p.billed,a[0],a[1],a[2]+a[3]],outstanding:p.billed+a[0]+a[1]+a[2]+a[3],occT:[...p.occT.slice(1),p.occ]}}
function scope(role,pid,phase){const st=phase==='start';let ps=role==='owner'?P.filter(p=>p.own==='o1'):P;if(pid)ps=ps.filter(p=>p.id===pid);const baseColl=ps.reduce((x,p)=>x+p.collected,0);const baseRate=baseColl/ps.reduce((x,p)=>x+p.billed,0);if(st)ps=ps.map(startP);if(pid)ps=ps.filter(p=>p.id===pid);const ids=ps.map(p=>p.id);
const s=k=>ps.reduce((a,p)=>a+p[k],0);const billed=s('billed'),collected=s('collected'),units=s('units'),occ=s('occ');
const aging=[0,1,2,3].map(i=>ps.reduce((a,p)=>a+p.aging[i],0));
const hist=MF.map((f,i)=>{const b=Math.round(billed*(.96+i*.004)*f/ (i===11?f:1));return {b:i===11?billed:Math.round(billed*(.955+i*.0035)),c:i===11?baseColl:Math.round(billed*(.955+i*.0035)*RF[i]*baseRate)}});
const occT=Array.from({length:12},(_,i)=>ps.reduce((a,p)=>a+p.occT[i],0));
if(st){hist.shift();hist.push({b:billed,c:0})}
const prevC=hist[10].c;
return {ps,ids,billed,collected,units,occ,vacant:units-occ,occPct:occ/units*100,rate:collected/billed*100,outstanding:aging.reduce((a,b)=>a+b,0),over30:aging[1]+aging[2]+aging[3],aging,hist,occT,vacLoss:s('vacLoss'),net:collected*.95,dso:Math.round(ps.reduce((a,p)=>a+p.dso*p.billed,0)/billed),delta:st?null:(collected-prevC)/prevC*100,start:st,prevColl:prevC,prevRate:hist[10].c/hist[10].b*100,
months:lang=>st?[...MONTHS[lang].slice(1),MONTHS[lang][0]]:MONTHS[lang],
pay:st?[]:PAY.filter(x=>ids.includes(x.p)),ovd:OVD.filter(x=>ids.includes(x.p)).sort((a,b)=>b.amt-a.amt)}}
const fmt=(n,d=3)=>Number(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const PHASE={start:{en:{period:'October 2026',asOf:'Updated 1 Oct 2026, 08:00',sep:'Oct',vsAug:'No payments yet',lastMonth:'September 2026',vsPrev:'vs Sep'},ar:{period:'أكتوبر 2026',asOf:'آخر تحديث 1 أكتوبر 2026، 08:00',sep:'أكت',vsAug:'لا دفعات بعد',lastMonth:'سبتمبر 2026',vsPrev:'مقارنة بسبتمبر'}}};
window.WD={PHASE,P,OWNERS,MONTHS,T,scope,fmt};
})();
