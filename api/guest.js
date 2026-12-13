// POST {name} -> a guest session for players without Gmail. Guests appear in the ranking as "Tamu"; points still go through the same anti-cheat.
import crypto from 'node:crypto';
import {signSession,savePlayer,clean,send} from './_lib.js';
export default async function handler(req,res){
  if(req.method!=='POST')return send(res,405,{error:'POST only'});
  const now=Date.now();const id=crypto.randomBytes(9).toString('base64url');const sub='guest:'+id;
  const name=clean((req.body||{}).name,16);
  await savePlayer(sub,{sub,guest:true,email:'',displayName:name||'',firstSeen:now,lastSeen:now,plays:0,games:{},logins:0});
  send(res,200,{session:signSession({sub,guest:true,email:'',admin:false,exp:now+730*864e5})});}
