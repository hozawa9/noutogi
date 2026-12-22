/* 脳研ぎ: 共通部分（音声入力・判定・効果音・記録の保存・練習の流れ） */
const $=s=>document.querySelector(s);
const now=()=>performance.now();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const hira=s=>s.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
const norm=s=>hira((s||'').normalize('NFKC')).replace(/[\s、。,.!?！？「」『』・…〜~]/g,'').toLowerCase();
const SMALL={'ぁ':'あ','ぃ':'い','ぅ':'う','ぇ':'え','ぉ':'お','ゃ':'や','ゅ':'ゆ','ょ':'よ','っ':'つ','ゎ':'わ'};
const isKana=c=>/[ぁ-ゖ]/.test(c);
const lastKana=r=>{r=norm(r);let i=r.length-1;while(i>0&&r[i]==='ー')i--;const c=r[i]||'';return SMALL[c]||c};
const firstKana=w=>{const c=norm(w)[0]||'';return isKana(c)?c:null};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const r1=x=>Math.round(x*10)/10, r2=x=>Math.round(x*100)/100;

/* ---------- options & storage ---------- */
const OKEY='koetore:opt',KEY='koetore:v1';
let opt={fdur:60,n:1,rule:'assoc',tts:true,pdur:30,pk:3,sem:true,goal:5,muted:false};
try{Object.assign(opt,JSON.parse(localStorage.getItem(OKEY))||{})}catch(e){}
const saveOpt=()=>{try{localStorage.setItem(OKEY,JSON.stringify(opt))}catch(e){}};
const load=()=>Store.get(KEY,{})||{};
const store=o=>Store.set(KEY,o);
function record(mode,st){const db=load(),d=today();db[d]=db[d]||{};const b=db[d][mode];const better=!b||st.score>b.score||(st.score===b.score&&st.rt<b.rt);if(better)db[d][mode]={score:st.score,wpm:st.wpm,rt:st.rt,total:st.total,t:Date.now()};store(db);Sync.touch();return better}

/* ---------- sound ---------- */
let AC=null,muted=!!opt.muted;
function ac(){try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}return AC}
function tone(f,t,d,type,g){if(!AC||muted)return;try{const a=AC,o=a.createOscillator(),v=a.createGain(),s=a.currentTime+t;o.type=type||'sine';o.frequency.value=f;v.gain.setValueAtTime(0,s);v.gain.linearRampToValueAtTime(g||.16,s+.012);v.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(v).connect(a.destination);o.start(s);o.stop(s+d+.05)}catch(e){}}
const sfx={ok(){tone(880,0,.12);tone(1320,.07,.18)},bad(){tone(170,0,.28,'triangle',.26);tone(120,.09,.3,'triangle',.22)},tick(){tone(740,0,.08,'sine',.08)},go(){tone(587,0,.12);tone(784,.1,.2)},end(){[523,659,784,1047].forEach((f,i)=>tone(f,i*.13,.7,'sine',.13))}};
function setMuted(b){muted=!!b;opt.muted=muted;saveOpt();$('#mwave').toggleAttribute('hidden',muted);$('#mx').toggleAttribute('hidden',!muted);$('#mute').setAttribute('aria-pressed',muted)}
$('#mute').onclick=()=>setMuted(!muted);setMuted(muted);

/* ---------- speech synthesis ---------- */
let ignoreUntil=0;
function say(text){return new Promise(res=>{let done=false;const fin=()=>{if(done)return;done=true;ignoreUntil=now()+350;res()};try{if(!opt.tts||!window.speechSynthesis)return res();speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='ja-JP';u.rate=1.05;ignoreUntil=now()+5000;u.onend=fin;u.onerror=fin;speechSynthesis.speak(u);setTimeout(fin,2600)}catch(e){res()}})}

