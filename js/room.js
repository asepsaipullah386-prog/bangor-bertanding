// Play with a friend: create a room, share the code, the friend joins. Peer-to-peer (WebRTC) through PeerJS.
// The room creator (host) runs the match; the friend (guest) sends button input and receives the picture of the match.
const PEER_SRC='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';
const PREFIX='bangorbt-';
const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']},{urls:'stun:global.stun.twilio.com:3478'}]};
function loadPeer(){if(window.Peer)return Promise.resolve();return new Promise((ok,no)=>{const s=document.createElement('script');s.src=window.BB_PEER_SRC||PEER_SRC;s.onload=ok;s.onerror=()=>no(new Error('PeerJS gagal dimuat'));document.head.appendChild(s);});}
const code5=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<5;i++)s+=A[Math.floor(Math.random()*A.length)];return s;};

const css=`#rmOv{position:fixed;inset:0;z-index:60;background:rgba(8,26,15,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:20px;text-align:center;color:#fff;font-family:Nunito,system-ui,sans-serif}
#rmOv.hide{display:none!important}#rmOv h2{font:800 30px "Baloo 2",system-ui;color:#8cc63f;margin:0}
#rmOv .code{font:800 44px "Baloo 2",system-ui;letter-spacing:8px;background:#fff;color:#12351f;border-radius:16px;padding:4px 18px}
#rmOv input{font:800 30px "Baloo 2",system-ui;letter-spacing:6px;text-transform:uppercase;text-align:center;width:min(260px,80vw);border-radius:14px;border:3px solid #8cc63f;padding:4px}
#rmOv .b{min-height:48px;padding:0 24px;border-radius:26px;font-weight:800;font-size:17px;border:0;background:#ffd21f;color:#12351f;cursor:pointer}
#rmOv .g{background:transparent;color:#fff;border:2px solid #8cc63f}#rmOv .wa{background:#25d366;color:#fff}
#rmOv .row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}#rmOv p{max-width:420px;opacity:.85;margin:0}
#rmOv .st{font-weight:800;color:#ffd21f;min-height:1.4em}
#rmBadge{position:fixed;left:50%;bottom:calc(4px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:30;background:rgba(6,20,12,.8);color:#8cc63f;font:800 12px Nunito,system-ui;border-radius:12px;padding:2px 10px;pointer-events:none}`;

