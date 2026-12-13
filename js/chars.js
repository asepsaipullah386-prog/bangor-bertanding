import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {currentTheme} from './theme.js';
// ---------------- helpers ----------------
const M=(color,o={})=>new THREE.MeshStandardMaterial(Object.assign({color,roughness:.55,metalness:0},o));
function mesh(geo,mat,parent,pos,rot,scale){const m=new THREE.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;
  if(pos)m.position.set(...pos);if(rot)m.rotation.set(...rot);if(scale)(typeof scale==='number'?m.scale.setScalar(scale):m.scale.set(...scale));parent.add(m);return m;}
function grp(parent,pos){const g=new THREE.Group();if(pos)g.position.set(...pos);parent.add(g);return g;}
function noiseTex(base,spots,n=1800,size=512,r=[1,3]){const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,size,size);
  for(let i=0;i<n;i++){g.fillStyle=spots[Math.floor(Math.random()*spots.length)];g.beginPath();g.arc(Math.random()*size,Math.random()*size,r[0]+Math.random()*(r[1]-r[0]),0,7);g.fill();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
function bumpify(geo,amt,freq){const p=geo.attributes.position,v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=Math.sin(v.x*freq)*Math.sin(v.y*freq*1.3)*Math.sin(v.z*freq*.9)+.5*Math.sin(v.x*freq*2.7+1)*Math.sin(v.z*freq*2.3);
    v.multiplyScalar(1+n*amt);p.setXYZ(i,v.x,v.y,v.z);}geo.computeVertexNormals();return geo;}


