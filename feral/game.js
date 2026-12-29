// Feral Base: loot a dead air base and get back to camp before something hears you. Alone or with friends, in a browser or in VR.
import * as T from 'three';
import {loadPack,got} from './pack.js';
import {buildLevel,topAt,floorAt,DOORS,PANES,PADS,MAP,ZONES,zoneAt,SAFE,cellAt,COLS,ROWS,C,H,ROOMS} from './level.js';
import {makeMaterials,U} from './materials.js';
import {setBlood,makeCreature,makeHand,makeForearm,chimpReady} from './creatures.js';
import {Sound} from './sound.js';
import {makePost} from './post.js';
import {Computer,rgb} from './computer.js';
import {Net,Friend,pack} from './coop.js';
import {Button,Screen,stand,text,ITEMS,mat,wearing,allowed,isStaff,TAGS,tagOf,setRoles,mesh} from './things.js';
const $=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=T.MathUtils.clamp,rnd=n=>Math.random()*n;
// this game keeps its own save next to the other one
const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem('fb_'+k);localStorage.setItem('fb_'+k,v)}catch(e){return null}};

let loadPanel=null;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

const step=(t,f)=>{loadPanel?.(f);$('lt').textContent=t;$('lb').style.width=$('lh').style.left=f+'%';return new Promise(r=>setTimeout(r,4))};

let staff=false,booted=false;setRoles(id=>window.claude?.roles?.get(id)?.why||0);
// ---------- renderer ----------

const ren=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.2;// no live shadows: from a lamp on your own head they only show up as shimmer
ren.shadowMap.enabled=false;
ren.xr.enabled=true;ren.xr.setReferenceSpaceType('local');ren.xr.setFoveation?.(.4);
document.body.prepend(ren.domElement);
// The headset shows its own loading dots until the first picture arrives, so send one at once and finish loading behind it
const early=[null,null];[0,1].forEach(i=>{const c=ren.xr.getController(i);c.addEventListener('connected',e=>early[i]=e.data);c.addEventListener('disconnected',()=>early[i]=null)});
const earlySet=window.earlyVR?.then(async s=>{if(!s||booted)return;try{await ren.xr.setSession(s);if(booted)return;const S=new T.Scene(),K=new T.PerspectiveCamera(70,1,.05,20),c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d'),x=new T.CanvasTexture(c),o=new T.Mesh(new T.PlaneGeometry(1.9,.95),new T.MeshBasicMaterial({map:x}));S.background=new T.Color(0x0a0d10);S.add(K);o.position.set(0,0,-2.2);S.add(o);let n=0,set=false;loadPanel=f=>{g.fillStyle='#0a0d10';g.fillRect(0,0,1024,512);g.textAlign='center';g.fillStyle='#e8edf0';g.font='400 112px "Saira Stencil One",Impact,sans-serif';g.fillText('FERAL BASE',512,170);g.fillStyle='#232b31';g.fillRect(162,400,700,30);g.fillStyle='#ff3a28';g.fillRect(162,400,7*f,30);g.imageSmoothingEnabled=false;window.pixHead(g,162+7*f-72,256,144);x.needsUpdate=true};loadPanel(5);ren.setAnimationLoop(()=>{if(booted)return;ren.render(S,K);
 // the panel is put in front of you once, then it stays there while you look around
 if(!set&&(++n>40||n>2&&K.quaternion.x**2+K.quaternion.y**2+K.position.lengthSq()>1e-7)){set=true;const y=new T.Euler().setFromQuaternion(K.quaternion,'YXZ').y;o.position.set(K.position.x-Math.sin(y)*2.2,K.position.y,K.position.z-Math.cos(y)*2.2);o.rotation.y=y}})}catch(e){}});

const scene=new T.Scene();scene.background=new T.Color(0x070a10);scene.fog=new T.FogExp2(0x0c121c,.024);
const cam=new T.PerspectiveCamera(74,innerWidth/innerHeight,.04,90),rig=new T.Group();rig.add(cam);scene.add(rig);
let ratio=Math.min(devicePixelRatio,1.5);
await step('Cutting the fence…',12);await Promise.all([loadPack(),chimpReady,Promise.race([Promise.all([document.fonts?.load('400 40px "Saira Stencil One"'),document.fonts?.load('600 40px Saira')]).catch(()=>{}),new Promise(r=>setTimeout(r,2500))])]);const mats=makeMaterials();
await step('Parking the plane…',40);const level=buildLevel(scene,mats);
await step('Waking them up…',58);
// br: which brain it uses. vo: whose voice
const mons=[
 {kind:'double',br:'orderly',vo:'twin',name:'Double',walk:1.5,run:4.8,h:1.5,first:24,home:[29,21],say:'Something with two heads is awake. It sees very well.'},
 {kind:'howler',br:'hush',vo:'hush',name:'Howler',walk:1.3,run:5.1,h:1.5,first:50,home:[43,26],say:'Howler is blind, but it hears every step. Crouch.'},
 {kind:'nibbles',br:'pip',vo:'pip',name:'Nibbles',walk:2,run:4.6,h:.6,first:75,home:[2,7],say:'Something small is in the vents.'},
 {kind:'marble',br:'subject',vo:'subject',name:'Marble',walk:2,run:6,h:1.9,first:100,home:[43,5],say:'The statue is gone. Do not look away from it.'},
 {kind:'undertow',br:'swim',vo:'drift',name:'Undertow',walk:1.3,run:4.4,h:.4,y0:-.6,first:2,home:[43,40]},
 {kind:'warden',br:'foreman',vo:'foreman',name:'The Warden',walk:1.2,run:2.2,h:2.5,first:20,home:[57,38],say:'Slow, heavy steps. The Warden knows you are here.'},
 {kind:'gnaw',br:'orderly',vo:'half',name:'Gnaw',walk:1.6,run:5,h:1.1,first:40,home:[64,44],say:'Claws on the rails. Gnaw is hunting.'}];
for(const m of mons){m.c=makeCreature(m.kind);m.g=m.c.group;scene.add(m.g);await step('Waking '+m.name+'…',62+mons.indexOf(m)*5)}

const hands=[-1,1].map((s,i)=>{const h=makeHand({fur:0xb0aaa4});h.group.scale.set(-s*1.15,1.15,1.15);const f=makeForearm({fur:0xb0aaa4});scene.add(h.group,f);
 const c=ren.xr.getController(i);rig.add(c);const o={s,h,f,c,src:null,ca:.2,cb:.2,pos:V(),last:V(),touch:false,curl:.25,old:{}};
 o.src=early[i];c.addEventListener('connected',e=>o.src=e.data);c.addEventListener('disconnected',()=>o.src=null);return o});

await step('Hiding the cards…',94);
const pals=[new Friend(scene)],doors=[],bag=[],net=new Net();
const post=makePost(ren,scene,cam),snd=new Sound();
function size(){cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?88:74;cam.updateProjectionMatrix();if(ren.xr.isPresenting)return;ren.setPixelRatio(ratio);ren.setSize(innerWidth,innerHeight);post.size(innerWidth,innerHeight,ratio)}
addEventListener('resize',size);size();


// ---------- who you are ----------
const saved=/^([0-9])([0-9])([0-9])$/.exec(store('s9rgb')||''),self={name:(store('s9name')||'CHIMP '+(10+rnd(89)|0)).toUpperCase().replace(/[^A-Z0-9 ]/g,'').slice(0,12),rgb:saved?saved.slice(1).map(Number):[[4,3,1],[5,2,1],[3,3,4],[2,4,2]][rnd(4)|0],gold:0,own:[],wear:[-1,-1,-1],keys:[],friends:[],id:''};
{let d={};try{d=JSON.parse(store('s9save')||'{"gold":50}')||{}}catch(e){}self.gold=Number.isFinite(d.gold)?clamp(Math.floor(d.gold),0,1e12):0;self.own=Array.isArray(d.own)?[...new Set(d.own.filter(i=>ITEMS[i]&&!ITEMS[i].only))]:[];self.wear=[0,1,2].map(s=>self.own.includes(d.wear?.[s])&&ITEMS[d.wear[s]].s==s?d.wear[s]:-1);self.keys=Array.isArray(d.keys)?d.keys.filter(k=>k=='red'||k=='blue'||k=='gold'):[];self.friends=Array.isArray(d.friends)?d.friends.slice(0,60):[];
 // the same player ID as in Deadstock on this device, so staff tags carry over
 let other='';try{other=JSON.parse(localStorage.getItem('s9save')||'{}').id||''}catch(e){}self.id=String(d.id||other||Math.random().toString(36).slice(2,10)+Math.random().toString(36).slice(2,8)).slice(0,24)}
const save=()=>{store('s9save',JSON.stringify({gold:self.gold,own:self.own,wear:self.wear,keys:self.keys,friends:self.friends,id:self.id}));store('s9rgb',self.rgb.join(''));store('s9name',self.name)};const pid=i=>{const t=String(i||'').toUpperCase().replace(/[^A-Z0-9]/g,'').padEnd(8,'0');return t.slice(0,4)+'-'+t.slice(4,8)},fmt=n=>Math.round(n).toLocaleString('en-US');save();
const dress=()=>{const c=rgb(self.rgb);for(const h of hands)for(const o of[h.h.group,h.f])o.traverse(m=>{if(m.isSkinnedMesh)m.material.color.copy(c)});for(const h of hands)wearing(h.h.group,[self.wear[2]])};
// stand-ins for things only the other game has, so the shared pieces run as they are
const mods={},limbs=0,look3=()=>false,KIND=()=>({eye:1.12,boost:1}),fast=()=>time<boost?1.55:1,held=()=>false;let heldBy=null,ogT=0,boost=-1,leap=0;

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
function pushOut(p,r,out){ // sphere against boxes; returns the strongest floor-like normal
 let ground=false,hit=false;
 for(let k=0;k<2;k++){const f=floorAt(p.x,p.z)+r;if(p.y<f){p.y=f;ground=hit=true}{const h=topAt(p.x,p.z);if(p.y>h-r){p.y=h-r;hit=true}}
  for(const b of level.near(p.x,p.z)){if(b.off)continue;const x=clamp(p.x,b.x0,b.x1),y=clamp(p.y,b.y0,b.y1),z=clamp(p.z,b.z0,b.z1);let dx=p.x-x,dy=p.y-y,dz=p.z-z,d=dx*dx+dy*dy+dz*dz;
   if(d>r*r)continue;hit=true;
   if(d>1e-9){d=Math.sqrt(d);const s=(r-d)/d;p.x+=dx*s;p.y+=dy*s;p.z+=dz*s;if(dy/d>.6)ground=true}
   else{const e=[p.x-b.x0,b.x1-p.x,p.y-b.y0,b.y1-p.y,p.z-b.z0,b.z1-p.z],m=Math.min(...e),i=e.indexOf(m);p[i<2?'x':i<4?'y':'z']+=(i%2?1:-1)*(m+r);if(i==3)ground=true}}}
 if(out)out.hit=hit;return ground}
