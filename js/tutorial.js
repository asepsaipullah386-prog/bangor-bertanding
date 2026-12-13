// Short how-to-play cards, shown once per game (remembered in bb_tut, which also travels with the cloud save)
const CSS=`#tutOv{position:fixed;inset:0;z-index:70;background:rgba(8,26,15,.88);display:flex;align-items:center;justify-content:center;padding:18px;font-family:Nunito,system-ui,sans-serif}
#tutOv .card{background:#fff;color:#12351f;border-radius:22px;max-width:420px;width:100%;padding:20px 18px 16px;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.4)}
#tutOv .ic{font-size:46px;line-height:1}#tutOv h3{font:800 24px "Baloo 2",system-ui;margin:6px 0}#tutOv p{margin:0 0 14px;font-size:16px;line-height:1.45}
#tutOv .dots{display:flex;gap:6px;justify-content:center;margin-bottom:12px}#tutOv .dots i{width:8px;height:8px;border-radius:50%;background:#cfe6c2}#tutOv .dots i.on{background:#2f8a4a}
#tutOv .row{display:flex;gap:8px}#tutOv button{flex:1;min-height:46px;border-radius:24px;border:0;font-weight:800;font-size:16px;cursor:pointer}
#tutOv .nx{background:#ffd21f;color:#12351f}#tutOv .sk{background:#eef5e8;color:#12351f}`;
function seen(){try{return JSON.parse(localStorage.getItem('bb_tut'))||[];}catch(e){return [];}}
export function showTutorial(key,slides,force){if(!force&&seen().includes(key))return;
  if(!document.getElementById('tutCss')){const st=document.createElement('style');st.id='tutCss';st.textContent=CSS;document.head.appendChild(st);}
  const ov=document.createElement('div');ov.id='tutOv';document.body.appendChild(ov);let i=0;
  const done=()=>{ov.remove();const s=seen();if(!s.includes(key)){s.push(key);try{localStorage.setItem('bb_tut',JSON.stringify(s));}catch(e){}}};
  const draw=()=>{const sl=slides[i];ov.innerHTML=`<div class="card"><div class="ic">${sl[0]}</div><h3>${sl[1]}</h3><p>${sl[2]}</p>
    <div class="dots">${slides.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('')}</div>
    <div class="row"><button class="sk">${i===slides.length-1?'Tutup':'Lewati'}</button><button class="nx">${i===slides.length-1?'Ayo main!':'Lanjut'}</button></div></div>`;
    ov.querySelector('.sk').onclick=done;ov.querySelector('.nx').onclick=()=>{if(i<slides.length-1){i++;draw();}else done();};};
  draw();}
const ROOM=['👥','Main dengan teman','Ketuk <b>Main dengan Teman</b>, buat room, lalu kirim kodenya. Temanmu memasukkan kode itu untuk tanding langsung.'];
const MOVE=['🕹️','Bergerak','Karaktermu mengejar bola sendiri. Mau mengatur sendiri? Pakai <b>joystick</b> di kiri bawah (atau WASD/panah).'];
const DIVE=['🤸','Diving','Kadang saat bola sulit, karaktermu melompat menjangkau bola lalu jatuh. Pukulannya kurang akurat dan butuh waktu untuk bangun.'];
export const TUT={
  badminton:[MOVE,['🟡','Pukul saat menyala kuning','Tombol menyala kuning saat kok bisa dipukul. <b>CLEAR</b> tinggi ke belakang, <b>DROP</b> jatuh dekat net, <b>SMASH</b> keras menukik.'],
    ['🏸','Servis & skor','Saat servis: DROP = servis pendek, CLEAR = servis panjang. Reli poin sampai 21, harus unggul 2.'],DIVE,ROOM],
  tt:[MOVE,['🟡','Pukul saat menyala kuning','<b>DRIVE</b> pukulan normal, <b>PUSH</b> pendek dan pelan, <b>SMASH</b> keras untuk bola tinggi.'],
    ['🏓','Servis & skor','Servis memantul dulu di mejamu, lalu di meja lawan. Game sampai 11, harus unggul 2. Servis bergantian tiap 2 poin.'],DIVE,ROOM],
  tennis:[MOVE,['🟡','Pukul saat menyala kuning','<b>PUKUL</b> forehand/backhand otomatis, <b>DROP SHOT</b> jatuh dekat net, <b>SMASH</b> keras untuk bola tinggi.'],
    ['🎾','Servis & skor','Servis diagonal ke kotak servis lawan, 2 kesempatan. Skor 15-30-40, deuce, game, set, tie-break.'],DIVE,ROOM],
  fight:[['🥊','Bertarung','Tombol panah untuk maju, mundur, lompat, dan jongkok. <b>PUKUL</b>, <b>TENDANG</b>, dan <b>TANGKIS</b> di kanan bawah.'],
    ['⚡','ULTI','Bar ulti terisi saat kamu memukul atau terkena pukulan. Saat penuh, tekan <b>ULTI</b> untuk jurus khas karaktermu.'],
    ['🏆','Menang','Habiskan nyawa lawan (K.O.) atau unggul nyawa saat waktu habis. Menang 2 ronde = juara.'],ROOM],
};
