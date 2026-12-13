// GET -> public online ranking: display names and points only (no emails)
import {allPlayers,weekId,send} from './_lib.js';
export default async function handler(req,res){
  const wk=weekId();const ps=await allPlayers();
  const rows=ps.map(r=>({name:r.displayName||(r.googleName||'Pemain').split(' ')[0],picture:r.picture||'',char:r.char??0,
    week:r.weekId===wk?(r.weekPoints||0):0,total:r.total||0,level:r.level||1,trophies:Object.values(r.trophies||{}).reduce((a,b)=>a+b,0)}));
  const week=[...rows].sort((a,b)=>b.week-a.week||b.total-a.total).slice(0,50);
  const all=[...rows].sort((a,b)=>b.total-a.total).slice(0,50);
  send(res,200,{weekId:wk,players:ps.length,week,all},'public, s-maxage=60, stale-while-revalidate=120');}
