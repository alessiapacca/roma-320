import * as T from './three.module.js'
// Architectural interpretation in metres. Sources: Parco archeologico del Colosseo,
// Arch of Titus, Temple of Venus and Roma, Basilica of Maxentius and Palatium itinerary.
export function forum(g, ancient) {
 const A=ancient, pi=Math.PI, tau=pi*2, {sin,cos}=Math
 let seed=320
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const mats={},cache={},batches=new Map()
 const mat=(name,color,roughness=.87,metalness=0)=>{
  const m=new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide})
  m.name=name;mats[name]=m;return m
 }
 const white=mat('Luna marble',A?0xf4e6cc:0xd3bfa1), trav=mat('Travertine',A?0xd9be95:0xb9a486),
 ash=mat('Grey granite',A?0xa29b91:0x918778), brick=mat('Roman brick',A?0xb96e49:0x9b5941),
 red=mat('Terracotta roof',0x9b432a),tile=mat('Roof tegula',0xcc7042), rust=mat('Weathered brick',0x764737),
 gold=mat('Gilded bronze',0xd2993f,.45,.62), green=mat('Verdigris bronze',0x47685c,.56,.42),
 por=mat('Porphyry',0x843833), yellow=mat('Numidian marble',0xcf9854), black=mat('Basalt',0x494441),
 wood=mat('Cypress wood',0x56301d),blue=mat('Egyptian blue',0x265262),tufa=mat('Tufa',0x94705a),
 dark=mat('Shadowed recess',0x352929), turf=mat('Grass',0x83854c),water=mat('Pool mosaic',0x487672,.29)
 const cube=new T.BoxGeometry(1,1,1)
 function drum(n=10,t=1,b=1){
  const k=[n,t,b].join('_')
  return cache[k]??=new T.CylinderGeometry(t,b,1,n,1,n===9||n===10||n===16&&t!==1)
 }
 const shapes={}
 // A prism with a convex upright silhouette, or an arch spandrel.
 function prism(p){
  const key=p.join(',')
  if(shapes[key])return shapes[key]
  const s=new T.Shape(p.map(([x,y])=>new T.Vector2(x,y)))
  return shapes[key]=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false}).translate(0,0,-.5)
 }
 let origin=new T.Matrix4(), precinct
 function at(name,x,z,y=0,r=0){
  flush()
  precinct=new T.Group();precinct.name=name;g.add(precinct)
  origin.makeRotationY(r).setPosition(x,y,z)
 }
 function flush(){
  for(const {geo,m,matrices} of batches.values()){
   const mesh=new T.InstancedMesh(geo,m,matrices.length)
   mesh.name=precinct.name+' · '+m.name
   matrices.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix))
   mesh.castShadow=mesh.receiveShadow=true
   precinct.add(mesh)
  }
  batches.clear()
 }
 function part(geo,m,x,y,z,w,h,d,ry=0,rz=0,rx=0){
  const key=geo.id+'_'+m.id
  if(!batches.has(key))batches.set(key,{geo,m,matrices:[]})
  const matrix=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
  matrix.scale(new T.Vector3(w,h,d)).setPosition(x,y,z).premultiply(origin)
  batches.get(key).matrices.push(matrix)
 }
 const box=(m,...args)=>part(cube,m,...args)
 function cyl(m,x,y,z,r,h,n=11,t=1,theta=0){part(drum(n,t),m,x,y,z,r,h,r,theta)}
 function column(x,z,y,h,m=white,detail=false,r=h*.058){
  const f=(mat,base,height,w)=>box(mat,x,y+(base+height*.5)*h,z,w*r,height*h,w*r)
  f(trav,0,.045,2.88)
  cyl(white,x,y+.071*h,z,r*1.32,.052*h,7)
  cyl(m,x,y+.492*h,z,r,.79*h,detail?16:9,.86)
  cyl(white,x,y+.918*h,z,r*.97,h*.084,10,1.42)
  f(white,.96,.04,2.88)
  if(detail){
   for(const a of [.11,.872,.95])cyl(a===.95&&A?gold:white,x,y+a*h,z,r*(a===.11?1.13:1.03),.019*h,12)
   for(let k=0;k<8;k++){
    const a=k*pi/4
    box(white,x+r*sin(a),y+.917*h,z+r*cos(a),r*.49,h*.072,r*.33,a,0,.24)
   }
  }
 }
 function steps(x,z,y,width,count,d,h,axis=0){
  for(let i=0;i<count;i++){
   const dist=(i+.5)*d
   box(white,x+dist*sin(axis),y+(count-i)*h/2,z+dist*cos(axis),width,(count-i)*h,d+.006,axis)
  }
 }
 // Inlaid tympana, carved Victories and a gilt solar clipeus.
 // These relief compositions are conjectural, not surviving carvings.
 const oval=new T.IcosahedronGeometry(1,0)
 function relief(m,x,y,z,w,h,d,r=0){part(oval,m,x,y,z,w,h,d,0,r)}
 function statue(x,y,z,h,dir,wings=false){
  function a(m,u,v,w,b,d,r=0,l=0){
   relief(m,x+dir*u*h,y+h*v,z+l*h,w*h,b*h,d*h,r*dir)
  }
  // An asymmetric fall of the himation, gathered at the left hip.
  part(drum(8,.54),white,x,y+.31*h,z,.188*h,.57*h,.114*h,0,-dir*.102)
  for(let k=-2;k<=2;k++)a(white,k*.05,.307,.023,.29,.021,.13-k*.09,.086)
  a(white,.009,.679,.15,.203,.112,.16)
  a(trav,.003,.665,.043,.174,.038,-.67,.088)
  a(white,-.015,.894,.08,.102,.087,-.12,.03)
  a(trav,-.028,.939,.089,.07,.093)
  a(white,.144,.675,.048,.134,.059,.36)
  a(white,.23,.649,.047,.123,.052,-.7)
  a(white,-.161,.733,.053,.133,.055,-1.04)
  a(white,-.245,.874,.044,.12,.042,-.22)
  if(wings)for(let k=0;k<6;k++)a(k%2?trav:white,.304+k*.013,.794-k*.055,.269,.065,.045,.43-k*.092,-.036)
 }
 function fronton(x,y,z,w,h,side,rich){
  const old=origin
  origin=old.clone().multiply(new T.Matrix4().makeRotationY(side<0?pi:0).setPosition(x,y,z))
  const s=w/2
  part(prism([[-.5,0],[.5,0],[0,1]]),rich?blue:por,0,h*.049,.093,w*.939,h*.905,.162)
  for(const i of [-1,1]){
   const a=-i*Math.atan2(h,s)
   box(white,i*s*.5,h*.5,.22,Math.hypot(s,h),h*.079,.58,0,a)
   box(gold,i*s*.5,h*.462,.262,Math.hypot(s,h)*.93,h*.024,.16,0,a)
   if(rich)statue(i*s*.236,h*.081,h*.041,h*.595,i,true)
   for(let j=0;j<6;j++){
    const t=j/6
    relief(j%2?yellow:white,i*s*(.406+t*.44),h*(.165-.07*t),.197,s*.057,h*.092*(1-.62*t),.165,-i*.41)
   }
   for(let j=0;j<3;j++)relief(gold,s*i*.973+(1-j)*h*.053,h*.071,.098,.045*h,.105*h,.047*h,.57*(j-1))
  }
  for(const [r,d,m] of [[.269,.21,gold],[.231,.28,por],[.185,.35,yellow]]){
   part(drum(20),m,0,h*.417,d,h*r,.17,h*r,0,0,pi/2)
  }
  for(let k=0;k<12;k++)relief(gold,.135*h*sin(k*pi/6),h*(.417+.135*cos(k*pi/6)),.47,.025*h,.081*h,.075,-k*pi/6)
  box(white,0,h*.024,.231,w,h*.061,.55)
  for(let k=-18;k<=18;k++)box(white,k*w/38,-h*.041,.411,w*.013,h*.064,.24)
  origin=old
 }
 function roof(x,y,z,w,d,rise){
  part(prism([[-.5,0],[.5,0],[0,1]]),white,x,y,z,w,rise,d)
  const a=Math.atan2(rise,w*.5),l=Math.hypot(w*.5,rise)
  for(const i of [-1,1]){
   box(red,x+i*w*.25,y+rise*.5+.2,z,l+.9,.47,d+1,0,-i*a)
   for(let j=-d/2;j<=d/2;j+=1.35)box(tile,x+i*w*.25,y+rise*.5+.46,j+z,l+.9,.1,.13,0,-i*a)
   box(white,x,y-.25,z+i*d*.5,w+.85,.47,.72)
   if(A&&(w>=40||i>0&&w<=30&&d>=30))fronton(x,y,z+i*d*.5,w,rise,i,true)
  }
  box(tile,x,y+rise+.5,z,.6,.52,d+1.66)
 }
 function arcade(x,z,y,r,spring,d,m,segments=14){
  const outer=[[-1,1.16],[1,1.16]]
  for(let k=0;k<=segments;k++)outer.push([cos(pi*k/segments),sin(pi*k/segments)])
  part(prism(outer),m,x,y+spring,z,r,r,d)
 }
 function ring(x,z,y,r,d,m,w,n=18){
  for(let j=0;j<n;j++){
   let a=(j+.5)*pi/n
   box(m,x+r*cos(a),y+r*sin(a),z,w,pi*r/n+.018,d,0,a)
  }
 }
 function broken(x,z,y,w,d,h,m=brick){
  const n=Math.max(2,Math.ceil(Math.max(w,d)/3))
  for(let i=0;i<n;i++){
   const u=(i+.5)/n-.5,H=h*(.28+.53*rand()+.19*cos(i*1.3))
   box(rand()>.77?rust:m,x+(w>d?w*u:0),y+H*.5,z+(w>d?0:d*u),w>d?w/n:w,H,w>d?d:d/n)
  }
 }
 function arch(name,x,z,theta,triple=false){
  at(name,x,z,0,theta)
  const r=triple?3.6:2.68,h=triple?8.5:5.68,b=triple?11.9:6.78,d=triple?7:4.7
  const top=h+r*1.16
  arcade(0,0,0,r,h,d,white,24)
  for(const i of [-1,1]){
   if(!triple)box(white,i*(b+r)/2,top/2,0,b-r,top,d)
   else {
    const x0=7.85
    arcade(i*x0,0,0,1.8,5,d,white)
    for(const [a,c] of [[r,6.05],[9.65,b]])box(white,i*(a+c)/2,top/2,0,c-a,top,d)
    box(white,i*x0,(top+7.088)/2,0,3.6,top-7.088,d)
   }
   for(const j of [-1,1]){
    const Z=j*(d*.5+.13)
    for(const cx of (triple?[4.86,10.76]:[3.4,6.02])){
     box(trav,i*cx,1,Z,1.49,2,1.16)
     column(i*cx,Z,2,top-2,white,true)
    }
    if(i===1){
     box(trav,0,top+2.94,Z-.1*j,b*1.68,2.72,.16)
     box(white,0,top+2.94,Z,b*1.61,2.43,.16)
     if(A)for(const side of [-1,1]){
      const X=side*b*.649
      for(let k=0;k<14;k++){
       const a=k*tau/14
       relief(gold,X+.81*sin(a),top+2.94+.81*cos(a),Z+.14*j,.105,.25,.12,.94-a)
      }
      part(drum(12),por,X,top+2.94,Z+.142*j,.53,.15,.53,0,0,pi/2)
      relief(gold,X,top+2.94,Z+.235*j,.39,.39,.144)
     }
    }
    if(i===1)ring(0,Z,h,r+.24,.26,trav,.43,29)
    const sx=i*(triple?7.8:4.75)
    box(trav,sx,top-1.77,Z,triple?4:1.24,2.8,.23)
    for(let k=0;k<4;k++)box(white,sx+(k-1.5)*(triple?.85:.25),top-1.86,Z+.135*j,triple?.67:.19,1.76-k%2*.38,.16,0,i*.12)
   }
   box(trav,i*(r+.06),3.5,0,.2,2.84,d*.73)
   for(let k=-3;k<=3;k++){
    box(white,i*r,3.22,k*.435,.18,1.32+.23*cos(k),.28)
    cyl(white,i*r,4.04+.12*cos(k),k*.435,.162,.3,7)
   }
  }
  for(const [y,w,H,m] of [[.19,.22,.38,trav],[.72,.1,.68,A?por:trav],[1.22,.59,.34,white],[2.95,0,3.12,white],[4.62,.38,.27,trav],[4.87,.59,.24,white]])
   box(m,0,top+y,0,2*(b+w),H,d+2*w)
  for(let j=-3;j<=3;j++)ring(0,j*d/7,h,r-.044,.059,white,.12,16)
  for(let j=-Math.floor(b*2);j<=Math.floor(b*2);j++)for(let i of [-1,1])
   box(white,j*.483,top+1.035,i*(d/2+.32),.268,.21,.29)
 }
 arch('Arcus Titi',-298,45,1.18)
 arch('Arcus Septimii Severi',-622,-119,pi/2,true)
 // +local Z faces the Flavian Amphitheatre
 at('Templum Veneris et Romae',-212,-32,0,pi/2)
 box(A?trav:brick,0,2.3,0,100,4.6,152)
 box(A?white:turf,0,4.69,0,100.5,.22,152.5)
 for(const i of [-1,1]){
  steps(0,i*76,0,36,24,.45,.2,i===1?0:pi)
  for(let j=-7;j<=7;j++){
   const x=j*4+i*22
   if(Math.abs(x)<19||Math.abs(x)>49)continue
   box(A?trav:rust,x,2.14,i*76.09,3.69,4.11,.21)
  }
  for(let j=-17;j<=17;j++){
   const z=j*4.2
   if(A||rand()>.66)column(i*45,z,4.8,A?10:7+rand()*3,ash)
   else cyl(trav,i*45,5,z,.8,.4)
  }
  if(A){
   box(white,i*45,15.27,0,1.94,.94,148)
   box(red,i*47.1,16.22,0,6,.58,149,0,.2*i)
   box(trav,i*49.38,10.26,0,.95,10.94,149)
  }
 }
 for(let k=0;k<6;k++)box(white,0,4.925+.25*k,0,57-k,.25,110-k)
 for(let i of [-1,1]){
  for(let j=0;j<10;j++){
   const x=(j-4.5)*5.38
   if(A)column(x,i*50,6.3,19,white,true)
   else cyl(trav,x,6.52,i*50,1.19,.44)
  }
  for(let k=-9;k<=9;k++){
   const z=k*5
   if(A)column(24.21*i,z,6.3,19,white,true)
   else cyl(ash,i*24.21,6.3+.35,z,1,.7)
  }
  if(A){
   box(white,i*17,15.78,0,2.3,18.96,74)
   for(let j of [-1,1])box(trav,j*10.75,15.78,i*36,12,18.96,2)
   box(white,0,22,i*36,10,6.6,2)
   box(wood,0,12.63,i*36,9.5,12.66,.45)
   for(let k=-3;k<=3;k++)box(gold,k*1.4,12.64,i*36.26,.08,12.52,.15)
  }else{
   broken(i*17,0,6.3,2.2,63,11.8)
   for(let k=1;k<=5;k++)column(i*15,-k*5,6.3,9,por)
  }
  // Opposing cellas with curved half-domes and porphyry orders
  for(let k=-10;k<=10;k++){
   const a=k*pi/21
   box(A?trav:brick,11.9*sin(a),13.15,i*(12.8-11.9*cos(a)),1.94,13.7,1.72,-a*i)
  }
  const half=new T.SphereGeometry(11.92,24,10,0,pi,0,pi/2)
  part(half,A?yellow:brick,0,19.84,i*12.8,1,.95,1,i===1?pi:0)
  for(let j of [-1,1])if(A||i<0)column(11.42*j,13.7*i,6.3,13.8,por,true)
  if(A){
   box(white,0,26.67,i*50,51.6,2.74,2.51)
   box(blue,0,26.57,i*51.3,51,.79,.17)
   for(let k=-24;k<=24;k++)box(gold,k,26.57,i*51.42,.22,.36,.22,0,.785)
   box(white,i*24.2,26.67,0,2.69,2.74,100)
  }
 }
 if(A)roof(0,28.2,0,53,104,6.5)
 at('Basilica Nova',-360,-116)
 box(A?trav:tufa,0,.115,-6,108,.23,80)
 // Deep barrel-vaulted aisles. Octagonal inset coffers follow the soffit.
 for(const i of A?[-1,1]:[-1]){
  const z=24*i
  for(let j=-1;j<=1;j++){
   const x=j*32
   arcade(x,z,0,12.36,13,20,A?trav:brick,27)
   ring(x,z-i*10,13,12.56,.48,A?white:rust,.8,30)
   for(let k=0;k<11;k++){
    const a=(k+.5)*pi/11
    for(let n=-2;n<=2;n++){
     const X=x+12.28*cos(a),Y=13+12.28*sin(a)
     part(drum(8),A?white:rust,X,Y,z+n*3.6,1.63,.19,1.63,0,a-pi/2)
     part(drum(8),A?yellow:tufa,X-.1*cos(a),Y-.1*sin(a),z+n*3.6,1.24,.07,1.24,0,a-pi/2)
    }
   }
   if(i===-1){
    if(!j){
     for(let k=-10;k<=10;k++){
      const a=k*pi/21
      box(A?trav:brick,12.2*sin(a),9.5,-33.8-12.2*cos(a),2,19,1.7,-a)
      if(k%3===0)box(A?por:rust,11.21*sin(a),8.7,-33.8-11.21*cos(a),1.84,8,.3,-a)
     }
    }else{
     for(let k=-2;k<=2;k++){
      box(A?trav:brick,x+k*5,11,-33,2.41,22,2.15)
      if(k<2)box(A?trav:brick,x+k*5+2.5,7,-33,2.8,14,2)
     }
     box(A?trav:brick,x,22.98,-33,24.8,2,2)
    }
   }
  }
  for(let k=-1.5;k<2;k++){
   box(A?trav:brick,k*32,13.67,z,7.28,27.34,20)
   if(A)column(k*32,i*12,.23,15,white,true,1.05)
   else broken(k*32,-5,.23,6.9,18,7)
  }
  if(A){
   box(white,0,27.25,z,104,1.18,20)
   const Z=i*34
   // Layered arch mouldings and the marble orders of the external piers
   for(let j=-1;j<=1;j++){
    const x=32*j
    ring(x,Z+i*.24,13,12.71,.65,white,.68,28)
    ring(x,Z+i*.13,13,13.27,.36,por,.37,28)
    box(white,x,25.78,Z+i*.46,1.37,2.39,.69)
    for(let k of [-1,1]){
     const X=x+k*10.63
     part(drum(14),por,X,23.65,Z+i*.24,1.71,.54,1.71,0,0,pi/2)
     part(drum(14),yellow,X,23.65,Z+i*.51,1.42,.2,1.42,0,0,pi/2)
     relief(white,X,24,Z+i*.61,.54,.71,.42)
     relief(white,X,23.11,Z+i*.62,1.01,.61,.43)
    }
   }
   for(let j=-1.5;j<2;j++){
    const x=32*j
    for(const [y,w,h,d,m] of [[.53,7.48,1.06,.93,trav],[1.26,7.32,.46,1.18,white],[12.77,7.66,.63,1.28,white],[13.32,7.62,.36,.79,por],[26.03,7.33,.84,.55,trav]])box(m,x,y,Z,w,h,d)
    for(let n of [-1,1]){
     column(x+2.05*n,Z+i*.42,1.49,11.07,yellow,true,.52)
     box(white,x+2.05*n,19.46,Z+i*.32,1.08,11.92,.65)
     box(trav,x+2.05*n,25.37,Z+i*.42,1.39,.43,.89)
    }
    for(let n=0;n<2;n++){
     const y=2.32+12.1*n
     box(trav,x,y+4.84,Z+i*.075,2.91,9.68,.24)
     box(n?por:blue,x,y+4.84,Z+i*.205,2.48,9.19,.14)
     box(white,x,y+1.02,Z+i*.41,2.54,1.64,.7)
     statue(x,y+1.88,Z+i*.35,5.17,j>0?1:-1)
     part(drum(12),yellow,x,y+8.29,Z+i*.354,.63,.22,.63,0,0,pi/2)
    }
   }
   box(por,0,27.08,Z+i*.13,104,.48,.36)
   for(let k=-42;k<=42;k++)box(white,k*1.21,27.58,Z+i*.28,.58,.39,.39)
   box(red,0,28.7,z,105,.6,21.5,0,0,.115*i)
   for(let k=0;k<24;k++)box(trav,-48.3+k*4.2,31.2,13*i,1.07,8.4,1.7)
   box(white,0,35.41,13*i,102,1,2.1)
  }
 }
 if(A){
  at('Basilica Nova · Nave',-360,-116,0,pi/2)
  roof(0,35.9,0,30,105,4.4)
  for(let k=-9;k<=9;k++){
   const a=pi*k/19
   box(trav,12*sin(a),14,-41-12*cos(a),2.23,28,2,-a)
  }
 }
 // Sacred buildings and civic halls framing the Forum
 function temple(name,x,z,theta,w,d,n,h,remain,church=false){
  at(name,x,z,0,theta)
  box(A?trav:tufa,0,1.46,0,w,2.92,d)
  box(white,0,2.95,0,w+.4,.27,d+.3)
  steps(0,d/2,0,w-3,13,.34,3.08/13)
  const spacing=(w-3)/(n-1)
  for(let j=0;j<n;j++){
   const X=(j-(n-1)*.5)*spacing
   if(A||j<remain)column(X,d/2-1.53,3.08,h,ash,true)
   else cyl(white,X,3.39,d/2-1.53,1,.62)
  }
  for(const i of [-1,1]){
   for(let k=1;k<4;k++)if(A||remain>=n&&k<3||remain===3&&i<0&&k===1)
    column(i*(w-3)/2,d/2-1.53-k*spacing,3.08,h,ash)
   if(A||church)box(A?white:brick,i*(w/2-1),3+h/2,-5,1.6,h,w*1.02)
  }
  if(A||church){
   box(A?trav:brick,0,3+h*.54,-4,w-2,h*1.08,d-12)
   box(wood,0,3+h*.31,d*.5-9.91,w*.27,h*.63,.3)
   for(const i of [-1,1])box(por,i*w*.15,3+h*.32,d*.5-9.78,.49,h*.64,.42)
   box(white,0,3+h*.65,d*.5-9.78,w*.35,.62,.61)
   if(A){
    box(white,0,4.14+h,0,w,2.15,d)
    box(por,0,4.17+h,d*.5,w-.4,.57,.25)
    roof(0,5.35+h,0,w+1,d+1,w*.174)
   }else{
    box(trav,0,6+h,-4,w-2,6,d-12)
    roof(0,9+h,-4,w-1,d-10,3.8)
    box(dark,0,6+h,d*.5-9.91,3,3,.22)
   }
  }else broken(0,-d*.4,3.08,w-3,2,3,tufa)
  if(!A&&remain>1)box(white,-spacing*(n-remain)*.5,3.8+h,d/2-1.53,spacing*(remain-1)+2.8,1.54,2.77)
 }
 temple('Antoninus et Faustina · San Lorenzo',-470,-176,0,25,36,6,14.8,6,true)
 temple('Castores',-495,-60,pi,28,36,8,15.5,3)
 temple('Saturnus',-634,-177,0,25,37,6,13.2,6)
 at('Curia Iulia',-602,-176)
 box(A?trav:brick,0,10.7,0,21,21.4,30)
 box(white,0,21.53,0,22,.51,31)
 roof(0,21.8,0,22,31,3.5)
 box(green,0,4.5,15,5.4,9,.44)
 for(const k of [-1,0,1]){
  box(trav,k*5.5,15.4,15,4,6.4,.42)
  box(dark,k*5.5,15.4,15.27,3.23,5.7,.28)
  for(let j=-1;j<=1;j++)box(wood,k*5.5+j*.78,15.4,15.47,.12,5.7,.15)
 }
 for(const i of [-1,1]){
  const n=i<0?16:19
  at(i<0?'Basilica Aemilia':'Basilica Iulia',i<0?-539:-574,i<0?-176:-59,0,i<0?0:pi)
  const w=6*n
  box(trav,0,.35,0,w,.7,41)
  for(let j=0;j<=n;j++){
   const x=j*6-w/2
   for(let k=0;k<(A?2:1);k++){
    const y=.7+k*7.4
    if(A||rand()>.82){
     box(white,x,y+3.7,18,1.6,7.4,2)
     column(x,19.25,y,6.9,i<0?yellow:white)
    if(A&&j<n){
     arcade(x+3,18,y,2.2,4.84,2,trav,9)
     ring(x+3,19.06,y+4.84,2.29,.31,white,.21,10)
     box(yellow,x+3,y+7.06,19.23,.4,.53,.31)
    }
    }else box(tufa,x,y+.65,18,1.6,1.3,2)
   }
   if(!A)broken(x,-4,.7,1.33,30,2.7,tufa)
  }
  if(A){
   box(white,0,15.75,0,w+2,.71,42)
   box(trav,0,8,-3.5,w,14.6,31)
   for(const k of [8,15.3])box(por,0,k,19.26,w+2,.53,.65)
   for(const j of [-1,1])box(red,0,18,j*10.5,w+3,.65,22,0,0,j*.19)
  }
 }
 // Round shrine of Vesta
 at('Vesta',-453,-56)
 cyl(trav,0,1.42,0,8.3,2.84,32)
 for(let i=0;i<(A?20:4);i++){
  const a=i*tau/20
  column(7*sin(a),7*cos(a),2.84,9,white)
  if(!A)box(white,7*sin(a),12.53,7*cos(a),2.4,1.41,1.4,a)
 }
 if(A){
  cyl(white,0,7,0,5.65,9.84,32)
  cyl(white,0,12.54,0,8.25,1.4,32)
  cyl(green,0,15.57,0,8.45,4.7,32,.13)
 }else broken(0,3,2.84,7,2,8)
 // Palatine substructures and terraces, Domus Flavia and sunken gardens
 function imperialFacade(w,h,d,main){
  const Z=-d/2-.7
  const bays=main?7:5
  const spacing=(w-1.88)/bays
  for(const [y,t,depth,m] of [[.034,.068,.52,trav],[.078,.014,.76,white],[.581,.016,.66,white],[.607,.036,.48,por],[.64,.022,.75,white],[.889,.025,.78,trav],[.916,.023,.64,por],[.966,.065,.92,white]])
   box(m,0,h*y,Z,w+.16,h*t,depth)
  for(let k=0;k<=bays;k++){
   const x=(k-bays/2)*spacing
   column(x,Z-.58,h*.085,h*.489,main?yellow:trav,false,h*.023)
   box(trav,x,h*.77,Z-.22,h*.039,h*.24,.53)
   box(white,x,h*.87,Z-.37,h*.061,h*.023,.72)
   if(k===bays)break
   const u=x+spacing/2,b=spacing*.669
   box(trav,u,h*.762,Z-.052,b,h*.215,.16)
   box(dark,u,h*.762,Z-.176,b*.823,h*.179,.18)
   for(const sign of [-1,1])box(yellow,u+sign*b*.138,h*.762,Z-.291,b*.047,h*.179,.102)
   box(wood,u,h*.776,Z-.308,b*.836,.13,.13)
   if(Math.abs(u)<.1||Math.abs(u)>w*.33){
    box(por,u,h*.271,Z-.08,b*1.14,h*.54,.277)
    box(green,u,h*.25,Z-.216,b,h*.5,.227)
    for(let n=0;n<4;n++)for(let i of [-1,1]){
     box(wood,u+i*b*.24,h*(.069+n*.12),Z-.346,b*.421,h*.104,.103)
     box(green,u+i*b*.24,h*(.069+n*.12),Z-.407,b*.334,h*.083,.073)
     relief(gold,u+i*b*.24,h*(.069+n*.12),Z-.48,.061*b,.061*b,.112)
    }
    box(white,u,h*.525,Z-.32,b*1.21,h*.034,.69)
   }else{
    box(trav,u,h*.316,Z-.11,b,h*.425,.26)
    box(blue,u,h*.316,Z-.26,b*.867,h*.391,.19)
    box(white,u,h*.182,Z-.499,b*.98,h*.081,.78)
    statue(u,h*.227,Z-.466,h*.241,u<0?-1:1)
    box(yellow,u,h*.492,Z-.43,b*.97,h*.023,.4)
   }
  }
  for(let k=-17;k<=17;k++)box(yellow,k*w/36,h*.916,Z-.35,w*.013,h*.013,.18,0,pi/4)
 }
 at('Palatium · Substructiones',-405,172)
 box(tufa,0,10,2,229,20,175)
 box(A?trav:turf,0,20.49,0,230,.98,180)
 steps(0,-90,0,16,100,.35,.21,pi)
 for(let j=-11;j<=11;j++){
  if(j===0)continue
  for(let k=0;k<2;k++){
   const x=j*10,y=k*9.95
   box(rust,x,y+4.97,-85.84,9.98,9.94,.67)
   arcade(x,-87.63,y,3.6,5.77,3.65,brick)
   for(let i of [-1,1])box(brick,x+i*4.3,y+4.97,-87.63,1.4,9.95,3.65)
   ring(x,-89.58,y+5.77,3.78,.29,rust,.39,12)
  }
 }
 for(let i of [-1,1])for(let j=0;j<13;j++)box(brick,i*113,10,-81+j*13,5.1,20,2.37)
 at('Domus Flavia · Peristylium',-405,172,21)
 box(trav,0,.12,0,71,.28,71)
 for(let k=0;k<4;k++){
  at('Domus Flavia · Porticus '+(k+1),-405,172,21,k*pi/2)
  for(let j=-7;j<7;j++){
   if(A||rand()>.89)column(j*4.5,31.5,.26,A?11.4:rand()*3+1,yellow)
   else cyl(trav,j*4.5,.59,31.5,.95,.7)
  }
  if(A){
   box(white,0,12.14,31.5,65,1,2.3)
   box(red,0,13.25,34.5,71,.63,9,0,0,-.17)
  }
 }
 at('Domus Flavia · Fons',-405,172,21.27)
 cyl(A?water:turf,0,.09,0,22,.18,8)
 for(let i=0;i<8;i++){
  const a=(i+.5)*pi/4
  for(let r of [7,13,20.3])box(A?white:brick,r*sin(a),.48,r*cos(a),r*.816,.95,.69,a)
  box(A?por:brick,10*sin(a),.48,10*cos(a),.8,.95,6,a)
 }
 for(const [x,z,w,d,h] of [[0,-59,43,43,26],[0,60,45,42,19],[-39,-59,23,39,18],[38,-59,21,39,18],[-66,0,39,61,17],[66,0,39,61,17],[-73,57,39,38,14],[73,57,39,38,14]]){
  at('Domus Flavia · '+(z<0?'Aula':'Cenatio')+' '+x,-405+x,172+z,21,z>0?pi:0)
  box(trav,0,.14,0,w,.29,d)
  for(const i of [-1,1]){
   if(A){
    box(trav,i*(w/2-.7),h/2,0,1.4,h,d)
    box(white,i*(w/4+2),h/2,d/2,w/2-4,h,1.61)
   }else{
    broken(i*(w/2-.7),0,0,1.54,d,h*.75)
    broken(0,i*d/2,0,w,1.44,h*.62)
   }
  }
  if(A){
   box(white,0,h/2,-d/2,w,h,1.51)
   if(z!==0)imperialFacade(w,h,d,w>40)
   box(white,0,h*.8,d/2,8,h*.4,1.61)
   box(por,0,h-.75,d/2+.92,w,.67,.42)
   for(let i=-3;i<=3;i++)if(i)column(i*(w-2.2)/6,d/2+1.3,0,h*.88,yellow)
   roof(0,h,0,w+1,d+1,w*.14)
  }
 }
 flush()
}
