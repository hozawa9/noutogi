/* 脳研ぎ: 語想起・文産出力（流暢性 / N-Back連想 / 即興ワンフレーズ / スキルチェック） */
/* ---------- data ---------- */
const TOPICS=[{h:'か'},{h:'さ'},{h:'た'},{h:'な'},{h:'は'},{h:'ま'},{h:'あ'},{h:'い'},{h:'こ'},{h:'し'},{h:'と'},{h:'ふ'},
{t:'台所にあるもの'},{t:'丸いもの'},{t:'感情を表す言葉'},{t:'動物'},{t:'果物・野菜'},{t:'乗り物'},{t:'赤いもの'},{t:'学校にあるもの'},{t:'職業'},{t:'国の名前'},{t:'体の部位'},{t:'冷たいもの'},{t:'楽器'},{t:'海にあるもの・いるもの'},{t:'スポーツ'},{t:'天気・自然現象'},{t:'柔らかいもの'},{t:'文房具'},{t:'四角いもの'},{t:'甘い食べ物'}];
const STIM=[['海','うみ',['波','魚','砂浜','夏','船','青']],['りんご','りんご',['赤','果物','青森','ジュース','アップル']],['桜','さくら',['春','花見','ピンク','花','入学']],['車','くるま',['運転','タイヤ','道路','エンジン','ドライブ']],['猫','ねこ',['犬','ペット','ニャー','ネズミ','肉球']],['雪','ゆき',['冬','白','雪だるま','スキー','寒い']],['月','つき',['夜','満月','うさぎ','星','太陽']],['時計','とけい',['時間','針','腕時計','アラーム','秒']],['電車','でんしゃ',['駅','線路','通勤','新幹線','切符']],['カレー','かれー',['ライス','スパイス','インド','辛い','ルー']],['山','やま',['登山','富士山','川','頂上','森']],['眼鏡','めがね',['レンズ','視力','サングラス','目','フレーム']],['手紙','てがみ',['郵便','切手','封筒','ポスト','便箋']],['傘','かさ',['雨','梅雨','長靴','カッパ','日傘']],['卵','たまご',['鶏','黄身','オムレツ','目玉焼き','ゆで卵']],['ピアノ','ぴあの',['鍵盤','音楽','演奏','楽器','ドレミ']],['医者','いしゃ',['病院','看護師','薬','診察','白衣']],['空','そら',['雲','青','鳥','飛行機','天気']],['鉛筆','えんぴつ',['消しゴム','ノート','書く','芯','文房具']],['コーヒー','こーひー',['カフェ','苦い','豆','紅茶','ミルク']],['夏','なつ',['海','暑い','花火','スイカ','夏休み']],['魚','さかな',['海','寿司','釣り','刺身','水槽']],['靴','くつ',['靴下','足','スニーカー','歩く']],['机','つくえ',['椅子','勉強','引き出し','教室']],['花火','はなび',['夏','祭り','夜空','浴衣','打ち上げ']],['冷蔵庫','れいぞうこ',['冷たい','台所','牛乳','冷凍','食材']],['カメラ','かめら',['写真','レンズ','撮影','シャッター','スマホ']],['地図','ちず',['道','旅行','国','方角','ナビ']],['風','かぜ',['台風','涼しい','扇風機','嵐','風鈴']],['バナナ','ばなな',['黄色','果物','猿','皮','南国']],['先生','せんせい',['学校','生徒','授業','黒板','教師']],['太陽','たいよう',['光','夏','暑い','月','晴れ']],['ギター','ぎたー',['弦','音楽','バンド','ロック','楽器']],['宇宙','うちゅう',['星','ロケット','銀河','月','惑星']],['帽子','ぼうし',['頭','麦わら','キャップ','日差し']],['イルカ','いるか',['海','水族館','ジャンプ','クジラ']],['お茶','おちゃ',['緑茶','湯のみ','急須','抹茶']]].map(([d,r,a])=>({d,r,a}));
const NOUNS=[['雨',['雨','あめ']],['駅',['駅','えき']],['猫',['猫','ねこ']],['手紙',['手紙','てがみ']],['コーヒー',['こーひー','珈琲']],['公園',['公園','こうえん']],['電車',['電車','でんしゃ']],['夢',['夢','ゆめ']],['窓',['窓','まど']],['傘',['傘','かさ']],['友達',['友達','友だち','ともだち']],['先生',['先生','せんせい']],['パン',['ぱん']],['写真',['写真','しゃしん']],['月',['月','つき']],['鍵',['鍵','かぎ']],['時計',['時計','とけい']],['図書館',['図書館','としょかん']],['台所',['台所','だいどころ','きっちん']],['自転車',['自転車','じてんしゃ']],['花',['花','はな']],['財布',['財布','さいふ']],['屋上',['屋上','おくじょう']],['朝',['朝','あさ']]];
const VERBS=[['急ぐ',['急','いそ']],['笑う',['笑','わら']],['忘れる',['忘','わすれ']],['走る',['走','はし']],['待つ',['待','まっ','まち','まつ']],['探す',['探','さが']],['眠い',['眠','ねむ']],['光る',['光','ひか']],['選ぶ',['選','えら']],['驚く',['驚','おどろ']],['静か',['静','しず']],['温かい',['温','暖','あたた']],['借りる',['借','かり']],['届く',['届','とど']],['迷う',['迷','まよ']],['懐かしい',['懐','なつか']],['開ける',['開','あけ']]];

