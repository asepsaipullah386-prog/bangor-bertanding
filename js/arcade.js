// Shared shell for the 2D arcade games: canvas, HUD, start & result screens, food drawings
import {recordArcade,getChar} from './score.js';
import {CHARS,portrait,initAudio,setMuted,muted,tone,noise,cheer} from './common.js';
export {tone,noise,cheer,initAudio,CHARS,portrait};

const CSS=`*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
html,body{height:100%;overflow:hidden;background:#12351f;color:#fff;font-family:Nunito,system-ui,sans-serif;touch-action:none}
canvas#c{position:fixed;inset:0;width:100%;height:100%;display:block}
.disp{font-family:"Baloo 2",system-ui,sans-serif;line-height:1}
button{font:inherit;border:none;cursor:pointer}
#hud{position:fixed;left:0;right:0;top:0;padding:calc(8px + env(safe-area-inset-top)) 10px 0;display:flex;gap:8px;align-items:flex-start;pointer-events:none;z-index:3}
#hud>*{pointer-events:auto}
.box{background:rgba(6,20,12,.72);border-radius:14px;padding:6px 12px;font-weight:800;font-size:14px;line-height:1.25}
.box b{font-family:"Baloo 2";font-size:22px;color:#ffd21f;display:block}
.sp{flex:1}
.tb{height:38px;border-radius:19px;padding:0 12px;background:rgba(6,20,12,.72);color:#fff;font-weight:800;font-size:13px;display:flex;align-items:center;text-decoration:none}
.ov{position:fixed;inset:0;background:rgba(8,26,15,.9);display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:12px;padding:20px;overflow:auto;text-align:center;z-index:10}
.hide{display:none!important}
.ov h1{font-size:clamp(32px,8vw,50px);color:#8cc63f}
.ov img{height:min(28vh,190px);object-fit:contain;filter:drop-shadow(0 8px 6px rgba(0,0,0,.35))}
.go{min-height:52px;padding:0 40px;border-radius:28px;background:#ffd21f;color:#12351f;font-weight:800;font-size:19px;box-shadow:0 4px 0 #c99a00}
.lnk{color:#cfe6c2;font-weight:800;text-decoration:none;padding:10px}
.small{font-size:14px;opacity:.85;max-width:460px}
.res{display:grid;gap:4px;font-weight:800;font-size:16px}.res b{color:#ffd21f}
#toast{position:fixed;left:0;right:0;top:22%;text-align:center;font-family:"Baloo 2";font-weight:800;font-size:clamp(30px,8vw,54px);color:#fff;text-shadow:0 4px 0 #12351f;pointer-events:none;opacity:0;transition:opacity .2s,transform .2s;transform:scale(.8);z-index:4}
#toast.on{opacity:1;transform:scale(1)}`;