const solid=(x,z)=>{const c=cellAt(x,z);return c=='#'||c=='v'||c=='E'};
// a closed hazard door also blocks the view
const shut=(a,b)=>{for(const d of doors){if(d.k>.5)continue;const x=d.dir=='x',p=x?a.x-d.x:a.z-d.z,q=x?b.x-d.x:b.z-d.z;if(p*q>=0)continue;const t=p/(p-q),s=x?a.z+(b.z-a.z)*t-d.z:a.x+(b.x-a.x)*t-d.x;if(Math.abs(s)<3)return true}return false};
function sees(a,b){const d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(d/.3);for(let i=1;i<n;i++)if(solid(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;return !shut(a,b)}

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

const hudIcon=()=>'';function hud(){const e=eye(),k=self.keys;$('obj').textContent=`${fmt(self.gold)} gold\nBag ${bag.length} of ${CAPB}\n${ROOMS[cellAt(e.x,e.z)]||''}${k.length?'\nCards: '+k.join(', '):''}`}

function drawMap(cv=$('map'),spy=false){const g=cv.getContext('2d'),q=ZONES[spy?0:zone]||ZONES[0],s=Math.min(740/(q.x1-q.x0),560/(q.y1-q.y0)),X=x=>(x/C-q.x0)*s+(750-(q.x1-q.x0)*s)/2,Y=z=>(z/C-q.y0)*s+4,inq=p=>zoneAt(p.x,p.z)==ZONES.indexOf(q);g.fillStyle='#07100c';g.fillRect(0,0,750,600);
 for(let r=q.y0;r<q.y1;r++)for(let c=q.x0;c<q.x1;c++){const k=MAP[r][c];if(k=='#')continue;g.fillStyle=k=='v'?'#8a6d1f':SAFE.includes(k)?'#2c8a5a':k=='Q'?'#1b5a70':k=='E'?'#d07a2a':'.DcI'.includes(k)?'#31413a':'#1f3129';g.fillRect(X(c*C),Y(r*C),s+.5,s+.5)}
 g.font=`600 ${s<12?11:13}px Saira,sans-serif`;g.textAlign='center';g.fillStyle='#dfe8e0';for(const k in level.mid)if(inq(level.mid[k])&&!'.'.includes(k))g.fillText(ROOMS[k]||'',X(level.mid[k].x),Y(level.mid[k].z)+4);
 const dot=(p,c,r)=>{g.fillStyle=c;g.beginPath();g.arc(X(p.x),Y(p.z),r,0,7);g.fill()};for(const f of pals)if(f.peer&&inq(f.e)){dot(f.e,'#5ab8ff',6);g.fillText(f.name,X(f.e.x),Y(f.e.z)-9)}if(spy)for(const m of mons)if(m.on&&inq(m.g.position))dot(m.g.position,'#ff2a1a',6);
 const e=eye();if(inq(e)){g.save();g.translate(X(e.x),Y(e.z));g.rotate(Math.atan2(look.x,-look.z));g.fillStyle='#ff5a44';g.beginPath();g.moveTo(0,-11);g.lineTo(7,8);g.lineTo(-7,8);g.fill();g.restore()}g.fillStyle='#c9a53a';g.fillText('Green: safe.  Orange: elevators.  Yellow: vents.'+(spy?'  Red: monsters.':''),375,590);if(spy)level.feed.tex.needsUpdate=true}


// ---------- coming and going ----------
const mic={on:false};async function micSet(){if(mic.on){mic.on=false;mic.s?.getTracks().forEach(t=>t.stop());mic.c?.close();$('mic').setAttribute('aria-pressed',false);return}try{const s=mic.s=await navigator.mediaDevices.getUserMedia({audio:true}),c=mic.c=new AudioContext(),a=mic.a=c.createAnalyser();a.fftSize=1024;c.createMediaStreamSource(s).connect(a);mic.b=new Float32Array(1024);mic.t=0;mic.on=true;$('mic').setAttribute('aria-pressed',true);$('blurb').textContent='Monsters can hear you now. Your voice never leaves this device.'}catch(e){$('blurb').textContent='The microphone is blocked. Allow it for this page and try again.'}}
function micStep(dt,e){if(!mic.on||(mic.t-=dt)>0)return;mic.t=.25;mic.a.getFloatTimeDomainData(mic.b);let s=0;for(const v of mic.b)s+=v*v;s=Math.sqrt(s/1024);if(s>.045)noise(e,clamp(s*110,5,14))}
const alone=()=>!net.on||!net.others().length,myId=()=>net.on&&net.me()||'me',roles=()=>window.claude?.roles,bans=()=>window.claude?.bans;
function place(p,yaw=0){P.yaw=yaw;P.pitch=0;vel.set(0,0,0);hist.length=0;rig.rotation.y=yaw;rig.position.set(p.x,P.eye,p.z);if(xr())rig.position.sub(cam.position.clone().setY(0).applyAxisAngle(V(0,1,0),yaw));warp++;rig.updateMatrixWorld(true);zone=level.cull(eye());for(const h of hands){h.touch=false;h.pos.copy(rig.position)}}
const goHome=()=>place(V(63+rnd(5)-2.5,0,122.5),0);
function respawn(){if(host&&alone())resetMons();else if(scare){const m=scare.m;m.g.position.y=m.y0||0;if(savedPos)m.g.position.copy(savedPos)}savedPos=scare=null;goHome();fade(0)}
function resetMons(){for(const m of mons){m.on=false;m.g.visible=false;m.state='patrol';m.path=[];m.goal=null;m.alert=0;m.wait=m.first;m.g.rotation.y=Math.PI;m.sp=0;m.shown=false;m.st=0;m.g.position.y=m.y0||0}}

const CAP=20;let ready=0;const adopt=h=>{const N=(v,a,b)=>Number.isFinite(v)?clamp(v,a,b):a;hard=N(h.d,.5,1.5);mons.forEach((m,i)=>{const a=Array.isArray(h.m[i])?h.m[i]:[];m.on=!!a[0];m.net={x:N(a[1],0,300),z:N(a[2],0,330),r:N(a[3],-1e4,1e4),s:N(a[4],0,12),st:N(a[5],0,2),f:!!a[6]}})};
const snapshot=()=>{const R=v=>Math.round(v*100)/100;return{v:net.term,d:hard,m:mons.map(m=>{const p=scare?.m==m&&savedPos?savedPos:m.g.position;return[m.on?1:0,R(p.x),R(p.z),R(m.g.rotation.y),R(m.sp||0),m.st||0,m.frozen?1:0]})}};
function online(){if(crashed||!friends||net.on||!net.room||!ready)return;if(net.others().length>=CAP){say('This base is full (20 players).',5);pc0.tell('That base is full.');note=time+5;if(net.code)joinCode('');else joinCode('OPEN2');return}const b=net.best();net.start();if(b&&!b.me){host=false;resetMons();adopt(b.h);say('You joined a running game.',5)}else{net.claim();host=true}}

let trip=0,busy=false,note=0;async function joinCode(code){if(busy)return;if(window.claude?.owner&&code.length>=10){pc0.tell('Checking...');note=time+4;if(await window.claude.owner(code)){pc0.code='';becomeOwner();pc0.tell('Welcome, owner.');note=time+5;return}}if(!net.base){pc0.tell('Could not connect. Check your internet.');return}
 if(net.on&&code===net.code){pc0.tell('You are already in this base.');note=time+3;return}busy=true;pc0.tell('Joining...');friends=true;ready=0;const id=++trip;dropAll();
 try{await net.go(code,x=>{if(x=='lost'){say('Lost that code. You are back in the open base.',5);ready=1;online()}who()})}catch(e){busy=false;ready=1;pc0.tell('Could not join. Try again.');note=time+5;online();return}
 for(const f of pals)if(f.peer)f.free();resetItems();host=true;resetMons();setTimeout(()=>{busy=false;if(id==trip){ready=1;online();if(net.on&&host)say(code?'Base '+code+' is open. Tell your friends the code.':'You are in the open base.',5)}},2500)}
function labStatus(){if(busy||time<note)return;const n=net.others().length+1;pc0.tell(!net.base?'Could not connect. Check your internet.':!net.on?'Not connected yet.':(net.code?'In base '+net.code:'In the open base')+`: ${n} ${n==1?'player':'players'}`)}
function becomeOwner(){staff=true;const r=roles();if(r&&r.get(self.id)?.why!==4)r.set(self.id,self.name.trim()||'OWNER',4,true).catch(()=>{});paintBoard();labels()}
function begin(){net.leave();mendGlass();host=true;noises=[];scare=savedPos=ride=null;resetMons();mode='play';goHome();fade(0);$('menu').hidden=true;$('bar').hidden=xr()||!started;$('hud').hidden=false;$('touch').hidden=!touch||xr();hud();online()}
function play(){started=true;$('start').hidden=true;$('bar').hidden=xr();snd.start();say(xr()?'This is camp. Monsters cannot come in here.':touch?'This is camp. You are safe in here.':'This is camp. You are safe in here. Press E to grab things.',6);setTimeout(()=>say('Fill your bag with gold and bring it back to the RECYCLER.',7),7500)}
function pause(){if(mode!='play'||xr()||!started)return;mode='pause';pc0.typing=false;$('bar').hidden=true;$('menu').hidden=false;who();$('blurb').textContent='Monsters and friends keep moving while you are in here.'}
function resume(){mode='play';$('bar').hidden=xr();$('menu').hidden=true}
function fade(v){$('fade').style.opacity=v;black.material.opacity=v}
function noise(p,r){noises.push({p:p.clone(),r,t:time});nz++;nr=r}
let friends=true;function who(){const p=net.others().length;$('who').textContent=!net.room?'Could not connect to other players, so this is a solo game. Check your internet, then reload.':p?`${p} ${p==1?'player is':'players are'} in the base with you${net.code?' (code '+net.code+')':''}.`:'No friends here yet. They join by opening this same page.'}
function crash(why,day){if(crashed)return;crashed=true;dropAll();$('crashT').textContent=why?'You are banned':'You were kicked';$('crashP').textContent=why?`The owner banned you from Feral Base. ${day?'It lasts one day.':'This does not run out.'}`:'The owner kicked you. Your gold, cards and cosmetics are all saved.';$('rejoin').hidden=!!why;save();net.leave();for(const f of pals)if(f.peer)f.free();try{ren.xr.getSession()?.end()}catch(e){}document.exitPointerLock?.();snd.crash();$('crash').hidden=false;$('hud').hidden=$('bar').hidden=$('touch').hidden=true}
$('rejoin').onclick=()=>{crashed=false;$('crash').hidden=true;started=true;snd.start();begin()};

// ---------- input ----------
const key={},touch=matchMedia('(pointer:coarse)').matches;
const lock=()=>{try{const p=ren.domElement.requestPointerLock?.();p?.catch?.(()=>{})}catch(e){}};
let locked=false;document.addEventListener('pointerlockchange',()=>{const l=!!document.pointerLockElement;if(locked&&!l)pause();locked=l});
addEventListener('keydown',e=>{if(e.target.matches?.('input,button,summary')&&mode!='play')return;if(mode=='play'&&pc0.typing){if(e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();if(e.key=='Escape'){pc0.typing=false;pc0.draw()}else pc0.type(e);return}key[e.code]=true;if(mode!='play'||!started)return;if(['Space','Tab','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();if(e.repeat)return;
 if(e.code=='KeyE'){if(pc0.near&&!mine()){pc0.typing=true;for(const k in key)key[k]=false;pc0.draw()}else grabKey()}if(e.code=='KeyG')dropAll();if(e.code=='KeyF')toggleLamp();if(e.code=='KeyQ')useItem();if(e.code=='KeyM'||e.code=='Tab'){drawMap();$('map').hidden=!$('map').hidden}if(e.code=='Escape'&&!locked)pause()});
addEventListener('keyup',e=>key[e.code]=false);addEventListener('blur',()=>{for(const k in key)key[k]=false});
const turn=(x,y)=>{P.yaw-=x*.0023;P.pitch=clamp(P.pitch-y*.0023,-1.45,1.45)};
const stick={id:null,x:0,y:0,ox:0,oy:0};let drag=null;
const cv=ren.domElement,ray=new T.Raycaster();function clickKey(e){if(xr())return false;const p=locked?new T.Vector2(0,0):new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(p,cam);const o=ray.ray.origin,d=ray.ray.direction,k=pc0.near&&pc0.aim(o,d);if(k){pc0.press(k.k);return true}let b=null,t=9;for(const x of[...buttons,...screens])if(x.g.visible){const q=x.aim(o,d);if(q<t){t=q;b=x}}if(b){b.press();return true}const pn=aimPane(o,d);if(pn>=0&&started){breakPane(pn,true);return true}const i=aimItem(o,d);if(i&&(!mine()||LOOT[i.k])){take(i,1);return locked||touch}if(mine()&&locked){useItem();return true}return false}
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
$('mic').onclick=micSet;$('bri').oninput=e=>{U.bri.value=+e.target.value;store('s9bri',e.target.value)};{const b=store('s9bri');if(b){$('bri').value=b;U.bri.value=+b}}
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
 const vent=cellAt(p.x,p.z)=='v'||cellAt(p.x+wx*.75,p.z+wz*.75)=='v';P.crouch=vent||!mods.fly&&(key.KeyC||key.ControlLeft);
 const running=key.ShiftLeft&&!P.crouch&&l>.1,sp=(P.crouch?1.7:running?5.5:3.1)*(look3()?KIND().boost:1)*fast()*(wet()?.55:1)*(1-bag.length*.035),k=1-Math.exp(-dt*(leap>0?.6:P.ground?11:2.5));leap-=dt;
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
function moveVR(dt){leap-=dt;const rt=Math.max(dt,rawDt);rig.updateMatrixWorld();const e=eye(),mv=V();let n=0;
 for(const h of hands){if(!h.src){h.touch=false;continue}h.c.updateMatrixWorld();const t=grip(h,e);t.sub(e).clampLength(0,1.1*h.reach).add(e);
  const q=t.clone(),o={};pushOut(q,.075,o);
  if(o.hit){if(!h.touch){const sp=t.distanceTo(h.raw||t)/dt;snd.slap(clamp(sp/6,.05,.8));noise(t,clamp(sp*2.2,1,14));h.src.gamepad?.hapticActuators?.[0]?.pulse?.(clamp(sp/6,.1,.8),40);h.last.copy(q)}
   const a=h.last.clone();pushOut(a,.07);mv.add(a.sub(t));n++;h.touch=true}else{h.touch=false;h.last.copy(t)}
  h.raw=t;h.t=t}
 const old=rig.position.clone();
 if(n&&!mods.fly){mv.divideScalar(n).multiplyScalar(1-Math.exp(-rt*75)).clampLength(0,9*rt);rig.position.add(mv);vel.set(0,0,0)}else if(mods.fly){const ax=q=>{const h=hands.find(h=>h.src&&side(h)==q);return h?.src.gamepad?.axes[3]||0},dz=v=>Math.abs(v)>.15?v:0;vel.copy(look).multiplyScalar(-dz(ax(1))*(mods.speed?13:7));vel.y+=-dz(ax(-1))*5;rig.position.addScaledVector(vel,dt)}else{vel.y-=9.8*grav*dt;rig.position.addScaledVector(vel,dt)}
 let hd=eye(),b0=hd.clone();const o={};pushOut(hd,.17,o);const bh=look3()?KIND().eye-.19:.26,body=hd.clone();body.y-=bh;const g=pushOut(body,.19);hd=body.clone();hd.y+=bh;rig.position.add(hd.sub(b0));
 const real=rig.position.clone().sub(old).divideScalar(rt);if(real.length()>20)real.setLength(20);if(mods.fly){hist.length=0;swung=false}else{hist.push([real,rt]);let w=0,k=hist.length;while(k>0&&w<.11)w+=hist[--k][1];hist.splice(0,k)}
 if(mods.fly);else if(n)swung=true
 else{if(swung){swung=false;const a=V();let w=0;for(const[v,t]of hist){a.addScaledVector(v,t);w+=t}a.divideScalar(w||1);const q=(look3()?KIND().boost:1)*fast();a.multiplyScalar((a.length()>.4?1.1:1)*q);if(mods.speed){a.x*=1.8;a.z*=1.8;a.y*=1.1}a.y=Math.min(a.y,5.4*Math.min(q,1.25));vel.copy(a.clampLength(0,mods.speed?13:fast()>1?9.5:6.5*q))}
  else if(o.hit||g){const s=g?Math.exp(-rt*1.8):1;vel.x=real.x*s;vel.z=real.z*s;vel.y=Math.min(vel.y,real.y);if(g)vel.y=Math.max(vel.y,0)}}
 rig.updateMatrixWorld();
 for(const h of hands){if(!h.src){const q=eye().add(V(h.s*.25,-.45,0).applyAxisAngle(V(0,1,0),rig.rotation.y));h.pos.copy(q);h.h.group.position.copy(q);continue}const w=grip(h,eye());if(h.touch){pushOut(w,.05)}h.pos.copy(w);h.h.group.position.copy(w);h.c.getWorldQuaternion(h.h.group.quaternion);
  const gp=h.src.gamepad,b=i=>gp?.buttons[i]?.value||0;{const q=1-Math.exp(-dt*22),on=i=>gp?.buttons[i]?.touched||b(i)>.05,A=b(0)>.05?.34+b(0)*.66:on(0)?.3:.02,G=.08+b(1)*.92,TH=[3,4,5].some(on)?.85:.05+b(1)*.25;h.ca+=(A-h.ca)*q;h.cb+=(G-h.cb)*q;h.cc=(h.cc??.1)+(TH-(h.cc??.1))*q}h.h.curl(h.ca,h.cb,h.cc);
  if(h.src.handedness=='right'){const x=gp?.axes[2]||0;if(Math.abs(x)>.7&&!h.old.x){const p=eye(),a=-Math.sign(x)*Math.PI/4;rig.rotation.y+=a;const d=rig.position.clone().sub(p).applyAxisAngle(V(0,1,0),a);rig.position.copy(p).add(d);h.old.x=1}if(Math.abs(x)<.3)h.old.x=0;
   const f=b(4)>.5,B=b(5)>.5;if(f&&!h.old.f)toggleLamp();h.old.f=f;if(B&&!h.old.B)toggleLamp();h.old.B=B}else{const y=b(5)>.5,f=b(4)>.5;if(y&&!h.old.y){drawMap(mapCv);mapOn=time+6}h.old.y=y;h.old.f=f}}}
function forearms(){const e=eye(),y=Math.atan2(-look.x,-look.z),r=V(Math.cos(y),0,-Math.sin(y));for(const h of hands){const side=xr()?(h.src?.handedness=='left'?-1:1):h.s;const big=xr()?1+(Math.max(1,h.reach||1)-1)*.6:1;if(xr())h.h.group.scale.set(-side*1.15*big,1.15*big,1.15*big);
  const sh=e.clone().addScaledVector(r,side*.2*big);sh.y-=.3*big;const w=V(0,0,.07).applyQuaternion(h.h.group.quaternion).add(h.h.group.position);h.f.position.copy(w);h.f.lookAt(sh);h.f.scale.set(big,big,big>1?Math.max(1,w.distanceTo(sh)/.36):1);{const i=side<0?0:1,gone=limbs>>i&1||limbs>>(2+i)&1;h.f.visible=h.h.group.visible=(mode=='play'||md)&&!scare&&!gone}}}


// ---------- monsters ----------
const walk=(k,v)=>!('#EQ'+SAFE).includes(k)&&(v||k!='v');
// 0.75 m navigation grids that know about furniture: one for big monsters, one for Pip, who fits in vents
const Q=4,NW=COLS*Q,NH=ROWS*Q,NS=C/Q,NR=[.36,.2,.42],nav=NR.map(()=>new Uint8Array(NW*NH));
function navCell(x,z){const X=(x+.5)*NS,Z=(z+.5)*NS,k=cellAt(X,Z),L=level.near(X,Z);for(let n=0;n<3;n++){const v=n==1,r=NR[n];nav[n][z*NW+x]=(n==2?k!='Q':!walk(k,v))||L.some(b=>{if(b.off||(n==2?b.y0>-.25||b.y1<-.9:b.y1<=.05||b.y0>1.9*(v?.35:1)))return false;const dx=X-clamp(X,b.x0,b.x1),dz=Z-clamp(Z,b.z0,b.z1);return dx*dx+dz*dz<r*r})?0:1}}
for(let z=0;z<NH;z++)for(let x=0;x<NW;x++)navCell(x,z);
const prevN=new Int32Array(NW*NH),queue=new Int32Array(NW*NH);
function free(n,x,z){let b=-1,bd=1e9;const cx=x/NS|0,cz=z/NS|0;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const X=cx+i,Z=cz+j;if(X<0||Z<0||X>=NW||Z>=NH||!n[Z*NW+X])continue;const d=((X+.5)*NS-x)**2+((Z+.5)*NS-z)**2;if(d<bd){bd=d;b=Z*NW+X}}return b}
function straight(n,ax,az,bx,bz){const k=Math.ceil(Math.hypot(bx-ax,bz-az)/.2);for(let i=1;i<=k;i++)if(!n[((az+(bz-az)*i/k)/NS|0)*NW+((ax+(bx-ax)*i/k)/NS|0)])return false;return true}
function route(from,to,small){const n=nav[small],s=free(n,from.x,from.z);if(s<0)return[];const tx=to.x/NS|0,tz=to.z/NS|0;prevN.fill(-2);prevN[s]=-1;queue[0]=s;let h=0,t=1,best=s,bd=1e9;
 while(h<t){const c=queue[h++],x=c%NW,z=c/NW|0,d=(x-tx)**2+(z-tz)**2;if(d<bd){bd=d;best=c;if(!d)break}
  for(let k=0;k<8;k++){const i=[1,-1,0,0,1,1,-1,-1][k],j=[0,0,1,-1,1,-1,1,-1][k],m=c+i+j*NW;if(!n[m]||prevN[m]!=-2||(k>3&&!(n[c+i]&&n[c+j*NW])))continue;prevN[m]=c;queue[t++]=m}}
 const o=[];for(let c=best;c>=0&&c!=s;c=prevN[c])o.push(V((c%NW+.5)*NS,0,((c/NW|0)+.5)*NS));return o.reverse()}
function trim(m,p,small){const n=nav[small];let k=0;for(let i=1;i<Math.min(m.length,14);i++)if(straight(n,p.x,p.z,m[i].x,m[i].z))k=i;if(k)m.splice(0,k)}
const cellsOf=ZONES.map(()=>[]);MAP.forEach((r,j)=>[...r].forEach((k,i)=>{if(!('#vEDQ'+SAFE).includes(k)){const p=center(i,j),q=zoneAt(p.x,p.z);if(q>=0&&nav[0][((p.z/NS)|0)*NW+((p.x/NS)|0)])cellsOf[q].push(p)}}));
const wets=[];MAP.forEach((r,j)=>[...r].forEach((k,i)=>{if(k=='Q'&&nav[2][((j+.5)*Q|0)*NW+((i+.5)*Q|0)])wets.push(center(i,j))}));
const anyCell=q=>cellsOf[q][rnd(cellsOf[q].length)|0].clone();
function players(e){const L=md?[]:[{e,look,lamp:lampOn,vr:xr(),out:!!scare||!started}];if(net.on)for(const f of pals)if(f.peer&&!f.md)L.push({e:f.e,look:f.look,lamp:f.lamp,vr:f.vr,out:f.caught});for(const p of L){const z=cellAt(p.e.x,p.e.z);p.home=(SAFE+'E').includes(z)||p.out;p.vent=z=='v';p.wet=z=='Q'&&p.e.y<.75;p.z=zoneAt(p.e.x,p.e.z)}return L}
// Thinking: runs only on the host, against every player
function think(m,dt,ps){const p=m.g.position,all=ps,mz=zoneAt(...(m.on?[p.x,p.z]:[m.home[0]*C+1,m.home[1]*C+1]));ps=ps.filter(q=>q.z==mz);const D=q=>Math.hypot(q.e.x-p.x,q.e.z-p.z);
 if(!m.on){const h=center(...m.home);if(ps.some(q=>!q.home))m.wait-=dt;if(m.wait<=0&&ps.every(q=>h.distanceTo(q.e)>9)){m.on=true;p.copy(h);m.path=[];m.state='patrol'}return}
 if(!ps.length){m.sp=0;m.st=0;return}
 const open=ps.filter(q=>!q.home&&(m.br=='swim'?q.wet:!(q.vent&&m.br!='pip'))).sort((a,b)=>D(a)-D(b)),facing=V(Math.sin(m.g.rotation.y),0,Math.cos(m.g.rotation.y)),head=V(p.x,m.h,p.z);
 let t=open[0]||[...ps].sort((a,b)=>D(a)-D(b))[0];
 const spot=(m.br=='orderly'||m.br=='weaver')&&open.find(q=>{const d=D(q);return d<(q.lamp?19:9)&&sees(head,q.e)&&(((q.e.x-p.x)*facing.x+(q.e.z-p.z)*facing.z)/d>.25||d<2.5)});if(spot)t=spot;
 const e=t.e,flat=V(e.x-p.x,0,e.z-p.z),d=flat.length()||.01,clear=sees(head,e),hid=!open.length;let heard=null;for(const n of noises)if(time-n.t<.2&&n.p.distanceTo(p)<n.r*(m.br=='swim'?0:m.br=='hush'?1.7:.8)&&(!heard||n.p.distanceTo(p)<heard.p.distanceTo(p)))heard=n;
 let sp=m.walk,tgt=null,frozen=false;const hunt=(a)=>{m.state='chase';m.alert=a;m.seen=e.clone()};
 if(m.br=='orderly'||m.br=='weaver'){if(spot)hunt(5);else if(heard&&m.state!='chase'){m.state='search';m.alert=8;m.seen=heard.p.clone()}}
 if(m.br=='hush'&&heard){m.state='chase';m.alert=4;m.seen=heard.p.clone()}
 if(m.br=='subject'){frozen=ps.some(q=>{if(q.out)return false;const to=V(p.x-q.e.x,m.h*.6-q.e.y,p.z-q.e.z),l=to.length();return l<24&&to.dot(q.look)/l>(q.vr?.62:.72)&&sees(head,q.e)});if(!hid&&d<22)hunt(6)}
 if((m.br=='foreman'||m.br=='swim')&&!hid)hunt(1);
 if(m.br=='pip'){m.flee=(m.flee||0)-dt;if(ps.some(q=>{if(!q.lamp||q.out)return false;const l=V(p.x-q.e.x,.4-q.e.y,p.z-q.e.z),n=l.length();return n<10&&l.dot(q.look)/n>.9&&sees(head,q.e)}))m.flee=2.5;if(m.flee>0){m.state='flee';m.alert=1;const q=V(p.x-flat.x/d*7,0,p.z-flat.z/d*7);m.seen=solid(q.x,q.z)?center(...m.home):q}else if(d<20&&!hid)hunt(3)}
 // traffic cones: they won't go near one, and back away from it
 m.cs=(m.cs||0)-dt;const cn=coneNear(p,1.7);if(cn){m.cs=1.6;m.cx=cn.p.clone()}if(m.cs>0&&!frozen){m.state='flee';m.alert=.4;const w=V(p.x-m.cx.x,0,p.z-m.cx.z).setLength(6).add(p);m.seen=solid(w.x,w.z)?center(...m.home):w}
 m.alert-=dt;if(m.alert<=0&&m.state!='patrol'){m.state='patrol';m.goal=null}
 if(m.state=='chase'||m.state=='flee'){sp=m.run*hard*(dark?1.18:1);tgt=m.seen}else if(m.state=='search'){sp=(m.walk+m.run)/2;tgt=m.seen}
 else{if(!m.goal||p.distanceTo(m.goal)<1.6){let g;for(let i=0;i<20;i++){g=m.br=='swim'?wets[rnd(wets.length)|0].clone():anyCell(mz);const q=g.distanceTo(e);if(m.br=='swim'||q<24&&q>4)break}m.goal=g}tgt=m.goal}
 if(frozen)sp=0;const pip=m.br=='pip',ng=m.br=='swim'?2:pip?1:0;
 m.re=(m.re||0)-dt;if(m.re<=0||!m.path){m.re=.4+rnd(.2);m.path=route(p,tgt,ng);trim(m.path,p,ng);if(!m.path.length&&m.state=='patrol')m.goal=null}
 let next=m.path[0];if(next&&Math.hypot(next.x-p.x,next.z-p.z)<.35){m.path.shift();next=m.path[0]}
 if(m.state=='chase'&&clear&&d<4.5&&!hid&&m.br!='hush'&&straight(nav[ng],p.x,p.z,e.x,e.z))next=e;if(!next&&m.state!='patrol'&&!hid&&!solid(tgt.x,tgt.z))next=tgt;
 let go=0;if(next){const dx=next.x-p.x,dz=next.z-p.z,l=Math.hypot(dx,dz);if(l>.25&&sp){let a=Math.atan2(dx,dz)-m.g.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));m.g.rotation.y+=clamp(a,-dt*7,dt*7);go=sp*Math.max(.15,Math.cos(a));m.sp+=(go-m.sp)*Math.min(1,dt*6);p.x+=dx/l*m.sp*dt;p.z+=dz/l*m.sp*dt}
  else if(m.br=='orderly'&&m.state!='chase')m.g.rotation.y+=Math.sin(time*.9)*dt}
 if(!go)m.sp=frozen?0:m.sp*.9;
 const b=V(p.x,(m.y0||0)+.55,p.z);pushOut(b,pip?.18:m.br=='weaver'?.5:.33);p.x=b.x;p.z=b.z;
 if(!frozen&&next&&sp){m.lp??=p.clone();m.stuck=(m.stuck||0)+dt;if(p.distanceTo(m.lp)>.4){m.lp.copy(p);m.stuck=0}else if(m.stuck>1.6&&m.path[0]){p.copy(m.path[0]);m.stuck=0;m.goal=null}}else m.stuck=0;
 m.frozen=frozen;m.st=m.state=='chase'?1:m.state=='flee'?2:0}
// Showing: runs for every player, including the check for being caught, so lag never grabs you unfairly
function show(m,dt,e){const p=m.g.position,i=mons.indexOf(m),mine=scare?.m==m;
 if(!m.on){if(mine)return 99;m.shown=false;m.g.visible=false;return 99}
 if(!host&&m.net&&!mine){const n=m.net,l=Math.hypot(n.x-p.x,n.z-p.z),k=!m.shown||l>3||(m.br=='test'&&l>.05)?1:1-Math.exp(-dt*11);p.x+=(n.x-p.x)*k;p.z+=(n.z-p.z)*k;p.y=m.y0||0;const a=n.r-m.g.rotation.y;m.g.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*k;m.sp=n.s;m.st=n.st;m.frozen=n.f}
 if(md||zoneAt(p.x,p.z)!=zone){if(!mine){m.g.visible=false;m.shown=m.shown||false}return 99}
 if(!m.shown){m.shown=true;m.since=0;m.last=p.clone();if(m.say)say(m.say,5);snd.far()}
 if(mine)return 99;m.g.visible=!scare&&p.distanceTo(e)<70;const d=Math.hypot(e.x-p.x,e.z-p.z);
 if(m.st!=m.ost){if(m.st==1&&d<26){snd.roar(p,m.vo)}if(m.st==2)snd.voice(p,m.vo);m.ost=m.st}
 if(m.br=='test'){m.since+=dt;if(p.distanceTo(m.last)>.3){m.since=0;m.last.copy(p);snd.zap(p)}}
 const o=m.phase||0;m.phase=o+m.sp*dt*(m.br=='orderly'?.62:m.br=='hush'?.9:.7);if(Math.floor(m.phase*2)!=Math.floor(o*2)&&d<20)snd.step(p,m.vo,m.sp);
 m.c.animate(m.phase,m.sp,time,m.br=='test'?(d<8?1:.5):m.st==1?1:0,m.frozen,e);
 if(m.br!='swim'&&m.sp>.2&&(m.dr=(m.dr??rnd(3))-m.sp*dt)<0){m.dr=1.6+rnd(4);if(d<30)stain(p.x+rnd(.5)-.25,p.z+rnd(.5)-.25,.35+rnd(.5),rnd(4)<1?1:3,-Math.atan2(Math.cos(m.g.rotation.y),Math.sin(m.g.rotation.y)))}m.gr=(m.gr||rnd(4))-dt;if(m.gr<0){m.gr=3+rnd(5);if(d<16&&!m.frozen&&m.br!='test')snd.voice(p,m.vo)}
 const z=cellAt(e.x,e.z),hid=(SAFE+'E').includes(z)||!started||(z=='v'&&m.br!='pip')||m.br=='swim'&&!(z=='Q'&&e.y<.75);if(!scare&&!hid&&!m.frozen&&e.y>-.6&&e.y<2.2&&d<(m.br=='test'?1.95:1.15)&&(m.br!='test'||m.since>1.1)&&!coneNear(p,1.4)&&sees(V(p.x,m.h,p.z),e))caught(m,e);
 return d}

function caught(m,e){scare={m,t:0};savedPos=m.g.position.clone();snd.jumpscare();snd.roar(null,m.vo);dropAll();if(bag.length){lost=bag.length;bag.length=0}const f=look.clone().setY(0).normalize();m.g.rotation.y=Math.atan2(-f.x,-f.z);m.dir=f;for(const o of mons)if(o!=m)o.g.visible=false;m.g.visible=true;$('map').hidden=true}
function scareStep(dt){scare.t+=dt;const m=scare.m,t=scare.t,e=eye();if(t>.28&&!scare.b){scare.b=1;lensO=1.6;bleed(e.clone().addScaledVector(m.dir,.32).add(V(0,-.22,0)),110,V(0,1,0),2.6);snd.splat()}if(t>.75&&scare.b==1){scare.b=2;bleed(e.clone().addScaledVector(m.dir,.4).add(V(0,-.12,0)),60,V(0,1,0),2.2,false);snd.splat()}m.c.animate(0,0,time,2,false,e);m.g.updateMatrixWorld(true);const h=m.c.headPos(V()),want=e.clone().addScaledVector(m.dir,.95-.45*Math.min(1,t*4));want.y-=.02;m.g.position.add(want.sub(h));
 if(!calm){m.g.position.x+=(Math.random()-.5)*.03;m.g.position.y+=(Math.random()-.5)*.03}if(!xr()){P.pitch*=.8;cam.rotation.set(P.pitch+(calm?0:(Math.random()-.5)*.05),0,calm?0:(Math.random()-.5)*.08)}
 fade(clamp((t-1.1)*4,0,1));if(t>2.6){m.g.position.y=m.y0||0;respawn();lampOn=true;say(`${m.name} got you.`+(lost?` You lost ${lost} loot.`:''),5);lost=0;hud()}}


const buttons=[],screens=[],props=[],addProp=(o,x,z,r=34)=>{props.push({o,x,z,r,q:zoneAt(x,z)});return o},btn=o=>{const b=new Button(scene,o);buttons.push(b);addProp(b.g,o.x,o.z,30);return b},scr=(o,x=o.x,z=o.z)=>{const s=new Screen(o.on||scene,o);screens.push(s);if(!o.on)addProp(s.g,x,z,34);return s};

// ---------- the camp ----------
const pc0=new Computer(scene,mats,54.4,111.1,self,()=>{if(foul(self.name)){self.name='';snd.no();say('That name is not allowed here.',4)}dress();save()},()=>snd.click(),c=>joinCode(c),()=>[],pid);level.col(53.35,55.45,0,.43,111,112.2);level.col(53.8,55,.4,1.5,111,111.6);level.sign('COMPUTER',1.3,.28,54.4,2.05,111.05,0,{bg:'#1f8f5b',fg:'#fff',fs:80});
// rude names: only fingerprints of the words are kept
const sig=t=>{let h=2166136261;for(const c of 's9~'+t)h=Math.imul(h^c.charCodeAt(0),16777619);return(h>>>0).toString(36)};
const BAD={in:['eektz6','19h0aby','1c8o54d','sdsxr3','1ot9bhk','ar31wg','fqvwdy','frapzm','os5ps9','5zzuvx','1tr1pey','1wtyr5v','rb2195'],is:['1h83y73','1g247cn','k18u7l','18msqq4','j8lqqe','13jr9iq','1ypzeyy','1qt9eol','il2kzq','1af73no','1yd0ng5','16n1hit','otfav8']},foulC=new Map();
function foul(n){n=String(n||'').toUpperCase();if(foulC.has(n))return foulC.get(n);const M={0:'O',1:'I',2:'Z',3:'E',4:'A',5:'S',6:'G',7:'T',8:'B',9:'G'},t=n.replace(/[0-9]/g,c=>M[c]).replace(/[^A-Z]/g,''),sq=t.replace(/([AEIOU])\1+/g,'$1').replace(/(.)\1{2,}/g,'$1$1'),words=n.replace(/[0-9]/g,c=>M[c]).split(/[^A-Z]+/);let bad=false;for(const w of[t,sq])for(let l=3;l<=9&&!bad;l++)for(let i=0;i+l<=w.length;i++)if(BAD.in.includes(sig('w'+w.slice(i,i+l)))){bad=true;break}if(!bad)bad=[...words,...words.map(w=>w.replace(/S$/,'')),t].some(w=>BAD.is.includes(sig('w'+w)));if(foulC.size>400)foulC.clear();foulC.set(n,bad);return bad}

// shop: hats, faces and hand things for gold
const GOODS=ITEMS.map((it,i)=>({...it,i})).filter(it=>!it.only),PER=6;let page=0;
const shop=scr({x:69.6,y:1.62,z:111.07,ry:0,w:4.2,h:2.36,px:1260});
function paintShop(){const n=Math.ceil(GOODS.length/PER);shop.paint(s=>{s.text('SHOP',40,48,54,'#ffd23a');s.text(fmt(self.gold)+' gold',s.W-40,48,44,'#fff','right');GOODS.slice(page*PER,page*PER+PER).forEach((it,j)=>{const x=30+j%2*610,y=96+(j>>1)*178,has=self.own.includes(it.i),on=self.wear[it.s]==it.i,ok=self.gold>=it.p;s.g.fillStyle='#182320';s.g.fillRect(x,y,590,162);s.text(it.n,x+24,y+46,40,'#fff','left',540);s.text(has?'Yours':fmt(it.p)+' gold',x+24,y+112,32,has?'#7dffb8':ok?'#ffd23a':'#8a9690');s.btn(on?'TAKE OFF':has?'WEAR':'BUY',x+360,y+76,210,70,()=>{if(has)self.wear[it.s]=on?-1:it.i;else{if(self.gold<it.p){snd.no();say(`You need ${fmt(it.p-self.gold)} more gold. Bring loot to the RECYCLER.`,5);return}self.gold-=it.p;self.own.push(it.i);self.wear[it.s]=it.i;snd.sell();say(`You bought: ${it.n}!`,4)}snd.click();save();dress();labels();hud()},on?'#1f7a44':has?'#2a5a88':ok?'#a8730f':'#33393c','#fff',36)});s.btn('<',30,632,150,64,()=>{page=(page+n-1)%n;snd.click();paintShop()});s.text(`${page+1} of ${n}`,s.W/2,664,34,'#9fb0a8','center');s.btn('>',s.W-180,632,150,64,()=>{page=(page+1)%n;snd.click();paintShop()})})}
// you, on a little stage, so you can see what you are wearing
const npc=new Friend(scene,5);{const s=stand(scene,{x:65.6,z:112.6,title:'THAT IS YOU',color:0xffb020});addProp(s.g,65.6,112.6);level.col(64.7,66.5,0,.5,111.7,113.5)}
// the recycler and the cash machine on the west wall
const rollers=[];{const g=new T.Group();g.position.set(51.6,0,123.6);g.rotation.y=Math.PI/2;scene.add(g);addProp(g,51.6,123.6);const y=mat(0x2f8f5a,{metalness:.45,roughness:.4}),d=mat(0x15191c,{metalness:.5}),s=mat(0xaab4ba,{metalness:.8,roughness:.25}),b=(w,h,q,X,Y,Z,m)=>mesh(new T.BoxGeometry(w,h,q),m,g,X,Y,Z);b(2.2,.75,1.2,0,.375,.05,y);b(2.26,.1,1.26,0,.05,.05,d);b(2.2,1.5,.3,0,1.5,-.42,y);for(const q of[-1,1]){b(.12,.42,1.2,q*1.04,.94,.05,y);const r=mesh(new T.CylinderGeometry(.13,.13,1.9,18),s,g,0,.8,.05+q*.17,o=>o.rotation.z=Math.PI/2);for(let i=0;i<18;i++)mesh(new T.BoxGeometry(.05,.1,.06),d,r,Math.cos(i*2.4)*.13,-.85+i*.1,Math.sin(i*2.4)*.13,o=>o.rotation.y=-i*2.4);rollers.push([r,q])}b(1.96,.03,1,0,.74,.05,d);
 const t=text(2,.42,'RECYCLER',{bg:'#0b1412',fg:'#7dffb8'});t.position.set(0,1.98,-.26);g.add(t);const u=text(1.9,.4,'Gold bar 25    Diamond 100\nWalk up with a full bag',{bg:'#0b1412',fg:'#e6ebe4'});u.position.set(0,1.5,-.26);g.add(u);mesh(new T.BoxGeometry(2,.06,.05),new T.MeshBasicMaterial({color:0x5dffa0}),g,0,2.26,-.25);level.col(51,52.25,0,1.15,122.45,124.75)}
const BUY=V(51.8,.95,123.6);
{const g=new T.Group();g.position.set(51.4,0,119.4);g.rotation.y=Math.PI/2;scene.add(g);addProp(g,51.4,119.4);const c=mat(0x2a4f7a,{metalness:.4,roughness:.4});mesh(new T.BoxGeometry(1.1,2,.7),c,g,0,1,0);mesh(new T.BoxGeometry(.8,.5,.05),new T.MeshBasicMaterial({color:0x0f3a24}),g,0,1.45,.36);const t=text(.8,.2,'CASH MACHINE',{bg:'#0f3a24',fg:'#7dffb8'});t.position.set(0,1.56,.39);g.add(t);level.col(51,51.8,0,2,118.8,120)}
let atm=0;const atmB=btn({x:51.78,y:1.0,z:119.4,ry:Math.PI/2,label:'GET 10 GOLD',color:0x1f9a4a,w:.8,h:.24,fn:()=>{if(atm>time){snd.no();say(`More money in ${Math.ceil(atm-time)} seconds.`,3);return}atm=time+60;self.gold+=10;save();snd.coin();say('+10 gold',3);labels();hud()}});
// who is here. The owner also gets buttons to kick and ban
const board=scr({x:74.93,y:1.55,z:119.6,ry:-Math.PI/2,w:3.2,h:2.1,px:1000});
function paintBoard(){const L=[{n:self.name.trim()||'CHIMP',f:self.id,me:1},...pals.filter(f=>f.peer).map(f=>({n:f.name,f:f.fid,p:f.peer}))];board.paint(s=>{s.text('WHO IS HERE',40,46,46,'#ffd23a');s.text(`${L.length} of ${CAP}`,s.W-40,46,34,'#9fb0a8','right');L.slice(0,9).forEach((q,i)=>{const y=88+i*62,t=TAGS[tagOf(q.f)];s.g.fillStyle='#152024';s.g.fillRect(24,y,s.W-48,54);s.text(q.n,44,y+28,34,'#fff','left',330);if(t)s.text(t[0],390,y+28,28,t[1]);if(q.me)s.text('You',s.W-44,y+28,30,'#7dffb8','right');else if(staff){s.btn('KICK',s.W-360,y+5,150,44,()=>{net.kick(q.p).then(()=>say(q.n+' was kicked.',4),()=>say('Type the owner code at the computer first.',5));snd.click()},'#8a5a10');s.btn('BAN',s.W-196,y+5,150,44,()=>{if(tagOf(q.f)){snd.no();say('You cannot ban staff.',4);return}bans()?.set(q.f,q.n,4,true).then(()=>say(q.n+' is banned.',4),()=>say('Type the owner code at the computer first.',5));snd.click()},'#8e1f14')}else s.text(pid(q.f),s.W-44,y+28,28,'#9fb0a8','right')})})}
function labels(){paintShop();paintBoard()}
// how to play, on the wall
{{const t=text(2.6,.2,'Player model by FlexoFrogVR',{bg:'#0d1213',fg:'#5dff8a'});t.position.set(69.6,3.0,111.08);scene.add(t);addProp(t,69.6,111.1)}const m=text(5.2,1.3,'1. Fill your bag and use the RECYCLER\n2. RED card: armory.  BLUE card: reactor\n3. GOLD card: the Deep.  Then the TREASURY',{bg:'#10181a',fg:'#e8edda'});m.position.set(68.6,2.1,128.94);m.rotation.y=Math.PI;scene.add(m);addProp(m,68.6,128.9)}

// ---------- things you can pick up. Everyone sees the same ones ----------
const side=h=>xr()?(h.src?.handedness=='left'?-1:1):h.s;

const std=(c,o={})=>mat(c,o),TR=[['RED',0xff3a28],['GREEN',0x3aff6a],['BLUE',0x3a9aff],['YELLOW',0xffd23a]];
const makeIt={
 // a tracker points at the nearest monster
 track(i){const g=new T.Group(),c=TR[i.c][1];mesh(new T.BoxGeometry(.15,.21,.045),std(0x22272a,{roughness:.4}),g,0,.105,0);mesh(new T.BoxGeometry(.162,.03,.055),std(c,{emissive:c,emissiveIntensity:.35}),g,0,.2,0);mesh(new T.BoxGeometry(.162,.03,.055),std(c,{emissive:c,emissiveIntensity:.35}),g,0,.015,0);mesh(new T.CylinderGeometry(.006,.006,.12,8),std(0x111314),g,.055,.27,0);i.led=mesh(new T.SphereGeometry(.014,12,8),new T.MeshBasicMaterial({color:c}),g,.055,.335,0);const v=i.cv=document.createElement('canvas');v.width=192;v.height=224;i.tx=new T.CanvasTexture(v);i.tx.colorSpace=T.SRGBColorSpace;const s=new T.Mesh(new T.PlaneGeometry(.128,.149),new T.MeshBasicMaterial({map:i.tx,toneMapped:false,fog:false}));s.position.set(0,.107,.0235);g.add(s);return g},
 cone(){const g=new T.Group(),o=std(0xff5a0a,{roughness:.45,emissive:0x2a0c00}),w=std(0xf6f6f2,{roughness:.25,emissive:0x202020});mesh(new T.BoxGeometry(.4,.035,.4),std(0x17181a,{roughness:.8}),g,0,.018,0);const R=y=>.15-(y-.035)*.21,r=(a,b,m,k=0)=>mesh(new T.CylinderGeometry(R(b)+k,R(a)+k,b-a,28),m,g,0,(a+b)/2,0);r(.035,.62,o);r(.17,.27,w,.003);r(.37,.45,w,.003);return g},
 bottle(){const g=new T.Group(),m=std(0x3a8a5a,{roughness:.12,metalness:.1,emissive:0x0a2416});mesh(new T.CylinderGeometry(.038,.038,.15,18),m,g,0,.076,0);mesh(new T.CylinderGeometry(.015,.036,.05,18),m,g,0,.175,0);mesh(new T.CylinderGeometry(.014,.014,.06,14),m,g,0,.225,0);mesh(new T.CylinderGeometry(.0395,.0395,.06,18),std(0xe8dcb0),g,0,.08,0);return g},
 gem(){const g=new T.Group(),m=std(0x8ae4ff,{metalness:.2,roughness:.04,emissive:0x1f8ab8,emissiveIntensity:.8});mesh(new T.ConeGeometry(.1,.12,8),m,g,0,.07,0,o=>o.rotation.x=Math.PI);mesh(new T.CylinderGeometry(.06,.1,.045,8),m,g,0,.152,0);const h=new T.Mesh(new T.SphereGeometry(.2,14,10),new T.MeshBasicMaterial({color:0x5ad0ff,transparent:true,opacity:.12,depthWrite:false}));h.position.y=.1;g.add(h);return g},
 soda(){const g=new T.Group();mesh(new T.CylinderGeometry(.04,.04,.15,24),std(0xf2c81c,{metalness:.5,roughness:.25,emissive:0x2a1c00}),g,0,.082,0);for(const y of[.008,.16])mesh(new T.CylinderGeometry(.034,.038,.012,24),std(0xc9ced2,{metalness:.8,roughness:.2}),g,0,y,0);const t=text(.074,.06,'ZIP',{bg:'#5a1a8a',fg:'#fff'});for(const s of[0,Math.PI]){const q=t.clone();q.position.set(Math.sin(s)*.041,.085,Math.cos(s)*.041);q.rotation.y=s;g.add(q)}return g},
 gold(){const g=new T.Group(),m=std(0xffc02a,{metalness:.75,roughness:.22,emissive:0x5a3800}),b=new T.CylinderGeometry(.062,.085,.07,4,1);b.rotateY(Math.PI/4);b.scale(2.1,1,1);mesh(b,m,g,0,.036,0);return g}};
const items=[],put=(k,x,y,z,o={})=>items.push({k,home:V(x,y,z),p:V(x,y,z),ry:o.ry??rnd(6),r0:o.ry??0,c:o.c,n:0,by:'',sd:1,vy:0,dead:0,h:null});
put('track',57,.8,57.4,{c:0});put('track',14,.8,21.4,{c:1});put('track',128.6,.8,26,{c:2});put('track',154.6,.05,66,{c:3});
for(const[x,z]of[[62,104],[64,104],[37,75],[21,82],[70,92],[110,31],[118,55],[153,30],[191,86],[23,110]])put('cone',x,0,z,{ry:0});
for(const[x,y,z]of[[14,1.08,127.2],[17,1.08,127.2],[46.4,.8,48],[131.4,.8,31],[84,.05,61],[153.6,.05,96],[13,.05,97]])put('soda',x,y,z);
for(const[x,y,z]of[[11,.8,114.4],[19,.8,120.4],[19.6,.8,120.4],[27,.8,114.4],[72,.8,44.2],[92.6,.8,44.2],[53,.05,64],[53.5,.05,64],[112.6,.8,14],[164.5,.05,134.5],[165,.05,16],[73,.05,119]])put('bottle',x,y,z);
// loot
for(const[x,y,z]of[[70,4.6,78],[63,3.8,90.6],[63,3.8,65.6],[42,2.7,86],[84.4,2.7,69],[31.4,3.45,64],[80,3.45,61],[94,.05,62],[13.6,.05,82],[22.6,.05,100],[5,.05,64],[9,.8,120.4],[33,.05,125],[8,.05,24],[23,.05,36],[23,.05,46.6],[38,.05,42],[50,.8,48],[70.6,.8,29],[95.6,.8,37],[72.6,.8,37],[109.6,.05,14.4],[132.8,.8,31],[107,3.45,54],[130,3.45,49.6],[134,.05,82],[110.4,.08,98.4],
 [111,.8,137],[113,.8,137],[127,.8,137],[129,.8,137],[111,.8,145],[113,.8,145],[127,.8,145],[129,.8,145],
 [148.4,.05,48],[154.8,.05,104],[170,.05,16.4],[173.6,.05,30],[180.6,.05,36],[164,.05,56],[197,.05,34],[190,.05,74],[196,.05,120],[176,.05,133],[167.6,.05,100],[180.6,.05,112]])put('gold',x,y,z);
for(const[x,y,z]of[[82.5,.98,33],[113,.8,14],[133,.08,110],[120,.8,145.4],[118.6,.8,145.4],[121.4,.8,145.4],[173.6,.05,53],[172.5,.05,85],[46.5,4.05,82.2],[151.5,1.2,40]])put('gem',x,y,z);
items.forEach((i,n)=>{i.id=n;i.g=makeIt[i.k](i);scene.add(i.g)});
const mine=()=>items.find(i=>i.h),resetItems=()=>{for(const i of items){i.n=0;i.by='';i.h=null;i.dead=0;i.vy=0;i.p.copy(i.home);i.ry=i.r0}};
const REACH={cone:.45,track:.32,soda:.3,gold:.34,gem:.36,bottle:.32},LOOT={gold:25,gem:100},CAPB=4,NM={bottle:'bottle',gem:'diamond',cone:'cone',soda:'ZIP soda',gold:'gold bar'},nameOf=i=>i.k=='track'?TR[i.c][0].toLowerCase()+' tracker':NM[i.k],mid=i=>i.p.clone().add(V(0,i.k=='cone'?.3:.09,0));
function take(i,h){const flat=typeof h=='number';if(flat&&LOOT[i.k])return stow(i);if(flat)h=hands.find(q=>side(q)>0)||hands[1];if(i.by&&i.by!=myId()||i.dead>0||items.some(q=>q.h==h))return false;i.h=h;i.by=myId();i.sd=side(h);i.n++;i.vy=0;i.hot=time;snd.pickup();h.src?.gamepad?.hapticActuators?.[0]?.pulse?.(.5,40);
 if(!i.told){for(const q of items)if(q.k==i.k)q.told=1;const G=xr()?'Pull the trigger':touch?'Press Use':'Click';say(i.k=='cone'?'Monsters back away from cones. Put it in a doorway, or hold it in front of you.':i.k=='track'?'The tracker points at the nearest monster. It beeps faster when one is close.':i.k=='soda'?G+' to drink it. You run faster for a while.':i.k=='bottle'?(xr()?'Throw it. Monsters run to the noise.':G+' to throw it. Monsters run to the noise.'):'Pull the trigger to put it in your bag.',6)}return true}
function drop(i){if(!i.h)return;if(i.k=='bottle'&&xr()&&i.v?.length()>2){const v=i.v.clone().multiplyScalar(1.35).clampLength(0,13);v.y+=.6;toss(i,v);return}i.h=null;i.by='';i.n++;i.hot=time;i.vy=0;
 if(LOOT[i.k]&&Math.hypot(i.p.x-BUY.x,i.p.z-BUY.z)<1.2&&zone==0){sell(i);return}i.g.rotation.set(0,i.ry,0)}
function sell(i){i.h=null;i.by='';i.n++;i.hot=time;i.dead=90;self.gold+=LOOT[i.k];save();snd.sell();grind=1.2;say(`+${LOOT[i.k]} gold`,3);labels();hud()}
// ---------- blood: stretched drops that fly, then stay where they land ----------
let bloody=store('blood')!=='0';setBlood(bloody);
const DR=220,ST=90,blood=(()=>{const L=[];for(let i=0;i<=9;i++){const t=i/9;L.push(new T.Vector2(Math.sin(Math.PI*Math.pow(t,.62))*.5,t*2.6-1))}const g=new T.LatheGeometry(L,7);const m=new T.InstancedMesh(g,mat(0x7a0504,{roughness:.14,emissive:0x1c0000}),DR);m.frustumCulled=false;m.count=0;scene.add(m);
 // four shapes of stain on one picture: two splashes, a pool, a spray of long drops
 const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');let s=5;const R=(a=1,b=0)=>{s=(s*16807)%2147483647;return b+(s/2147483647)*(a-b)};const drop=(X,Y,a,l,w)=>{x.save();x.translate(X,Y);x.rotate(a);x.beginPath();x.moveTo(-l*.7,0);x.quadraticCurveTo(l*.1,-w,l*.5,-w*.7);x.arc(l*.5,0,w*.7,-1.57,1.57);x.quadraticCurveTo(l*.1,w,-l*.7,0);x.fill();x.restore()};
 for(let k=0;k<4;k++){const X=256+(k%2)*512,Y=256+(k>>1)*512;x.save();x.beginPath();x.rect(X-250,Y-250,500,500);x.clip();for(let i=0;i<(k==3?9:k==2?34:70);i++){const a=k==3?R(.35,-.35):R(6.283),d=k==2?R(60):40+R()**1.6*195,p=k==2?R(120,60):k==3?R(34,12):R(30,6)*(1.25-d/260);x.fillStyle=`rgba(${R(150,92)|0},${R(8)|0},${R(7)|0},${R(1,.86)})`;const px=X+Math.cos(a)*d-(k==3?100:0),py=Y+Math.sin(a)*d;if(k==2){x.beginPath();x.ellipse(px,py,p,p*R(1,.75),a,0,7);x.fill()}else drop(px,py,a,p*(k==3?R(6,3.4):R(4,1.6)),Math.max(2,p*.55))}if(k<2){x.fillStyle='rgba(112,4,4,.97)';for(let i=0;i<14;i++){const a=R(6.283);x.beginPath();x.ellipse(X+Math.cos(a)*R(44),Y+Math.sin(a)*R(44),R(56,24),R(50,20),a,0,7);x.fill()}}x.restore()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const ps=[0,1,2,3].map(k=>{const q=new T.PlaneGeometry(1,1);q.rotateX(-Math.PI/2);const u=q.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*.5+(k%2)*.5,u.getY(i)*.5+(k<2?.5:0));const o=new T.InstancedMesh(q,mats.std({map:t,transparent:true,depthWrite:false,roughness:.14,polygonOffset:true,polygonOffsetFactor:-4}),ST);o.frustumCulled=false;o.count=0;o.renderOrder=1;scene.add(o);return{o,n:0}});return{m,ps,t,d:[]}})(),bq=new T.Quaternion(),bu=new T.Vector3(0,-1,0),bs=new T.Vector3(),bm4=new T.Matrix4();
let lift=0;function stain(x,z,size,k,turn=rnd(6.28)){if(!bloody||cellAt(x,z)=='Q'||solid(x,z))return;const p=blood.ps[k],i=p.n++%ST;lift=(lift+1)%60;const top=[...level.near(x,z)].reduce((a,b)=>!b.off&&b.y1<1.3&&b.y1>a&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1?b.y1:a,0);p.o.setMatrixAt(i,bm4.compose(V(x,top+.014+lift*.0002,z),bq.setFromAxisAngle(V(0,1,0),turn),bs.set(size,1,size)));p.o.count=Math.min(ST,p.n);p.o.instanceMatrix.needsUpdate=true}
function bleed(p,n=60,dir=null,pow=3.6,pool=true){if(!bloody)return;for(let i=0;i<n&&blood.d.length<DR;i++){const v=V(Math.random()-.5,Math.random()*.8,Math.random()-.5).multiplyScalar(pow*(.5+Math.random()));if(dir)v.addScaledVector(dir,pow*Math.random()*.9);blood.d.push({p:p.clone().add(V((Math.random()-.5)*.16,(Math.random()-.5)*.16,(Math.random()-.5)*.16)),v,s:.007+Math.random()**2*.02,t:3})}if(pool){stain(p.x,p.z,1.7,2);stain(p.x,p.z,2.6,rnd(2)|0)}}
function bloodStep(dt){const D=blood.d;if(!D.length){blood.m.count=0;return}for(let i=D.length-1;i>=0;i--){const q=D[i];q.t-=dt;q.v.y-=9.8*dt;q.p.addScaledVector(q.v,dt);const wall=solid(q.p.x,q.p.z),f=floorAt(q.p.x,q.p.z);if(q.t<0||wall||q.p.y<f+.01){if(!wall&&q.t>0&&q.s>.013)stain(q.p.x,q.p.z,.16+q.s*12,3,-Math.atan2(q.v.z,q.v.x));D.splice(i,1)}}
 D.forEach((q,i)=>{const l=q.v.length();bq.setFromUnitVectors(bu,bs.copy(q.v).divideScalar(l||1));blood.m.setMatrixAt(i,bm4.compose(q.p,bq,bs.set(q.s,q.s*(1+Math.min(2.4,l*.42)),q.s)))});blood.m.count=D.length;blood.m.instanceMatrix.needsUpdate=true}
// the Blood button in Settings
{const b=$('blood'),p=()=>b.setAttribute('aria-pressed',bloody);p();b.onclick=()=>{bloody=!bloody;setBlood(bloody);store('blood',bloody?'1':'0');blood.d.length=0;for(const q of blood.ps){q.n=q.o.count=0}p()}}
// blood on your own eyes when you are caught
const lensT=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=640;const g=c.getContext('2d');for(let i=0;i<150;i++){const a=rnd(6.283),e=.8+Math.random()*.42,x=512+Math.cos(a)*512*e,y=320+Math.sin(a)*320*e,r=5+Math.random()**2*44;g.fillStyle=`rgba(${62+rnd(50)|0},${rnd(5)|0},${rnd(4)|0},${.84+rnd(.14)})`;g.beginPath();g.ellipse(x,y,r*.75,r,0,0,7);g.fill();if(i%3==0){const l=20+rnd(130);g.beginPath();g.moveTo(x-r*.35,y);g.lineTo(x+r*.35,y);g.lineTo(x+r*.12,y+l);g.arc(x,y+l,r*.17,0,3.15);g.fill()}}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})(),lens=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:lensT,transparent:true,opacity:0,depthTest:false,fog:false,toneMapped:false}));lens.renderOrder=97;lens.position.z=-.5;lens.visible=false;cam.add(lens);let lensO=0;
function lensStep(dt){lensO=Math.max(0,lensO-dt*.3);lens.visible=lensO>.01&&bloody;if(!lens.visible)return;lens.material.opacity=Math.min(1,lensO);const h=xr()?1.15:Math.tan(cam.fov*Math.PI/360),w=xr()?1.3:h*cam.aspect;lens.scale.set(w,h,1)}
// ---------- the bag, throwing, glass and noise ----------
let grind=0,lost=0,bump=[0,0,0];const bang=(p,r)=>{noise(p,r);bump=[bump[0]+1,Math.round(p.x*10)/10,Math.round(p.z*10)/10]};
function stow(i){if(i.by&&i.by!=myId()||i.dead>0)return false;if(bag.length>=CAPB){snd.no();say('Your bag is full. Take it to the RECYCLER at camp.',4);return false}bag.push(i.k);i.h=null;i.by='';i.n++;i.hot=time;i.dead=110;snd.pickup();say(`${i.k=='gem'?'Diamond':'Gold bar'} in your bag: ${bag.length} of ${CAPB}`,3);hud();return true}
function cashIn(){const s=bag.reduce((a,k)=>a+LOOT[k],0),n=bag.length;bag.length=0;self.gold+=s;save();snd.sell();grind=1.4;say(`+${s} gold for ${n} loot`,4);labels();hud()}
function toss(i,v){i.h=null;i.by='';i.n++;i.hot=time;i.fly=v}
const SH=70,shard=(()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-.07,-.05,0,.08,-.03,0,.01,.09,0]),3));const m=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:0xa8d8e8,transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false}),SH);m.frustumCulled=false;m.visible=false;scene.add(m);return{m,t:0,p:Array.from({length:SH},()=>({p:V(),v:V(),r:V()}))}})(),sO=new T.Object3D();
function burst(c,w,h,al,n=SH){shard.t=2.4;shard.m.visible=true;shard.p.forEach((q,k)=>{if(k>=n){q.p.set(0,-9,0);return}const a=(Math.random()-.5)*w;q.p.set(c.x+(al?0:a),c.y+(Math.random()-.5)*h,c.z+(al?a:0));q.v.set((Math.random()-.5)*3,Math.random()*1.6,(Math.random()-.5)*3);q.r.set(rnd(6),rnd(6),rnd(6))})}
function shardStep(dt){if(shard.t<=0)return;shard.t-=dt;shard.p.forEach((q,k)=>{const f=floorAt(q.p.x,q.p.z)+.02;if(q.p.y>f){q.v.y-=9.8*dt;q.p.addScaledVector(q.v,dt);q.r.x+=dt*7;q.r.z+=dt*5;if(q.p.y<f&&q.p.y>-5)q.p.y=f}sO.position.copy(q.p);sO.rotation.set(q.p.y<=f?Math.PI/2:q.r.x,q.r.y,q.r.z);sO.scale.setScalar(Math.min(1,shard.t));sO.updateMatrix();shard.m.setMatrixAt(k,sO.matrix)});shard.m.instanceMatrix.needsUpdate=true;if(shard.t<=0)shard.m.visible=false}
const glassM=new T.MeshBasicMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='rgba(120,190,210,.13)';g.fillRect(0,0,256,256);g.strokeStyle='rgba(200,240,255,.5)';g.lineWidth=5;g.strokeRect(2,2,252,252);for(const[x,w,a]of[[30,34,.16],[84,10,.13],[170,52,.13]]){g.fillStyle=`rgba(215,240,255,${a})`;g.beginPath();g.moveTo(x+70,0);g.lineTo(x+70+w,0);g.lineTo(x+w-40,256);g.lineTo(x-40,256);g.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})(),transparent:true,color:0x9fb4bc,depthWrite:false,side:T.DoubleSide}),panes=PANES.map(([x,z,w,y0,y1,al])=>{const o=new T.Mesh(new T.PlaneGeometry(w,y1-y0),glassM);o.position.set(x,(y0+y1)/2,z);if(al)o.rotation.y=Math.PI/2;scene.add(o);const g=new T.Group();g.position.copy(o.position);scene.remove(o);o.position.set(0,0,0);g.add(o);scene.add(g);addProp(g,x,z,45);const c=al?level.col(x-.05,x+.05,y0,y1,z-w/2,z+w/2):level.col(x-w/2,x+w/2,y0,y1,z-.05,z+.05);return{x,z,w,y0,y1,al,o,c,on:true}});
let glassBits=0;function breakPane(k,me){const p=panes[k];if(!p.on)return;p.on=false;p.o.visible=false;p.c.off=true;glassBits|=1<<k;renav(p.x,p.z,3);const c=V(p.x,(p.y0+p.y1)/2,p.z);if(zone==zoneAt(p.x,p.z)&&booted){burst(c,p.w,p.y1-p.y0,p.al);snd.smash(c)}if(me){bang(c,24);say('That was loud.',2)}}
function mendGlass(){glassBits=0;for(const p of panes){p.on=true;p.o.visible=true;p.c.off=false;renav(p.x,p.z,3)}}
function aimPane(o,d){for(let k=0;k<panes.length;k++){const p=panes[k];if(!p.on)continue;const a=p.al?'x':'z',t=(p[a]-o[a])/d[a];if(!(t>0&&t<2.4))continue;const y=o.y+d.y*t,s=p.al?o.z+d.z*t-p.z:o.x+d.x*t-p.x;if(y>p.y0&&y<p.y1&&Math.abs(s)<p.w/2)return k}return-1}
// VR: hit the glass with a fast hand
function punch(h,dt){const p=h.raw;if(!p)return;const q=h.pw??=p.clone(),s=p.distanceTo(q)/dt;if(s>1.7)for(let k=0;k<panes.length;k++){const g=panes[k];if(!g.on)continue;const a=g.al?p.x-g.x:p.z-g.z,b=g.al?p.z-g.z:p.x-g.x;if(Math.abs(a)<.17&&Math.abs(b)<g.w/2&&p.y>g.y0&&p.y<g.y1){breakPane(k,true);h.src?.gamepad?.hapticActuators?.[0]?.pulse?.(1,90)}}q.copy(p)}
function dropAll(){for(const i of items)if(i.h)drop(i)}
function useItem(h){const i=h?items.find(q=>q.h==h):mine();if(i&&LOOT[i.k]){stow(i);return}if(i?.k=='bottle'&&!xr()){i.p.copy(eye()).addScaledVector(look,.5);const v=look.clone().multiplyScalar(11);v.y+=2;toss(i,v);snd.slap(.3);return}if(i?.k!='soda')return;i.h=null;i.by='';i.n++;i.hot=time;i.dead=60;boost=time+14;snd.play('pop');say('Zip! You are fast for a bit.',3)}
// keyboard, mouse and touch: the thing closest to where you look
function aimItem(o,d){let b=null,bd=.35;for(const i of items){if(i.by||i.dead>0||!i.g.visible)continue;const q=mid(i).sub(o),t=q.dot(d);if(t<.1||t>3)continue;const l=q.addScaledVector(d,-t).length()-(i.k=='cone'?.15:.03)-t*.03;if(l<bd-.2){bd=l+.2;b=i}}return b}
function grabKey(){{const i=aimItem(eye(),look);if(i&&LOOT[i.k]){take(i,1);return}}if(mine()){const i=mine(),e=eye(),t=e.clone().addScaledVector(look.clone().setY(0).normalize(),.8);const q=V(t.x,Math.max(.3,e.y-.4),t.z);pushOut(q,.2);i.p.set(q.x,q.y-.2,q.z);i.ry=P.yaw;drop(i);snd.click();return}const i=aimItem(eye(),look);if(i)take(i,1);else snd.click()}
// one item as a few numbers: number, version, who holds it, which hand, place, turn, seconds until it comes back
let rot=0;const packIt=i=>[i.id,i.n,i.by,i.sd,...i.p.toArray().map(v=>Math.round(v*100)/100),Math.round(i.ry*100)/100,Math.ceil(i.dead)];
function itemNews(){const L=items.filter(i=>i.n&&(i.h||time-(i.hot??-9)<2)).slice(0,14),o=items.filter(i=>i.n&&!L.includes(i));for(let k=0;k<Math.min(3,o.length);k++)L.push(o[rot++%o.length]);return L.map(packIt)}
function hearItems(from,L){if(!Array.isArray(L))return;for(const a of L.slice(0,30)){if(!Array.isArray(a)||a.length<9)continue;const i=items[a[0]],n=a[1];if(!i||!Number.isInteger(n)||n<1||n>1e6||!a.slice(4,9).every(Number.isFinite))continue;const by=String(a[2]||'').slice(0,40);if(n<i.n||n==i.n&&(by==i.by||by>i.by&&i.by||!by))continue;if(i.h){i.h=null;say('Someone else grabbed it first.',3)}i.n=n;i.by=by;i.sd=a[3]<0?-1:1;i.p.set(clamp(a[4],0,COLS*C),clamp(a[5],0,14),clamp(a[6],0,ROWS*C));i.ry=a[7];i.dead=clamp(a[8],0,120);i.vy=0;i.lost=0}}
const coneNear=(p,r)=>items.find(i=>i.k=='cone'&&i.dead<=0&&i.p.y<1.7&&Math.hypot(i.p.x-p.x,i.p.z-p.z)<r);
const tq=new T.Quaternion(),TILT=new T.Quaternion().setFromEuler(new T.Euler(-.7,0,0)),HOLD={bottle:V(0,-.08,-.09),gem:V(0,-.06,-.12),cone:V(0,-.34,-.1),track:V(0,.02,-.1),soda:V(0,-.08,-.09),gold:V(0,-.03,-.12)};
let beep=0,trT=0;
function itemStep(dt,e){for(const i of items){if(i.dead>0){i.dead-=dt;if(i.dead<=0){i.p.copy(i.home);i.ry=i.r0;i.by=''}}let h=null;
  if(i.h)h=i.h.h.group;else if(i.by){const f=pals.find(f=>f.peer==i.by);if(f)h=f.arms[i.sd<0?0:1].h.group;else if((i.lost=(i.lost||0)+dt)>3){i.by='';i.n++;i.hot=time;i.vy=0}}
  if(h){h.getWorldQuaternion(tq);i.p.copy(h.position).add(HOLD[i.k].clone().applyQuaternion(tq));{const l=i.lp??=i.p.clone(),v=i.p.clone().sub(l).divideScalar(Math.max(dt,.005));(i.v??=V()).lerp(v,.35);l.copy(i.p)}if(i.k=='cone'||i.k=='soda'||i.k=='bottle'){const f=V(0,0,-1).applyQuaternion(tq);i.ry=Math.atan2(-f.x,-f.z);i.p.copy(h.position).add(V(0,HOLD[i.k].y+(i.k=='cone'?.12:0),i.k=='cone'?-.2:-.09).applyAxisAngle(V(0,1,0),i.ry));i.g.rotation.set(0,i.ry,0)}else i.g.quaternion.copy(tq).multiply(i.k=='track'?TILT:NOQ);i.lost=0}
  else if(i.fly){i.lp=null;i.fly.y-=9.8*dt;const q=i.p.clone(),n=Math.ceil(i.fly.length()*dt/.05)||1;let hit=false;for(let k=0;k<n&&!hit;k++){q.addScaledVector(i.fly,dt/n);const o={};pushOut(q,.05,o);hit=o.hit;if(!hit)for(let j=0;j<panes.length;j++)if(panes[j].on){const g=panes[j];if(Math.abs(g.al?q.x-g.x:q.z-g.z)<.12&&Math.abs(g.al?q.z-g.z:q.x-g.x)<g.w/2&&q.y>g.y0&&q.y<g.y1){breakPane(j,true);hit=true}}}i.p.copy(q);i.g.rotation.x+=dt*14;if(hit){i.fly=null;i.n++;i.hot=time;i.dead=50;burst(q,.3,.2,0,16);snd.smash(q,.7);bang(q,26);i.g.rotation.set(0,0,0)}}
  else if(i.dead<=0){i.lp=null;// falls until it lands on something
   const r=i.k=='cone'?.1:.05,q=i.p.clone();q.y+=r;i.vy-=9.8*dt;q.y+=Math.max(-.25,i.vy*dt);if(pushOut(q,r))i.vy=0;i.p.set(q.x,q.y-r,q.z);i.g.rotation.set(0,i.ry,0)}
  i.g.position.copy(i.p);i.g.visible=i.dead<=0&&zoneAt(i.p.x,i.p.z)==zone&&i.p.distanceTo(e)<45;
  }if(bag.length&&started&&!scare&&zone==0&&Math.hypot(e.x-BUY.x,e.z-BUY.z)<2.3)cashIn();grind=Math.max(0,grind-dt);for(const[r,s]of rollers)r.rotation.x+=s*dt*(grind>0?14:1.2);
 if(xr()&&started&&!scare)for(const h of hands){if(!h.src)continue;const g=h.cb>.6,t=h.ca>.75;if(g&&!h.old.ig){let b=null,bd=9;for(const i of items){if(i.by||i.dead>0)continue;const d=mid(i).distanceTo(h.pos);if(d<REACH[i.k]&&d<bd){bd=d;b=i}}if(b)take(b,h)}if(!g&&h.old.ig){const i=items.find(q=>q.h==h);if(i)drop(i)}punch(h,dt);if(t&&!h.old.it)useItem(h);h.old.ig=g;h.old.it=t}
 // the trackers
 let near=null,nd=99;for(const m of mons)if(m.on&&zoneAt(m.g.position.x,m.g.position.z)==zone){const d=Math.hypot(m.g.position.x-e.x,m.g.position.z-e.z);if(d<nd){nd=d;near=m}}
 const mt=items.find(i=>i.h&&i.k=='track');if(mt&&near&&(beep-=dt)<0){beep=clamp(nd/16,.16,1.6);snd.play('click',null,clamp(1.2-nd/30,.25,1))}
 if((trT-=dt)<0){trT=.12;for(const i of items)if(i.k=='track'&&i.g.visible&&i.p.distanceTo(e)<4){const g=i.cv.getContext('2d'),c='#'+TR[i.c][1].toString(16).padStart(6,'0');g.fillStyle='#04120a';g.fillRect(0,0,192,224);g.strokeStyle=c;g.globalAlpha=.35;for(const r of[28,54,80]){g.beginPath();g.arc(96,92,r,0,7);g.stroke()}g.globalAlpha=1;g.textAlign='center';g.fillStyle=c;if(near){const p=near.g.position,a=Math.atan2(p.x-e.x,-(p.z-e.z))-Math.atan2(look.x,-look.z);g.save();g.translate(96,92);g.rotate(a);g.beginPath();g.moveTo(0,-72);g.lineTo(24,16);g.lineTo(0,2);g.lineTo(-24,16);g.fill();g.restore();g.font='600 40px Saira,sans-serif';g.fillStyle=nd<10?'#ff4a38':'#fff';g.fillText(Math.round(nd)+' m',96,210)}else{g.font='600 30px Saira,sans-serif';g.fillText('Quiet',96,210)}i.tx.needsUpdate=true}}}