// ---------------- seasonal costumes ----------------
function stripeTex(a,b,n=8){const c=document.createElement('canvas');c.width=64;c.height=256;const g=c.getContext('2d');for(let i=0;i<n;i++){g.fillStyle=i%2?a:b;g.fillRect(0,i*256/n,64,256/n);}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
function addCostume(J,def,kind){if(!kind)return;const nm=def.name||'';
  if(kind==='peci'&&/Ningrat|Sultan/.test(nm))return;
  const top=(def.topY||1.3)+(def.hatY||0)+(nm==='Lemon Tea'?-.2:0);const sc=def.hatS||1;
  const g=grp(J.spine,[def.hatX||0,top-.03,def.hatZ||0]);g.scale.setScalar(sc);g.rotation.z=def.hatTilt||0;J.costume=g;
  if(kind==='santa'){const red=M('#d01f1f',{roughness:.8}),white=M('#ffffff',{roughness:1});
    mesh(new THREE.TorusGeometry(.24,.065,12,32),white,g,[0,.02,0],[Math.PI/2,0,0]);
    const c=grp(g,[0,.05,0]);c.rotation.z=-.45;mesh(new THREE.ConeGeometry(.24,.52,28),red,c,[0,.24,0]);mesh(new THREE.SphereGeometry(.075,16,12),white,c,[0,.5,0]);}
  else if(kind==='party'){const c=mesh(new THREE.ConeGeometry(.17,.42,28),new THREE.MeshStandardMaterial({map:stripeTex('#7b3fbf','#ffd21f'),roughness:.6}),g,[0,.2,0]);
    mesh(new THREE.SphereGeometry(.06,14,10),M('#ff5fa2'),g,[0,.43,0]);mesh(new THREE.TorusGeometry(.17,.025,8,24),M('#ff5fa2'),g,[0,.0,0],[Math.PI/2,0,0]);}
  else if(kind==='peci'){mesh(new THREE.CylinderGeometry(.21,.23,.17,32),M('#151515',{roughness:.95}),g,[0,.07,0],null,[1,1,.82]);
    mesh(new THREE.CylinderGeometry(.211,.211,.012,32),M('#2a2a2a',{roughness:.7}),g,[0,.155,0],null,[1,1,.82]);}
  else if(kind==='imlek'){mesh(new THREE.SphereGeometry(.22,24,12,0,Math.PI*2,0,Math.PI/2),M('#c8161d',{roughness:.6}),g,[0,0,0],null,[1,.7,1]);
    mesh(new THREE.TorusGeometry(.215,.025,8,32),M('#ffcc33',{metalness:.6,roughness:.3}),g,[0,.01,0],[Math.PI/2,0,0]);
    mesh(new THREE.SphereGeometry(.045,12,10),M('#ffcc33',{metalness:.6,roughness:.3}),g,[0,.16,0]);}
  else if(kind==='merahputih'){mesh(new THREE.CylinderGeometry(.012,.012,.55,8),M('#dddddd',{metalness:.5}),g,[0,.26,0]);
    mesh(new THREE.BoxGeometry(.3,.09,.01),M('#e01b1b'),g,[.16,.48,0]);mesh(new THREE.BoxGeometry(.3,.09,.01),M('#ffffff'),g,[.16,.39,0]);
    mesh(new THREE.SphereGeometry(.025,8,8),M('#ffd21f',{metalness:.5}),g,[0,.54,0]);}
}

// ---------------- character builder ----------------
const skin=M('#f2c38f',{roughness:.6});
function buildChar(def){
  const root=new THREE.Group();
  const J={};J.root=root;
  const legL=.24,shinL=.22;const hipY=legL+shinL+.07;
  J.pelvis=grp(root,[0,hipY,0]);
  J.spine=grp(J.pelvis,[0,0,0]);
  const body=def.body(J.spine);body.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  // shorts
  mesh(new THREE.CylinderGeometry(def.shortsR,def.shortsR*1.05,.2,32),M(def.shorts,{roughness:.8}),J.pelvis,[0,.03,0]);
  // legs
  const legMat=M(def.limb||'#f2c38f',{roughness:.6}),sockMat=M('#ffffff',{roughness:.9}),shoeMat=M(def.shoe,{roughness:.45}),soleMat=M('#f4f4f4',{roughness:.7});
  for(const s of [1,-1]){
    const hip=grp(J.pelvis,[s*.16,-.02,0]);
    mesh(new THREE.CapsuleGeometry(.075,legL-.1,6,12),legMat,hip,[0,-legL/2,0]);
    const knee=grp(hip,[0,-legL,0]);
    mesh(new THREE.CapsuleGeometry(.068,shinL-.1,6,12),legMat,knee,[0,-shinL/2,0]);
    mesh(new THREE.CylinderGeometry(.074,.074,.07,16),sockMat,knee,[0,-shinL+.06,0]);
    const foot=grp(knee,[0,-shinL,0]);
    mesh(new RoundedBoxGeometry(.17,.1,.27,4,.045),shoeMat,foot,[0,-.02,.05]);
    mesh(new RoundedBoxGeometry(.18,.035,.28,3,.015),soleMat,foot,[0,-.07,.05]);
    J[s>0?'hipL':'hipR']=hip;J[s>0?'kneeL':'kneeR']=knee;J[s>0?'footL':'footR']=foot;
  }
  // arms
  const armMat=M(def.limb||'#f2c38f',{roughness:.6});
  for(const s of [1,-1]){
    const sh=grp(J.spine,[s*def.shoulderX,def.shoulderY,0]);
    mesh(new THREE.SphereGeometry(.075,16,12),armMat,sh);
    mesh(new THREE.CapsuleGeometry(.062,.14,6,12),armMat,sh,[0,-.1,0]);
    const el=grp(sh,[0,-.2,0]);
    mesh(new THREE.CapsuleGeometry(.056,.13,6,12),armMat,el,[0,-.09,0]);
    if(def.band)mesh(new THREE.CylinderGeometry(.068,.068,.06,16),M(def.band,{roughness:.9}),el,[0,-.13,0]);
    const hand=grp(el,[0,-.2,0]);
    mesh(new THREE.SphereGeometry(.072,16,12),M(def.glove||def.limb||'#f2c38f',{roughness:.6}),hand,[0,0,0],null,[1,1.05,.9]);
    mesh(new THREE.CapsuleGeometry(.028,.04,4,8),M(def.glove||def.limb||'#f2c38f'),hand,[s*.06,.02,.03],[0,0,s*.6]);
    J[s>0?'shL':'shR']=sh;J[s>0?'elL':'elR']=el;J[s>0?'handL':'handR']=hand;
  }
  // racket in right hand
  J.racket=buildRacket(J.handR,def.racket);
  // face
  buildFace(J,body,def);
  J.def=def;J.body=body;
  try{const th=currentTheme();addCostume(J,def,th&&th.costume);}catch(e){}
  return J;
}
function buildRacket(hand,color){
  const g=grp(hand,[0,-.02,.02]);g.rotation.set(-.2,0,0);
  mesh(new THREE.CylinderGeometry(.022,.026,.16,12),M('#222',{roughness:.8}),g,[0,-.04,0]);
  mesh(new THREE.CylinderGeometry(.009,.009,.26,8),M('#cfd6dd',{metalness:.8,roughness:.25}),g,[0,-.25,0]);
  const head=grp(g,[0,-.53,0]);
  head.rotation.y=Math.PI/4;mesh(new THREE.TorusGeometry(.13,.012,10,40),M(color,{metalness:.3,roughness:.35}),head,[0,0,0],[0,Math.PI/2,0],[1,1.35,1]);
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.strokeStyle='rgba(255,255,255,.95)';x.lineWidth=2;
  for(let i=0;i<=128;i+=10){x.beginPath();x.moveTo(i,0);x.lineTo(i,128);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(128,i);x.stroke();}
  const t=new THREE.CanvasTexture(c);
  const s=new THREE.Mesh(new THREE.CircleGeometry(.125,32),new THREE.MeshStandardMaterial({map:t,transparent:true,side:THREE.DoubleSide,roughness:.4}));
  s.rotation.y=Math.PI/2;s.scale.set(1,1.35,1);head.add(s);
  g.userData.head=head;return g;
}
function buildFace(J,body,def){
  // raycast onto the body front to place facial features on the surface
  body.updateMatrixWorld(true);J.root.updateMatrixWorld(true);
  const ray=new THREE.Raycaster();const meshes=[];body.traverse(o=>{if(o.isMesh&&!o.userData.noFace)meshes.push(o);});
  const face=grp(J.spine);J.face=face;
  const place=(x,y)=>{const o=new THREE.Vector3(x,y,5);J.spine.localToWorld(o);ray.set(o,new THREE.Vector3(0,0,-1));
    const h=ray.intersectObjects(meshes,false)[0];if(!h)return{p:new THREE.Vector3(x,y,.4),n:new THREE.Vector3(0,0,1)};
    const p=J.spine.worldToLocal(h.point.clone());const n=def.flatFace?new THREE.Vector3(0,0,1):h.face.normal.clone().transformDirection(h.object.matrixWorld);return{p,n};};
  const fy=def.faceY,ex=def.eyeX||.15;
  J.eyes=[];
  for(const s of [1,-1]){
    const {p,n}=place(s*ex,fy);
    const e=grp(face);e.position.copy(p).addScaledVector(n,.01+(def.faceOut||0));e.lookAt(e.position.clone().add(n));
    mesh(new THREE.SphereGeometry(.1,24,18),M('#ffffff',{roughness:.2}),e,[0,0,0],null,[.85,1.1,.45]);
    const pupil=grp(e,[0,0,.035]);
    mesh(new THREE.SphereGeometry(.052,20,14),M('#1b1b1b',{roughness:.1}),pupil,[0,-.005,0],null,[1,1.15,.5]);
    mesh(new THREE.SphereGeometry(.016,10,8),M('#ffffff',{emissive:'#ffffff',emissiveIntensity:.6}),pupil,[.017,.025,.022]);
    const lid=mesh(new THREE.SphereGeometry(.104,24,12,0,Math.PI*2,0,Math.PI/2),M(def.lid,{roughness:.6}),e,[0,0,0],null,[.88,1.12,.5]);
    lid.userData.isLid=true;lid.scale.y=.02;
    // eyebrow
    const b=mesh(new THREE.CapsuleGeometry(.014,.08,4,8),M(def.browCol||'#2a1a10',{roughness:.7}),e,[0,.135,.02],[0,0,Math.PI/2+s*.12]);
    J.eyes.push({e,pupil,lid,brow:b,s});
  }
  // mouth
  {const {p,n}=place(0,fy-.17);const m=grp(face);m.position.copy(p).addScaledVector(n,.005+(def.faceOut||0));m.lookAt(m.position.clone().add(n));
   const smile=mesh(new THREE.TorusGeometry(.065,.016,8,24,Math.PI),M(def.mouthCol||'#3a1410',{roughness:.5}),m,[0,.03,0],[0,0,Math.PI]);
   const open=new THREE.Group();m.add(open);
   const sh=new THREE.Shape();sh.moveTo(-.07,0);sh.quadraticCurveTo(0,-.12,.07,0);sh.lineTo(-.07,0);
   mesh(new THREE.ShapeGeometry(sh),M('#5a1612',{roughness:.6,side:THREE.DoubleSide}),open,[0,.02,0]);
   mesh(new THREE.CircleGeometry(.03,16,Math.PI,Math.PI),M('#ff7a7a'),open,[0,-.045,.002],null,[1,.7,1]);
   open.visible=false;J.mouth={smile,open};}
  if(def.mustache){const {p,n}=place(0,fy-.11);const ms=grp(face);ms.position.copy(p).addScaledVector(n,.02);ms.lookAt(ms.position.clone().add(n));
    for(const s of[1,-1])mesh(new THREE.CapsuleGeometry(.03,.09,6,10),M('#1b1b1b',{roughness:.6}),ms,[s*.06,0,0],[0,0,s*1.25]);}
  // cheeks
  for(const s of [1,-1]){const {p,n}=place(s*(ex+.1),fy-.12);const c=mesh(new THREE.SphereGeometry(.04,12,8),M('#ff8f8f',{roughness:.8,transparent:true,opacity:.55}),face);c.position.copy(p);c.lookAt(p.clone().add(n));c.scale.set(1,.7,.2);}
}

// ---------------- characters (menu-inspired, original designs) ----------------
const sesameTex=(base1='#c9772e',base2='#e0a04f',seeds=true,dots=null)=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,base1);g.addColorStop(.6,base2);g.addColorStop(1,'#f0c27a');x.fillStyle=g;x.fillRect(0,0,512,512);
  if(seeds)for(let i=0;i<90;i++){const px=Math.random()*512,py=Math.random()*300;x.save();x.translate(px,py);x.rotate(Math.random()*3);x.fillStyle='#fff3d6';x.beginPath();x.ellipse(0,0,7,3.5,0,0,7);x.fill();x.restore();}
  if(dots)for(let i=0;i<60;i++){x.fillStyle=dots;x.beginPath();x.arc(Math.random()*512,Math.random()*300,4,0,7);x.fill();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;};
function wavyRing(r,amp,n){const sh=new THREE.Shape();for(let i=0;i<=200;i++){const a=i/200*Math.PI*2;const rr=r+Math.sin(a*n)*amp;const px=Math.cos(a)*rr,py=Math.sin(a)*rr;i?sh.lineTo(px,py):sh.moveTo(px,py);}
  const g=new THREE.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:true,bevelThickness:.015,bevelSize:.015,bevelSegments:2,curveSegments:200});g.rotateX(-Math.PI/2);return g;}
