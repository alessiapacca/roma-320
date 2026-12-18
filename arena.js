// Flavian amphitheatre and the arch on the Via Triumphalis. Metres, y up.
import * as T from './three.module.js';
export function arena(g,ancient) {
 const tau=2*Math.PI, {sin,cos,sqrt}=Math, batches=new Map();
 let seed=320, rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pick=a=>a[Math.floor(rand()*a.length)];
 const stone=ancient?[0xe7d7b8,0xdacaac,0xe5d2af,0xe9dabd]:[0xb39b80,0xcab398,0xc8b091,0xcfb899,0xbca589],
 chalk=ancient?0xf4e8cf:0xd8c4a6, trim=ancient?0xe9deca:0xcbb999,
 inner=ancient?[0xba9d78,0xcbaf89,0xd5b994]:[0x92735e,0xa5856d,0xa17c61,0xb49174],
 brick=[0xb17b59,0x94664f,0x956f55,0xb88969,0xa4785f], recess=0x655143,
 bronze=ancient?0xb4883e:0x7c7155, wood=0x71533c, red=0x923d2e;
 let ox=0,oz=0,ux=1,uz=0;
 function at(x,z,a=0){ox=x;oz=z;ux=cos(a);uz=-sin(a)}
 function p(x,y,z){return [ox+ux*x-uz*z,y,oz+uz*x+ux*z]}
 function tri(c,a,b,d){
  if(!batches.has(c))batches.set(c,[]);
  batches.get(c).push(...a,...b,...d);
 }
 function q(c,a,b,d,e){tri(c,a,b,d);tri(c,a,d,e)}
 function box(c,x,y,z,w,h,d,open=0){
  let l=x-w/2,r=x+w/2,t=y+h,f=z+d/2,b=z-d/2;
  const A=p(l,y,f),B=p(r,y,f),C=p(r,t,f),D=p(l,t,f),E=p(l,y,b),F=p(r,y,b),G=p(r,t,b),H=p(l,t,b);
  q(c,A,B,C,D);q(c,F,E,H,G);
  if(!(open&1)){q(c,E,A,D,H);q(c,B,F,G,C)}
  if(!(open&2))q(c,D,C,G,H);if(!(open&4))q(c,E,F,B,A);
 }
 function turn(c,x,y,z,r,R,h,n=8,rz=1,caps=0){
  function v(i,t){let a=tau*i/n,s=t?R:r;return p(x+s*cos(a),y+t*h,z+s*rz*sin(a))}
  for(let i=0;i<n;i++){
   q(c,v(i,0),v(i,1),v(i+1,1),v(i+1,0));
   if(caps&1)tri(c,p(x,y+h,z),v(i+1,1),v(i,1));
   if(caps&2)tri(c,p(x,y,z),v(i,0),v(i+1,0));
  }
 }
 // Horseshoe vault and projecting voussoir band, front/back independent
 function arch(c,x,y,z,width,d,h,r,s,n,band=0,two=false){
  for(let k of [-1,1])box(c,x+k*(width/2+r)/2,y,z,width/2-r,h,d,4);
  for(let j=0;j<n;j++){
   function v(i,rad,off){return p(x+cos(i*Math.PI/n)*rad,y+s+sin(i*Math.PI/n)*rad,z+off)}
   const a=v(j,r,d/2),b=v(j+1,r,d/2),A=v(j,r,-d/2),B=v(j+1,r,-d/2);
   let l=p(x+cos(j*Math.PI/n)*r,y+h,z+d/2),m=p(x+cos((j+1)*Math.PI/n)*r,y+h,z+d/2),L=p(x+cos(j*Math.PI/n)*r,y+h,z-d/2),M=p(x+cos((j+1)*Math.PI/n)*r,y+h,z-d/2);
   q(c,b,a,l,m);q(c,A,B,M,L);q(c,a,b,B,A);q(c,m,l,L,M);
   if(band)for(let k of two?[1,-1]:[1]){
    const depth=k*(d/2+.14), C=v(j,r,depth),D=v(j+1,r,depth),E=v(j,r+band,depth),F=v(j+1,r+band,depth);
    const face=(c,a,b,d,e)=>k>0?q(c,a,b,d,e):q(c,e,d,b,a);
    face(pick(stone),C,E,F,D);face(trim,C,D,k>0?b:B,k>0?a:A);face(trim,F,E,v(j,r+band,k*d/2),v(j+1,r+band,k*d/2))
   }
  }
  if(band)for(let k of [-1,1])box(trim,x+k*(r+.29),y+s-.19,z,.74,.22,d+.43);
 }
 function statue(x,y,z,h,dacian=false){
  let c=pick([chalk,trim]),w=h*.132;
  box(trim,x,y,z,w*2.5,h*.08,w*2.2);
  turn(c,x,y+.08*h,z,w,w*.76,h*.49,6,.7);
  turn(c,x,y+.57*h,z,w*.76,w*1.12,h*.22,6,.67,1);
  turn(c,x,y+.79*h,z,w*.44,w*.6,h*.12,6,.9);
  turn(dacian?inner[1]:c,x,y+.91*h,z,w*.6,w*.2,h*.09,6,.9,1);
  if(dacian){
   for(let k of [-1,1])turn(c,x+k*w*.88,y+h*.5,z+.03,w*.31,w*.36,h*.255,6,1,3);
   box(c,x,y+.52*h,z+.66*w,w*1.84,h*.082,w*.54);
  }
 }
 function disk(c,x,y,z,r,thick,n=12){
  let v=(i,a)=>p(x+r*cos(tau*i/n),y+r*sin(tau*i/n),z+a);
  for(let i=0;i<n;i++){tri(c,p(x,y,z+thick),v(i,thick),v(i+1,thick));q(c,v(i,0),v(i+1,0),v(i+1,thick),v(i,thick))}
 }
 const a=tau/80;
 function bay(i,offset=0){
  let t=i*a,A=95-offset,B=78-offset,L=Math.hypot(A*sin(t),B*cos(t));
  at(A*cos(t)*cos(a/2),B*sin(t)*cos(a/2),Math.atan2(B*cos(t),A*sin(t)));
  return 2*L*sin(a/2)
 }
 function ring(c,r,y,R,Y,n=80,start=0,end=n){
  let f=(i,s,h)=>[(95-s)*cos(i*tau/n-a/2),h,(78-s)*sin(i*tau/n-a/2)];
  for(let i=start;i<end;i++)q(c,f(i,r,y),f(i,R,Y),f(i+1,R,Y),f(i+1,r,y))
 }
 const levels=[0,12.5,23.4,34.2,47.8];
 for(let i=0;i<80;i++){
  let whole=ancient||i>=41&&i<=73, tiers=whole?4:i>=38?i-37:i<3?3-i:0;
  if(i>=74&&!ancient)tiers=Math.max(0,77-i);
  let w=bay(i,1.47)+.14;
  if(tiers>0){
   const r=Math.min(2.19,w*.333);
   for(let j=0;j<Math.min(tiers,3);j++){
    let y=levels[j],h=levels[j+1]-y, spring=h-4.6;
    arch(pick(stone),0,y,0,w,2.8,h-.95,r,spring,9,.45);
    box(trim,0,y+h-1.01,0,w+.05,.7,3.48,1);
    box(chalk,0,y+h-.33,0,w+.12,.34,4.04,1);
    let x=-w*.489;
    box(trim,x,y,1.48,1.48,.78,1.39);
    turn(chalk,x,y+.77,1.54,.78,.69,.3,10,1,1);
    turn(pick(stone),x,y+1,1.47,.61,.52,h-3.11,10);
    turn(trim,x,y+h-2.12,1.47,.53,.79,.7,j?10:8);
    box(chalk,x,y+h-1.43,1.49,1.56,.42,1.52);
    if(j>0){
     box(trim,0,y,.95,r*2.16,1.09,.54);
     if(ancient)statue(0,y+1.08,.53,3.56)
     if(j===1)for(let k of [-1,1])disk(trim,x+k*.52,y+h-1.69,2.15,.23,.16,6);
     if(j===2)for(let k of [-1,0,1])turn(chalk,x+k*.41,y+h-2.05,1.96,.09,.22,.56,5)
    }
   }
   if(tiers===4){
    let y=levels[3];
    if(i%2){
      box(pick(stone),0,y,0,w,2.71,2.8,1);
      for(let k of [-1,1])box(pick(stone),k*(w+1.93)/4,y+2.71,0,(w-1.93)/2,3.03,2.8);
      box(pick(stone),0,y+5.74,0,w,6.45,2.8,1);
      box(trim,0,y+5.73,1.43,2.73,.29,.47)
    }else{
      box(pick(stone),0,y,0,w,12.2,2.8,1);
      if(ancient){disk(bronze,0,y+4.58,1.38,1.38,.21);disk(0xddba6c,0,y+4.58,1.6,.52,.15,9)}
    }
    box(trim,-w*.484,y,1.46,1.17,11.64,.53);
    box(chalk,-w*.484,y+11.54,1.47,1.71,.57,.93);
    box(trim,0,y+12,0,w+.13,.68,3.84,1);box(chalk,0,y+12.66,0,w+.22,.47,4.52,1);box(trim,0,y+13.08,0,w+.13,.56,3.26,1);
    for(let k=-1;k<=1;k++){
     box(trim,k*w*.328,y+8.85,1.85,.55,.75,1.01);
     if(ancient)turn(wood,k*w*.328,y+9.54,2.01,.128,.098,7.3,5)
    }
   }
  }
  // Inner ambulatory and exposed south wall
  w=bay(i,8.23)+.15;
  let count=whole?3:((i+2)%8===0?2:3);
  for(let j=0;j<count;j++){
   let y=levels[j],h=levels[j+1]-y;
   arch(pick(inner),0,y,0,w,2.3,h-.5,w*.308,h-4.17,7);
   box(pick(stone),0,y+h-.51,0,w+.14,.52,2.93,1);
   if(whole||tiers>j)box(inner[0],0,y+h-.66,3.23,w+.72,.64,4.28,1);
   if(!ancient&&!whole){
    for(let k of [-1,1])box(pick(inner),k*w*.408,y,1.15,w*.154,h-1,.6);
    if(j===count-1)for(let k=-1;k<2;k++)box(pick(inner),k*w*.32,y+h-.04,0,w*.32,rand()*1.63+.06,1.92)
   }
  }
  if(whole){
    box(pick(inner),0,34.2,0,w,ancient?9.4:3+rand()*5,2.13,1);
    if(ancient){box(trim,0,43.51,2.3,w+.75,.72,6.76,1);box(trim,0,44.23,0,w,.81,1,1)}
  }
  let t=bay(i,15.1);
  if(ancient) {
   box(inner[1],0,0,0,t+.24,32,2,1);
   box(pick(stone),0,32,0,t+.3,8.45,2,1);
   turn(chalk,0,35,-6,.44,.39,5.4,8);
   box(trim,0,40.27,-3.69,t+.33,.92,8,1);
  }else{
   let h=20+rand()*8;
   box(pick(inner),0,0,0,t+.1,h,1.84);
   box(pick(brick),0,0,-5,1.41,h-3,10);
   box(pick(inner),0,0,-13,1.14,h*.64,7);
   box(pick(brick),0,0,-21,1.24,5+rand()*5,10);
   box(pick(inner),0,0,-27,1.26,3+rand()*4,4)
  }
 }
 ring(inner[1],-1,.1,53,.1);
 ring(trim,53,4.35,53,.03); ring(trim,50.8,4.35,53,4.35);
 if(ancient){
  ring(0xd6b277,53,.13,77.99,.13);
  at(0,0);for(let i=0;i<80;i++)tri(0xd6b277,[0,.13,0],[(95-77.99)*cos((i+1)*a-a/2),.13,.01*sin((i+1)*a-a/2)],[(95-77.99)*cos(i*a-a/2),.13,.01*sin(i*a-a/2)]);
  let s=50.8,y=4.35;
  for(let i=0;i<51;i++){
   let d=[10,24,39].includes(i)?1.54:.628;
   ring(inner[1],s,y+.588,s,y);ring(i%4===2?trim:stone[1],s-d,y+.588,s,y+.588);
   s-=d;y+=.588;
  }
  ring(trim,8,y,s,y);
  for(let i=0;i<80;i++){
    for(let j=0;j<3;j++){
     if(!j&&i%2)continue;
     let r=[43.38,33.66,23.33][j],Y=[10.84,19.071,27.89][j];
     bay(i,r);box(recess,0,Y+.01,0,1.72,.046,1.97);
     for(let k of [-1,1])box(trim,k*.945,Y,0,.24,1.18,2.53);
     box(trim,0,Y,1.12,2.13,1.18,.3);
    }
  }
 }else{
  at(0,0);
  for(let i=-9;i<=9;i++){
    let z=i*2.56,L=41.65*sqrt(1-z*z/625);
    box(pick(brick),0,.12,z,L*2,.98+rand()*1.64,.59);
    for(let x=-L+2;x<L;x+=3.4){
     box(pick(inner),x,.1,z,.68,2.1+rand()*.78,.87);
     if(i%2&&Math.abs(i)>1)box(pick(brick),x,.1,z-1.25,.45,1.45,2.44)
    }
  }
  box(wood,0,3,0,82,.34,1.74);box(wood,-13,3,0,1.52,.32,46);
  for(let i=0;i<20;i++){
   ring(trim,50-i*.78,5+i*.58,50-i*.78,4.42+i*.58,80,51,60);
   ring(stone[3],49.22-i*.78,5+i*.58,50-i*.78,5+i*.58,80,51,60);
  }
 }
 // Arch of Constantine
 at(-65,99);
 arch(trim,0,0,0,10,6.88,13.44,3.25,8.17,21,.56,true);
 for(let k of [-1,1])arch(pick(stone),k*8.47,0,0,6.98,6.88,13.44,1.68,5.83,16,.45,true);
 for(let [h,w,b,d] of [[13.43,24.38,.33,7.4],[13.76,24.12,.7,7.19],[14.46,24.77,.46,7.67],[14.92,25.02,.23,7.93],[15.15,24.1,.39,7.24],[15.54,23.9,4.77,6.91],[20.3,24.61,.52,7.45],[20.8,24.92,.23,7.82]])box(h===15.54?stone[1]:trim,0,h,0,w,b,d);
 for(let side of [0,Math.PI]){
  at(-65,99,side);
  box(chalk,0,15.86,3.49,9.36,4.1,.21);
  box(stone[0],0,16.06,3.61,9.06,3.7,.08);
  for(let i=0;i<9;i++){
   let L=i===8?3.5:7.86;
   for(let j=-L/2;j<L/2-.12;j+=.13+rand()*.09)
    box(ancient?bronze:inner[1],j,19.32-i*.365,3.667,.098,.161,.033,7)
  }
  for(let k of [-1,1]){
   let x=k*8.47;
   box(trim,x,8.08,3.46,5.03,.27,.55);
   box(inner[1],x,8.34,3.48,4.94,1.06,.17);
   for(let j=-7;j<=7;j++){
    let t=x+.294*j;
    box(pick(stone),t,8.41,3.62,.247,.59+rand()*.14,.21);
    disk(trim,t,9.18,3.61,.129,.14,7)
   }
   box(chalk,x,9.41,3.51,5.08,.21,.47);
   for(let u of [-1,1]){
    let X=x+u*1.17;
    disk(trim,X,11.28,3.44,1.065,.23,20);
    disk(ancient?red:inner[1],X,11.28,3.68,.937,.07,20);
    for(let j=-1;j<=1;j++){
     let t=X+j*.443,h=j===0?1.22:.84;
     turn(pick(stone),t,10.74,3.79,.183,.13,h*.72,6,.65,1);
     disk(chalk,t,10.84+h*.72,3.82,.134,.071,7)
    }
    box(chalk,X,16.02,3.52,2.25,3.91,.2);
    box(inner[1],X,16.24,3.67,1.89,3.51,.17);
    for(let j=-1;j<=1;j++)statue(X+j*.563,16.38,3.78,j?2.22:2.91);
   }
   for(let X of [k*5.38,k*11.47]){
    box(trim,X,0,4.04,1.86,.47,1.87);
    box(stone[0],X,.47,4.04,1.61,2.4,1.59);
    box(chalk,X,2.87,4.04,1.88,.35,1.87);
    box(trim,X,3.22,4.18,1.46,.32,1.4);
    turn(chalk,X,3.54,4.19,.737,.59,.38,16,1,1);
    turn(ancient?0xd7b47a:0xc4ac80,X,3.92,4.19,.547,.45,8.24,16);
    turn(trim,X,12.16,4.19,.464,.79,.99,16);
    for(let j=0;j<10;j++)turn(chalk,X+.586*cos(j*tau/10),12.34,4.19+.586*sin(j*tau/10),.084,.178,.59,5,1,1);
    box(chalk,X,13.14,4.19,1.68,.34,1.68);
    box(trim,X,13.48,4.07,1.77,1.22,2.03);
    box(chalk,X,14.7,4.07,2.01,.48,2.18);
    box(trim,X,15.18,4.07,1.62,.87,1.92);
    statue(X,16.05,4.13,3.37,true)
   }
  }
 }
 for(let [c,verts] of batches){
  const mesh=new T.BufferGeometry();
  mesh.setAttribute('position',new T.Float32BufferAttribute(verts,3));mesh.computeVertexNormals();
  let N=mesh.attributes.normal.array,uv=[];
  for(let i=0;i<verts.length;i+=3){
   let x=Math.abs(N[i]),y=Math.abs(N[i+1]),z=Math.abs(N[i+2]);
   uv.push((x>z?verts[i+2]:verts[i])*.32,(y>Math.max(x,z)?(x>z?verts[i]:verts[i+2]):verts[i+1])*.32)
  }
  mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  let mat=new T.MeshStandardMaterial({color:c,roughness:c===bronze?.43:.87,metalness:c===bronze?.44:0});
  const item=new T.Mesh(mesh,mat);
  item.name='Amphitheatrum Flavium '+c.toString(16);item.castShadow=item.receiveShadow=true;g.add(item)
 }
}
