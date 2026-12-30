// Purplefishes Gorilla Terror: swing, climb and keep the Spark away from the monsters. Alone or with friends, in a browser or in VR.
import * as T from 'three';
import {loadPack,got} from './pack.js';
import {makeMutant,freeMutant,fitOf,MUTANTS,ALL} from './mutants.js';
import {buildLevel,topAt,MAP,ZONES,zoneAt,SAFE,OUT,cellAt,COLS,ROWS,C,H,ROOMS,W,PY,NAMES,ORDER,HUE} from './level.js';
import {makeMaterials,U} from './materials.js';
import {makeCreature,makeHand,makeForearm,chimpReady} from './creatures.js';
import {Sound} from './sound.js';
import {makePost} from './post.js';
import {Computer,rgb} from './computer.js';
import {Net,Friend,pack} from './coop.js';
import {Button,Screen,stand,text,ITEMS,mat,wearing,allowed,isStaff,TAGS,tagOf,setRoles,mesh,makeHammer,WEAPONS,axePower} from './things.js';
const $=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=T.MathUtils.clamp,rnd=n=>Math.random()*n;
// this game keeps its own save next to the other one
const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem('pg_'+k);localStorage.setItem('pg_'+k,v)}catch(e){return null}};

let loadPanel=null;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

const step=()=>Promise.resolve();

let staff=false,booted=false;setRoles(id=>window.claude?.roles?.get(id)?.why||0);
// ---------- renderer ----------

const ren=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.2;// no live shadows: from a lamp on your own head they only show up as shimmer
ren.shadowMap.enabled=false;
ren.xr.enabled=true;ren.xr.setReferenceSpaceType('local');ren.xr.setFoveation?.(.4);
document.body.prepend(ren.domElement);
// The headset shows its own loading dots until the first picture arrives, so send one at once and finish loading behind it
const early=[null,null];[0,1].forEach(i=>{const c=ren.xr.getController(i);c.addEventListener('connected',e=>early[i]=e.data);c.addEventListener('disconnected',()=>early[i]=null)});
const earlySet=window.earlyVR?.then(async s=>{if(!s||booted)return;try{await ren.xr.setSession(s);if(booted)return;const S=new T.Scene(),K=new T.PerspectiveCamera(70,1,.05,20),c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d'),x=new T.CanvasTexture(c),o=new T.Mesh(new T.PlaneGeometry(1.9,.95),new T.MeshBasicMaterial({map:x}));S.background=new T.Color(0x05020a);o.visible=false;S.add(K);o.position.set(0,0,-2.2);S.add(o);let n=0,set=false;loadPanel=()=>{};loadPanel(5);ren.setAnimationLoop(()=>{if(booted)return;ren.render(S,K);
 // the panel is put in front of you once, then it stays there while you look around
 if(!set&&(++n>40||n>2&&K.quaternion.x**2+K.quaternion.y**2+K.position.lengthSq()>1e-7)){set=true;const y=new T.Euler().setFromQuaternion(K.quaternion,'YXZ').y;o.position.set(K.position.x-Math.sin(y)*2.2,K.position.y,K.position.z-Math.cos(y)*2.2);o.rotation.y=y}})}catch(e){}});

const scene=new T.Scene();scene.background=new T.Color(0x0a0514);scene.fog=new T.FogExp2(0x0a0514,.012);
const cam=new T.PerspectiveCamera(74,innerWidth/innerHeight,.05,900),rig=new T.Group();rig.add(cam);scene.add(rig);
let ratio=Math.min(devicePixelRatio,1.5);
await step('Lighting the lanterns…',12);await Promise.all([loadPack(),chimpReady,Promise.race([Promise.all([document.fonts?.load('400 40px "Saira Stencil One"'),document.fonts?.load('600 40px Saira'),document.fonts?.load('16px Pixel')]).catch(()=>{}),new Promise(r=>setTimeout(r,2500))])]);const mats=makeMaterials();
await step('Raising the lighthouse…',40);const level=buildLevel(scene,mats);
await step('Something is in the water…',58);
const hands=[-1,1].map((s,i)=>{const h=makeHand({fur:0xb0aaa4});h.group.scale.set(-s*1.15,1.15,1.15);const f=makeForearm({fur:0xb0aaa4});scene.add(h.group,f);
 const c=ren.xr.getController(i);rig.add(c);const o={s,h,f,c,src:null,ca:.2,cb:.2,pos:V(),last:V(),touch:false,curl:.25,old:{}};
 o.src=early[i];c.addEventListener('connected',e=>o.src=e.data);c.addEventListener('disconnected',()=>o.src=null);return o});

await step('Hiding the shells…',94);
const pals=[new Friend(scene)],net=new Net();
const post=makePost(ren,scene,cam),snd=new Sound();
function size(){cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?88:74;cam.updateProjectionMatrix();if(ren.xr.isPresenting)return;ren.setPixelRatio(ratio);ren.setSize(innerWidth,innerHeight);post.size(innerWidth,innerHeight,ratio)}
addEventListener('resize',size);size();


// ---------- who you are ----------
const mods={};const saved=/^([0-9])([0-9])([0-9])$/.exec(store('s9rgb')||''),self={name:(store('s9name')||'GORILLA '+(10+rnd(89)|0)).toUpperCase().replace(/[^A-Z0-9 ]/g,'').slice(0,12),rgb:saved?saved.slice(1).map(Number):[[4,3,1],[5,2,1],[3,3,4],[2,4,2]][rnd(4)|0],gold:0,own:[],wear:[-1,-1,-1],keys:[],friends:[],id:''};
{let d={};try{d=JSON.parse(store('s9save')||'{"gold":25}')||{}}catch(e){}self.gold=Number.isFinite(d.gold)?clamp(Math.floor(d.gold),0,1e12):0;self.own=Array.isArray(d.own)?[...new Set(d.own.filter(i=>ITEMS[i]&&!ITEMS[i].only))]:[];self.wear=[0,1,2].map(s=>self.own.includes(d.wear?.[s])&&ITEMS[d.wear[s]].s==s?d.wear[s]:-1);self.keys=Array.isArray(d.keys)?d.keys.filter(k=>k=='sewer'||k=='vault'):[];self.friends=Array.isArray(d.friends)?d.friends.slice(0,60):[];
 // the same player ID as in Deadstock on this device, so staff tags carry over
 let other='';try{other=JSON.parse(localStorage.getItem('s9save')||'{}').id||''}catch(e){}self.id=String(d.id||other||Math.random().toString(36).slice(2,10)+Math.random().toString(36).slice(2,8)).slice(0,24)}
const save=()=>{store('s9save',JSON.stringify({gold:self.gold,own:self.own,wear:self.wear,keys:self.keys,friends:self.friends,id:self.id}));store('s9rgb',self.rgb.join(''));store('s9name',self.name)};const pid=i=>{const t=String(i||'').toUpperCase().replace(/[^A-Z0-9]/g,'').padEnd(8,'0');return t.slice(0,4)+'-'+t.slice(4,8)},fmt=n=>Math.round(n).toLocaleString('en-US');save();
const GOLDC=new T.Color(1.9,1.25,.3);const dress=()=>{const c=mods.gold?GOLDC:rgb(self.rgb);for(const h of hands)for(const o of[h.h.group,h.f])o.traverse(m=>{if(m.isSkinnedMesh)m.material.color.copy(c)});for(const h of hands)wearing(h.h.group,[self.wear[2]])};
// stand-ins for things only the other game has, so the shared pieces run as they are
const limbs=0,look3=()=>false,KIND=()=>({eye:1.12,boost:1}),fast=()=>1,held=()=>false;let heldBy=null,ogT=0,boost=-1,leap=0;

// ---------- headlamp and dust ----------
const lamp=new T.SpotLight(0xffecd0,0,30,.62,.6,.75);
{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=g.createRadialGradient(128,128,4,128,128,126);
 [[0,'#fff'],[.22,'#fff'],[.3,'#b9b4a8'],[.42,'#d2ccbd'],[.6,'#6b675e'],[.8,'#2d2b27'],[1,'#000']].forEach(a=>r.addColorStop(...a));g.fillStyle=r;g.fillRect(0,0,256,256);lamp.map=new T.CanvasTexture(c)}
scene.add(lamp,lamp.target);let lampOn=true;
const dust=(()=>{const n=900,p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=rnd(12);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{e:{value:V()},d:{value:V()},t:{value:0},on:{value:1}},
 vertexShader:`uniform vec3 e,d;uniform float t,on;varying float a;void main(){vec3 p=position+vec3(sin(t*.1+position.y),-t*.03,cos(t*.13+position.x))*.6;p=mod(p-e,12.)-6.+e;vec3 r=p-e;float l=length(r);float c=dot(r/l,d);a=on*smoothstep(.86,.97,c)*smoothstep(6.,1.5,l)*smoothstep(.2,.8,l)*.35;vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(6.,9./-q.z);}`,
 fragmentShader:`varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.93,.8)*a*smoothstep(.5,.0,r),1.);}`});
 const o=new T.Points(g,m);o.frustumCulled=false;scene.add(o);return m.uniforms})();


// ---------- collision ----------
const gn0=V();function slide(a,b,r,o){const p=a.clone(),n=Math.max(1,Math.ceil(a.distanceTo(b)/.1)),s=b.clone().sub(a).divideScalar(n),q={};let hit=false;for(let i=0;i<n;i++){p.add(s);pushOut(p,r,q);if(q.hit)hit=true}o.hit=hit&&q.hit;return p}function pushOut(p,r,out){ // sphere against boxes; returns the strongest floor-like normal
 let ground=false,hit=false;
 for(let k=0;k<2;k++){{const R=level.R()-7;p.x=clamp(p.x,-R,R);p.z=clamp(p.z,-R,R);const h=level.gy(p.x,p.z);if(p.y<h+r*1.8){const n=level.gn(p.x,p.z,gn0),d=(p.y-h)*n.y;if(d<r){hit=true;if(n.y>.6||p.y<h-1){p.y=h+r/n.y;ground=true}else p.addScaledVector(n,r-d)}}const c=level.ceil(p.x,p.z);if(p.y>c-r){p.y=c-r;hit=true}}
  for(const b of level.near(p.x,p.z)){if(b.off)continue;if(b.ramp){if(p.x>b.x0-r&&p.x<b.x1+r&&p.z>b.z0&&p.z<b.z1){const h=b.ramp[0]+(b.ramp[1]-b.ramp[0])*(p.z-b.z0)/(b.z1-b.z0);if(p.y<h+r&&p.y>h-.9){p.y=h+r;ground=hit=true}else if(p.y<=h-.9&&p.y>h-.9-r){p.y=h-.9-r;hit=true}}continue}const x=clamp(p.x,b.x0,b.x1),y=clamp(p.y,b.y0,b.y1),z=clamp(p.z,b.z0,b.z1);let dx=p.x-x,dy=p.y-y,dz=p.z-z,d=dx*dx+dy*dy+dz*dz;
   if(d>r*r)continue;hit=true;
   if(d>1e-9){d=Math.sqrt(d);const s=(r-d)/d;p.x+=dx*s;p.y+=dy*s;p.z+=dz*s;if(dy/d>.6)ground=true}
   else{const e=[p.x-b.x0,b.x1-p.x,p.y-b.y0,b.y1-p.y,p.z-b.z0,b.z1-p.z],m=Math.min(...e),i=e.indexOf(m);p[i<2?'x':i<4?'y':'z']+=(i%2?1:-1)*(m+r);if(i==3)ground=true}}}
 if(out)out.hit=hit;return ground}
const solid=()=>false;
function sees(a,b){const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.5);for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n,z=a.z+(b.z-a.z)*i/n;if(level.gy(x,z)>y+.2)return false;for(const q of level.near(x,z))if(x>q.x0&&x<q.x1&&y>q.y0&&y<q.y1&&z>q.z0&&z<q.z1)return false}return true}

// ---------- state ----------

let grav=1,load=null;const vel=V(),P={yaw:0,pitch:0,eye:1.12,ground:false,stride:0,crouch:false};

let mode='menu',started=false,time=0,hard=1,scare=null,noises=[],host=true,nz=0,nr=0,tickN=0,gap=0,savedPos=null,look=V(0,0,-1),zone=0,md=0,ride=null,rode=null,lite=false,crashed=false,warp=0;

const xr=()=>ren.xr.isPresenting,eye=()=>{if(!xr())return rig.position.clone();rig.updateMatrixWorld();return rig.localToWorld(cam.position.clone())};