/* ---------- AI judge (Claude Haiku 5.5) ---------- */
async function ask(prompt){if(!(opt.sem&&SAMPLE))return null;try{const v=await SAMPLE.json(prompt,{model:'claude-haiku-5-5',modelTier:'quick'});return v&&typeof v==='object'?v:null}catch(e){if(e&&e.code==='not_granted')SAMPLE=null;return null}}
const aiOn=()=>!!(opt.sem&&SAMPLE);
const SEMOPT=['AI判定','sem',[[true,'Claudeで厳密判定'],[false,'簡易判定']]];

/* ---------- mode: fluency ---------- */
const Fluency={
  title:'お題に沿って、思いつく言葉を次々に声に出す',
  desc:'言語流暢性課題。単語を言うだけで自動でカウント。Claudeが読み・頭文字・お題への当てはまりを厳密に判定し、条件外や重複（同じ読みを含む）は取り消されます。判定中の語は薄く表示されます。',
  opts:[['制限時間','fdur',[[45,'45秒'],[60,'60秒']]],SEMOPT],
  topic(){return R.tp.h?'「'+R.tp.h+'」から始まる言葉':R.tp.t},
  start(cfg){const tp=(cfg&&cfg.tp)||pick(TOPICS);R={tp,dur:(cfg&&cfg.dur)||opt.fdur,t0:now(),words:[],set:new Set(),reads:new Set(),last:now(),pend:[],onEnd:cfg&&cfg.onEnd};R.end=R.t0+R.dur*1000;
    $('#plabel').textContent='お題 ・ 思いつくだけ声に出す';$('#prompt').textContent=this.topic();interimEl.dataset.ph='単語を次々に言ってください';this.count()},
  count(){const ok=R.words.filter(w=>w.st==='ok').length,pd=R.words.filter(w=>w.st==='pend').length;$('#count').innerHTML='<b>'+ok+'</b> 語'+(pd?'　判定中 '+pd:'')},
  answer(text,onset){if(R.ending)return;let first=true;
    for(const p of text.split(/[\s、。,，・]+/).filter(Boolean)){const n=norm(p);if(!n)continue;
      if(R.set.has(n)){sfx.bad();fb('重複: '+p,'bad');continue}
      const f=firstKana(p);
      if(R.tp.h&&f&&f!==R.tp.h){sfx.bad();fb('「'+R.tp.h+'」で始まっていません: '+p,'bad');continue}
      const t=first?onset:now();first=false;const gap=Math.max(0,(t-R.last)/1000);R.last=now();
      R.set.add(n);const w={w:p,n,gap,st:'pend'};R.words.push(w);w.el=addChip(p);
      if(aiOn()){w.el.className='pend';sfx.tick();R.pend.push(this.judge(R,w))}
      else{w.st='ok';w.unk=!!(R.tp.h&&!f);if(w.unk)w.el.className='unk';sfx.ok();fb('+1 '+p,'ok')}}
    this.count()},
  async judge(r,w){
    const head=r.tp.h;
    const res=await ask('あなたは日本語の言語流暢性課題の厳格な採点者です。甘い採点はしません。\nお題: '+(head?'「'+head+'」から始まる言葉':'「'+r.tp.t+'」に当てはまる言葉')+'\n回答（音声認識結果）:「'+w.w+'」\n\n判定ルール:\n1. 実在する日本語の単語（一般的な名詞・名詞句）であること。文、意味不明な音、造語は不合格。\n2. '+(head?'読み（ひらがな）の最初の文字が「'+head+'」と完全に一致すること。濁音・半濁音・小書き文字は別の文字として扱う（例:「が」「ぱ」は「か」「は」ではない）。人名・地名・商品名などの固有名詞は不合格。':'一般的な感覚で、そのお題に明確に当てはまること。こじつけ、まれな状況でのみ当てはまるもの、お題の言葉そのもの、上位概念（例: お題「動物」に「生き物」）は不合格。お題が国名などを求める場合を除き固有名詞は不合格。')+'\n3. 音声認識の同音の誤変換と思われる場合だけ、お題に合う同音語として判定してよい。\n\nJSONだけを返してください: {"reading":"回答の読みをひらがなで","ok":true または false,"reason":"15字以内の日本語"}');
    if(w.st==='gone')return;
    if(!res){w.st='ok';w.unk=!!head;w.el.className=head?'unk':'';if(r===R)this.count();return}
    const rd=norm(String(res.reading||''));let ok=!!res.ok,why=String(res.reason||'').slice(0,40);
    if(ok&&head&&rd&&rd[0]!==head){ok=false;why='読み「'+rd+'」は「'+head+'」で始まらない'}
    if(ok&&rd&&r.reads.has(rd)){ok=false;why='同じ読みの言葉が既出'}
    if(ok){w.st='ok';w.rd=rd;if(rd)r.reads.add(rd);w.el.className='';if(r===R){sfx.ok();fb('○ '+w.w+(rd&&rd!==w.n?'（'+rd+'）':''),'ok')}}
    else{w.st='ng';w.why=why;r.set.delete(w.n);w.el.className='ng';setTimeout(()=>w.el.remove(),1600);if(r===R){sfx.bad();fb('✕ '+w.w+'：'+(why||'条件外'),'bad')}}
    if(r===R)this.count()},
  wait(){return Promise.race([Promise.all(R.pend),new Promise(res=>setTimeout(res,6000))])},
  undo(){const w=[...R.words].reverse().find(x=>x.st==='ok'||x.st==='pend');if(!w){fb('取り消す単語がありません');return}
    w.st='gone';R.set.delete(w.n);if(w.rd)R.reads.delete(w.rd);w.el.remove();this.count();fb('取り消し: '+w.w)},
  skip(){discardHeard();fb('聞き取り中の内容を破棄しました')},
  tick(t){const left=Math.max(0,R.end-t);setClock(left,R.dur*1000);if(!left){if(R.onEnd){if(!R.ending){R.ending=true;R.onEnd()}}else finish()}},
  stats(){const el=Math.min(now(),R.end)-R.t0,min=Math.max(el,1000)/60000,ok=R.words.filter(w=>w.st==='ok'),ng=R.words.filter(w=>w.st==='ng'),tot=ok.length,rt=tot?ok.reduce((a,b)=>a+b.gap,0)/tot:0;
    return{total:tot,wpm:r1(tot/min),rt:r2(rt),score:tot,sub:'お題: '+this.topic()+' ・ '+R.dur+'秒 ・ 不合格 '+ng.length+'語',
      det:'<li class="wl">'+(ok.map(w=>'<span>'+esc(w.w)+(w.unk?' ?':'')+'</span>').join('')||'<span>なし</span>')+'</li>'+ng.map(w=>'<li class="x">✕ '+esc(w.w)+'<em>'+esc(w.why||'条件外')+'</em></li>').join('')}}
};

