// Bangor Bertanding — points, ranking, level, missions (stored on this device)
const KEY='bb_profile_v1';
const GAMES={badminton:'Bangor Bulu Tangkis',tt:'Bangor Tenis Meja',tennis:'Bangor Tenis',fight:'Bangor Fight',crush:'Bangor Crush',catch:'Tangkap Makanan',run:'Bangor Run',stack:'Tumpuk Burger',snake:'Snake'};
const ARCADE={crush:1,catch:1,run:1,stack:1}; // skor game dibagi 100 = poin
const DIFF_MULT=[1,1.5,2];
function today(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function weekId(){const d=new Date();d.setHours(0,0,0,0);const day=(d.getDay()+6)%7;d.setDate(d.getDate()-day);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
const MISSION_POOL=[
 {id:'win_badminton',t:'Menangkan 3 pertandingan Bangor Bulu Tangkis',n:3,r:100},
 {id:'smash',t:'Cetak 10 poin lewat smash',n:10,r:80},
 {id:'win_tt',t:'Menangkan 2 pertandingan Bangor Tenis Meja',n:2,r:100},
 {id:'crush_level',t:'Selesaikan 3 level Bangor Crush',n:3,r:120},
 {id:'catch_score',t:'Dapat skor 1.500 di Tangkap Makanan',n:1500,r:100,max:true,soon:true},
 {id:'run_score',t:'Lari sejauh 1.000 m di Bangor Run',n:1000,r:100,max:true,soon:true},
 {id:'stack_score',t:'Susun 15 lapis di Tumpuk Burger',n:15,r:100,max:true,soon:true},
 {id:'play',t:'Main 5 kali game apa saja',n:5,r:60},
 {id:'win_tennis',t:'Menangkan 2 pertandingan Bangor Tenis',n:2,r:100},
 {id:'win_fight',t:'Menangkan 3 pertarungan Bangor Fight',n:3,r:120},
 {id:'ulti',t:'Keluarkan 5 jurus ulti di Bangor Fight',n:5,r:80},
];
function load(){let p=null;try{p=JSON.parse(localStorage.getItem(KEY));}catch(e){}
  p=Object.assign({coins:200,total:0,week:{id:weekId(),points:0,byChar:{}},best:{},day:{date:today(),best:{}},missions:null,played:0,wins:0},p||{});
  if(p.week.id!==weekId())p.week={id:weekId(),points:0,byChar:{}};
  if(p.day.date!==today())p.day={date:today(),best:{}};
  if(!p.missions||p.missions.date!==today()||p.missions.list.some(m=>{const d=MISSION_POOL.find(x=>x.id===m.id);return !d||d.soon;})){const seed=today().split('-').reduce((a,b)=>a*31+ +b,7);const pool=MISSION_POOL.filter(m=>!m.soon);const pick=[];let s=seed;
    while(pick.length<3){s=(s*1103515245+12345)%2147483648;pick.push(pool.splice(s%pool.length,1)[0]);}
    p.missions={date:today(),list:pick.map(m=>({id:m.id,p:0,done:false}))};}
  return p;}
function save(p){try{localStorage.setItem(KEY,JSON.stringify(p));}catch(e){}}
function levelOf(total){let n=1;while(250*(n+1)*n<=total)n++;return {level:n,cur:total-250*n*(n-1),need:500*n};}
function addPoints(p,pts,charIdx){pts=Math.round(pts);p.total+=pts;p.week.points+=pts;const k=String(charIdx??0);p.week.byChar[k]=(p.week.byChar[k]||0)+pts;}
function progress(p,id,val,isMax){const out=[];p.missions.list.forEach(m=>{if(m.id!==id||m.done)return;const def=MISSION_POOL.find(x=>x.id===id);
  m.p=isMax?Math.max(m.p,val):m.p+val;if(m.p>=def.n){m.p=def.n;m.done=true;p.coins+=def.r;out.push(def);}});return out;}
// Match games (badminton / tt). res: {win, myScore, oppScore, smashes, diff, char}
function recordMatch(game,res){const p=load();
  let pts=(res.win?100:20)+5*(res.smashes||0)+(res.win&&res.oppScore===0?50:0);pts*=DIFF_MULT[res.diff||0];
  addPoints(p,pts,res.char);p.coins+=Math.round(pts/4);p.played++;if(res.win)p.wins++;
  p.best[game]=Math.max(p.best[game]||0,Math.round(pts));
  const done=[...progress(p,'play',1),...progress(p,'smash',res.smashes||0)];
  if(res.win)done.push(...progress(p,{tt:'win_tt',badminton:'win_badminton',tennis:'win_tennis',fight:'win_fight'}[game]||'none',1));
  save(p);sync({game,kind:'match',win:!!res.win,myScore:res.myScore,oppScore:res.oppScore,smashes:res.smashes||0,diff:res.diff||0,sets:res.sets||null,tk:takeTicket(game),label:res.sets?res.sets.map(x=>x.join('-')).join(' '):(res.myScore??'')+'-'+(res.oppScore??'')});return {points:Math.round(pts),coins:Math.round(pts/4),missions:done,profile:p};}
// Arcade games: only the best score of the day counts. extra: mission values
function recordArcade(game,score,charIdx,extra={}){const p=load();
  const prev=p.day.best[game]||0;let pts=0;
  if(score>prev){pts=Math.floor(score/100)-Math.floor(prev/100);p.day.best[game]=score;}
  addPoints(p,pts,charIdx);p.coins+=Math.max(1,Math.round(score/200));p.played++;
  const newBest=score>(p.best[game]||0);p.best[game]=Math.max(p.best[game]||0,score);
  const done=[...progress(p,'play',1)];
  for(const [id,v] of Object.entries(extra)){const def=MISSION_POOL.find(x=>x.id===id);if(def)done.push(...progress(p,id,v,!!def.max));}
  save(p);sync({game,kind:'arcade',win:false,score,tk:takeTicket(game),label:String(score)});return {points:pts,coins:Math.max(1,Math.round(score/200)),newBest,todayBest:p.day.best[game],missions:done,profile:p};}
function recordTrophy(game,charIdx){const p=load();p.trophies=p.trophies||{};p.trophies[game]=(p.trophies[game]||0)+1;
  addPoints(p,250,charIdx);p.coins+=150;save(p);sync({game,kind:'trophy'});return {count:p.trophies[game],points:250,coins:150};}
function getChar(){try{return Math.max(0,Math.min(15,JSON.parse(localStorage.getItem('bb_char'))|0));}catch(e){return 0;}}
const SOON_GAMES=['catch','run','stack','snake'];
// Online sync: when the player is signed in with Google, send the result (the server computes ranking points) and a cloud save
const SAVE_KEYS=['bb_profile_v1','bb_name','bb_namechg','bb_char','bb_crush_level','bb_shop','bb_tut'];
function cloudData(){const d={};try{for(const k of SAVE_KEYS){const v=localStorage.getItem(k);if(v!==null)d[k]=v;}}catch(e){}return d;}
function applyCloud(d){try{for(const k of SAVE_KEYS)if(typeof d[k]==='string')localStorage.setItem(k,d[k]);}catch(e){}}
// pick the better of phone and cloud progress (higher total points wins)
function mergeCloud(save){if(!save||!save.data)return false;let cl=0,lc=0;
  try{cl=(JSON.parse(save.data.bb_profile_v1||'{}').total)||0;}catch(e){}lc=load().total||0;
  if(cl>lc){applyCloud(save.data);return true;}return false;}
// a match ticket from the server is needed for ranking points (anti-cheat): ask for one when a match starts
// players without Gmail get a guest session so they still appear in the ranking (as "Tamu")
let guestP=null;
function session(){try{return localStorage.getItem('bb_session')||localStorage.getItem('bb_gsess');}catch(e){return null;}}
function ensureSession(){const s=session();if(s)return Promise.resolve(s);if(guestP)return guestP;
  let nm='';try{nm=localStorage.getItem('bb_name')||'';}catch(e){}
  guestP=fetch('/api/guest',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:nm})}).then(r=>r.ok?r.json():null)
    .then(j=>{guestP=null;if(!j||!j.session)return null;try{localStorage.setItem('bb_gsess',j.session);}catch(e){}return j.session;}).catch(()=>{guestP=null;return null;});
  return guestP;}
