// One in an LPOrillion: game logic. Author: Estela Katchen.
{
const SUPABASE_URL='https://mwbojjorocdfrekrvsah.supabase.co';
const SUPABASE_KEY='sb_publishable_baatUppPEr9z3QE5Ggn90A_UXrRkF2i'; // public key: access is limited by row-level security

const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P=window.LPO_PROMPTS||[],GEN=window.LPO_MODEL_ELEMENTS||{};
const MODELS={TEM:'Team Effectiveness',STAR:'Star Alignment',PERF:'Performance',LDM:'Leadership Development',FB:'Feedback',CON:'Concepts',MIX:'Which model?'};
const MKEYS=['TEM','STAR','PERF','LDM','FB'];
// Krillion's tiers, with the top one renamed for our prof
const TIERS=[{n:'Plankton',p:10,c:'#7fe8d6'},{n:'Too Clever',p:15,c:'#9fd8ff'},{n:'Schooler',p:30,c:'#a6f08f'},{n:'Rare',p:60,c:'#ffd166'},{n:'Deep Cut',p:85,c:'#ff9f6b'},{n:'One in a Karen',p:100,c:'#ff6f86'}];
const BASE=[0,10,30,60,85,100]; // course tier 1..5 -> points
const tierFor=p=>p>=95?5:p>=72?4:p>=45?3:p>=22?2:p>=13?1:0;
const store={get(k,d){try{const v=localStorage.getItem('lpor2_'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('lpor2_'+k,JSON.stringify(v))}catch(e){}}};
const sb=(window.supabase&&window.supabase.createClient)?window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY):null;
const me=store.get('me',null)||(()=>{const v='u'+Math.random().toString(36).slice(2,10);store.set('me',v);return v})();
$('nick').value=store.get('nick','');
$('nick').addEventListener('change',()=>store.set('nick',$('nick').value.trim()));
const nick=()=>($('nick').value.trim()||'Diver').slice(0,24);

// ---------- ocean ----------
function setDepth(m){
  const t=Math.min(m/7000,1);
  const mix=(a,b)=>Math.round(a+(b-a)*t);
  document.body.style.backgroundColor=`rgb(${mix(13,1)},${mix(92,7)},${mix(112,12)})`;
  $('meterFill').style.height=(t*100)+'%';$('meterLbl').style.top=(t*100)+'%';$('meterLbl').textContent=m.toLocaleString()+' m';
  $('jelly').style.opacity=m>1500?.9:0;$('angler').style.opacity=m>3500?1:0;
}
$('bubbles').innerHTML=Array.from({length:14},(_,i)=>`<span class="bub" style="left:${(i*7.3+3)%100}%;animation-duration:${9+(i*3)%11}s;animation-delay:-${i*1.7}s;width:${6+(i%4)*4}px;height:${6+(i%4)*4}px"></span>`).join('');
setDepth(0);

// ---------- matching ----------
const norm=s=>String(s).toLowerCase().replace(/[’']/g,'').replace(/behaviour/g,'behavior').replace(/organis/g,'organiz').replace(/[^a-z0-9]+/g,' ').trim();
function lev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(!m||!n)return m||n;let prev=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const cur=[i];for(let j=1;j<=n;j++)cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=cur}return prev[n]}
const sim=(a,b)=>1-lev(a,b)/Math.max(a.length,b.length);
function aliasScore(inp,al){
  if(!al||!inp)return 0;
  if(inp===al)return 1;
  const it=inp.split(' '),at=al.split(' ');
  if(al.length<=3)return it.includes(al)?0.97:0;
  if((' '+inp+' ').includes(' '+al+' '))return 0.95;
  if(inp.length>=5&&(' '+al+' ').includes(' '+inp+' '))return 0.86;
  const big=at.filter(t=>t.length>=3);
  if(big.length&&big.every(t=>it.some(w=>w.length>=3&&(w===t||sim(w,t)>=0.8))))return 0.9;
  return sim(inp,al);
}
// best match in a list of [label, aliases,...]: {i, s}
function bestOf(list,raw){
  const inp=norm(raw);let i=null,s=0;
  list.forEach((a,k)=>{for(const al of [a[0],...String(a[1]).split('|')].map(norm)){const v=aliasScore(inp,al);if(v>s){s=v;i=k}}});
  return {i,s};
}
const SURE=0.8,MAYBE=0.62;

// which-model scoring
const MODEL_WORDS={STAR:['star','star model','star alignment','galbraith','alignment model'],TEM:['tem','team effectiveness','team effectiveness model','team model','imo'],PERF:['performance model','performance','individual performance','perf'],LDM:['ldm','leadership development','leadership development model','leadership model'],FB:['feedback','feedback model','gfsbiic']};
function detectModel(raw){
  const n=norm(raw);const head=raw.includes(':')?norm(raw.split(':')[0]):n;
  let best=null,bs=0;
  for(const m of MKEYS)for(const w of MODEL_WORDS[m]){const nw=norm(w);let v=0;
    if(head===nw||(m==='TEM'&&raw.includes(':')&&(head==='team'||head==='teams')))v=1;else if((' '+head+' ').includes(' '+nw+' '))v=nw.length<=4&&head!==n?0.9:0.92;else if(head.split(' ').length<=3&&nw.length>4&&sim(head,nw)>=0.78)v=0.85;
    if(m==='PERF'&&nw==='performance'&&!/^performance\b/.test(head)&&!raw.includes(':'))v=0; // "performance data" isn't the model
    if(v>bs){bs=v;best=m}}
  return bs>=0.85?best:null;
}
function scoreWhich(p,raw){
  let rest=raw.includes(':')?raw.split(':').slice(1).join(':'):raw;
  if(!raw.includes(':')){let n=' '+norm(raw)+' ';Object.values(MODEL_WORDS).flat().map(norm).sort((a,b)=>b.length-a.length).forEach(w=>{n=n.replace(' '+w+' ',' ')});rest=n.trim()}
  let model=detectModel(raw);
  const el=bestOf(p.a,rest.trim()||raw);
  const elOk=el.s>=SURE;
  if(!model&&elOk)model=p.a[el.i][2];
  let gen=null;
  if(!model){for(const m of MKEYS){const g=bestOf(GEN[m]||[],raw);if(g.s>=SURE&&(!gen||g.s>gen.s))gen={...g,m}}if(gen)model=gen.m}
  if(!model)return {ok:false,model:null,pts:0,el:null,near:el.s>=MAYBE?el.i:null};
  const fit=(p.fit||{})[model]||0;
  if(!fit)return {ok:true,model,pts:0,el:null,wrongModel:true};
  let pts=fit===2?60:30,elIdx=null,elLabel='';
  if(elOk&&p.a[el.i][2]===model){elIdx=el.i;pts+=p.a[el.i][3]?40:25;elLabel=p.a[el.i][0]}
  else{const g=bestOf(GEN[model]||[],rest.trim()||raw);if(g.s>=SURE&&rest.trim()){pts+=15;elLabel=GEN[model][g.i][0]}}
  return {ok:true,model,pts:Math.min(pts,100),el:elIdx,elLabel,fit};
}

// ---------- shared data ----------
async function stats(pid){
  if(!sb)return null;
  try{const {data,error}=await sb.from('picks').select('answer').eq('prompt',pid).eq('mode','dive').limit(5000);if(error)return null;const c={};data.forEach(r=>c[r.answer]=(c[r.answer]||0)+1);return {c,t:data.length}}catch(e){return null}
}
const savePick=(pid,answer,mode)=>{if(sb&&answer!==null&&answer!==undefined)sb.from('picks').insert({prompt:pid,answer,mode}).then(()=>{},()=>{})};
function blend(baseTier,count,total){
  const base=BASE[baseTier]||10;if(!total)return base;
  const pct=count/total,comm=pct<=0.02?100:pct<=0.06?85:pct<=0.15?60:pct<=0.35?30:10;
  const w=Math.min(total/15,1);return Math.round((1-w)*base+w*comm);
}

// ---------- topics ----------
let filter=new Set(store.get('filter',[]));
const chipKeys=['ALL','MIX','TEM','STAR','PERF','LDM','FB','CON'];
const bestFit=p=>p.fit?Object.keys(p.fit).find(m=>p.fit[m]===2):null;
const inPool=p=>filter.size===0||filter.has(p.m)||(p.k==='which'&&filter.has(bestFit(p)));
function drawChips(){
  $('chips').innerHTML=chipKeys.map(k=>`<button class="chip" data-k="${k}" aria-pressed="${k==='ALL'?filter.size===0:filter.has(k)}">${k==='ALL'?'Everything':esc(MODELS[k])}</button>`).join('');
}
$('chips').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;const k=b.dataset.k;if(k==='ALL')filter.clear();else filter.has(k)?filter.delete(k):filter.add(k);store.set('filter',[...filter]);drawChips()});
drawChips();
$('tierList').innerHTML=TIERS.map((t,i)=>`<div class="tier"><i style="background:${t.c}"></i><span>${esc(t.n)}</span><b>${t.p} pts</b><span class="small muted">${(t.p*10).toLocaleString()} m</span></div>`).join('');