export function shell({key,title,how,hudItems=[['Skor','score'],['Terbaik','best']],onStart}){
  const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  const f=document.createElement('link');f.rel='stylesheet';f.href='https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Nunito:wght@700;800&display=swap';document.head.appendChild(f);
  const ci=getChar();
  document.body.insertAdjacentHTML('afterbegin',`<canvas id="c"></canvas>
  <div id="hud" class="hide">${hudItems.map(([l,id])=>`<div class="box">${l}<b id="h_${id}">0</b></div>`).join('')}<div class="sp"></div>
  <button class="tb" id="bSnd">${muted?'Suara mati':'Suara'}</button><a class="tb" href="index.html">Keluar</a></div>
  <div id="toast"></div>
  <div class="ov" id="ovS"><h1 class="disp">${title}</h1><img src="${portrait(ci)}" alt=""><div style="font-weight:800">${CHARS[ci][0]}</div>
    <p class="small">${how}</p><button class="go" id="bGo">MAIN</button><a class="lnk" href="index.html">Kembali ke menu</a></div>
  <div class="ov hide" id="ovE"><h1 class="disp" id="eT">Selesai!</h1><img src="${portrait(ci)}" alt="" id="eImg"><div class="disp" style="font-size:40px;color:#ffd21f" id="eS"></div>
    <div class="res" id="eR"></div><button class="go" id="bAgain">Main lagi</button><a class="lnk" href="index.html">Kembali ke menu</a></div>`);
  const $=id=>document.getElementById(id);
  const cv=$('c'),ctx=cv.getContext('2d');let W=0,H=0,DPR=1;
  function fit(){W=innerWidth;H=innerHeight;DPR=Math.min(devicePixelRatio||1,2);cv.width=W*DPR;cv.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0);api.W=W;api.H=H;api.onResize&&api.onResize();}
  addEventListener('resize',()=>setTimeout(fit,60));
  $('bSnd').onclick=()=>{initAudio();setMuted(!muted);$('bSnd').textContent=muted?'Suara mati':'Suara';};
  let toastT=0;
  const img=new Image();img.src=portrait(ci);
  const api={ctx,W,H,ci,img,key,
    set(id,v){const e=$('h_'+id);if(e)e.textContent=typeof v==='number'?Math.round(v).toLocaleString('id-ID'):v;},
    toast(t,dur=900){$('toast').textContent=t;$('toast').classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>$('toast').classList.remove('on'),dur);},
    end(score,extra={},title='Selesai!'){
      const r=recordArcade(key,Math.round(score),ci,extra);
      $('eT').textContent=r.newBest?'Rekor baru!':title;$('eS').textContent=Math.round(score).toLocaleString('id-ID');
      $('eR').innerHTML=`<div>Poin peringkat <b>+${r.points}</b></div><div>Koin <b>+${r.coins}</b></div><div>Skor terbaik hari ini <b>${r.todayBest.toLocaleString('id-ID')}</b></div>`+
        r.missions.map(m=>`<div>Misi selesai: ${m.t} <b>+${m.r} koin</b></div>`).join('')+(r.points===0?'<div style="opacity:.75;font-size:13px">Poin hanya bertambah kalau skor hari ini lebih tinggi dari sebelumnya.</div>':'');
      $('ovE').classList.remove('hide');$('hud').classList.add('hide');if(r.newBest)cheer(1,2);api.best=Math.max(api.best,score);},
    best:0};
  try{const p=JSON.parse(localStorage.getItem('bb_profile_v1'));api.best=(p&&p.best&&p.best[key])||0;}catch(e){}
  const go=()=>{initAudio(true);$('ovS').classList.add('hide');$('ovE').classList.add('hide');$('hud').classList.remove('hide');api.set('best',api.best);onStart();};
  $('bGo').onclick=go;$('bAgain').onclick=go;
  fit();
  return api;
}
// ---------- food drawings (original, generic) ----------
export const FOOD=['burger','fries','hotdog','nugget','cola','lemontea','chicken'];
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
export {rr};
export function drawFood(ctx,type,x,y,s){
  ctx.save();ctx.translate(x,y);ctx.scale(s/100,s/100);ctx.lineJoin='round';
  const out=()=>{ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.25)';ctx.stroke();};
  if(type==='burger'){
    ctx.fillStyle='#e7a957';rr(ctx,-40,14,80,20,10);ctx.fill();out();
    ctx.fillStyle='#5a3018';rr(ctx,-44,0,88,16,8);ctx.fill();
    ctx.fillStyle='#ffc21a';ctx.beginPath();ctx.moveTo(-42,0);ctx.lineTo(42,0);ctx.lineTo(30,8);ctx.lineTo(10,2);ctx.lineTo(-12,10);ctx.lineTo(-30,2);ctx.closePath();ctx.fill();
    ctx.fillStyle='#5fbf3a';ctx.beginPath();for(let i=0;i<=10;i++){const xx=-46+i*9.2;ctx.lineTo(xx,-4+(i%2)*6);}ctx.lineTo(46,-2);ctx.lineTo(-46,-2);ctx.fill();
    const g=ctx.createLinearGradient(0,-40,0,-4);g.addColorStop(0,'#d98a3a');g.addColorStop(1,'#f0b866');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,-6,44,34,0,Math.PI,0);ctx.closePath();ctx.fill();out();
    ctx.fillStyle='#fff3d6';for(const [a,b] of[[-20,-24],[0,-32],[18,-22],[-6,-16],[28,-12],[-30,-12]]){ctx.beginPath();ctx.ellipse(a,b,4,2.2,.4,0,7);ctx.fill();}
  }else if(type==='fries'){
    const cols=['#f4c542','#e9b432','#f8d465'];for(let i=0;i<7;i++){ctx.fillStyle=cols[i%3];ctx.save();ctx.translate(-24+i*8,-10);ctx.rotate((i-3)*.08);rr(ctx,-4,-38,8,44,2);ctx.fill();ctx.restore();}
    ctx.fillStyle='#e8432f';ctx.beginPath();ctx.moveTo(-34,-8);ctx.lineTo(34,-8);ctx.lineTo(26,40);ctx.lineTo(-26,40);ctx.closePath();ctx.fill();out();
    ctx.fillStyle='#fff';ctx.fillRect(-30,4,60,6);
  }else if(type==='hotdog'){
    ctx.fillStyle='#e3a556';rr(ctx,-46,-4,92,30,15);ctx.fill();out();
    ctx.fillStyle='#b5452a';rr(ctx,-52,-14,104,20,10);ctx.fill();out();
    ctx.strokeStyle='#ffcf1f';ctx.lineWidth=4;ctx.beginPath();for(let i=0;i<=10;i++)ctx.lineTo(-40+i*8,-6+(i%2?-5:3));ctx.stroke();
  }else if(type==='nugget'){
    ctx.fillStyle='#e0a548';ctx.beginPath();for(let i=0;i<14;i++){const a=i/14*Math.PI*2,r=34+Math.sin(i*2.3)*5;ctx.lineTo(Math.cos(a)*r*1.15,Math.sin(a)*r*.85);}ctx.closePath();ctx.fill();out();
    ctx.fillStyle='rgba(160,90,20,.5)';for(let i=0;i<10;i++){ctx.beginPath();ctx.arc(Math.sin(i*7)*24,Math.cos(i*5)*16,3,0,7);ctx.fill();}
  }else if(type==='cola'){
    ctx.fillStyle='#e8432f';ctx.beginPath();ctx.moveTo(-26,-30);ctx.lineTo(26,-30);ctx.lineTo(20,40);ctx.lineTo(-20,40);ctx.closePath();ctx.fill();out();
    ctx.fillStyle='#fff';ctx.fillRect(-24,-36,48,8);ctx.fillStyle='#fff';ctx.fillRect(4,-56,6,24);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,6,10,0,7);ctx.fill();
  }else if(type==='lemontea'){
    ctx.fillStyle='rgba(230,245,255,.5)';ctx.beginPath();ctx.moveTo(-26,-34);ctx.lineTo(26,-34);ctx.lineTo(21,40);ctx.lineTo(-21,40);ctx.closePath();ctx.fill();out();
    ctx.fillStyle='#e9a21f';ctx.beginPath();ctx.moveTo(-24,-22);ctx.lineTo(24,-22);ctx.lineTo(20,38);ctx.lineTo(-20,38);ctx.closePath();ctx.fill();
    ctx.fillStyle='#ffe14d';ctx.beginPath();ctx.arc(-22,-30,14,0,7);ctx.fill();ctx.fillStyle='#fff3a6';ctx.beginPath();ctx.arc(-22,-30,9,0,7);ctx.fill();
    ctx.fillStyle='#ffd21f';ctx.save();ctx.rotate(-.25);ctx.fillRect(6,-62,6,36);ctx.restore();
  }else if(type==='chicken'){
    ctx.fillStyle='#c8822e';ctx.beginPath();for(let i=0;i<18;i++){const a=i/18*Math.PI*2,r=36+Math.sin(i*3.1)*6;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r*.8);}ctx.closePath();ctx.fill();out();
    ctx.fillStyle='rgba(240,190,100,.7)';for(let i=0;i<14;i++){ctx.beginPath();ctx.arc(Math.sin(i*5)*26,Math.cos(i*3)*18,3.5,0,7);ctx.fill();}
  }else if(type==='bomb'){
    ctx.fillStyle='#222';ctx.beginPath();ctx.arc(0,6,32,0,7);ctx.fill();ctx.fillStyle='#555';ctx.fillRect(-8,-32,16,10);
    ctx.strokeStyle='#a07040';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,-32);ctx.quadraticCurveTo(10,-46,18,-42);ctx.stroke();
    ctx.fillStyle='#ffd21f';ctx.beginPath();ctx.arc(20,-44,6+Math.sin(performance.now()/60)*2,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.arc(-10,-4,8,0,7);ctx.fill();
  }else if(type==='star'){
    const g=ctx.createRadialGradient(0,-6,4,0,0,40);g.addColorStop(0,'#fff3a6');g.addColorStop(1,'#ffcf1f');ctx.fillStyle=g;ctx.beginPath();
    for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?18:40;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.fill();out();
  }else if(type==='coin'){
    ctx.fillStyle='#ffcf1f';ctx.beginPath();ctx.arc(0,0,30,0,7);ctx.fill();out();ctx.fillStyle='#fff3a6';ctx.beginPath();ctx.arc(-6,-6,16,0,7);ctx.fill();ctx.fillStyle='#e0a800';ctx.font='900 34px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('B',0,2);
  }
  ctx.restore();
}
// character sprite with simple life: squash & bob
export function drawChar(ctx,img,x,y,h,o={}){if(!img.complete||!img.naturalWidth)return;const w=h*img.naturalWidth/img.naturalHeight;
  ctx.save();ctx.translate(x,y);ctx.rotate(o.tilt||0);ctx.scale((o.flip?-1:1)*(o.sx||1),o.sy||1);ctx.drawImage(img,-w/2,-h,w,h);ctx.restore();}
