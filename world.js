import {walls} from './streets.js';
import * as T from './three.module.js';
import {district} from './district.js';
import {people} from './people.js';
const canvas=document.querySelector('#world'),scene=new T.Scene(),cam=new T.PerspectiveCamera(63,1,.09,2900);
const light=new T.DirectionalLight(),fill=new T.HemisphereLight();
const locations=[[-96,105,-14,24,0],[-65,142,-65,8,99],[-109,-30,-215,13,-31],[-259,49,-298,7,45],[-359,-38,-360,15,-123],[-464,-111,-623,9,-118],[-406,35,-405,27,152]];
let playing=false,renderer,ancient=true,hour=1,mode='walk',place=0,pan=0,tilt=0,then=0,elapsed=0,epoch=0,drag={x:0,y:0},motion=0,frame=0,flyGoal=null;
const epochs=new Map(),keys=new Set(),pointers=new Map(),V=T.Vector3,clamp=T.MathUtils.clamp;
const tell=()=>window.dispatchEvent(new CustomEvent('statechange',{detail:{ancient,hour,place,mode}}));
const textures=['white_sandstone_blocks_02','monastery_stone_floor','cobblestone_floor_03','grassy_cobblestone','clay_roof_tiles'].map(n=>{
 const t=new T.TextureLoader().load('./'+n+'.jpg');t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
});
function surface(m){
 const mat=m.material;
 if(mat.userData.applied||mat.metalness>.35)return;
 mat.userData.applied=true;
 const j=({plaza:1,sacra:2,meadow:3})[mat.name]??(/roof|tegula/i.test(mat.name)?4:0);
 mat.map=textures[j];mat.onBeforeCompile=s=>{
 s.vertexShader='varying vec2 stoneUV;\n'+s.vertexShader.replace('#include <project_vertex>',`
 vec3 vtx=transformed, nor=normal;
 #ifdef USE_INSTANCING
 vtx=(instanceMatrix*vec4(vtx,1.)).xyz;
 nor=mat3(instanceMatrix)*normal;
 #endif
 nor=abs(nor);stoneUV=(nor.y>max(nor.x,nor.z)?vtx.xz:(nor.x>nor.z?vtx.zy:vtx.xy))/${[4,4.8,3.3,5,3][j].toFixed(1)};
 #include <project_vertex>`);
 s.fragmentShader='varying vec2 stoneUV;\n'+s.fragmentShader.replace('#include <map_fragment>',`diffuseColor.rgb*=mix(vec3(1.),texture2D(map,stoneUV).rgb,${[.36,.82,.93,.98,.74][j]});`);
 }; mat.customProgramCacheKey=()=>String(j);
}
function activate(val){
 ancient=val;
 if(!epochs.has(val)){
  const g=district(val);g.traverse(o=>{if(o.isMesh)surface(o)});
  const solid=walls(g),update=people(g,val);scene.add(g);epochs.set(val,{g,update,solid});
 }
 epochs.forEach(({g},v)=>g.visible=val===v);epoch=epochs.get(val);
 shade();if(mode==='walk'&&!can(cam.position.x,cam.position.z))jump(place);tell()
}
const sky=new T.Mesh(new T.SphereGeometry(2050,40,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,fog:false,
 uniforms:{haze:{value:new T.Color()},zenith:{value:new T.Color()},sun:{value:new V()}},
 vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 ray;uniform vec3 haze,zenith,sun;
 void main(){vec3 n=normalize(ray);float l=max(dot(n,sun),0.);vec3 a=mix(haze,zenith,pow(max(.0,n.y),.55));a+=vec3(1.,.66,.31)*(pow(l,14.)*.31+pow(l,420.)*1.7+smoothstep(.99992,.99997,l)*6.);gl_FragColor=vec4(a,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
}));
function shade(){
 const [a,b,c,d,e,f,g]=[
 [0xf6ecdb,0x769ac3,0xffefc9,2.35,1.75,[.8,.54,-.3],0xefd4ab],
 [0xf5d9af,0x49779f,0xffd195,2.66,1.32,[-.9,.4,.11],0xe6b98b],
 [0xc5958c,0x202954,0xff9861,1.98,1.14,[.38,.18,.77],0xe3a590]][hour];
 scene.fog=new T.FogExp2(a,.00155);
 const u=sky.material.uniforms;u.haze.value.set(a);u.zenith.value.set(b);u.sun.value.set(...f).normalize();
 light.color.set(c);light.intensity=d;fill.intensity=e;fill.color.set(hour===2?0xbfc9f5:0xe2edff);fill.groundColor.set(g);
 if(renderer)renderer.shadowMap.needsUpdate=true;
}
function setup(){
 renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 light.shadow.mapSize.setScalar(innerWidth<850?1024:2048);
 Object.assign(light.shadow.camera,{left:-125,right:125,bottom:-125,top:125,near:1,far:660});light.shadow.camera.updateProjectionMatrix();
 light.shadow.bias=-.00028;light.shadow.normalBias=.095;
 scene.add(light,light.target,fill,sky);activate(ancient);resize();jump(place)
}
function resize(){if(!renderer)return;cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(2200000/innerWidth/innerHeight)));renderer.setSize(innerWidth,innerHeight,false)}
function look(target){
 let d=target.sub(cam.position);pan=Math.atan2(-d.x,-d.z);tilt=Math.atan2(d.y,Math.hypot(d.x,d.z))
}
function jump(n){
 place=n;const [x,z,a,h,b]=locations[n];
 cam.position.set(x,1.84,z);if(mode==='fly'){cam.position.y=64;cam.position.x+=(x-a)*.42;cam.position.z+=(z-b)*.42}
 look(new V(a,h,b));flyGoal=null;if(renderer)renderer.shadowMap.needsUpdate=true;tell();
}
function terrain(x,z){
 if(x<-290&&x>-520&&z>=82&&z<262)return 21;
 if(Math.abs(x+405)<8&&z>47&&z<82)return (z-47)*.60;
 if(x>=-288&&x<=-136&&z>-82&&z<18)return 6.3;
 if(x>-136&&x<-125&&Math.abs(z+32)<18)return (-125-x)*.573;
 return 0
}
function can(x,z){
 if(x>154||x< -670||z>235||z< -224)return false;
 if(Math.abs(terrain(x,z)-terrain(cam.position.x,cam.position.z))>.65)return false;
 return !epoch.solid(x,z)
}
function animate(t){
 if(!playing)return;
 const dt=then?Math.min(.08,(t-then)*.001):0;then=t;elapsed+=dt;
 const bit=(a,b)=>+(keys.has(a)||keys.has(b));
 let go=bit('KeyW','ArrowUp')-bit('KeyS','ArrowDown')-drag.y,side=bit('KeyD','ArrowRight')-bit('KeyA','ArrowLeft')+drag.x;
 const fly=mode==='fly',speed=dt*(fly?27:4.5)*(bit('ShiftLeft','ShiftRight')?2.65:1)/Math.max(1,Math.hypot(go,side));
 const diff=new V(side,0,-go).applyEuler(new T.Euler(fly?tilt:0,pan,0,'YXZ')).multiplyScalar(speed),p=cam.position;
 if(fly){
  p.add(diff);if(keys.has('KeyE')||keys.has('KeyQ')){flyGoal=null;p.y+=speed*(Number(keys.has('KeyE'))-Number(keys.has('KeyQ')))}
  if(flyGoal!==null){p.y+=(flyGoal-p.y)*(1-Math.exp(-dt*3));if(Math.abs(p.y-flyGoal)<.2)flyGoal=null}
  p.x=clamp(p.x,-830,314);p.z=clamp(p.z,-430,420);p.y=clamp(p.y,terrain(p.x,p.z)+1.8,365)
 }else{
  const steps=Math.ceil(diff.length()/.18);
  for(let j=0;j<steps;j++){
   if(can(p.x+diff.x/steps,p.z))p.x+=diff.x/steps;
   if(can(p.x,p.z+diff.z/steps))p.z+=diff.z/steps;
  }
  motion+=diff.length();p.y=1.84+terrain(p.x,p.z)+.027*Math.sin(motion*2.5);
 }
 cam.rotation.set(tilt,pan,0,'YXZ');sky.position.copy(p);
 if(++frame%10===0||renderer.shadowMap.needsUpdate){
  const target=light.target.position;target.set(Math.round(p.x/10)*10,5,Math.round(p.z/10)*10);
  light.position.copy(target).addScaledVector(sky.material.uniforms.sun.value,340);renderer.shadowMap.needsUpdate=true
 }
 if(frame%8===0){
  const point=document.querySelector('#pin');
  point.setAttribute('transform','translate('+(p.x+700)+' '+(p.z+250)+') rotate('+(-pan*180/Math.PI)+')');
  if(!fly){
    const near=locations.findIndex(([x,z,a,h,b])=>Math.hypot(x-p.x,z-p.z)<19||Math.hypot(a-p.x,b-p.z)<18);
    if(near>=0&&near!==place){place=near;tell()}
  }
 }
 epoch.update(elapsed);renderer.render(scene,cam);requestAnimationFrame(animate)
}
function listen(name,fn){window.addEventListener(name,e=>fn(e.detail))}
listen('play',()=>{if(playing)return;try{if(!renderer)setup();playing=true;then=0;requestAnimationFrame(animate)}catch(e){console.error(e);document.querySelector('#error').hidden=false}});
listen('pauseworld',()=>{playing=false;reset()});listen('jump',jump);listen('era',changeTime);
listen('mode',m=>{if(mode===m)return;mode=m;if(mode==='fly'){flyGoal=cam.position.y+84;tilt=-.52}else{if(!can(cam.position.x,cam.position.z))jump(place);tilt=.09}tell()});
listen('hour',h=>{hour=h;shade();tell()});
function reset(){keys.clear();pointers.clear();drag.x=drag.y=0}
addEventListener('resize',resize);addEventListener('blur',reset);
addEventListener('keydown',e=>{if(playing){if(!e.repeat&&e.code==='KeyT')changeTime(!ancient);keys.add(e.code);if(e.code.startsWith('Arrow'))e.preventDefault()}});addEventListener('keyup',e=>keys.delete(e.code));
canvas.style.touchAction='none';
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,move:e.pointerType==='touch'&&e.clientX<innerWidth*.5})};
canvas.onpointermove=e=>{
 let v=pointers.get(e.pointerId);if(!v)return;
 let dx=e.clientX-v.x,dy=e.clientY-v.y;
 if(v.move){drag.x=clamp(dx/55,-1,1);drag.y=clamp(dy/55,-1,1)}else{pan-=dx*.004;tilt=clamp(tilt-dy*.004,-1.43,1.43);v.x=e.clientX;v.y=e.clientY}
};
canvas.onlostpointercapture=e=>{if(pointers.get(e.pointerId)?.move)drag.x=drag.y=0;pointers.delete(e.pointerId)};
// Keep the viewer fixed while a circular aperture carries the site across time.
let wipe;
function changeTime(val){
 if(val===ancient||!renderer)return;
 if(!playing||matchMedia('(prefers-reduced-motion: reduce)').matches){activate(val);return}
 if(wipe)wipe.remove();
 const snapshot=document.createElement('canvas');wipe=snapshot;
 snapshot.width=canvas.width;snapshot.height=canvas.height;
 snapshot.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
 renderer.render(scene,cam);
 snapshot.getContext('2d').drawImage(canvas,0,0);
 canvas.after(snapshot);activate(val);renderer.render(scene,cam);
 const start=performance.now();
 function animateWipe(t){
  if(wipe!==snapshot)return;
  const u=Math.max(0,(t-start)/1240);
  if(u>=1){snapshot.remove();wipe=null;return}
  const size=114*(u*u*(3-2*u));
  snapshot.style.maskImage='radial-gradient(circle farthest-corner at 50% 54%,transparent '+Math.max(0,size-13)+'%,black '+size+'%)';
  requestAnimationFrame(animateWipe)
 }
 requestAnimationFrame(animateWipe)
}
canvas.addEventListener('wheel',e=>{if(!playing||mode!=='fly')return;e.preventDefault();flyGoal=null;cam.position.y=clamp(cam.position.y-e.deltaY*.06,1.85,365)},{passive:false});