const center=(c,r)=>V(c*C+C/2,0,r*C+C/2);

// VR text panel
const pc=document.createElement('canvas');pc.width=1024;pc.height=160;const ptex=new T.CanvasTexture(pc),panel=new T.Mesh(new T.PlaneGeometry(1.1,.172),new T.MeshBasicMaterial({map:ptex,transparent:true,depthTest:false,fog:false,toneMapped:false}));panel.position.set(0,-.28,-1.2);panel.renderOrder=99;panel.visible=false;cam.add(panel);
const black=new T.Mesh(new T.SphereGeometry(.3,12,8),new T.MeshBasicMaterial({color:0,side:T.BackSide,transparent:true,opacity:0,depthTest:false,fog:false}));black.renderOrder=98;cam.add(black);
let sayT=0;function say(t,s=4){$('say').textContent=t;$('say').style.opacity=1;sayT=s;const g=pc.getContext('2d');g.clearRect(0,0,1024,160);g.font='600 46px Saira,sans-serif';g.textAlign='center';g.fillStyle='#fff';g.shadowColor='#000';g.shadowBlur=12;g.fillText(t,512,95,1000);ptex.needsUpdate=true}
const tcv=document.createElement('canvas');tcv.width=768;tcv.height=128;const ttex=new T.CanvasTexture(tcv),tpan=new T.Mesh(new T.PlaneGeometry(.9,.15),new T.MeshBasicMaterial({map:ttex,transparent:true,depthTest:false,fog:false,toneMapped:false}));tpan.position.set(0,.42,-1.3);tpan.renderOrder=99;tpan.visible=false;cam.add(tpan);let ttx='';
function banner(t){if(t===ttx)return;ttx=t;$('timer').textContent=t;$('timer').hidden=!t;const g=tcv.getContext('2d');g.clearRect(0,0,768,128);g.font='600 44px Saira,sans-serif';g.textAlign='center';g.fillStyle='#fff';g.shadowColor='#000';g.shadowBlur=10;t.split('\n').forEach((l,i)=>g.fillText(l,384,48+i*54,750));ttex.needsUpdate=true}

function hud(){$('obj').textContent=`${fmt(self.gold)} shiny stones\n${NAMES[W.map]||''}`}

// ---------- coming and going ----------
const alone=()=>!net.on||!net.others().length,myId=()=>net.on&&net.me()||'me',roles=()=>window.claude?.roles,bans=()=>window.claude?.bans;
function place(p,yaw=0){P.yaw=yaw;P.pitch=0;vel.set(0,0,0);hist.length=0;rig.rotation.y=yaw;rig.position.set(p.x,p.y+P.eye,p.z);if(xr())rig.position.sub(cam.position.clone().setY(0).applyAxisAngle(V(0,1,0),yaw));warp++;rig.updateMatrixWorld(true);zone=level.cull(eye());for(const h of hands){h.touch=h.was=false;h.last=null;h.pos.copy(rig.position)}}
const goHome=()=>{if(W.map!='forest')goMap('forest');place(V(rnd(5)-2.5,PY,6+rnd(2)),0)};
const CAP=20;let ready=0;const adopt=h=>{const N=(v,a,b)=>Number.isFinite(v)?clamp(v,a,b):a;if(W.map=='emc'){if(scare||!crowd)return;const e=eye(),S=new Map();for(const a of h.m.slice(0,60))if(Array.isArray(a)&&Number.isInteger(a[5])&&a[5]>=0&&a[5]<ALL.length)S.set(a[5],{x:N(a[0],-400,400),z:N(a[1],-400,400),r:N(a[2],-1e4,1e4),s:N(a[3],0,14),st:N(a[4],0,1)});for(const m of[...mons]){const n=S.get(m.id);if(!n||Math.hypot(n.x-e.x,n.z-e.z)>(m.huge?165:100))sleep(m)}let made=0;for(const[id,n]of S){let m=mons.find(m=>m.id===id);if(!m&&made<2&&Math.hypot(n.x-e.x,n.z-e.z)<(ALL[id].huge?150:90)){const c=crowdOf(id);c.on=true;made++;m=makeMon(c.o,id%40,c.p,id);m.g.position.set(n.x,level.gy(n.x,n.z),n.z);mons.push(m)}if(m)m.net=n}return}mons.forEach((m,i)=>{const a=Array.isArray(h.m[i])?h.m[i]:null;if(a)m.net={x:N(a[0],-400,400),z:N(a[1],-400,400),r:N(a[2],-1e4,1e4),s:N(a[3],0,14),st:N(a[4],0,1)}})};
const snapshot=()=>{const R=v=>Math.round(v*10)/10;return{v:net.term,m:mons.map(m=>[R(m.g.position.x),R(m.g.position.z),Math.round(m.g.rotation.y*100)/100,R(m.sp||0),m.st||0,...(m.id>=0?[m.id]:[])])}};
function online(){if(crashed||!friends||net.on||!net.room||!ready)return;if(net.others().length>=CAP){say('This lobby is full (20 players).',5);pc0.tell('That lobby is full.');note=time+5;if(net.code)joinCode('');else joinCode('OPEN2');return}const b=net.best();net.start();if(b&&!b.me){host=false;adopt(b.h)}else{net.claim();host=true}}

let trip=0,busy=false,note=0;async function joinCode(code){if(busy)return;if(kicked&&!(window.claude?.owner&&code.length>=10)){kicked=false;rejB.set('IN THE LOBBY',0x1f7a44)}if(window.claude?.owner&&code.length>=10){pc0.tell('Checking...');note=time+4;if(await window.claude.owner(code)){pc0.code='';becomeOwner();pc0.tell('Welcome, owner.');note=time+5;return}}if(!net.base){pc0.tell('Could not connect. Check your internet.');return}
 if(net.on&&code===net.code){pc0.tell('You are already in this lobby.');note=time+3;return}busy=true;pc0.tell('Joining...');friends=true;ready=0;const id=++trip;dropAll();
 try{await net.go(code,x=>{if(x=='lost'){say('Lost that code. You are back in the open lobby.',5);ready=1;online()}who()})}catch(e){busy=false;ready=1;pc0.tell('Could not join. Try again.');note=time+5;online();return}
 for(const f of pals)if(f.peer)f.free();resetItems();host=true;resetMons();setTimeout(()=>{busy=false;if(id==trip){ready=1;online();if(net.on&&host)say(code?'Lobby '+code+' is open. Tell your friends the code.':'You are in the open lobby.',5)}},2500)}
function labStatus(){if(busy||time<note)return;if(kicked){pc0.tell('You were kicked. Press REJOIN LOBBY.');return}const n=net.others().length+1;pc0.tell(!net.base?'Could not connect. Check your internet.':!net.on?'Not connected yet.':(net.code?'In lobby '+net.code:'In the open lobby')+`: ${n} ${n==1?'player':'players'}`)}
function becomeOwner(){staff=true;const r=roles();if(r&&r.get(self.id)?.why!==4)r.set(self.id,self.name.trim()||'OWNER',4,true).catch(()=>{});paintBoard();labels();paintStaff()}
function begin(){net.leave();host=true;scare=null;mode='play';goHome();fade(0);$('menu').hidden=true;$('bar').hidden=xr()||!started;$('hud').hidden=false;$('touch').hidden=!touch||xr();hud();online()}
function play(){started=true;$('start').hidden=true;$('bar').hidden=xr();snd.start();say('You are in the pillar. Monsters cannot come in here.',5);setTimeout(()=>say('Go up the ramp for the tunnels, or jump down the hole into the forest.',8),6000)}
function pause(){if(mode!='play'||xr()||!started)return;mode='pause';pc0.typing=false;$('bar').hidden=true;$('menu').hidden=false;who();$('blurb').textContent='Monsters and friends keep moving while you are in here.'}
function resume(){mode='play';$('bar').hidden=xr();$('menu').hidden=true}
function fade(v){$('fade').style.opacity=v;black.material.opacity=v}
function noise(p,r){noises.push({p:p.clone(),r,t:time});nz++;nr=r}
let friends=true;function who(){const p=net.others().length;$('who').textContent=!net.room?'Could not connect to other players, so this is a solo game. Check your internet, then reload.':p?`${p} ${p==1?'player is':'players are'} in the lobby with you${net.code?' (code '+net.code+')':''}.`:'No friends here yet. They join by opening this same page.'}
function crash(why,day){if(crashed)return;crashed=true;dropAll();$('crashT').textContent=why?'You are banned':'You were kicked';$('crashP').textContent=why?`The owner banned you from Purplefishes Gorilla Terror. ${day?'It lasts one day.':'This does not run out.'}`:'The owner kicked you. Your shiny stones and cosmetics are all saved.';$('rejoin').hidden=!!why;save();net.leave();for(const f of pals)if(f.peer)f.free();try{ren.xr.getSession()?.end()}catch(e){}document.exitPointerLock?.();snd.crash();$('crash').hidden=false;$('hud').hidden=$('bar').hidden=$('touch').hidden=true}
$('rejoin').onclick=()=>{crashed=false;$('crash').hidden=true;started=true;snd.start();begin()};

// ---------- input ----------
const key={},touch=matchMedia('(pointer:coarse)').matches;
const lock=()=>{try{const p=ren.domElement.requestPointerLock?.();p?.catch?.(()=>{})}catch(e){}};
let locked=false;document.addEventListener('pointerlockchange',()=>{const l=!!document.pointerLockElement;if(locked&&!l)pause();locked=l});
addEventListener('keydown',e=>{if(e.target.matches?.('input,button,summary')&&mode!='play')return;if(mode=='play'&&pc0.typing){if(e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();if(e.key=='Escape'){pc0.typing=false;pc0.draw()}else pc0.type(e);return}key[e.code]=true;if(mode!='play'||!started)return;if(['Space','Tab','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();if(e.repeat)return;
 if(e.code=='KeyE'){if(pc0.near&&!mine()){pc0.typing=true;for(const k in key)key[k]=false;pc0.draw()}else grabKey()}if(e.code=='KeyG')dropAll();if(e.code=='KeyB')permaKey();if(e.code=='KeyF')toggleLamp();if(e.code=='KeyQ')useItem();if(e.code=='KeyM'||e.code=='Tab'){drawMap();$('map').hidden=!$('map').hidden}if(e.code=='Escape'&&!locked)pause()});
addEventListener('keyup',e=>key[e.code]=false);addEventListener('blur',()=>{for(const k in key)key[k]=false});
const turn=(x,y)=>{P.yaw-=x*.0023;P.pitch=clamp(P.pitch-y*.0023,-1.45,1.45)};
const stick={id:null,x:0,y:0,ox:0,oy:0};let drag=null;
const cv=ren.domElement,ray=new T.Raycaster();function clickKey(e){if(xr())return false;const p=locked?new T.Vector2(0,0):new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(p,cam);const o=ray.ray.origin,d=ray.ray.direction,k=pc0.near&&pc0.aim(o,d);if(k){pc0.press(k.k);return true}let b=null,t=9;for(const x of[...buttons,...screens])if(x.g.visible){const q=x.aim(o,d);if(q<t){t=q;b=x}}if(b){b.press();return true}const i=aimItem(o,d);if(hamHeld){hamSwing=1;return locked}if(i&&!mine()){take(i,1);return locked||touch}if(mine()&&locked){useItem();return true}return false}
addEventListener('pointerdown',()=>snd.start());addEventListener('keydown',()=>snd.start());
cv.addEventListener('pointerdown',e=>{if(mode!='play'||!started||clickKey(e))return;if(e.pointerType=='mouse'&&!locked)lock();if(e.pointerType!='mouse'&&e.clientX<innerWidth*.45&&stick.id===null)Object.assign(stick,{id:e.pointerId,ox:e.clientX,oy:e.clientY});else drag={id:e.pointerId,x:e.clientX,y:e.clientY}});
addEventListener('pointermove',e=>{if(mode!='play')return;if(locked)return turn(e.movementX,e.movementY);if(e.pointerId===stick.id){stick.x=clamp((e.clientX-stick.ox)/55,-1,1);stick.y=clamp((e.clientY-stick.oy)/55,-1,1)}else if(drag&&e.pointerId==drag.id){turn((e.clientX-drag.x)*2,(e.clientY-drag.y)*2);drag.x=e.clientX;drag.y=e.clientY}});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerId===stick.id)Object.assign(stick,{id:null,x:0,y:0});if(drag&&drag.id==e.pointerId)drag=null});
const toggleLamp=()=>{lampOn=!lampOn;snd.click()};
$('tj').onpointerdown=()=>key.Space=true;$('tj').onpointerup=()=>key.Space=false;$('tf').onclick=toggleLamp;$('tr').onclick=()=>{key.ShiftLeft=!key.ShiftLeft;$('tr').setAttribute('aria-pressed',key.ShiftLeft)};$('tm').onclick=()=>{drawMap();$('map').hidden=!$('map').hidden};
$('tg').onclick=()=>grabKey();$('tu').onclick=()=>useItem();
$('map').onclick=()=>$('map').hidden=true;
$('set').onclick=()=>pause();$('hop').onclick=()=>$('vr').onclick();$('here').onclick=e=>{e.stopPropagation();play();if(!touch)lock();else document.documentElement.requestFullscreen?.().catch(()=>{})};
$('play').onclick=()=>{resume();if(!touch)lock()};
$('sound').onclick=e=>{const on=e.target.getAttribute('aria-pressed')!='true';e.target.setAttribute('aria-pressed',on);snd.mute(!on)};
for(const b of document.querySelectorAll('[data-d]'))b.onclick=()=>{hard=+b.dataset.d;document.querySelectorAll('[data-d]').forEach(o=>o.setAttribute('aria-pressed',o==b))};
$('bri').oninput=e=>{U.bri.value=+e.target.value;store('s9bri',e.target.value)};{const b=store('s9bri');if(b){$('bri').value=b;U.bri.value=+b}}
$('vr').onclick=async()=>{const n={set textContent(t){$('note').textContent=$('snote').textContent=t;say(t,9)}};if(!navigator.xr){n.textContent='No headset found. Press Play here instead.';return}
 try{const w=window.earlyVR;window.earlyVR=null;await earlySet;const s=await w||ren.xr.getSession()||await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor']});if(ren.xr.getSession()!==s)await ren.xr.setSession(s);s.addEventListener('visibilitychange',()=>snd.hold(s.visibilityState=='hidden'));for(const k of['selectstart','squeezestart'])s.addEventListener(k,()=>{if(snd.c?.state=='suspended'&&!crashed&&s.visibilityState!='hidden')snd.start()});panel.visible=true;scene.traverse(o=>{if(o.isSkinnedMesh&&o.parent.children.filter(c=>c.isSkinnedMesh).indexOf(o)%2)o.visible=false});lite=true;play();if(mode=='pause')resume();if(!scare)goHome();$('bar').hidden=true;$('touch').hidden=true;$('map').hidden=true;pc0.typing=false;
  s.addEventListener('end',()=>{snd.hold(false);panel.visible=false;cam.position.set(0,0,0);cam.rotation.set(0,0,0);size();$('bar').hidden=false;$('touch').hidden=!touch;if(crashed){$('bar').hidden=$('touch').hidden=true;return}P.eye=1.12;if(!scare)goHome()})}
 catch(e){if(quietVR)$('snote').textContent='Press anywhere to jump into VR.';else n.textContent=headset?'VR could not start here: '+e.message:'No headset found. Press Play here instead.'}quietVR=false};
