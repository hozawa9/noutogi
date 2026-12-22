/* 脳研ぎ: 談話構成力（型と聞き手を選び、Claudeが作ったお題について1分ほど話す） */

/* ---------- 型と聞き手 ---------- */
const DC_TYPES=[
  {id:'prep',name:'PREP法',short:'結論 → 理由 → 具体例 → 結論',parts:['結論','理由','具体例','結論（まとめ）'],
   desc:'最初に結論を言い、理由と具体例で支えてから、もう一度結論で締める型です。聞き手は最初に話の行き先が分かるので、短い時間でも主張がはっきり伝わります。',
   use:'意見・提案・おすすめを伝えるとき',
   ex:'「在宅勤務は週2日がよいと思います。通勤がなくなり集中できる時間が増えるからです。実際、私のチームでは資料作成が1日早く終わるようになりました。だから、週2日の在宅勤務をおすすめします。」',
   tip:'最後の結論は、最初の結論を言い換えるくらいで十分です。理由は1つか2つに絞ります。',
   topicRule:'賛否・意見・おすすめを問うお題'},
  {id:'sds',name:'SDS法',short:'要点 → 詳細 → まとめ',parts:['要点','詳細','まとめ'],
   desc:'まず全体の要点を一言で示し、詳しく説明してから、要点をもう一度まとめる型です。PREP法より主張が弱い話、つまり「伝える」「紹介する」話に向いています。',
   use:'報告・ニュースの説明・自己紹介・紹介',
   ex:'「先週の展示会は、来場者が去年の1.5倍でした。特に若い人が多く、新製品のコーナーには列ができました。一方で、説明員が足りない時間帯もありました。全体として、去年より大きな反響があった展示会でした。」',
   tip:'最初の「要点」は一文で言い切ります。詳細は2〜3点に絞ると、まとめに戻りやすくなります。',
   topicRule:'何かを報告・紹介・説明するお題'},
  {id:'time',name:'時系列',short:'いつ・どこで → 何が → どうなった → 今どう思うか',parts:['いつ・どこで','何が起きたか','どうなったか','今どう思うか'],
   desc:'起きた順に話す型です。順番どおりなので組み立てやすい一方、だらだら長くなりがちです。最後に「今どう思うか」を添えると、話にまとまりが出ます。',
   use:'出来事・経験・手順の説明',
   ex:'「先月の連休に、初めて一人で京都へ行きました。朝早く伏見稲荷に着いたら、人がほとんどいなくて、鳥居の道を一人で歩けました。おかげで写真もたくさん撮れました。混む場所は朝に行くのがいいと、今は思っています。」',
   tip:'「まず」「そのあと」「最後に」のような順番の言葉を使うと、聞き手が今どこにいるかを見失いません。',
   topicRule:'出来事・経験・手順を話すお題'},
  {id:'prob',name:'問題解決',short:'問題 → 原因 → 対策 → 効果',parts:['問題','原因','対策','効果'],
   desc:'困っていることを示し、その原因を説明してから、対策とその効果を話す型です。原因を飛ばして対策だけを話すと説得力が落ちるので、原因の部分が鍵になります。',
   use:'トラブルの説明・改善案の提案',
   ex:'「最近、会議が毎回30分延びています。原因は、議題が事前に共有されず、その場で考え始めるからです。そこで、前日までに議題と資料を送ることにします。そうすれば、会議を時間どおりに終えられるはずです。」',
   tip:'対策は1つに絞り、「そうすれば〜」と効果まで言い切ります。',
   topicRule:'身近な困りごとや改善したいことの解決策を問うお題'}];
const DC_AUD=[
  {id:'boss',name:'上司',hint:'結論を先に、短く。数字や事実を使い、前置きは省きます。'},
  {id:'peer',name:'同僚',hint:'前提はある程度共有しています。要点を簡潔に伝えます。'},
  {id:'novice',name:'初心者',hint:'専門用語を避け、使うなら言い換えます。たとえを1つ入れます。'},
  {id:'child',name:'子ども',hint:'やさしい言葉と短い文で。身近なたとえを使います。'}];
const DC_CRIT=[
  {k:'order',name:'順序を決める',q:'型のパーツを正しい順番で話せたか'},
  {k:'connect',name:'つなぎ方を選ぶ',q:'文と文の関係を示す言葉を適切に使えたか'},
  {k:'structure',name:'全体の型を作る',q:'型のパーツがそろい、それぞれ中身があったか'},
  {k:'audience',name:'聞き手に合わせる',q:'聞き手に合った言葉・説明の量・たとえだったか'},
  {k:'focus',name:'脱線せず戻る',q:'お題からそれず、最後まで話し終えたか'}];
