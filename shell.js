(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s);
const signal=(name,detail)=>window.dispatchEvent(new CustomEvent(name,{detail}));
const entries=[
['Colosseum','area/colosseo','The amphitheatre opened in AD 80. A timber floor separated the spectacle in the arena from the rooms and passages underneath.','Much of that floor is gone. From the seating tiers, visitors can trace the underground corridors once hidden from spectators.'],
['Arch of Constantine','area/arch-of-constantine-and-meta-sudans','The Senate dedicated the arch in 315 to commemorate Constantine’s victory over Maxentius. Sculptors reused reliefs from earlier imperial monuments.','Look at the panels and roundels on the surviving arch. Different carving styles tell the histories of several emperors on one façade.'],
['Temple of Venus and Roma','marvels/temple-of-venus-and-roma','Hadrian’s temple stood high above the Colosseum valley. Two sanctuaries faced opposite directions, one for Venus and one for Rome personified.','The exposed platform and surviving walls give a sense of scale. The temple measured more than a hundred metres in length.'],
['Arch of Titus','marvels/arch-of-titus','Domitian commissioned this monument to his brother Titus after the Roman conquest of Jerusalem in AD 70. A procession of soldiers fills one inner panel.','The carved menorah remains visible beneath the arch, a record of the objects Roman soldiers took from the Temple in Jerusalem.'],
['Basilica of Maxentius','marvels/basilica-of-maxentius','Maxentius began this great hall in 308. Constantine completed it. Eight marble columns helped support the vaults over the broad central nave.','Three immense vaults dominate the ruins. They roofed just one side aisle, a clue to how high the lost central nave once rose.'],
['Roman Forum','area/the-roman-forum','The square had long been a centre of public life. By 320, newer imperial forums had taken on some of its administrative work.','Systematic excavation after Italian unification exposed streets and foundations. The visible remains span many centuries of building and reuse.'],
['Palatine Hill','area/the-palatine','Imperial residences spread across the hill overlooking the Forum. The Latin name Palatium gave us the word “palace”.','The ruins of the imperial residences share this hill with traces of Iron Age settlements, among the earliest evidence of Rome’s beginnings.']
];
const chapters=[[0,'Modern Rome'],[12,'Time reverses'],[24,'The Colosseum'],[36,'Via Sacra'],[48,'The Basilica'],[60,'The Forum'],[72,'The Palatine'],[82,'Last light']];
const video=$('video'),canvas=$('#world'),help=$('#help'),places=$('#places');
let selected=null,active='',timer,ancient=true,hour=1,mode='walk',place=0;
const num=i=>String(i).padStart(2,'0');
const current=(el,on)=>on?el.setAttribute('aria-current','true'):el.removeAttribute('aria-current');
entries.forEach(([name,url,then,today],i)=>{
 $('#entries').insertAdjacentHTML('beforeend','<article class="entry"><span class="index">'+num(i+1)+'</span><div><h3>'+name+'</h3><a target="_blank" rel="noopener" href="https://colosseo.it/en/'+url+'/">Archaeological park ↗</a><button data-visit="'+i+'">Explore in 3D →</button></div><div><div class="eyebrow">AD 320</div><p>'+then+'</p></div><div><div class="eyebrow">Today</div><p>'+today+'</p></div></article>');
 $('#stops').insertAdjacentHTML('beforeend','<button data-jump="'+i+'"><span>'+num(i+1)+'</span>'+name+'</button>');
});
chapters.forEach(([t,title],i)=>{
 const b=document.createElement('button');
 b.innerHTML='<span>'+num(Math.floor(t/60))+':'+num(t%60)+'</span>'+title;
 b.onclick=()=>{ const seek=()=>{video.currentTime=t}; if(video.readyState)seek();else video.addEventListener('loadedmetadata',seek,{once:true});video.play().catch(()=>{}); };
 $('#chapters').append(b);
});
video.ontimeupdate=()=>all('#chapters button').forEach((b,i)=>current(b,video.currentTime>=chapters[i][0]&&video.currentTime<(chapters[i+1]?.[0]??Infinity)));
function update(d={}){
 ancient=d.ancient??ancient;hour=d.hour??hour;mode=d.mode??mode;place=d.place??place;
 all('[data-era]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.era==='yes')===ancient));
 all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
 all('[data-jump]').forEach((b,i)=>current(b,i===place));
 $('#location').textContent=entries[place]?.[0]||'Rome';
 $('#time').textContent=['Morning','Golden hour','Dusk'][hour];
}
window.addEventListener('statechange',e=>update(e.detail));
function menu(show=false){places.hidden=!show;$('#placesBtn').setAttribute('aria-expanded',show)}
function hide(v){$('#hud').hidden=v;$('#restore').hidden=!v;menu()}
function choose(k,v){update({[k==='era'?'ancient':k==='jump'?'place':k]:v});signal(k,v);menu();canvas.focus({preventScroll:true})}
function route(){
 const id=['explore','film','guide'].includes(location.hash.slice(1))?location.hash.slice(1):'home';
 if(active===id)return;
 if(active==='explore'){signal('pauseworld');document.exitPointerLock?.();if(help.open)help.close()}
 active=id;video.pause();
 all('.page').forEach(p=>p.hidden=p.id!==id);
 $('#mast').hidden=id==='explore';
 all('nav a').forEach(a=>current(a,a.hash==='#'+id));
 window.scrollTo(0,0);
 if(id==='explore'){
  hide(false);canvas.focus({preventScroll:true});signal('play');
  if(selected!==null){choose('jump',selected);selected=null}
  const hint=$('#hint');hint.hidden=false;
  if(matchMedia('(pointer:coarse)').matches)hint.textContent='Drag left side to move · Right side to look';
  clearTimeout(timer);timer=setTimeout(()=>hint.hidden=true,4700);
 }
}
all('[data-visit]').forEach(b=>b.onclick=()=>{selected=Number(b.dataset.visit);location.hash='explore'});
all('[data-jump]').forEach(b=>b.onclick=()=>choose('jump',Number(b.dataset.jump)));
all('[data-era]').forEach(b=>b.onclick=()=>choose('era',b.dataset.era==='yes'));
all('[data-mode]').forEach(b=>b.onclick=()=>choose('mode',b.dataset.mode));
$('#light').onclick=()=>choose('hour',(hour+1)%3);
$('#placesBtn').onclick=()=>menu(places.hidden);
canvas.addEventListener('pointerdown',()=>{menu();$('#hint').hidden=true});
$('#restore').onclick=()=>hide(false);
function pause(){menu();document.exitPointerLock?.();signal('pauseworld');help.showModal()}
$('#helpBtn').onclick=pause;
$('#resume').onclick=$('#closeHelp').onclick=()=>help.close();
help.onclose=()=>{if(active==='explore'){signal('play');canvas.focus()}};
window.addEventListener('keydown',e=>{
 if(active!=='explore'||help.open||e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
 if(e.key==='Escape'){e.preventDefault();if(!places.hidden)menu();else pause()}
 else if(e.code==='KeyH')hide(!$('#hud').hidden);
 else if(/^[1-7]$/.test(e.key))choose('jump',Number(e.key)-1);
});
window.addEventListener('hashchange',route);
window.addEventListener('DOMContentLoaded',()=>{update();route()});
if(location.protocol==='file:')$('#error').hidden=false;
})();
(()=>{
 const sound=new Audio('./sound.m4a'),btn=document.getElementById('sound');
 sound.loop=true;sound.volume=.6;
 let enabled=false;
 function sync(){
  btn.setAttribute('aria-pressed',enabled);
  btn.setAttribute('aria-label',enabled?'Mute ambient sound':'Enable ambient sound');
  if(enabled&&location.hash==='#explore')sound.play().catch(()=>{enabled=false;sync()});else sound.pause()
 }
 btn.onclick=()=>{enabled=!enabled;sync()};
 window.addEventListener('play',sync);
 window.addEventListener('pauseworld',()=>sound.pause());
 const pins=document.getElementById('pins');
 [[700,250],[635,349],[488,218],[402,295],[340,130],[152,123],[295,422]].forEach(([x,y],i)=>{
  let g=document.createElementNS('http://www.w3.org/2000/svg','g');
  g.setAttribute('role','button');g.setAttribute('transform','translate('+x+' '+y+')');
  g.innerHTML='<circle r="26"/><text y="12">'+(i+1)+'</text>';
  g.onclick=()=>document.querySelector('[data-jump="'+i+'"]').click();pins.appendChild(g)
 });
})();
