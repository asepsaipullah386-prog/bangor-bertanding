// Offline mode for Bangor Bertanding.
// On first visit every page, script and the 3D library are saved, so the games work without internet afterwards.
// Pages and code: network first (fresh when online), saved copy when offline. Images, fonts and libraries: saved copy first.
const V='bb-v3';
const CORE=["/", "/badminton", "/tt", "/tennis", "/fight", "/crush", "/privacy", "/terms", "/js/arcade.js", "/js/chars.js", "/js/common.js", "/js/config.js", "/js/gear.js", "/js/loading.js", "/js/room.js", "/js/score.js", "/js/shop.js", "/js/theme.js", "/js/tutorial.js", "/p/0.webp", "/p/1.webp", "/p/2.webp", "/p/3.webp", "/p/4.webp", "/p/5.webp", "/p/6.webp", "/p/7.webp", "/p/8.webp", "/p/9.webp", "/p/10.webp", "/p/11.webp", "/p/12.webp", "/p/13.webp", "/p/14.webp", "/p/15.webp", "/icon-192.png", "/manifest.webmanifest", "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js", "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/environments/RoomEnvironment.js", "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/geometries/RoundedBoxGeometry.js", "https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js"];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>Promise.allSettled(CORE.map(u=>c.add(new Request(u,{cache:'reload'}))))));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
const keyOf=u=>{const x=new URL(u);if(x.origin===location.origin){let p=x.pathname.replace(/\.html$/,'');if(p==='/index')p='/';return location.origin+p;}return u;};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.pathname.startsWith('/api/')||u.pathname.startsWith('/_vercel/'))return;
  const same=u.origin===location.origin,lib=['cdn.jsdelivr.net','fonts.gstatic.com','fonts.googleapis.com'].includes(u.hostname);
  if(!same&&!lib)return;
  const k=same&&!u.search?keyOf(r.url):r.url;
  const asset=/\.(webp|png|jpg|woff2?)$/.test(u.pathname)||lib;
  if(asset){e.respondWith(caches.open(V).then(c=>c.match(k).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(k,res.clone());return res;}))));return;}
  e.respondWith(fetch(r).then(res=>{if(res.ok&&!u.search){const cp=res.clone();caches.open(V).then(c=>c.put(k,cp));}return res;})
    .catch(()=>caches.open(V).then(c=>c.match(k,{ignoreSearch:true}).then(m=>m||c.match(location.origin+'/')))));});