const DC_THEMES=['仕事','家事','趣味','学び','旅行','健康','お金','人間関係','食事','スマホやネット','住まい','季節の行事','買い物','通勤・移動','休日の過ごし方'];
/* Claudeが使えないときの予備のお題（型ごと） */
const DC_BANK={
  prep:[['朝型と夜型、どちらの生活がよいと思いますか','聞き手に、自分の考えをすすめる場面'],['本は紙と電子書籍のどちらがおすすめですか','聞き手に、読書の方法をすすめる場面'],['旅行は計画を立てる派と立てない派、どちらがよいですか','聞き手に、旅行の楽しみ方を話す場面'],['毎日の運動は朝と夜のどちらがよいと思いますか','聞き手に、運動の習慣について意見を言う場面'],['休日は外出するのと家で過ごすの、どちらがよいですか','聞き手に、休日の過ごし方をすすめる場面'],['家計簿はつけるべきだと思いますか','聞き手に、お金の管理について意見を言う場面']],
  sds:[['最近よく使っているアプリを紹介してください','聞き手に、便利なアプリを紹介する場面'],['あなたの住んでいる町を紹介してください','聞き手に、自分の町を紹介する場面'],['この1週間にしたことを報告してください','聞き手に、1週間の報告をする場面'],['好きな料理とその作り方を紹介してください','聞き手に、好きな料理を紹介する場面'],['最近買ってよかったものを紹介してください','聞き手に、買ってよかったものを紹介する場面'],['あなたの趣味を紹介してください','聞き手に、自分の趣味を紹介する場面']],
  time:[['最近いちばんうれしかった出来事を話してください','聞き手に、最近の出来事を話す場面'],['昨日の朝起きてから家を出るまでを話してください','聞き手に、朝の過ごし方を話す場面'],['初めて何かに挑戦したときのことを話してください','聞き手に、挑戦した経験を話す場面'],['最近、失敗したことを話してください','聞き手に、失敗の経験を話す場面'],['カレーの作り方を順番に説明してください','聞き手に、料理の手順を説明する場面'],['印象に残っている旅行について話してください','聞き手に、旅行の思い出を話す場面']],
  prob:[['朝、なかなか起きられない問題をどう解決しますか','聞き手に、解決策を提案する場面'],['部屋がすぐ散らかる問題をどう解決しますか','聞き手に、片付けの改善案を話す場面'],['会議が長引く問題をどう解決しますか','聞き手に、会議の改善案を提案する場面'],['スマホを見すぎてしまう問題をどう解決しますか','聞き手に、スマホとの付き合い方を提案する場面'],['つい無駄遣いをしてしまう問題をどう解決しますか','聞き手に、お金の使い方の改善案を話す場面'],['運動が続かない問題をどう解決しますか','聞き手に、運動を続ける方法を提案する場面']]};
const DC_CONN=['だから','ですから','なので','そのため','その結果','結果として','つまり','要するに','すなわち','このように','以上','しかし','でも','ですが','ところが','一方','一方で','ただし','とはいえ','それでも','たとえば','例えば','具体的には','実際','実際に','まず','最初に','次に','そのあと','その後','それから','最後に','さらに','また','そして','加えて','しかも','なぜなら','というのも','理由は','そこで','それで','では','まとめると','結論から言うと','結論として'];

/* ---------- 状態 ---------- */
const DCK='noutogi:dc:v1';
const dcPref=Object.assign({type:'prep',aud:'boss',dur:60},Store.get(DCK,{}));
const dcSave=()=>Store.set(DCK,dcPref);
let DC={st:'setup'};
const dcT=id=>DC_TYPES.find(t=>t.id===id);
const dcA=id=>DC_AUD.find(a=>a.id===id);
const dcEl=()=>$('#dcBody');

/* おまかせ：まだ練習していない型 → 最近のスコアが低い型 の順に選ぶ */
function dcAutoType(){
  const h=Skill.hist('dc'),avg={};
  for(const t of DC_TYPES){const s=h.filter(e=>e.type===t.id).slice(-3).map(e=>e.score);avg[t.id]=s.length?s.reduce((a,b)=>a+b,0)/s.length:null}
  const untried=DC_TYPES.filter(t=>avg[t.id]==null);
  if(untried.length)return{t:pick(untried),why:'まだ練習していない型'};
  const t=DC_TYPES.slice().sort((a,b)=>avg[a.id]-avg[b.id])[0];
  return{t,why:'最近の評価がいちばん低い型（平均'+Math.round(avg[t.id])+'点）'}}