/* ---------- speech recognition engine ---------- */
const NSR=window.SpeechRecognition||window.webkitSpeechRecognition;
let DICT=null;
const E={want:false,kind:'none',rec:null,raw:'',partial:'',prefix:'',silT:0,onset:0,fatal:false,noLang:false};
const kind=()=>DICT?'dict':NSR?'native':'none';
const MSG={not_granted:'マイク未許可',dismissed:'許可がキャンセルされました',unavailable:'日本語の音声入力が使えません',rate_limited:'混雑中・少し待って再開',hidden:'一時停止中',viewer_stopped:'停止しました',upstream_error:'認識エラー',stopped:'待機中'};
function setStatus(s,msg){const tx=msg||({idle:'待機中',listen:'聞き取り中…',hear:'聞き取り中…',wait:'準備中…',err:'認識エラー',none:'マイク非対応'}[s]);document.querySelectorAll('.st').forEach(el=>{el.className='st '+s;const b=el.querySelector('b');if(b)b.textContent=tx});$('#mic').classList.toggle('on',s==='listen'||s==='hear'||s==='wait')}
function engineNote(){$('#enote').textContent={dict:'音声: Claudeの音声入力（日本語）。初回はマイクの許可を求められます',native:'音声: ブラウザの音声認識（ja-JP）',none:'この環境では音声入力が使えません。下の入力欄で回答できます'}[kind()]}
function startListening(){
  ac();E.want=true;E.fatal=false;E.kind=kind();
  if(E.kind==='dict'){setStatus('wait');const o=E.noLang?{}:{language:'ja'};DICT.start(o).catch(e=>{const c=e&&e.code;if(c==='unavailable'&&!E.noLang)E.noLang=true;if(c==='stopped')return;E.want=false;setStatus('err',(MSG[c]||'認識エラー')+'（マイクをタップで再試行）')})}
  else if(E.kind==='native')nativeStart();
  else setStatus('none','マイク非対応・入力欄で回答');
}
function nativeStart(){
  try{
    if(!E.rec){const r=new NSR();r.lang='ja-JP';r.continuous=true;r.interimResults=true;r.maxAlternatives=1;
      r.onstart=()=>setStatus('listen');
      r.onresult=ev=>{let it='';for(let i=ev.resultIndex;i<ev.results.length;i++){const x=ev.results[i];if(x.isFinal)onFinal(x[0].transcript);else it+=x[0].transcript}onPartial(it)};
      r.onerror=ev=>{const er=ev.error;if(er==='not-allowed'||er==='service-not-allowed'||er==='audio-capture'){E.fatal=true;E.want=false;setStatus('err',er==='audio-capture'?'マイクが見つかりません':'マイク未許可・入力欄で回答')}else if(er==='network'){setStatus('err','通信エラー（再接続中）')}};
      r.onend=()=>{if(E.want&&!E.fatal)setTimeout(()=>{if(E.want)try{r.start()}catch(e){}},120);else if(!E.fatal)setStatus('idle')};
      E.rec=r}
    E.rec.start();
  }catch(e){if(!(e&&e.name==='InvalidStateError')){setStatus('err','音声認識を開始できません')}}
}
function stopListening(){E.want=false;clearTimeout(E.silT);E.raw=E.partial=E.prefix='';if(E.kind==='dict'&&DICT)DICT.stop().catch(()=>{});if(E.rec)try{E.rec.stop()}catch(e){}setStatus('idle')}
function wireDict(d){DICT=d;
  d.onPartial(({text})=>onPartial(text));
  d.onFinal(({text})=>onFinal(text));
  d.onState(({state,reason})=>{if(state==='listening')setStatus('listen');else if(state==='starting')setStatus('wait');else if(state==='finishing')setStatus('wait','確定中…');else if(state==='idle'){if(reason&&reason!=='stopped'){E.want=false;if(reason==='unavailable')E.noLang=true;setStatus(reason==='hidden'||reason==='viewer_stopped'?'idle':'err',(MSG[reason]||'認識エラー')+'（マイクをタップで再開）')}else setStatus('idle')}});
  engineNote()}
let SAMPLE=null;
function tryDict(){try{if(window.claude&&window.claude.use){window.claude.use('dictation').then(d=>{if(d)wireDict(d)}).catch(()=>{});window.claude.use('sample').then(s=>{if(s)SAMPLE=s}).catch(()=>{});return true}}catch(e){}return false}
if(!tryDict())setTimeout(tryDict,1200);

/* SINK: 談話構成力など、発話をまとめて受け取るアプリが音声を横取りするための口 */
let SINK=null;
function onPartial(text){
  if(SINK){SINK.partial(text);return}
  if(now()<ignoreUntil)return;
  const raw=(text||'').replace(/^\s+/,'');E.raw=raw;let t=raw;
  if(E.prefix){const rp=raw.replace(/\s/g,''),pp=E.prefix.replace(/\s/g,'');if(rp.startsWith(pp))t=rp.slice(pp.length);else if(rp.length<=pp.length)t='';else t=rp.slice(pp.length)}
  t=t.trim();E.partial=t;showInterim(t);
  if(t){if(!E.onset)E.onset=now();setStatus('hear');clearTimeout(E.silT);E.silT=setTimeout(silenceCommit,M===Phrase&&R?1200:800)}
}
function silenceCommit(){const t=E.partial;if(!t)return;E.prefix=E.raw;E.partial='';submit(t);if(E.want)setStatus('listen')}
function onFinal(text){
  clearTimeout(E.silT);
  if(SINK){E.prefix=E.raw=E.partial='';SINK.final(text);if(E.want)setStatus('listen');return}
  const p=E.prefix;E.prefix='';E.raw='';E.partial='';
  if(now()<ignoreUntil){showInterim('');return}
  let t=(text||'').trim();
  if(p){const tp=t.replace(/\s/g,''),pp=p.replace(/\s/g,'');t=tp.startsWith(pp)?tp.slice(pp.length):(tp.length<=pp.length+1?'':tp.slice(pp.length))}
  if(t)submit(t);else showInterim('');
  if(E.want)setStatus('listen');
}
function discardHeard(){clearTimeout(E.silT);E.prefix=E.raw;E.partial='';E.onset=0;showInterim('')}