// Straight into VR. An installed app may do this by itself; a normal browser tab needs one press first, so the whole start screen is the button.
let quietVR=false,headset=false;const hopVR=q=>{if(crashed||xr()&&started)return;quietVR=q;$('vr').onclick()};
$('start').addEventListener('click',e=>{if(headset&&!e.target.closest('button'))hopVR(false)});
navigator.xr?.addEventListener?.('sessiongranted',()=>{const go=()=>booted?hopVR(true):setTimeout(go,200);go()});
function autoVR(){headset=true;$('snote').textContent='Press anywhere to jump into VR.';const app=window.getDigitalGoodsService!==undefined&&matchMedia('(display-mode:standalone),(display-mode:fullscreen),(display-mode:minimal-ui)').matches||matchMedia('(display-mode:standalone)').matches;if(window.earlyVR||app||navigator.userActivation?.isActive)hopVR(true)}


// ---------- player ----------
function moveDesk(dt){if(mods.fly){const s=Math.sin(P.yaw),c=Math.cos(P.yaw),x=(key.KeyD?1:0)-(key.KeyA?1:0)+stick.x,z=(key.KeyS?1:0)-(key.KeyW?1:0)+stick.y,y=(key.Space?1:0)-(key.KeyC||key.ControlLeft?1:0),k=key.ShiftLeft?14:7;vel.set((x*c+z*s)*k,y*k*.6,(z*c-x*s)*k)}
 let mx=(key.KeyD||key.ArrowRight?1:0)-(key.KeyA||key.ArrowLeft?1:0)+stick.x,mz=(key.KeyS||key.ArrowDown?1:0)-(key.KeyW||key.ArrowUp?1:0)+stick.y;if(ride||load||ogT||!started||held()){mx=mz=0}const l=Math.hypot(mx,mz);if(l>1){mx/=l;mz/=l}
 const s=Math.sin(P.yaw),c=Math.cos(P.yaw),wx=mx*c+mz*s,wz=mz*c-mx*s,p=rig.position;
 const vent=false;P.crouch=vent||!mods.fly&&(key.KeyC||key.ControlLeft);
 const running=key.ShiftLeft&&!P.crouch&&l>.1,sp=(P.crouch?1.7:running?5.5:3.1)*(look3()?KIND().boost:1)*(mods.speed?1.9:1)*fast(),k=1-Math.exp(-dt*(leap>0?.6:P.ground?11:2.5));leap-=dt;
 if(!mods.fly){vel.x+=(wx*sp-vel.x)*k;vel.z+=(wz*sp-vel.z)*k}if(!mods.fly)vel.y-=13*grav*dt;
 if(key.Space&&P.ground&&!vent&&!ride&&!mods.fly&&!heldBy){vel.y=5.4;P.ground=false;snd.slap(.5);noise(p,7)}
 const tall=P.crouch?.6:look3()?KIND().eye:1.12,old=P.eye;P.eye+=(tall-P.eye)*(1-Math.exp(-dt*10));
 let feet=p.clone();feet.y-=old-.26;const was=P.ground,vy=vel.y;feet.addScaledVector(vel,dt);const before=feet.clone();P.ground=pushOut(feet,.26);
 if(P.ground&&vel.y<0)vel.y=0;const dx=feet.x-before.x,dz=feet.z-before.z;if(Math.hypot(dx,dz)>1e-4){const n=Math.hypot(dx,dz),d=(vel.x*dx+vel.z*dz)/n;if(d<0){vel.x-=dx/n*d;vel.z-=dz/n*d}}
 p.set(feet.x,feet.y+P.eye-.26,feet.z);const hd=p.clone();pushOut(hd,.2);p.x=hd.x;p.z=hd.z;if(hd.y<p.y){p.y=hd.y;if(vel.y>0)vel.y=0}
 if(P.ground&&!was&&vy<-3){snd.slap(.8);noise(p,8)}
 const v=Math.hypot(vel.x,vel.z);if(P.ground&&v>.4){const o=P.stride;P.stride+=v*dt*(running?.95:1.25);if(Math.floor(P.stride)!=Math.floor(o)){snd.slap(running?.6:P.crouch?.08:.25);noise(p,running?14:P.crouch?1.5:5)}}
 rig.rotation.set(0,P.yaw,0);const bob=calm?0:Math.sin(P.stride*Math.PI*2)*.018*Math.min(v,5)/3;cam.position.set(0,bob,0);cam.rotation.set(P.pitch,0,calm?0:Math.sin(P.stride*Math.PI)*.006*v/3);
 // knuckle-run arm animation
 rig.updateMatrixWorld();for(const h of hands){const ph=(P.stride+(h.s>0?.5:0))%1,a=Math.min(v/2.5,1)*(P.ground?1:.3),sw=Math.cos(ph*Math.PI*2),up=Math.max(0,Math.sin(ph*Math.PI*2));
  const q=V(h.s*(.25-.02*a),-.3-.07*a+up*.15*a+Math.sin(time*1.6)*.006,-.56-sw*.17*a);if(!P.ground)q.y+=.12;if(pc0.near)q.y-=.2;q.applyEuler(new T.Euler(P.pitch*.55,0,0));cam.parent.localToWorld(q);h.pos.lerp(q,1-Math.exp(-dt*26));if(h.pos.distanceTo(q)>1)h.pos.copy(q);
  h.h.group.position.copy(h.pos);h.h.group.rotation.set(P.pitch*.55+.35-up*.5*a,P.yaw+h.s*.12,h.s*-.25,'YXZ');h.curl+=((.35+.5*a*(1-up))-h.curl)*.2;h.h.curl(h.curl,h.curl,h.curl*.6)}
}
const hist=[];
// how much longer your arms are than an ape's
const reach=()=>look3()?Math.max(1,KIND().eye/.72):1,grip=(h,e)=>{const w=h.c.getWorldPosition(V()),k=h.reach=reach();return k==1?w:w.sub(e).multiplyScalar(k).add(e)};
// Your body follows your hands with a little give, and a jump is the average speed of your last tenth of a second. So one quick tap can't launch you
let swung=false;
// ---------- moving with your arms ----------
// A hand only counts as touching while you push it INTO something. Resting it against a wall or a branch does not hold you up, so gravity always works.
// Pushing moves your body the other way, and letting go throws you with the average speed of your last tenth of a second.
const JUMP=6.5;
function touchSweep(a,b,o){const p=a.clone(),n=Math.max(1,Math.ceil(a.distanceTo(b)/.045)),s=b.clone().sub(a).divideScalar(n),q={},was=V(),nr=V();o.hit=false;
 for(let i=0;i<n;i++){p.add(s);was.copy(p);pushOut(p,.07,q);if(!q.hit)continue;nr.copy(p).sub(was);if(nr.lengthSq()<1e-12||nr.dot(s)>=-1e-9)continue;
  o.hit=true;nr.normalize();const left=b.clone().sub(was);left.addScaledVector(nr,-left.dot(nr));p.addScaledVector(left,.03);pushOut(p,.075);return p}return p}