/* ---------- 画面：型と聞き手を選ぶ ---------- */
function dcSetup(){
  DC={st:'setup'};
  const sel=dcPref.type,ty=dcT(sel),au=dcA(dcPref.aud);
  const h=Skill.hist('dc'),l=lastOf(h);
  const card=t=>'<button class="dc-type" data-type="'+t.id+'" aria-pressed="'+(sel===t.id)+'"><b>'+t.name+'</b><span>'+t.short+'</span></button>';
  const detail=ty?'<div class="dc-detail" aria-live="polite"><h3>'+ty.name+'</h3><ol class="dc-flow">'+ty.parts.map(p=>'<li>'+p+'</li>').join('')+'</ol><p>'+ty.desc+'</p><dl><dt>向いている場面</dt><dd>'+ty.use+'</dd><dt>例</dt><dd>'+ty.ex+'</dd><dt>コツ</dt><dd>'+ty.tip+'</dd></dl></div>'
    :'<div class="dc-detail" aria-live="polite"><h3>おまかせ</h3><p>まだ練習していない型を先に、そのあとは最近の評価がいちばん低い型を選びます。苦手な型を重点的に練習できます。</p><p class="dc-dim">次に出る型：'+(()=>{const a=dcAutoType();return a.t.name+'（'+a.why+'）'})()+'</p></div>';
  dcEl().innerHTML=
   '<section class="card dc-setup">'+
   '<h1>型に沿って、1分で説明する</h1><p class="dc-lead">型と聞き手を選ぶと、Claudeがお題を作ります。準備時間のあと声で説明し、5つの観点で評価を受けます。</p>'+
   '<h2 class="dc-h">型を選ぶ</h2><div class="dc-types">'+DC_TYPES.map(card).join('')+'<button class="dc-type" data-type="auto" aria-pressed="'+(sel==='auto')+'"><b>おまかせ</b><span>苦手な型を優先</span></button></div>'+detail+
   '<h2 class="dc-h">聞き手を選ぶ</h2><div class="seg dc-aud">'+DC_AUD.map(a=>'<button data-aud="'+a.id+'" aria-pressed="'+(dcPref.aud===a.id)+'">'+a.name+'</button>').join('')+'<button data-aud="auto" aria-pressed="'+(dcPref.aud==='auto')+'">おまかせ</button></div>'+
   '<p class="dc-hint">'+(au?au.name+'向け：'+au.hint:'おまかせ：上司・同僚・初心者・子どもから毎回ランダムに選びます。')+'</p>'+
   '<h2 class="dc-h">話す時間</h2><div class="seg">'+[[60,'60秒'],[90,'90秒'],[120,'120秒']].map(([v,t])=>'<button data-dur="'+v+'" aria-pressed="'+(dcPref.dur===v)+'">'+t+'</button>').join('')+'</div>'+
   '<button class="go dc-go" data-act="start">お題を作る</button>'+
   '<p class="dc-note">'+(SAMPLE&&opt.sem?'お題の作成と評価にClaudeを使います（使用量を少し消費します）。':'Claudeが使えないため、用意したお題から出題し、評価は自分でつけます。')+'</p>'+
   (Rev.all().length?'<button class="go sec dc-histbtn" data-act="hist">これまでの回答を見る（'+Rev.all().length+'回）</button>':'')+
   (l?'<p class="dc-last">前回：'+l.score+'点（Lv.'+levelOf(l.score).lv+'）・'+esc((dcT(l.type)||{}).name||'')+'・'+esc((dcA(l.aud)||{}).name||'')+'向け・'+md(l.d)+'</p>':'')+
   '</section>'}

/* ---------- お題の作成 ---------- */
function dcRecentTopics(){return Store.get(DCK+':topics',[])}
function dcPushTopic(t){const a=dcRecentTopics();a.push(t);Store.set(DCK+':topics',a.slice(-12))}
async function dcMakeTopic(ty,au){
  if(opt.sem&&SAMPLE){
    const theme=pick(DC_THEMES),avoid=dcRecentTopics();
    const p='あなたは日本語スピーキング練習のお題を作る係です。\n'+
      '練習する型: '+ty.name+'（'+ty.parts.join(' → ')+'）\n'+
      '聞き手: '+au.name+'\n話す時間: 約'+dcPref.dur+'秒\nテーマの分野: '+theme+'\n\n条件:\n'+
      '- '+ty.topicRule+'にする。この型で話すのが自然な問いかけにする。\n'+
      '- 誰でも自分の経験や一般常識で話せる身近な内容にする。専門知識や最新ニュースの知識は不要にする。\n'+
      '- 聞き手が「'+au.name+'」であることが自然な場面を設定する。\n'+
      (avoid.length?'- 次のお題とは別の内容にする: '+avoid.map(x=>'「'+x+'」').join('')+'\n':'')+
      '\nJSONだけを返してください: {"topic":"お題（40字以内の問いかけ）","scene":"場面（50字以内。誰に、どんな状況で話すか）","hints":["話す材料のヒント（15字以内）","同","同"]}';
    try{const v=await SAMPLE.json(p,{model:'claude-haiku-5-5',modelTier:'quick'});
      if(v&&typeof v.topic==='string'&&v.topic.trim())return{topic:v.topic.trim(),scene:String(v.scene||'').trim(),hints:Array.isArray(v.hints)?v.hints.filter(x=>typeof x==='string').slice(0,3):[],ai:true}}
    catch(e){if(e&&e.code==='not_granted')SAMPLE=null}}
  const avoid=dcRecentTopics(),pool=DC_BANK[ty.id].filter(x=>!avoid.includes(x[0]));
  const [topic,scene]=pick(pool.length?pool:DC_BANK[ty.id]);
  return{topic,scene:scene.replace('聞き手',au.name),hints:[],ai:false}}

async function dcStart(){
  ac();
  let ty=dcT(dcPref.type),why='';
  if(!ty){const a=dcAutoType();ty=a.t;why=a.why}
  const au=dcA(dcPref.aud)||pick(DC_AUD);
  DC={st:'gen',ty,au,why};
  dcEl().innerHTML='<section class="card dc-wait"><div class="dc-spin" aria-hidden="true"></div><p>お題を作っています…</p><p class="dc-dim">'+ty.name+' ・ '+au.name+'向け</p></section>';
  const t=await dcMakeTopic(ty,au);
  if(DC.st!=='gen')return;
  dcPushTopic(t.topic);
  Object.assign(DC,{st:'prep',topic:t,prepLeft:20});
  dcPrep()}