function pick(n,kinds){
  const pool=P.filter(p=>inPool(p)&&kinds.includes(p.k));
  const src=pool.length?pool:P.filter(p=>kinds.includes(p.k));
  const seen=store.get('seen',{});
  const byM={};src.forEach(p=>(byM[p.m]=byM[p.m]||[]).push(p));
  const ms=Object.keys(byM).sort(()=>Math.random()-.5),out=[];
  const fresh=(a,b)=>(seen[a.id]||0)-(seen[b.id]||0)||Math.random()-.5;
  // "Which model?" matters most: at least 3 of 7, and at least 2 of those with Star as the best fit
  if(byM.MIX&&n>=7&&ms.length>1){
    const star=byM.MIX.filter(p=>bestFit(p)==='STAR').sort(fresh),other=byM.MIX.filter(p=>bestFit(p)!=='STAR').sort(fresh);
    out.push(...star.slice(0,2),...other.slice(0,1));
    if(out.length<3)out.push(...star.slice(2,5-out.length));
  }
  // Star is the most important model: make sure a Star part prompt is in every dive too
  if(byM.STAR&&n>=7&&!out.some(p=>p.m==='STAR'))out.push(byM.STAR.slice().sort(fresh)[0]);
  let i=0,guard=0;
  while(out.length<n&&out.length<src.length&&guard++<500){
    const m=ms[i++%ms.length];const left=byM[m].filter(p=>!out.includes(p));if(!left.length)continue;
    left.sort((a,b)=>(seen[a.id]||0)-(seen[b.id]||0)||Math.random()-.5);out.push(left[0]);
  }
  return out.sort(()=>Math.random()-.5);
}
const markSeen=id=>{const s=store.get('seen',{});s[id]=(s[id]||0)+1;store.set('seen',s)};

function show(id){['home','play','rapid','reveal','summary','party','feedback','star','starKpi','starRev'].forEach(s=>$(s).classList.toggle('hide',s!==id));$('quit').classList.toggle('hide',id==='home');window.scrollTo({top:0,behavior:'smooth'})}