function moveVR(dt){leap-=dt;const rt=Math.max(dt,rawDt);rig.updateMatrixWorld();const e=eye(),mv=V(),free=mods.fly||time<=launchT,old=rig.position.clone(),drop=clamp(19.6*rt*rt,.006,.03);let n=0,any=false,both=0;
 const where=(h,e)=>{const t=grip(h,e);return t.sub(e).clampLength(0,1.3*h.reach).add(e)};
 for(const h of hands){if(!h.src){h.touch=h.was=false;h.last=null;continue}h.c.updateMatrixWorld();const t=where(h,e);if(!h.last||h.last.distanceTo(e)>4)h.last=slide(e,t,.075,{});const o={},b=t.clone();b.y-=drop;const q=touchSweep(h.last,b,o);h.hit=o.hit&&!free;if(h.hit){any=true;mv.add((h.was?h.last:q).clone().sub(t))}if(h.hit||h.was)both++}
 if(any){if(both>1)mv.multiplyScalar(.5);mv.clampLength(0,14*rt);vel.set(0,0,0)}
 else if(mods.fly){const ax=q=>{const h=hands.find(h=>h.src&&side(h)==q);return h?.src.gamepad?.axes[3]||0},dz=v=>Math.abs(v)>.15?v:0;vel.copy(look).multiplyScalar(-dz(ax(1))*(mods.speed?13:7));vel.y+=-dz(ax(-1))*5;mv.copy(vel).multiplyScalar(dt)}
 else{vel.y-=9.8*grav*dt;mv.copy(vel).multiplyScalar(dt)}
 // the head goes first and cannot pass through anything, then the body hangs under it
 const o={},hd=slide(e,e.clone().add(mv),.17,o),bh=.26,body=hd.clone();body.y-=bh;const g=pushOut(body,.19);hd.copy(body);hd.y+=bh;rig.position.add(hd.sub(e));
 const real=rig.position.clone().sub(old).divideScalar(rt);if(real.length()>40)real.setLength(40);if(mods.fly)hist.length=0;else{hist.push([real,rt]);let w=0,k=hist.length;while(k>0&&w<.11)w+=hist[--k][1];hist.splice(0,k)}
 rig.updateMatrixWorld();const e2=eye();let touching=any;
 for(const h of hands){if(!h.src)continue;const t=where(h,e2),q={};let p=touchSweep(h.last,t,q);const hit=h.hit||q.hit&&!free;if(p.distanceTo(t)>.9){p=slide(e2,t,.075,{});h.hit=false;h.was=false;h.touch=false}else{if(hit&&!h.touch){const sp=t.distanceTo(h.raw||t)/dt;snd.slap(clamp(sp/6,.05,.8));noise(t,clamp(sp*2.2,1,14));h.src.gamepad?.hapticActuators?.[0]?.pulse?.(clamp(sp/6,.1,.8),40)}h.touch=h.was=hit;if(hit)touching=true}h.last=p;h.raw=t;h.t=t}
 if(!mods.fly&&!free){if(touching){const a=V();let w=0;for(const[v,t]of hist){a.addScaledVector(v,t);w+=t}a.divideScalar(w||1);const q=mods.speed?1.8:1;if(a.length()>.4)vel.copy(a.multiplyScalar(1.1*q).clampLength(0,JUMP*q));else vel.set(0,0,0)}
  else if(o.hit||g){const s=g?Math.exp(-rt*2.5):1;vel.x=real.x*s;vel.z=real.z*s;vel.y=Math.min(vel.y,real.y);if(g)vel.y=Math.max(vel.y,0)}}
 rig.updateMatrixWorld();
 for(const h of hands){if(!h.src){const q=eye().add(V(h.s*.25,-.45,0).applyAxisAngle(V(0,1,0),rig.rotation.y));h.pos.copy(q);h.h.group.position.copy(q);continue}const w=h.last||grip(h,eye());h.pos.copy(w);h.h.group.position.copy(w);h.c.getWorldQuaternion(h.h.group.quaternion);
  const gp=h.src.gamepad,b=i=>gp?.buttons[i]?.value||0;{const q=1-Math.exp(-dt*22),on=i=>gp?.buttons[i]?.touched||b(i)>.05,A=b(0)>.05?.34+b(0)*.66:on(0)?.3:.02,G=.08+b(1)*.92,TH=[3,4,5].some(on)?.85:.05+b(1)*.25;h.ca+=(A-h.ca)*q;h.cb+=(G-h.cb)*q;h.cc=(h.cc??.1)+(TH-(h.cc??.1))*q}h.h.curl(h.ca,h.cb,h.cc);
  if(h.src.handedness=='right'){const x=gp?.axes[2]||0;if(Math.abs(x)>.7&&!h.old.x){const p=eye(),a=-Math.sign(x)*Math.PI/4;rig.rotation.y+=a;const d=rig.position.clone().sub(p).applyAxisAngle(V(0,1,0),a);rig.position.copy(p).add(d);h.old.x=1;for(const k of hands)k.last=null}if(Math.abs(x)<.3)h.old.x=0;
   const f=b(4)>.5,B=b(5)>.5;if(f&&!h.old.f)toggleLamp();h.old.f=f;if(B&&!h.old.B&&!permaKey())toggleLamp();h.old.B=B}else{const y=b(5)>.5,f=b(4)>.5;if(y&&!h.old.y){drawMap(mapCv);mapOn=time+6}h.old.y=y;h.old.f=f}}}
function forearms(){const e=eye(),y=Math.atan2(-look.x,-look.z),r=V(Math.cos(y),0,-Math.sin(y));for(const h of hands){const side=xr()?(h.src?.handedness=='left'?-1:1):h.s;const big=xr()?1+(Math.max(1,h.reach||1)-1)*.6:1;if(xr())h.h.group.scale.set(-side*1.15*big,1.15*big,1.15*big);
  const sh=e.clone().addScaledVector(r,side*.2*big);sh.y-=.3*big;const w=V(0,0,.07).applyQuaternion(h.h.group.quaternion).add(h.h.group.position);h.f.position.copy(w);h.f.lookAt(sh);h.f.scale.set(big,big,big>1?Math.max(1,w.distanceTo(sh)/.36):1);{const i=side<0?0:1,gone=limbs>>i&1||limbs>>(2+i)&1;h.f.visible=h.h.group.visible=(mode=='play'||md)&&!scare&&!gone}}}


const buttons=[],screens=[],props=[],addProp=(o,x,z,r=34)=>{props.push({o,x,z,r,q:W.build});return o},btn=o=>{const b=new Button(scene,o);buttons.push(b);addProp(b.g,o.x,o.z,30);return b},scr=(o,x=o.x,z=o.z)=>{const s=new Screen(o.on||scene,o);screens.push(s);if(!o.on)addProp(s.g,x,z,34);return s};
// ---------- small stand-ins: nothing is carried around in this game ----------
const items=[],mine=()=>null,aimItem=()=>null,take=()=>false,dropAll=()=>{},useItem=()=>{},resetItems=()=>{},permaKey=()=>false;let hamHeld=null,hamSwing=0;
const inMap=k=>{W.build=k};
// ---------- the spawn room: computer, the long table of maps, who is here ----------
inMap('forest');Computer.y=PY;const pc0=new Computer(scene,mats,-6.3,-9.9,self,()=>{if(foul(self.name)){self.name='';snd.no();say('That name is not allowed here.',4)}dress();save()},()=>snd.click(),c=>joinCode(c),()=>[],pid);addProp(pc0.g,-6.3,-9.9,40);level.colF=[[-7.35,-5.25,PY,PY+.43,-10,-8.8],[-6.9,-5.7,PY+.4,PY+1.5,-10,-9.4]];
const sig=t=>{let h=2166136261;for(const c of 's9~'+t)h=Math.imul(h^c.charCodeAt(0),16777619);return(h>>>0).toString(36)};
const BAD={in:['eektz6','19h0aby','1c8o54d','sdsxr3','1ot9bhk','ar31wg','fqvwdy','frapzm','os5ps9','5zzuvx','1tr1pey','1wtyr5v','rb2195'],is:['1h83y73','1g247cn','k18u7l','18msqq4','j8lqqe','13jr9iq','1ypzeyy','1qt9eol','il2kzq','1af73no','1yd0ng5','16n1hit','otfav8']},foulC=new Map();
function foul(n){n=String(n||'').toUpperCase();if(foulC.has(n))return foulC.get(n);const M={0:'O',1:'I',2:'Z',3:'E',4:'A',5:'S',6:'G',7:'T',8:'B',9:'G'},t=n.replace(/[0-9]/g,c=>M[c]).replace(/[^A-Z]/g,''),sq=t.replace(/([AEIOU])\1+/g,'$1').replace(/(.)\1{2,}/g,'$1$1'),words=n.replace(/[0-9]/g,c=>M[c]).split(/[^A-Z]+/);let bad=false;for(const w of[t,sq])for(let l=3;l<=9&&!bad;l++)for(let i=0;i+l<=w.length;i++)if(BAD.in.includes(sig('w'+w.slice(i,i+l)))){bad=true;break}if(!bad)bad=[...words,...words.map(w=>w.replace(/S$/,'')),t].some(w=>BAD.is.includes(sig('w'+w)));if(foulC.size>400)foulC.clear();foulC.set(n,bad);return bad}
const TX=-8.9,tableM=mat(0x4a3560,{roughness:.5});{const g=new T.Group();g.position.set(TX,PY,1.2);scene.add(g);addProp(g,TX,1.2,40);mesh(new T.BoxGeometry(1.5,.12,13.4),tableM,g,0,.82,0);mesh(new T.BoxGeometry(.16,.3,13.4),tableM,g,.72,.66,0);for(const z of[-6.4,-2.1,2.1,6.4])mesh(new T.BoxGeometry(1.2,.8,.16),tableM,g,0,.4,z);mesh(new T.BoxGeometry(.03,.04,13.4),new T.MeshBasicMaterial({color:0xb060ff}),g,.81,.84,0);level.colF.push([TX-.75,TX+.8,PY,PY+.88,-5.5,7.9])}
const tblT=text(6.4,.42,'ALL '+ALL.length.toLocaleString('en-US')+' MONSTERS. PRESS A MAP TO SEE WHO LIVES THERE',{bg:'#0a0514',fg:'#d9a8ff'});tblT.position.set(-9.93,PY+3.2,2.4);tblT.rotation.y=Math.PI/2;scene.add(tblT);addProp(tblT,-9.9,2.4,40);
// ---------- the monster shelf: every monster in the game, each as big as your hand ----------
// All of them together are one single drawing (little pictures standing on the steps). The few right in front of your face turn into the real, moving thing
const MINI=.17,ROWS_=12,COLS_=88,CELL=32,shelfAt=i=>{const c=Math.floor(i/ROWS_),r=i%ROWS_;return V(TX+.6-r*.128,PY+.9+r*.135,-5.42+(c+.5)*.15+(r&1?.05:0))};
{const m=mat(0x2a1f42,{roughness:.7}),e=new T.MeshBasicMaterial({color:0x7a3ad0});for(let r=0;r<ROWS_;r++){const x=TX+.664-r*.128,y=PY+.9+r*.135,w=x-(TX-1.08);const a=mesh(new T.BoxGeometry(w,.135,13.3),m,scene,x-w/2,y-.068,1.2);addProp(a,TX,1.2,40);const q=mesh(new T.BoxGeometry(.006,.012,13.3),e,scene,x+.002,y-.01,1.2);addProp(q,TX,1.2,30)}level.colF.push([TX-1.1,TX+.25,PY+.8,PY+1.5,-5.5,7.9],[TX-1.1,TX-.35,PY+1.4,PY+2.4,-5.5,7.9])}
const shelfOrder=ALL.map((o,id)=>id).sort((a,b)=>ORDER.indexOf(ALL[a].map)-ORDER.indexOf(ALL[b].map)||a-b),shelfPos=shelfOrder.map((id,i)=>shelfAt(i)),stage=[],real=new Map();let shown='',shelf=null,hideA=null,onA=null,shT=0,lastE=V();
{const g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1.4,1.4).translate(0,.62,0);g.index=q.index;for(const k of['position','normal','uv'])g.setAttribute(k,q.attributes[k]);const n=shelfOrder.length,at=new Float32Array(n*3),ce=new Float32Array(n);onA=new T.InstancedBufferAttribute(new Float32Array(n).fill(1),1);hideA=new T.InstancedBufferAttribute(new Float32Array(n).fill(1),1);shelfPos.forEach((p,i)=>{at.set([p.x,p.y,p.z],i*3);ce[i]=shelfOrder[i]});g.setAttribute('at',new T.InstancedBufferAttribute(at,3));g.setAttribute('cell',new T.InstancedBufferAttribute(ce,1));g.setAttribute('lit',onA);g.setAttribute('vis',hideA);g.instanceCount=n;
 const tx=new T.Texture();tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;const m=new T.MeshBasicMaterial({map:tx,alphaTest:.45,side:T.DoubleSide,fog:false}),eu={value:V()};m.onBeforeCompile=s=>{s.uniforms.head=eu;s.uniforms.tm=U.time;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 at;attribute float cell,lit,vis;uniform vec3 head;uniform float tm;varying float vL;').replace('#include <uv_vertex>',`#include <uv_vertex>\nvMapUv=(vec2(mod(cell,${CELL}.),${CELL-1}.-floor(cell/${CELL}.))+uv)/${CELL}.;vL=lit;`).replace('#include <begin_vertex>',`#include <begin_vertex>\n{vec3 d=head-at;d.y=0.;d=normalize(d);vec3 r=vec3(d.z,0.,-d.x);float f=tm*(1.7+fract(cell*.37)*1.6)+cell;vec3 q=position*${MINI}*vis;q.x+=sin(f)*.1*q.y;transformed=at+r*q.x+vec3(0.,q.y+abs(sin(f*1.3))*.006*vis,0.);}`);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vL;').replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=vL;')};
 shelf=new T.Mesh(g,m);shelf.frustumCulled=false;shelf.visible=false;shelf.userData.head=eu;scene.add(shelf);const im=new Image();im.onload=()=>{tx.image=im;tx.needsUpdate=true;shelf.userData.ok=true};im.src='minis.webp'}