/* ---------- 準備 ---------- */
function dcGuide(ty,active){return '<ol class="dc-flow big">'+ty.parts.map((p,i)=>'<li'+(i===active?' class="on"':'')+'>'+p+'</li>').join('')+'</ol>'}
function dcTopicCard(){const t=DC.topic;return '<div class="dc-topic"><span class="dc-tag">'+DC.ty.name+'</span><span class="dc-tag">'+DC.au.name+'向け</span><h2>'+esc(t.topic)+'</h2>'+(t.scene?'<p>'+esc(t.scene)+'</p>':'')+'</div>'}
function dcPrep(){
  const ty=DC.ty;
  dcEl().innerHTML='<section class="dc-run">'+
   '<div class="ph"><div class="plabel">準備時間（話す内容を組み立てます）</div><div class="clock" id="dcClock">'+DC.prepLeft+'</div></div>'+
   dcTopicCard()+
   (DC.why?'<p class="dc-dim">おまかせで「'+ty.name+'」を選びました：'+DC.why+'</p>':'')+
   '<div class="card dc-plan"><h3>この順に話します</h3>'+dcGuide(ty,-1)+
   (DC.topic.hints.length?'<p class="dc-dim">話す材料の例：'+DC.topic.hints.map(esc).join('、')+'</p>':'')+
   '<p class="dc-dim">'+DC.au.name+'向け：'+DC.au.hint+'</p></div>'+
   '<button class="go" data-act="talk"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>話し始める</button>'+
   '<button class="go sec" data-act="setup">選び直す</button></section>';
  clearInterval(DC.timer);
  DC.timer=setInterval(()=>{if(DC.st!=='prep'){clearInterval(DC.timer);return}DC.prepLeft--;const c=$('#dcClock');if(c)c.textContent=DC.prepLeft;if(DC.prepLeft<=0){clearInterval(DC.timer);dcTalk()}},1000)}

/* ---------- 話す ---------- */
function dcTalk(){
  clearInterval(DC.timer);ac();
  Object.assign(DC,{st:'talk',finals:[],partial:'',typed:'',t0:now(),dur:dcPref.dur*1000});
  dcEl().innerHTML='<section class="dc-run">'+
   '<div class="ph"><div class="plabel">話してください</div><div class="clock" id="dcClock">'+dcPref.dur+'</div></div>'+
   '<div class="tbar"><i id="dcBar"></i></div>'+dcTopicCard()+
   '<div class="dc-plan mini">'+dcGuide(DC.ty,-1)+'</div>'+
   '<div class="stage dc-stage"><div id="dcLive" class="dc-live" data-ph="マイクに向かって話してください…"></div></div>'+
   '<details class="dc-type-in"><summary>マイクが使えないときは、ここに入力</summary><textarea id="dcTyped" rows="4" placeholder="話す内容を入力"></textarea></details>'+
   '<button class="go" data-act="done">話し終える</button>'+
   '<button class="go sec" data-act="cancel">中止する</button></section>';
  $('#dcTyped').addEventListener('input',e=>{DC.typed=e.target.value});
  if(kind()==='none'){$('.dc-type-in').open=true}
  SINK={partial:t=>{if(DC.st!=='talk')return;DC.partial=(t||'').trim();dcLive()},final:t=>{if(DC.st!=='talk')return;t=(t||'').trim();if(t)DC.finals.push(t);DC.partial='';dcLive()}};
  if(!E.want&&kind()!=='none')startListening();
  sfx.go();
  cancelAnimationFrame(DC.raf);
  const tick=()=>{if(DC.st!=='talk')return;const left=Math.max(0,DC.dur-(now()-DC.t0));const c=$('#dcClock');if(c)c.textContent=Math.ceil(left/1000);const b=$('#dcBar');if(b)b.style.transform='scaleX('+(left/DC.dur)+')';if(left<=0){dcDone();return}DC.raf=requestAnimationFrame(tick)};
  DC.raf=requestAnimationFrame(tick)}
const dcJoin=a=>a.map(t=>/[。、！？!?.]$/.test(t)?t:t+'。').join('');
function dcText(){return (dcJoin(DC.finals)+(DC.partial||'')+(DC.typed?' '+DC.typed:'')).trim()}
function dcLive(){const el=$('#dcLive');if(!el)return;el.innerHTML=esc(dcJoin(DC.finals))+(DC.partial?'<span class="dc-part">'+esc(DC.partial)+'</span>':'');el.scrollTop=el.scrollHeight}
async function dcDone(){
  if(DC.st!=='talk')return;
  cancelAnimationFrame(DC.raf);
  const sec=Math.round(Math.min(DC.dur,now()-DC.t0)/1000);
  DC.st='judging';
  /* 確定待ち：音声認識の最後の一言が届くのを少し待つ */
  dcEl().innerHTML='<section class="card dc-wait"><div class="dc-spin" aria-hidden="true"></div><p>評価しています…</p></section>';
  await new Promise(r=>setTimeout(r,900));
  SINK=null;stopListening();
  const text=dcText();DC.text=text;DC.sec=sec;
  if(norm(text).length<20){dcTooShort();return}
  sfx.end();
  let ev=null;
  if(opt.sem&&SAMPLE)ev=await dcJudge(text,sec);
  if(DC.st!=='judging')return;
  if(ev)dcResult(ev,true);else dcSelf()}
