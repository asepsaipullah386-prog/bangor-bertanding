// POST {credential} -> verifies Google sign-in, records the player, returns a session token
import {verifyGoogle,signSession,loadPlayer,savePlayer,loadSave,ADMINS,send} from './_lib.js';
export default async function handler(req,res){
  if(req.method!=='POST')return send(res,405,{error:'POST only'});
  const g=await verifyGoogle(req.body&&req.body.credential);
  if(!g)return send(res,401,{error:'Login Google tidak valid'});
  const now=Date.now();const rec=(await loadPlayer(g.sub))||{firstSeen:now,plays:0,games:{},logins:0};
  Object.assign(rec,{sub:g.sub,email:g.email,googleName:g.name,picture:g.picture,lastSeen:now,logins:(rec.logins||0)+1});
  const [,sv]=await Promise.all([savePlayer(g.sub,rec),loadSave(g.sub)]);
  const admin=g.emailVerified&&ADMINS.includes(g.email);
  const session=signSession({sub:g.sub,email:g.email,admin,exp:now+90*864e5});
  send(res,200,{session,admin,name:g.name,picture:g.picture,email:g.email,save:sv||null});}
