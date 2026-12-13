// Loading screen with every character. Include early in <body> as a classic script.
// The page calls window.bbLoaded() when it is ready; the screen also closes itself after a safety timeout.
(function(){
  try{var ml=document.createElement('link');ml.rel='manifest';ml.href='/manifest.webmanifest';document.head.appendChild(ml);var ai=document.createElement('link');ai.rel='apple-touch-icon';ai.href='/icon-192.png';document.head.appendChild(ai);
    if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){});});}catch(e){}
  var NAMES=['Si Jelata','Si Juragan','Si Ningrat','Si Sultan','Si BBQ','Si Fish','Si Pitik','Si Pitik Fire','Si Garlic','Si Hotdog','Si Kentang','Si Nugget','Lemon Tea','Si Hampers','Si Grill Box','Si Crazy Bucket'];
  var TIPS=['Tekan tombol saat menyala kuning untuk pukulan terbaik.','Smash paling keras saat bola atau kok sedang tinggi.','Juara turnamen mengangkat piala di podium!','Main tiap hari untuk menyelesaikan misi harian.','Ganti namamu di dashboard: tombol Nama di bawah karakter.','Setiap karakter punya ulti berbeda di game Fight.'];
  var title=document.title.split('·')[0].trim();if(!title||title==='Bangor Bertanding')title='Dashboard';
  var css='#bbLoad{position:fixed;inset:0;z-index:999;background:radial-gradient(circle at 50% 30%,#1f6b3d,#0b2414 70%);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:18px;font-family:Nunito,system-ui,sans-serif;transition:opacity .45s}'+
  '#bbLoad.out{opacity:0;pointer-events:none}'+
  '#bbLoad .lg{font-family:"Baloo 2",system-ui,sans-serif;font-weight:800;font-size:clamp(26px,7vw,44px);line-height:1;text-align:center;letter-spacing:.5px}#bbLoad .lg b{color:#8cc63f}'+
  '#bbLoad .gm{font-weight:800;color:#ffd21f;font-size:16px;margin-top:-4px}'+
  '#bbLoad .gr{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px 8px;width:min(460px,100%)}'+
  '@media (orientation:landscape) and (min-width:600px){#bbLoad .gr{grid-template-columns:repeat(8,minmax(0,1fr));width:min(900px,100%)}}'+
  '#bbLoad figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:2px;animation:bbHop 1.6s ease-in-out infinite}'+
  '#bbLoad img{width:100%;max-height:13vh;aspect-ratio:9/10;object-fit:contain;filter:drop-shadow(0 6px 4px rgba(0,0,0,.35))}'+
  '#bbLoad figcaption{font-size:11px;font-weight:800;text-align:center;line-height:1.1;opacity:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}'+
  '@keyframes bbHop{0%,100%{transform:translateY(0)}40%{transform:translateY(-8px)}}'+
  '#bbLoad .bar{width:min(360px,86%);height:12px;border-radius:8px;background:rgba(255,255,255,.15);overflow:hidden}'+
  '#bbLoad .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#8cc63f,#ffd21f);border-radius:8px;transition:width .3s}'+
  '#bbLoad .tx{font-weight:800;font-size:14px}#bbLoad .tip{font-size:13px;opacity:.8;text-align:center;max-width:420px;min-height:2.4em}';
  var th=null;try{th=JSON.parse(localStorage.getItem('bb_theme_cache'));}catch(e){}
  if(th&&th.g)css+='#bbLoad{background:radial-gradient(circle at 50% 30%,'+th.g2+','+th.g+' 75%)}#bbLoad .gt{color:#fff;font-weight:800;font-size:15px;text-align:center;margin-top:-6px}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var d=document.createElement('div');d.id='bbLoad';
  var h='<div class="lg">BANGOR <b>BERTANDING</b></div>'+(th&&th.greet?'<div class="gt">'+String(th.greet).replace(/</g,'')+'</div>':'')+'<div class="gm">'+title.replace(/</g,'')+'</div><div class="gr">';
  for(var i=0;i<16;i++)h+='<figure style="animation-delay:'+(i*0.1).toFixed(1)+'s"><img src="p/'+(th&&th.costume&&!(th.costume==='peci'&&(i===2||i===3))?'h-'+th.costume+'/':'')+i+'.webp" alt=""><figcaption>'+NAMES[i]+'</figcaption></figure>';
  h+='</div><div class="bar"><i></i></div><div class="tx">Memuat... <span>0</span>%</div><div class="tip"></div>';
  d.innerHTML=h;(document.body||document.documentElement).appendChild(d);
  var bar=d.querySelector('.bar i'),pc=d.querySelector('.tx span'),tip=d.querySelector('.tip');
  var p=0,done=false,t0=Date.now(),ti=Math.floor(Math.random()*TIPS.length);
  tip.textContent='Tips: '+TIPS[ti];
  var tipT=setInterval(function(){ti=(ti+1)%TIPS.length;tip.textContent='Tips: '+TIPS[ti];},2600);
  function set(v){p=Math.max(p,Math.min(100,v));bar.style.width=p+'%';pc.textContent=Math.round(p);}
  var crawl=setInterval(function(){if(!done)set(p+(95-p)*0.03);else set(p+(100-p)*0.12+0.5);},120);
  function finish(){if(done)return;done=true;var wait=Math.max(0,4500-(Date.now()-t0));
    setTimeout(function(){clearInterval(crawl);set(100);setTimeout(function(){d.classList.add('out');clearInterval(tipT);setTimeout(function(){d.remove();nameGate();},500);},300);},wait);}
  // every player must pick a name before playing
  function validName(v){v=String(v||'').replace(/\s+/g,' ').trim();return v.length>=3&&v.length<=16&&/^[\p{L}\p{N} ._-]+$/u.test(v)&&!/^tamu$/i.test(v)?v:'';}
  function nameGate(){var cur='';try{cur=localStorage.getItem('bb_name')||'';}catch(e){}if(validName(cur))return;
    var sug='';try{var u=JSON.parse(localStorage.getItem('bb_user')||'null');sug=u&&(u.given_name||'')||'';}catch(e){}
    var st=document.createElement('style');st.textContent='#bbName{position:fixed;inset:0;z-index:1000;background:rgba(6,24,13,.88);display:flex;align-items:center;justify-content:center;padding:18px;font-family:Nunito,system-ui,sans-serif}#bbName .bx{background:#fff;color:#12351f;border-radius:22px;padding:22px;width:100%;max-width:380px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.4)}#bbName h3{margin:0 0 6px;font:800 24px "Baloo 2",system-ui}#bbName p{margin:0 0 14px;color:#4b5f52;font-size:15px}#bbName input{width:100%;box-sizing:border-box;font-size:18px;padding:13px 14px;border-radius:14px;border:2px solid #8cc63f;outline:0;text-align:center}#bbName button{margin-top:12px;width:100%;min-height:50px;border:0;border-radius:14px;background:#ffd21f;color:#12351f;font:800 18px "Baloo 2",system-ui;cursor:pointer}#bbName .er{min-height:1.3em;color:#c62828;font-size:14px;margin-top:8px}';
    document.head.appendChild(st);var g=document.createElement('div');g.id='bbName';
    g.innerHTML='<div class="bx"><h3>Buat nama pemain</h3><p>Wajib diisi sebelum main. Nama ini tampil di peringkat dan disebut wasit.</p><input maxlength="16" autocomplete="off" placeholder="Contoh: Asep Juara"><div class="er"></div><button>Simpan &amp; Main</button></div>';
    document.body.appendChild(g);var inp=g.querySelector('input'),er=g.querySelector('.er');inp.value=sug.slice(0,16);setTimeout(function(){inp.focus();},80);
    function save(){var v=validName(inp.value);if(!v){er.textContent=String(inp.value).trim().length<3?'Nama minimal 3 huruf.':'Pakai huruf, angka, spasi, titik atau strip saja (bukan "Tamu").';return;}
      try{localStorage.setItem('bb_name',v);}catch(e){}g.remove();try{window.dispatchEvent(new Event('bbname'));}catch(e){}}
    g.querySelector('button').onclick=save;inp.onkeydown=function(e){if(e.key==='Enter')save();};}
  window.bbValidName=validName;
  window.bbLoaded=finish;
  if(document.readyState==='complete')setTimeout(finish,300);else addEventListener('load',function(){requestAnimationFrame(function(){requestAnimationFrame(finish);});});
  setTimeout(finish,20000);
})();
