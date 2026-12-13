// GET -> public online ranking: display names and points only (no emails)
import {allPlayers,weekId,send} from './_lib.js';
export default async function handler(req,res){
  const wk=weekId();const ps=await allPlayers();
  const rows=ps.map(r=>({name:r.displayName||(r.guest?'Tamu':(r.googleName||'Pemain').split(' ')[0]),guest:!!r.guest,picture:r.picture||'',char:r.char??0,
    week:r.srv&&r.srv.weekId===wk?(r.srv.week||0):0,total:r.srv?r.srv.total||0:0,level:r.level||1,trophies:Object.values((r.srv&&r.srv.trophies)||{}).reduce((a,b)=>a+b,0)}));
  const act=rows.filter(r=>r.total>0);const week=[...act].filter(r=>r.week>0).sort((a,b)=>b.week-a.week||b.total-a.total).slice(0,50);
  const all=[...act].sort((a,b)=>b.total-a.total).slice(0,50);
  send(res,200,{weekId:wk,players:ps.length,guests:ps.filter(r=>r.guest).length,week,all},'public, s-maxage=60, stale-while-revalidate=120');}