/* ---------- mode: n-back ---------- */
const TRIALS=15;
const NBack={
  title:'前に出た単語を思い出して、声でつなげる',
  desc:'単語が1つずつ表示（読み上げ）されます。今の単語ではなく「N個前」の単語に対して、関連語・類義語、またはしりとりの続きを声で答えます。Claudeが読みと関連の強さを判定し、弱い関連や条件違反は不合格（制限時間内なら言い直せます）。',
  opts:[['さかのぼる数','n',[[1,'1-Back'],[2,'2-Back']]],['ルール','rule',[['assoc','関連語・類義語'],['shiri','しりとり']]],['読み上げ','tts',[[true,'オン'],[false,'オフ']]],SEMOPT],
  start(){const n=opt.n,seq=[];let pool=shuffle(STIM);while(seq.length<n+TRIALS){if(!pool.length)pool=shuffle(STIM);const w=pool.pop();if(seq.length&&seq[seq.length-1]===w)continue;seq.push(w)}
    R={n,rule:opt.rule,seq,i:-1,trials:[],tStim:0,dl:0,ans:false,adv:0,t0:now(),miss:0,err:0,checking:false};interimEl.dataset.ph='…';this.next()},
  rt(){return R.rule==='shiri'?'しりとりで続く言葉':'関連語・類義語'},
  next(){clearTimeout(R.adv);R.i++;if(R.i>=R.seq.length){finish();return}
    const w=R.seq[R.i],memo=R.i<R.n;R.ans=false;R.tStim=0;R.wait=memo;R.checking=false;
    $('#prompt').innerHTML='<ruby>'+esc(w.d)+'<rt>'+esc(w.r)+'</rt></ruby>';
    $('#plabel').textContent=memo?'覚えてください（'+(R.i+1)+'/'+R.n+'）':R.n+'つ前の単語に → '+this.rt();
    interimEl.dataset.ph=memo?'覚えるだけ':R.n+'つ前の単語の'+this.rt()+'を言う';
    $('#count').innerHTML=memo?'':'<b>'+(R.i-R.n+1)+'</b> / '+TRIALS;
    say(w.r).then(()=>{if(R&&R.seq[R.i]===w&&M===NBack){R.tStim=now();R.dl=R.tStim+8000;E.onset=0;if(memo)R.adv=setTimeout(()=>this.next(),1600)}})},
  reject(text,why){R.err++;sfx.bad();fb('✕ '+text+' — '+why,'bad')},
  accept(tg,text,mark,lat,why){R.ans=true;R.trials.push({tg,ans:text,mark,lat,why});sfx.ok();
    fb(mark+' '+tg.d+' → '+text+'　'+Math.round(lat*1000)+'ms'+(why?'　'+why:''),'ok');addChip(tg.d+'→'+text);R.adv=setTimeout(()=>this.next(),1300)},
  shiri(tg,rd){const need=lastKana(tg.r),f=rd[0]||'',g=SMALL[f]||f;if(g!==need)return '「'+need+'」で始まる言葉が必要です（読み: '+rd+'）';if(rd.slice(-1)==='ん')return '「ん」で終わっています';return ''},
  answer(text,onset){if(R.checking)return;if(R.wait||R.ans||!R.tStim){fb('まだ回答のタイミングではありません');return}
    const r=R,tg=r.seq[r.i-r.n],cur=r.seq[r.i],a=norm(text),lat=Math.max(0,(onset-r.tStim)/1000);
    if(a===norm(tg.d)||a===norm(tg.r))return this.reject(text,'対象の単語そのものです');
    if(r.rule==='assoc'&&(a===norm(cur.d)||a===norm(cur.r)))return this.reject(text,'今の単語ではなく'+r.n+'つ前の単語に');
    if(aiOn())return this.ai(r,tg,text,lat);
    this.local(tg,text,lat)},
  local(tg,text,lat){let mark='○';const a=norm(text);
    if(R.rule==='shiri'){if(firstKana(text)){const e=this.shiri(tg,a);if(e)return this.reject(text,e)}else mark='?'}
    else if(tg.a.some(x=>{const z=norm(x);return a.includes(z)||(a.length>=2&&z.includes(a))}))mark='◎';
    this.accept(tg,text,mark,lat)},
  async ai(r,tg,text,lat){r.checking=true;const c0=now();fb('判定中…');
    const cur=r.seq[r.i];
    const p=r.rule==='shiri'
      ?'あなたは日本語のしりとりの厳格な審判です。\n回答（音声認識結果）:「'+text+'」\n回答の最も自然な読みをひらがなで答え、それがしりとりで使える一般的な名詞かを判定してください。動詞・形容詞・文・意味不明な語・人名や地名などの固有名詞は不可。同音の誤変換と思われる場合だけ、名詞として成立する同音語で判断してよい。\nJSONだけを返してください: {"reading":"ひらがな","noun":true または false,"reason":"15字以内の日本語"}'
      :'あなたは連想語テストの厳格な採点者です。甘い採点はしません。\n対象語:「'+tg.d+'（'+tg.r+'）」\n回答（音声認識結果）:「'+text+'」\n回答が対象語の関連語または類義語として適切かを1〜5で採点してください。\n5 = 定番の連想、または明確な類義語\n4 = 多くの人がすぐ納得する明確な関連\n3 = つながりは説明できるが弱い・遠い\n2 = こじつけ\n1 = 無関係、意味不明、実在しない語、対象語の単なる表記違い\n別の単語「'+cur.d+'」とだけ関連し、対象語とは関連が弱い場合は2以下。\n例: 海→波 5、海→青 4、海→タオル 3、海→鉛筆 1\nJSONだけを返してください: {"score":1〜5の整数,"reason":"15字以内の日本語"}';
    const res=await ask(p);
    if(R!==r||M!==NBack)return;
    r.checking=false;r.dl+=now()-c0;
    if(!res)return this.local(tg,text,lat);
    if(r.rule==='shiri'){const rd=norm(String(res.reading||''));if(!res.noun)return this.reject(text,String(res.reason||'名詞ではありません').slice(0,40));if(!rd)return this.local(tg,text,lat);const e=this.shiri(tg,rd);if(e)return this.reject(text,e);this.accept(tg,text,'○',lat,'（'+rd+'）')}
    else{const sc=Number(res.score),why=String(res.reason||'').slice(0,40);if(!(sc>=4))return this.reject(text,(isNaN(sc)?'':sc+'点 ')+(why||'関連が弱い'));this.accept(tg,text,sc>=5?'◎':'○',lat,sc+'点 '+why)}},
  undo(){if(R.checking)return;if(R.ans&&R.adv){clearTimeout(R.adv);R.trials.pop();R.ans=false;$('#chips').firstElementChild?.remove();E.onset=0;fb('やり直し：もう一度どうぞ')}else{discardHeard();fb('聞き取り中の内容を破棄しました')}},
  skip(){if(R.checking)return;if(R.wait||R.ans){discardHeard();return}R.ans=true;R.miss++;const tg=R.seq[R.i-R.n];R.trials.push({tg,ans:null,lat:null});fb('スキップ（対象: '+tg.d+'）');R.adv=setTimeout(()=>this.next(),900)},
  tick(t){if(!R.tStim||R.wait||R.ans){setClock(1,1,'');return}if(R.checking)return;const left=Math.max(0,R.dl-t);setClock(left,8000);
    if(!left){R.ans=true;R.miss++;const tg=R.seq[R.i-R.n];R.trials.push({tg,ans:null,lat:null});sfx.bad();fb('時間切れ（対象: '+tg.d+'）','bad');R.adv=setTimeout(()=>this.next(),1300)}},
  stats(){const ok=R.trials.filter(x=>x.ans),lat=ok.length?ok.reduce((a,b)=>a+b.lat,0)/ok.length:0,min=Math.max(now()-R.t0,1000)/60000;
    return{total:ok.length,wpm:r1(ok.length/min),rt:r2(lat),score:ok.length,sub:R.n+'-Back ・ '+this.rt()+' ・ 正解 '+ok.length+'/'+TRIALS+' ・ 不合格の回答 '+R.err+'回',
      det:R.trials.map(x=>'<li'+(x.ans?'':' class="x"')+'>'+esc(x.tg.d)+' → '+(x.ans?esc(x.ans)+' '+x.mark+(x.why?' '+esc(x.why):''):'—')+'<em>'+(x.ans?Math.round(x.lat*1000)+' ms':'未回答')+'</em></li>').join('')}}
};