function dcTooShort(){
  DC.st='short';
  dcEl().innerHTML='<section class="card"><h2>ほとんど聞き取れませんでした</h2><p class="dc-dim">評価するには、もう少し長く話す必要があります。マイクが使えない場合は、話す画面の入力欄に書いて回答できます。</p>'+(DC.text?'<p class="dc-quote">'+esc(DC.text)+'</p>':'')+
   '<div class="rb"><button class="go" data-act="retalk">同じお題でもう一度</button><button class="go sec" data-act="setup">選び直す</button></div></section>'}

/* ---------- 評価（Claude） ---------- */
function dcEvalPrompt(ty,au,topic,dur,sec,text){
  return 'あなたは日本語の話し方（談話の構成）を指導する厳格なコーチです。甘い採点はしません。\n\n'+
   '課題: 次のお題について、聞き手に向けて約'+dur+'秒で口頭説明する。\n'+
   'お題: '+topic.topic+'\n'+(topic.scene?'場面: '+topic.scene+'\n':'')+
   '指定の型: '+ty.name+'。パーツの順序: '+ty.parts.map((x,i)=>(i+1)+'.'+x).join(' ')+'\n'+
   '聞き手: '+au.name+'（'+au.hint+'）\n'+
   '実際に話した時間: '+sec+'秒\n\n'+
   '発話（音声認識の結果。句読点がなく、「えー」「あの」などの言いよどみは消えている。同音の誤変換があり得るので、明らかな誤変換は正しい語として読む）:\n「'+text+'」\n\n'+
   '次の5観点を、2=できた / 1=一部できた / 0=できていない で採点してください。\n'+
   'order（順序）: 型のパーツが指定の順番で並んでいるか。順番が入れ替わっていれば1以下。\n'+
   'connect（つなぎ）: 「だから」「たとえば」「つまり」「まず」など、文と文の関係を示す言葉を適切に使っているか。ほとんど使っていない、または誤用があれば減点。\n'+
   'structure（型）: 型のパーツがすべて含まれ、それぞれに中身があるか。欠けているパーツがあれば1以下、半分以上欠けていれば0。\n'+
   'audience（聞き手）: '+au.name+'に合った言葉選び・説明の量・たとえになっているか。\n'+
   'focus（脱線）: お題からそれず、最後まで話し終えているか。途中で切れている、関係ない話が長い場合は減点。\n\n'+
   '各観点の理由は、発話の言葉を短く引用して具体的に、35字以内で書く。\n'+
   'parts には、型の各パーツについて、含まれていたか（true/false）と、該当する発話の短い引用（20字以内。なければ空文字）を順番どおりに入れる。\n'+
   'good: 良かった点（40字以内）。next: 次に意識すること1つ（40字以内）。\n'+
   'better: 同じ内容を、指定の型と聞き手に合わせて話した場合の手本（話し言葉、200字以内）。発話にない事実は付け加えすぎない。\n\n'+
   'JSONだけを返してください: {"parts":[{"name":"'+ty.parts[0]+'","ok":true,"quote":"…"}],"scores":{"order":{"g":2,"r":"…"},"connect":{"g":1,"r":"…"},"structure":{"g":2,"r":"…"},"audience":{"g":1,"r":"…"},"focus":{"g":2,"r":"…"}},"good":"…","next":"…","better":"…"}';}
async function dcJudge(text,sec){
  const p=dcEvalPrompt(DC.ty,DC.au,DC.topic,dcPref.dur,sec,text);
  try{
    const v=await SAMPLE.json(p,{model:'claude-haiku-5-5',modelTier:'quick'});
    if(!v||typeof v!=='object'||!v.scores)return null;
    const sc={};for(const c of DC_CRIT){const x=v.scores[c.k]||{};const g=Math.max(0,Math.min(2,Math.round(Number(x.g))));if(isNaN(g))return null;sc[c.k]={g,r:String(x.r||'')}}
    const parts=DC.ty.parts.map((n,i)=>{const x=(Array.isArray(v.parts)?v.parts[i]:null)||{};return{name:n,ok:!!x.ok,quote:String(x.quote||'')}});
    return{scores:sc,parts,good:String(v.good||''),next:String(v.next||''),better:String(v.better||'')}}
  catch(e){if(e&&e.code==='not_granted')SAMPLE=null;return null}}

/* ---------- 自己評価（Claudeが使えないとき） ---------- */
function dcSelf(){
  DC.st='self';DC.self={};
  dcEl().innerHTML='<section class="card"><h2>自分で評価します</h2><p class="dc-dim">Claudeの評価が使えなかったため、文字起こしを見ながら各観点を自分でつけてください。</p>'+
   '<div class="dc-trans">'+dcMark(DC.text)+'</div><p class="dc-dim">つなぎの言葉：'+dcConnCount(DC.text)+'個（色付きの部分）</p>'+
   '<p class="dc-dim">型：'+DC.ty.name+'（'+DC.ty.parts.join(' → ')+'）・'+DC.au.name+'向け</p>'+
   DC_CRIT.map(c=>'<div class="dc-selfrow"><div><b>'+c.name+'</b><span>'+c.q+'</span></div><div class="seg">'+[[2,'できた'],[1,'一部'],[0,'できていない']].map(([g,t])=>'<button data-self="'+c.k+'" data-g="'+g+'" aria-pressed="false">'+t+'</button>').join('')+'</div></div>').join('')+
   '<button class="go" data-act="selfdone" disabled>評価を記録する</button></section>'}

