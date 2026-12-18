import * as T from './three.module.js';
export function people(g,ancient){
 let seed=ancient?320:2026;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const pick=a=>a[Math.floor(random()*a.length)],tau=2*Math.PI;
 const path=[[-120,65],[-298,45],[-435,-85],[-565,-130]].map(([x,z])=>new T.Vector3(x,0,z));
 const route=new T.CatmullRomCurve3(path,false),length=route.getLength();
 const skin=[0xc68a63,0xdeaa81,0x925d40,0x714432,0xd8a381,0xbc7b55],hair=[0x241a16,0x432c23,0x754c30,0x39261f,0x645045,0x342c25,0xada497];
 const linen=[0xe4d8be,0xceb991,0xf3e4c7,0xd1c19f,0xc5a97c,0xc8ad8d,0xb0a58a,0x916e52,0xdbc497,0xe1d1b1];
 const dye=[0x843729,0xad4d35,0x987338,0x9a6b45,0x52656b,0x5a6551,0x7e4951,0x994435];
 const jacket=[0x332e30,0x2f3c52,0x222226,0x434442,0xf5f3ec,0x485264,0xcbb69c,0x9c3435,0xba8836,0x687866,0x22242b,0x6e6b69,0x406c87,0xbbb9af];
 const groups=[],people=[];
 const meshTypes=[new T.IcosahedronGeometry(1,0),new T.CylinderGeometry(.81,1,1,7),new T.BoxGeometry(1,1,1),new T.SphereGeometry(1,8,6)];
 for(let i=0;i<4;i++)groups.push([]);
 const v=new T.Vector3(),w=new T.Vector3(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),matrix=new T.Matrix4();
 for(let i=0;i<86;i++){
  let circle=i<37,phase=random()*tau,dir=random()<.5?-1:1, speed=.83+random()*.65, size=.89+random()*.18, woman=random()<.44, long=ancient&&(woman||random()<.23);
  let lane=dir*(.22+random()*(circle?4:2.29));
  let start=circle?(i+random()*.84)/37:.075+.85*(i-37+random()*.84)/49;
  let body=new T.Matrix4(), parts=[];
  function part(type,c,x,y,z,a,b,d,angle=0,roll=0,joint=0){
   let obj={index:groups[type].length,c,type,joint,body,local:new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(angle,0,roll)),new T.Vector3(a,b,d))};
   groups[type].push(obj);parts.push(obj);
  }
  const flesh=pick(skin),locks=pick(hair),cloth=ancient?pick(random()<.75?linen:dye):pick(jacket), leg=ancient?flesh:pick([0x314560,0x2e3136,0x62524a,0x363d50,0x232528,0x556576]),accent=pick(ancient?dye:jacket),shoe=ancient?0x513322:pick([0xe7e3d8,0x292829,0x574336]),broad=woman?.173:.196;
  part(1,cloth,0,1.163,0,broad,.52,.141);
  part(3,cloth,0,1.363,0,broad*1.12,.118,.144);
  part(1,flesh,0,1.492,0,.07,.14,.068);
  part(3,flesh,0,1.616,.019,.107,.143,.113);
  part(0,flesh,0,1.602,.132,.026,.037,.035);
  part(3,locks,0,1.688,-.006,.116,.093,.13);
  part(3,locks,0,1.622,-.066,.107,.103,.066);
  if(woman)part(3,locks,0,ancient?1.658:1.527,-.118,.088,ancient?.092:.188,.081);
  else if(random()<.3)part(0,locks,0,1.536,.084,.082,.079,.066);
  if(ancient){
   let h=long?.98:.48;
   part(1,cloth,0,1.052-h/2,0,long?.276:.228,h,.203);
   part(1,accent,0,1.073,0,.176,.064,.128);
   part(1,accent,0,1.077-h,0,long?.279:.231,.045,.207);
   if(random()<.59){
    part(3,accent,.018,1.332,-.003,.24,.093,.181,0,.43);
    part(1,accent,.036,1.014,-.153,.193,.837,.076,.11);
    part(0,0xc8a05b,.161,1.39,.114,.033,.033,.023)
   }
  }else{
   part(1,leg,0,.909,0,.176,.171,.137);
   if(random()<.33){
    part(2,accent,0,1.188,-.181,.299,.374,.179);
    part(3,accent,0,1.335,-.181,.161,.09,.101);
    for(let k of [-1,1])part(2,0x333339,.122*k,1.306,.105,.038,.277,.043,-.14)
   }
   if(random()<.18){
    part(3,accent,0,1.726,0,.124,.074,.134);
    part(2,accent,0,1.706,.133,.176,.017,.124)
   }
  }
  // Local limb coordinates relative to shoulder, hip and knee pivots
  for(let k of [1,-1]){
   let hip=k,knee=k*2,arm=k*3;
   part(1,leg,0,-.196,0,.077,.427,.089,0,0,hip);
   part(3,leg,0,-.014,0,.072,.081,.07,0,0,knee);
   part(1,leg,0,-.206,0,.051,.391,.063,Math.PI,0,knee);
   part(3,shoe,0,-.398,.055,.063,ancient?.034:.055,.131,0,0,knee);
   if(ancient)part(1,shoe,0,-.334,0,.059,.036,.057,0,0,knee);
   part(1,cloth,0,-.105,0,.081,.235,.083,0,0,arm);
   part(1,ancient?flesh:cloth,0,-.263,0,.051,.16,.046,0,0,arm);
   part(1,ancient?flesh:cloth,0,-.443,.044,.046,.248,.046,-.376,0,arm);
   part(3,flesh,0,-.595,.111,.043,.071,.043,-.41,0,arm)
  }
  const bones={0:body};for(let j=-3;j<=3;j++)if(j)bones[j]=new T.Matrix4();
  for(let p of parts)p.body=bones[p.joint];
  people.push({body,bones,circle,phase,dir,speed,size,lane,start,broad});
 }
 for(let i=0;i<4;i++){
  const arr=groups[i];if(!arr.length)continue;const geometry=meshTypes[i],mesh=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({roughness:.86}),arr.length);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
  mesh.castShadow=mesh.receiveShadow=true;mesh.name='Passersby '+i;
  for(let p of arr)mesh.setColorAt(p.index,new T.Color(p.c));
  arr.mesh=mesh;g.add(mesh)
 }
 function update(t){
  for(let h of people){
   let {body,bones,circle,phase,dir,speed,size,lane,start,broad}=h;
   let x,z,heading,dist=t*speed,walk=phase+dist*tau/(1.34*size);
   if(circle){
    let angle=(start+dir*dist/608)*tau;
    x=(105+lane)*Math.cos(angle);z=(88+lane)*Math.sin(angle);
    heading=Math.atan2(-105*dir*Math.sin(angle),88*dir*Math.cos(angle));
   }else{
    let u=(start+dir*dist/length+100)%1;
    route.getPointAt(u,v);route.getTangentAt(u,w);
    x=v.x+w.z*lane;z=v.z-w.x*lane;heading=Math.atan2(w.x*dir,w.z*dir)
   }
   let stride=Math.sin(walk);
   body.compose(v.set(x,.12-.029*size*Math.cos(2*walk),z),q.setFromAxisAngle(up,heading),w.setScalar(size));
   for(let k of [-1,1]){
    bones[k].makeRotationX(.39*k*stride-.078).setPosition(k*.091,.87,0).premultiply(body);
    bones[2*k].makeRotationX(.092+.496*Math.max(0,k*Math.cos(walk))).setPosition(0,-.421,0).premultiply(bones[k]);
    bones[k*3].makeRotationX(-.32*k*stride).setPosition(k*broad,1.386,0).premultiply(body)
   }
  }
  for(let arr of groups){if(!arr.length)continue;for(let p of arr)arr.mesh.setMatrixAt(p.index,matrix.multiplyMatrices(p.body,p.local));arr.mesh.instanceMatrix.needsUpdate=true}
 }
 update(0);return update;
}
