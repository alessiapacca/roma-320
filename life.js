import * as T from './three.module.js';
// Streets framing the monuments, indicative massing rather than cadastral data.
export function life(g,ancient){
 let seed=6803,R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(R()*a.length)];
 const {sin,cos,PI}=Math, wall=[0xe4c69f,0xe0b587,0xb47859,0xcb956a,0xd2a77e,0xe3c7a4],tile=[0xa05032,0xbb613c,0x97462e],wood=[0x63452e,0x485444,0x743e2b],ash=0xecd8b2,dark=0x382c25,um=0x533a2c;
 let X=0,Z=0,A=0,buf=new Map();
 function base(x,z,a){X=x;Z=z;A=a}
 function P(x,y,z){return [X+x*cos(A)+z*sin(A),y,Z-x*sin(A)+z*cos(A)]}
 function face(c,...v){if(!buf.has(c))buf.set(c,[]);for(let i=1;i<v.length-1;i++)buf.get(c).push(...v[0],...v[i],...v[i+1])}
 function plane(c,x,y,z,w,h,k=1){
  face(c,P(x-w*k/2,y,z),P(x+w*k/2,y,z),P(x+w*k/2,y+h,z),P(x-w*k/2,y+h,z))
 }
 function block(c,x,y,z,w,h,d){
  let a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,t=y+h;
  plane(c,x,y,r,w,h);plane(c,x,y,l,w,h,-1);
  face(c,P(a,y,l),P(a,y,r),P(a,t,r),P(a,t,l));face(c,P(b,y,r),P(b,y,l),P(b,t,l),P(b,t,r));
  face(c,P(a,t,r),P(b,t,r),P(b,t,l),P(a,t,l));face(c,P(a,y,l),P(b,y,l),P(b,y,r),P(a,y,r))
 }
 function house(x,z,angle,w,d,hero){
  base(x,z,angle);
  let N=pick(ancient?[1,2,2,3]:[2,3,3,4]),H=4.4+N*3.22,W=w/2,D=d/2,J=d*.168,c=pick(wall),sh=pick(wood),roof=pick(tile);
  block(c,0,-.2,0,w,H+.2,d);block(ash,0,H-.31,0,w+.61,.4,d+.61);
  block(roof,0,H+J-.04,0,w+.83,.28,.42);
  block(0xc1a985,0,-.22,0,w+.52,.29,d+2.73);
  for(let k of [1,-1]){
   face(c,P(k*W,H,k*D),P(k*W,H,-k*D),P(k*W,H+J,0));
   face(roof,P(-k*(W+.48),H+.04,k*(D+.46)),P(k*(W+.48),H+.04,k*(D+.46)),P(k*(W+.48),H+J,0),P(-k*(W+.48),H+J,0));
   let n=Math.floor(w/3.53),F=k*(D+.031);
   plane(ash,0,3.72,F,w,.24,k);
   for(let j=0;j<n;j++){
    let u=(j-(n-1)*.5)*w/n;
    plane(j%3?dark:um,u,.09,F,2.31,3.13,k);
    plane(sh,u,3.22,F,2.75,.26,k);
    for(let f=0;f<N;f++){
     let y=4.76+f*3.22;
     plane(dark,u,y,F,1.37,1.97,k);
     plane(ash,u,y-.15,F,1.76,.17,k);
     if(ancient===false||R()<.79){
      let q=R()>.81?-.31:.314;
      for(let s of [1,-1])plane(sh,u+s*(.687+q),y,F+k*.023,.61,1.97,k)
     }
    }
   }
   if(hero||R()<.29){
    let BW=w*.58;
    block(um,0,4.06,k*(D+.55),BW,.21,1.28);
    block(sh,0,5.14,k*(D+1.1),BW,.14,.14);
    for(let j=0;j<=8;j++)plane(sh,(j/8-.5)*BW,4.28,k*(D+1.1),.125,.87,k);
    let tint=pick([0xcda368,0x96402b,0xe9d7af,0x627367]),fw=w/n;
    for(let j=0;j<n;j+=2){
     let u=(j-(n-1)*.5)*fw,ow=fw*.485;
     face(tint,P(u-k*ow,2.6,k*(D+2.44)),P(u+k*ow,2.6,k*(D+2.44)),P(u+k*ow,3.43,F),P(u-k*ow,3.43,F));
     plane(tint,u,2.32,k*(D+2.44),2*ow,.28,k);
     block(sh,u,.08,k*(D+.8),fw*.71,.96,.85);
     for(let s of [-1,1])block(um,u+s*(ow-.11),.02,k*(D+2.33),.096,2.6,.096)
    }
   }
   for(let u of [-1,0,1])for(let i=0;i<N;i++){
    let m=u*D*.59;
    face(dark,P(k*(W+.04),4.76+i*3.22,m+k*.66),P(k*(W+.04),4.76+i*3.22,m-k*.66),P(k*(W+.04),6.68+i*3.22,m-k*.66),P(k*(W+.04),6.68+i*3.22,m+k*.66))
   }
  }
 }
 function street(l,r,z,turn=0,hero=false){
  let x=l;
  while(r-x>=14){
   let w=Math.min(r-x,15+R()*10),d=12+R()*5;
   let angle=turn===1?-PI/2:turn===2?PI:0;
   if(turn===1)house(z,x+w*.5,angle,w,d,hero);
   else house(x+w*.5,z+R()*1.8,angle,w,d,hero);
   x+=w+(R()<.69?1.42:5.3);
  }
 }
 street(-293,145,-159,0,true);street(-282,145,-192);street(-131,138,-225);
 street(-254,-105,98,2,true);street(-255,-97,138,2,true);street(-253,-100,175,2);
 street(-31,140,133,2,true);street(-36,137,168,2);
 street(-199,-142,161,1);street(-109,185,161,1,true);
 street(-698,-653,-212);street(-699,-650,-180);street(-697,-650,-69,2);
 const leaf=new T.IcosahedronGeometry(.5,0),trunk=new T.CylinderGeometry(.29,.48,1,6,1,true);
 function branch(geo,c,x,y,z,w,h,d,angle,slope){
   let v=new T.Vector3(),m=new T.Matrix4().makeRotationFromEuler(new T.Euler(0,angle,slope,'YXZ')).scale(new T.Vector3(w,h,d)).setPosition(x,y,z);
   const positions=geo.attributes.position,idx=geo.index;
   if(!buf.has(c))buf.set(c,[]);
   let data=buf.get(c);
   for(let j=0;j<(idx?idx.count:positions.count);j++){v.fromBufferAttribute(positions,idx?idx.getX(j):j).applyMatrix4(m);data.push(v.x,v.y,v.z)}
 }
 function pine(x,z){
  const S=.69+R()*.66,H=S*11.7;
  branch(trunk,um,x,H/2-.22,z,S,H,S,0,.018);
  for(let i=0;i<6;i++){
   let a=i*PI/3+R()*.45,r=(2.54+R()*1.13)*S,y=H+S*R()*1.2;
   const h=y-H*.74;
   branch(trunk,um,x+cos(a)*r*.5,y-h/2,z-sin(a)*r*.5,.36*S,Math.hypot(r,h),.36*S,a,-Math.atan2(r,h));
   branch(leaf,pick([0x435124,0x4a562d,0x576334]),x+r*cos(a),y,z-r*sin(a),6.8*S,4.5*S,6.6*S,a,0)
  }
  branch(leaf,0x576334,x,H+1.91*S,z,8.1*S,3.8*S,7.2*S,0,0)
 }
 for(let i=0;i<21;i++)pine(-272+i*20+R()*7,-142+R()*2);
 for(let i=0;i<9;i++)pine(-246+i*17+R()*3,82+R()*2);
 for(let i=0;i<10;i++)pine(-28+i*17+R()*3,116+R()*2);
 for(let i=0;i<7;i++)pine(-86,114+i*12);
 leaf.dispose();trunk.dispose();
 for(let [color,data] of buf){
  let geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(data,3));geometry.computeVertexNormals();
  let N=geometry.attributes.normal.array,uv=[];
  for(let i=0;i<data.length;i+=3){let x=Math.abs(N[i]),y=Math.abs(N[i+1]),z=Math.abs(N[i+2]);uv.push((x>z?data[i+2]:data[i])*.3,(y>x&&y>z?(x>z?data[i]:data[i+2]):data[i+1])*.3)}
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  let mat=new T.MeshStandardMaterial({color,roughness:.91});mat.name=tile.includes(color)?'tegulae':'Vicus';
  let mesh=new T.Mesh(geometry,mat);mesh.name=mat.name;mesh.castShadow=mesh.receiveShadow=true;g.add(mesh)
 }
}