// ---------- rarity dive ----------
let dive=null,tick=null,pending=null;
const durOf=p=>p.k==='which'?35:25;
const curP=()=>dive.party?P.find(p=>p.id===dive.party.ids[dive.party.i]):dive.ps[dive.i];
const depthSoFar=()=>dive?dive.res.reduce((s,r)=>s+r.pts,0)*10:0;
function startDive(){store.set('nick',$('nick').value.trim());dive={ps:pick(7,['part','which']),i:0,res:[]};setDepth(0);ask()}
function ask(){
  const p=curP();show('play');
  $('qModel').textContent=MODELS[p.m];
  $('qNum').textContent=dive.party?`Prompt ${dive.party.i+1} of ${dive.party.ids.length} · room ${dive.party.code}`:`Prompt ${dive.i+1} of ${dive.ps.length}`;
  $('qText').textContent=p.k==='which'?'Which model fits? '+p.q:p.q;
  $('qFmt').textContent='Answer: '+(p.f||'');
  $('ans').placeholder='';
  $('ans').value='';$('ans').disabled=false;$('diveBtn').disabled=false;$('dym').classList.add('hide');$('playNote').textContent='';pending=null;
  $('ans').focus();
  const dur=durOf(p)*1000,end=dive.party?dive.party.ends:Date.now()+dur;
  clearInterval(tick);
  const upd=()=>{const left=Math.max(0,end-Date.now());$('ringTxt').textContent=Math.ceil(left/1000);$('ringBar').style.strokeDashoffset=213.6*(1-Math.min(1,left/dur));$('ringBar').style.stroke=left<6000?'#ff6f86':'#7fe8d6';if(left<=0){clearInterval(tick);submit(true)}};
  upd();tick=setInterval(upd,200);
}
$('ansForm').addEventListener('submit',e=>{e.preventDefault();submit(false)});
function evaluate(p,txt,forceIdx){
  if(!txt)return {id:p.id,txt,k:null,pts:0};
  if(p.k==='which'){
    if(forceIdx!=null){const a=p.a[forceIdx];return evaluate(p,MODELS[a[2]]+': '+a[0])}
    const w=scoreWhich(p,txt);return {id:p.id,txt,k:w.el,pts:w.pts,which:w};
  }
  const b=forceIdx!=null?{i:forceIdx,s:1}:bestOf(p.a,txt);
  if(b.s>=SURE)return {id:p.id,txt,k:b.i,base:p.a[b.i][2],pts:0};
  return {id:p.id,txt,k:null,pts:0,near:b.s>=MAYBE?b.i:null};
}
async function submit(timeout){
  if($('ans').disabled)return;
  const p=curP(),txt=$('ans').value.trim();
  let r=evaluate(p,txt);
  // near miss: ask "Did you mean…?" while the clock keeps running
  const near=p.k==='which'?(r.which&&!r.which.ok?r.which.near:null):r.near;
  if(!timeout&&r.k===null&&near!=null&&!(p.k==='which'&&r.which&&r.which.ok)){
    pending=near;const a=p.a[near];
    $('dymTxt').textContent=`Did you mean “${p.k==='which'?MODELS[a[2]]+': '+a[0]:a[0]}”?`;$('dym').classList.remove('hide');$('dymYes').focus();return;
  }
  lockIn(r);
}
$('dymYes').addEventListener('click',()=>{const p=curP();lockIn(evaluate(p,$('ans').value.trim(),pending))});
$('dymNo').addEventListener('click',()=>{$('dym').classList.add('hide');lockIn(evaluate(curP(),$('ans').value.trim()))});
async function lockIn(r){
  if($('ans').disabled)return;
  clearInterval(tick);$('ans').disabled=true;$('diveBtn').disabled=true;$('dym').classList.add('hide');
  const p=curP();markSeen(p.id);
  const st=await stats(p.id);
  if(p.k==='which'){if(r.which&&r.which.model)savePick(p.id,MKEYS.indexOf(r.which.model),'dive')}
  else if(r.k!==null){r.pts=blend(r.base,st?(st.c[r.k]||0):0,st?st.t:0);savePick(p.id,r.k,'dive')}
  if(dive.party){dive.party.mine=r;await partyAnswer(r);return}
  dive.res.push(r);setDepth(depthSoFar());
  reveal(p,r,st);
}
function verdict(p,r){
  const pts=r.pts||0,t=TIERS[tierFor(pts)];
  $('vPts').textContent=pts?'+'+pts:'0';$('vPts').style.color=pts?t.c:'#a7cbd3';
  if(p.k==='which'){
    const w=r.which||{};
    $('vTier').textContent=!r.txt?'Out of time':!w.ok?'No model found':w.wrongModel?'Not the best fit':t.n;
    $('vLine').textContent=w.ok&&w.model?MODELS[w.model]+(w.elLabel?': '+w.elLabel:''):(r.txt?'Try “Star: Rewards”':'');
    return;
  }
  if(r.k===null){$('vTier').textContent=r.txt?'Not on the list':'Out of time';$('vLine').textContent='';return}
  $('vTier').textContent=t.n;$('vLine').textContent=p.a[r.k][0];
}
function reveal(p,r,st){
  show('reveal');verdict(p,r);
  $('pOthersBox').classList.toggle('hide',!dive.party);
  const bar=pct=>pct!==null?`<div class="bar"><span style="width:${pct}%"></span></div>`:'';
  if(p.k==='which'){
    const mc=st?st.c:{},mt=st?st.t:0;
    $('aHead').textContent='Best answers';
    const fitRows=Object.entries(p.fit).sort((a,b)=>b[1]-a[1]).map(([m,f])=>{const pct=mt?Math.round(100*(mc[MKEYS.indexOf(m)]||0)/mt):null;return `<div class="arow${r.which&&r.which.model===m?' me':''}"><b>${esc(MODELS[m])}</b><span class="pill">${f===2?'Best fit · 60':'Also works · 30'}</span>${bar(pct)}</div>`}).join('');
    const elRows=p.a.map((a,i)=>({a,i})).sort((x,y)=>(p.fit[y.a[2]]||0)-(p.fit[x.a[2]]||0)||y.a[3]-x.a[3]).map(({a,i})=>`<div class="arow${i===r.k?' hit':''}"><b>${esc(MODELS[a[2]])}: ${esc(a[0])}</b><span class="pill">+${a[3]?40:25}</span></div>`).join('');
    $('aList').innerHTML=fitRows+elRows;
  }else{
    $('aHead').textContent='Every answer, least rare to rarest';
    const rows=p.a.map((a,i)=>({a,i,pct:st&&st.t?Math.round(100*(st.c[i]||0)/st.t):null,pts:st&&st.t?blend(a[2],st.c[i]||0,st.t):BASE[a[2]]}));
    rows.sort((x,y)=>x.pts-y.pts||(y.pct||0)-(x.pct||0));
    $('aList').innerHTML=rows.map(({a,i,pct,pts})=>{const t=TIERS[tierFor(pts)];return `<div class="arow${i===r.k?' me':''}"><b>${esc(a[0])}</b><span class="pill" style="background:${t.c};color:#031620">${esc(t.n)}</span>${a[3]?`<p>${esc(a[3])}</p>`:''}${bar(pct)}</div>`}).join('');
  }
  const missed=(p.k==='which'?!(r.which&&r.which.ok&&r.pts>0):r.k===null)&&r.txt;
  $('flagBtn').classList.toggle('hide',!missed);$('fbMsg').textContent='';['rateUp','rateDown','flagBtn'].forEach(b=>$(b).disabled=false);
  if(dive.party){$('nextBtn').classList.toggle('hide',!dive.party.host);$('nextBtn').textContent=dive.party.i>=dive.party.ids.length-1?'Finish for everyone':'Next prompt for everyone';partyOthers()}
  else{$('nextBtn').classList.remove('hide');$('nextBtn').textContent=dive.i>=dive.ps.length-1?'See my dive':'Next prompt'}
  $('nextBtn').focus({preventScroll:true});
}
$('rateUp').addEventListener('click',()=>rate(true));$('rateDown').addEventListener('click',()=>rate(false));
function rate(up){const p=lastPrompt();if(!p)return;$('rateUp').disabled=$('rateDown').disabled=true;$('fbMsg').textContent='Thanks!';if(sb)sb.from('ratings').insert({prompt:p.id,up}).then(()=>{},()=>{})}
$('flagBtn').addEventListener('click',()=>{const p=lastPrompt(),r=lastRes();if(!p||!r)return;$('flagBtn').disabled=true;$('fbMsg').textContent='Flagged';if(sb)sb.from('flags').insert({prompt:p.id,answer:String(r.txt).slice(0,120)}).then(()=>{},()=>{})});
const lastPrompt=()=>dive?curP():null;
const lastRes=()=>dive?(dive.party?dive.party.mine:dive.res[dive.res.length-1]):null;
$('nextBtn').addEventListener('click',()=>{if(dive.party)return partyNext();if(dive.i>=dive.ps.length-1)return finish();dive.i++;ask()});
async function finish(){
  show('summary');
  const tot=dive.res.reduce((s,r)=>s+r.pts,0),best=Math.max(0,...dive.res.map(r=>r.pts));
  $('sumLead').textContent='You reached';$('sumDepth').textContent=(tot*10).toLocaleString()+' m';
  $('sumLine').textContent=`${tot} points`;
  $('sumRows').innerHTML=dive.res.map(r=>{const p=P.find(x=>x.id===r.id);const got=p.k==='which'?(r.which&&r.which.model?MODELS[r.which.model]+(r.which.elLabel?': '+r.which.elLabel:''):''):(r.k!==null?p.a[r.k][0]:'');return `<div class="arow"><b>${esc(p.q)}</b><span class="pill">${r.pts} pts</span><p>${r.txt?`“${esc(r.txt)}”${got?' → '+esc(got):' · no match'}`:'No answer'}</p></div>`}).join('');
  dive.mode='dive';$('againBtn').classList.remove('hide');
  if(sb&&tot>0)sb.from('scores').insert({name:nick(),score:tot,mode:'dive'}).then(()=>loadLb(),()=>{});
}
$('goDive').addEventListener('click',startDive);
$('againBtn').addEventListener('click',()=>dive&&dive.mode==='rapid'?startRapid():startDive());
$('homeBtn').addEventListener('click',goHome);
function goHome(){show('home');setDepth(0);loadLb()}

