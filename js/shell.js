/* 脳研ぎ: 画面の枠組み（ホーム・トレーニング・成績・設定）とダッシュボード */
const $$=s=>[...document.querySelectorAll(s)];
const IC={
  mic:'<rect x="18" y="6" width="12" height="22" rx="6"/><path d="M11 23a13 13 0 0 0 26 0M24 36v7"/>',
  tree:'<circle cx="24" cy="10" r="4"/><circle cx="12" cy="38" r="4"/><circle cx="36" cy="38" r="4"/><path d="M24 14v8M12 22h24M12 22v12M36 22v12"/>',
  ladder:'<path d="M15 6v36M33 6v36M15 14h18M15 24h18M15 34h18"/>',
  swap:'<path d="M9 17h30m-7-7 7 7-7 7M39 31H9m7-7-7 7 7 7"/>',
  bubble:'<path d="M8 12a4 4 0 0 1 4-4h24a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4H22l-8 7v-7h-2a4 4 0 0 1-4-4z"/><path d="M15 16h18M15 23h12"/>'};
const svgI=(k,c)=>'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"'+(c?' class="'+c+'"':'')+'>'+IC[k]+'</svg>';
const FLAME='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c1 3.5 5.5 5.5 5.5 10.5a5.5 5.5 0 0 1-11 0c0-2.2 1-3.700 2.200-4.800.2 2 1.100 3 2.300 3.300C11 8.500 10.500 5.800 12 3z"/></svg>';
const SKILLS=[
  {id:'ls',name:'論理構成力',en:'Logical structuring',stage:'加工する',icon:'tree',built:false},
  {id:'as',name:'抽象度変換力',en:'Abstraction-level shifting',stage:'加工する',icon:'ladder',built:false},
  {id:'pp',name:'言い換え力',en:'Paraphrasing',stage:'加工する',icon:'swap',built:false},
  {id:'wr',name:'語想起・文産出力',en:'Word retrieval and sentence production',stage:'出す',icon:'mic',built:true},
  {id:'dc',name:'談話構成力',en:'Discourse organization',stage:'出す',icon:'bubble',built:true}];
const MODE_NAME={dc:'談話構成',check:'スキルチェック',fluency:'流暢性',nback:'N-Back連想',phrase:'即興ワンフレーズ'};
const MODE_UNIT={dc:'点',check:'点',fluency:'語',nback:'回答',phrase:'クリア'};
const WD=['日','月','火','水','木','金','土'];
const VERSION='0.4.1';

/* ---------- 集計 ---------- */
const dkey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const daysAgo=n=>{const d=new Date();d.setDate(d.getDate()-n);return d};
const fmtMin=m=>m>=1?Math.round(m)+'分':(m>0?'1分未満':'0分');
const md=k=>Number(k.slice(5,7))+'/'+Number(k.slice(8,10));
function minutesByDay(){const m={};for(const e of Log.all())m[e.d]=(m[e.d]||0)+(e.sec||0)/60;return m}
function activeDays(){const s=new Set(Object.keys(minutesByDay()));for(const k of Object.keys(load()))s.add(k);return s}
function streak(){const s=activeDays();let n=0,d=new Date();if(!s.has(dkey(d)))d.setDate(d.getDate()-1);while(s.has(dkey(d))){n++;d.setDate(d.getDate()-1)}return n}
const lastOf=a=>a[a.length-1];