const tag=text(.62,.1,' ',{bg:'#0a0514',fg:'#fff'});tag.visible=false;scene.add(tag);
// press a map and the monsters that live there light up
function display(k){shown=k;shelfOrder.forEach((id,i)=>{onA.array[i]=k=='emc'||ALL[id].map==k?1.12:.16});onA.needsUpdate=true;mapB.forEach((b,i)=>b.set(NAMES[ORDER[i]],ORDER[i]==k?0x9a40ff:0x2a1c3c))}
function stageStep(e,dt=.016){const on=W.map=='forest'&&e.y>PY-1&&e.y<PY+6&&Math.abs(e.x)<11&&Math.abs(e.z)<12;shelf.visible=on&&!!shelf.userData.ok;if(!on){tag.visible=false;if(real.size){for(const[i,c]of real){scene.remove(c.group);freeMutant(c);hideA.array[i]=1}real.clear();hideA.needsUpdate=true}return}shelf.userData.head.value.copy(e);
 if((shT-=dt)<0){const still=e.distanceTo(lastE)<.25;lastE.copy(e);shT=.22;const L=shelfPos.map((p,i)=>[p.distanceToSquared(e),i]).sort((a,b)=>a[0]-b[0]),keep=new Set(L.slice(0,9).filter(a=>a[0]<2).map(a=>a[1]));let ch=false;for(const[i,c]of real)if(!keep.has(i)){scene.remove(c.group);freeMutant(c);real.delete(i);hideA.array[i]=1;ch=true}
  if(still&&real.size<5){const a=L.slice(0,5).find(a=>a[0]<1.7&&!real.has(a[1]));if(a){const i=a[1],c=makeMutant(ALL[shelfOrder[i]]),f=fitOf(c),k=MINI*f.k;c.group.scale.setScalar(k);c.group.position.copy(shelfPos[i]);c.group.position.y+=f.y*k;c.phase=i;real.set(i,c);scene.add(c.group);hideA.array[i]=0;ch=true}}if(ch)hideA.needsUpdate=true;
  // the name of the one you look at
  let b=-1,bd=.985;const d=V();shelfPos.forEach((p,i)=>{d.copy(p);d.y+=.08;d.sub(e);const l=d.length();if(l>2.6)return;const q=d.dot(look)/l;if(q>bd){bd=q;b=i}});tag.visible=b>=0;if(b>=0){const o=ALL[shelfOrder[b]];tag.write(o.name.toUpperCase()+' - '+NAMES[o.map]);tag.position.copy(shelfPos[b]);tag.position.y+=.27;tag.position.x+=.06;tag.lookAt(e)}}
 for(const[i,c]of real){const p=c.group.position;c.group.rotation.y=Math.atan2(e.x-p.x,e.z-p.z);const q=(time*.32+i*.13)%1;c.animate(time*.75,0,time+i,q<.6?0:q<.85?1:2,false,e)}}
const mapB=ORDER.map((k,i)=>btn({x:TX+.83,y:PY+.6,z:7.3-i*1.75,ry:Math.PI/2,label:NAMES[k],color:0x2a1c3c,w:1.55,h:.3,fn:()=>{snd.click();display(k);snd.voice(V(TX,PY+1,1),['drift','half','pip','subject','hush','orderly','foreman','drift'][i])}}));
// rejoin after you die, and who is in the lobby. The owner also gets kick and ban
const rejB=btn({x:-3.3,y:PY+1.35,z:-9.96,label:'REJOIN LOBBY',color:0x8a1c2c,w:1.9,h:.5,fn:()=>rejoin()});
const board=scr({x:9.94,y:PY+1.75,z:-6.5,ry:-Math.PI/2,w:3.1,h:2.1,px:1000});
function paintBoard(){const L=[{n:self.name.trim()||'GORILLA',f:self.id,me:1},...pals.filter(f=>f.peer).map(f=>({n:f.name,f:f.fid,p:f.peer}))];board.paint(s=>{s.text('IN THIS LOBBY',40,46,46,'#d9a8ff');s.text(kicked?'You were kicked':`${L.length} of ${CAP}`,s.W-40,46,34,kicked?'#ff5a5a':'#9fb0a8','right');L.slice(0,9).forEach((q,i)=>{const y=88+i*62,t=TAGS[tagOf(q.f)];s.g.fillStyle='#1c1428';s.g.fillRect(24,y,s.W-48,54);s.text(q.n,44,y+28,34,'#fff','left',330);if(t)s.text(t[0],390,y+28,28,t[1]);if(q.me)s.text('You',s.W-44,y+28,30,'#7dffb8','right');else if(staff){s.btn('KICK',s.W-360,y+5,150,44,()=>{net.kick(q.p).then(()=>say(q.n+' was kicked.',4),()=>say('Type the owner code at the computer first.',5));snd.click()},'#8a5a10');s.btn('BAN',s.W-196,y+5,150,44,()=>{if(tagOf(q.f)){snd.no();say('You cannot ban staff.',4);return}bans()?.set(q.f,q.n,4,true).then(()=>say(q.n+' is banned.',4),()=>say('Type the owner code at the computer first.',5));snd.click()},'#8e1f14')}else s.text(pid(q.f),s.W-44,y+28,28,'#9fb0a8','right')})})}
{const t=text(3.2,.24,'Player model by FlexoFrogVR',{bg:'#0a0514',fg:'#5dff8a'});t.position.set(9.94,PY+3.02,-6.5);t.rotation.y=-Math.PI/2;scene.add(t);addProp(t,9.9,-6.5,30);const m=text(4.6,1.5,'Swing your arms to run and climb\\nTunnels are upstairs, up the ramp\\nThe hole drops you into the forest\\nPick up SHINY STONES, spend them in CITY'.replace(/\\n/g,'\n'),{bg:'#0a0514',fg:'#e8dcff'});m.position.set(-5.4,PY+2.1,9.93);m.rotation.y=Math.PI;scene.add(m);addProp(m,-5.4,9.9,30)}
// ---------- cosmetics, in the city ----------
inMap('city');const GOODS=ITEMS.map((it,i)=>({...it,i})).filter(it=>!it.only),PER=6,shops=[];
function shopWall(x,z,ry,s){const o={page:0,L:s==null?GOODS:GOODS.filter(g=>g.s==s)};if(!o.L.length)return;o.s=scr({x,y:2.2,z,ry,w:4.2,h:2.36,px:1260});o.t=['HATS','FACES','HANDS'][s];shops.push(o)}
shopWall(-8.42,-3,Math.PI/2,0);shopWall(0,-8.42,0,1);shopWall(8.42,-3,-Math.PI/2,2);
function paintShop(){for(const o of shops){const n=Math.ceil(o.L.length/PER);o.s.paint(s=>{s.text(o.t,40,48,54,'#ff8ae8');s.text(fmt(self.gold)+' shiny stones',s.W-40,48,42,'#fff','right');o.L.slice(o.page*PER,o.page*PER+PER).forEach((it,j)=>{const x=30+j%2*610,y=96+(j>>1)*178,has=self.own.includes(it.i),on=self.wear[it.s]==it.i,ok=self.gold>=it.p;s.g.fillStyle='#221830';s.g.fillRect(x,y,590,162);s.text(it.n,x+24,y+46,40,'#fff','left',540);s.text(has?'Yours':fmt(it.p)+' stones',x+24,y+112,32,has?'#7dffb8':ok?'#ffd23a':'#8a8296');s.btn(on?'TAKE OFF':has?'WEAR':'BUY',x+360,y+76,210,70,()=>{if(has)self.wear[it.s]=on?-1:it.i;else{if(self.gold<it.p){snd.no();say(`You need ${fmt(it.p-self.gold)} more shiny stones. The caves are full of them.`,5);return}self.gold-=it.p;self.own.push(it.i);self.wear[it.s]=it.i;snd.sell();say(`You bought: ${it.n}!`,4)}snd.click();save();dress();labels();hud()},on?'#1f7a44':has?'#2a5a88':ok?'#a8730f':'#33293c','#fff',36)});s.btn('<',30,632,150,64,()=>{o.page=(o.page+n-1)%n;snd.click();paintShop()});s.text(`${o.page+1} of ${n}`,s.W/2,664,34,'#a89ab8','center');s.btn('>',s.W-180,632,150,64,()=>{o.page=(o.page+1)%n;snd.click();paintShop()})})}}
const npc=new Friend(scene,5);{const s=stand(scene,{x:4.6,z:1.2,title:'THAT IS YOU',color:0xff4ad8});s.g.position.y=.3;addProp(s.g,4.6,1.2)}
inMap('forest');function labels(){paintShop();paintBoard()}const paintStaff=()=>{};
const tagW=()=>roles()?roles().on(()=>{if(booted&&!staff&&isStaff(self.id)){staff=true;paintBoard()}}):setTimeout(tagW,1500);queueMicrotask(tagW);
// ---------- going from map to map ----------
let trav=null,launchT=0,padT=0;
const msOf=o=>{const v=o&&o.presence.p.ms;return Number.isInteger(v)&&v>0&&v<=1e6?v:0};
let todo=[];
function goMap(k,gate,quiet,lazy){dropMons();level.load(k);if(k=='forest')for(const c of level.colF)addCol(c);W.map=k;net.map=k;net.claimed=false;net.idle=0;const there=net.on?net.others().filter(o=>o.presence.p.mp===k):[];ms=msOf(there.find(o=>o.presence.h)||there[0])||1+(Math.random()*1e6|0);spawnMons(k,(g=>g&&g.out)(level.gates.find(g=>g.to==(gate||(lazy&&trav?.back)))));if(!lazy)while(todo.length)todo.shift()();makeStones();U.tint.value.copy(level.tint);const others=there.length>0;host=!others;if(host&&net.on)net.claim();drawT=null;hud();
 if(gate){const G=level.gates.find(g=>g.to==gate)||level.gates[0];place(G.out,G.yaw);say(quiet||NAMES[k],3)}}
const addCol=([x0,x1,y0,y1,z0,z1])=>{const c={x0,x1,y0,y1,z0,z1};for(let i=Math.floor((x0-.7)/6);i<=Math.floor((x1+.7)/6);i++)for(let j=Math.floor((z0-.7)/6);j<=Math.floor((z1+.7)/6);j++)level.put(i,j,c)};
// ---------- map loaders: walk down the tunnel, the door shuts behind you, the map changes, the door opens and you walk out ----------
const loadS=text(3,.5,'',{bg:'#0a0514',fg:'#40ffd8'});loadS.visible=false;scene.add(loadS);
const inTun=(g,e)=>{const q=Math.abs((e.x-g.x)*g.dz+(e.z-g.z)*g.dx);return q<1.9&&e.y>g.y-.6&&e.y<g.y+3.6?(e.x-g.x)*g.dx+(e.z-g.z)*g.dz:-99};
const sign=(g,l,face,t,c)=>{loadS.visible=true;loadS.position.set(g.x+g.dx*l,g.y+2.95,g.z+g.dz*l);loadS.rotation.y=Math.atan2(g.dx*face,g.dz*face);loadS.write(t,c)};
// move you from one loader room to the same spot in the other one
function carry(A,B){const M=10.5,ca=V(A.x+A.dx*M,A.y,A.z+A.dz*M),cb=V(B.x+B.dx*M,B.y,B.z+B.dz*M),th=Math.atan2(-B.dx,-B.dz)-Math.atan2(A.dx,A.dz),up=V(0,1,0);rig.position.sub(ca).applyAxisAngle(up,th).add(cb);rig.rotation.y+=th;P.yaw+=th;vel.applyAxisAngle(up,th);hist.length=0;for(const h of hands){h.last=null;h.was=h.touch=false;h.pos.sub(ca).applyAxisAngle(up,th).add(cb)}rig.updateMatrixWorld(true);cam.getWorldDirection(look)}
function gateStep(dt,e){if(trav){const T0=trav;T0.t+=dt;const N=NAMES[T0.to];
  if(T0.s==0){T0.g.door.set(Math.min(1,T0.t/.45));sign(T0.g,12.76,-1,'MAP LOADER: '+N);if(T0.t>.6){sign(T0.g,12.76,-1,'LOADING '+N+' 0%','#ffe24a');if(T0.t>.66)T0.s=1}}
  else if(T0.s==1){const A=T0.g,out=inTun(A,e)<8.2;goMap(T0.to,null,null,true);const B=level.gates.find(g=>g.to==T0.back)||level.gates[0];B.door.set(1);if(out)place(V(B.x+B.dx*10.5,B.y,B.z+B.dz*10.5),Math.atan2(B.dx,B.dz));else carry(A,B);T0.g=B;T0.s=2;T0.t=0;T0.n=todo.length||1;rawDt=.016;snd.play('portal')}
  else if(T0.s==2){for(let i=0;i<2&&todo.length;i++)todo.shift()();sign(T0.g,8.24,1,'LOADING '+N+' '+Math.round(100-todo.length/T0.n*100)+'%','#ffe24a');if(!todo.length&&T0.t>.5){T0.s=3;T0.t=0;say(N,3);snd.ding()}}
  else{sign(T0.g,8.24,1,'WELCOME TO '+N);T0.g.door.set(Math.max(0,1-T0.t/.45));if(T0.t>.5){T0.g.used=true;trav=null}}return}
 if(!started||scare)return;let near=null,nd=14;for(const g of level.gates){const l=inTun(g,e);if(g.used&&l<7.4)g.used=false;const d=Math.hypot(e.x-g.x-g.dx*8,e.z-g.z-g.dz*8);if(d<nd&&Math.abs(e.y-g.y)<4){nd=d;near=g}
  if(l>9.1&&l<13.2&&!g.used){trav={s:0,t:0,g,to:g.to,back:g.back};snd.click();return}}
 if(near){if(!near.used)sign(near,12.76,-1,'MAP LOADER: '+NAMES[near.to])}else loadS.visible=false;
 // launch pads
 padT-=dt;const feet=e.y-(xr()?.55:P.eye);if(padT<0)for(const p of level.pads)if(Math.hypot(e.x-p.p.x,e.z-p.p.z)<1.7&&feet<p.p.y+1&&feet>p.p.y-1.4){fling(p.v);break}
 // the tube next to the pillar carries you up and drops you on the balcony
 const t=level.tube;if(t&&Math.abs(e.x-t.x)<t.r+.2&&Math.abs(e.z-t.z)<t.r+.25&&e.y<t.y+3.4){launchT=time+.12;hist.length=0;swung=false;const up=e.y<t.y+2;vel.x+=(t.x-e.x)*dt*6;vel.y=up?15:4;vel.z=up?(t.z-e.z)*2:-9;if(padT<0){snd.play('launch');padT=2}}
 // lava throws you out, and it hurts to hear
 if(level.lavaOn(e.x,feet+.1,e.z)&&padT<0){vel.y=xr()?10:12;launchT=time+.3;hist.length=0;swung=false;padT=.5;snd.play('zap');burst(V(e.x,feet+.3,e.z),24,0xff7a20);say('HOT! Get out of the lava.',2)}}
