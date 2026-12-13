// POST {credential} -> verifies Google sign-in, records the player, returns a session token
import {verifyGoogle,signSession,readSession,loadPlayer,savePlayer,deletePlayer,loadSave,weekId,ADMINS,send} from './_lib.js';
// a guest's points move into the Gmail account the first time that guest signs in
function absorb(rec,g){const a=g.srv;if(!a)return;const wk=weekId();
  const S=rec.srv=rec.srv||{total:0,week:0,weekId:wk,wins:0,trophies:{},lastAt:{},winsLog:{},day:a.day||{date:'',n:0,best:{}}};
  if(S.weekId!==wk){S.weekId=wk;S.week=0;}
  S.total+=a.total||0;if(a.weekId===wk)S.week+=a.week||0;S.wins=(S.wins||0)+(a.wins||0);
  for(const [k,n] of Object.entries(a.trophies||{}))S.trophies[k]=(S.trophies[k]||0)+n;
  rec.plays=(rec.plays||0)+(g.plays||0);rec.games=rec.games||{};for(const [k,n] of Object.entries(g.games||{}))rec.games[k]=(rec.games[k]||0)+n;
  if(!rec.displayName&&g.displayName)rec.displayName=g.displayName;}
export default async function handler(req,res){
  if(req.method!=='POST')return send(res,405,{error:'POST only'});
  const g=await verifyGoogle(req.body&&req.body.credential);
  if(!g)return send(res,401,{error:'Login Google tidak valid'});
  const now=Date.now();const rec=(await loadPlayer(g.sub))||{firstSeen:now,plays:0,games:{},logins:0};
  const gs=readSession(req.body&&req.body.guest);let merged=false;
  if(gs&&gs.guest&&String(gs.sub).startsWith('guest:')){const gr=await loadPlayer(gs.sub);if(gr&&gr.guest){absorb(rec,gr);merged=true;}}
  Object.assign(rec,{sub:g.sub,email:g.email,googleName:g.name,picture:g.picture,lastSeen:now,logins:(rec.logins||0)+1});
  const [,sv]=await Promise.all([savePlayer(g.sub,rec),loadSave(g.sub)]);
  if(merged)await deletePlayer(gs.sub).catch(()=>{});
  const admin=g.emailVerified&&ADMINS.includes(g.email);
  const session=signSession({sub:g.sub,email:g.email,admin,exp:now+90*864e5});
  send(res,200,{session,admin,name:g.name,picture:g.picture,email:g.email,save:sv||null,merged});}
