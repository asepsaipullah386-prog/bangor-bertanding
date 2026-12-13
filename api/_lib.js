// Shared server helpers: Google sign-in check, signed sessions, player storage in Vercel Blob.
import crypto from 'node:crypto';
import {put,list} from '@vercel/blob';

export const CLIENT_ID='775328945156-epvrj956phot7rodqknpljutkp625fvl.apps.googleusercontent.com';
export const ADMINS=['asepsaipullah386@gmail.com'];
const KEY=crypto.createHash('sha256').update('bb-session:'+(process.env.BLOB_READ_WRITE_TOKEN||'')).digest();

const b64u=b=>Buffer.from(b).toString('base64url');
export function signSession(p){const body=b64u(JSON.stringify(p));const sig=crypto.createHmac('sha256',KEY).update(body).digest('base64url');return body+'.'+sig;}
export function readSession(tok){
  if(typeof tok!=='string'||!tok.includes('.'))return null;
  const [body,sig]=tok.split('.');const ok=crypto.createHmac('sha256',KEY).update(body).digest('base64url');
  if(!sig||sig.length!==ok.length||!crypto.timingSafeEqual(Buffer.from(sig),Buffer.from(ok)))return null;
  try{const p=JSON.parse(Buffer.from(body,'base64url').toString());return p.exp>Date.now()?p:null;}catch(e){return null;}}
export function bearer(req){const h=req.headers.authorization||'';return h.startsWith('Bearer ')?h.slice(7):(req.body&&req.body.session)||null;}

// Verify a Google ID token with Google and check it was issued for this game
export async function verifyGoogle(idToken){
  if(typeof idToken!=='string'||idToken.length>4096)return null;
  const r=await fetch('https://oauth2.googleapis.com/tokeninfo?id_token='+encodeURIComponent(idToken));
  if(!r.ok)return null;const t=await r.json();
  if(t.aud!==CLIENT_ID||!['accounts.google.com','https://accounts.google.com'].includes(t.iss))return null;
  if(Number(t.exp)*1000<Date.now())return null;
  return {sub:t.sub,email:(t.email||'').toLowerCase(),emailVerified:t.email_verified==='true'||t.email_verified===true,name:t.name||'',picture:t.picture||''};}

const pid=sub=>crypto.createHash('sha256').update('bb-player:'+sub+':').update(KEY).digest('hex').slice(0,32);
const pathOf=sub=>'players/'+pid(sub)+'.json';
export async function loadPlayer(sub){
  const p=pathOf(sub);const {blobs}=await list({prefix:p,limit:1});const b=blobs.find(x=>x.pathname===p);if(!b)return null;
  const r=await fetch(b.url+'?v='+new Date(b.uploadedAt).getTime());return r.ok?r.json():null;}
export async function savePlayer(sub,rec){
  await put(pathOf(sub),JSON.stringify(rec),{access:'public',addRandomSuffix:false,allowOverwrite:true,contentType:'application/json',cacheControlMaxAge:60});}
export async function allPlayers(){
  const out=[];let cursor;
  do{const r=await list({prefix:'players/',cursor,limit:1000});cursor=r.hasMore?r.cursor:null;
    const got=await Promise.all(r.blobs.map(b=>fetch(b.url+'?v='+new Date(b.uploadedAt).getTime()).then(x=>x.ok?x.json():null).catch(()=>null)));
    out.push(...got.filter(Boolean));}while(cursor);
  return out;}
export function weekId(d=new Date()){const t=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()));const day=(t.getUTCDay()+6)%7;t.setUTCDate(t.getUTCDate()-day+3);
  const y=t.getUTCFullYear();const f=new Date(Date.UTC(y,0,4));return y+'-W'+String(1+Math.round(((t-f)/864e5-3+((f.getUTCDay()+6)%7))/7)).padStart(2,'0');}
export const clean=(s,n=40)=>String(s==null?'':s).replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n);
export const num=(v,max=1e9)=>{const x=Math.floor(Number(v));return Number.isFinite(x)?Math.max(0,Math.min(max,x)):0;};
export function send(res,code,obj,cache){res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control',cache||'no-store');res.status(code).send(JSON.stringify(obj));}