function fling(v){vel.y=xr()?v:v*1.15;vel.x*=1.3;vel.z*=1.3;launchT=time+.4;hist.length=0;swung=false;padT=1.2;P.ground=false;snd.play('launch');snd.zap(null);for(const h of hands)h.src?.gamepad?.hapticActuators?.[0]?.pulse?.(1,160)}
// ---------- shiny stones ----------
let stoneM=null;const sm=new T.Matrix4(),sq=new T.Quaternion(),se=new T.Euler(),sv=V(1,1,1),stG=new T.OctahedronGeometry(.17,0);
function makeStones(){if(stoneM){scene.remove(stoneM);stoneM.dispose()}const L=level.stones;stoneM=new T.InstancedMesh(stG,new T.MeshBasicMaterial({color:0xffffff}),L.length);stoneM.frustumCulled=false;L.forEach((s,i)=>stoneM.setColorAt(i,new T.Color(s.v>1?0xffd840:[0xd070ff,0x60e0ff,0xff70c0][i%3]).multiplyScalar(1.5)));scene.add(stoneM)}
function stoneStep(dt,e){const L=level.stones;L.forEach((s,i)=>{if(s.t>0)s.t-=dt;const d=s.p.distanceTo(e);if(s.t<=0&&started&&!scare&&(d<1.25||d<3&&hands.some(h=>h.pos.distanceTo(s.p)<.42))){s.t=70;self.gold+=s.v;snd.coin();save();hud();if(W.map=='city')labels();if(!makeStones.told){makeStones.told=1;say('Shiny stone! Spend them in CITY.',4)}}const k=s.t>0||d>95?0:(s.v>1?1.6:1);sm.compose(s.p,sq.setFromEuler(se.set(0,time*1.8+i,.2)),sv.set(k,k*1.35,k));stoneM.setMatrixAt(i,sm)});stoneM.instanceMatrix.needsUpdate=true}
// ---------- blood ----------
const BN=420,blood=(()=>{const g=new T.IcosahedronGeometry(.035,0),im=new T.InstancedMesh(g,new T.MeshBasicMaterial(),BN);im.frustumCulled=false;for(let i=0;i<BN;i++){im.setMatrixAt(i,new T.Matrix4().makeScale(0,0,0));im.setColorAt(i,new T.Color(0x7a0008))}scene.add(im);return{im,p:Array.from({length:BN},()=>({p:V(),v:V(),l:0,s:1})),k:0}})();
const splatT=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#6a0006';for(let i=0;i<70;i++){const a=rnd(7),d=Math.pow(Math.random(),1.7)*112,r=Math.max(1.5,(1-d/125)*rnd(30));g.beginPath();g.ellipse(128+Math.cos(a)*d,128+Math.sin(a)*d,r*(1+rnd(.8)),r,a,0,7);g.fill()}return new T.CanvasTexture(c)})(),pools=Array.from({length:26},()=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:splatT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));m.visible=false;scene.add(m);return m});let poolK=0;
function pool(p,s){const m=pools[poolK++%pools.length],n=level.gn(p.x,p.z,V());m.position.set(p.x,p.y+.03,p.z);m.quaternion.setFromUnitVectors(V(0,0,1),n);m.rotateZ(rnd(6));m.scale.setScalar(s);m.visible=true;m.userData.t=45}
function burst(p,n=120,c=0x8a0008,sp=1){const C=new T.Color(c);for(let i=0;i<n;i++){const b=blood.p[blood.k=(blood.k+1)%BN];b.p.copy(p);b.v.set((Math.random()-.5)*7*sp,Math.random()*6*sp,(Math.random()-.5)*7*sp);b.l=1.4+rnd(1.2);b.s=.5+rnd(1.7);b.r=c==0x8a0008;blood.im.setColorAt(blood.k,C)}blood.im.instanceColor.needsUpdate=true}
function bloodStep(dt){let any=false;for(let i=0;i<BN;i++){const b=blood.p[i];if(b.l<=0)continue;any=true;b.l-=dt;b.v.y-=11*dt;b.p.addScaledVector(b.v,dt);const y=level.gy(b.p.x,b.p.z);if(b.p.y<y+.02&&W.map!='forest'||b.p.y<y+.02){if(b.r&&i%9==0)pool(V(b.p.x,y,b.p.z),.4+rnd(1));b.l=0}const k=b.l>0?b.s:0;sm.compose(b.p,sq.identity(),sv.set(k,k*(1+Math.min(2,Math.abs(b.v.y)*.12)),k));blood.im.setMatrixAt(i,sm)}if(any)blood.im.instanceMatrix.needsUpdate=true;for(const m of pools)if(m.visible){m.userData.t-=dt;m.material.opacity=Math.min(1,m.userData.t/6);if(m.userData.t<=0)m.visible=false}}
// ---------- monsters ----------
const mons=[],VO=['orderly','half','subject','drift','pip','hush','foreman','twin'];let monMap='';
// who is out there: a different bunch every time a map is opened, some old faces and some of the thousand. ms is the number that decides, and everyone on a map shares it
let ms=1;const herd=k=>{let z=ms*16807+k.charCodeAt(0)*977+k.length>>>0;const R=()=>(z=(Math.imul(z,1664525)+1013904223)>>>0)/4294967296,pick=(L,n)=>{L=[...L];const q=[];while(q.length<n&&L.length)q.push(L.splice(R()*L.length|0,1)[0]);return q};R();R();const on=m=>k=='emc'||m.map==k,old=MUTANTS.filter(on),neu=ALL.filter(m=>m.made&&on(m)),big=m=>m.huge,small=m=>!m.huge;return[...pick(old.filter(big),1),...pick(neu.filter(big),1),...pick(old.filter(small),3),...pick(neu.filter(small),9)]};
function dropMons(){for(const m of mons){scene.remove(m.g);freeMutant(m.c)}mons.length=0;todo.length=0;scare=null;if(crowd)for(const c of crowd)c.on=false}
// the same seed for everyone, so all players agree on who is who
const doorsOf=()=>W.map=='forest'?[{x:0,z:5}]:level.gates,entD=(x,z)=>{let d=1e9;for(const g of doorsOf())d=Math.min(d,Math.hypot(g.x-x,g.z-z));return d};
function spot(k,i,R){let b=null,bd=-1;for(let t=0;t<70;t++){const a=i*2.399+t*1.1+k.length,d=(k=='caves'?26:46)+((i*41+t*23)%100)/100*(R-(k=='caves'?62:86)),x=Math.cos(a)*d,z=Math.sin(a)*d;if(level.gn(x,z,V()).y>.72&&level.gy(x,z)<level.ceil(x,z)-5&&!level.lavaOn(x,level.gy(x,z),z)){const q=Math.min(entD(x,z),k=='caves'?75:90)-(t>45?0:0);if(q>bd+.5){bd=q;b=V(x,level.gy(x,z),z)}if(q>=(k=='caves'?75:90))break}}return b||V(40,level.gy(40,40),40)}
function makeMon(o,i,p,id){const c=makeMutant(o),g=c.group;g.position.copy(p);g.rotation.y=i;g.visible=false;scene.add(g);const s=o.size||1;return{id,o,c,g,name:o.name,vo:o.huge?['drift','foreman'][i%2]:VO[(i*3+o.name.length)%VO.length],home:p.clone(),h:o.huge?s*.95:1.05,r:o.huge?s*.3:.36,reach:o.huge?s*.42+.5:1.1,walk:o.walk,run:o.run,huge:!!o.huge,sp:0,st:0,ost:0,phase:i,goal:null,alert:0,tg:null,lp:p.clone(),stuck:0,dod:0,gr:2+i%5}}
function spawnMons(k,at){monMap=k;if(k=='emc'){fillCrowd();for(let n=0;n<NEAR;n++)todo.push(()=>crowdSwap([at||V(0,0,20)]));return}herd(k).forEach((o,i)=>todo.push(()=>mons.push(makeMon(o,i,spot(k,i,level.R()),-1))))}
// ---------- EMC: every monster in the game lives here, each at its own spot, in the part that looks like its own map.
// Only the ones closest to a player are awake (they need a body to be drawn), so walking around wakes up new ones
const NEAR=22,PACK=6;let crowd=null,crT=0;
function fillCrowd(){if(crowd)return;crowd=[];const n=ALL.length,left={},bad=(x,z)=>{const y=level.gy(x,z);return level.gn(x,z,V()).y<.62||y>level.ceil(x,z)-5||level.lavaOn(x,y,z)||level.gates.some(g=>Math.hypot(g.x-x,g.z-z)<60)};ALL.forEach((o,id)=>(left[o.map]??=[]).push(id));
 const K=['forest','city','canyon','mountains','volcano','beach','caves'],rest=[],give=(id,x,z)=>crowd.push({id,o:ALL[id],p:V(x,level.gy(x,z),z),on:false});
 for(let i=0;i<n;i++){const d=Math.sqrt(100*100+(i+.5)/n*(292*292-100*100)),a=i*2.39996;let x=Math.cos(a)*d,z=Math.sin(a)*d;for(let t=1;t<14&&bad(x,z);t++){const q=i+t*2.1;x=Math.cos(a)*d+Math.cos(q)*t*2.2;z=Math.sin(a)*d+Math.sin(q)*t*2.2}const L=left[K[(Math.round(Math.atan2(z,x)/6.28318*7)+7)%7]];L.length?give(L.splice((d*31|0)%L.length,1)[0],x,z):rest.push([x,z])}
 Object.values(left).flat().forEach((id,i)=>give(id,...rest[i]))}
const crowdOf=id=>crowd.find(c=>c.id===id),sleep=m=>{const c=crowdOf(m.id);if(c)c.on=false;scene.remove(m.g);freeMutant(m.c);mons.splice(mons.indexOf(m),1)};
// wake the nearest sleeper, and if there are too many awake, put the farthest one back to sleep
function crowdSwap(ps){const far=(x,z,h)=>{let b=1e9;for(const e of ps)b=Math.min(b,Math.hypot(e.x-x,e.z-z));return h?b*.65:b};let best=null,bd=1e9;for(const c of crowd)if(!c.on){const d=far(c.p.x,c.p.z,c.o.huge);if(d<bd&&(d>16||mons.length<NEAR)){bd=d;best=c}}if(!best)return;
 const max=NEAR+Math.min(3,ps.length-1)*8;if(mons.length>=max){let w=null,wd=0;for(const m of mons)if(scare?.m!=m){const d=far(m.g.position.x,m.g.position.z,m.huge);if(d>wd){wd=d;w=m}}if(!w||wd<bd+8)return;sleep(w)}
 best.on=true;mons.push(makeMon(best.o,best.id%40,best.p,best.id))}
