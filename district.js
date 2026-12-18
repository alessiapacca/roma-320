import {life} from "./life.js";
import * as T from './three.module.js';
import {arena} from './arena.js';
import {forum} from './forum.js';
export const path=[[-69,156],[-65,99],[-120,65],[-298,45],[-435,-85],[-565,-130],[-661,-115]];
export function district(ancient){
 const g=new T.Group();g.name=ancient?'Constantinian Rome':'Ruins';
 arena(g,ancient);forum(g,ancient);life(g,ancient);
 const PI=Math.PI, {cos,sin,hypot}=Math;
 let seed=832,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=l=>l[Math.floor(rand()*l.length)];
 const groups=new Map(), cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.34,.5,1,7),leaf=new T.IcosahedronGeometry(.5,0),cone=new T.ConeGeometry(.58,1,9);
 const o=new T.Object3D();
 function add(x,y,z,w,h,d,color,geo=cube,r=0,name=''){
  const k=color+':'+geo.id+':'+name;
  if(!groups.has(k))groups.set(k,{color,geo,name,data:[]});
  o.position.set(x,y,z);o.rotation.set(0,r,0);o.scale.set(w,h,d);o.updateMatrix();groups.get(k).data.push(o.matrix.clone());
 }
 const stone=0xe6d6bb,earth=0xa8a178;
 add(-220,-1.12,0,4400,2,4400,earth,cube,0,'meadow');
 add(0,-.115,0,275,.21,223,stone,cube,0,'plaza');
 add(-543,-.08,-117,238,.21,72,stone,cube,0,'plaza');
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[a,b]=path[i],r=Math.atan2(a-x,b-z),l=hypot(a-x,b-z);
  add((x+a)/2,.029+i*.001,(z+b)/2,14,.085,l+5,0xb4aba0,cube,r,'sacra');
  for(let j of [-1,1])add((x+a)/2+7*j*cos(r),.047+i*.001,(z+b)/2-7*j*sin(r),.54,.15,l+.1,stone,cube,r);
 }
 // Raised walk to the palace
 add(-405,-.04,27,18,.12,57,stone,cube,0,'plaza');
 const walls=ancient?[0xb98160,0xd7b88e,0xdfb68b,0xc89d79,0xcca285]:[0xdebb8b,0xc88667,0xe1bb96,0xd4a462,0xc08d70];
 for(let ix=-20;ix<=10;ix++)for(let iz=-12;iz<=12;iz++){
  const x=ix*48+rand()*8,z=iz*46+rand()*6;
  if(x>-710&&x<180&&z>-263&&z<218||x<-240&&x>-580&&z>=215&&z<325)continue;
  const h=6+rand()*13+(ancient?0:3),w=18+rand()*23,d=17+rand()*20;
  add(x,h/2-.18,z,w,h,d,pick(walls));
  add(x,h+.07,z,w+1,.6,d+1,0x984e32);
  if(ancient||rand()<.51)for(let side of [-1,1]){
   add(x,h+1.65,z+side*d/4,w+.9,.7,Math.hypot(d/2,3.3),0xb0613e,cube,0,'roof'+side)
  }
  if(x>-810&&x<290&&Math.abs(z)<405){
   for(let side of [-1,1])for(let k=-2;k<=2;k++)for(let m=h-2.3;m>1;m-=3.8)add(x+k*w/5,m,z+side*d/2,1.4,2,.15,0x534137);
   add(x+w*.29,h+2,z,1.8,4,1.8,0xceac84)
  }
 }
 for(let i=0;i<65;i++){
  const a=i*.097, R=1100+rand()*620;
  add(R*cos(a)-200,0,R*sin(a),690+rand()*660,38+rand()*150,780,0x7b866e,leaf,a)
 }
 function tree(x,z,s){
  let green=pick([0x475327,0x556029,0x334821,0x6c7335]);
  if(rand()<.4){
   add(x,5*s,z,1.9*s,11*s,1.9*s,green,cone);
   add(x,4*s,z,2.2*s,7*s,2.2*s,green,leaf);return
  }
  add(x,4.1*s,z,.65*s,8.4*s,.65*s,0x59402e,cyl);
  for(let j=0;j<10;j++){
   const r=rand()*6.28,dx=cos(r)*rand()*3,dz=sin(r)*rand()*3;
   add(x+dx*s,(8.7+rand()*1.7)*s,z+dz*s,(3+rand()*3)*s,(2+rand()*2)*s,4.9*s,green,leaf,r)
  }
 }
 for(let i=0;i<390;i++){
  let x=rand()*1000-762,z=rand()*530-260;
  if(Math.abs(z)<210&&x>-710&&x<145)continue;
  tree(x,z,.7+rand()*.94)
 }
 for(let i=0;i<23;i++){
  tree(-133-i*6.6,22+rand()*2,.64+rand()*.5);
  tree(-150-i*19,73+rand()*5,.65+rand()*.55);
  if(!ancient)tree(-140-i*12,-185-rand()*25,.85+rand()*.5)
 }
 for(let i=0;i<21;i++)tree(141+rand()*8,i*11-117,1.05+rand()*.26);
 for(let i=0;i<13;i++)tree(-143-i*13,-110-rand()*28,.8+rand()*.6);
 if(ancient){
  // Awning stalls near the Forum
  for(let j=0;j<9;j++){
   const x=-469-15*j,z=-143;
   for(let u of [-3,3])for(let v of [-1.8,1.8])add(x+u,1.47,z+v,.11,2.94,.11,0x6b432a);
   add(x,.63,z+1,6,1.15,1.15,0x915031);
   for(let n=0;n<8;n++)add(x-2.8+n*.8,3,z,.81,.14,4.5,n%2?0xf8dcad:0xa04028);
   for(let n=0;n<13;n++)add(x+rand()*5-2.5,1.36,z+1,.4,.4,.43,pick([0x964c29,0xa57a4a,0x822e21]),cyl)
  }
 }else{
  add(0,-.06,-126,410,.17,19,0x49454a);
  for(let i=0;i<18;i++){
   let x=rand()*360-180,z=-126+pick([-3,3]);
   add(x,.68,z,4.2,.77,1.8,pick([0x8a3128,0xd9d9da,0x393e42]));
   add(x,1.24,z,2.55,.58,1.66,0x344455);
   for(let j of [-1,1])for(let k of [-1,1])add(x+j*1.35,.39,z+k*.78,.78,.78,.44,0x17191b,leaf)
  }
 }
 for(let {color,geo,name,data} of groups.values()){
  const mat=new T.MeshStandardMaterial({color,roughness:.89});mat.name=name||'Quartiere';
  const m=new T.InstancedMesh(geo,mat,data.length);m.name=mat.name;
  data.forEach((M,i)=>{if(name.startsWith('roof')){M.decompose(o.position,o.quaternion,o.scale);o.rotation.x=name==='roof1'?.2:-.2;o.updateMatrix();M=o.matrix}m.setMatrixAt(i,M)});g.add(m)
 }
 g.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;}});
 return g
}