/* ---------- mode: phrase ---------- */
const ROUNDS=5;
const Phrase={
  title:'キーワードを全部使って、自然な一文を言い切る',
  desc:'2〜3個のキーワードを使った一文を、途切れずに一息で言い切ります（約1.2秒黙ると区切り。区切れたらキーワードは未使用に戻ります）。全部入っていて、文として意味が通ればクリア。',
  opts:[['制限時間','pdur',[[20,'20秒'],[30,'30秒']]],['キーワード数','pk',[[2,'2語'],[3,'3語']]],['AI判定','sem',[[true,'Claudeで厳密判定'],[false,'文法のみ']]]],
  start(cfg){R={round:0,t0:now(),res:[],chars:0,plan:cfg&&cfg.plan,max:cfg&&cfg.plan?cfg.plan.length:ROUNDS,onEnd:cfg&&cfg.onEnd};interimEl.dataset.ph='一文で言い切ってください';$('#kws').hidden=false;this.next()},
  next(){if(R.round>=R.max){if(R.onEnd){if(!R.ending){R.ending=true;R.onEnd()}return}finish();return}const pl=R.plan&&R.plan[R.round];R.round++;
    if(pl){R.kw=pl.words.map(kwOf);R.dur=pl.dur}else{const nn=shuffle(NOUNS).slice(0,opt.pk-1),vv=pick(VERBS);R.kw=shuffle([...nn,vv]).map(([w,m])=>({w,m,hit:false}));R.dur=opt.pdur}R.heard='';R.rs=now();R.end=R.rs+R.dur*1000;R.done=false;
    $('#plabel').textContent='ラウンド '+R.round+' / '+R.max+' ・ すべての言葉を使って一文';$('#prompt').textContent='';$('#count').textContent='';this.draw()},
  match(k,s){const n=norm(s);return k.m.some(m=>n.includes(norm(m)))},
  draw(pv){$('#kws').innerHTML=R.kw.map(k=>'<span class="'+(k.hit?'hit':pv&&this.match(k,pv)?'pv':'')+'">'+esc(k.w)+'</span>').join('')},
  preview(t){if(R&&!R.done&&M===Phrase)this.draw(t)},
  reset(ms){clearTimeout(R.rT);R.rT=setTimeout(()=>{if(R&&M===Phrase&&!R.done&&!R.checking){R.kw.forEach(k=>k.hit=false);this.draw()}},ms)},
  grammar(t){const n=norm(t);return n.length>=8&&/[はがをにでともへ]/.test(n.slice(1,-1))&&/[ぁ-ゖ]$/.test(n)&&!/[をにでがはへとも]$/.test(n)},
  answer(text){if(R.done||R.checking)return;R.chars+=norm(text).length;R.heard=text;
    R.kw.forEach(k=>k.hit=this.match(k,text));this.draw();$('#count').textContent='「'+text+'」';
    const miss=R.kw.filter(k=>!k.hit);
    if(miss.length){sfx.bad();fb((miss.length<R.kw.length?'途切れたのでリセット。':'')+'足りない言葉: '+miss.map(k=>k.w).join('・'),'bad');this.reset(1000);return}
    if(!this.grammar(text)){sfx.bad();fb('文として言い切れていません。述語まで一息で','bad');this.reset(1000);return}
    this.judge(text)},
  async judge(text){const r=R;r.checking=true;const c0=now();fb('意味をチェック中…');
    let res=null,note='';
    if(opt.sem&&SAMPLE){try{res=await SAMPLE.json('あなたは日本語スピーキング訓練の厳格な採点者です。甘い採点はしません。\n課題: キーワード「'+r.kw.map(k=>k.w).join('」「')+'」をすべて使い、意味の通る自然な日本語の1文を言う。\n発話（音声認識結果）:「'+text+'」\n\n次の観点を順に確認し、1〜5で採点してください。\nA. 文法: 主語・目的語・述語の関係が正しく、助詞の誤りがなく、述語まで言い切っているか。\nB. 意味のつながり: 文の前後が論理的につながり、1つの状況や出来事を表しているか。\nC. 常識性: 現実にありえる状況か。物理的・常識的に不自然な組み合わせ（例: 猫が手紙を書く、駅が笑う）は、比喩として明確に成立していない限り減点。\nD. キーワードの自然さ: 各キーワードが本来の意味で自然な役割を果たしているか。無理に並べた・置いただけ・羅列は不合格。\n\n採点基準:\n5 = 自然でそのまま日常で使える文\n4 = ほぼ自然。軽い言い回しの硬さのみ\n3 = 意味は推測できるが不自然・こじつけがある\n2 = 意味が通らない部分がある\n1 = 単語の羅列、支離滅裂、途中で切れている\n音声認識による明らかな同音の誤変換（例: 「雨」が「飴」）だけは減点しない。それ以外は書かれた通りに判断する。\n\n例:\n「雨が降ってきたので、駅まで急いだ。」(雨・駅・急ぐ) → 5\n「雨の駅で急ぐ。」→ 3（状況が曖昧で文として薄い）\n「駅が雨を急いで食べた。」→ 1（意味不明）\n「急ぐ、雨、駅、という感じです。」→ 1（羅列）\n「友達に借りた傘を電車に忘れてしまった。」(傘・電車・忘れる) → 5\n「猫は手紙を急いで書いた。」→ 2（常識的にありえない）\n\nJSONだけを返してください: {"score": 1〜5の整数, "reason": "減点理由または良い点を25字以内の日本語で"}',{model:'claude-haiku-5-5',modelTier:'quick'})}catch(e){if(e&&e.code==='not_granted')SAMPLE=null;note='（意味チェック不可・文法のみで判定）'}}
    else note=opt.sem?'（意味チェックはこの環境では不可・文法のみ）':'';
    if(R!==r||M!==Phrase)return;
    r.end+=now()-c0;r.checking=false;
    const sc=res&&typeof res==='object'?Number(res.score):NaN;const ok=res&&typeof res==='object'?sc>=4:true;const why=res&&typeof res.reason==='string'?(isNaN(sc)?'':sc+'点 ')+res.reason.slice(0,60):'';
    if(!ok){sfx.bad();fb('✕ '+(why||'意味が通っていません'),'bad');this.reset(1200);return}
    r.done=true;const t=(now()-r.rs)/1000-(now()-c0)/1000;r.res.push({kw:r.kw.map(k=>k.w),s:text,t,ok:true,why,sc:isNaN(sc)?null:sc});sfx.ok();fb('クリア！ '+r1(t)+'秒 '+(why||note),'ok');setTimeout(()=>R===r&&M===Phrase&&this.next(),1900)},
  undo(){if(R.done||R.checking)return;R.heard='';R.kw.forEach(k=>k.hit=false);this.draw();$('#count').textContent='';discardHeard();fb('リセット：最初から言い直してください')},
  skip(){if(R.done||R.checking)return;R.done=true;R.res.push({kw:R.kw.map(k=>k.w),s:R.heard,t:null,ok:false});fb('スキップ');setTimeout(()=>R&&M===Phrase&&this.next(),700)},
  tick(t){if(R.done||R.checking){return}const left=Math.max(0,R.end-t);setClock(left,R.dur*1000);
    if(!left){R.done=true;R.res.push({kw:R.kw.map(k=>k.w),s:R.heard,t:null,ok:false});sfx.bad();fb('時間切れ','bad');setTimeout(()=>R&&M===Phrase&&this.next(),1300)}},
  stats(){const ok=R.res.filter(x=>x.ok),rt=ok.length?ok.reduce((a,b)=>a+b.t,0)/ok.length:0,min=Math.max(now()-R.t0,1000)/60000,words=Math.round(R.chars/2);
    return{total:words,wpm:r1(words/min),rt:r2(rt),score:ok.length,wl:'発話ペース（語/分・2文字=1語換算）',sub:'クリア '+ok.length+'/'+ROUNDS+' ・ 発話 '+R.chars+'文字',
      det:R.res.map(x=>'<li'+(x.ok?'':' class="x"')+'>'+esc(x.kw.join('・'))+'：'+(esc(x.s)||'—')+(x.why?'（'+esc(x.why)+'）':'')+'<em>'+(x.ok?r1(x.t)+'秒':'未クリア')+'</em></li>').join('')}}
};
/* ---------- skill check（語想起・文産出力のスキルチェック） ---------- */
/* 尺度は暫定。満点の目安（頭文字 18語 / カテゴリ 28語 /45秒）は開発者が仮置きした値で、医学的な基準ではない */
const FORMS=[
  {id:'A',letter:'か',cat:'動物',p1:['傘','忘れる'],p2:['駅','手紙','急ぐ']},
  {id:'B',letter:'さ',cat:'乗り物',p1:['コーヒー','待つ'],p2:['公園','友達','笑う']},
  {id:'C',letter:'た',cat:'台所にあるもの',p1:['窓','開ける'],p2:['図書館','写真','探す']}];
