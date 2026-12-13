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
  save(p);sync({game,kind:'match',win:!!res.win,score:(res.myScore??'')+'-'+(res.oppScore??'')});return {points:Math.round(pts),coins:Math.round(pts/4),missions:done,profile:p};}
// Arcade games: only the best score of the day counts. extra: mission values
function recordArcade(game,score,charIdx,extra={}){const p=load();
  const prev=p.day.best[game]||0;let pts=0;
  if(score>prev){pts=Math.floor(score/100)-Math.floor(prev/100);p.day.best[game]=score;}
  addPoints(p,pts,charIdx);p.coins+=Math.max(1,Math.round(score/200));p.played++;
  const newBest=score>(p.best[game]||0);p.best[game]=Math.max(p.best[game]||0,score);
  const done=[...progress(p,'play',1)];
  for(const [id,v] of Object.entries(extra)){const def=MISSION_POOL.find(x=>x.id===id);if(def)done.push(...progress(p,id,v,!!def.max));}
  save(p);sync({game,kind:'arcade',win:false,score:String(score)});return {points:pts,coins:Math.max(1,Math.round(score/200)),newBest,todayBest:p.day.best[game],missions:done,profile:p};}
function recordTrophy(game,charIdx){const p=load();p.trophies=p.trophies||{};p.trophies[game]=(p.trophies[game]||0)+1;
  addPoints(p,250,charIdx);p.coins+=150;save(p);sync(null);return {count:p.trophies[game],points:250,coins:150};}
function getChar(){try{return Math.max(0,Math.min(15,JSON.parse(localStorage.getItem('bb_char'))|0));}catch(e){return 0;}}
const SOON_GAMES=['catch','run','stack','snake'];
// Online sync: when the player is signed in with Google, send a summary to the server
function sync(event){let s=null,nm='';try{s=localStorage.getItem('bb_session');nm=localStorage.getItem('bb_name')||'';}catch(e){}if(!s)return;
  const p=load();const body={profile:{name:nm,char:getChar(),total:Math.round(p.total||0),level:levelOf(p.total||0).level,coins:p.coins|0,weekPoints:Math.round(p.week.points||0),wins:p.wins|0,trophies:p.trophies||{},best:p.best||{}},event};
  try{fetch('/api/track',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+s},body:JSON.stringify(body),keepalive:true})
    .then(r=>{if(r.status===401)try{localStorage.removeItem('bb_session');}catch(e){}}).catch(()=>{});}catch(e){}}
export {sync,SOON_GAMES,load,save,levelOf,recordMatch,recordArcade,recordTrophy,GAMES,MISSION_POOL,getChar,weekId};
