// Seasonal themes: picked automatically from the date (Indonesian holidays), or chosen by the player.
// Lunar dates 2027 follow SKB 3 Menteri 2027; 2028-2029 are estimates.
const LUNAR={
  2026:{imlek:[2,17],ramadan:[2,18],fitri:[3,20],adha:[5,27]},
  2027:{imlek:[2,6],ramadan:[2,8],fitri:[3,10],adha:[5,17]},
  2028:{imlek:[1,26],ramadan:[1,28],fitri:[2,27],adha:[5,5]},
  2029:{imlek:[2,13],ramadan:[1,16],fitri:[2,14],adha:[4,24]},
};
export const THEMES={
  natal:{name:'Natal',greet:'Selamat Hari Natal!',g:'#6e1111',g2:'#8f1d1d',acc:'#ffd21f',fx:'snow',costume:'santa'},
  tahunbaru:{name:'Tahun Baru',greet:'Selamat Tahun Baru!',g:'#1d1446',g2:'#2c1f66',acc:'#ffd21f',fx:'confetti',costume:'party'},
  imlek:{name:'Imlek',greet:'Gong Xi Fa Cai! Selamat Tahun Baru Imlek',g:'#7a0f0f',g2:'#a01818',acc:'#ffcc33',fx:'lantern',costume:'imlek'},
  ramadan:{name:'Ramadan',greet:'Marhaban ya Ramadan',g:'#0f2a4a',g2:'#173d66',acc:'#ffd21f',fx:'stars',costume:'peci'},
  idulfitri:{name:'Idul Fitri',greet:'Selamat Hari Raya Idul Fitri, mohon maaf lahir dan batin',g:'#0f4a2a',g2:'#16663a',acc:'#ffd21f',fx:'ketupat',costume:'peci'},
  iduladha:{name:'Idul Adha',greet:'Selamat Hari Raya Idul Adha',g:'#0f4a3a',g2:'#166650',acc:'#ffd21f',fx:'stars',costume:'peci'},
  agustus:{name:'17 Agustus',greet:'Dirgahayu Republik Indonesia!',g:'#8a1010',g2:'#b01818',acc:'#ffffff',fx:'flags',costume:'merahputih'},
};
export const THEME_ORDER=['natal','tahunbaru','imlek','ramadan','idulfitri','iduladha','agustus'];
const day=(y,m,d)=>new Date(y,m-1,d).getTime();
const addD=(t,n)=>t+n*864e5;
function inRange(t,a,b){return t>=a&&t<b;}
export function autoTheme(now=new Date()){
  const y=now.getFullYear(),t=new Date(y,now.getMonth(),now.getDate()).getTime();const L=LUNAR[y]||{};
  const at=k=>L[k]?day(y,L[k][0],L[k][1]):null;
  const fitri=at('fitri'),adha=at('adha'),imlek=at('imlek'),ram=at('ramadan');
  if(fitri&&inRange(t,fitri,addD(fitri,10)))return 'idulfitri';
  if(adha&&inRange(t,addD(adha,-3),addD(adha,5)))return 'iduladha';
  if(inRange(t,day(y,12,10),day(y,12,28)))return 'natal';
  if(inRange(t,day(y,12,28),day(y+1,1,1))||inRange(t,day(y,1,1),day(y,1,4)))return 'tahunbaru';
  if(inRange(t,day(y,8,1),day(y,8,21)))return 'agustus';
  if(imlek&&inRange(t,addD(imlek,-5),addD(imlek,8)))return 'imlek';
  if(ram&&fitri&&inRange(t,ram,fitri))return 'ramadan';
  return null;}
export function themeChoice(){try{return localStorage.getItem('bb_theme')||'auto';}catch(e){return 'auto';}}
export function setThemeChoice(v){try{localStorage.setItem('bb_theme',v);}catch(e){}}
export function currentThemeId(){const c=themeChoice();if(c==='none')return null;if(c!=='auto'&&THEMES[c])return c;return autoTheme();}
export function currentTheme(){const id=currentThemeId();const th=id?Object.assign({id},THEMES[id]):null;
  try{localStorage.setItem('bb_theme_cache',JSON.stringify(th));}catch(e){}return th;}