const LEVELS=[{min:0,lv:1,name:'入門'},{min:20,lv:2,name:'基礎'},{min:40,lv:3,name:'標準'},{min:60,lv:4,name:'応用'},{min:80,lv:5,name:'上級'}];
const levelOf=s=>LEVELS.filter(l=>s>=l.min).pop();
const kwOf=w=>{const e=NOUNS.find(x=>x[0]===w)||VERBS.find(x=>x[0]===w);return{w:e[0],m:e[1],hit:false}};
const Check={
  title:'いまの力を測る',
  desc:'固定の課題で、語想起と文産出の現在地を約3分で測ります。頭文字とカテゴリでの言葉出しを1回ずつ、キーワードを使った一文づくりを2回行い、0〜100のスコアとレベル（Lv.1〜5）を出します。結果は記録され、ホームと成績に反映されます。',
  opts:[],
  start(){const h=Skill.hist('wr'),f=FORMS[h.length%FORMS.length];
    CK={active:true,form:f,ai:aiOn(),t0:now(),i:-1,parts:[],timer:0,stages:[
      {type:'flu',label:'言葉出し（頭文字）',tp:{h:f.letter},dur:45,full:18,topic:'「'+f.letter+'」から始まる言葉'},
      {type:'flu',label:'言葉出し（カテゴリ）',tp:{t:f.cat},dur:45,full:28,topic:f.cat},
      {type:'phr',label:'一文づくり（2語）',words:f.p1,dur:30},
      {type:'phr',label:'一文づくり（3語）',words:f.p2,dur:30}]};
    R=null;M=Check;ckNext()}
};
function ckNext(){
  CK.i++;if(CK.i>=CK.stages.length){ckFinish();return}
  const s=CK.stages[CK.i];R=null;M=Check;cancelAnimationFrame(raf);
  $('#chips').innerHTML='';$('#count').textContent='';showInterim('');$('#fb').textContent='';
  $('#plabel').textContent='スキルチェック '+(CK.i+1)+' / '+CK.stages.length+' ・ '+s.label;
  if(s.type==='flu'){$('#kws').hidden=true;$('#prompt').textContent=s.topic}
  else{$('#prompt').textContent='';$('#kws').hidden=false;$('#kws').innerHTML=s.words.map(w=>'<span>'+esc(w)+'</span>').join('')}
  interimEl.dataset.ph='まもなく始まります';
  let c=3;setClock(1,1,String(c));clearInterval(CK.timer);
  CK.timer=setInterval(()=>{c--;if(c<=0){clearInterval(CK.timer);ckStage(s)}else setClock(1,1,String(c))},1000)}
