// Offline cache for Bangor Bertanding. Pages and code: network first (always fresh when online). Images and 3D library: cache first.
const V='bb-v1';
self.addEventListener('install',e=>{self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.pathname.startsWith('/api/')||u.pathname.startsWith('/_vercel/'))return;
  const same=u.origin===location.origin,lib=u.hostname==='cdn.jsdelivr.net'||u.hostname==='fonts.gstatic.com'||u.hostname==='fonts.googleapis.com';
  if(!same&&!lib)return;
  const img=/\.(webp|png|jpg|woff2?)$/.test(u.pathname)||lib;
  if(img){e.respondWith(caches.open(V).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res;}))));return;}
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));}return res;}).catch(()=>caches.match(r).then(m=>m||caches.match('/'))));});
