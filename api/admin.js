// GET (owner only) -> full player list with emails and activity
import {readSession,bearer,allPlayers,weekId,send,ADMINS} from './_lib.js';
export default async function handler(req,res){
  const s=readSession(bearer(req));
  if(!s||!s.admin||!ADMINS.includes(s.email))return send(res,403,{error:'Khusus pemilik'});
  const ps=await allPlayers();const wk=weekId();const day=Date.now()-864e5,week=Date.now()-7*864e5;
  const players=ps.map(r=>({guest:!!r.guest,name:r.displayName||'',googleName:r.googleName||'',email:r.email||'',picture:r.picture||'',char:r.char??0,
    plays:r.plays||0,games:r.games||{},lastGame:r.lastGame||'',lastResult:r.lastResult||null,total:r.srv?r.srv.total||0:0,week:r.srv&&r.srv.weekId===wk?(r.srv.week||0):0,
    level:r.level||1,wins:r.srv?r.srv.wins||0:0,trophies:(r.srv&&r.srv.trophies)||{},best:r.best||{},logins:r.logins||0,firstSeen:r.firstSeen||0,lastSeen:r.lastSeen||0}))
    .sort((a,b)=>b.lastSeen-a.lastSeen);
  const plays={};players.forEach(p=>Object.entries(p.games).forEach(([g,n])=>plays[g]=(plays[g]||0)+n));
  send(res,200,{summary:{players:players.length,active24h:players.filter(p=>p.lastSeen>day).length,active7d:players.filter(p=>p.lastSeen>week).length,
    guests:players.filter(p=>p.guest).length,newToday:players.filter(p=>p.firstSeen>day).length,totalPlays:players.reduce((a,p)=>a+p.plays,0),plays},players});}