function ckStage(s){
  if(!CK.active)return;
  $('#chips').innerHTML='';showInterim('');sfx.go();
  if(s.type==='flu'){$('#kws').hidden=true;M=Fluency;Fluency.start({tp:s.tp,dur:s.dur,onEnd:ckStageEnd})}
  else{M=Phrase;Phrase.start({plan:[{words:s.words,dur:s.dur}],onEnd:ckStageEnd})}
  $('#plabel').textContent='スキルチェック '+(CK.i+1)+' / '+CK.stages.length+' ・ '+s.label;
  cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
async function ckStageEnd(){
  const s=CK.stages[CK.i],r=R;cancelAnimationFrame(raf);
  if(r&&M.wait){fb('判定中…');await M.wait()}
  if(!CK.active||R!==r)return;
  let part;
  if(s.type==='flu'){
    const ok=r.words.filter(w=>w.st==='ok'),ng=r.words.filter(w=>w.st==='ng');
    part={type:'flu',label:s.label,topic:s.topic,count:ok.length,ng:ng.length,full:s.full,score:Math.min(100,Math.round(ok.length/s.full*100))}}
  else{
    const x=r.res[0]||{ok:false};
    const q=x.ok?(x.sc!=null?Math.round((x.sc-1)/4*100):70):0;
    part={type:'phr',label:s.label,topic:s.words.join('・'),ok:!!x.ok,sc:x.sc==null?null:x.sc,sec:x.t?Math.round(x.t*10)/10:null,score:q}}
  CK.parts.push(part);R=null;setTimeout(ckNext,500)}
function ckFinish(){
  CK.active=false;clearInterval(CK.timer);R=null;stopListening();sfx.end();
  const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
  const fl=CK.parts.filter(p=>p.type==='flu'),ph=CK.parts.filter(p=>p.type==='phr');
  const total=Math.round((avg(fl.map(p=>p.score))+avg(ph.map(p=>p.score)))/2),lv=levelOf(total);
  const hist=Skill.hist('wr'),prev=hist[hist.length-1];
  const entry={score:total,lv:lv.lv,form:CK.form.id,ai:CK.ai,parts:CK.parts};
  Skill.add('wr',entry);Log.add({app:'wr',mode:'check',sec:Math.round((now()-CK.t0)/1000),score:total});
  renderCheckResult(entry,prev);show('ckres')}
function ckAbort(silent){
  clearInterval(CK.timer);CK.active=false;cancelAnimationFrame(raf);R=null;stopListening();
  if(!silent){renderSetup();show('setup')}}
function renderCheckResult(e,prev){
  const lv=levelOf(e.score);
  $('#ckScore').textContent=e.score;
  $('#ckLv').textContent='Lv.'+lv.lv+' '+lv.name;
  const d=prev?e.score-prev.score:null;
  $('#ckDelta').textContent=prev?(d>0?'▲ 前回より +'+d+'点':d<0?'▼ 前回より '+d+'点':'前回と同じ（'+prev.score+'点）'):'初回の記録です。次回から変化が見られます';
  $('#ckParts').innerHTML=e.parts.map(p=>{
    const det=p.type==='flu'?p.count+'語（満点の目安 '+p.full+'語）'+(p.ng?' ・ 不合格 '+p.ng+'語':''):(p.ok?(p.sc!=null?p.sc+'点':'クリア')+(p.sec!=null?' ・ '+p.sec+'秒':''):'未クリア');
    return '<div class="ckrow"><div class="ckl"><span>'+esc(p.label)+'</span><em>'+esc(p.topic)+'</em></div><div class="ckbar"><i style="width:'+p.score+'%"></i></div><b>'+p.score+'</b><small>'+esc(det)+'</small></div>'}).join('');
  $('#ckNote').textContent=(e.ai?'':'AI判定が使えなかったため、簡易判定で測っています（精度は低めです）。 ')+'スコアは暫定の尺度です。診断や他人との比較ではなく、自分の変化を見るための目安として使ってください。'}
function renderCheckSetup(){
  $('#go').lastChild.textContent='スキルチェックを始める';
  $('#sTitle').textContent=Check.title;$('#sDesc').textContent=Check.desc;
  $('#opts').innerHTML='<div class="ckinfo"><b>内容（約3分）</b><ul><li>言葉出し（頭文字）45秒</li><li>言葉出し（カテゴリ）45秒</li><li>一文づくり（2語）30秒</li><li>一文づくり（3語）30秒</li></ul><p>回ごとに課題が変わり、同じ難しさで測ります。途中で終了すると記録されません。</p></div>';
  const h=Skill.hist('wr'),l=h[h.length-1];
  $('#bestNum').innerHTML=(l?l.score:'-')+'<small>'+(l?'前回 Lv.'+l.lv+'（'+l.d+'）':'まだ測っていません')+'</small>';
  const last=h.slice(-7);
  $('#bars').innerHTML=last.map((x,i)=>'<div class="'+(i===last.length-1?'td':'')+'" title="'+x.score+'点"><i style="height:'+Math.round(x.score/100*52+3)+'px"></i>'+x.d.slice(5).replace('-','/')+'</div>').join('')}

const MODES={fluency:Fluency,nback:NBack,phrase:Phrase,check:Check};

function renderSetup(){if(mode==='check'){renderCheckSetup();return}
  $('#go').lastChild.textContent='スタートして話す';const m=MODES[mode];$('#sTitle').textContent=m.title;$('#sDesc').textContent=m.desc;
  $('#opts').innerHTML=m.opts.map(([l,k,vs])=>'<div class="opt"><span>'+l+'</span><div class="seg">'+vs.map(([v,t])=>'<button data-k="'+k+'" data-v="'+v+'" aria-pressed="'+(opt[k]===v)+'">'+t+'</button>').join('')+'</div></div>').join('');
  const db=load(),b=(db[today()]||{})[mode];$('#bestNum').innerHTML=(b?b.score:'-')+'<small>今日のベスト'+(mode==='fluency'?'（語）':mode==='nback'?'（回答数）':'（クリア数）')+(b?' ・ 反応 '+b.rt.toFixed(2)+'秒':'')+'</small>';
  const days=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');days.push({k,l:(d.getMonth()+1)+'/'+d.getDate(),v:((db[k]||{})[mode]||{}).score||0})}
  const mx=Math.max(1,...days.map(d=>d.v));$('#bars').innerHTML=days.map((d,i)=>'<div class="'+(i===6?'td':'')+'" title="'+d.v+'"><i style="height:'+Math.round(d.v/mx*52+3)+'px"></i>'+d.l+'</div>').join('')}
$('#opts').onclick=e=>{const b=e.target.closest('button[data-k]');if(!b)return;const k=b.dataset.k,raw=b.dataset.v;opt[k]=raw==='true'?true:raw==='false'?false:isNaN(+raw)?raw:+raw;saveOpt();renderSetup()};
document.querySelector('.tabs').onclick=e=>{const b=e.target.closest('button[data-m]');if(!b)return;abort();if(E.want)stopListening();mode=b.dataset.m;document.querySelectorAll('.tabs button').forEach(x=>x.setAttribute('aria-selected',x===b));renderSetup();show('setup')};
$('#go').onclick=begin;$('#again').onclick=begin;$('#back').onclick=()=>{renderSetup();show('setup')};
engineNote();setStatus('idle');