/* ---------- 画面の切り替え ---------- */
const VIEWS=['home','train','stats','settings','wr','dc'];
const APPS=['wr','dc'];
let cur='home',RECO=null;
function go(name){
  if(!VIEWS.includes(name))name='home';
  if(cur==='wr'&&name!=='wr'){abort();stopListening()}
  if(cur==='dc'&&name!=='dc')dcLeave();
  cur=name;
  VIEWS.forEach(v=>{$('#v-'+v).hidden=v!==name});
  $('#tabbar').hidden=APPS.includes(name);
  $$('#tabbar button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===name?'page':'false'));
  if(name==='wr')enterApp();else if(name==='dc')dcEnter();else{RENDER[name]();window.scrollTo(0,0)}
}
function nav(name){go(name);try{if(location.hash!=='#'+name)location.hash=name}catch(e){}}
function route(){const n=(location.hash||'#home').slice(1);if(n!==cur)go(VIEWS.includes(n)?n:'home')}
function openApp(m){
  if(m)mode=m;else if(!Skill.hist('wr').length)mode='check';else if(mode==='check')mode='fluency';
  nav('wr')}
function enterApp(){
  $$('.tabs button').forEach(x=>x.setAttribute('aria-selected',x.dataset.m===mode));
  renderSetup();show('setup');engineNote();setStatus('idle');window.scrollTo(0,0)}

/* ---------- ホーム（ダッシュボード） ---------- */
function ring(tm,goal){
  const C=2*Math.PI*46,p=Math.min(1,tm/goal);
  return '<div class="sh-ring"><svg viewBox="0 0 120 120" role="img" aria-label="今日の練習 '+fmtMin(tm)+'、目標 '+goal+'分"><circle cx="60" cy="60" r="46" fill="none" stroke="var(--s2)" stroke-width="10"/>'+(p>0?'<circle cx="60" cy="60" r="46" fill="none" stroke="var(--ac)" stroke-width="10" stroke-linecap="round" stroke-dasharray="'+(C*p).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 60 60)"/>':'')+'</svg><div class="sh-ringt"><b>'+(tm>=1?Math.round(tm):(tm>0?'<1':'0'))+'</b><span>分</span></div></div>'}
function skillRow(s){
  const h=Skill.hist(s.id),l=lastOf(h),p=h[h.length-2],op=s.id==='wr'?'data-open="check"':'data-app="'+s.id+'"';
  const ico='<span class="sh-sico">'+svgI(s.icon)+'</span>';
  if(!s.built)return '<div class="sh-srow off">'+ico+'<span class="sh-sbody"><span class="sh-snm">'+s.name+'</span><span class="sh-sbar"><i style="width:0"></i></span></span><span class="sh-sval"><span class="sh-tag">準備中</span></span></div>';
  if(!l)return '<button class="sh-srow" '+op+'>'+ico+'<span class="sh-sbody"><span class="sh-snm">'+s.name+'</span><span class="sh-sbar"><i style="width:0"></i></span></span><span class="sh-sval"><span class="sh-tag on">未測定</span></span></button>';
  const lv=levelOf(l.score),d=p?l.score-p.score:null;
  return '<button class="sh-srow" '+op+'>'+ico+'<span class="sh-sbody"><span class="sh-snm">'+s.name+'</span><span class="sh-sbar"><i style="width:'+l.score+'%"></i></span></span><span class="sh-sval"><b>'+l.score+'</b><span class="sh-lv">Lv.'+lv.lv+' '+lv.name+'</span>'+(d==null?'':'<em>'+(d>0?'▲ +'+d:d<0?'▼ '+d:'± 0')+'</em>')+'</span></button>'}
function recommend(tm,goal){
  const h=Skill.hist('wr'),l=lastOf(h);
  if(!l)return{title:'まず、いまの力を測りましょう',body:'語想起・文産出力のスキルチェックを受けます（約3分）。',cta:'スキルチェックを始める',run:()=>openApp('check')};
  if(!Skill.hist('dc').length)return{title:'談話構成力を試してみましょう',body:'型と聞き手を選んで、1分で説明する練習です。',cta:'談話構成力へ',run:()=>nav('dc')};
  const days=Math.floor((Date.now()-l.ts)/864e5);
  if(days>=14)return{title:'前回の測定から'+days+'日たちました',body:'もう一度測って、変化を確かめましょう（約3分）。',cta:'スキルチェックを始める',run:()=>openApp('check')};
  if(tm<goal)return{title:'今日の練習を続けましょう',body:'目標まであと'+Math.max(1,Math.ceil(goal-tm))+'分です。',cta:'フリー練習へ',run:()=>openApp('fluency')};
  return{title:'今日の目標を達成しました',body:'余裕があれば、もう1セットどうぞ。',cta:'フリー練習へ',run:()=>openApp('fluency')}}
function renderHome(){
  const mins=minutesByDay(),t=dkey(new Date()),tm=mins[t]||0,goal=opt.goal||5,st=streak();
  const ses=Log.all().filter(e=>e.d===t).length;
  RECO=recommend(tm,goal);
  const rec=Log.all().slice(-6).reverse().map(e=>{
    const dt=new Date(e.ts),hm=String(dt.getHours()).padStart(2,'0')+':'+String(dt.getMinutes()).padStart(2,'0');
    return '<li><span class="sh-rt">'+(dt.getMonth()+1)+'/'+dt.getDate()+' '+hm+'</span><span class="sh-rn">'+esc(MODE_NAME[e.mode]||e.mode)+'</span><span class="sh-rv"><b>'+esc(e.score)+'</b>'+(MODE_UNIT[e.mode]||'')+' ・ '+fmtMin((e.sec||0)/60)+'</span></li>'}).join('');
  const d=new Date();
  $('#homeBody').innerHTML=
   '<header class="sh-head"><div><h1>脳研ぎ</h1><p class="sh-date">'+(d.getMonth()+1)+'月'+d.getDate()+'日（'+WD[d.getDay()]+'）</p></div><div class="sh-streak" aria-label="連続練習日数">'+FLAME+'<b>'+st+'</b><span>日連続</span></div></header>'+
   '<section class="sh-card sh-today"><div>'+ring(tm,goal)+'</div><div class="sh-tbody"><h2>今日の練習</h2><p class="sh-big">'+fmtMin(tm)+'<span> / 目標 '+goal+'分</span></p><p class="sh-sub">'+ses+'回のセッション'+(tm>=goal?'　目標達成':'')+'</p></div></section>'+
   '<button class="sh-reco" data-act="reco"><span class="sh-rtx"><b>'+RECO.title+'</b><span>'+RECO.body+'</span></span><span class="sh-rcta">'+RECO.cta+'</span></button>'+
   '<section><h2 class="sh-h2">スキル</h2><div class="sh-skills">'+SKILLS.map(skillRow).join('')+'</div></section>'+
   '<section><h2 class="sh-h2">最近の練習</h2>'+(rec?'<ul class="sh-recent">'+rec+'</ul>':'<p class="sh-empty">まだ練習の記録がありません。</p>')+'</section>'}

/* ---------- トレーニング ---------- */
function renderTrain(){
  const groups=['加工する','出す'];
  $('#trainBody').innerHTML='<header class="sh-head"><div><h1>トレーニング</h1><p class="sh-date">働きごとに練習します</p></div></header>'+
   groups.map(g=>'<section><h2 class="sh-h2">'+g+'</h2><div class="sh-grid">'+SKILLS.filter(s=>s.stage===g).map(s=>{
     const l=lastOf(Skill.hist(s.id)),lv=l?levelOf(l.score):null;
     const inner='<span class="sh-ico">'+svgI(s.icon)+'</span><span class="sh-nm">'+s.name+'</span><span class="sh-en">'+s.en+'</span><span class="sh-st">'+(s.built?(lv?'Lv.'+lv.lv+' '+lv.name:'未測定'):'準備中')+'</span>';
     return s.built?'<button class="sh-app on" '+(s.id==='wr'?'data-open=""':'data-app="'+s.id+'"')+'>'+inner+'</button>':'<div class="sh-app off">'+inner+'</div>'}).join('')+'</div></section>').join('')}

/* ---------- 成績 ---------- */
function polyPts(vals,pt,R0){return vals.map((v,i)=>pt(i,R0*v/100).map(x=>x.toFixed(1)).join(',')).join(' ')}
function radarSVG(items){
  const W=400,H=340,cx=200,cy=165,R0=96,n=items.length;
  const ang=i=>-Math.PI/2+i*2*Math.PI/n,pt=(i,r)=>[cx+r*Math.cos(ang(i)),cy+r*Math.sin(ang(i))];
  let g='';
  [25,50,75,100].forEach(p=>{g+='<polygon points="'+polyPts(items.map(()=>p),pt,R0)+'" fill="none" stroke="var(--ln)" stroke-width="1"/>'});
  items.forEach((_,i)=>{const[x,y]=pt(i,R0);g+='<line x1="'+cx+'" y1="'+cy+'" x2="'+x.toFixed(1)+'" y2="'+y.toFixed(1)+'" stroke="var(--ln)"/>'});
  const hasB=items.some(i=>i.b!=null);
  if(hasB)g+='<polygon points="'+polyPts(items.map(i=>i.b||0),pt,R0)+'" fill="none" stroke="var(--dim)" stroke-width="2" stroke-dasharray="5 4"/>';
  g+='<polygon points="'+polyPts(items.map(i=>i.v||0),pt,R0)+'" fill="rgba(255,122,89,.22)" stroke="var(--ac)" stroke-width="2.5" stroke-linejoin="round"/>';
  items.forEach((it,i)=>{
    if(it.v!=null){const[x,y]=pt(i,R0*it.v/100);g+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="5" fill="var(--ac)" stroke="var(--s1)" stroke-width="2"/><circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="16" fill="transparent" data-tip="'+esc(it.name+'：'+it.v+'点')+'"/>'}
    const[lx,ly]=pt(i,R0+16),c=Math.cos(ang(i)),s=Math.sin(ang(i));
    g+='<text x="'+lx.toFixed(1)+'" y="'+ly.toFixed(1)+'" text-anchor="'+(c>.3?'start':c<-.3?'end':'middle')+'" dy="'+(s>.3?'1em':s<-.3?'-.25em':'.35em')+'" font-size="14.5" font-weight="700" fill="'+(it.v!=null?'var(--ink)':'var(--dim)')+'">'+esc(it.name)+'</text>'});
  return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="スキルのレーダーチャート">'+g+'</svg>'}
function trendSVG(h){
  const W=400,H=230,L=38,Rm=18,T=26,B=34,pw=W-L-Rm,ph=H-T-B,n=h.length;
  const X=i=>L+(n===1?pw/2:pw*i/(n-1)),Y=v=>T+ph*(1-v/100);
  let g='';
  [0,20,40,60,80,100].forEach(v=>{g+='<line x1="'+L+'" x2="'+(W-Rm)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="var(--ln)" stroke-width="1"/><text x="'+(L-8)+'" y="'+Y(v)+'" dy=".35em" text-anchor="end" font-size="13" fill="var(--dim)">'+v+'</text>'});
  if(n>1)g+='<polyline points="'+h.map((x,i)=>X(i).toFixed(1)+','+Y(x.score).toFixed(1)).join(' ')+'" fill="none" stroke="var(--ac)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
  h.forEach((x,i)=>{const cx=X(i).toFixed(1),cy=Y(x.score).toFixed(1);
    g+='<circle cx="'+cx+'" cy="'+cy+'" r="5" fill="var(--ac)" stroke="var(--s1)" stroke-width="2"/><circle cx="'+cx+'" cy="'+cy+'" r="16" fill="transparent" data-tip="'+esc(md(x.d)+'　'+x.score+'点（Lv.'+x.lv+'）')+'"/>'});
  const li=n-1;g+='<text x="'+X(li).toFixed(1)+'" y="'+(Y(h[li].score)-12).toFixed(1)+'" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)">'+h[li].score+'</text>';
  const xs=n===1?[0]:n<5?[0,n-1]:[0,Math.floor((n-1)/2),n-1];
  xs.forEach(i=>{g+='<text x="'+X(i).toFixed(1)+'" y="'+(H-10)+'" text-anchor="middle" font-size="13" fill="var(--dim)">'+md(h[i].d)+'</text>'});
  return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="スキルスコアの推移">'+g+'</svg>'}
function weekSVG(days,goal){
  const W=400,H=210,L=10,Rm=10,T=26,B=32,n=days.length,step=(W-L-Rm)/n,bw=28,mx=Math.max(goal,...days.map(d=>d.v),1)*1.15,Y=v=>T+(H-T-B)*(1-v/mx);
  const top=days.reduce((a,d,i)=>d.v>days[a].v?i:a,0);
  let g='<line x1="'+L+'" x2="'+(W-Rm)+'" y1="'+Y(0)+'" y2="'+Y(0)+'" stroke="var(--ln)"/><line x1="'+L+'" x2="'+(W-Rm)+'" y1="'+Y(goal).toFixed(1)+'" y2="'+Y(goal).toFixed(1)+'" stroke="var(--dim)" stroke-dasharray="5 4"/>';
  days.forEach((d,i)=>{const x=L+step*i+(step-bw)/2,y=Y(d.v),h=Math.max(d.v>0?3:0,Y(0)-y),last=i===n-1;
    if(h>0)g+='<path d="M'+x.toFixed(1)+' '+Y(0)+'v-'+Math.max(0,h-4).toFixed(1)+'q0 -4 4 -4h'+(bw-8)+'q4 0 4 4v'+Math.max(0,h-4).toFixed(1)+'z" fill="var(--ac)" opacity="'+(last?1:.55)+'"/>';
    g+='<rect x="'+(x-6).toFixed(1)+'" y="'+T+'" width="'+(bw+12)+'" height="'+(H-T-B)+'" fill="transparent" data-tip="'+esc(md(d.k)+'（'+WD[d.wd]+'）　'+fmtMin(d.v))+'"/>';
    if((i===top&&d.v>0)||(last&&d.v>0))g+='<text x="'+(x+bw/2).toFixed(1)+'" y="'+(y-6).toFixed(1)+'" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">'+fmtMin(d.v)+'</text>';
    g+='<text x="'+(x+bw/2).toFixed(1)+'" y="'+(H-10)+'" text-anchor="middle" font-size="13" fill="'+(last?'var(--ink)':'var(--dim)')+'">'+(last?'今日':WD[d.wd])+'</text>'});
  return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="直近7日の練習時間">'+g+'</svg>'}
function heatHTML(mins){
  const t=new Date(),off=(t.getDay()+6)%7,start=daysAgo(off+28);
  let h='<div class="sh-heat">'+['月','火','水','木','金','土','日'].map(x=>'<span class="sh-hw">'+x+'</span>').join('');
  for(let i=0;i<35;i++){const d=new Date(start);d.setDate(start.getDate()+i);const k=dkey(d);
    if(d>t){h+='<span class="sh-hc none"></span>';continue}
    const v=mins[k]||0,lv=v<=0?0:v<3?1:v<8?2:3;
    h+='<span class="sh-hc l'+lv+(k===dkey(t)?' today':'')+'" data-tip="'+esc(md(k)+'　'+fmtMin(v))+'"></span>'}
  return h+'</div>'}
function dcTrendCard(){
  const h=Skill.hist('dc');
  if(!h.length)return '<section class="sh-card"><h2 class="sh-h2 in">談話構成力のスコア推移</h2><p class="sh-empty">談話構成力の練習でClaudeの評価を受けると、ここに推移が表示されます。</p></section>';
  const rows=h.slice().reverse().slice(0,10),names={order:'順序',connect:'つなぎ',structure:'型',audience:'聞き手',focus:'脱線'};
  const avg={};for(const k of Object.keys(names)){const v=h.slice(-5).map(e=>e.g&&e.g[k]).filter(x=>x!=null);avg[k]=v.length?v.reduce((a,b)=>a+b,0)/v.length:null}
  const weak=Object.keys(names).filter(k=>avg[k]!=null).sort((a,b)=>avg[a]-avg[b])[0];
  return '<section class="sh-card"><h2 class="sh-h2 in">談話構成力のスコア推移</h2>'+trendSVG(h.slice(-12))+
   (weak?'<p class="sh-cap">直近5回でいちばん弱い観点：'+names[weak]+'（平均 '+avg[weak].toFixed(1)+' / 2）</p>':'')+
   '<details class="sh-det"><summary>表で見る</summary><div class="scroll"><table><thead><tr><th>日付</th><th>スコア</th><th>型・聞き手</th><th>お題</th></tr></thead><tbody>'+rows.map(c=>'<tr><td>'+esc(c.d)+'</td><td>'+c.score+'</td><td>'+esc(c.form||'')+'</td><td>'+esc(c.topic||'')+'</td></tr>').join('')+'</tbody></table></div></details></section>'}
function renderStats(){
  const mins=minutesByDay(),log=Log.all(),total=Object.values(mins).reduce((a,b)=>a+b,0),days=activeDays().size;
  const wrh=Skill.hist('wr'),first=wrh[0],lastc=lastOf(wrh);
  const items=SKILLS.map(s=>{const h=Skill.hist(s.id);return{name:s.name,v:h.length?lastOf(h).score:null,b:h.length>1?h[0].score:null}});
  const week=[];for(let i=6;i>=0;i--){const d=daysAgo(i),k=dkey(d);week.push({k,wd:d.getDay(),v:mins[k]||0})}
  const goal=opt.goal||5;
  const bests={};const bd=load();for(const k of Object.keys(bd))for(const m of Object.keys(bd[k])){const x=bd[k][m];if(!bests[m]||x.score>bests[m].score)bests[m]={score:x.score,d:k,rt:x.rt}}
  const checks=wrh.slice().reverse().slice(0,10);
  $('#statsBody').innerHTML=
   '<header class="sh-head"><div><h1>成績</h1><p class="sh-date">スキルと練習量の推移</p></div></header>'+
   '<section class="sh-tiles"><div><b>'+fmtMin(total)+'</b><span>累計の練習時間</span></div><div><b>'+days+'日</b><span>練習した日</span></div><div><b>'+(wrh.length+Skill.hist('dc').length)+'回</b><span>スキルの測定</span></div></section>'+
   '<section class="sh-card"><h2 class="sh-h2 in">スキルのバランス</h2>'+(items.filter(i=>i.v!=null).length>=3?radarSVG(items):'<p class="sh-empty">3つ以上の働きを測ると、ここにレーダーチャートが表示されます。いま測れるのは「語想起・文産出力」と「談話構成力」です。</p>')+
   '<div class="sh-legend"><span><i class="a"></i>最新'+(items.some(i=>i.b!=null)?'':'')+'</span>'+(items.some(i=>i.b!=null)?'<span><i class="b"></i>初回</span>':'')+'<span class="sh-lnote">灰色の名前は、未測定または準備中の働きです</span></div></section>'+
   '<section class="sh-card"><h2 class="sh-h2 in">語想起・文産出力のスコア推移</h2>'+(wrh.length?trendSVG(wrh.slice(-12)):'<p class="sh-empty">スキルチェックを受けると、ここに推移が表示されます。</p>')+
   (wrh.length>1?'<p class="sh-cap">初回 '+first.score+'点 → 最新 '+lastc.score+'点（'+(lastc.score-first.score>=0?'+':'')+(lastc.score-first.score)+'点）</p>':(wrh.length?'<p class="sh-cap">2回以上測ると、変化の線が引かれます。</p>':''))+
   '<p class="sh-cap">目安：Lv.1 = 0〜19点、Lv.2 = 20〜39点、Lv.3 = 40〜59点、Lv.4 = 60〜79点、Lv.5 = 80点以上。暫定の尺度で、診断や他人との比較のための基準ではありません。</p>'+
   (wrh.length?'<details class="sh-det"><summary>表で見る</summary><div class="scroll"><table><thead><tr><th>日付</th><th>スコア</th><th>レベル</th><th>課題</th><th>判定</th></tr></thead><tbody>'+checks.map(c=>'<tr><td>'+esc(c.d)+'</td><td>'+c.score+'</td><td>Lv.'+c.lv+'</td><td>'+esc(c.form||'')+'</td><td>'+(c.ai?'AI':'簡易')+'</td></tr>').join('')+'</tbody></table></div></details>':'')+'</section>'+
   dcTrendCard()+
   '<section class="sh-card"><h2 class="sh-h2 in">直近7日の練習時間</h2>'+weekSVG(week,goal)+'<p class="sh-cap">点線は1日の目標（'+goal+'分）です。</p><details class="sh-det"><summary>表で見る</summary><div class="scroll"><table><thead><tr><th>日付</th><th>練習時間</th></tr></thead><tbody>'+week.slice().reverse().map(d=>'<tr><td>'+md(d.k)+'（'+WD[d.wd]+'）</td><td>'+fmtMin(d.v)+'</td></tr>').join('')+'</tbody></table></div></details></section>'+
   '<section class="sh-card"><h2 class="sh-h2 in">練習した日（直近5週間）</h2>'+heatHTML(mins)+'<p class="sh-cap">濃いほど、その日の練習時間が長い日です。</p></section>'+
   '<section class="sh-card"><h2 class="sh-h2 in">フリー練習のベスト</h2>'+(Object.keys(bests).length?'<ul class="sh-recent">'+Object.keys(bests).map(m=>'<li><span class="sh-rn">'+esc(MODE_NAME[m]||m)+'</span><span class="sh-rv"><b>'+bests[m].score+'</b>'+(MODE_UNIT[m]||'')+' ・ '+md(bests[m].d)+'</span></li>').join('')+'</ul>':'<p class="sh-empty">フリー練習の記録がまだありません。</p>')+'</section>'}

/* ---------- 設定 ---------- */
const SET=[
  {k:'goal',label:'1日の目標',vals:[[3,'3分'],[5,'5分'],[10,'10分'],[15,'15分']]},
  {k:'muted',label:'効果音',vals:[[false,'オン'],[true,'オフ']]},
  {k:'tts',label:'N-Backの読み上げ',vals:[[true,'オン'],[false,'オフ']]},
  {k:'sem',label:'判定の方法',vals:[[true,'Claudeで厳密判定'],[false,'簡易判定']]}];
function renderSettings(){
  $('#setBody').innerHTML='<header class="sh-head"><div><h1>設定</h1><p class="sh-date">脳研ぎ v'+VERSION+'</p></div></header>'+
   '<section class="sh-card">'+SET.map(s=>'<div class="opt sh-opt"><span>'+s.label+'</span><div class="seg">'+s.vals.map(([v,t])=>'<button data-set="'+s.k+'" data-v="'+v+'" aria-pressed="'+(opt[s.k]===v)+'">'+t+'</button>').join('')+'</div></div>').join('')+
   '<p class="sh-cap">Claudeでの判定は、'+(SAMPLE?'この環境で使えます。':'この環境では使えないため、簡易判定になります。')+'使うと、Claudeの使用量を少し消費します。</p></section>'+
   '<section class="sh-card"><h2 class="sh-h2 in">データ</h2><p class="sh-cap" id="syncMsg" role="status">'+SYNC_MSG[Sync.state]+'</p><div class="sh-btns"><button class="sh-btn" data-act="export">記録をコピーする</button><button class="sh-btn danger" data-act="wipe">記録をすべて削除する</button></div><div id="dataMsg" class="sh-msg" role="status"></div><textarea id="dataOut" class="sh-out" readonly hidden aria-label="書き出したデータ"></textarea></section>'+
   '<section class="sh-card"><h2 class="sh-h2 in">このアプリについて</h2><p class="sh-cap">言葉を使った思考の働きを練習する「脳研ぎ」です。スキルチェックのスコアは暫定の尺度で、診断や他人との比較のための基準ではありません。</p></section>'}
function exportData(){
  const text=JSON.stringify({exportedAt:new Date().toISOString(),log:Log.all(),skill:Skill.all(),dailyBests:load(),settings:opt},null,1);
  const o=$('#dataOut');o.hidden=false;o.value=text;
  const ok=()=>{$('#dataMsg').textContent='コピーしました。'},ng=()=>{$('#dataMsg').textContent='コピーできませんでした。下の欄から手動でコピーしてください。';o.focus();o.select()};
  try{navigator.clipboard.writeText(text).then(ok).catch(ng)}catch(e){ng()}}
function wipeAsk(){
  $('#dataMsg').innerHTML='練習の記録とスキルの履歴が、ほかの端末の分も含めてすべて消えます。元に戻せません。<div class="sh-btns"><button class="sh-btn danger" data-act="wipe2">削除する</button><button class="sh-btn" data-act="cancel">やめる</button></div>'}
function wipeDo(){
  const wait=Sync.state==='offline'||Sync.state==='wait';Sync.wipe();Rev.clear();renderSettings();
  $('#dataMsg').textContent=wait?'この端末の記録を削除しました。オンラインの記録は、次につながったときに削除します。':'記録を削除しました。'}
/* 同期の状態が変わったとき。ほかの端末の記録が届いたら、表示中の画面を描き直す */
function onSync(changed){
  const m=$('#syncMsg');if(m)m.textContent=SYNC_MSG[Sync.state];
  if(changed&&['home','train','stats'].includes(cur))RENDER[cur]()}

/* ---------- ツールチップ ---------- */
const tip=$('#tip');
function showTip(el){const t=el.getAttribute('data-tip');if(!t)return;tip.textContent=t;tip.hidden=false;const r=el.getBoundingClientRect(),w=tip.offsetWidth;tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';tip.style.top=Math.max(8,r.top-tip.offsetHeight-8)+'px'}
let tipT=0;
document.addEventListener('pointerover',e=>{const el=e.target.closest&&e.target.closest('[data-tip]');if(el)showTip(el)});
document.addEventListener('pointerout',e=>{if(e.target.closest&&e.target.closest('[data-tip]')&&e.pointerType!=='touch')tip.hidden=true});
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-tip]');if(el){showTip(el);clearTimeout(tipT);tipT=setTimeout(()=>{tip.hidden=true},2200)}else tip.hidden=true});

/* ---------- イベント ---------- */
const RENDER={home:renderHome,train:renderTrain,stats:renderStats,settings:renderSettings};
$('#tabbar').addEventListener('click',e=>{const b=e.target.closest('button[data-v]');if(b){ac();nav(b.dataset.v)}});
$('#homeBody').addEventListener('click',e=>{
  if(e.target.closest('[data-act="reco"]')){ac();RECO&&RECO.run();return}
  const ap=e.target.closest('[data-app]');if(ap){ac();nav(ap.dataset.app);return}
  const o=e.target.closest('[data-open]');if(o){ac();openApp(o.dataset.open||undefined)}});
$('#trainBody').addEventListener('click',e=>{const ap=e.target.closest('[data-app]');if(ap){ac();nav(ap.dataset.app);return}const o=e.target.closest('[data-open]');if(o){ac();openApp(o.dataset.open||undefined)}});
$('#setBody').addEventListener('click',e=>{
  const b=e.target.closest('button[data-set]');
  if(b){const k=b.dataset.set,raw=b.dataset.v,v=raw==='true'?true:raw==='false'?false:Number(raw);opt[k]=v;if(k==='muted')setMuted(v);else saveOpt();renderSettings();return}
  const a=e.target.closest('[data-act]');if(!a)return;
  const act=a.dataset.act;if(act==='export')exportData();else if(act==='wipe')wipeAsk();else if(act==='wipe2')wipeDo();else if(act==='cancel')$('#dataMsg').textContent=''});
$('#appBack').onclick=()=>nav('train');
$('#ckHome').onclick=()=>nav('home');
$('#ckAgain').onclick=()=>{renderSetup();show('setup')};
window.addEventListener('hashchange',route);

route();
if(cur==='home')renderHome();
Sync.start();
