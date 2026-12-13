// Sport equipment for the 3D characters: tennis racket and table tennis bat.
import * as THREE from 'three';
function part(g,geo,mat,p,r,s){const m=new THREE.Mesh(geo,mat);if(p)m.position.set(...p);if(r)m.rotation.set(...r);if(s)m.scale.set(...s);m.castShadow=true;g.add(m);return m;}
let strTex=null;
function strings(){if(strTex)return strTex;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.strokeStyle='rgba(240,240,220,.95)';x.lineWidth=2.4;
  for(let i=0;i<=128;i+=9){x.beginPath();x.moveTo(i,0);x.lineTo(i,128);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(128,i);x.stroke();}
  strTex=new THREE.CanvasTexture(c);return strTex;}
// Tennis racket: thick grip, open V throat, big oval head with dense strings
export function buildTennisRacket(hand,color='#1f5fbf'){
  const g=new THREE.Group();g.position.set(0,-.02,.02);g.rotation.set(-.2,0,0);hand.add(g);
  const fr=new THREE.MeshStandardMaterial({color,metalness:.25,roughness:.35});
  part(g,new THREE.CylinderGeometry(.032,.036,.2,8),new THREE.MeshStandardMaterial({color:'#f4f4f4',roughness:.9}),[0,-.05,0]);
  part(g,new THREE.CylinderGeometry(.038,.038,.025,8),new THREE.MeshStandardMaterial({color:'#222',roughness:.6}),[0,.055,0]);
  part(g,new THREE.CylinderGeometry(.02,.03,.08,10),fr,[0,-.19,0]);
  const head=new THREE.Group();head.position.set(0,-.48,0);head.rotation.y=Math.PI/4;g.add(head);
  for(const s of[-1,1])part(head,new THREE.CylinderGeometry(.015,.015,.17,8),fr,[0,.2,s*.055],[s*.42,0,0]);
  part(head,new THREE.TorusGeometry(.165,.022,12,44),fr,[0,0,0],[0,Math.PI/2,0],[1,1.28,1]);
  const s=new THREE.Mesh(new THREE.CircleGeometry(.16,36),new THREE.MeshStandardMaterial({map:strings(),transparent:true,side:THREE.DoubleSide,roughness:.4}));
  s.rotation.y=Math.PI/2;s.scale.set(1,1.28,1);head.add(s);
  return g;}
// Table tennis bat: short wooden handle, round red / black rubber face
export function buildPaddle(hand){
  const g=new THREE.Group();g.position.set(0,-.02,.02);g.rotation.set(-.2,0,0);hand.add(g);
  part(g,new THREE.BoxGeometry(.05,.13,.035),new THREE.MeshStandardMaterial({color:'#b07a40',roughness:.6}),[0,-.06,0]);
  const face=part(g,new THREE.CylinderGeometry(.11,.11,.018,28),[new THREE.MeshStandardMaterial({color:'#b07a40'}),new THREE.MeshStandardMaterial({color:'#d62f22',roughness:.7}),new THREE.MeshStandardMaterial({color:'#111',roughness:.7})],[0,-.22,0],[0,Math.PI/4,Math.PI/2],[1,1,1.1]);
  return g;}
