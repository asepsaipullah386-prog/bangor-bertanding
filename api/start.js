// POST {game} -> a match ticket; results only earn ranking points with a ticket that is old enough
import {readSession,bearer,loadPlayer,savePlayer,newTicket,send} from './_lib.js';
const GAMES=['badminton','tt','tennis','fight','crush'];
export default async function handler(req,res){
  if(req.method!=='POST')return send(res,405,{error:'POST only'});
  const s=readSession(bearer(req));if(!s)return send(res,401,{error:'Sesi habis, login lagi'});
  const g=String((req.body||{}).game||'');if(!GAMES.includes(g))return send(res,400,{error:'game'});
  const now=Date.now();const rec=(await loadPlayer(s.sub))||{sub:s.sub,email:s.email,firstSeen:now,plays:0,games:{},logins:1};
  const id=newTicket(rec,g,now);rec.lastSeen=now;await savePlayer(s.sub,rec);send(res,200,{ticket:id});}