// ---------- rapid fire ----------
let rap=null,rTick=null;
const CORE=t=>t<=2;
const rapidPts=t=>t<=2?20:t===3?15:10;
function startRapid(){store.set('nick',$('nick').value.trim());rap={ps:pick(3,['part']),i:0,total:0,log:[]};dive={mode:'rapid',res:[]};setDepth(0);rAsk()}
function rAsk(){
  const p=rap.ps[rap.i];show('rapid');
  rap.cur={got:new Set(),miss:0,pts:0,bonus:false,near:null,wrong:[]};
  $('rModel').textContent=MODELS[p.m];$('rNum').textContent=`Prompt ${rap.i+1} of ${rap.ps.length}`;$('rText').textContent=p.q;$('rFmt').textContent='Answer: '+(p.f||'');
  $('rAns').value='';$('rAns').disabled=false;$('rGot').innerHTML='';$('rMsg').textContent='';$('rDym').classList.add('hide');$('rapidScore').textContent=rap.total;$('rAns').focus();
  const end=Date.now()+60000;clearInterval(rTick);
  rTick=setInterval(()=>{const left=Math.max(0,end-Date.now());$('rClock').textContent=Math.ceil(left/1000)+'s';if(left<=0){clearInterval(rTick);rEnd()}},200);
}
function rAdd(p,i){
  const c=rap.cur;if(c.got.has(i)){$('rMsg').textContent='Already got that one.';return}
  c.got.add(i);const pts=rapidPts(p.a[i][2]);c.pts+=pts;rap.total+=pts;
  $('rGot').insertAdjacentHTML('beforeend',`<span class="pill">${esc(p.a[i][0])} +${pts}</span>`);
  const core=p.a.map((a,k)=>k).filter(k=>CORE(p.a[k][2]));
  if(!c.bonus&&core.length&&core.every(k=>c.got.has(k))){c.bonus=true;c.pts+=25;rap.total+=25;$('rMsg').textContent='Full coverage bonus +25';$('rGot').insertAdjacentHTML('beforeend','<span class="pill" style="background:#ffd166;color:#031620">Full coverage +25</span>')}
  else $('rMsg').textContent='';
  $('rapidScore').textContent=rap.total;setDepth(Math.max(0,rap.total)*10);
}
function rMiss(p,txt){
  const c=rap.cur;if(c.wrong.some(w=>norm(w)===norm(txt))){$('rMsg').textContent='Already tried that.';return}c.miss++;const pen=Math.min(5*c.miss,15);c.pts-=pen;rap.total-=pen;c.wrong.push(txt);
  $('rGot').insertAdjacentHTML('beforeend',`<span class="pill bad">${esc(txt)} −${pen}</span>`);$('rMsg').textContent='Not on the list.';$('rapidScore').textContent=rap.total;
}
$('rForm').addEventListener('submit',e=>{
  e.preventDefault();const p=rap.ps[rap.i],txt=$('rAns').value.trim();if(!txt||$('rAns').disabled)return;
  $('rAns').value='';$('rDym').classList.add('hide');
  const b=bestOf(p.a,txt);
  if(b.s>=SURE)return rAdd(p,b.i);
  if(b.s>=MAYBE&&!rap.cur.got.has(b.i)){rap.cur.near={i:b.i,txt};$('rDymTxt').textContent=`Did you mean “${p.a[b.i][0]}”?`;$('rDym').classList.remove('hide');return}
  rMiss(p,txt);
});
$('rDymYes').addEventListener('click',()=>{const p=rap.ps[rap.i],n=rap.cur.near;$('rDym').classList.add('hide');if(n)rAdd(p,n.i);rap.cur.near=null;$('rAns').focus()});
$('rDymNo').addEventListener('click',()=>{const p=rap.ps[rap.i],n=rap.cur.near;$('rDym').classList.add('hide');if(n)rMiss(p,n.txt);rap.cur.near=null;$('rAns').focus()});
$('rSkip').addEventListener('click',()=>{if(rap&&!$('rAns').disabled){clearInterval(rTick);rEnd()}});
function rEnd(){
  const p=rap.ps[rap.i],c=rap.cur;$('rAns').disabled=true;markSeen(p.id);
  c.got.forEach(i=>savePick(p.id,i,'rapid'));
  rap.log.push({p,got:[...c.got],pts:c.pts,wrong:c.wrong,bonus:c.bonus});
  dive.ps=[p];dive.i=0;dive.res=[{id:p.id,txt:'',k:null,pts:c.pts}];
  show('reveal');
  $('pOthersBox').classList.add('hide');
  $('vPts').textContent=(c.pts>=0?'+':'')+c.pts;$('vPts').style.color=c.pts>0?'#7fe8d6':'#ff6f86';
  $('vTier').textContent=`${c.got.size} of ${p.a.length} answers`;
  $('vLine').textContent=c.bonus?'Full coverage +25':'';
  $('aHead').textContent='Every answer';
  $('aList').innerHTML=p.a.map((a,i)=>({a,i})).sort((x,y)=>x.a[2]-y.a[2]).map(({a,i})=>`<div class="arow${c.got.has(i)?' hit':''}"><b>${esc(a[0])}</b><span class="pill">${c.got.has(i)?'Got it':rapidPts(a[2])+' pts'}</span>${a[3]?`<p>${esc(a[3])}</p>`:''}</div>`).join('');
  $('flagBtn').classList.toggle('hide',!c.wrong.length);$('fbMsg').textContent='';['rateUp','rateDown','flagBtn'].forEach(b=>$(b).disabled=false);
  $('nextBtn').classList.remove('hide');$('nextBtn').textContent=rap.i>=rap.ps.length-1?'See my score':'Next prompt';
  dive.rapidNext=true;
}
// rapid fire reuses the reveal screen; route its buttons
$('nextBtn').addEventListener('click',e=>{if(dive&&dive.rapidNext){e.stopImmediatePropagation();dive.rapidNext=false;if(rap.i>=rap.ps.length-1)return rFinish();rap.i++;rAsk()}},true);
$('flagBtn').addEventListener('click',e=>{if(dive&&dive.mode==='rapid'&&rap){e.stopImmediatePropagation();const p=rap.ps[rap.i];$('flagBtn').disabled=true;$('fbMsg').textContent='Flagged';if(sb)rap.cur.wrong.forEach(w=>sb.from('flags').insert({prompt:p.id,answer:String(w).slice(0,120)}).then(()=>{},()=>{}))}},true);
function rFinish(){
  show('summary');dive.mode='rapid';
  $('sumLead').textContent='Rapid fire score';$('sumDepth').textContent=rap.total+' pts';
  const n=rap.log.reduce((s,l)=>s+l.got.length,0),w=rap.log.reduce((s,l)=>s+l.wrong.length,0);
  $('sumLine').textContent=`${n} right, ${w} miss${w===1?'':'es'}.`;
  $('sumRows').innerHTML=rap.log.map(l=>`<div class="arow"><b>${esc(l.p.q)}</b><span class="pill">${l.pts} pts</span><p>${l.got.map(i=>esc(l.p.a[i][0])).join(', ')||'Nothing named'}</p></div>`).join('');
  if(sb&&rap.total>0)sb.from('scores').insert({name:nick(),score:rap.total,mode:'rapid'}).then(()=>loadLb(),()=>{});
}
$('goRapid').addEventListener('click',startRapid);

