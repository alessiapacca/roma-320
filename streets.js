import * as T from './three.module.js';
// Horizontal cross sections of the actual masonry, in a 20 cm grid.
export function walls(root){
 const W=4400,H=2600,grid=new Uint8Array(W*H),m=new T.Matrix4(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 function slice(a,b,c,h){
  const u=(h-a.y)/(b.y-a.y),v=(h-a.y)/(c.y-a.y);
  const x=a.x+u*(b.x-a.x),z=a.z+u*(b.z-a.z);
  const dx=a.x+v*(c.x-a.x)-x,dz=a.z+v*(c.z-a.z)-z;
  const n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))*7)+1;
  for(let j=0;j<=n;j++){
   const X=Math.floor((x+700+dx*j/n)*5),Z=Math.floor((z+250+dz*j/n)*5);
   if(X<1||X>=W-1||Z<1||Z>=H-1)continue;
   for(let t=-1;t<2;t++)grid.fill(1,(Z+t)*W+X-1,(Z+t)*W+X+2);
  }
 }
 root.updateMatrixWorld(true);
 root.traverse(o=>{
  if(!o.isMesh||['meadow','plaza','sacra'].includes(o.name))return;
  const pos=o.geometry.attributes.position,ix=o.geometry.index,N=ix?ix.count:pos.count;
  for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
   if(o.isInstancedMesh){o.getMatrixAt(i,m);m.premultiply(o.matrixWorld)}else m.copy(o.matrixWorld);
   for(let k=0;k<N;k+=3){
    a.fromBufferAttribute(pos,ix?ix.getX(k):k).applyMatrix4(m);
    if(a.x< -702||a.x>180||a.z< -250||a.z>265)continue;
    b.fromBufferAttribute(pos,ix?ix.getX(k+1):k+1).applyMatrix4(m);
    c.fromBufferAttribute(pos,ix?ix.getX(k+2):k+2).applyMatrix4(m);
    const x=(a.x+b.x+c.x)/3,z=(a.z+b.z+c.z)/3;
    if(x< -396&&x> -414&&z>=46&&z<=85||x< -124&&x>=-140&&Math.abs(z+32)<18)continue;
    const y=x>=-520&&x<=-290&&z>=80&&z<=262?22.5:x>=-288&&x<=-136&&z>=-82&&z<=18?7.6:1.17;
    if(a.y>=y=== (b.y>=y)){if((a.y>=y)!==(c.y>=y))slice(c,b,a,y)}
    else if((a.y>=y)===(c.y>=y))slice(b,a,c,y);
    else slice(a,b,c,y);
   }
  }
 });
 return (x,z)=>grid[Math.floor((z+250)*5)*W+Math.floor((x+700)*5)]===1;
}
