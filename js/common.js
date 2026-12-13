// Shared bits for all Bangor Bertanding games: character info, audio, small UI helpers
export const CHARS=[
 ['Si Jelata',[6,5,7]],['Si Juragan',[5,8,6]],['Si Ningrat',[5,6,9]],['Si Sultan',[4,10,7]],
 ['Si BBQ',[5,8,6]],['Si Fish',[9,5,6]],['Si Pitik',[7,6,7]],['Si Pitik Fire',[6,9,5]],
 ['Si Garlic',[6,6,8]],['Si Hotdog',[6,6,8]],['Si Kentang',[9,5,6]],['Si Nugget',[10,4,6]],
 ['Lemon Tea',[7,5,9]],['Si Hampers',[5,6,8]],['Si Grill Box',[5,7,8]],['Si Crazy Bucket',[6,9,5]],
];
export function getName(){try{return (localStorage.getItem('bb_name')||'').trim();}catch(e){return '';}}
export function setName(n){try{n?localStorage.setItem('bb_name',n):localStorage.removeItem('bb_name');}catch(e){}}
export const myName=ci=>getName()||CHARS[ci][0];
export const portrait=i=>`p/${i}.webp`;
let ac=null,master=null,noiseBuf=null,murmur=null;
export let muted=(()=>{try{return JSON.parse(localStorage.getItem('bb_sound'))===false;}catch(e){return false;}})();
export function setMuted(m){muted=m;try{localStorage.setItem('bb_sound',JSON.stringify(!m));}catch(e){}if(murmur)murmur.gain.value=m?0:.03;if(m&&'speechSynthesis' in window)speechSynthesis.cancel();}
export function initAudio(withCrowd){
  if(ac)return;try{ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.connect(ac.destination);
    noiseBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    if(withCrowd){const n=ac.createBufferSource();n.buffer=noiseBuf;n.loop=true;const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=500;bp.Q.value=.7;
      murmur=ac.createGain();murmur.gain.value=muted?0:.03;n.connect(bp);bp.connect(murmur);murmur.connect(master);n.start();}
  }catch(e){}}
export function tone(f,d,type='square',v=.08,f2){if(!ac||muted)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d);}
export function noise(d,freq,q,v,type='bandpass'){if(!ac||muted)return;const t=ac.currentTime,s=ac.createBufferSource();s.buffer=noiseBuf;const f=ac.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;const g=ac.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(master);s.start(t,Math.random());s.stop(t+d);}
export function sndHit(p=1){noise(.07,2600,1.2,.35*p);tone(170+p*120,.06,'triangle',.15*p,90);}
export function sndSwish(){noise(.16,1400,2,.07);}
export function cheer(intensity=1,dur=1.8){
  if(!ac||muted)return;const t=ac.currentTime;
  const s=ac.createBufferSource();s.buffer=noiseBuf;s.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=1100;f.Q.value=.6;
  const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.22*intensity,t+.25);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+dur);
  for(let i=0;i<Math.round(5+intensity*6);i++){const o=ac.createOscillator(),vg=ac.createGain(),bp=ac.createBiquadFilter();o.type='sawtooth';const b=220+Math.random()*320,st=t+Math.random()*.25;
    o.frequency.setValueAtTime(b,st);o.frequency.linearRampToValueAtTime(b*1.5,st+.35);o.frequency.linearRampToValueAtTime(b*1.2,st+dur*.8);
    bp.type='bandpass';bp.frequency.value=900+Math.random()*500;bp.Q.value=3;vg.gain.setValueAtTime(.0001,st);vg.gain.exponentialRampToValueAtTime(.025*intensity,st+.2);vg.gain.exponentialRampToValueAtTime(.0001,st+dur*.9);
    o.connect(bp);bp.connect(vg);vg.connect(master);o.start(st);o.stop(st+dur);}
  if(murmur){murmur.gain.setTargetAtTime(.08,t,.1);murmur.gain.setTargetAtTime(.03,t+dur,.6);}
}
export function groan(){if(!ac||muted)return;const t=ac.currentTime;for(let i=0;i<7;i++){const o=ac.createOscillator(),g=ac.createGain(),bp=ac.createBiquadFilter();o.type='sawtooth';const b=180+Math.random()*160;
  o.frequency.setValueAtTime(b*1.3,t);o.frequency.linearRampToValueAtTime(b*.8,t+1);bp.type='bandpass';bp.frequency.value=700;bp.Q.value=2.5;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.02,t+.15);g.gain.exponentialRampToValueAtTime(.0001,t+1.1);o.connect(bp);bp.connect(g);g.connect(master);o.start(t);o.stop(t+1.2);}}
let lastShout=0;
export function shout(list){if(muted||!('speechSynthesis' in window))return;const now=performance.now();if(now-lastShout<1500)return;lastShout=now;
  try{const u=new SpeechSynthesisUtterance(list[Math.floor(Math.random()*list.length)]);u.lang='id-ID';u.rate=1.15;u.pitch=1.2+Math.random()*.5;speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}}
export const SHOUT_GOOD=['Ayooo!','Mantap!','Gas terus!','Hebat!','Yeaaay!','Keren!'];
export const SHOUT_SMASH=['Smaaash!','Wuih, keras!','Mantap jiwa!'];
