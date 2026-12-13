// POST {profile, event, save} -> updates the signed-in player's record. Ranking points are computed here, not trusted from the phone.
import {readSession,bearer,loadPlayer,savePlayer,storeSave,applyEvent,clean,num,send} from './_lib.js';
const GAMES=['badminton','tt','tennis','fight','crush','catch','run','stack','snake'];
export default async function handler(req,res){
  if(req.method!=='POST')return send(res,405,{error:'POST only'});
  const s=readSession(bearer(req));if(!s)return send(res,401,{error:'Sesi habis, login lagi'});
  const b=req.body||{};const p=b.profile||{};const e=b.event||null;const now=Date.now();
  const rec=(await loadPlayer(s.sub))||{sub:s.sub,email:s.email,firstSeen:now,plays:0,games:{},logins:1};
  // rename: the first 2 changes are free, every change after that costs 100 ranking points.
  // The phone also sends how many times the name changed (offline changes too); the server uses the larger count.
  if(p.name!==undefined){const nn=clean(p.name,16);
    if(nn&&rec.displayName&&nn!==rec.displayName)rec.nameChanges=(rec.nameChanges||0)+1;
    rec.nameChanges=Math.max(rec.nameChanges||0,num(p.nameChg,999));
    const due=Math.max(0,rec.nameChanges-2)-(rec.namePaid||0);
    if(due>0&&rec.srv){rec.srv.total=Math.max(0,(rec.srv.total||0)-100*due);rec.srv.week=Math.max(0,(rec.srv.week||0)-100*due);}
    if(due>0)rec.namePaid=(rec.namePaid||0)+due;
    if(nn)rec.displayName=nn;}
  if(p.char!==undefined)rec.char=num(p.char,15);
  rec.level=num(p.level,999);rec.coins=num(p.coins);
  rec.best={};for(const g of GAMES)if(p.best&&p.best[g])rec.best[g]=num(p.best[g]);
  let result=null;
  if(e&&GAMES.includes(e.game)){
    result=applyEvent(rec,{game:e.game,kind:String(e.kind||''),win:!!e.win,smashes:e.smashes,oppScore:e.oppScore,diff:e.diff,score:e.score,sets:e.sets,tk:e.tk},now);
    if(e.kind!=='trophy'){rec.plays=(rec.plays||0)+1;rec.games=rec.games||{};rec.games[e.game]=(rec.games[e.game]||0)+1;
      rec.lastGame=e.game;rec.lastResult={game:e.game,win:!!e.win,score:clean(e.label,20),at:now,points:result.points,why:result.why||''};}
  }
  rec.lastSeen=now;
  const jobs=[savePlayer(s.sub,rec)];
  const sv=b.save;if(sv&&typeof sv==='object'){const txt=JSON.stringify(sv);if(txt.length<60000)jobs.push(storeSave(s.sub,{at:now,data:sv}));}
  await Promise.all(jobs);
  const S=rec.srv||{total:0,week:0};send(res,200,{ok:true,points:result?result.points:0,why:result&&result.why||'',total:S.total,week:S.week});}