function tube(points,r,col,parent,mat){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const m=mesh(new THREE.TubeGeometry(curve,120,r,10,false),mat||M(col,{roughness:.35}),parent);m.userData.noFace=true;return m;}
const nf=m=>{m.userData.noFace=true;return m;};
function gridTex(){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#fbfbf6';x.fillRect(0,0,512,512);
  x.strokeStyle='#8cc63f';x.lineWidth=3.5;for(let i=0;i<=512;i+=46){x.beginPath();x.moveTo(i,0);x.lineTo(i,512);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(512,i);x.stroke();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
function drip(g,y,r,col,n=10,len=.08){const mat=M(col,{roughness:.25});nf(mesh(new THREE.TorusGeometry(r,.03,10,64),mat,g,[0,y,0],[Math.PI/2,0,0]));
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2+.3;const l=len*(.5+Math.random());nf(mesh(new THREE.CapsuleGeometry(.03,l,4,8),mat,g,[Math.cos(a)*r,y-l/2,Math.sin(a)*r]));}}
// patties
function patty(g,y,type){
  if(type==='beef')return mesh(bumpify(new THREE.CylinderGeometry(.56,.56,.17,48,4),.03,14),M('#ffffff',{map:noiseTex('#5a3018',['#3e1f0d','#71401f','#2e170a'],3000,512,[1,3]),roughness:.85}),g,[0,y,0]);
  if(type==='bbq')return mesh(bumpify(new THREE.CylinderGeometry(.56,.56,.17,48,4),.03,14),M('#ffffff',{map:noiseTex('#4a200e',['#2a0f05','#6b2a10','#1e0a03','#8a3a14'],3000,512,[1,4]),roughness:.35}),g,[0,y,0]);
  if(type==='chicken'||type==='fire'){const geo=bumpify(new THREE.CylinderGeometry(.6,.58,.2,64,6),.06,16);return mesh(geo,M('#ffffff',{map:noiseTex(type==='fire'?'#c8401e':'#d89040',type==='fire'?['#a02a10','#e05a28','#7a1a08','#f07a30']:['#b8702a','#f0b860','#a35f1c'],4000,512,[1,4]),roughness:.85}),g,[0,y,0]);}
  if(type==='fish')return mesh(bumpify(new RoundedBoxGeometry(1.02,.18,.82,4,.07),.02,18),M('#ffffff',{map:noiseTex('#e39a3a',['#c97d22','#f3b860','#b86c1c'],3000,512,[1,3]),roughness:.8}),g,[0,y,0]);
}
function cheese(g,y,col='#ffc21a'){const ch=mesh(new THREE.BoxGeometry(.98,.03,.98,8,1,8),M(col,{roughness:.35}),g,[0,y,0],[0,Math.PI/4,0]);
  const pp=ch.geometry.attributes.position,v=new THREE.Vector3();for(let i=0;i<pp.count;i++){v.fromBufferAttribute(pp,i);const d=Math.max(Math.abs(v.x),Math.abs(v.z));if(d>.32)v.y-=(d-.32)*.45;pp.setXYZ(i,v.x,v.y,v.z);}ch.geometry.computeVertexNormals();return ch;}
// configurable burger body
function burger(o){
  return function(p){const g=grp(p);const bunM=M('#ffffff',{map:sesameTex(o.bun1,o.bun2,o.seeds!==false,o.dots),roughness:.55});const bunB=M(o.bunBottom||'#e7a957',{roughness:.6});
    mesh(new THREE.CylinderGeometry(.5,.46,.2,48),bunB,g,[0,.12,0]);mesh(new THREE.TorusGeometry(.46,.08,16,48),bunB,g,[0,.06,0],[Math.PI/2,0,0]);
    let y=.22;
    (o.layers||['lettuce','patty','cheese']).forEach(L=>{
      if(L==='patty'){patty(g,y+.085,o.patty||'beef');y+=.17;}
      else if(L==='patty2'){patty(g,y+.1,o.patty||'beef');y+=.2;}
      else if(L==='cheese'){cheese(g,y+.01,o.cheeseCol);y+=.03;}
      else if(L==='lettuce'){mesh(wavyRing(.57,.04,14),M('#5fbf3a',{roughness:.5}),g,[0,y,0]);y+=.05;}
      else if(L==='tomato'){for(let i=0;i<3;i++){const a=i*2.1+.5;mesh(new THREE.CylinderGeometry(.14,.14,.04,24),M('#e8432f',{roughness:.4}),g,[Math.cos(a)*.36,y+.02,Math.sin(a)*.36]);}y+=.04;}
      else if(L==='sauce'){drip(g,y,.5,o.sauce||'#ffffff');y+=.02;}
      else if(L==='onion'){for(let i=0;i<4;i++){const a=i*1.6;nf(mesh(new THREE.TorusGeometry(.1,.018,8,24),M('#f3e6ff',{roughness:.4}),g,[Math.cos(a)*.35,y+.015,Math.sin(a)*.35],[Math.PI/2,0,0]));}y+=.03;}
    });
    const top=mesh(new THREE.SphereGeometry(.56,64,32,0,Math.PI*2,0,Math.PI/2),bunM,g,[0,y,0],null,[1,.95,1]);
    g.userData.top=y+.53;g.userData.top0=y;if(o.extra)o.extra(g,y);
    return g;};
}
function burgerDef(d){const nLayers=(d.layers||['lettuce','patty','cheese']);let y=.22;nLayers.forEach(L=>{y+={patty:.17,patty2:.2,cheese:.03,lettuce:.05,tomato:.04,sauce:.02,onion:.03}[L];});
  return Object.assign({shoulderX:.55,shoulderY:Math.max(.32,y-.12),faceY:y+.27,shortsR:.3,eyeX:.17,lid:'#d08a3c',dot:'#d9913f',body:burger(d),topY:y+.53},d);}

const DEFS=[
 burgerDef({name:'Si Jelata',desc:'Burger sederhana yang ramah. Karakter pemula, gampang dimainkan.',
  layers:['lettuce','patty','tomato'],shorts:'#8a8a8a',shoe:'#ffffff',band:'#e8432f',racket:'#e8432f',
  extra(g,y){const t=nf(mesh(new THREE.TorusGeometry(.5,.04,10,48),M('#ffffff',{roughness:.8}),g,[0,y+.32,0],[Math.PI/2-.1,0,0],[1.02,1,1]));}}),
 burgerDef({name:'Si Juragan',desc:'Burger bos pasar. Berkumis dan berpeci, pukulannya mantap dan percaya diri.',
  layers:['lettuce','patty','cheese','tomato'],shorts:'#14361f',shoe:'#3a2a1a',band:'#ffd21f',racket:'#14361f',mustache:true,
  extra(g,y){const pc=grp(g,[0,y+.46,0]);nf(mesh(new THREE.CylinderGeometry(.3,.32,.2,40),M('#1b1b1b',{roughness:.6}),pc,[0,.05,0],[ -.06,0,0]));nf(mesh(new THREE.CylinderGeometry(.3,.3,.01,40),M('#2b2b2b',{roughness:.4}),pc,[0,.155,0]));}}),
 burgerDef({name:'Si Ningrat',desc:'Burger bangsawan berblangkon dengan 2 lapis daging. Kalem dan anggun, jago pukulan tipis.',
  layers:['lettuce','patty','cheese','patty','onion'],shorts:'#6b3b1b',shoe:'#1b1b1b',band:'#c9a227',racket:'#6b3b1b',
  extra(g,y){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#5a3418';x.fillRect(0,0,256,256);x.strokeStyle='#c9a227';x.lineWidth=3;
    for(let i=0;i<256;i+=32)for(let j=0;j<256;j+=32){x.beginPath();x.arc(i+16,j+16,9,0,7);x.stroke();x.beginPath();x.moveTo(i,j+16);x.lineTo(i+32,j+16);x.stroke();}
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,1);
    const bl=grp(g,[0,y+.3,0]);nf(mesh(new THREE.SphereGeometry(.5,48,24,0,Math.PI*2,0,Math.PI/2),M('#ffffff',{map:t,roughness:.7}),bl,[0,0,0],null,[1.08,.7,1.08]));
    nf(mesh(new THREE.SphereGeometry(.14,20,16),M('#ffffff',{map:t,roughness:.7}),bl,[0,.05,-.5],null,[1.2,1,1]));}}),
 burgerDef({name:'Si Sultan',desc:'Burger paling tebal: 3 lapis daging dan keju, bermahkota emas. Karakter terkuat.',
  layers:['lettuce','patty','cheese','patty','cheese','patty','cheese','tomato'],shorts:'#7b3fbf',shoe:'#c9a227',band:'#c9a227',racket:'#c9a227',
  extra(g,y){const cr=grp(g,[0,y+.47,0]);const gold=M('#ffcf33',{metalness:.85,roughness:.25});
    nf(mesh(new THREE.CylinderGeometry(.26,.28,.12,32,1,true),gold,cr,[0,.04,0]));
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2;nf(mesh(new THREE.ConeGeometry(.06,.14,12),gold,cr,[Math.cos(a)*.26,.16,Math.sin(a)*.26]));nf(mesh(new THREE.SphereGeometry(.025,10,8),gold,cr,[Math.cos(a)*.26,.24,Math.sin(a)*.26]));}
    nf(mesh(new THREE.OctahedronGeometry(.05),M('#e8432f',{metalness:.3,roughness:.1}),cr,[0,.05,.28]));}}),
 burgerDef({name:'Si BBQ',desc:'Burger daging asap saus BBQ. Asapnya mengepul, permainannya panas.',
  layers:['lettuce','patty','sauce','cheese','onion'],patty:'bbq',sauce:'#4a1a08',shorts:'#3a1a0a',shoe:'#e8432f',band:'#e8432f',racket:'#3a1a0a',smoke:true,
  extra(g,y){g.userData.smoke=[];for(let i=0;i<5;i++){const s=nf(mesh(new THREE.SphereGeometry(.1+i*.02,16,12),new THREE.MeshStandardMaterial({color:'#dddddd',transparent:true,opacity:.45,roughness:1}),g,[(i%2-.5)*.15,y+.6+i*.12,0]));s.castShadow=false;g.userData.smoke.push(s);}}}),
 burgerDef({name:'Si Fish',desc:'Burger ikan dengan saus tartar. Siripnya bikin larinya licin dan cepat.',
  layers:['lettuce','patty','sauce','cheese'],patty:'fish',sauce:'#fffbe8',shorts:'#2a9bd8',shoe:'#2a9bd8',band:'#ffffff',racket:'#2a9bd8',
  extra(g,y){for(const s of[1,-1]){const sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(.12,.1,.22,.12);sh.quadraticCurveTo(.16,0,.22,-.12);sh.quadraticCurveTo(.12,-.1,0,0);
    const f=nf(mesh(new THREE.ExtrudeGeometry(sh,{depth:.02,bevelEnabled:false}),M('#3aa8e8',{roughness:.4}),g,[s*.5,y+.25,-.05],[0,s>0?0:Math.PI,0]));}
    nf(mesh(new THREE.ConeGeometry(.1,.22,3),M('#3aa8e8',{roughness:.4}),g,[0,y+.6,-.1],[0,0,0],[.4,1,1.4]));}}),
 burgerDef({name:'Si Pitik',desc:'Burger ayam krispi. Kriuk di luar, juicy di dalam, serba bisa.',
  layers:['lettuce','patty','sauce','tomato'],patty:'chicken',sauce:'#fff8e0',shorts:'#ffd21f',shoe:'#ffffff',band:'#ffd21f',racket:'#e88a1a',
  extra(g,y){const cm=grp(g,[0,y+.5,0]);for(let i=0;i<3;i++)nf(mesh(new THREE.SphereGeometry(.07,12,10),M('#e8432f',{roughness:.5}),cm,[(i-1)*.08,.03+(i===1?.04:0),0],null,[.8,1.2,.8]));}}),
 burgerDef({name:'Si Pitik Fire',desc:'Burger ayam pedas berapi. Smash-nya paling panas di lapangan.',
  layers:['lettuce','patty','sauce','cheese'],patty:'fire',sauce:'#d8261a',bun1:'#b8501e',bun2:'#d88040',dots:'#7a1408',seeds:true,shorts:'#e8432f',shoe:'#1b1b1b',band:'#ff7a1a',racket:'#e8432f',lid:'#a04a1a',dot:'#e8432f',fire:true,
  extra(g,y){g.userData.fire=[];const cols=['#ff3b1a','#ff7a1a','#ffd21f'];for(let i=0;i<7;i++){const a=i/7*Math.PI*2;const r=i===0?0:.14;
    const f=nf(mesh(new THREE.ConeGeometry(.09-i*.004,.32,12),new THREE.MeshStandardMaterial({color:cols[i%3],emissive:cols[i%3],emissiveIntensity:.9,transparent:true,opacity:.92}),g,[Math.cos(a)*r,y+.62,Math.sin(a)*r]));f.castShadow=false;g.userData.fire.push(f);}}}),
 burgerDef({name:'Si Garlic',desc:'Burger saus bawang putih yang creamy. Wanginya bikin lawan pusing.',
  layers:['lettuce','patty','sauce','cheese'],sauce:'#fff6e0',shorts:'#e8e0c8',shoe:'#8a6a3a',band:'#ffffff',racket:'#8a6a3a',
  extra(g,y){const gb=grp(g,[0,y+.55,0]);const wm=M('#f6f0e2',{roughness:.5});
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2;nf(mesh(new THREE.SphereGeometry(.12,20,16),wm,gb,[Math.cos(a)*.07,.0,Math.sin(a)*.07],null,[.7,1.2,.7]));}
    nf(mesh(new THREE.ConeGeometry(.06,.16,12),M('#e8dcc0',{roughness:.6}),gb,[0,.17,0]));for(let i=0;i<5;i++)nf(mesh(new THREE.CylinderGeometry(.004,.004,.06,4),M('#c8b890'),gb,[(i-2)*.02,-.16,0]));}}),
 {name:'Si Hotdog',desc:'Hotdog panjang dengan saus dan mayo. Lengannya panjang, jago menjangkau kok yang jauh.',
  shoulderX:.6,shoulderY:.3,faceY:.36,shortsR:.27,shorts:'#2a6fd1',shoe:'#ffd21f',band:'#e8432f',racket:'#2a6fd1',lid:'#d9a050',dot:'#c8553a',eyeX:.16,topY:.85,
  body(p){const g=grp(p);
    mesh(new THREE.CapsuleGeometry(.3,.6,12,32),M('#e3a556',{roughness:.6}),g,[0,.34,0],[0,0,Math.PI/2],[1,1,.95]);
    nf(mesh(new THREE.CapsuleGeometry(.17,.95,12,32),M('#b5452a',{roughness:.35}),g,[0,.6,-.08],[0,0,Math.PI/2]));
    const pts=[],pts2=[];for(let i=0;i<=24;i++){const x=-.55+i*.0458;pts.push([x,.77,-.08+(i%2?.09:-.09)]);pts2.push([x,.76,-.08+(i%2?-.06:.06)]);}
    tube(pts,.022,'#ffcf1f',g);tube(pts2,.018,'#e23b2e',g);return g;}},
 {name:'Si Kentang',desc:'Kentang goreng dalam wadah merah. Renyah, cepat, dan tidak pernah menyerah.',
  shoulderX:.48,shoulderY:.4,faceY:.42,shortsR:.27,shorts:'#ffffff',shoe:'#e8432f',band:'#ffd21f',racket:'#ffd21f',lid:'#c22c20',dot:'#e8432f',eyeX:.15,topY:1.4,
  body(p){const g=grp(p);
    mesh(new THREE.CylinderGeometry(.5,.36,.8,4,1,false),M('#e8432f',{roughness:.45}),g,[0,.42,0],[0,Math.PI/4,0],[1,1,.78]);
    nf(mesh(new THREE.CylinderGeometry(.47,.445,.08,4,1,true),M('#ffffff',{roughness:.5,side:THREE.DoubleSide}),g,[0,.7,0],[0,Math.PI/4,0],[1.01,1,.79]));
    for(let i=0;i<30;i++){const x=(Math.random()-.5)*.6,z=(Math.random()-.5)*.36;const h=.45+Math.random()*.3;
      nf(mesh(new RoundedBoxGeometry(.075,h,.075,2,.015),M(['#f4c542','#e9b432','#f8d465'][i%3],{roughness:.6}),g,[x,.85+h/2-.12,z],[(Math.random()-.5)*.35,Math.random(),(Math.random()-.5)*.45]));}
    return g;}},
 {name:'Si Nugget',desc:'Nugget kecil yang lincah. Badannya mungil tapi larinya paling cepat.',
  shoulderX:.42,shoulderY:.32,faceY:.42,shortsR:.24,shorts:'#7b3fbf',shoe:'#7b3fbf',band:'#ffffff',racket:'#7b3fbf',lid:'#c98a34',dot:'#e0a548',eyeX:.13,topY:.95,
  body(p){const g=grp(p);
    mesh(bumpify(new RoundedBoxGeometry(.86,.7,.6,6,.25),.05,9),M('#ffffff',{map:noiseTex('#e0a548',['#c98a34','#f0c06a','#b87728'],3000,512,[1,3]),roughness:.8}),g,[0,.36,0]);
    const cap=grp(g,[0,.72,0]);nf(mesh(new THREE.SphereGeometry(.3,32,16,0,Math.PI*2,0,Math.PI/2),M('#7b3fbf',{roughness:.6}),cap,[0,-.03,0],null,[1.05,.6,1]));
    nf(mesh(new THREE.CylinderGeometry(.2,.22,.025,32,1,false,-Math.PI/2,Math.PI),M('#5e2f96'),cap,[0,-.03,-.24],[0,Math.PI,0],[1.1,1,1]));
    return g;}},
 {name:'Lemon Tea',desc:'Gelas lemon tea segar dengan irisan lemon. Tenang, sejuk, dan susah ditebak.',
  shoulderX:.44,shoulderY:.45,faceY:.6,shortsR:.33,shorts:'#ffffff',shoe:'#18a058',band:'#ffd21f',racket:'#18a058',lid:'#d9951f',dot:'#e9a21f',topY:1.5,
  body(p){const g=grp(p);
    mesh(new THREE.CylinderGeometry(.42,.36,1.08,48,1,true),new THREE.MeshPhysicalMaterial({color:'#e8f6ff',roughness:.05,clearcoat:1,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false}),g,[0,.54,0]);
    mesh(new THREE.CylinderGeometry(.4,.345,.96,48),M('#e9a21f',{roughness:.12,metalness:.05}),g,[0,.5,0]);
    mesh(new THREE.CylinderGeometry(.36,.36,.04,48),M('#e6e6e6',{roughness:.3}),g,[0,.0,0]);
    for(let i=0;i<5;i++){const a=i*1.3;nf(mesh(new RoundedBoxGeometry(.16,.14,.16,3,.03),new THREE.MeshPhysicalMaterial({color:'#eaf6ff',roughness:.1,transparent:true,opacity:.8}),g,[Math.cos(a)*.18,.95+Math.sin(i)*.03,Math.sin(a)*.18],[i,i*.7,0]));}
    nf(mesh(new THREE.CylinderGeometry(.03,.03,.7,12),M('#ffd21f',{roughness:.4}),g,[.12,1.15,-.08],[0,0,-.25]));
    const lemon=nf(mesh(new THREE.CylinderGeometry(.17,.17,.035,32),M('#ffe14d',{roughness:.45}),g,[-.33,1.06,.12],[Math.PI/2,0,.6]));
    {const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#ffe14d';x.beginPath();x.arc(128,128,128,0,7);x.fill();x.fillStyle='#fff3a6';x.beginPath();x.arc(128,128,112,0,7);x.fill();
      for(let i=0;i<10;i++){x.fillStyle='#ffd51f';x.beginPath();x.moveTo(128,128);x.arc(128,128,104,i*Math.PI/5+.06,(i+1)*Math.PI/5-.06);x.closePath();x.fill();}
      x.fillStyle='#fffbe0';x.beginPath();x.arc(128,128,14,0,7);x.fill();
      const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;lemon.material=[M('#f2c200'),M('#ffffff',{map:t,roughness:.35}),M('#ffffff',{map:t,roughness:.35})];}
    return g;}},
 {name:'Si Hampers',desc:'Kotak hampers putih bergaris hijau, isinya burger. Karakter paling dermawan.',
  shoulderX:.5,shoulderY:.36,faceY:.4,shortsR:.3,shorts:'#8cc63f',shoe:'#8cc63f',band:'#ffffff',racket:'#8cc63f',lid:'#d8e8c8',dot:'#8cc63f',eyeX:.16,topY:1.3,
  body(p){const g=grp(p);const t=gridTex();
    mesh(new RoundedBoxGeometry(.98,.82,.8,4,.04),M('#ffffff',{map:t,roughness:.6}),g,[0,.42,0]);
    nf(mesh(new THREE.BoxGeometry(.99,.06,.81),M('#8cc63f',{roughness:.5}),g,[0,.06,0]));
    // open lid tilted back
    const lid=grp(g,[0,.83,-.4]);lid.rotation.x=-1.0;
    nf(mesh(new RoundedBoxGeometry(1.0,.04,.82,3,.02),M('#ffffff',{map:t,roughness:.6}),lid,[0,0,.41]));
    // burgers inside
    for(const x of[-.22,.22]){const b=grp(g,[x,.86,.05]);
      nf(mesh(new THREE.CylinderGeometry(.2,.19,.07,24),M('#e7a957'),b,[0,0,0]));nf(mesh(new THREE.CylinderGeometry(.21,.21,.06,24),M('#5a3018',{roughness:.85}),b,[0,.06,0]));
      nf(mesh(wavyRing(.21,.015,10),M('#5fbf3a'),b,[0,.09,0]));nf(mesh(new THREE.SphereGeometry(.2,24,12,0,Math.PI*2,0,Math.PI/2),M('#ffffff',{map:sesameTex(),roughness:.55}),b,[0,.11,0],null,[1,.8,1]));}
    return g;}},
 {name:'Si Grill Box',desc:'Kotak segi enam putih bergaris hijau, berisi burger, kentang, dan saus. Paling tangguh.',
  shoulderX:.48,shoulderY:.4,faceY:.5,shortsR:.28,shorts:'#6b6b6b',shoe:'#8cc63f',band:'#8cc63f',racket:'#8cc63f',lid:'#d8e8c8',dot:'#9a9a9a',eyeX:.15,topY:1.45,
  body(p){const g=grp(p);const t=gridTex();
    const sh=new THREE.Shape();const w=.44,h=.5,c=.2;sh.moveTo(-w,-h+c);sh.lineTo(-w+c*.9,-h);sh.lineTo(w-c*.9,-h);sh.lineTo(w,-h+c);sh.lineTo(w,h-c);sh.lineTo(w-c*.9,h);sh.lineTo(-w+c*.9,h);sh.lineTo(-w,h-c);sh.closePath();
    const geo=new THREE.ExtrudeGeometry(sh,{depth:.56,bevelEnabled:true,bevelThickness:.02,bevelSize:.02,bevelSegments:2});geo.translate(0,0,-.28);
    // planar UVs from front
    const pos=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)+w)/(2*w)*1.6,(pos.getY(i)+h)/(2*h)*2);
    t.wrapS=t.wrapT=THREE.RepeatWrapping;
    mesh(geo,M('#ffffff',{map:t,roughness:.6}),g,[0,.55,0]);
    nf(mesh(new THREE.BoxGeometry(.5,.05,.58),M('#8cc63f',{roughness:.5}),g,[0,.12,0]));nf(mesh(new THREE.BoxGeometry(.92,.05,.62),M('#8cc63f',{roughness:.5}),g,[0,.82,0]));
    // contents peeking out of the top
    const b=grp(g,[-.12,1.1,0]);nf(mesh(new THREE.CylinderGeometry(.19,.18,.07,24),M('#e7a957'),b,[0,0,0]));nf(mesh(new THREE.CylinderGeometry(.2,.2,.06,24),M('#5a3018',{roughness:.85}),b,[0,.06,0]));
    nf(mesh(new THREE.BoxGeometry(.36,.02,.36),M('#ffc21a'),b,[0,.095,0],[0,.6,0]));nf(mesh(new THREE.SphereGeometry(.19,24,12,0,Math.PI*2,0,Math.PI/2),M('#ffffff',{map:sesameTex(),roughness:.55}),b,[0,.11,0],null,[1,.8,1]));
    for(let i=0;i<9;i++)nf(mesh(new RoundedBoxGeometry(.05,.3,.05,2,.01),M(['#f4c542','#e9b432'][i%2]),g,[.2+(i%3-1)*.05,1.15,(Math.floor(i/3)-1)*.06],[(Math.random()-.5)*.4,0,(Math.random()-.5)*.5]));
    for(const [x,col] of[[.3,'#e8432f'],[.34,'#ffd21f']])nf(mesh(new THREE.BoxGeometry(.1,.14,.02),M(col,{roughness:.4}),g,[x,1.08,.2],[0,0,.3]));
    return g;}},
 {mouthCol:'#ff6b6b',browCol:'#f2f2f2',name:'Si Crazy Bucket',desc:'Ember hitam penuh ayam goreng krispi. Paling heboh dan paling semangat.',
  shoulderX:.5,shoulderY:.36,faceY:.42,shortsR:.3,shorts:'#8cc63f',shoe:'#1b1b1b',band:'#8cc63f',racket:'#8cc63f',lid:'#2a2a2a',dot:'#1b1b1b',eyeX:.16,topY:1.45,
  body(p){const g=grp(p);
    const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#1d1d1d';x.fillRect(0,0,512,512);
    x.fillStyle='rgba(255,255,255,.06)';x.font='bold 40px sans-serif';for(let r=0;r<512;r+=70)for(let q=-40;q<512;q+=150){x.save();x.translate(q+(r/70%2)*70,r+40);x.rotate(-.2);x.fillRect(0,0,90,26);x.restore();}
    
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
    mesh(new THREE.CylinderGeometry(.52,.42,.86,48),M('#ffffff',{map:t,roughness:.5}),g,[0,.44,0]);
    {const a=.95;const lb=nf(mesh(new THREE.PlaneGeometry(.26,.26),M('#8cc63f',{roughness:.5,side:THREE.DoubleSide}),g,[Math.sin(a)*.475,.4,Math.cos(a)*.475],[0,a,0]));lb.rotation.order='YXZ';lb.rotation.set(-.11,a,0);
     nf(mesh(new THREE.RingGeometry(.05,.08,24),M('#1d1d1d',{side:THREE.DoubleSide}),lb,[0,0,.003]));}
    nf(mesh(new THREE.TorusGeometry(.53,.05,12,48),M('#f2f2f2',{roughness:.4}),g,[0,.88,0],[Math.PI/2,0,0]));
    nf(mesh(new THREE.CylinderGeometry(.53,.53,.1,48,1,true),M('#f2f2f2',{roughness:.4,side:THREE.DoubleSide}),g,[0,.84,0]));
    // fried chicken pile
    const tex=noiseTex('#c8822e',['#a35f1c','#e0a04a','#8a4c14','#f0b860'],3000,512,[1,4]);const cm=M('#ffffff',{map:tex,roughness:.85});
    const spots=[[0,1.12,0,.24],[-.25,1.0,.12,.2],[.26,1.0,.1,.2],[-.2,1.02,-.2,.19],[.22,1.03,-.18,.19],[0,.98,.28,.17],[-.05,1.25,-.08,.17],[.12,1.2,.15,.15],[-.32,.95,-.05,.15]];
    spots.forEach(([px,py,pz,r],i)=>{const geo=bumpify(new THREE.SphereGeometry(r,40,30),.12,9+i);bumpify(geo,.04,23);nf(mesh(geo,cm,g,[px,py,pz],[i,i*.7,i*.3],[1.15,.85,.95]));});
    return g;}},
];
// mustache for Juragan is added after face build