/* ---------- 結果 ---------- */
function dcConnCount(t){let n=0;for(const w of DC_CONN){let i=-1;while((i=t.indexOf(w,i+1))>=0)n++}return n}
function dcMark(t){
  const re=new RegExp('('+DC_CONN.slice().sort((a,b)=>b.length-a.length).map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','g');
  return t.split(re).map((s,i)=>i%2?'<mark>'+esc(s)+'</mark>':esc(s)).join('')}
const DC_G=['×','△','○'],DC_GC=['ng','mid','ok'];
/* ---------- 回答の記録（閲覧・コピー用。この端末の中だけに保存） ---------- */
const DC_EVAL_VER='dc-eval-1';
/* オンライン保存（sync.js）の対象。ts をキーにして端末間で統合する */
const Rev={key:'noutogi:dc:review:v1',max:500,
  all(){return Store.get(this.key,[]).map(r=>r.ts?r:Object.assign({ts:r.id},r))},
  add(r){const a=this.all();a.push(r);this.save(a.slice(-this.max));Sync.touch()},
  save(a){Store.set(this.key,a)},
  get(id){return this.all().find(r=>r.id===id)},
  clear(){this.save([])}};
function dcResult(ev,ai){
  DC.st='result';
  const total=DC_CRIT.reduce((a,c)=>a+ev.scores[c.k].g,0)*10,lv=levelOf(total);
  const hist=Skill.hist('dc'),prev=lastOf(hist);
  const entry={score:total,lv:lv.lv,type:DC.ty.id,aud:DC.au.id,form:DC.ty.name+'・'+DC.au.name,ai,topic:DC.topic.topic,g:Object.fromEntries(DC_CRIT.map(c=>[c.k,ev.scores[c.k].g]))};
  if(ai)Skill.add('dc',entry);
  Log.add({app:'dc',mode:'dc',sec:DC.sec,score:total});
  const now_=Date.now(),rec={id:now_,ts:now_,d:today(),type:DC.ty.id,aud:DC.au.id,dur:dcPref.dur,sec:DC.sec,
    topic:DC.topic.topic,scene:DC.topic.scene||'',hints:DC.topic.hints||[],topicAi:!!DC.topic.ai,
    text:DC.text,ai,ver:ai?DC_EVAL_VER:'self',score:total,
    scores:Object.fromEntries(DC_CRIT.map(c=>[c.k,{g:ev.scores[c.k].g,r:ev.scores[c.k].r||''}])),
    parts:ev.parts||null,good:ev.good||'',next:ev.next||'',better:ev.better||''};
  Rev.add(rec);
  const d=prev&&ai?total-prev.score:null;
  dcView(rec,{fresh:true,delta:ai?(d==null?'初回の記録です':d>0?'▲ 前回より +'+d+'点':d<0?'▼ 前回より '+d+'点':'前回と同じ'):'自己評価（記録はスキルに反映されません）'})}

/* 1回分の表示。fresh=練習直後、そうでなければ「これまでの回答」から開いたとき */
function dcView(r,o){
  o=o||{};
  const ty=dcT(r.type)||{name:r.type,parts:[]},au=dcA(r.aud)||{name:r.aud},lv=levelOf(r.score);
  const dt=new Date(r.id),when=(dt.getMonth()+1)+'/'+dt.getDate()+' '+String(dt.getHours()).padStart(2,'0')+':'+String(dt.getMinutes()).padStart(2,'0');
  dcEl().innerHTML='<section class="card res dc-res">'+
   (o.fresh?'':'<button class="dc-backlink" data-act="hist">← これまでの回答</button>')+
   '<p class="sub" style="margin:0">'+(o.fresh?'':esc(when)+' ・ ')+esc(ty.name)+' ・ '+esc(au.name)+'向け ・ '+r.sec+'秒</p>'+
   '<div class="ckhero"><b>'+r.score+'</b><span><span class="cklv">Lv.'+lv.lv+' '+lv.name+'</span><br><small style="color:var(--dim)">'+esc(o.delta||(r.ai?'Claudeの評価':'自己評価'))+'</small></span></div>'+
   '<h3 class="dc-h">問題</h3><div class="dc-quote"><b>'+esc(r.topic)+'</b>'+(r.scene?'<br><span class="dc-dim">'+esc(r.scene)+'</span>':'')+'</div>'+
   '<h3 class="dc-h">あなたの回答（文字起こし）</h3><div class="dc-trans">'+dcMark(r.text)+'</div><p class="dc-dim">色付きはつなぎの言葉です（'+dcConnCount(r.text)+'個）。</p>'+
   '<h3 class="dc-h">5つの観点</h3>'+DC_CRIT.map(c=>{const x=r.scores[c.k];return '<div class="dc-crit"><span class="dc-g '+DC_GC[x.g]+'" aria-label="'+['できていない','一部できた','できた'][x.g]+'">'+DC_G[x.g]+'</span><div><b>'+c.name+'</b>'+(x.r?'<span>'+esc(x.r)+'</span>':'')+'</div></div>'}).join('')+
   (r.parts?'<h3 class="dc-h">型のパーツ</h3><ol class="dc-parts">'+r.parts.map(p=>'<li class="'+(p.ok?'ok':'ng')+'"><b>'+(p.ok?'✓':'—')+' '+esc(p.name)+'</b>'+(p.quote?'<span>「'+esc(p.quote)+'」</span>':(p.ok?'':'<span>見つかりませんでした</span>'))+'</li>').join('')+'</ol>':'')+
   (r.good?'<h3 class="dc-h">良かった点</h3><p>'+esc(r.good)+'</p>':'')+
   (r.next?'<h3 class="dc-h">次に意識すること</h3><p>'+esc(r.next)+'</p>':'')+
   (r.better?'<details class="sh-det" open><summary>お手本の話し方</summary><p class="dc-quote">'+esc(r.better)+'</p></details>':'')+
   '<div class="dc-copy"><button class="go sec" data-act="copy1" data-id="'+r.id+'">この回をまとめてコピー</button><p class="dc-dim">問題・回答・評価と評価の基準を、Claudeに貼り付けやすい形でコピーします。</p><div class="sh-msg dc-msg" role="status"></div><textarea class="sh-out dc-out" readonly hidden aria-label="コピーする内容"></textarea></div>'+
   '<p class="cknote">'+(r.ai?'評価はClaudeによるもので、同じ発話でも少し変わることがあります。':'')+'点数は5観点（各2点）を合計して10倍したものです。自分の変化を見る目安として使ってください。</p>'+
   (o.fresh?'<div class="rb"><button class="go" data-act="next">次のお題</button><button class="go sec" data-act="retalk">同じお題でもう一度</button><button class="go sec" data-act="setup">型を選び直す</button></div>':'<div class="rb"><button class="go sec" data-act="hist">一覧に戻る</button></div>')+
   '</section>';
  window.scrollTo(0,0)}

/* ---------- これまでの回答 ---------- */
function dcHist(){
  DC={st:'hist'};
  const a=Rev.all().slice().reverse();
  dcEl().innerHTML='<section class="card dc-hist">'+
   '<button class="dc-backlink" data-act="setup">← 練習の設定に戻る</button>'+
   '<h1>これまでの回答</h1><p class="dc-lead">各回の問題・回答（文字起こし）・評価を見られます。まとめてコピーして Claude に貼り付ければ、評価のしかたへのフィードバックをもらえます。</p>'+
   (a.length?'<div class="dc-copy"><h2 class="dc-h">まとめてコピー</h2><div class="seg"><button data-act="copyN" data-n="10">直近10回</button><button data-act="copyN" data-n="0">すべて（'+a.length+'回）</button></div><div class="sh-msg dc-msg" role="status"></div><textarea class="sh-out dc-out" readonly hidden aria-label="コピーする内容"></textarea></div>'+
     '<ul class="dc-list">'+a.map(r=>{const dt=new Date(r.id),ty=dcT(r.type),au=dcA(r.aud);
       return '<li><button data-act="open" data-id="'+r.id+'"><span class="dc-ls">'+r.score+'<small>点</small></span><span class="dc-lb"><b>'+esc(r.topic)+'</b><span>'+(dt.getMonth()+1)+'/'+dt.getDate()+' ・ '+esc(ty?ty.name:r.type)+' ・ '+esc(au?au.name:r.aud)+'向け'+(r.ai?'':' ・ 自己評価')+'</span></span></button></li>'}).join('')+'</ul>'+
     '<p class="dc-note">回答の記録は、成績と同じくオンラインにも保存されます（アーティファクトで開いた場合）。この端末には新しい順に'+Rev.max+'回分まで残ります。</p>'
    :'<p class="sh-empty">まだ回答の記録がありません。練習すると、ここに残ります。</p>')+
   '</section>';
  window.scrollTo(0,0)}

/* ---------- コピー用のテキスト ---------- */
function dcCritText(){return DC_CRIT.map(c=>'- '+c.name+'（'+c.k+'）：'+c.q).join('\n')}
function dcRecText(r,n){
  const ty=dcT(r.type)||{name:r.type,parts:[]},au=dcA(r.aud)||{name:r.aud,hint:''};
  const dt=new Date(r.id),when=r.d+' '+String(dt.getHours()).padStart(2,'0')+':'+String(dt.getMinutes()).padStart(2,'0');
  const L=[];
  L.push('## '+(n?'第'+n+'回 ':'')+when+'（'+r.score+'点）');
  L.push('- 型：'+ty.name+'（'+(ty.parts||[]).join(' → ')+'）');
  L.push('- 聞き手：'+au.name+(au.hint?'（'+au.hint+'）':''));
  L.push('- 時間：指定'+r.dur+'秒 / 実際'+r.sec+'秒');
  L.push('- 評価：'+(r.ai?'Claude（'+r.ver+'）':'自己評価'));
  L.push('','### 問題','お題：'+r.topic);
  if(r.scene)L.push('場面：'+r.scene);
  if(r.hints&&r.hints.length)L.push('ヒント：'+r.hints.join('、'));
  L.push('（お題の作成：'+(r.topicAi?'Claude':'用意したお題')+'）');
  L.push('','### 回答（音声認識の文字起こし）',r.text);
  L.push('','### 評価');
  for(const c of DC_CRIT){const x=r.scores[c.k];L.push('- '+c.name+'：'+['×（0）','△（1）','○（2）'][x.g]+(x.r?' '+x.r:''))}
  if(r.parts){L.push('','型のパーツ：');for(const p of r.parts)L.push('- '+(p.ok?'あり':'なし')+' '+p.name+(p.quote?'「'+p.quote+'」':''))}
  if(r.good)L.push('','良かった点：'+r.good);
  if(r.next)L.push('次に意識すること：'+r.next);
  if(r.better)L.push('','お手本の話し方：'+r.better);
  return L.join('\n')}
function dcHeadText(cnt){
  return ['# 脳研ぎ 談話構成力：回答と評価の記録（'+cnt+'回分）','',
   '以下は、日本語の口頭説明の練習アプリで、Claude（Haiku 5.5）が採点した結果です。',
   '評価のしかたを改善したいので、採点が甘い・厳しい・的外れな箇所や、評価の観点・基準・プロンプトの直し方についてフィードバックをください。','',
   '## 評価のしくみ（'+DC_EVAL_VER+'）',
   '- 回答は音声認識の文字起こしで、句読点や「えー」などの言いよどみは含まれません。発話の区切りに「。」を補っています。',
   '- 5つの観点を 2=できた / 1=一部 / 0=できていない で採点し、合計を10倍して0〜100点にしています。',
   dcCritText(),
   '- 型のパーツ（例：PREP法なら 結論→理由→具体例→結論）がそろっているかも、引用付きで判定させています。',
   '- 評価に使っているモデル：claude-haiku-5-5（quick）。','',
   '## 評価に使っているプロンプト（PREP法・上司向け・60秒の場合。〔 〕の部分は回ごとに入れ替わります）','```',
   dcEvalPrompt(DC_TYPES[0],DC_AUD[0],{topic:'〔お題〕',scene:'〔場面〕'},60,'〔実際に話した秒数〕','〔回答の文字起こし〕'),'```'].join('\n')}
function dcCopy(text,box){
  const msg=box.querySelector('.dc-msg'),out=box.querySelector('.dc-out');
  out.value=text;
  const ok=()=>{msg.textContent='コピーしました（'+text.length+'文字）。';out.hidden=true},
        ng=()=>{msg.textContent='自動でコピーできませんでした。下の欄から手動でコピーしてください。';out.hidden=false;out.focus();out.select()};
  try{navigator.clipboard.writeText(text).then(ok).catch(ng)}catch(e){ng()}}

/* ---------- 出入りとイベント ---------- */
function dcEnter(){SINK=null;dcSetup();setStatus('idle');window.scrollTo(0,0)}
function dcLeave(){clearInterval(DC.timer);cancelAnimationFrame(DC.raf);DC={st:'setup'};SINK=null;stopListening()}
dcEl().addEventListener('click',e=>{
  const t=e.target.closest('[data-type]');if(t){dcPref.type=t.dataset.type;dcSave();dcSetup();return}
  const a=e.target.closest('[data-aud]');if(a){dcPref.aud=a.dataset.aud;dcSave();dcSetup();return}
  const d=e.target.closest('[data-dur]');if(d){dcPref.dur=Number(d.dataset.dur);dcSave();dcSetup();return}
  const s=e.target.closest('[data-self]');
  if(s){DC.self[s.dataset.self]=Number(s.dataset.g);s.parentNode.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===s));const btn=dcEl().querySelector('[data-act="selfdone"]');if(btn)btn.disabled=Object.keys(DC.self).length<DC_CRIT.length;return}
  const b=e.target.closest('[data-act]');if(!b)return;
  switch(b.dataset.act){
    case 'start':dcStart();break;
    case 'talk':dcTalk();break;
    case 'done':dcDone();break;
    case 'cancel':dcLeave();dcSetup();break;
    case 'setup':dcLeave();dcSetup();break;
    case 'next':dcStart();break;
    case 'retalk':DC.why='';dcTalk();break;
    case 'hist':dcLeave();dcHist();break;
    case 'open':{const r=Rev.get(Number(b.dataset.id));if(r){DC={st:'view'};dcView(r)}break}
    case 'copy1':{const r=Rev.get(Number(b.dataset.id));if(r)dcCopy(dcHeadText(1)+'\n\n'+dcRecText(r),b.closest('.dc-copy'));break}
    case 'copyN':{const n=Number(b.dataset.n),a=Rev.all(),sel=n?a.slice(-n):a;dcCopy(dcHeadText(sel.length)+'\n\n'+sel.map((r,i)=>dcRecText(r,i+1)).join('\n\n'),b.closest('.dc-copy'));break}
    case 'selfdone':dcResult({scores:Object.fromEntries(DC_CRIT.map(c=>[c.k,{g:DC.self[c.k],r:''}])),parts:null},false);break}});
$('#dcBack').onclick=()=>nav('train');