const TIX={};
function startTicket(game){TIX[game]=null;ensureSession().then(s=>{if(!s)return;
  try{fetch('/api/start',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+s},body:JSON.stringify({game})}).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.ticket)TIX[game]=j.ticket;}).catch(()=>{});}catch(e){}});}
function takeTicket(game){const t=TIX[game]||null;TIX[game]=null;return t;}
let lastPush=0;
function sync(event){const s=session();if(!s)return event?ensureSession().then(x=>x?sync(event):null):Promise.resolve(null);let nm='';try{nm=localStorage.getItem('bb_name')||'';}catch(e){}
  const p=load();let nc=0;try{nc=+localStorage.getItem('bb_namechg')||0;}catch(e){}const body={profile:{name:nm,nameChg:nc,char:getChar(),level:levelOf(p.total||0).level,coins:p.coins|0,best:p.best||{}},event,save:cloudData()};lastPush=Date.now();
  try{return fetch('/api/track',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+s},body:JSON.stringify(body),keepalive:true})
    .then(r=>{if(r.status===401){try{localStorage.getItem('bb_session')===s?localStorage.removeItem('bb_session'):localStorage.removeItem('bb_gsess');}catch(e){}return null;}return r.ok?r.json():null;}).catch(()=>null);}catch(e){return Promise.resolve(null);}}
export {startTicket,ensureSession,sync,mergeCloud,cloudData,SOON_GAMES,load,save,levelOf,recordMatch,recordArcade,recordTrophy,GAMES,MISSION_POOL,getChar,weekId};