// ---------------- animation ----------------
const ANIMS=[['idle','Diam'],['run','Lari'],['jump','Lompat'],['lob','Pukul Lob'],['smash','Smash'],['drop','Drop'],['happy','Senang'],['sad','Kalah']];
const lerp=(a,b,t)=>a+(b-a)*t, ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
function keys(t,k){if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0]){const a=k[i-1],b=k[i];return lerp(a[1],b[1],ease((t-a[0])/(b[0]-a[0])));}return k[k.length-1][1];}
// pose: object of joint values
function pose(name,t,ci){
  const P={y:0,sx:1,sy:1,px:0,py:0,pz:0,sp:0,sy2:0,sz:0,
    shLx:.05,shLz:.18,elLx:-.25,shRx:-.5,shRy:0,shRz:-.15,elRx:-1.25,hand:0,
    hipLx:0,kneeLx:0,hipRx:0,kneeRx:0,footLx:0,footRx:0,hipLz:0,hipRz:0,mouth:0,brow:0,look:0,ry:0,fx:1};
  if(name==='sig'){sigPose(ci|0,t,P,keys);return P;}
  if(name==='idle'){const b=Math.sin(t*2.2);P.sy=1+b*.015;P.sx=1-b*.008;P.py=b*.008;P.shRx=-.55+b*.04;P.shLx=.05-b*.03;P.sz=Math.sin(t*.9)*.03;
    P.hipLx=-.08;P.hipRx=.08;P.kneeLx=.12;P.kneeRx=.12;P.hipLz=.06;P.hipRz=-.06;P.look=Math.sin(t*.7)*.5;}
  else if(name==='run'){const ph=t*9.5,s=Math.sin(ph),c=Math.cos(ph);
    P.hipLx=-s*.85;P.hipRx=s*.85;P.kneeLx=Math.max(0,c)*1.25+.15;P.kneeRx=Math.max(0,-c)*1.25+.15;P.footLx=-P.hipLx*.3;P.footRx=-P.hipRx*.3;
    P.shLx=s*.8;P.elLx=-.9;P.shRx=-.5-s*.45;P.elRx=-1.3;P.py=Math.abs(c)*.06-.03;P.sp=.18;P.sy2=s*.12;P.sz=c*.04;P.mouth=.4;}
  else if(name==='jump'){const T=1.5,u=(t%T)/T;
    const crouch=keys(u,[[0,0],[.18,1],[.26,0],[.72,0],[.8,.8],[.95,0],[1,0]]),air=u>.26&&u<.78?Math.sin((u-.26)/.52*Math.PI):0;
    P.y=air*.65;P.py=-crouch*.12;P.hipLx=P.hipRx=-crouch*.9-air*.5;P.kneeLx=P.kneeRx=crouch*1.6+air*1.0;P.footLx=P.footRx=-crouch*.6;
    P.sp=crouch*.25;P.sy=1-crouch*.08+air*.05;P.sx=1+crouch*.05;
    P.shLx=-air*2.6+crouch*.6;P.shLz=.2+air*.5;P.shRx=-air*2.4+crouch*.4;P.elRx=-1.2+air*.8;P.mouth=air;}
  else if(name==='lob'||name==='drop'){const T=name==='lob'?1.4:1.6,u=(t%T)/T;
    // underarm lob / soft drop: backswing then forward
    const back=keys(u,[[0,0],[.35,1],[.5,1],[.62,0],[1,0]]);
    const fwd=keys(u,[[0,0],[.5,0],[.62,1],[.85,1],[1,0]]);
    if(name==='lob'){P.shRx=lerp(lerp(-.5,.9,back),-2.4,fwd);P.elRx=lerp(lerp(-1.25,-.3,back),-.4,fwd);P.shRz=-.25;}
    else{P.shRx=lerp(lerp(-.5,-2.6,back),-1.4,fwd);P.elRx=lerp(lerp(-1.25,-1.9,back),-.6,fwd);P.shRz=-.3;}
    P.sy2=lerp(lerp(0,-.55,back),.45,fwd);P.sp=.1+back*.1;P.shLx=lerp(lerp(.05,-1.1,back),.4,fwd);P.shLz=.3;
    P.hipRx=-.5*back+.2*fwd;P.kneeRx=.6*back+.2;P.hipLx=.3*back-.4*fwd;P.kneeLx=.3+fwd*.5;P.py=-back*.06-fwd*.04;P.mouth=fwd*.6;P.brow=back;}
  else if(name==='smash'){const T=1.6,u=(t%T)/T;
    const crouch=keys(u,[[0,0],[.15,1],[.24,0],[1,0]]),air=u>.24&&u<.78?Math.sin((u-.24)/.54*Math.PI):0;
    const cock=keys(u,[[0,0],[.15,.3],[.42,1],[.52,1],[.58,0],[1,0]]),hit=keys(u,[[0,0],[.52,0],[.58,1],[.78,1],[1,0]]);
    P.y=air*.55;P.py=-crouch*.12;P.hipLx=-crouch*.8-air*.6;P.hipRx=-crouch*.8+air*.5;P.kneeLx=crouch*1.5+air*1.1;P.kneeRx=crouch*1.5+air*.9;
    P.shRx=lerp(lerp(-.5,-3.5,cock),-.5,hit);P.elRx=lerp(lerp(-1.25,-2.1,cock),-.15,hit);P.shRz=-.25;
    P.shLx=lerp(lerp(.05,-2.4,cock),.5,hit);P.elLx=-.3;P.sy2=lerp(lerp(0,-.5,cock),.5,hit);P.sp=lerp(lerp(0,-.25,cock),.4,hit);
    P.sx=1+hit*.04*(1-air);P.mouth=Math.max(cock,hit);P.brow=1;}
  else if(name==='happy'){const T=.9,u=(t%T)/T,air=Math.sin(u*Math.PI);
    P.y=air*.35;P.hipLx=P.hipRx=-air*.4;P.kneeLx=P.kneeRx=air*.9;P.shLx=-2.8+Math.sin(t*8)*.25;P.shRx=-2.8+Math.cos(t*8)*.25;P.shLz=.45;P.shRz=-.45;P.elLx=P.elRx=-.3;
    P.sy=1+air*.06;P.sx=1-air*.03;P.sz=Math.sin(t*7)*.08;P.mouth=1;}
  else if(name==='sad'){const b=Math.sin(t*1.5);P.sp=.35;P.py=-.05;P.shLx=.15;P.shRx=.1;P.elRx=-.3;P.elLx=-.1;P.shLz=.05;P.shRz=-.05;
    P.hipLx=P.hipRx=-.15;P.kneeLx=P.kneeRx=.3;P.sz=b*.04;P.sy=.97;P.brow=-1;P.mouth=-1;}
  return P;
}
// Signature moves — one per character, by index (same order as DEFS)
const SIG_NAMES=['Lambaian ramah','Gaya juragan','Hormat bangsawan','Tongkat sultan','Kipas kepanasan','Gaya renang','Tarian ayam','Hentakan api','Putaran bawang','Peregangan panjang','Lari di tempat','Lompat-lompat','Santai sejuk','Kasih hadiah','Pamer otot','Joget heboh'];
const S=Math.sin,A=Math.abs;
function sigPose(i,t,P,keys){
  P.mouth=.4;
  switch(i){
  case 0:{P.shLx=-2.9;P.shLz=.5+S(t*8)*.35;P.elLx=-.4;P.sz=S(t*2)*.05;P.mouth=.7;P.look=S(t)*.4;break;}
  case 1:{P.sp=-.12;P.shLz=.95;P.shLx=.35;P.elLx=-1.9;P.shRx=-2.55;P.shRz=-.25;P.elRx=-2.3;P.py=S(t*2)*.01;P.brow=1;P.sy2=S(t*.9)*.18;P.mouth=.2;
    P.hipLz=.1;P.hipRz=-.1;break;}
  case 2:{const u=(t%3)/3,k=keys(u,[[0,0],[.25,1],[.6,1],[.8,0],[1,0]]);P.sp=k*.55;P.shRx=-1.1-k*.3;P.shRz=.55;P.elRx=-1.7;P.shLx=.7;P.elLx=-1.3;P.mouth=.3;P.brow=k*.5;break;}
  case 3:{P.shRx=-3.05;P.shRz=-.12;P.elRx=-.1;P.shLz=.95;P.shLx=.35;P.elLx=-1.9;P.sp=-.1;P.sy2=S(t*.8)*.25;P.y=A(S(t*1.6))*.05;P.mouth=.8;P.brow=1;break;}
  case 4:{P.shLx=-1.95;P.shLz=.15;P.elLx=-1.5+S(t*16)*.45;P.sz=.08;P.mouth=.9;P.brow=-.6;P.py=S(t*3)*.01;P.shRx=-.4;P.elRx=-.6;break;}
  case 5:{const w=S(t*5);P.shLx=-1.3;P.shRx=-1.3;P.shLz=.4+w*.9;P.shRz=-(.4+w*.9);P.elLx=P.elRx=-.4;P.sz=S(t*5)*.14;P.sy2=S(t*2.5)*.25;P.hipLx=S(t*5)*.4;P.hipRx=-S(t*5)*.4;P.mouth=.5;break;}
  case 6:{const f=A(S(t*10));P.shLx=P.shRx=-.25;P.elLx=P.elRx=-2.3;P.shLz=.35+f*.7;P.shRz=-(.35+f*.7);P.sp=S(t*10)*.12;P.py=-A(S(t*5))*.04;
    P.hipLx=S(t*5)*.35;P.hipRx=-S(t*5)*.35;P.kneeLx=Math.max(0,S(t*5))*.6;P.kneeRx=Math.max(0,-S(t*5))*.6;P.mouth=.8;break;}
  case 7:{const u=(t%1.3)/1.3,air=u<.45?S(u/.45*Math.PI):0,land=keys(u,[[0,0],[.45,0],[.5,1],[.75,0],[1,0]]);
    P.y=air*.45;P.py=-land*.12;P.sy=1-land*.12;P.sx=1+land*.08;P.kneeLx=P.kneeRx=land*1.2+air*.7;P.hipLx=P.hipRx=-land*.7-air*.4;
    P.shLz=1.2;P.shRz=-1.2;P.elLx=P.elRx=-2.0;P.shLx=P.shRx=-.3;P.fx=1+land*1.4;P.mouth=1;P.brow=1;break;}
  case 8:{P.ry=t*4;P.shLz=1.25;P.shRz=-1.25;P.elLx=P.elRx=-.1;P.y=A(S(t*4))*.08;P.mouth=.8;break;}
  case 9:{const y=(t%4)<1.2;P.shLx=-3.0;P.shRx=-3.0;P.shLz=.2;P.shRz=-.2;P.elLx=P.elRx=-.05;P.sz=S(t*1.4)*.22;P.sy=1.05;P.sx=.97;P.mouth=y?1:.3;P.brow=y?-1:0;break;}
  case 10:{const ph=t*16,s=S(ph),c=Math.cos(ph);P.hipLx=-s*.95;P.hipRx=s*.95;P.kneeLx=Math.max(0,c)*1.4+.2;P.kneeRx=Math.max(0,-c)*1.4+.2;
    P.shLx=s*1.0;P.elLx=-1.4;P.shRx=-s*1.0-.3;P.elRx=-1.4;P.py=A(c)*.06;P.sp=.2;P.mouth=.6;P.brow=1;break;}
  case 11:{const h=A(S(t*7));P.y=h*.25;P.kneeLx=P.kneeRx=(1-h)*.7;P.hipLx=P.hipRx=-(1-h)*.4;P.shLx=P.shRx=-2.6;P.shLz=.4;P.shRz=-.4;P.elLx=P.elRx=-.3;P.sy=1+h*.05;P.mouth=1;break;}
  case 12:{P.sz=S(t*1.1)*.08;P.shLx=-2.7;P.shLz=.9;P.elLx=-2.4;P.shRx=-.3;P.elRx=-.5;P.look=-.6;P.brow=-.3;P.mouth=.3;P.hipLx=-.15;P.kneeLx=.3;P.py=S(t*1.1)*.01;break;}
  case 13:{const u=(t%3)/3,k=keys(u,[[0,0],[.3,1],[.65,1],[.85,0],[1,0]]);P.shLx=P.shRx=-1.45+k*.0;P.shLz=.15+k*.9;P.shRz=-(.15+k*.9);P.elLx=P.elRx=-.25;P.sp=.2-k*.25;P.mouth=.5+k*.5;P.y=k*.05;break;}
  case 14:{const p=A(S(t*2.5));P.shLz=1.45;P.shRz=-1.45;P.shLx=P.shRx=-.1;P.elLx=P.elRx=-2.1-p*.25;P.sx=1+p*.05;P.sy=1-p*.02;P.fx=1+p*.8;P.brow=1;P.mouth=.6;P.hipLz=.15;P.hipRz=-.15;break;}
  case 15:{P.sz=S(t*18)*.12;P.ry=S(t*3)*.6;P.y=A(S(t*6))*.12;P.shLx=-2.8+S(t*9)*.6;P.shRx=-.5-S(t*9)*1.8;P.shLz=.6;P.shRz=-.6;P.elLx=-.3;P.elRx=-.6;
    P.hipLx=S(t*6)*.5;P.hipRx=-S(t*6)*.5;P.kneeLx=A(S(t*6))*.6;P.kneeRx=A(Math.cos(t*6))*.6;P.mouth=1;P.look=S(t*5);break;}
  }
  return P;
}

