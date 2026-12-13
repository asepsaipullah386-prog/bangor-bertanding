// Coin shop: hats, racket colours and ball trail colours for the player's own character.
import {load,save} from './score.js';
export const SHOP=[
  {id:'hat_santa',type:'hat',v:'santa',n:'Topi Sinterklas',price:300},
  {id:'hat_party',type:'hat',v:'party',n:'Topi Pesta',price:250},
  {id:'hat_peci',type:'hat',v:'peci',n:'Peci Hitam',price:250},
  {id:'hat_imlek',type:'hat',v:'imlek',n:'Topi Imlek',price:300},
  {id:'hat_flag',type:'hat',v:'merahputih',n:'Bendera Merah Putih',price:200},
  {id:'rk_gold',type:'racket',v:'#ffd21f',n:'Raket Emas',price:400},
  {id:'rk_red',type:'racket',v:'#e8432f',n:'Raket Merah',price:150},
  {id:'rk_pink',type:'racket',v:'#ff5fa2',n:'Raket Pink',price:150},
  {id:'rk_blue',type:'racket',v:'#2a6fd1',n:'Raket Biru',price:150},
  {id:'rk_black',type:'racket',v:'#1b1b1b',n:'Raket Hitam',price:150},
  {id:'tr_fire',type:'trail',v:'#ff7a1a',n:'Jejak Bola Api',price:200},
  {id:'tr_purple',type:'trail',v:'#b05cff',n:'Jejak Bola Ungu',price:150},
  {id:'tr_green',type:'trail',v:'#8cc63f',n:'Jejak Bola Hijau',price:150},
  {id:'tr_gold',type:'trail',v:'#ffd21f',n:'Jejak Bola Emas',price:250},
];
export const TYPES={hat:'Topi',racket:'Warna raket',trail:'Jejak bola'};
export function shopState(){try{const s=JSON.parse(localStorage.getItem('bb_shop'));if(s&&s.owned)return {owned:s.owned,eq:s.eq||{}};}catch(e){}return {owned:[],eq:{}};}
function store(s){try{localStorage.setItem('bb_shop',JSON.stringify(s));}catch(e){}}
export function buy(id){const it=SHOP.find(x=>x.id===id);if(!it)return {ok:false,why:'Barang tidak ada'};const s=shopState();if(s.owned.includes(id))return {ok:true};
  const p=load();if((p.coins|0)<it.price)return {ok:false,why:`Koin kurang ${it.price-(p.coins|0)}`};
  p.coins-=it.price;save(p);s.owned.push(id);s.eq[it.type]=id;store(s);return {ok:true,coins:p.coins};}
export function equip(id,type){const s=shopState();if(id&&!s.owned.includes(id))return;if(id)s.eq[type]=id;else delete s.eq[type];store(s);}
export function equipped(type){const s=shopState();const id=s.eq[type];const it=SHOP.find(x=>x.id===id);return it?it.v:null;}
// apply hat + racket colour to the player's own 3D character
export function applyLook(J,setCostume){if(!J)return;const hat=equipped('hat');if(hat&&setCostume&&J._hat!==hat){setCostume(J,hat);J._hat=hat;}
  const col=equipped('racket');if(col&&J._rk!==col){const base=(J.def&&J.def.racket)||'#1f5fbf';const want=(m)=>m&&m.color&&('#'+m.color.getHexString())===base.toLowerCase();
    for(const g of [J.racket,J.paddle]){if(!g)continue;g.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material)&&(want(o.material)||o.userData.rk)){if(!o.userData.rk){o.material=o.material.clone();o.userData.rk=1;}o.material.color.set(col);}});}J._rk=col;}}
