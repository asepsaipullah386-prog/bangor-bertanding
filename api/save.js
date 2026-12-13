// GET -> the signed-in player's cloud save (progress, coins, shop, name, character)
import {readSession,bearer,loadSave,send} from './_lib.js';
export default async function handler(req,res){
  const s=readSession(bearer(req));if(!s)return send(res,401,{error:'Sesi habis, login lagi'});
  const sv=await loadSave(s.sub);send(res,200,sv||{at:0,data:null});}
