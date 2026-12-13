// POST {session, profile, event} -> updates the signed-in player's record
import {readSession,bearer,loadPlayer,savePlayer,clean,num,weekId,send} from './_lib.js';
const GAMES=['badminton','tt','tennis','fight','crush','catch','run','stack','snake'];
export default async function handler(req,res){
  if(req.method!=='POST')return send(res,405,{error:'POST only'});
  const s=readSession(bearer(req));if(!s)return send(res,401,{error:'Sesi habis, login lagi'});
  const b=req.body||{};const p=b.profile||{};const e=b.event||null;const now=Date.now();
  const rec=(await loadPlayer(s.sub))||{sub:s.sub,email:s.email,firstSeen:now,plays:0,games:{},logins:1};
  if(p.name!==undefined)rec.displayName=clean(p.name,16);
  if(p.char!==undefined)rec.char=num(p.char,15);
  rec.total=num(p.total);rec.level=num(p.level,999);rec.coins=num(p.coins);
  rec.weekId=weekId();rec.weekPoints=num(p.weekPoints);
  rec.wins=num(p.wins);rec.trophies={};for(const g of GAMES)if(p.trophies&&p.trophies[g])rec.trophies[g]=num(p.trophies[g],9999);
  rec.best={};for(const g of GAMES)if(p.best&&p.best[g])rec.best[g]=num(p.best[g]);
  if(e&&GAMES.includes(e.game)){rec.plays=(rec.plays||0)+1;rec.games=rec.games||{};rec.games[e.game]=(rec.games[e.game]||0)+1;
    rec.lastGame=e.game;rec.lastResult={game:e.game,win:!!e.win,score:clean(e.score,20),at:now};}
  rec.lastSeen=now;await savePlayer(s.sub,rec);send(res,200,{ok:true});}