export class Room{
  constructor(gameName){this.game=gameName;this.role=null;this.conn=null;this.peer=null;this.handlers={};this.open=false;this.lastRx=0;
    const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
    this.ov=document.createElement('div');this.ov.id='rmOv';this.ov.className='hide';document.body.appendChild(this.ov);
    this.badge=document.createElement('div');this.badge.id='rmBadge';this.badge.style.display='none';document.body.appendChild(this.badge);
    const q=new URLSearchParams(location.search).get('room');if(q)setTimeout(()=>this.join(q),300);}
  on(t,f){this.handlers[t]=f;return this;}
  emit(t,d){const f=this.handlers[t];if(f)f(d);}
  send(o){if(this.conn&&this.open){try{this.conn.send(o);}catch(e){}}}
  get online(){return !!this.role;}
  ui(html){this.ov.innerHTML=html;this.ov.classList.remove('hide');}
  hideUi(){this.ov.classList.add('hide');}
  menu(){this.ui(`<h2>Main dengan Teman</h2><p>Buat room lalu kirim kodenya ke temanmu, atau masukkan kode room dari temanmu.</p>
    <button class="b" id="rmNew">Buat room</button><div class="row"><input id="rmCode" maxlength="5" placeholder="KODE" autocomplete="off"><button class="b g" id="rmJoin">Gabung</button></div>
    <div class="st" id="rmSt"></div><button class="b g" id="rmBack">Kembali</button>`);
    const $=id=>this.ov.querySelector('#'+id);
    $('rmNew').onclick=()=>this.host();$('rmJoin').onclick=()=>this.join($('rmCode').value);
    $('rmCode').onkeydown=e=>{if(e.key==='Enter')this.join($('rmCode').value);};$('rmBack').onclick=()=>{this.close();this.hideUi();};}
  status(t){const s=this.ov.querySelector('#rmSt');if(s)s.textContent=t;}
  async host(){this.close();this.ui(`<h2>Room dibuat</h2><p>Kirim kode ini ke temanmu. Temanmu buka game ${this.game}, ketuk <b>Main dengan Teman</b>, lalu masukkan kode.</p>
    <div class="code" id="rmShow">.....</div><div class="row"><button class="b wa" id="rmWa">Kirim lewat WhatsApp</button><button class="b g" id="rmCopy">Salin</button></div>
    <div class="st" id="rmSt">Menyiapkan room...</div><button class="b g" id="rmBack">Batal</button>`);
    const $=id=>this.ov.querySelector('#'+id);$('rmBack').onclick=()=>{this.close();this.menu();};
    try{await loadPeer();}catch(e){this.status('Gagal memuat koneksi. Cek internet.');return;}
    const tryOpen=(n)=>{const code=code5();const peer=new window.Peer(PREFIX+code,Object.assign({config:ICE,debug:0},window.BB_PEER_OPTS||{}));this.peer=peer;
      peer.on('open',()=>{this.code=code;$('rmShow').textContent=code;this.status('Menunggu teman bergabung...');
        const link=location.origin+location.pathname+'?room='+code;
        $('rmWa').onclick=()=>window.open('https://wa.me/?text='+encodeURIComponent(`Ayo tanding ${this.game} di Bangor Bertanding! Kode room: ${code}\n${link}`),'_blank');
        $('rmCopy').onclick=()=>{try{navigator.clipboard.writeText(code);}catch(e){}this.status('Kode tersalin. Menunggu teman...');};});
      peer.on('connection',c=>{if(this.conn&&this.open){c.close();return;}this.role='host';this.bind(c);});
      peer.on('error',e=>{if(e.type==='unavailable-id'&&n<4){peer.destroy();tryOpen(n+1);}else this.status(errText(e));});};
    tryOpen(0);}
  async join(raw){const code=String(raw||'').trim().toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length!==5){this.menu();this.status('Kode room harus 5 huruf/angka.');return;}
    this.close();this.ui(`<h2>Gabung room</h2><div class="code">${code}</div><div class="st" id="rmSt">Menghubungkan...</div><button class="b g" id="rmBack">Batal</button>`);
    this.ov.querySelector('#rmBack').onclick=()=>{this.close();this.menu();};
    try{await loadPeer();}catch(e){this.status('Gagal memuat koneksi. Cek internet.');return;}
    const peer=new window.Peer(Object.assign({config:ICE,debug:0},window.BB_PEER_OPTS||{}));this.peer=peer;
    peer.on('open',()=>{const c=peer.connect(PREFIX+code,{reliable:true,serialization:'json'});this.role='guest';this.bind(c);
      this.joinTimer=setTimeout(()=>{if(!this.open)this.status('Belum tersambung. Pastikan kode benar dan temanmu masih membuka room. Kalau tetap gagal, coba pakai Wi-Fi.');},12000);});
    peer.on('error',e=>this.status(e.type==='peer-unavailable'?'Room tidak ditemukan. Cek lagi kodenya.':errText(e)));}
  bind(c){this.conn=c;
    c.on('open',()=>{this.open=true;clearTimeout(this.joinTimer);this.lastRx=performance.now();this.badge.style.display='';this.badge.textContent=this.role==='host'?'Room '+(this.code||'')+' · kamu tuan rumah':'Main online';this.emit('open',this.role);});
    c.on('data',d=>{this.lastRx=performance.now();if(d&&d.t)this.emit(d.t,d);});
    c.on('close',()=>this.drop());c.on('error',()=>this.drop());
    clearInterval(this.watch);this.watch=setInterval(()=>{if(this.open&&performance.now()-this.lastRx>8000)this.drop();if(this.open)this.send({t:'ping'});},2000);}
  drop(){if(!this.role)return;const was=this.open;this.close();if(was)this.emit('lost');}
  close(){clearInterval(this.watch);clearTimeout(this.joinTimer);this.open=false;this.role=null;this.badge.style.display='none';
    try{this.conn&&this.conn.close();}catch(e){}try{this.peer&&this.peer.destroy();}catch(e){}this.conn=null;this.peer=null;}
}
function errText(e){const t=e&&e.type;if(t==='network'||t==='server-error'||t==='socket-error')return 'Tidak bisa terhubung ke server room. Cek internet lalu coba lagi.';
  if(t==='browser-incompatible')return 'Browser ini tidak mendukung main online. Coba Chrome.';return 'Koneksi gagal ('+(t||'error')+'). Coba lagi.';}

// Pose objects are small {joint: angle} maps; round them so packets stay small
export function packPose(p){const o={};for(const k in p){const v=p[k];if(typeof v==='number')o[k]=Math.round(v*1000)/1000;}return o;}