function crowdStep(dt,ps){if((crT-=dt)>0)return;crT=.14;if(ps.length)crowdSwap(ps.map(p=>p.e))}
const resetMons=()=>{for(const m of mons){m.g.position.copy(m.home);m.st=0;m.alert=0;m.sp=0;m.tg=null}};
const tn=V();
function think(m,dt,ps){const p=m.g.position;let t=null,bd=1e9;for(const q of ps){const dx=q.e.x-p.x,dz=q.e.z-p.z,dy=q.e.y-p.y,d=Math.hypot(dx,dz);if(q.home||entD(q.e.x,q.e.z)<18||dy>m.h*2.6+(m.huge?1:2.4)||dy<-9)continue;const f=(Math.sin(m.g.rotation.y)*dx+Math.cos(m.g.rotation.y)*dz)/(d||1),far=(m.huge?52:30)*(q.lamp?1.15:.8);if((d<far&&(f>-.1||m.st==1)||d<(m.huge?20:9)||d<q.nz)&&d<bd){bd=d;t=q}}
 if(t&&m.st!=1&&W.map=='emc'&&bd>5){let n=0;for(const q of mons)if(q.st==1&&++n>=PACK){t=null;break}}
 if(t){m.alert=4.5;m.tx=t.e.x;m.tz=t.e.z;m.st=1}else if((m.alert-=dt)<=0)m.st=0;
 if(!m.st&&(!m.goal||Math.hypot(m.goal.x-p.x,m.goal.z-p.z)<3||(m.gt=(m.gt||0)-dt)<0)){m.gt=14;const a=rnd(6.283),d=8+rnd(38);m.goal=V(m.home.x+Math.cos(a)*d,0,m.home.z+Math.sin(a)*d);if(entD(m.goal.x,m.goal.z)<50)m.goal.set(m.home.x,0,m.home.z)}
 const gx=m.st?m.tx:m.goal.x,gz=m.st?m.tz:m.goal.z;let dx=gx-p.x,dz=gz-p.z,l=Math.hypot(dx,dz)||1;const want=m.st?m.run*.84*hard:m.walk;let a=Math.atan2(dx,dz)+m.dod;
 // feel ahead: steep ground, walls and lava make it try another way round
 const look1=a=>{const L=m.huge?5:1.8,x=p.x+Math.sin(a)*L,z=p.z+Math.cos(a)*L,y=level.gy(x,z);{const q=entD(x,z);if(q<26&&q<entD(p.x,p.z))return false}if(y-p.y>L*(m.huge?1.3:1.05)||level.gn(x,z,tn).y<.5&&y>p.y||level.lavaOn(x,y,z)||y>level.ceil(x,z)-m.h*1.2||Math.max(Math.abs(x),Math.abs(z))>level.R()-24)return false;if(m.huge)return true;for(const b of level.near(x,z))if(b.y0<y+1.1&&b.y1>y+.5&&x>b.x0-.35&&x<b.x1+.35&&z>b.z0-.35&&z<b.z1+.35)return false;return true};
 if((m.sc=(m.sc||0)-dt)<0){m.sc=.18;const b=Math.atan2(dx,dz);let ok=null;for(const o of[0,.45,-.45,.9,-.9,1.4,-1.4,2,-2,2.7])if(look1(b+o*(m.flip?-1:1))){ok=o*(m.flip?-1:1);break}m.dod=ok??Math.PI;if(ok&&Math.abs(ok)>1&&Math.random()<.04)m.flip=!m.flip;m.block=ok===null}
 let da=Math.atan2(Math.sin(a-m.g.rotation.y),Math.cos(a-m.g.rotation.y));m.g.rotation.y+=clamp(da,-dt*(m.huge?2.6:6),dt*(m.huge?2.6:6));const go=l<(m.huge?1.2:.5)?0:want*Math.max(.12,Math.cos(da));m.sp+=(go-m.sp)*Math.min(1,dt*5);p.x+=Math.sin(m.g.rotation.y)*m.sp*dt;p.z+=Math.cos(m.g.rotation.y)*m.sp*dt;
 // keep out of each other, and out of solid things
 for(const q of mons)if(q!=m){const x=p.x-q.g.position.x,z=p.z-q.g.position.z,d=Math.hypot(x,z),r=(m.r+q.r)*1.5;if(d<r&&d>.01&&(q.huge||!m.huge)){p.x+=x/d*(r-d)*.5;p.z+=z/d*(r-d)*.5}}
 if(!m.huge){const b=V(p.x,level.gy(p.x,p.z)+.75,p.z);pushOut(b,.36);p.x=b.x;p.z=b.z}else if(W.map=='forest'||W.map=='emc'||W.map=='city'){for(const b of level.near(p.x,p.z))if(b.x1-b.x0>5&&b.z1-b.z0>2&&b.y0<p.y+3&&p.x>b.x0-2&&p.x<b.x1+2&&p.z>b.z0-2&&p.z<b.z1+2){const ex=[p.x-b.x0+2,b.x1+2-p.x,p.z-b.z0+2,b.z1+2-p.z],k=ex.indexOf(Math.min(...ex));if(k<2)p.x+=(k?1:-1)*ex[k];else p.z+=(k==3?1:-1)*ex[k]}if(W.map=='forest'){const d=Math.hypot(p.x,p.z-6);if(d<21){p.x*=21/d;p.z=6+(p.z-6)*21/d}}}
 m.stuck+=dt;if(p.distanceTo(m.lp)>.5){m.lp.copy(p);m.stuck=0}else if(m.stuck>1.4&&want){m.flip=!m.flip;m.goal=null;m.stuck=0;m.sc=0;const q=V(p.x-Math.sin(m.g.rotation.y)*1.2,0,p.z-Math.cos(m.g.rotation.y)*1.2);p.x=q.x;p.z=q.z}
 const y=level.gy(p.x,p.z);p.y+=(y-p.y)*Math.min(1,dt*9)}
function show(m,dt,e){const p=m.g.position,mineS=scare?.m==m;if(!host&&m.net&&!mineS){const n=m.net,k=Math.hypot(n.x-p.x,n.z-p.z)>8?1:1-Math.exp(-dt*9);p.x+=(n.x-p.x)*k;p.z+=(n.z-p.z)*k;p.y+=(level.gy(p.x,p.z)-p.y)*Math.min(1,dt*9);m.g.rotation.y+=Math.atan2(Math.sin(n.r-m.g.rotation.y),Math.cos(n.r-m.g.rotation.y))*k;m.sp=n.s;m.st=n.st}
 if(mineS)return 99;const d=Math.hypot(e.x-p.x,e.z-p.z),far=m.huge?150:85;m.g.visible=!scare&&d<far&&(d<m.r*5+4||((p.x-e.x)*look.x+(p.z-e.z)*look.z)/d>-.1||Math.abs(look.y)>.6);if(m.st!=m.ost){if(m.st==1&&d<60)snd.roar(p,m.vo);m.ost=m.st}const o=m.phase;m.phase+=m.sp*dt*(m.huge?.16:.62);if(d<(m.huge?50:22)&&Math.floor(m.phase*2)!=Math.floor(o*2)){snd.step(p,m.vo,m.huge?6:m.sp);if(m.huge&&d<22&&!calm)shake=Math.max(shake,.03*(1-d/22))}
 if(m.g.visible)m.c.animate(m.phase,m.sp/(m.huge?2.4:1),time+m.home.x,m.st,false,e);if((m.gr-=dt)<0){m.gr=4+rnd(6);if(d<(m.huge?45:20))snd.voice(p,m.vo)}
 const dy=e.y-p.y;if(!scare&&started&&!trav&&!safeAt(e)&&d<m.reach&&dy>-.6&&dy<m.h*(m.huge?1.25:1)+1&&sees(V(p.x,p.y+m.h,p.z),e))caught(m,e);return m.st==1?d:d+18}
let shake=0;const safeAt=e=>W.map=='forest'&&e.y>PY-3||W.map=='city'&&Math.abs(e.x)<9.6&&Math.abs(e.z)<9.6;
function players(e){const L=[{e,lamp:lampOn,home:safeAt(e)||!!scare||!started||!!trav,nz:time-nzT<.3?nr*1.6:0}];if(net.on)for(const f of pals)if(f.peer&&f.mp==W.map)L.push({e:f.e,lamp:f.lamp,home:safeAt(f.e)||f.caught,nz:0});return L}
// ---------- dying: blood, the scare, then you are out of the lobby and back at the pillar ----------
let kicked=false;const redB=new T.Mesh(new T.SphereGeometry(.29,12,8),new T.MeshBasicMaterial({color:0x5a0004,side:T.BackSide,transparent:true,opacity:0,depthTest:false,fog:false}));redB.renderOrder=97;cam.add(redB);
function caught(m,e){scare={m,t:0,s:m.g.scale.x};snd.jumpscare();snd.roar(null,m.vo);snd.splat(e);const f=look.clone().setY(0).normalize();m.g.rotation.y=Math.atan2(-f.x,-f.z);m.dir=f;for(const o of mons)if(o!=m)o.g.visible=false;m.g.visible=true;$('map').hidden=true;burst(e.clone().addScaledVector(f,.35),200);if(m.huge)m.g.scale.setScalar(1.35);for(const h of hands)h.src?.gamepad?.hapticActuators?.[0]?.pulse?.(1,400)}
function scareStep(dt){scare.t+=dt;const m=scare.m,t=scare.t,e=eye();m.c.animate(0,0,time,2,false,e);m.g.updateMatrixWorld(true);const h=m.c.headPos(V()),want=e.clone().addScaledVector(m.dir,1-.42*Math.min(1,t*4));want.y-=.03;m.g.position.add(want.sub(h));if(!calm){m.g.position.x+=(Math.random()-.5)*.04;m.g.position.y+=(Math.random()-.5)*.04}if(!xr()){P.pitch*=.8;cam.rotation.set(P.pitch+(calm?0:(Math.random()-.5)*.06),0,calm?0:(Math.random()-.5)*.09)}
 if(t>.5&&!scare.b){scare.b=1;burst(e.clone().addScaledVector(m.dir,.3),160);snd.splat(null);snd.rip(e)}redB.material.opacity=clamp((t-.25)*.5,0,.45);fade(clamp((t-1.2)*4,0,1));if(t>1.9){const n=m.name;m.g.scale.setScalar(scare.s);redB.material.opacity=0;scare=null;fade(0);dead(n)}}
function dead(n){trav=null;loadS.visible=false;kicked=true;friends=false;ready=0;net.leave();for(const f of pals)if(f.peer)f.free();goMap('forest');goHome();host=true;rejB.set('REJOIN LOBBY',0xe02040);paintBoard();say(`${n} got you and kicked you out of the lobby. Press REJOIN LOBBY.`,9);pc0.tell('You were kicked by a monster. Press REJOIN LOBBY.');note=time+20}
function rejoin(){if(!kicked){snd.click();say('You are already in the lobby.',3);return}kicked=false;friends=true;ready=1;note=0;snd.ding();rejB.set('IN THE LOBBY',0x1f7a44);online();paintBoard();say(net.on?'You are back in the lobby.':'Could not connect. You can still play alone.',4)}
// ---------- playing together ----------
function coop(dt,e){if(!net.on)return;const os=net.others().filter(o=>!o.presence.p.wt&&!bans()?.has(o.presence.p.f));let ch=false;
 for(const f of pals)if(f.peer&&!os.some(o=>o.peer==f.peer)){say(f.name+' left.',3);f.free();ch=true}
 for(const o of os.slice(0,CAP-1)){let f=pals.find(f=>f.peer==o.peer);const isNew=!f;if(!f){f=pals.find(f=>!f.peer);if(!f)pals.push(f=new Friend(scene));f.clean=n=>foul(n)?'GORILLA':n}f.set(o.peer,o.presence.p,(p,r)=>{if(f.mp==W.map)snd.slapAt(p,clamp(r/16,.1,.8))});const mp=String(o.presence.p.mp||'');if(f.mp!=mp){f.mp=mp;f.fresh=true;if(!isNew)say(`${f.name} went to ${NAMES[mp]||'another map'}.`,3)}if(isNew){say(f.name+' joined.',3);ch=true}
  f.role=false;const vis=mp==W.map&&f.e.distanceTo(e)<120;if(f.caught&&!f.wasC&&mp==W.map)burst(f.eye.clone(),160);f.wasC=f.caught;f.step(dt,time,[],vis);f.beam.visible=f.lamp&&f.eye.distanceTo(e)>2.6}
 if(ch)paintBoard();
 const b=net.best();if(b&&!b.me){net.claimed=false;host=false;net.idle=0;const v=msOf(net.others().find(o=>o.peer==b.peer));if(v&&v!=ms&&!scare){ms=v;if(W.map!='emc'){dropMons();spawnMons(W.map)}}adopt(b.h)}else if(b)host=true;
 else{net.idle+=dt;const rank=net.others().filter(o=>o.presence.p.mp===W.map&&(o.presence.p.t||0)<net.t).length;if(net.idle>.6+rank*1.2&&gap<=0){net.claim();host=true}}
 net.send(dt,pack({name:foul(self.name)?'GORILLA':self.name.trim()||'GORILLA',rgb:self.rgb,tick:++tickN%1e6,t:net.t,e,look,drop:xr()?0:clamp(P.eye-.6,0,1),hands:[...hands].sort((a,b)=>side(a)-side(b)).map(h=>({pos:h.h.group.position,q:h.h.group.quaternion,a:xr()?h.ca:h.curl,b:xr()?h.cb:h.curl,c:xr()?h.cc??.1:h.curl*.6})),lamp:lampOn,vr:xr(),nz,nr,caught:!!scare||!started,md:0,infN:-1,infBy:'',mk:0,wear:self.wear,ham:0,extra:{wt:started?0:1,f:self.id,L:0,mp:W.map,ms}}),host?snapshot():null)}