// ---------- cards, hazard doors, the flooded hall ----------
const HEX={red:0xff3a28,blue:0x3a9aff,gold:0xffc82a},KEYS=[{k:'red',at:V(16.2,.98,21.4),t:'RED CARD! It opens the red doors: the reactor and the medbay shortcut.'},{k:'blue',at:V(131.6,.98,81.4),t:'BLUE CARD! It runs the elevators down to the Deep.'},{k:'gold',at:V(172.5,1.05,117),t:'GOLD CARD! The treasury is across the flooded hall.'}].map(q=>{const g=q.g=new T.Group(),m=std(HEX[q.k],{roughness:.3,emissive:HEX[q.k],emissiveIntensity:.4});mesh(new T.BoxGeometry(.26,.17,.012),m,g);mesh(new T.BoxGeometry(.262,.03,.014),std(0x111416),g,0,.045,0);mesh(new T.BoxGeometry(.05,.05,.016),std(0xe8d8a0,{metalness:.6}),g,-.07,-.03,0);const h=new T.Mesh(new T.SphereGeometry(.24,16,12),new T.MeshBasicMaterial({color:HEX[q.k],transparent:true,opacity:.14,depthWrite:false}));g.add(h);g.position.copy(q.at);scene.add(g);return q});
function renav(x,z,r){const a=Math.floor((x-r)/NS),b=Math.ceil((x+r)/NS),c=Math.floor((z-r)/NS),d=Math.ceil((z+r)/NS);for(let j=Math.max(0,c);j<Math.min(NH,d);j++)for(let i=Math.max(0,a);i<Math.min(NW,b);i++)navCell(i,j)}
const stripes=(()=>{const c=document.createElement('canvas');c.width=512;c.height=340;const g=c.getContext('2d');g.fillStyle='#6d767c';g.fillRect(0,0,512,340);for(let y=0;y<340;y+=34){g.fillStyle='#0005';g.fillRect(0,y,512,4);g.fillStyle='#fff2';g.fillRect(0,y+4,512,2)}for(const y of[20,262]){g.save();g.beginPath();g.rect(0,y,512,56);g.clip();g.fillStyle='#e0a81c';g.fillRect(0,y,512,56);g.fillStyle='#14171a';for(let x=-60;x<560;x+=64){g.beginPath();g.moveTo(x,y+56);g.lineTo(x+32,y+56);g.lineTo(x+64,y);g.lineTo(x+32,y);g.fill()}g.restore()}g.fillStyle='#14171a';g.textAlign='center';g.font='600 64px Saira,sans-serif';g.fillText('HAZARD',256,190);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})();
DOORS.forEach((D,n)=>{const d={...D,k:0,t:0,n,mine:0},g=new T.Group(),X=D.dir=='x';g.position.set(D.x,0,D.z);if(X)g.rotation.y=Math.PI/2;scene.add(g);addProp(g,D.x,D.z,48);const fr=std(D.need?HEX[D.need]:0xc79a1e,{roughness:.5}),wall=std(0x4a545c,{roughness:.7,metalness:.3});for(const s of[-1,1]){mesh(new T.BoxGeometry(.9,3,.34),wall,g,s*2.55,1.5,0);mesh(new T.BoxGeometry(.12,3,.4),fr,g,s*2.08,1.5,0);X?level.col(D.x-.17,D.x+.17,0,3,D.z+s*2.52-.48,D.z+s*2.52+.48):level.col(D.x+s*2.52-.48,D.x+s*2.52+.48,0,3,D.z-.17,D.z+.17)}
 d.slab=mesh(new T.BoxGeometry(4.1,2.98,.16),std(0xffffff,{map:stripes,roughness:.55,metalness:.3}),g,0,1.49,0);d.c=X?level.col(D.x-.1,D.x+.1,0,3,D.z-2.06,D.z+2.06):level.col(D.x-2.06,D.x+2.06,0,3,D.z-.1,D.z+.1);
 for(const s of[-1,1]){const ry=X?s*Math.PI/2:s>0?0:Math.PI,o=s*.23,f=2.56;d.b=btn({x:D.x+(X?o:f*s),z:D.z+(X?-f*s:o),y:1.15,ry,w:.56,h:.3,label:D.need?D.need.toUpperCase():'OPEN',color:D.need?HEX[D.need]:0x1f9a4a,fn:()=>openDoor(d)})}doors.push(d)});
