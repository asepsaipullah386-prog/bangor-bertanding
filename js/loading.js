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
    setTimeout(function(){clearInterval(crawl);set(100);setTimeout(function(){d.classList.add('out');clearInterval(tipT);setTimeout(function(){d.remove();},500);},300);},wait);}
  window.bbLoaded=finish;
  if(document.readyState==='complete')setTimeout(finish,300);else addEventListener('load',function(){requestAnimationFrame(function(){requestAnimationFrame(finish);});});
  setTimeout(finish,20000);
})();