const side=h=>xr()?(h.src?.handedness=='left'?-1:1):h.s;
function pokeStep(h,dt){let hit=null,b=null;const pts=[h.h.tip(V()),h.h.group.localToWorld(V(0,0,-.07)),h.pos.clone()];for(const p of pts){let best=99;for(const q of buttons)if(q.g.visible&&q.g.position.distanceToSquared(p)<1){const d=q.over(p);if(d<best){best=d;b=q;hit=()=>q.press()}}
  if(!hit)for(const q of screens)if(q.g.visible&&true&&p.distanceTo(q.g.getWorldPosition(V()))<q.w){const a=q.over(p);if(a){b=q;hit=()=>a.fn();break}}if(hit)break}
 const T1=h.ca>.7,edge=T1&&!h.old.tz;h.old.tz=T1;
 if(h.on){if(h.on.g?.visible&&pts.some(p=>h.on.close(p)))h.off=0;else if((h.off+=dt)>.08)h.on=null}
 if(!hit&&edge&&hamHeld!=h&&!items.some(i=>i.h==h)){const o=h.pos.clone(),d=V(0,0,-1).applyQuaternion(h.c.getWorldQuaternion(new T.Quaternion()));let t=1.3;for(const q of[...buttons,...screens])if(q.g.visible&&true){const a=q.aim(o,d);if(a<t){t=a;b=q;hit=()=>q.press()}}if(!hit)return;h.on=null}
 if(!hit||h.on)return;h.on=b;h.off=0;if(time-(b.at??-9)<.25)return;b.at=time;hit();h.src.gamepad?.hapticActuators?.[0]?.pulse?.(.7,45)}


const NOQ=new T.Quaternion();
const mapCv=document.createElement('canvas');mapCv.width=750;mapCv.height=600;const mapTx=new T.CanvasTexture(mapCv);mapTx.colorSpace=T.SRGBColorSpace;const mapP=new T.Mesh(new T.PlaneGeometry(.42,.336),new T.MeshBasicMaterial({map:mapTx,fog:false,toneMapped:false}));mapP.visible=false;scene.add(mapP);let mapOn=-1,mapT=0;
function mapStep(dt,e){const h=xr()&&hands.find(h=>side(h)<0),v=h&&time<mapOn;mapP.visible=!!v;if(!v)return;if((mapT-=dt)<0){mapT=.4;drawMap(mapCv);mapTx.needsUpdate=true}mapP.position.copy(h.pos).add(V(0,.24,0));mapP.lookAt(e)}
let drawT=null;function drawMap(cv=$('map')){const R=level.R(),g=cv.getContext('2d'),X=v=>(v+R)/(2*R)*580+85,Y=v=>(v+R)/(2*R)*580+10;if(!drawT){drawT=document.createElement('canvas');drawT.width=drawT.height=116;const d=drawT.getContext('2d'),I=d.createImageData(116,116);for(let j=0;j<116;j++)for(let i=0;i<116;i++){const y=level.gy((i/116*2-1)*R,(j/116*2-1)*R),v=Math.min(1,y/42),k=(j*116+i)*4,l=(Math.floor(y/3)%2)*10;I.data.set([30+v*150+l,18+v*120+l,52+v*150+l,255],k)}d.putImageData(I,0,0)}
 g.fillStyle='#07040c';g.fillRect(0,0,750,600);g.imageSmoothingEnabled=false;g.drawImage(drawT,85,10,580,580);g.font='600 17px Saira,sans-serif';g.textAlign='center';const dot=(p,c,r,n)=>{g.fillStyle=c;g.beginPath();g.arc(X(p.x),Y(p.z),r,0,7);g.fill();if(n){g.fillStyle='#fff';g.fillText(n,X(p.x),Y(p.z)-9)}};for(const p of level.pads)dot(p.p,'#40ffd8',5);for(const q of level.gates)if(W.map!='forest')dot(q,'#'+new T.Color(HUE[q.to]).getHexString(),7,NAMES[q.to]);if(W.map=='forest')dot({x:0,z:4},'#c77dff',11,'PILLAR');for(const f of pals)if(f.peer&&f.mp==W.map)dot(f.e,'#5ab8ff',6,f.name);
 const e=eye();g.save();g.translate(X(e.x),Y(e.z));g.rotate(Math.atan2(look.x,-look.z));g.fillStyle='#ffe24a';g.beginPath();g.moveTo(0,-12);g.lineTo(8,9);g.lineTo(-8,9);g.fill();g.restore();g.textAlign='left';g.fillStyle='#d9a8ff';g.fillText(NAMES[W.map],8,24)}
// ---------- loop ----------
let frames=0,slow=0,acc=0,near0=false,nzT=-9,lastNz=0;
function tick(dt){time+=dt;U.time.value=time;U.g.value.set(1,1,1);if(nz!=lastNz){lastNz=nz;nzT=time}
 let near=99;gap=Math.max(0,gap-dt);if(scare)scareStep(dt);else if(mode=='play'){xr()?moveVR(dt):moveDesk(dt)}
 rig.updateMatrixWorld(true);let e=eye();cam.getWorldDirection(look);if(!scare||trav)gateStep(dt,e);e=eye();zone=ORDER.indexOf(W.map);
 if(host&&!trav){const ps=players(e);if(W.map=='emc'&&!scare)crowdStep(dt,ps);for(const m of mons)if(scare?.m!=m)think(m,dt,ps)}
 for(const m of mons){const d=show(m,dt,e);if(d<near)near=d;if(scare&&!m.g.visible)near=near}noises.length=0;
 if(shake>.001&&!xr()){cam.position.x+=(Math.random()-.5)*shake;cam.position.y+=(Math.random()-.5)*shake;shake*=.86}
 e=eye();forearms();coop(dt,e);stoneStep(dt,e);bloodStep(dt);mapStep(dt,e);stageStep(e,dt);
 for(const p of props)p.o.visible=p.q==W.map&&Math.hypot(p.x-e.x,p.z-e.z)<p.r;for(const b of buttons)if(b.d||b.g.visible)b.step(dt);
 if(xr()&&started&&!scare)hands.forEach(h=>h.src&&pokeStep(h,dt));
 {const x=4.6,z=1.2,on=W.map=='city'&&Math.hypot(x-e.x,z-e.z)<20;if(!on){npc.g.visible=false;npc.fresh=true}else{const a=Math.atan2(-(e.x-x),-(e.z-z)),s=Math.sin(a),c=Math.cos(a);npc.set('me',{n:'',r:self.rgb,e:[x,1.42,z],l:[-s,0,-c],o:0,h:[-1,1].map(k=>{const q=k*.27,w=-.34;return[x+q*c+w*s,.9+Math.sin(time*1.5+k)*.01,z-q*s+w*c,0,Math.sin(a/2),0,Math.cos(a/2),.35,.35]}),a:0,w:self.wear});npc.step(dt);npc.tag.visible=false}}
 pc0.update(dt,e);if(pc0.near&&!near0&&W.map=='forest'&&time>12)say(xr()?'Poke the keys to set your name, color or code.':touch?'Tap the keys to set your name, color or code.':'Click the keys, or press E to type.',5);near0=pc0.near;if(xr()&&pc0.near)hands.forEach((h,i)=>{if(h.src&&pc0.poke(i,h.h.tip(V())))h.src.gamepad?.hapticActuators?.[0]?.pulse?.(.5,30)});if(!xr())$('dot').hidden=!locked;
 const on=lampOn?1:0;lamp.intensity=on*5.5*(.6+.4*U.bri.value);dust.on.value=on;dust.e.value.copy(e);dust.d.value.copy(look);dust.t.value=time;
 const r=V(0,.1,0).applyQuaternion(cam.getWorldQuaternion(new T.Quaternion()));lamp.position.copy(e).add(r);const tg=lamp.position.clone().addScaledVector(look,5);lamp.target.position.distanceTo(tg)>14||xr()?lamp.target.position.copy(tg):lamp.target.position.lerp(tg,1-Math.exp(-dt*14));lamp.target.updateMatrixWorld();
 level.update(time,e,dt);snd.update(e,look,near,started,dt);if(started){snd.mus?.at(null);const hunted=!safeAt(e)&&mons.some(m=>m.st==1&&Math.hypot(m.g.position.x-e.x,m.g.position.z-e.z)<(m.huge?60:34));snd.mus?.tick(crashed?'none':scare||hunted?'chase':safeAt(e)?'lobby':'mines')}
 if(Math.random()<dt*.05&&!safeAt(e))snd.far();
 if((acc+=dt)>.25){acc=0;hud();labStatus();const b=bans()?.get(self.id);if(b&&started)crash('ban',b.why>9);if(!$('map').hidden)drawMap()}
 sayT-=dt;if(sayT<0){$('say').style.opacity=0;panel.visible=false}else if(xr())panel.visible=true;tpan.visible=false;post.set(near<9?1-near/9:0,time)}
let prev=performance.now(),rawDt=0;
function frame(now){if(crashed)return;const raw=Math.max(0,(now-prev)/1000);prev=now;if(raw>1)gap=1;const dt=Math.min(raw,.05)||.016;rawDt=clamp(raw,dt,.25);tick(dt);xr()?ren.render(scene,cam):post.render();
 if(!xr()&&!document.hidden){slow+=raw;if(++frames==50){if(slow/50>.024&&ratio>.55){ratio*=.8;size()}slow=frames=0}}}
if(!store('s9bri')){U.bri.value=1.25;$('bri').value=1.25}
goMap('forest');display('emc');rejB.set('IN THE LOBBY',0x1f7a44);booted=true;labels();dress();$('load').remove();begin();$('start').hidden=false;ren.setAnimationLoop(frame);
net.onKick=()=>crash();
net.init(()=>{who();if(net.room&&!ready&&!busy&&!trip&&!kicked)setTimeout(()=>{if(trip||kicked)return;ready=1;online();who();paintBoard()},2500);if(!net.room)ready=0});setInterval(()=>{if(!$('menu').hidden)who()},2000);
(async()=>{try{const u=await window.claude?.use?.('user');if(u&&await u.canEdit())becomeOwner()}catch(e){}})();
(async()=>{if(!navigator.xr)return;try{if(await navigator.xr.isSessionSupported('immersive-vr'))autoVR()}catch(e){}})();
window.pgt=window.bunker=window.sublevel={T,get crowd(){return crowd},ren,scene,cam,rig,P,vel,key,hands,mons,self,buttons,screens,pals,net,level,W,U,eye,tick,place,play,begin,snd,mods,post,moveVR,npc,joinCode,drawMap,say,display,shelf,shelfPos,shelfOrder,real,tag,stage,goMap,rejoin,rejB,mapB,pushOut,goHome,safeAt,items,get trav(){return trav},get kicked(){return kicked},get mode(){return mode},get started(){return started},get scare(){return scare},get zone(){return zone},get host(){return host},get time(){return time},get staff(){return staff},set staff(v){staff=v;paintBoard()},get crashed(){return crashed},set lamp(v){lampOn=v},stop(){ren.setAnimationLoop(null)},draw(){post.render()}};
