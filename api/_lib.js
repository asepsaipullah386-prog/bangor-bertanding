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

// ---- cloud save (full local progress, per player) ----
const savePath=sub=>'saves/'+pid(sub)+'.json';
export async function loadSave(sub){
  const p=savePath(sub);const {blobs}=await list({prefix:p,limit:1});const b=blobs.find(x=>x.pathname===p);if(!b)return null;
  const r=await fetch(b.url+'?v='+new Date(b.uploadedAt).getTime());return r.ok?r.json():null;}
export async function storeSave(sub,data){
  await put(savePath(sub),JSON.stringify(data),{access:'public',addRandomSuffix:false,allowOverwrite:true,contentType:'application/json',cacheControlMaxAge:60});}

// ---- server-side points (anti-cheat): the ranking only trusts what the server computes ----
const MULT=[1,1.5,2];
const MIN_GAP={badminton:40,tt:30,tennis:40,fight:25,crush:30};   // seconds between two results of the same game
export function today(d=new Date()){return new Date(d.getTime()+7*3600e3).toISOString().slice(0,10);} // WIB date
export function applyEvent(rec,e,now=Date.now()){
  const S=rec.srv=rec.srv||{total:0,week:0,weekId:weekId(),wins:0,trophies:{},lastAt:{},winsLog:{},day:{date:today(),n:0,best:{}}};
  if(S.weekId!==weekId()){S.weekId=weekId();S.week=0;}
  if(S.day.date!==today()){S.day={date:today(),n:0,best:{}};}
  const g=e.game,kind=e.kind;if(!MIN_GAP[g])return {points:0,why:'game'};
  const last=S.lastAt[g+':'+kind]||0;
  if(kind!=='trophy'&&now-last<MIN_GAP[g]*1000)return {points:0,why:'terlalu cepat'};
  if(S.day.n>=80)return {points:0,why:'batas harian'};
  let pts=0;
  if(kind==='match'&&g!=='crush'){
    const win=!!e.win,sm=Math.min(num(e.smashes,999),40),opp=num(e.oppScore,999),d=Math.min(num(e.diff,9),2);
    pts=Math.round(((win?100:20)+5*(g==='fight'?0:sm)+(win&&opp===0?50:0))*MULT[d]);
    if(win){S.wins++;(S.winsLog[g]=S.winsLog[g]||[]).push(now);S.winsLog[g]=S.winsLog[g].filter(t=>now-t<3*3600e3).slice(-10);}
  }else if(kind==='arcade'&&g==='crush'){
    const sc=Math.min(num(e.score),100000);const prev=S.day.best[g]||0;
    if(sc>prev){pts=Math.floor(sc/100)-Math.floor(prev/100);S.day.best[g]=sc;}
  }else if(kind==='trophy'){
    // a trophy needs at least 3 recent wins in that game since the previous trophy
    const since=S.lastAt[g+':trophy']||0;const wins=(S.winsLog[g]||[]).filter(t=>t>since);
    if(wins.length<3)return {points:0,why:'piala tidak sah'};
    pts=250;S.trophies[g]=(S.trophies[g]||0)+1;
  }else return {points:0,why:'jenis'};
  S.lastAt[g+':'+kind]=now;S.day.n++;S.total+=pts;S.week+=pts;return {points:pts};}