function fxTick(J,T,P){const u=J.body.userData;const k=(P&&P.fx)||1;
  if(u.fire)u.fire.forEach((f,i)=>{f.scale.y=(.8+Math.sin(T*14+i*1.7)*.25)*k;f.scale.x=f.scale.z=(.9+Math.sin(T*11+i)*.12)*(1+(k-1)*.4);});
  if(u.smoke)u.smoke.forEach((s,i)=>{const q=((T*.5+i/5)%1);s.position.y=u.top0+.55+q*.7;s.scale.setScalar(.6+q*1.2);s.material.opacity=.5*(1-q);s.position.x=Math.sin(T+i)*.08;});}
function blend(a,b,t){const o={};for(const k in a)o[k]=lerp(a[k],b[k],t);return o;}
function apply(J,P,t){
  J.root.position.y=P.y;J.pelvis.position.y=.53+P.py;J.pelvis.rotation.y=P.ry||0;
  J.spine.rotation.set(P.sp,P.sy2,P.sz);J.body.scale.set(P.sx,P.sy,P.sx);
  J.shL.rotation.set(P.shLx,0,P.shLz);J.elL.rotation.set(P.elLx,0,0);
  J.shR.rotation.set(P.shRx,P.shRy,P.shRz);J.elR.rotation.set(P.elRx,0,0);
  J.hipL.rotation.set(P.hipLx,0,P.hipLz);J.kneeL.rotation.set(P.kneeLx,0,0);J.footL.rotation.set(P.footLx-P.kneeLx*.4,0,0);
  J.hipR.rotation.set(P.hipRx,0,P.hipRz);J.kneeR.rotation.set(P.kneeRx,0,0);J.footR.rotation.set(P.footRx-P.kneeRx*.4,0,0);
  // face: blink, look, brows, mouth
  const bl=(t%3.6)<.12?1:0;
  J.eyes.forEach(({pupil,lid,brow,s})=>{lid.scale.y=lerp(lid.scale.y,bl?1.15:(P.brow<-.5?.45:.02),.5);pupil.position.x=P.look*.025;
    brow.position.y=.135+P.brow*.015;brow.rotation.z=Math.PI/2+s*(.12-P.brow*.25);});
  J.mouth.open.visible=P.mouth>.35;J.mouth.smile.visible=!J.mouth.open.visible;
  J.mouth.smile.rotation.z=P.mouth<-.3?0:Math.PI;J.mouth.smile.position.y=P.mouth<-.3?-.03:.03;
  J.mouth.open.scale.set(1,.6+Math.max(0,P.mouth)*.6,1);
  // racket swing motion blur hint
}

// swap the hat on one character (used for the player's own hat bought in the shop)
function setCostume(J,kind){if(J.costume&&J.costume.parent)J.costume.parent.remove(J.costume);J.costume=null;if(kind)addCostume(J,J.def,kind);}
export {setCostume,DEFS,buildChar,pose,blend,apply,fxTick,SIG_NAMES,M,mesh,grp,noiseTex,lerp,clamp};
