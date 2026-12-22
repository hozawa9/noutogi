/* 脳研ぎ: 成績の端末間同期
   端末内の記録（core.js の load / Log / Skill）をすぐ読める控えとして残し、
   アーティファクトのデータベースにある本人専用の領域 data/users/<id>/ と、足りない分を互いに補い合う。
   丸ごと上書きはせず、1件ずつ統合するので、両方の端末に別々の記録があっても失われない。
     log-YYYY-MM  {e:{"<ts>-<mode>":記録}}
     skill-YYYY   {wr:{"<ts>":測定},dc:{…}}
     best-YYYY    {d:{"YYYY-MM-DD":{mode:ベスト}}}
     rev-YYYY-MM-a/b {r:{"<ts>":談話構成力の回答}}  1〜15日が a、16日以降が b（1文書256KiBに収めるため）
     meta         {wipedAt}  これ以前の記録は「すべて削除」済み */
const Sync=(()=>{
  const SKEY='noutogi:sync:v1',DAY=/^\d{4}-\d{2}-\d{2}$/;
  let col=null,remote=null,state='wait',busy=false,again=false,timer=0,wait=0,fails=0;

  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
  const num=x=>typeof x==='number'&&isFinite(x);
  const day=ts=>{const d=new Date(ts);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  const wipedAt=()=>{const w=Store.get(SKEY,{}).wipedAt;return num(w)?w:0};
  const setWiped=t=>Store.set(SKEY,{wipedAt:t});

  /* 形の崩れた記録は画面に出さない。削除の時刻以前の記録も除く */
  const okEntry=(e,w)=>!!e&&num(e.ts)&&e.ts>w&&DAY.test(e.d)&&num(e.score)&&(e.sec===undefined||num(e.sec))&&(e.lv===undefined||num(e.lv));
  const okBest=(d,b,w)=>DAY.test(d)&&!!b&&num(b.score)&&num(b.rt)&&(num(b.t)?b.t>w:!w||d>day(w));
  /* 談話構成力の回答の記録。文字起こしと5観点の評価がそろったものだけ */
  const okRev=(r,w)=>okEntry(r,w)&&typeof r.text==='string'&&typeof r.topic==='string'&&!!r.scores&&typeof r.scores==='object';
  const revDoc=r=>'rev-'+r.d.slice(0,7)+'-'+(Number(r.d.slice(8,10))<=15?'a':'b');
  const better=(a,b)=>!b||a.score>b.score||(a.score===b.score&&a.rt<b.rt);

  /* 記録の集まりを {文書名:{区分:{キー:値}}} の形で扱う */
  function put(docs,id,g,k,v){const d=docs[id]=docs[id]||{};(d[g]=d[g]||{})[k]=v}
  function eachLocal(w,fn){
    for(const e of Log.all())if(okEntry(e,w))fn('log-'+e.d.slice(0,7),'e',e.ts+'-'+e.mode,e);
    for(const r of Rev.all())if(okRev(r,w))fn(revDoc(r),'r',String(r.ts),r);
    const s=Skill.all();for(const app of Object.keys(s))for(const e of s[app])if(okEntry(e,w))fn('skill-'+e.d.slice(0,4),app,String(e.ts),e);
    const b=load();for(const d of Object.keys(b))for(const m of Object.keys(b[d]))if(okBest(d,b[d][m],w))fn('best-'+d.slice(0,4),d,m,b[d][m])}
  /* 通信先の文書を同じ形にそろえる。除いた記録があれば stale に文書名を残す */
  function readRemote(w){
    const docs={},stale=new Set();
    for(const id of Object.keys(remote)){
      const body=obj(remote[id]);
      if(/^(log|skill)-/.test(id))for(const g of Object.keys(body))for(const[k,e]of Object.entries(obj(body[g]))){if(okEntry(e,w))put(docs,id,g,k,e);else stale.add(id)}
      else if(/^rev-/.test(id))for(const[k,r]of Object.entries(obj(body.r))){if(okRev(r,w))put(docs,id,'r',k,r);else stale.add(id)}
      else if(/^best-/.test(id))for(const[d,ms]of Object.entries(obj(body.d)))for(const[m,b]of Object.entries(obj(ms))){if(okBest(d,b,w))put(docs,id,d,m,b);else stale.add(id)}}
    return{docs,stale}}
  const body=(id,groups)=>/^best-/.test(id)?{d:groups}:groups;

  /* 通信先 → 端末。変化があれば true */
  function pull(){
    const rw=obj(remote.meta).wipedAt;if(num(rw)&&rw>wipedAt())setWiped(rw);
    const w=wipedAt(),{docs}=readRemote(w);
    const before=JSON.stringify([Log.all(),Skill.all(),load(),Rev.all()]);
    const log=new Map(),skill={},best={},rev=new Map();
    const add=(id,g,k,v)=>{
      if(id.startsWith('log-'))log.set(k,v);
      else if(id.startsWith('rev-'))rev.set(k,v);
      else if(id.startsWith('skill-'))(skill[g]=skill[g]||new Map()).set(k,v);
      else{const d=best[g]=best[g]||{};if(better(v,d[k]))d[k]=v}};
    eachLocal(w,add);
    for(const id of Object.keys(docs))for(const g of Object.keys(docs[id]))for(const k of Object.keys(docs[id][g]))add(id,g,k,docs[id][g][k]);
    const byTs=m=>[...m.values()].sort((a,b)=>a.ts-b.ts);
    const L=byTs(log).slice(-Log.max),S={},V=byTs(rev).slice(-Rev.max);for(const a of Object.keys(skill))S[a]=byTs(skill[a]);
    if(JSON.stringify([L,S,best,V])===before)return false;
    Log.save(L);Skill.save(S);store(best);Rev.save(V);return true}

  /* 端末 → 通信先。足りない分だけを書く */
  function plan(){
    const w=wipedAt(),{docs,stale}=readRemote(w),patch={},ops=[];
    eachLocal(w,(id,g,k,v)=>{
      const cur=docs[id]&&docs[id][g]&&docs[id][g][k];
      if(cur&&!(id.startsWith('best-')&&better(v,cur)))return;
      put(docs,id,g,k,v);put(patch,id,g,k,v)});
    if(w>(obj(remote.meta).wipedAt||0))ops.push({id:'meta',how:'set',data:{wipedAt:w}});
    for(const id of new Set([...stale,...Object.keys(patch)])){
      if(!docs[id])ops.push({id,how:'delete'});
      else if(stale.has(id)||!own(remote,id))ops.push({id,how:'set',data:body(id,docs[id])});
      else ops.push({id,how:'update',data:body(id,patch[id])})}
    return ops}

  function setState(s){state=s;paint(false)}
  function paint(changed){if(typeof onSync==='function')onSync(changed)}
  function later(ms){clearTimeout(timer);timer=setTimeout(flush,ms)}
  async function flush(){
    if(!col||!remote)return;
    if(busy){again=true;return}
    busy=true;
    try{
      for(const op of plan()){
        if(state!=='saving')setState('saving');
        const ref=col.doc(op.id);
        await(op.how==='delete'?ref.delete():ref[op.how](JSON.parse(JSON.stringify(op.data))))}
      fails=0;setState('on')}
    catch(e){
      const c=e&&e.code;
      if(c==='quota_exceeded')setState('full');
      else if(c==='invalid_argument'||c==='revoked'||c==='not_granted')setState('error');
      else{setState('offline');later(Math.min(300,10*2**fails++)*1000+Math.random()*1000)}}
    busy=false;
    if(again){again=false;later(300)}}

  function listen(){
    clearTimeout(wait);wait=setTimeout(()=>setState('offline'),10000);
    col.onSnapshot(s=>{
      if(s.metadata.fromCache)return; /* 未確認の控えをもとに書き込まない */
      clearTimeout(wait);
      remote={};s.docs.forEach(d=>{remote[d.id]=d.data()});
      const changed=pull();
      if(state==='wait'||state==='offline')state='on';
      paint(changed);later(300);
    },e=>{clearTimeout(wait);remote=null;
      if(e&&e.code==='unavailable'){setState('offline');setTimeout(listen,60000)}else setState('error')})}

  async function start(){
    try{
      if(!window.claude||!window.claude.use){setState('off');return}
      const[db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);
      const id=user&&await user.id();
      if(!db||!id){setState('off');return}
      col=db.collection('data/users/'+id);listen()}
    catch(e){setState('error')}}

  window.addEventListener('online',()=>later(300));
  return{start,
    /* 記録が増えたときに呼ぶ */
    touch(){later(300)},
    /* すべての端末の記録を削除する */
    wipe(){setWiped(Date.now());Log.clear();Skill.clear();Rev.clear();store({});clearTimeout(timer);flush()},
    get state(){return state}}
})();
const SYNC_MSG={
  wait:'オンラインの記録を確認しています…',
  saving:'オンラインに保存しています…',
  on:'記録はオンラインに保存されています。同じClaudeアカウントで開けば、ほかの端末でも続きから使えます。',
  offline:'いまはオンラインに接続できません。記録はこのブラウザに残し、つながったときに自動で送ります。',
  off:'この環境ではオンライン保存が使えません。記録はこのブラウザの中にだけ保存されます。',
  full:'オンラインの保存領域がいっぱいです。新しい記録はこのブラウザの中にだけ保存されます。',
  error:'オンラインに保存できませんでした。記録はこのブラウザの中に残っています。ページを開き直すと、もう一度試します。'};