/* ---------- UI helpers ---------- */
let R=null,M=null,mode='fluency',raf=0,fbT=0,CK={active:false};
const interimEl=$('#interim');
function showInterim(t){interimEl.textContent=t;if(M&&M.preview)M.preview(t)}
function fb(msg,cls){const el=$('#fb');el.textContent=msg;el.className='fb '+(cls||'');if(cls==='bad'){void el.offsetWidth;el.classList.add('shake')}clearTimeout(fbT);fbT=setTimeout(()=>{el.textContent='';el.className='fb'},2600)}
function addChip(w,unk){const s=document.createElement('span');s.textContent=w;if(unk)s.className='unk';$('#chips').prepend(s);return s}

function submit(text){
  const onset=E.onset||now();E.onset=0;showInterim('');
  const n=norm(text);
  if(['すきっぷ','ぱす'].includes(n)){if(R&&M.skip)M.skip();return}
  if(['やりなおし','もういちど','とりけし'].includes(n)){if(R&&M.undo)M.undo();return}
  if(n==='しゅうりょう'){if(CK.active)ckAbort();else if(R)finish();return}
  if(!R){if(CK.active)return;fb('「スタートして話す」を押してから話してください','bad');return}
  if(R.finishing)return;
  M.answer(text,onset);
}
$('#tf').onsubmit=e=>{e.preventDefault();ac();const v=$('#ti').value.trim();if(!v)return;$('#ti').value='';E.onset=E.onset||now();submit(v)};
$('#mic').onclick=()=>{ac();if(E.want)stopListening();else startListening()};
$('#undo').onclick=()=>{ac();R&&M.undo&&M.undo()};
$('#skip').onclick=()=>{ac();R&&M.skip&&M.skip()};
$('#stop').onclick=()=>{if(CK.active){ckAbort();return}R&&finish()};

/* ---------- 記録の保存（アプリ共通） ---------- */
/* ブラウザに保存できない環境では、開いている間だけ MEM に持つ */
const MEM={};
const Store={get(k,d){try{const v=k in MEM?MEM[k]:localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){const s=JSON.stringify(v);try{localStorage.setItem(k,s);delete MEM[k]}catch(e){MEM[k]=s}}};
const Log={key:'noutogi:log:v1',max:3000,all(){return Store.get(this.key,[])},add(e){const a=this.all();a.push(Object.assign({ts:Date.now(),d:today()},e));this.save(a.slice(-this.max));Sync.touch()},save(a){Store.set(this.key,a)},clear(){this.save([])}};
const Skill={key:'noutogi:skill:v1',all(){return Store.get(this.key,{})},hist(app){return this.all()[app]||[]},add(app,e){const o=this.all();(o[app]=o[app]||[]).push(Object.assign({ts:Date.now(),d:today()},e));this.save(o);Sync.touch()},save(o){Store.set(this.key,o)},clear(){this.save({})}};

/* ---------- flow ---------- */
function setClock(left,total,txt){$('#clock').textContent=txt!==undefined?txt:Math.ceil(left/1000);$('#tbar').style.transform='scaleX('+(total?left/total:0)+')'}
function loop(){if(!R)return;M.tick(now());raf=requestAnimationFrame(loop)}
function show(id){for(const s of['setup','run','res','ckres'])$('#'+s).hidden=s!==id;const dk=document.querySelector('.dock');if(dk)dk.hidden=id!=='run'}
function begin(){
  ac();if(!E.want&&kind()!=='none')startListening();
  M=MODES[mode];$('#chips').innerHTML='';$('#count').textContent='';$('#kws').hidden=true;$('#prompt').textContent='';showInterim('');
  show('run');sfx.go();M.start();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
async function finish(){if(!R||R.finishing)return;R.finishing=true;cancelAnimationFrame(raf);clearTimeout(R.adv);try{speechSynthesis.cancel()}catch(e){}
  stopListening();if(M.wait){fb('判定中…');await M.wait()}
  const st=M.stats();const sec=Math.round((now()-R.t0)/1000);R=null;sfx.end();const rec=record(mode,st);Log.add({app:'wr',mode,sec,score:st.score});
  $('#newrec').hidden=!(rec&&st.score>0);$('#rSub').textContent=st.sub;$('#rTotal').textContent=st.total;$('#rWpm').textContent=st.wpm;$('#rWpmL').textContent=st.wl||'発話ペース（語/分）';$('#rRt').textContent=st.rt.toFixed(2);$('#rDet').innerHTML=st.det;show('res')}
function abort(){if(CK.active)ckAbort(true);if(R){cancelAnimationFrame(raf);clearTimeout(R.adv);R=null;try{speechSynthesis.cancel()}catch(e){}}}