// ---------- full Star analysis ----------
const SCASES=window.LPO_STAR_CASES||[],SPOINTS=window.LPO_STAR_POINTS||[],STERMS=window.LPO_STAR_TERMS||{};
let sa=null,sTick=null;
const mentions=(text,aliases)=>{const inp=norm(text);if(!inp)return null;for(const al of String(aliases).split('|').map(norm)){if(al&&aliasScore(inp,al)>=0.9)return al}return null};
function startStar(){
  store.set('nick',$('nick').value.trim());
  const seen=store.get('seen',{});const c=SCASES.slice().sort((a,b)=>(seen[a.id]||0)-(seen[b.id]||0)||Math.random()-.5)[0];
  sa={c,t:{},kpi:''};markSeen(c.id);setDepth(0);show('star');
  $('sTitle').textContent=c.title;$('sText').textContent=c.q;
  $('sGrid').innerHTML=SPOINTS.map(([k,l])=>`<div><label for="sp_${k}">${esc(l)}</label><textarea id="sp_${k}" maxlength="300"></textarea></div>`).join('');
  $('sp_strategy').focus();
  const end=Date.now()+180000;clearInterval(sTick);
  sTick=setInterval(()=>{const left=Math.max(0,end-Date.now()),s=Math.ceil(left/1000);$('sClock').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');$('sClock').style.color=left<30000?'#ff6f86':'';if(left<=0){clearInterval(sTick);starKpi()}},250);
}
function starKpi(){
  clearInterval(sTick);SPOINTS.forEach(([k])=>sa.t[k]=$('sp_'+k).value.trim());
  show('starKpi');$('kAns').value='';$('kAns').focus();
  const end=Date.now()+30000;
  sTick=setInterval(()=>{const left=Math.max(0,end-Date.now());$('kClock').textContent=Math.ceil(left/1000);if(left<=0){clearInterval(sTick);starScore()}},200);
}
function starScore(){
  clearInterval(sTick);sa.kpi=$('kAns').value.trim();
  const c=sa.c;let total=0;const rows=[];
  SPOINTS.forEach(([k,l])=>{
    const txt=sa.t[k]||'',words=norm(txt).split(' ').filter(Boolean).length;
    const cov=words>=3?5:0,term=mentions(txt,STERMS[k])?10:0,spot=mentions(txt,c.pts[k][1])?15:0;
    total+=cov+term+spot;rows.push({l,txt,cov,term,spot,key:c.pts[k][0]});
  });
  const all=Object.values(sa.t).join(' ');
  const align=mentions(all,'align|alignment|aligned|misaligned|misalignment|out of line|clash|clashes')?10:0;total+=align;
  let kpts=0,kLabel='';
  if(sa.kpi){for(const k of c.kpi){if(mentions(sa.kpi,k[0]+'|'+k[1])){kpts=k[2]?20:10;kLabel=k[0];break}}
    if(!kpts&&mentions(sa.kpi,'survey|rate|percent|number of|score|turnover|retention|satisfaction|time|count'))kpts=5}
  total+=kpts;
  show('starRev');
  $('srPts').textContent=total+' pts';$('srPts').style.color='#7fe8d6';
  $('srTier').textContent=`${rows.filter(r=>r.spot).length} of 6 issues spotted`;
  const pill=(on,txt)=>`<span class="pill${on?'':' off'}">${txt}</span>`;
  $('srRows').innerHTML=rows.map(r=>`<div class="srow"><b>${esc(r.l)}</b><div class="pts">${pill(r.cov,'Covered +5')}${pill(r.term,'Slide term +10')}${pill(r.spot,'Spotted the issue +15')}</div>${r.txt?`<div class="you">“${esc(r.txt)}”</div>`:''}<div class="key">${esc(r.key)}</div></div>`).join('')
    +`<div class="srow"><b>Alignment</b><div class="pts">${pill(align,'Named the misalignment +10')}</div></div>`
    +`<div class="srow"><b>KPI</b><div class="pts">${pill(kpts,kpts?'+'+kpts:'+0')}</div>${sa.kpi?`<div class="you">“${esc(sa.kpi)}”</div>`:''}<div class="key">${esc(c.kpi.filter(k=>k[2]).map(k=>k[0]).join(' · '))}</div></div>`;
  $('sFbMsg').textContent='';$('sRateUp').disabled=$('sRateDown').disabled=false;
  if(sb&&total>0)sb.from('scores').insert({name:nick(),score:total,mode:'star'}).then(()=>{},()=>{});
}
$('goStar').addEventListener('click',startStar);
$('sDone').addEventListener('click',starKpi);
$('kForm').addEventListener('submit',e=>{e.preventDefault();starScore()});
$('sAgain').addEventListener('click',startStar);
$('sHome').addEventListener('click',goHome);
const sRate=up=>{$('sRateUp').disabled=$('sRateDown').disabled=true;$('sFbMsg').textContent='Thanks!';if(sb&&sa)sb.from('ratings').insert({prompt:sa.c.id,up}).then(()=>{},()=>{})};
$('sRateUp').addEventListener('click',()=>sRate(true));$('sRateDown').addEventListener('click',()=>sRate(false));

// ---------- suggestions ----------
$('sugSend').addEventListener('click',async()=>{
  const body=$('sugText').value.trim();if(!body){$('sugMsg').textContent='Write a question first.';return}
  if(!sb){$('sugMsg').textContent='Couldn’t reach the server.';return}
  $('sugSend').disabled=true;
  const {error}=await sb.from('suggestions').insert({name:nick(),body:body.slice(0,500)});
  $('sugSend').disabled=false;$('sugMsg').textContent=error?'Couldn’t send. Try again.':'Sent!';if(!error)$('sugText').value='';
});

// ---------- leaderboard ----------
let lbMode='dive';
async function loadLb(){
  $('lbDive').setAttribute('aria-pressed',lbMode==='dive');$('lbRapid').setAttribute('aria-pressed',lbMode==='rapid');$('lbStar').setAttribute('aria-pressed',lbMode==='star');
  if(!sb){$('lbNote').textContent='The leaderboard couldn’t connect. Solo play still works.';return}
  let {data,error}=await sb.from('scores').select('name,score,created_at').eq('mode',lbMode).order('score',{ascending:false}).limit(300);
  if(error){$('lbNote').textContent='Couldn’t load scores right now.';return}
  const seenN=new Set();data=data.filter(r=>{const k=String(r.name).trim().toLowerCase();if(seenN.has(k))return false;seenN.add(k);return true}).slice(0,12);
  $('lbNote').textContent=data.length?'':'No scores yet.';
  $('lb').innerHTML=data.map((r,i)=>`<tr><td>${i+1}</td><td>${esc(r.name)}</td><td>${lbMode==='dive'?(Number(r.score)*10).toLocaleString()+' m':Number(r.score)+' pts'}</td><td class="muted small">${new Date(r.created_at).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</td></tr>`).join('');
}
$('lbDive').addEventListener('click',()=>{lbMode='dive';loadLb()});$('lbRapid').addEventListener('click',()=>{lbMode='rapid';loadLb()});$('lbStar').addEventListener('click',()=>{lbMode='star';loadLb()});

// ---------- party ----------
let party=null,pState=null,pPlayers=[],pAnswers=[],poll=null,chan=null,lastKey='';
const ALPH='ABCDEFGHJKMNPQRSTUVWXYZ';
const code4=()=>Array.from({length:4},()=>ALPH[Math.floor(Math.random()*ALPH.length)]).join('');
$('goParty').addEventListener('click',()=>{store.set('nick',$('nick').value.trim());show('party');['pLobby','pEnd'].forEach(x=>$(x).classList.add('hide'));$('pJoin').classList.remove('hide');$('pMsg').textContent=sb?'':'Party needs the server, which didn’t connect.'});
$('pBack').addEventListener('click',goHome);
$('mkRoom').addEventListener('click',async()=>{
  if(!sb)return;const code=code4();
  const {error}=await sb.from('parties').insert({code,host:me});
  if(error){$('pMsg').textContent='Couldn’t make a room. Try again.';return}
  enter(code,true);
});
$('joinRoom').addEventListener('click',async()=>{
  if(!sb)return;const code=$('codeIn').value.trim().toUpperCase();
  if(!/^[A-Z]{4}$/.test(code)){$('pMsg').textContent='Codes are 4 letters.';return}
  const {data}=await sb.from('parties').select('code,host').eq('code',code).maybeSingle();
  if(!data){$('pMsg').textContent='No room with that code.';return}
  enter(code,data.host===me);
});
async function enter(code,host){
  party={code,host};lastKey='';
  await sb.from('party_players').upsert({code,player:me,name:nick()});
  $('pJoin').classList.add('hide');$('pLobby').classList.remove('hide');$('codeBig').textContent=code;
  $('startRoom').classList.toggle('hide',!host);$('lobbyMsg').textContent=host?'Share the code. Start when everyone’s in. Uses your topic picks.':'Waiting for the host to start…';
  if(chan)sb.removeChannel(chan);
  chan=sb.channel('room-'+code);
  ['parties','party_players','party_answers'].forEach(t=>chan.on('postgres_changes',{event:'*',schema:'public',table:t,filter:'code=eq.'+code},refresh));
  chan.subscribe();
  clearInterval(poll);poll=setInterval(refresh,2000);refresh();
}
async function refresh(){
  if(!party)return;
  const c=party.code;
  const [a,b,d]=await Promise.all([sb.from('parties').select('*').eq('code',c).maybeSingle(),sb.from('party_players').select('player,name').eq('code',c),sb.from('party_answers').select('player,name,i,txt,answers,pts').eq('code',c)]);
  if(!party||!a.data)return;
  pState=a.data;pPlayers=b.data||[];pAnswers=d.data||[];
  $('players').innerHTML=pPlayers.map(p=>`<span class="pill">${esc(p.name)}${p.player===me?' (you)':''}</span>`).join('');
  hostCheck();onState();
}
function onState(){
  const s=pState;if(!s||s.phase==='lobby')return;
  const key=s.phase+':'+s.i;
  dive=dive&&dive.party&&dive.party.code===party.code?dive:{res:[],party:{code:party.code}};
  Object.assign(dive.party,{host:party.host,ids:s.ids,i:s.i,ends:Number(s.ends_at)});
  if(s.phase==='q'){
    const mine=pAnswers.find(a=>a.player===me&&a.i===s.i);
    if(key!==lastKey&&!mine){lastKey=key;dive.party.mine=null;ask()}
    if(mine)$('playNote').textContent=`Locked in. ${pAnswers.filter(a=>a.i===s.i).length} of ${pPlayers.length} answered.`;
  }else if(s.phase==='r'){
    if(key!==lastKey){lastKey=key;clearInterval(tick);const p=curP();const mine=pAnswers.find(a=>a.player===me&&a.i===s.i);const r=dive.party.mine||(mine?{id:p.id,txt:mine.txt,k:mine.answers?mine.answers.k:null,pts:mine.pts,which:mine.answers?mine.answers.which:null}:{id:p.id,txt:'',k:null,pts:0});dive.party.mine=r;stats(p.id).then(st=>reveal(p,r,st))}
    else partyOthers();
  }else if(s.phase==='end'&&key!==lastKey){
    lastKey=key;show('party');['pJoin','pLobby'].forEach(x=>$(x).classList.add('hide'));$('pEnd').classList.remove('hide');
    const st=standings();$('standRows').innerHTML=st.map((x,i)=>`<div class="arow${x.player===me?' me':''}"><b>${i+1}. ${esc(x.name)}</b><span class="pill">${(x.score*10).toLocaleString()} m</span></div>`).join('');
    const mine=st.find(x=>x.player===me);if(mine&&mine.score>0)sb.from('scores').insert({name:nick(),score:mine.score,mode:'dive'}).then(()=>{},()=>{});
    setDepth(mine?mine.score*10:0);
  }
}
async function partyAnswer(r){
  await sb.from('party_answers').upsert({code:party.code,player:me,name:nick(),i:pState.i,txt:r.txt,pts:r.pts,answers:{k:r.k,which:r.which||null}});
  $('playNote').textContent='Locked in. Waiting for the others…';refresh();
}
function partyOthers(){
  if(!pState)return;const p=curP();
  $('pOthers').innerHTML=pAnswers.filter(a=>a.i===pState.i).sort((a,b)=>(b.pts||0)-(a.pts||0)).map(a=>`<div class="arow${a.player===me?' me':''}"><b>${esc(a.name)}: ${a.txt?'“'+esc(a.txt)+'”':'no answer'}</b><span class="pill">+${Number(a.pts)||0}</span></div>`).join('')||'<p class="muted">No answers came in.</p>';
}
function hostCheck(){
  if(!party||!party.host||!pState||pState.phase!=='q')return;
  const n=pAnswers.filter(a=>a.i===pState.i).length;
  if(Date.now()>Number(pState.ends_at)+1200||(pPlayers.length&&n>=pPlayers.length)){pState.phase='r';sb.from('parties').update({phase:'r'}).eq('code',party.code).then(refresh)}
}
setInterval(()=>{if(party&&party.host)hostCheck()},700);
$('startRoom').addEventListener('click',async()=>{
  const ids=pick(7,['part','which']).map(p=>p.id),first=P.find(p=>p.id===ids[0]);
  await sb.from('parties').update({ids,i:0,phase:'q',ends_at:Date.now()+durOf(first)*1000+1500}).eq('code',party.code);refresh();
});
async function partyNext(){
  if(!party||!party.host)return;const i=pState.i+1;
  if(i>=pState.ids.length)await sb.from('parties').update({phase:'end'}).eq('code',party.code);
  else await sb.from('parties').update({i,phase:'q',ends_at:Date.now()+durOf(P.find(p=>p.id===pState.ids[i]))*1000+1500}).eq('code',party.code);
  refresh();
}
function standings(){const t={};pPlayers.forEach(p=>t[p.player]={player:p.player,name:p.name,score:0});pAnswers.forEach(a=>{t[a.player]=t[a.player]||{player:a.player,name:a.name,score:0};t[a.player].score+=Number(a.pts)||0});return Object.values(t).sort((a,b)=>b.score-a.score)}
function leaveRoom(){if(chan&&sb)sb.removeChannel(chan);chan=null;clearInterval(poll);party=null;pState=null;dive=null;goHome()}
$('leaveRoom').addEventListener('click',leaveRoom);$('pDone').addEventListener('click',leaveRoom);

// ---------- feedback view ----------
async function loadFeedback(){
  show('feedback');$('fbDump').textContent='Loading…';
  if(!sb){$('fbDump').textContent='Couldn’t reach the server.';return}
  const [f,s,r]=await Promise.all([sb.from('flags').select('prompt,answer,created_at').order('created_at',{ascending:false}).limit(300),sb.from('suggestions').select('name,body,created_at').order('created_at',{ascending:false}).limit(200),sb.from('ratings').select('prompt,up').limit(5000)]);
  const q=id=>{const p=P.find(x=>x.id===id)||(window.LPO_STAR_CASES||[]).find(x=>x.id===id);return p?p.q:id};
  const agg={};(r.data||[]).forEach(x=>{agg[x.prompt]=agg[x.prompt]||{up:0,down:0};x.up?agg[x.prompt].up++:agg[x.prompt].down++});
  const lines=['ANSWERS FLAGGED AS "SHOULD COUNT"',...(f.data||[]).map(x=>`- [${x.prompt}] ${q(x.prompt)} → "${x.answer}"`),'','PROMPT RATINGS (good / needs work)',...Object.entries(agg).sort((a,b)=>b[1].down-a[1].down).map(([id,v])=>`- [${id}] ${v.up} / ${v.down}  ${q(id)}`),'','SUGGESTED QUESTIONS',...(s.data||[]).map(x=>`- ${x.name||'Someone'}: ${x.body}`)];
  $('fbDump').textContent=lines.join('\n');
}
$('fbCopy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('fbDump').textContent);$('fbCopyMsg').textContent='Copied.'}catch(e){$('fbCopyMsg').textContent='Select the text and copy it instead.'}});
$('fbHome').addEventListener('click',()=>{history.replaceState(null,'',location.pathname);goHome()});
function route(){if(location.hash==='#feedback')loadFeedback()}
window.addEventListener('hashchange',route);

// Home button: stop every timer, leave a party room if in one
$('quit').addEventListener('click',()=>{
  clearInterval(tick);clearInterval(rTick);clearInterval(sTick);
  if(dive){dive.rapidNext=false}
  if(location.hash==='#feedback')history.replaceState(null,'',location.pathname);
  if(party)leaveRoom();else{dive=null;rap=null;sa=null;goHome()}
});

loadLb();route();
}