function openDoor(d){if(d.need&&!self.keys.includes(d.need)){snd.no();say({red:'Locked. The RED CARD is in the armory.',gold:'Locked. The GOLD CARD is in the Nest, down in the Deep.'}[d.need],5);return}if(d.k<.1)snd.blast(V(d.x,1,d.z),1.4);d.t=d.mine=12;bang(V(d.x,1,d.z),13)}
function doorStep(dt,e){for(const d of doors){d.t-=dt;d.mine-=dt;const want=d.t>0?1:0,was=d.k;let k=clamp(d.k+(want?dt/1.1:-dt/1.5),0,1);
  // it never closes on top of you
  if(!want&&was>.4&&k<=.6&&Math.hypot(e.x-d.x,e.z-d.z)<.75)k=was;if(was==1&&k<1)snd.blast(V(d.x,1,d.z),1.5);d.k=k;d.slab.position.y=1.49+k*2.9;const off=k>.55;if(!!d.c.off!=off){d.c.off=off;renav(d.x,d.z,3.4)}}}
for(const d of doors)renav(d.x,d.z,3.4);
const water=new T.Mesh(new T.PlaneGeometry(27,30,54,60).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,uniforms:{t:U.time,al:U.alarm},vertexShader:'varying vec3 w;uniform float t;void main(){vec3 p=position;p.y+=sin(p.x*1.3+t*1.1)*.018+sin(p.z*1.7-t*.9)*.018;vec4 q=modelMatrix*vec4(p,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:`varying vec3 w;uniform float t,al;float f(vec2 p){return sin(p.x*2.1+t*.8+sin(p.y*1.7+t*.5)*1.4)*sin(p.y*2.4-t*.7+sin(p.x*1.3-t*.4)*1.6);}void main(){vec3 v=normalize(cameraPosition-w);vec2 p=w.xz;float a=f(p),b=f(p*2.3+4.),c=pow(max(0.,1.-abs(a+b*.5)),7.),fr=pow(1.-max(v.y,0.),3.);vec3 k=mix(vec3(.012,.07,.085),vec3(.10,.24,.28),fr)+vec3(.10,.26,.27)*c*.5;k=mix(k,k*vec3(2.,.3,.25),al);gl_FragColor=vec4(k,.86+.1*fr);}`}));water.position.set(121.5,-.3,111);water.renderOrder=2;scene.add(water);
const padG=new T.CylinderGeometry(.9,.84,.16,10),padM=std(0x8a949c,{metalness:.5,roughness:.4}),padR=std(0xd9a81c,{roughness:.4});const pads=PADS.map(([x,z])=>{const g=new T.Group();g.position.set(x,-.08,z);mesh(padG,padM,g);mesh(new T.TorusGeometry(.8,.05,6,20),padR,g,0,.075,0,o=>o.rotation.x=Math.PI/2);scene.add(g);addProp(g,x,z,45);return{x,z,y:0,w:0,g,c:level.col(x-.78,x+.78,-.18,0,z-.78,z+.78)}});
let inWater=false;const wet=()=>inWater;
function padStep(dt,e){if(zone!=0||Math.hypot(e.x-120,e.z-110)>45)return;const L=[e,...pals.filter(f=>f.peer&&!f.caught).map(f=>f.e)];for(const p of pads){const on=L.some(q=>Math.abs(q.x-p.x)<.95&&Math.abs(q.z-p.z)<.95&&q.y-p.y>.1&&q.y-p.y<1.5)||hands.some(h=>h.touch&&Math.abs(h.pos.x-p.x)<.95&&Math.abs(h.pos.z-p.z)<.95&&h.pos.y-p.y<.25);p.w=on?p.w+dt:0;const v=on?(p.w>.45?-.42:0):.5;p.y=clamp(p.y+v*dt,-.8,0);p.g.position.y=p.y-.08+Math.sin(time*1.3+p.x)*.012;p.c.y1=p.y;p.c.y0=p.y-.2}
 const w=cellAt(e.x,e.z)=='Q'&&e.y<.75;if(w&&!inWater&&!scare){snd.splash(e,1);say('Get out of the water!',3)}inWater=w}
function keyStep(dt,e){for(const q of KEYS){const has=self.keys.includes(q.k);q.g.visible=!has&&zoneAt(q.at.x,q.at.z)==zone;if(!q.g.visible)continue;q.g.rotation.y+=dt*1.6;q.g.position.y=q.at.y+.1+Math.sin(time*2)*.04;if(started&&(e.distanceTo(q.at)<1.55||hands.some(h=>h.pos.distanceTo(q.at)<.35))){self.keys.push(q.k);save();snd.ding();say(q.t,8);hud()}}doorStep(dt,e);padStep(dt,e);shardStep(dt);bloodStep(dt);lensStep(dt)}
// ---------- blackouts: everyone gets them at the same moment, from the clock ----------
const EVERY=270,LAST=32;let dark=false,dk=0,quiet=45;
function blackout(dt){const s=Date.now()/1000%EVERY-(EVERY-LAST),on=started&&s>=0&&(dark||s<LAST-6)&&time>quiet;if(on!=dark){dark=on;if(on){snd.play('power');say('Blackout! Get to camp, or stay quiet.',5)}else{snd.play('power',null,.6);if(started)say('The lights are back.',3)}}dk+=((dark?1:0)-dk)*Math.min(1,dt*3);U.alarm.value=dk*.8;const f=dk>.02&&dk<.9&&!calm?.75+.25*Math.sin(time*9):1,b=(1-dk*.9)*f;U.g.value.set(b,.9*b,.92*(1-dk*.4));const L=Math.max(1,Math.ceil(LAST-s));banner(dark?`BLACKOUT\nLights back in ${L}`:'')}
function liftStep(dt,e){for(const l of level.lifts){if(Math.abs(l.x-e.x)>40||Math.abs(l.z-e.z)>40)continue;const far=Math.hypot(l.x-e.x,l.z-e.z),here=cellAt(e.x,e.z)=='E'&&far<1.5,locked=l.name=='The Deep'&&!self.keys.includes('blue');if(!here&&rode==l&&far>2.4)rode=null;if(locked){if(far<2.6&&time>(l.t||0)){l.t=time+7;snd.no();say('Locked. You need the BLUE CARD. Look in the reactor.',5)}l.move(false,dt);continue}if(here&&!ride&&rode!=l&&!scare&&Math.abs(e.z-l.z)<1){ride={l,t:0};snd.click();say('Going to: '+l.name,3)}l.move(!(ride&&ride.l==l)&&far<5,dt)}
 if(!ride)return;const t0=ride.t;ride.t+=dt;const t=ride.t,l=ride.l;fade(t<3?clamp((t-1)*1.6,0,1):clamp((3.7-t)*1.6,0,1));if(t0<1.2&&t>=1.2)snd.rumble();if(t0<3&&t>=3){const n=level.lifts[l.to];rig.position.x+=n.x-l.x;rig.position.z+=n.z-l.z;warp++;rig.updateMatrixWorld(true);zone=level.cull(eye());rode=n;for(const h of hands)h.touch=false;hist.length=0;snd.ding()}if(t>3.7){fade(0);ride=null;hud()}}
// ---------- playing together ----------
function coop(dt,e){if(!net.on)return;const os=net.others().filter(o=>!o.presence.p.wt&&!bans()?.has(o.presence.p.f));let ch=false;
 for(const f of pals)if(f.peer&&!os.some(o=>o.peer==f.peer)){say(f.name+' left.',3);f.free();ch=true}
 for(const o of os.slice(0,CAP-1)){let f=pals.find(f=>f.peer==o.peer);const isNew=!f;if(!f){f=pals.find(f=>!f.peer);if(!f)pals.push(f=new Friend(scene));f.clean=n=>foul(n)?'CHIMP':n}f.set(o.peer,o.presence.p,(p,r)=>{noises.push({p,r,t:time});snd.slapAt(p,clamp(r/16,.1,.8))});if(isNew){say(f.name+' joined.',3);ch=true}
  hearItems(o.peer,o.presence.p.it);{const q=o.presence.p,b=Number.isInteger(q.gb)?q.gb:0;if(b&~glassBits)for(let k=0;k<panes.length;k++)if(b>>k&1)breakPane(k,false);if(Array.isArray(q.dr))doors.forEach((d,i)=>{const v=q.dr[i];if(Number.isFinite(v)&&v>0&&v<=12&&v>d.t+.6){if(d.k<.1)snd.blast(V(d.x,1,d.z),1.4);d.t=v}});if(Array.isArray(q.bm)&&q.bm.length==3&&q.bm.every(Number.isFinite)){if(f.bm!=null&&q.bm[0]>f.bm)noises.push({p:V(q.bm[1],1,q.bm[2]),r:24,t:time});f.bm=q.bm[0]}}if(f.caught&&f.was===false&&zoneAt(f.e.x,f.e.z)==zone){bleed(f.eye.clone().add(V(0,-.15,0)),90,V(0,1,0),3.4);snd.splat(f.eye)}f.was=f.caught;f.role=false;const vis=zoneAt(f.e.x,f.e.z)==zone&&f.e.distanceTo(e)<70;f.step(dt,time,[],vis);f.beam.visible=f.lamp&&f.eye.distanceTo(e)>2.6}
 if(ch)paintBoard();
 const b=net.best();if(b&&!b.me){net.claimed=false;host=false;net.idle=0;adopt(b.h)}else if(b)host=true;
 else{net.idle+=dt;const rank=net.others().filter(o=>(o.presence.p.t||0)<net.t).length;if(net.idle>1+rank*1.5&&gap<=0){net.claim();host=true;for(const m of mons){m.path=null;m.goal=null;m.alert=0;m.state='patrol'}}}
 net.send(dt,pack({name:foul(self.name)?'CHIMP':self.name.trim()||'CHIMP',rgb:self.rgb,tick:++tickN%1e6,t:net.t,e,look,drop:xr()?0:clamp(P.eye-.6,0,1),hands:[...hands].sort((a,b)=>side(a)-side(b)).map(h=>({pos:h.h.group.position,q:h.h.group.quaternion,a:xr()?h.ca:h.curl,b:xr()?h.cb:h.curl,c:xr()?h.cc??.1:h.curl*.6})),lamp:lampOn,vr:xr(),nz,nr,caught:!!scare||!started,md:0,infN:-1,infBy:'',mk:0,wear:self.wear,ham:0,extra:{gb:glassBits,bm:bump,dr:doors.map(d=>d.mine>0?Math.round(d.mine*10)/10:0),wt:started?0:1,f:self.id,L:0,it:itemNews()}}),host?snapshot():null)}
function pokeStep(h,dt){let hit=null,b=null;const pts=[h.h.tip(V()),h.h.group.localToWorld(V(0,0,-.07)),h.pos.clone()];for(const p of pts){let best=99;for(const q of buttons)if(q.g.visible&&q.g.position.distanceToSquared(p)<1){const d=q.over(p);if(d<best){best=d;b=q;hit=()=>q.press()}}
  if(!hit)for(const q of screens)if(q.g.visible&&true&&p.distanceTo(q.g.getWorldPosition(V()))<q.w){const a=q.over(p);if(a){b=q;hit=()=>a.fn();break}}if(hit)break}
 const T1=h.ca>.7,edge=T1&&!h.old.tz;h.old.tz=T1;
 if(h.on){if(h.on.g?.visible&&pts.some(p=>h.on.close(p)))h.off=0;else if((h.off+=dt)>.08)h.on=null}
 if(!hit&&edge&&!items.some(i=>i.h==h)){const o=h.pos.clone(),d=V(0,0,-1).applyQuaternion(h.c.getWorldQuaternion(new T.Quaternion()));let t=1.3;for(const q of[...buttons,...screens])if(q.g.visible&&true){const a=q.aim(o,d);if(a<t){t=a;b=q;hit=()=>q.press()}}if(!hit)return;h.on=null}
 if(!hit||h.on)return;h.on=b;h.off=0;if(time-(b.at??-9)<.25)return;b.at=time;hit();h.src.gamepad?.hapticActuators?.[0]?.pulse?.(.7,45)}

const NOQ=new T.Quaternion();
// VR: press Y to look at a map on your left wrist
const mapCv=document.createElement('canvas');mapCv.width=750;mapCv.height=600;const mapTx=new T.CanvasTexture(mapCv);mapTx.colorSpace=T.SRGBColorSpace;const mapP=new T.Mesh(new T.PlaneGeometry(.42,.336),new T.MeshBasicMaterial({map:mapTx,fog:false,toneMapped:false}));mapP.visible=false;scene.add(mapP);let mapOn=-1,mapT=0;
function mapStep(dt,e){const h=xr()&&hands.find(h=>side(h)<0),v=h&&time<mapOn;mapP.visible=!!v;if(!v)return;if((mapT-=dt)<0){mapT=.4;drawMap(mapCv);mapTx.needsUpdate=true}mapP.position.copy(h.pos).add(V(0,.24,0));mapP.lookAt(e)}
// ---------- loop ----------
let frames=0,slow=0,acc=0,near0=false,hint='';
function tick(dt){time+=dt;U.time.value=time;blackout(dt);
 let near=99;gap=Math.max(0,gap-dt);if(scare)scareStep(dt);else if(mode=='play'){xr()?moveVR(dt):moveDesk(dt)}
 rig.updateMatrixWorld(true);let e=eye();cam.getWorldDirection(look);if(zoneAt(e.x,e.z)!=zone)zone=level.cull(e);
 if(host){const ps=players(e);for(const m of mons)if(scare?.m!=m)think(m,dt,ps)}
 for(const m of mons){const d=show(m,dt,e);if(d<near)near=d}noises=noises.filter(n=>time-n.t<.25);
 liftStep(dt,e);keyStep(dt,e);e=eye();forearms();coop(dt,e);itemStep(dt,e);mapStep(dt,e);
 for(const p of props)p.o.visible=p.q==zone&&Math.hypot(p.x-e.x,p.z-e.z)<p.r;for(const b of buttons)if(b.d||b.g.visible)b.step(dt);
 if(xr()&&started)hands.forEach(h=>h.src&&pokeStep(h,dt));
 {const x=65.6,z=112.6,on=zone==0&&Math.hypot(x-e.x,z-e.z)<18;if(!on){npc.g.visible=false;npc.fresh=true}else{const a=Math.atan2(-(e.x-x),-(e.z-z)),s=Math.sin(a),c=Math.cos(a);npc.set('me',{n:'',r:self.rgb,e:[x,1.12,z],l:[-s,0,-c],o:0,h:[-1,1].map(k=>{const q=k*.27,w=-.34;return[x+q*c+w*s,.6+Math.sin(time*1.5+k)*.01,z-q*s+w*c,0,Math.sin(a/2),0,Math.cos(a/2),.35,.35]}),a:0,w:self.wear});npc.step(dt);npc.tag.visible=false}}
 pc0.update(dt,e);if(pc0.near&&!near0)say(xr()?'Poke the keys to set your name, color or code.':touch?'Tap the keys to set your name, color or code.':'Click the keys, or press E to type.',5);near0=pc0.near;if(xr()&&pc0.near)hands.forEach((h,i)=>{if(h.src&&pc0.poke(i,h.h.tip(V())))h.src.gamepad?.hapticActuators?.[0]?.pulse?.(.5,30)});
 if(!xr()){const m=mine(),i=started&&(it=>it&&(!m||LOOT[it.k])?it:null)(aimItem(e,look)),pn=started&&!i?aimPane(e,look):-1,K=touch?'':'E: ',t=pn>=0?(touch?'Tap':'Click')+' to smash the glass':m&&!i?(m.k=='soda'?`${touch?'Use':'Click'}: drink    `:m.k=='bottle'?`${touch?'Use':'Click'}: throw    `:'')+(touch?'Grab: put it down':'E: put it down'):i?K+'pick up the '+nameOf(i):'';if(t!==hint){hint=t;$('hint').textContent=t}$('dot').hidden=!locked}
 const on=lampOn?1:0;lamp.intensity=on*4.5*(.6+.4*U.bri.value);dust.on.value=on;dust.e.value.copy(e);dust.d.value.copy(look);dust.t.value=time;
 const r=V(0,.1,0).applyQuaternion(cam.getWorldQuaternion(new T.Quaternion()));lamp.position.copy(e).add(r);const tg=lamp.position.clone().addScaledVector(look,5);lamp.target.position.distanceTo(tg)>14||xr()?lamp.target.position.copy(tg):lamp.target.position.lerp(tg,1-Math.exp(-dt*14));lamp.target.updateMatrixWorld();
 const safe=(SAFE+'E').includes(cellAt(e.x,e.z));level.update(time,U);micStep(dt,e);snd.update(e,look,near,started,dt);if(started){snd.mus?.at(null);snd.mus?.tick(scare||crashed?'none':near<11&&!safe&&mons.some(m=>m.on&&m.st==1&&m.g.visible)?'chase':safe?'lobby':zone==1?'mines':'lab')}
 if(Math.random()<dt*.05&&!safe)snd.far();
 if((acc+=dt)>.25){acc=0;level.cull(e);hud();labStatus();const b=bans()?.get(self.id);if(b&&started)crash('ban',b.why>9);if(!$('map').hidden)drawMap();if(level.feed&&zone==0&&e.distanceTo(V(75,1,115))<14)drawMap(level.feed.canvas,true)}
 sayT-=dt;if(sayT<0){$('say').style.opacity=0;panel.visible=false}else if(xr())panel.visible=true;tpan.visible=xr()&&!!ttx;post.set(near<8?1-near/8:0,time)}
let prev=performance.now(),rawDt=0;
function frame(now){if(crashed)return;const raw=Math.max(0,(now-prev)/1000);prev=now;if(raw>1)gap=2;const dt=Math.min(raw,.05)||.016;rawDt=clamp(raw,dt,.25);tick(dt);xr()?ren.render(scene,cam):post.render();
 if(!xr()&&!document.hidden){slow+=raw;if(++frames==50){if(slow/50>.024&&ratio>.55){ratio*=.8;size()}slow=frames=0}}}
if(!store('s9bri')){U.bri.value=1.45;$('bri').value=1.4}
booted=true;labels();dress();$('load').remove();begin();$('start').hidden=false;ren.setAnimationLoop(frame);
net.onKick=()=>crash();
net.init(()=>{who();if(net.room&&!ready&&!busy&&!trip)setTimeout(()=>{if(trip)return;ready=1;online();who()},2500);if(!net.room)ready=0});setInterval(()=>{if(!$('menu').hidden)who()},2000);
(async()=>{try{const u=await window.claude?.use?.('user');if(u&&await u.canEdit())becomeOwner()}catch(e){}})();
(async()=>{if(!navigator.xr)return;try{if(await navigator.xr.isSessionSupported('immersive-vr'))autoVR()}catch(e){}})();
window.feral={bleed,stain,blood,punch,bag,doors,panes,pads,nav,openDoor,breakPane,cashIn,think,get dark(){return dark},set dark(v){quiet=v?0:1e9},get wet(){return inWater},T,ren,scene,cam,rig,P,vel,key,hands,mons,items,take,drop,dropAll,useItem,grabKey,aimItem,KEYS,self,buttons,screens,pals,net,level,U,eye,tick,place,play,begin,snd,mods,post,moveVR,npc,joinCode,coneNear,drawMap,mine,say,BUY,get started(){return started},get scare(){return scare},get zone(){return zone},get host(){return host},get time(){return time},get staff(){return staff},get crashed(){return crashed},set lamp(v){lampOn=v},stop(){ren.setAnimationLoop(null)},draw(){post.render()}};
