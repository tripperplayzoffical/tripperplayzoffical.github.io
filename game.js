import * as T from 'three';
import {buildLevel,MAP,ZONES,zoneAt,SAFE,cellAt,COLS,ROWS,C,H,ROOMS} from './level.js';
import {makeMaterials,U} from './materials.js';
import {makeCreature,makeHand,makeForearm,makeApe} from './creatures.js';
import {Sound} from './sound.js';
import {makePost} from './post.js';
import {Computer,rgb} from './computer.js';
import {Net,Friend,pack} from './coop.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {Mine,ORES,SIZES,PICKS,BAGS} from './mine.js';
import {Gore} from './gore.js';
import {Sandbox,APE,HOME as SHOME,AI,SIZES as SBIG} from './sandbox.js';
import {Portal} from './loader.js';
import {Toys,shelfItem,launcher,cannon,jungle} from './staff.js';
import {makeApeOG} from './creatures.js';
import {Button,Screen,machine,metilaMark,makePick,stand,text,ITEMS,PETS,mat,wearing,allowed,makeHammer,boombox} from './things.js';

const $=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=T.MathUtils.clamp,rnd=n=>Math.random()*n;
const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const step=(t,f)=>{$('lt').textContent=t;$('lb').style.width=f+'%';return new Promise(r=>setTimeout(r,20))};

let staff=false,booted=false;const GOLD=new T.Color(1.9,1.25,.3);
// ---------- renderer ----------
const ren=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.2;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
ren.xr.enabled=true;ren.xr.setReferenceSpaceType('local');ren.xr.setFoveation?.(1);
document.body.prepend(ren.domElement);
const scene=new T.Scene();scene.background=new T.Color(0x0b1012);scene.fog=new T.FogExp2(0x10171a,.024);
const cam=new T.PerspectiveCamera(74,innerWidth/innerHeight,.04,70),rig=new T.Group();rig.add(cam);scene.add(rig);
let ratio=Math.min(devicePixelRatio,1.5);

await step('Growing mould on the walls…',12);const mats=makeMaterials();
await step('Baking the lights…',40);const level=buildLevel(scene,mats);
await step('Waking them up…',58);
// lvl: what it takes to play as them in BTM. eye, speed, reach: how they feel to play
const mons=[
 {kind:'orderly',name:'The Orderly',walk:1.4,run:4.7,h:2.3,first:12,home:[4,2],lvl:0,eye:1.95,boost:1.12,reach:1.4},
 {kind:'foreman',name:'The Foreman',walk:1.3,run:2.25,h:2,first:45,home:[58,14],lvl:20,eye:1.75,boost:1.05,reach:1.9,say:'Heavy footsteps. The Foreman is walking to you.'},
 {kind:'hush',name:'Hush',walk:1.7,run:5.7,h:1,first:20,home:[24,48],lvl:40,eye:.95,boost:1.22,reach:1.4},
 {kind:'pip',name:'Pip',walk:2,run:4.6,h:.6,first:20,home:[47,43],lvl:60,eye:.62,boost:1.18,reach:1.3},
 {kind:'subject',name:'Subject 9',walk:2.2,run:6.6,h:1.5,first:80,home:[62,12],lvl:80,eye:1.35,boost:1.3,reach:1.6,say:'Subject 9 is loose. Do not look away from it.'},
 {kind:'test',name:'Test Pattern',walk:0,run:0,h:1.9,first:120,home:[21,3],lvl:100,eye:1.75,boost:1.12,reach:1.5,say:'Screens are flickering. Do not stand still.'}];
// extra monsters that only exist in BTM
const KINDS=[...mons,{kind:'drift',name:'The Drifter',lvl:120,eye:1.9,boost:1.25,reach:1.6},{kind:'half',name:'Halfway',lvl:140,eye:.6,boost:1.3,reach:1.4},{kind:'twin',name:'Two-Face',lvl:160,eye:1.9,boost:1.2,reach:1.7}];
for(const m of mons){m.c=makeCreature(m.kind);m.g=m.c.group;scene.add(m.g);await step('Waking '+m.name+'…',62+mons.indexOf(m)*5)}
const hands=[-1,1].map((s,i)=>{const h=makeHand({fur:0xb0aaa4});h.group.scale.set(-s*1.15,1.15,1.15);const f=makeForearm({fur:0xb0aaa4});scene.add(h.group,f);
 const c=ren.xr.getController(i);rig.add(c);const o={s,h,f,c,src:null,ca:.2,cb:.2,pos:V(),last:V(),touch:false,curl:.25,old:{}};
 c.addEventListener('connected',e=>o.src=e.data);c.addEventListener('disconnected',()=>o.src=null);return o});
await step('Turning off the power…',94);
const pals=[new Friend(scene)],net=new Net();
const post=makePost(ren,scene,cam),snd=new Sound();
function size(){cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?88:74;cam.updateProjectionMatrix();if(ren.xr.isPresenting)return;ren.setPixelRatio(ratio);ren.setSize(innerWidth,innerHeight);post.size(innerWidth,innerHeight,ratio)}
addEventListener('resize',size);size();

// ---------- who you are ----------
const saved=/^([0-9])([0-9])([0-9])$/.exec(store('s9rgb')||''),self={name:(store('s9name')||'APE '+(10+rnd(89)|0)).toUpperCase().replace(/[^A-Z0-9 ]/g,'').slice(0,12),rgb:saved?saved.slice(1).map(Number):[5,3,2],coins:0,metila:0,xp:0,own:[],wear:[-1,-1,-1],pets:[],pet:-1,mon:0,off:false,picks:[],pick:-1,packs:[],pack:-1,bag:{},stash:{},friends:[],id:''};
// a light check that spots a hand-edited save
const sig=t=>{let h=2166136261;for(const c of 's9~'+t)h=Math.imul(h^c.charCodeAt(0),16777619);return(h>>>0).toString(36)};let tampered=false;
let fresh=false;{let d={};let had=store('s9save');const spare=store('s9save2');if(spare&&(had===null||!/"g":"/.test(had)))had=spare;fresh=had===null;try{d=JSON.parse(had||'{"coins":1000,"metila":10}')||{};if(d.g){const g=d.g;delete d.g;if(sig(JSON.stringify(d))!==g){tampered=true;d={own:d.own,wear:d.wear,friends:d.friends,id:d.id}}}}catch(e){d={}}const n=(v,b)=>Number.isFinite(v)?clamp(Math.floor(v),0,b):0;self.coins=n(d.coins,1e24);self.xp=n(d.xp,1e9);self.own=Array.isArray(d.own)?d.own.filter(i=>ITEMS[i]):[];self.wear=[0,1,2].map(s=>self.own.includes(d.wear?.[s])&&ITEMS[d.wear[s]].s==s?d.wear[s]:-1);self.mon=n(d.mon,8);self.metila=n(d.metila,1e24);self.off=!!d.off;const li=(a,m)=>Array.isArray(a)?[...new Set(a.filter(i=>Number.isInteger(i)&&i>=0&&i<m))]:[];self.pets=li(d.pets,PETS.length);self.picks=li(d.picks,4);self.packs=li(d.packs,2);self.pet=self.pets.includes(d.pet)?d.pet:-1;self.pick=self.picks.includes(d.pick)?d.pick:-1;self.pack=self.packs.includes(d.pack)?d.pack:-1;for(const k in ORES)if(Array.isArray(d.bag?.[k]))self.bag[k]=[0,1,2].map(i=>n(d.bag[k][i],1000));for(const k in ORES)if(Array.isArray(d.stash?.[k]))self.stash[k]=[0,1,2].map(i=>n(d.stash[k][i],1e9));self.friends=Array.isArray(d.friends)?d.friends.filter(f=>f&&typeof f.i=='string').slice(0,60).map(f=>({i:f.i.slice(0,24),n:String(f.n||'').slice(0,14)})):[];self.id=typeof d.id=='string'&&d.id?d.id.slice(0,24):Math.random().toString(36).slice(2,10)+Math.random().toString(36).slice(2,8);
 // things made for certain players: theirs from the start, nobody else's
 ITEMS.forEach((it,i)=>{if(!it.only)return;const a=allowed(i,self.id),h=self.own.includes(i);if(a&&!h){self.own.push(i);self.gift=it.n}if(!a){self.own=self.own.filter(q=>q!=i);if(self.wear[it.s]==i)self.wear[it.s]=-1}})}
const save=()=>{const o={};for(const k of['coins','metila','xp','own','wear','pets','pet','mon','off','picks','pick','packs','pack','bag','stash','friends','id'])o[k]=self[k];o.g=sig(JSON.stringify(o));const t=JSON.stringify(o);store('s9save',t);store('s9save2',t)};const pid=i=>{const t=String(i||'').toUpperCase().replace(/[^A-Z0-9]/g,'').padEnd(8,'0');return t.slice(0,4)+'-'+t.slice(4,8)};const fmt=n=>{for(const[v,w]of[[1e21,'sextillion'],[1e18,'quintillion'],[1e15,'quadrillion'],[1e12,'trillion']])if(n>=v)return(Math.round(n/v*100)/100).toLocaleString('en-US')+' '+w;return Math.round(n).toLocaleString('en-US')};
// staff, by player ID (S/5 and O/0 look alike on the board, so they count as the same). Kicking still needs the owner code
const plain=t=>t.replace(/S/g,'5').replace(/O/g,'0'),STAFF=['3NMY-USSR','5H04-LTTW'].map(plain),isStaff=i=>STAFF.includes(plain(pid(i))),staffPal=f=>isStaff(f.fid)||f.lv>=1e9;
// the owner never runs out: topped up past a sextillion whenever staff powers are on
const RICH=5e21,topUp=()=>{if(!staff)return;self.metila=Math.max(self.metila,RICH);self.coins=Math.max(self.coins,RICH);save()};
const need=l=>60+l*6,levelOf=xp=>{let l=0;while(xp>=need(l)){xp-=need(l);l++}return{l,xp,of:need(l)}};const lvl=()=>staff?1e9:levelOf(self.xp).l;
const HIDE={drift:[4,5,5],half:[7,5,4],twin:[6,5,4],orderly:[7,6,5],foreman:[8,7,4],hush:[6,4,4],pip:[8,6,6],test:[2,2,3],subject:[1,1,1]};let dressed='';
function dress(){const mk=booted&&look3()?KIND().kind:0,c=rgb(mk?HIDE[mk]:self.rgb),furry=!mk||mk=='subject';for(const h of hands)for(const o of[h.h.group,h.f]){let n=0;o.traverse(m=>{if(m.isSkinnedMesh){if(n++)m.visible=furry&&(!lite||n%2)}})}dressed=mk;if(!mk&&booted&&mods.gold)c.copy(GOLD);for(const h of hands)for(const o of[h.h.group,h.f])o.traverse(m=>{if(m.isSkinnedMesh)m.material.color.copy(c)});for(const h of hands)wearing(h.h.group,mk?[]:[booted?worn()[2]:self.wear[2]]);store('s9rgb',self.rgb.join(''));store('s9name',self.name)}
const pc0=new Computer(scene,mats,54.6,60,self,dress,()=>{snd.click()},c=>joinCode(c),()=>friendList(),pid);

// ---------- headlamp and dust ----------
const lamp=new T.SpotLight(0xffecd0,0,30,.62,.6,.75);lamp.castShadow=true;lamp.shadow.mapSize.set(1024,1024);lamp.shadow.camera.near=.25;lamp.shadow.bias=-.0006;lamp.shadow.normalBias=.02;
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
 for(let k=0;k<2;k++){if(p.y<r){p.y=r;ground=hit=true}if(p.y>H-r){p.y=H-r;hit=true}
  for(const b of level.near(p.x,p.z)){if(b.off)continue;const x=clamp(p.x,b.x0,b.x1),y=clamp(p.y,b.y0,b.y1),z=clamp(p.z,b.z0,b.z1);let dx=p.x-x,dy=p.y-y,dz=p.z-z,d=dx*dx+dy*dy+dz*dz;
   if(d>r*r)continue;hit=true;
   if(d>1e-9){d=Math.sqrt(d);const s=(r-d)/d;p.x+=dx*s;p.y+=dy*s;p.z+=dz*s;if(dy/d>.6)ground=true}
   else{const e=[p.x-b.x0,b.x1-p.x,p.y-b.y0,b.y1-p.y,p.z-b.z0,b.z1-p.z],m=Math.min(...e),i=e.indexOf(m);p[i<2?'x':i<4?'y':'z']+=(i%2?1:-1)*(m+r);if(i==3)ground=true}}}
 if(out)out.hit=hit;return ground}
const solid=(x,z)=>{const c=cellAt(x,z);return c=='#'||c=='v'||c=='E'};
function sees(a,b){const d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(d/.3);for(let i=1;i<n;i++)if(solid(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;return true}

// ---------- state ----------
let grav=1,load=null;const vel=V(),P={yaw:0,pitch:0,eye:1.12,ground:false,stride:0,crouch:false};
let mode='menu',started=false,time=0,hard=1,scare=null,noises=[],host=true,nz=0,nr=0,tickN=0,gap=0,savedPos=null,look=V(0,0,-1),flick=1,zone=0,md=0,ride=null,rode=null,lite=false,crashed=false,warp=0;
const xr=()=>ren.xr.isPresenting,eye=()=>{if(!xr())return rig.position.clone();rig.updateMatrixWorld();return rig.localToWorld(cam.position.clone())};
const center=(c,r)=>V(c*C+C/2,0,r*C+C/2);

// VR text panel
const pc=document.createElement('canvas');pc.width=1024;pc.height=160;const ptex=new T.CanvasTexture(pc),panel=new T.Mesh(new T.PlaneGeometry(1.1,.172),new T.MeshBasicMaterial({map:ptex,transparent:true,depthTest:false,fog:false,toneMapped:false}));panel.position.set(0,-.28,-1.2);panel.renderOrder=99;panel.visible=false;cam.add(panel);
const black=new T.Mesh(new T.SphereGeometry(.3,12,8),new T.MeshBasicMaterial({color:0,side:T.BackSide,transparent:true,opacity:0,depthTest:false,fog:false}));black.renderOrder=98;cam.add(black);
let sayT=0;function say(t,s=4){$('say').textContent=t;$('say').style.opacity=1;sayT=s;const g=pc.getContext('2d');g.clearRect(0,0,1024,160);g.font='600 46px Saira,sans-serif';g.textAlign='center';g.fillStyle='#fff';g.shadowColor='#000';g.shadowBlur=12;g.fillText(t,512,95,1000);ptex.needsUpdate=true}
const tcv=document.createElement('canvas');tcv.width=768;tcv.height=128;const ttex=new T.CanvasTexture(tcv),tpan=new T.Mesh(new T.PlaneGeometry(.9,.15),new T.MeshBasicMaterial({map:ttex,transparent:true,depthTest:false,fog:false,toneMapped:false}));tpan.position.set(0,.42,-1.3);tpan.renderOrder=99;tpan.visible=false;cam.add(tpan);let ttx='';
function banner(t){if(t===ttx)return;ttx=t;$('timer').textContent=t;$('timer').hidden=!t;const g=tcv.getContext('2d');g.clearRect(0,0,768,128);g.font='600 44px Saira,sans-serif';g.textAlign='center';g.fillStyle='#fff';g.shadowColor='#000';g.shadowBlur=10;t.split('\n').forEach((l,i)=>g.fillText(l,384,48+i*54,750));ttex.needsUpdate=true}
function hud(){const g=$('mt').getContext('2d');if(!hud.m){hud.m=1;metilaMark(g,20,20,17)}$('obj').textContent=`${fmt(self.metila)} metila   ${fmt(self.coins)} coins\n${staff?'Level 1,000,000,000 (MAX)':'Level '+lvl()}${self.pack>=0?`   Bag ${bagN()}/${fmt(bagMax())}`:''}\n${ROOMS[cellAt(eye().x,eye().z)]||''}`}
function reward(m0,c,x,why){const a=levelOf(self.xp).l;self.metila+=m0;self.coins+=c;self.xp+=x;const b=levelOf(self.xp).l;save();hud();const m=KINDS.find(m=>m.lvl>a&&m.lvl<=b);if(m&&!staff)say(`Level ${b}! You unlocked ${m.name}.`,6);else if(why)say(`${why} ${[m0&&`+${fmt(m0)} metila`,c&&`+${fmt(c)} coins`,x&&`+${x} XP`].filter(Boolean).join(', ')}${b>a&&!staff?`. Level ${b}!`:''}`,4)}
function drawMap(cv=$('map'),spy=false){const g=cv.getContext('2d'),q=ZONES[spy?0:zone]||ZONES[0],s=Math.min(740/(q.x1-q.x0),560/(q.y1-q.y0)),X=x=>(x/C-q.x0)*s+(750-(q.x1-q.x0)*s)/2,Y=z=>(z/C-q.y0)*s+4,inq=p=>zoneAt(p.x,p.z)==ZONES.indexOf(q);g.fillStyle='#07100c';g.fillRect(0,0,750,600);
 for(let r=q.y0;r<q.y1;r++)for(let c=q.x0;c<q.x1;c++){const k=MAP[r][c];if(k=='#')continue;g.fillStyle=k=='v'?'#8a6d1f':SAFE.includes(k)?'#2c8a5a':k=='E'?'#d07a2a':'.DcI'.includes(k)?'#31413a':'#1f3129';g.fillRect(X(c*C),Y(r*C),s+.5,s+.5)}
 g.font=`600 ${s<12?11:13}px Saira,sans-serif`;g.textAlign='center';g.fillStyle='#dfe8e0';for(const k in level.mid)if(inq(level.mid[k])&&!'.'.includes(k))g.fillText(ROOMS[k]||'',X(level.mid[k].x),Y(level.mid[k].z)+4);
 const dot=(p,c,r)=>{g.fillStyle=c;g.beginPath();g.arc(X(p.x),Y(p.z),r,0,7);g.fill()};for(const f of pals)if(f.peer&&f.md==md&&inq(f.e)&&!(md&&!spy&&f.role&&!amMon())){dot(f.e,'#5ab8ff',6);g.fillText(f.name,X(f.e.x),Y(f.e.z)-9)}if(spy)for(const m of mons)if(m.on&&inq(m.g.position))dot(m.g.position,'#ff2a1a',6);
 const e=eye();if(inq(e)){g.save();g.translate(X(e.x),Y(e.z));g.rotate(Math.atan2(look.x,-look.z));g.fillStyle='#ff5a44';g.beginPath();g.moveTo(0,-11);g.lineTo(7,8);g.lineTo(-7,8);g.fill();g.restore()}g.fillStyle='#c9a53a';g.fillText('Green: safe.  Orange: elevators.  Yellow: vents.'+(spy?'  Red: monsters.':''),375,590);if(spy)level.feed.tex.needsUpdate=true}

// ---------- coming and going ----------
const alone=()=>!net.on||!net.others().length,myId=()=>net.on&&net.me()||'me';
function place(p,yaw=0){P.yaw=yaw;P.pitch=0;vel.set(0,0,0);hist.length=0;rig.rotation.y=yaw;rig.position.set(p.x,P.eye,p.z);if(xr())rig.position.sub(cam.position.clone().setY(0).applyAxisAngle(V(0,1,0),yaw));warp++;rig.updateMatrixWorld(true);zone=level.cull(eye());for(const h of hands){h.touch=false;h.pos.copy(rig.position)}}
const goHome=()=>md==2?place(V(SHOME[0],0,SHOME[1]),Math.PI/2):place(md?V(71.5*C,0,40.4*C):center(16,21).add(V(0,0,.8)));
function respawn(){if(host&&alone())resetMons();else if(scare){const m=scare.m;m.g.position.y=0;if(savedPos)m.g.position.copy(savedPos)}savedPos=scare=null;goHome();fade(0)}
function resetMons(){for(const m of mons){m.on=false;m.g.visible=false;m.state='patrol';m.path=[];m.goal=null;m.alert=0;m.wait=m.first;m.g.rotation.y=Math.PI;m.sp=0;m.shown=false;m.st=0;m.g.position.y=0}}
let ready=0;
// Live play connects a moment after the game starts: join a running lab, or open yours to friends
function online(){if(crashed||!friends||net.on||!net.room||!ready)return;if(net.others().length>=CAP){say('This lab is full (20 players).',5);pc0.tell('That lab is full.');note=time+5;if(net.code)joinCode('');else joinCode('OPEN2');return}const b=net.best();net.start();if(b&&!b.me){host=false;resetMons();adopt(b.h);say('You joined your friend.',5)}else{net.claim();host=true}}
let trip=0,busy=false;async function joinCode(code){if(busy)return;if(window.claude?.owner&&code.length>=10){pc0.tell('Checking...');note=time+4;if(await window.claude.owner(code)){pc0.code='';staff=true;topUp();level.staffDoor.set(false);labels();paintStaff();hud();pc0.tell('Welcome, owner. Staff room unlocked.');note=time+5;return}}if(!net.base){pc0.tell('Could not connect. Check your internet.');return}
 if(net.on&&code===net.code){pc0.tell('You are already in this lab.');note=time+3;return}busy=true;pc0.tell('Joining...');friends=true;$('friends').setAttribute('aria-pressed',true);ready=0;const id=++trip;
 try{await net.go(code,x=>{if(x=='lost'){say('Lost that code. You are back in the open lab.',5);ready=1;online()}who()})}catch(e){busy=false;ready=1;pc0.tell('Could not join. Try again.');note=time+5;online();return}
 for(const f of pals)if(f.peer){f.petO?.gone();f.free()}host=true;resetMons();setTimeout(()=>{busy=false;if(id==trip){ready=1;online();if(net.on&&host)say(code?'Lab '+code+' is open. Tell your friends the code.':'You are in the open lab.',5)}},2500)}
let note=0;function labStatus(){if(busy||time<note)return;const n=net.others().length+1;pc0.tell(!net.base?'Could not connect. Check your internet.':!net.on?'Not connected yet.':(net.code?'In lab '+net.code:'In the open lab')+`: ${n} ${n==1?'player':'players'}`)}
function begin(){net.leave();host=true;noises=[];scare=savedPos=ride=null;setMode(0,true);resetMons();mode='play';goHome();fade(0);$('menu').hidden=true;$('bar').hidden=xr()||!started;$('hud').hidden=false;$('touch').hidden=!touch||xr();hud();online()}
function play(){started=true;$('start').hidden=true;$('bar').hidden=xr();snd.start();say('This is the lobby. Nothing can hurt you here.',5);if(self.gift){const n=self.gift;self.gift='';save();setTimeout(()=>say(`You own the ${n}! Put it on at the wardrobe.`,8),5500)}}
function pause(){if(mode!='play'||xr()||!started)return;mode='pause';pc0.typing=false;$('bar').hidden=true;$('menu').hidden=false;who();$('blurb').textContent='Friends keep playing while you are in here.'}
function resume(){mode='play';$('bar').hidden=xr();$('menu').hidden=true}
function fade(v){$('fade').style.opacity=v;black.material.opacity=v}
function noise(p,r){noises.push({p:p.clone(),r,t:time});nz++;nr=r}

let friends=true;function who(){const ok=!!net.room;$('co').hidden=!ok;$('who').hidden=!ok&&!window.claude?.use;if(!ok){$('who').textContent='Could not connect to other players, so this is a solo game. Check your internet, then reload.';return}const p=net.others().length;$('who').textContent=!friends?'Solo game.':p?`${p} ${p==1?'friend is':'friends are'} in your lab now${net.code?' (code '+net.code+')':''}.`:'No friends here yet. They join by opening this same page.'}
// Kicked: the game stops here. Everything you own is already saved, so rejoining puts you straight back.
function crash(){if(crashed)return;crashed=true;save();net.leave();for(const f of pals)if(f.peer){f.petO?.gone();f.free()}try{ren.xr.getSession()?.end()}catch(e){}document.exitPointerLock?.();snd.crash();$('crash').hidden=false;$('hud').hidden=$('bar').hidden=$('touch').hidden=true}
$('rejoin').onclick=()=>{crashed=false;$('crash').hidden=true;started=true;snd.start();begin();say('Welcome back. Everything was saved.',5)};

// ---------- input ----------
const key={},touch=matchMedia('(pointer:coarse)').matches;
const lock=()=>{try{const p=ren.domElement.requestPointerLock?.();p?.catch?.(()=>{})}catch(e){}};
let locked=false;document.addEventListener('pointerlockchange',()=>{const l=!!document.pointerLockElement;if(locked&&!l)pause();locked=l});
addEventListener('keydown',e=>{if(e.target.matches?.('input,button,summary')&&mode!='play')return;if(mode=='play'&&pc0.typing){if(e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();if(e.key=='Escape'){pc0.typing=false;pc0.draw()}else pc0.type(e);return}key[e.code]=true;if(mode!='play')return;if(!started)return;if(grab&&/^Digit[1-4]$/.test(e.code)&&!e.repeat){ripKey(+e.code[5]-1);return}if(e.code=='KeyQ'&&!e.repeat)shift();if(e.code=='KeyE'&&!e.repeat&&!pc0.near&&!e.ctrlKey){useKey();return}if(e.code=='KeyE'&&!e.repeat&&pc0.near){pc0.typing=true;for(const k in key)key[k]=false;pc0.draw();return}if(['Space','Tab','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();if(e.repeat)return;
 if(e.code=='KeyF')toggleLamp();if(e.code=='KeyM'||e.code=='Tab'){drawMap();$('map').hidden=!$('map').hidden}if(e.code=='Escape'&&!locked)pause()});
addEventListener('keyup',e=>key[e.code]=false);addEventListener('blur',()=>{for(const k in key)key[k]=false});
const turn=(x,y)=>{P.yaw-=x*.0023;P.pitch=clamp(P.pitch-y*.0023,-1.45,1.45)};
const stick={id:null,x:0,y:0,ox:0,oy:0};let drag=null;
const cv=ren.domElement;const ray=new T.Raycaster();function clickKey(e){if(xr())return false;const p=locked?new T.Vector2(0,0):new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(p,cam);const o=ray.ray.origin,d=ray.ray.direction,k=pc0.near&&pc0.aim(o,d);if(k){pc0.press(k.k);return true}let b=null,t=9;for(const x of buttons){const q=x.aim(o,d);if(q<t){t=q;b=x}}let sc=null;for(const x of screens){if(!x.g.visible||!x.g.parent)continue;const q=x.aim(o,d);if(q<t){t=q;sc=x}}if(sc){sc.press();return true}if(b){b.press();return true}if(tool){useTool(o,d);return locked}if(clickGrab())return true;if(md==2&&sand.click(o,d))return true;if(hamHeld){hamSwing=1;return locked}if(swingPick(o,d))return locked;return false}
addEventListener('pointerdown',()=>snd.start());addEventListener('keydown',()=>snd.start());
cv.addEventListener('pointerdown',e=>{if(mode!='play'||!started||clickKey(e))return;if(e.pointerType=='mouse'&&!locked)lock();if(e.pointerType!='mouse'&&e.clientX<innerWidth*.45&&stick.id===null)Object.assign(stick,{id:e.pointerId,ox:e.clientX,oy:e.clientY});else drag={id:e.pointerId,x:e.clientX,y:e.clientY}});
addEventListener('pointermove',e=>{if(mode!='play')return;if(locked)return turn(e.movementX,e.movementY);if(e.pointerId===stick.id){stick.x=clamp((e.clientX-stick.ox)/55,-1,1);stick.y=clamp((e.clientY-stick.oy)/55,-1,1)}else if(drag&&e.pointerId==drag.id){turn((e.clientX-drag.x)*2,(e.clientY-drag.y)*2);drag.x=e.clientX;drag.y=e.clientY}});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerId===stick.id)Object.assign(stick,{id:null,x:0,y:0});if(drag&&drag.id==e.pointerId)drag=null});
const toggleLamp=()=>{lampOn=!lampOn;snd.click()};
$('tj').onpointerdown=()=>key.Space=true;$('tj').onpointerup=()=>key.Space=false;$('tf').onclick=toggleLamp;$('tr').onclick=()=>{key.ShiftLeft=!key.ShiftLeft;$('tr').setAttribute('aria-pressed',key.ShiftLeft)};$('tm').onclick=()=>{drawMap();$('map').hidden=!$('map').hidden};
$('map').onclick=()=>$('map').hidden=true;
$('set').onclick=()=>pause();$('hop').onclick=()=>$('vr').onclick();
$('play').onclick=()=>{resume();if(!touch)lock()};
$('sound').onclick=e=>{const on=e.target.getAttribute('aria-pressed')!='true';e.target.setAttribute('aria-pressed',on);snd.mute(!on)};
for(const b of document.querySelectorAll('[data-d]'))b.onclick=()=>{hard=+b.dataset.d;document.querySelectorAll('[data-d]').forEach(o=>o.setAttribute('aria-pressed',o==b))};
$('friends').onclick=e=>{friends=!friends;e.target.setAttribute('aria-pressed',friends);if(friends)online();else if(net.on){net.leave();host=true;for(const f of pals)if(f.peer)f.free()}who()};
$('bri').oninput=e=>{U.bri.value=+e.target.value;store('s9bri',e.target.value)};{const b=store('s9bri');if(b){$('bri').value=b;U.bri.value=+b}}
$('vr').onclick=async()=>{const n={set textContent(t){$('note').textContent=$('snote').textContent=t;say(t,9)}};if(!navigator.xr){n.textContent='This is a VR game. Open it in the browser on your headset.';return}
 try{const w=window.earlyVR;window.earlyVR=null;const s=await w||await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor']});await ren.xr.setSession(s);s.addEventListener('visibilitychange',()=>snd.hold(s.visibilityState=='hidden'));for(const k of['selectstart','squeezestart'])s.addEventListener(k,()=>{if(snd.c?.state=='suspended'&&!crashed&&s.visibilityState!='hidden')snd.start()});panel.visible=true;scene.traverse(o=>{if(o.isSkinnedMesh&&o.parent.children.filter(c=>c.isSkinnedMesh).indexOf(o)%2)o.visible=false});lamp.shadow.mapSize.set(512,512);lamp.shadow.map?.dispose();lamp.shadow.map=null;lite=true;play();if(mode=='pause')resume();if(!scare)goHome();$('bar').hidden=true;$('touch').hidden=true;$('map').hidden=true;pc0.typing=false;
  s.addEventListener('end',()=>{snd.hold(false);panel.visible=false;cam.position.set(0,0,0);cam.rotation.set(0,0,0);size();$('bar').hidden=false;$('touch').hidden=!touch;if(crashed){$('bar').hidden=$('touch').hidden=true;return}P.eye=1.12;if(!scare)goHome()})}
 catch(e){if(quietVR)$('snote').textContent='Press anywhere to jump into VR.';else n.textContent=headset?'VR could not start here: '+e.message:'This is a VR game. Open this page in the browser on your headset to play.'}quietVR=false};
// Straight into VR. An installed app may do this by itself; a normal browser tab needs one press first, so the whole start screen is the button.
let quietVR=false,headset=false;const hopVR=q=>{if(crashed||xr())return;quietVR=q;$('vr').onclick()};
$('start').addEventListener('click',e=>{if(headset&&!e.target.closest('button'))hopVR(false)});
navigator.xr?.addEventListener?.('sessiongranted',()=>{const go=()=>booted?hopVR(true):setTimeout(go,200);go()});
function autoVR(){headset=true;$('snote').textContent='Press anywhere to jump into VR.';const app=window.getDigitalGoodsService!==undefined&&matchMedia('(display-mode:standalone),(display-mode:fullscreen),(display-mode:minimal-ui)').matches||matchMedia('(display-mode:standalone)').matches;if(window.earlyVR||app||navigator.userActivation?.isActive)hopVR(true)}

// ---------- player ----------
function moveDesk(dt){if(mods.fly){const s=Math.sin(P.yaw),c=Math.cos(P.yaw),x=(key.KeyD?1:0)-(key.KeyA?1:0)+stick.x,z=(key.KeyS?1:0)-(key.KeyW?1:0)+stick.y,y=(key.Space?1:0)-(key.KeyC||key.ControlLeft?1:0),k=key.ShiftLeft?14:7;vel.set((x*c+z*s)*k,y*k*.6,(z*c-x*s)*k)}
 let mx=(key.KeyD||key.ArrowRight?1:0)-(key.KeyA||key.ArrowLeft?1:0)+stick.x,mz=(key.KeyS||key.ArrowDown?1:0)-(key.KeyW||key.ArrowUp?1:0)+stick.y;if(ride||load||!started||held()){mx=mz=0}const l=Math.hypot(mx,mz);if(l>1){mx/=l;mz/=l}
 const s=Math.sin(P.yaw),c=Math.cos(P.yaw),wx=mx*c+mz*s,wz=mz*c-mx*s,p=rig.position;
 const vent=cellAt(p.x,p.z)=='v'||cellAt(p.x+wx*.75,p.z+wz*.75)=='v';P.crouch=vent||!mods.fly&&(key.KeyC||key.ControlLeft);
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
function moveVR(dt){leap-=dt;rig.updateMatrixWorld();const e=eye(),mv=V();let n=0;
 for(const h of hands){if(!h.src){h.touch=false;continue}h.c.updateMatrixWorld();const t=grip(h,e);t.sub(e).clampLength(0,1.1*h.reach).add(e);
  const q=t.clone(),o={};pushOut(q,.075,o);
  if(o.hit){if(!h.touch){const sp=t.distanceTo(h.raw||t)/dt;snd.slap(clamp(sp/6,.05,.8));noise(t,clamp(sp*2.2,1,14));h.src.gamepad?.hapticActuators?.[0]?.pulse?.(clamp(sp/6,.1,.8),40);h.last.copy(q)}
   const a=h.last.clone();pushOut(a,.07);mv.add(a.sub(t));n++;h.touch=true}else{h.touch=false;h.last.copy(t)}
  h.raw=t;h.t=t}
 const old=rig.position.clone();
 if(n&&!mods.fly){mv.divideScalar(n).clampLength(0,.5);rig.position.add(mv);vel.set(0,0,0)}else if(mods.fly){const ax=q=>{const h=hands.find(h=>h.src&&side(h)==q);return h?.src.gamepad?.axes[3]||0},dz=v=>Math.abs(v)>.15?v:0;vel.copy(look).multiplyScalar(-dz(ax(1))*(mods.speed?13:7));vel.y+=-dz(ax(-1))*5;rig.position.addScaledVector(vel,dt)}else{vel.y-=9.8*grav*dt;rig.position.addScaledVector(vel,dt)}
 let hd=eye(),b0=hd.clone();const o={};pushOut(hd,.17,o);const bh=look3()?KIND().eye-.19:.26,body=hd.clone();body.y-=bh;const g=pushOut(body,.19);hd=body.clone();hd.y+=bh;rig.position.add(hd.sub(b0));
 const real=rig.position.clone().sub(old).divideScalar(dt);if(mods.fly){hist.length=0}else if(n){hist.push(real);if(hist.length>6)hist.shift()}
 else{if(hist.length){const a=V();hist.forEach(v=>a.add(v));a.divideScalar(hist.length);if(a.length()>.9){a.multiplyScalar(1.15*(look3()?KIND().boost:1)*fast());if(mods.speed){a.x*=1.8;a.z*=1.8;a.y*=1.15}vel.copy(a.clampLength(0,mods.speed||fast()>1?14:8.5))};hist.length=0}
  else if(o.hit||g){vel.x=real.x*(g?.8:1);vel.z=real.z*(g?.8:1);vel.y=Math.min(vel.y,real.y);if(g)vel.y=Math.max(vel.y,0)}}
 rig.updateMatrixWorld();
 for(const h of hands){if(!h.src){const q=eye().add(V(h.s*.25,-.45,0).applyAxisAngle(V(0,1,0),rig.rotation.y));h.pos.copy(q);h.h.group.position.copy(q);continue}const w=grip(h,eye());if(h.touch){pushOut(w,.05)}h.pos.copy(w);h.h.group.position.copy(w);h.c.getWorldQuaternion(h.h.group.quaternion);
  const gp=h.src.gamepad,b=i=>gp?.buttons[i]?.value||0;h.ca=.12+b(0)*.88;h.cb=.12+b(1)*.88;h.h.curl(h.ca,h.cb,.1+(gp?.buttons[4]?.touched||gp?.buttons[5]?.touched?.7:0));
  if(h.src.handedness=='right'){const x=gp?.axes[2]||0;if(Math.abs(x)>.7&&!h.old.x){const p=eye(),a=-Math.sign(x)*Math.PI/4;rig.rotation.y+=a;const d=rig.position.clone().sub(p).applyAxisAngle(V(0,1,0),a);rig.position.copy(p).add(d);h.old.x=1}if(Math.abs(x)<.3)h.old.x=0;
   const f=b(4)>.5||b(5)>.5;if(f&&!h.old.f)toggleLamp();h.old.f=f}else{const y=b(5)>.5,f=b(4)>.5;if(y&&!h.old.y&&!shift())useKey();h.old.y=y;if(f&&!h.old.f&&look3())power();h.old.f=f}}}
function forearms(){const e=eye(),y=Math.atan2(-look.x,-look.z),r=V(Math.cos(y),0,-Math.sin(y));for(const h of hands){const side=xr()?(h.src?.handedness=='left'?-1:1):h.s;const big=xr()?1+(Math.max(1,h.reach||1)-1)*.6:1;if(xr())h.h.group.scale.set(-side*1.15*big,1.15*big,1.15*big);
  const sh=e.clone().addScaledVector(r,side*.2*big);sh.y-=.3*big;const w=V(0,0,.07).applyQuaternion(h.h.group.quaternion).add(h.h.group.position);h.f.position.copy(w);h.f.lookAt(sh);h.f.scale.set(big,big,big>1?Math.max(1,w.distanceTo(sh)/.36):1);{const i=side<0?0:1,gone=limbs>>i&1||limbs>>(2+i)&1;h.f.visible=h.h.group.visible=(mode=='play'||md)&&!scare&&!gone}}}

// ---------- monsters ----------
const walk=(k,v)=>!('#E'+SAFE).includes(k)&&(v||k!='v');
// 0.75 m navigation grids that know about furniture: one for big monsters, one for Pip, who fits in vents
const Q=4,NW=COLS*Q,NH=ROWS*Q,NS=C/Q,nav=[[.36,false],[.2,true]].map(([r,v])=>{const a=new Uint8Array(NW*NH);for(let z=0;z<NH;z++)for(let x=0;x<NW;x++){const X=(x+.5)*NS,Z=(z+.5)*NS;if(!walk(cellAt(X,Z),v))continue;a[z*NW+x]=level.near(X,Z).some(b=>{if(b.y0>1.9*(v?.35:1))return false;const dx=X-clamp(X,b.x0,b.x1),dz=Z-clamp(Z,b.z0,b.z1);return dx*dx+dz*dz<r*r})?0:1}return a});
const prevN=new Int32Array(NW*NH),queue=new Int32Array(NW*NH);
function free(n,x,z){let b=-1,bd=1e9;const cx=x/NS|0,cz=z/NS|0;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const X=cx+i,Z=cz+j;if(X<0||Z<0||X>=NW||Z>=NH||!n[Z*NW+X])continue;const d=((X+.5)*NS-x)**2+((Z+.5)*NS-z)**2;if(d<bd){bd=d;b=Z*NW+X}}return b}
function straight(n,ax,az,bx,bz){const k=Math.ceil(Math.hypot(bx-ax,bz-az)/.2);for(let i=1;i<=k;i++)if(!n[((az+(bz-az)*i/k)/NS|0)*NW+((ax+(bx-ax)*i/k)/NS|0)])return false;return true}
function route(from,to,small){const n=nav[small?1:0],s=free(n,from.x,from.z);if(s<0)return[];const tx=to.x/NS|0,tz=to.z/NS|0;prevN.fill(-2);prevN[s]=-1;queue[0]=s;let h=0,t=1,best=s,bd=1e9;
 while(h<t){const c=queue[h++],x=c%NW,z=c/NW|0,d=(x-tx)**2+(z-tz)**2;if(d<bd){bd=d;best=c;if(!d)break}
  for(let k=0;k<8;k++){const i=[1,-1,0,0,1,1,-1,-1][k],j=[0,0,1,-1,1,-1,1,-1][k],m=c+i+j*NW;if(!n[m]||prevN[m]!=-2||(k>3&&!(n[c+i]&&n[c+j*NW])))continue;prevN[m]=c;queue[t++]=m}}
 const o=[];for(let c=best;c>=0&&c!=s;c=prevN[c])o.push(V((c%NW+.5)*NS,0,((c/NW|0)+.5)*NS));return o.reverse()}
function trim(m,p,small){const n=nav[small?1:0];let k=0;for(let i=1;i<Math.min(m.length,14);i++)if(straight(n,p.x,p.z,m[i].x,m[i].z))k=i;if(k)m.splice(0,k)}
const cellsOf=ZONES.map(()=>[]);MAP.forEach((r,j)=>[...r].forEach((k,i)=>{if(!('#vED'+SAFE).includes(k)){const p=center(i,j),q=zoneAt(p.x,p.z);if(q>=0&&nav[0][((p.z/NS)|0)*NW+((p.x/NS)|0)])cellsOf[q].push(p)}}));
const anyCell=q=>cellsOf[q][rnd(cellsOf[q].length)|0].clone();
function players(e){const L=md?[]:[{e,look,lamp:lampOn,vr:xr(),out:!!scare||!started}];if(net.on)for(const f of pals)if(f.peer&&!f.md)L.push({e:f.e,look:f.look,lamp:f.lamp,vr:f.vr,out:f.caught});for(const p of L){const z=cellAt(p.e.x,p.e.z);p.home=(SAFE+'E').includes(z)||p.out;p.vent=z=='v';p.z=zoneAt(p.e.x,p.e.z)}return L}
// Thinking: runs only on the host, against every player
function think(m,dt,ps){const p=m.g.position,all=ps,mz=zoneAt(...(m.on?[p.x,p.z]:[m.home[0]*C+1,m.home[1]*C+1]));ps=ps.filter(q=>q.z==mz);const D=q=>Math.hypot(q.e.x-p.x,q.e.z-p.z);
 if(!m.on){const h=center(...m.home);if(ps.some(q=>!q.home))m.wait-=dt;if(m.wait<=0&&ps.every(q=>h.distanceTo(q.e)>9)){m.on=true;p.copy(h);m.path=[];m.state='patrol'}return}
 if(!ps.length){m.sp=0;m.st=0;return}
 const open=ps.filter(q=>!q.home&&!(q.vent&&m.kind!='pip')).sort((a,b)=>D(a)-D(b)),facing=V(Math.sin(m.g.rotation.y),0,Math.cos(m.g.rotation.y)),head=V(p.x,m.h,p.z);
 let t=open[0]||[...ps].sort((a,b)=>D(a)-D(b))[0];
 const spot=m.kind=='orderly'&&open.find(q=>{const d=D(q);return d<(q.lamp?19:9)&&sees(head,q.e)&&(((q.e.x-p.x)*facing.x+(q.e.z-p.z)*facing.z)/d>.25||d<2.5)});if(spot)t=spot;
 const e=t.e,flat=V(e.x-p.x,0,e.z-p.z),d=flat.length()||.01,clear=sees(head,e),hid=!open.length;let heard=null;for(const n of noises)if(time-n.t<.2&&n.p.distanceTo(p)<n.r*(m.kind=='hush'?1.7:.8)&&(!heard||n.p.distanceTo(p)<heard.p.distanceTo(p)))heard=n;
 let sp=m.walk,tgt=null,frozen=false;const hunt=(a)=>{m.state='chase';m.alert=a;m.seen=e.clone()};
 if(m.kind=='orderly'){if(spot)hunt(5);else if(heard&&m.state!='chase'){m.state='search';m.alert=8;m.seen=heard.p.clone()}}
 if(m.kind=='hush'&&heard){m.state='chase';m.alert=4;m.seen=heard.p.clone()}
 if(m.kind=='subject'){frozen=ps.some(q=>{if(q.out)return false;const to=V(p.x-q.e.x,m.h*.6-q.e.y,p.z-q.e.z),l=to.length();return l<24&&to.dot(q.look)/l>(q.vr?.62:.72)&&sees(head,q.e)});if(!hid&&d<22)hunt(6)}
 if(m.kind=='foreman'&&!hid)hunt(1);
 if(m.kind=='pip'){m.flee=(m.flee||0)-dt;if(ps.some(q=>{if(!q.lamp||q.out)return false;const l=V(p.x-q.e.x,.4-q.e.y,p.z-q.e.z),n=l.length();return n<10&&l.dot(q.look)/n>.9&&sees(head,q.e)}))m.flee=2.5;if(m.flee>0){m.state='flee';m.alert=1;const q=V(p.x-flat.x/d*7,0,p.z-flat.z/d*7);m.seen=solid(q.x,q.z)?center(...m.home):q}else if(d<20&&!hid)hunt(3)}
 if(m.kind=='test')return blink(m,dt,e,d,hid,clear,mz);
 m.alert-=dt;if(m.alert<=0&&m.state!='patrol'){m.state='patrol';m.goal=null}
 if(m.state=='chase'||m.state=='flee'){sp=m.run*hard;tgt=m.seen}else if(m.state=='search'){sp=(m.walk+m.run)/2;tgt=m.seen}
 else{if(!m.goal||p.distanceTo(m.goal)<1.6){let g;for(let i=0;i<20;i++){g=anyCell(mz);const q=g.distanceTo(e);if(q<24&&q>4)break}m.goal=g}tgt=m.goal}
 if(frozen)sp=0;const pip=m.kind=='pip';
 m.re=(m.re||0)-dt;if(m.re<=0||!m.path){m.re=.4+rnd(.2);m.path=route(p,tgt,pip);trim(m.path,p,pip);if(!m.path.length&&m.state=='patrol')m.goal=null}
 let next=m.path[0];if(next&&Math.hypot(next.x-p.x,next.z-p.z)<.35){m.path.shift();next=m.path[0]}
 if(m.state=='chase'&&clear&&d<4.5&&!hid&&m.kind!='hush'&&straight(nav[pip?1:0],p.x,p.z,e.x,e.z))next=e;if(!next&&m.state!='patrol'&&!hid&&!solid(tgt.x,tgt.z))next=tgt;
 let go=0;if(next){const dx=next.x-p.x,dz=next.z-p.z,l=Math.hypot(dx,dz);if(l>.25&&sp){let a=Math.atan2(dx,dz)-m.g.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));m.g.rotation.y+=clamp(a,-dt*7,dt*7);go=sp*Math.max(.15,Math.cos(a));m.sp+=(go-m.sp)*Math.min(1,dt*6);p.x+=dx/l*m.sp*dt;p.z+=dz/l*m.sp*dt}
  else if(m.kind=='orderly'&&m.state!='chase')m.g.rotation.y+=Math.sin(time*.9)*dt}
 if(!go)m.sp=frozen?0:m.sp*.9;
 const b=V(p.x,.55,p.z);pushOut(b,pip?.18:.33);p.x=b.x;p.z=b.z;
 if(!frozen&&next&&sp){m.lp??=p.clone();m.stuck=(m.stuck||0)+dt;if(p.distanceTo(m.lp)>.4){m.lp.copy(p);m.stuck=0}else if(m.stuck>1.6&&m.path[0]){p.copy(m.path[0]);m.stuck=0;m.goal=null}}else m.stuck=0;
 m.frozen=frozen;m.st=m.state=='chase'?1:m.state=='flee'?2:0}
// Showing: runs for every player, including the check for being caught, so lag never grabs you unfairly
function show(m,dt,e){const p=m.g.position,i=mons.indexOf(m),mine=scare?.m==m;
 if(!m.on){if(mine)return 99;m.shown=false;p.set((11+i*2)*C,0,30.5*C);const near=!md&&zone==0&&e.z>24.5*C&&e.x<23*C;m.g.visible=near&&!scare;if(near){const w=Math.atan2(e.x-p.x,e.z-p.z);m.g.rotation.y+=clamp(Math.atan2(Math.sin(w-m.g.rotation.y),Math.cos(w-m.g.rotation.y)),-dt,dt);m.c.animate(0,0,time+i*3,.3,false,e)}return 99}
 if(!host&&m.net&&!mine){const n=m.net,l=Math.hypot(n.x-p.x,n.z-p.z),k=!m.shown||l>3||(m.kind=='test'&&l>.05)?1:1-Math.exp(-dt*11);p.x+=(n.x-p.x)*k;p.z+=(n.z-p.z)*k;p.y=0;const a=n.r-m.g.rotation.y;m.g.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*k;m.sp=n.s;m.st=n.st;m.frozen=n.f}
 if(md||zoneAt(p.x,p.z)!=zone){if(!mine){m.g.visible=false;m.shown=m.shown||false}return 99}
 if(!m.shown){m.shown=true;m.since=0;m.last=p.clone();if(m.say)say(m.say,5);snd.far()}
 if(mine)return 99;m.g.visible=!scare&&p.distanceTo(e)<70;const d=Math.hypot(e.x-p.x,e.z-p.z);
 if(m.st!=m.ost){if(m.st==1&&d<26){snd.roar(p,m.kind)}if(m.st==2)snd.voice(p,'pip');m.ost=m.st}
 if(m.kind=='test'){m.since+=dt;if(p.distanceTo(m.last)>.3){m.since=0;m.last.copy(p);snd.zap(p);if(d<14)flick=.1}}
 const o=m.phase||0;m.phase=o+m.sp*dt*(m.kind=='orderly'?.62:m.kind=='hush'?.9:.7);if(Math.floor(m.phase*2)!=Math.floor(o*2)&&d<20)snd.step(p,m.kind,m.sp);
 m.c.animate(m.phase,m.sp,time,m.kind=='test'?(d<8?1:.5):m.st==1?1:0,m.frozen,e);
 m.gr=(m.gr||rnd(4))-dt;if(m.gr<0){m.gr=3+rnd(5);if(d<16&&!m.frozen&&m.kind!='test')snd.voice(p,m.kind)}
 const z=cellAt(e.x,e.z),hid=(SAFE+'E').includes(z)||!started||(z=='v'&&m.kind!='pip');if(!scare&&!hid&&!m.frozen&&Math.abs(e.y-1)<1.2&&d<(m.kind=='test'?1.95:1.15)&&(m.kind!='test'||m.since>1.1)&&sees(V(p.x,m.h,p.z),e))caught(m,e);
 return d}
// Test Pattern never walks: it jumps along the route, then grabs you if you stay put
function blink(m,dt,e,d,hid,clear,mz){const p=m.g.position;m.bt=(m.bt??3)-dt;m.sp=0;m.st=1;m.g.rotation.y=Math.atan2(e.x-p.x,e.z-p.z);
 if(m.bt<=0){m.bt=(2.6+rnd(1.6))/hard;if(hid||d>34){p.copy(anyCell(mz))}else{const r=route(p,e),n=d<9&&clear?null:r[Math.min(r.length-1,11)];if(n)p.copy(n);else{const v=V(p.x-e.x,0,p.z-e.z).setLength(1.6).add(e);const b=V(v.x,.55,v.z);pushOut(b,.3);if(!solid(b.x,b.z)&&!SAFE.includes(cellAt(b.x,b.z)))p.set(b.x,0,b.z)}}}}
function caught(m,e){scare={m,t:0};savedPos=m.g.position.clone();snd.jumpscare();snd.roar(null,m.kind);const f=look.clone().setY(0).normalize();m.g.rotation.y=Math.atan2(-f.x,-f.z);m.dir=f;for(const o of mons)if(o!=m)o.g.visible=false;m.g.visible=true;$('map').hidden=true}
function scareStep(dt){scare.t+=dt;const m=scare.m,t=scare.t,e=eye();m.c.animate(0,0,time,2,false,e);m.g.updateMatrixWorld(true);const h=m.c.headPos(V()),want=e.clone().addScaledVector(m.dir,.95-.45*Math.min(1,t*4));want.y-=.02;m.g.position.add(want.sub(h));
 if(!calm){m.g.position.x+=(Math.random()-.5)*.03;m.g.position.y+=(Math.random()-.5)*.03}if(!xr()){P.pitch*=.8;cam.rotation.set(P.pitch+(calm?0:(Math.random()-.5)*.05),0,calm?0:(Math.random()-.5)*.08)}
 fade(clamp((t-1.1)*4,0,1));if(t>2.6){m.g.position.y=0;{respawn();lampOn=true;say(`${m.name} got you.`,4)}}}

// ---------- BTM: be the monster ----------
const ROUND=600,VOTE=60,VOTE2=20,HOLD=6,CAP=20,MAPS=[['THE BACKROOMS',4],['THE LAB',0],['THE SCHOOL',5],['THE SHOP',6]],MODES=[['ONE MONSTER','One hunts, the rest hide'],['TWO MONSTERS','Two hunt together (3+ players)'],['SHAPESHIFTER','Y turns the monster into an ape and back'],['INFECTION','Killed players join the hunt']];
// ph: 0 waiting for players, 1 map vote, 2 mode vote, 3 round
let B={ph:0,t:0,map:0,mode:0,n:0,inf:[],pl:[],win:0},seen=-1,infN=-1,infBy='',deadN=-1,inRound=false,shifted=false,limbs=0,vote=null,vote2=null,ripN=null,ripS=0,grab=null,pull=null,heldBy=null,heldT=0,freeT=0,paid={};
function amMon(){return md==2?sand.kind>=0:md==1&&B.ph==3&&seen==B.n&&(B.inf.includes(myId())||infN==B.n)}
const look3=()=>amMon()&&!shifted,canGrab=()=>look3()&&(md==2||inRound&&B.t<=ROUND-HOLD),held=()=>md==1&&amMon()&&B.t>ROUND-HOLD||!!heldBy,btmRole=f=>f.md==2&&f.sk>=0||f.md==1&&B.ph==3&&(B.inf.includes(f.peer)||f.infN==B.n),btmLive=f=>f.md==2&&f.sk<0||f.md==1&&B.ph==3&&B.pl.includes(f.peer)&&!btmRole(f)&&f.dead!=B.n;
function setMode(x,quiet){if(md==2&&x!=2)sand.leave();md=x;boost=0;seen=infN=deadN=-1;inRound=shifted=false;limbs=0;vote=vote2=grab=heldBy=null;level.btmDoors.forEach(d=>d.set(x==1));for(const m of mons)m.shown=false;banner('');dress();if(!quiet){goHome();snd.ding();say(x==2?'Sandbox. Pick a monster on the wall screen and spawn it.':x?'Pick a monster, then vote for a map.':'Back in the normal lab.',5)}}
const tally=(k,n,L)=>{const c=Array(n).fill(0);for(const v of L)if(Array.isArray(v)&&v[0]==B.n&&v[1]>=0&&v[1]<n)c[v[1]|0]++;return c},voters=k=>[k=='vt'?vote:vote2,...pals.filter(f=>f.peer&&f.md==1).map(f=>f[k])],winner=c=>{const m=Math.max(...c),w=c.map((v,i)=>v==m?i:-1).filter(i=>i>=0);return w[rnd(w.length)|0]};
function hostBTM(dt){const L=[];if(md==1)L.push({id:myId(),inf:infN==B.n,dead:deadN==B.n,off:self.off});for(const f of pals)if(f.peer&&f.md==1)L.push({id:f.peer,inf:f.infN==B.n,dead:f.dead==B.n,off:f.off});
 if(L.length<2){if(B.ph==3)B.win=0;B.ph=0;B.t=0;B.inf=[];B.pl=[];return}
 if(!B.ph){B.ph=1;B.t=VOTE;B.win=0}
 B.t-=dt;const all=k=>voters(k).filter(v=>Array.isArray(v)&&v[0]==B.n).length>=L.length;
 if(B.ph==1){if(all('vt'))B.t=Math.min(B.t,4);if(B.t<=0){B.map=winner(tally('vt',4,voters('vt')));B.ph=2;B.t=VOTE2}return}
 if(B.ph==2){if(all('vm'))B.t=Math.min(B.t,4);if(B.t<=0){B.mode=winner(tally('vm',4,voters('vm')));if(B.mode==1&&L.length<3)B.mode=0;const ok=L.filter(h=>!h.off),P0=(ok.length?ok:[...L]).sort(()=>Math.random()-.5);B.n++;B.pl=L.map(h=>h.id);B.inf=P0.slice(0,B.mode==1?2:1).map(h=>h.id);B.win=0;B.ph=3;B.t=ROUND}return}
 for(const h of L)if(h.inf&&B.mode==3&&!B.inf.includes(h.id))B.inf.push(h.id);
 const hunt=L.filter(h=>B.inf.includes(h.id)),run=L.filter(h=>B.pl.includes(h.id)&&!B.inf.includes(h.id)&&!h.dead);if(!run.length||!hunt.length||B.t<=0){B.win=run.length?1:2;B.ph=1;B.t=VOTE;B.inf=[]}}
const clock=t=>{t=Math.max(0,Math.ceil(t));return`${t/60|0}:${String(t%60).padStart(2,'0')}`};
function heldStep(dt,e){const id=myId();
 // being held: the monster decides where you are, but only for so long
 freeT-=dt;const g=(inRound||md==2)&&!amMon()&&freeT<0&&pals.find(f=>f.peer&&btmRole(f)&&f.gr?.[0]==id&&!f.flag&&Math.hypot(f.e.x-e.x,f.e.z-e.z)<5);if(g){if(!heldBy){heldT=0;snd.jumpscare();say(`${g.name} has you!`,2);heldBy=g}heldT+=dt;const v=[1,2,3].map(i=>Number(g.gr[i]));if(v.every(Number.isFinite)){const t=V(clamp(v[0],0,300),clamp(v[1]+.25+(xr()?0:P.eye-.6),.3,2.6),clamp(v[2],0,260)).sub(e);rig.position.addScaledVector(t,Math.min(1,dt*14));vel.set(0,0,0)}if(heldT>9){freeT=4;heldBy=null;say('You wriggled free. Run!',3)}}else heldBy=null;
}
const KIND=()=>KINDS[md==2?Math.max(0,sand.kind):self.mon];
function localBTM(dt,e){const id=myId();
 if(B.ph==3&&seen!=B.n&&B.pl.includes(id)){seen=B.n;infN=-1;limbs=0;shifted=false;paid={};inRound=true;heldBy=grab=null;const q=MAPS[B.map][1],mon=B.inf.includes(id);P.eye=mon?KIND().eye:1.12;let c=anyCell(q);place(c,rnd(6));dress();snd.roar(null,mon?KIND().kind:'subject');say(mon?`You are ${KIND().name}. ${xr()?'Grip to grab someone, then pull with your other hand.':'Click someone to grab them.'}`:'Run! Do not get grabbed.',6)}
 if(inRound&&B.ph!=3){const mon=B.inf.includes(id)||infN==seen;inRound=false;grab=heldBy=null;limbs=0;fade(0);P.eye=1.12;goHome();dress();if(B.ph==0)say('Not enough players left. The round ended.',4);else{const w=B.win==2?'Nobody survived.':'Time is up. The runners win.';mon?reward(B.win==2?80:20,B.win==2?400:100,B.win==2?250:60,w):reward(100,500,300,w+' You survived!')}}
 heldStep(dt,e);
 const mon=amMon(),left=pals.filter(f=>f.peer&&btmLive(f)).length+(inRound&&!mon?1:0);
 if(B.ph==0)banner('Waiting for players\nBTM needs at least 2');else if(B.ph==1)banner(`Vote for a map ${clock(B.t)}`);else if(B.ph==2)banner(`${MAPS[B.map][0]}\nVote for a mode ${clock(B.t)}`);else banner(inRound?`${clock(B.t)}   ${MAPS[B.map][0]}   ${MODES[B.mode][0]}\n${mon?B.t>ROUND-HOLD?'Runners are hiding. '+Math.ceil(B.t-ROUND+HOLD):(shifted?'Hidden as an ape. ':'')+left+' left.  '+powText():'Survive'}`:`Round running ${clock(B.t)}\n${left} still alive`);
 grabStep(dt,e)}
// ---------- grabbing and ripping ----------
const PART=['lower arm','lower arm','upper arm','upper arm','head','in half'];
function bodyOf(f){const c=f.eye.clone();c.y-=f.drop+.3;return c}
function rip(part){const f=grab?.f;if(!f||f.lm>>part&1||part<2&&f.lm>>(part+2)&1)return;ripS=ripS%1e6+1;ripN=[f.peer,part,ripS];tear(f,part);if(part>3){if(md==2)say(part==4?`You ripped off ${f.name}'s head!`:`You ripped ${f.name} in half!`,3);else reward(40,200,150,part==4?`You ripped off ${f.name}'s head!`:`You ripped ${f.name} in half!`);grab=null;pull=null}else say(`Ripped off ${f.name}'s ${PART[part]}.`,2)}
// everyone who can see it plays the same tear
function tear(f,part){f.lm|=1<<part;if(part>3)f.goneT=time+2;const c=rgb((f.ck||'5,3,2').split(',').map(Number)),b=bodyOf(f),a=f.arms[part&1],out=V(f.look.x,0,f.look.z).multiplyScalar(.8);if(part<4){const p=(part<2?a.el:a.sh)?.clone()||b;gore.burst(p,80,V(),1);gore.stain(p.x,p.z,.9);if(part>1&&!(f.lm>>(part-2)&1))gore.piece(0,p.clone(),c,out);gore.piece(part<2?0:1,p,c,out)}
 else if(part==4){const h=b.clone();h.y+=.3;gore.burst(h,150,V(0,2,0),1.1);gore.piece(2,h,c,out);gore.piece(3,b,c,V());gore.piece(4,b,c,V())}else{gore.burst(b,220,V(0,1,0),1.4);gore.piece(3,b.clone().add(V(0,.25,0)),c,V(-out.z,.6,out.x));gore.piece(4,b,c,V(out.z,.2,-out.x))}gore.stain(b.x,b.z,1.7);snd.rip(b)}
function hurt(f,part){limbs|=1<<part;const e=eye(),b=e.clone();b.y-=.3;gore.burst(b.clone().addScaledVector(look,.35),70,V());snd.rip(null);if(part<4){say(`${f.name} ripped off your ${PART[part]}!`,2);return}
 infBy=f.peer;heldBy=null;limbs=0;if(md==2){goHome();say(`${f.name} got you. Good as new!`,4);return}if(B.mode==3){infN=B.n;shifted=false;P.eye=KIND().eye;place(anyCell(MAPS[B.map][1]),0);dress();say(`You are infected. Hunt as ${KIND().name}!`,5)}else{deadN=B.n;inRound=false;goHome();dress();reward(5,25,40,`${f.name} got you.`)}}
const POINTS=f=>[f.arms[0].el,f.arms[1].el,f.arms[0].sh,f.arms[1].sh,f.eye.clone().add(V(0,-f.drop+.06,0)),bodyOf(f).add(V(0,-.05,0))];
const catchable=f=>f.peer&&btmLive(f)&&f.g.visible&&zoneAt(f.e.x,f.e.z)==zone;
function grabStart(f,h){grab={f,h,t:0};pull=null;snd.roar(f.e,KIND().kind);say(xr()?'Grip an arm, the head or the belly with your other hand and pull.':'1 lower arm, 2 upper arm, 3 head, 4 in half. Click lets go.',4)}
function grabStep(dt,e){for(const f of pals)f.hold=null;$('ripbar').hidden=!grab||xr();if(!canGrab()){grab=pull=null;return}
 if(grab&&(!grab.f.peer||!btmLive(grab.f)||(grab.t+=dt)>9.5)){grab=pull=null}
 if(xr())for(const h of hands){const g=h.cb>.7,edge=g&&!h.old.gg;h.old.gg=g;if(!g)h.busy=0;if(!grab&&edge){let b=null,bd=.62;for(const f of pals)if(catchable(f)){const d=bodyOf(f).distanceTo(h.pos)/(h.reach||1);if(d<bd){bd=d;b=f}}if(b){h.busy=1;grabStart(b,h)}}else if(grab?.h==h&&!g)grab=pull=null;else if(grab&&grab.h!=h){if(edge){let k=-1,bd=.42;POINTS(grab.f).forEach((p,i)=>{if(!p||grab.f.lm>>i&1)return;const d=p.distanceTo(h.pos);if(d<bd){bd=d;k=i}});if(k>=0){pull={k,from:h.pos.clone().sub(e),h};h.src.gamepad?.hapticActuators?.[0]?.pulse?.(.4,40)}}if(!g)pull=null;else if(pull&&h.pos.clone().sub(e).distanceTo(pull.from)>.24){const k=pull.k;pull=null;h.src.gamepad?.hapticActuators?.[0]?.pulse?.(1,120);rip(k)}}}
 if(grab){const p=xr()?grab.h.pos.clone().add(V(0,.02,0)):e.clone().addScaledVector(look,.95).add(V(0,-.12,0));p.y=clamp(p.y,.35,2.2);grab.p=p;grab.f.hold=p}}
function clickGrab(){if(!canGrab())return false;if(grab){grab=null;return true}const e=eye();let b=null,bd=KIND().reach+1.1;for(const f of pals)if(catchable(f)){const c=bodyOf(f),d=Math.hypot(c.x-e.x,c.z-e.z);if(d<bd&&(c.x-e.x)*look.x+(c.z-e.z)*look.z>0){bd=d;b=f}}if(b){grabStart(b,null);return true}return false}
$('ripbar').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>ripKey(i));
function ripKey(i){if(!grab)return;const lm=grab.f.lm,side=lm>>(i==0?0:2)&1?1:0;rip(i<2?i*2+(i==0&&(lm&5)?1:side):i+2)}
function shift(){if(md!=1||!amMon()||B.mode!=2)return false;shifted=!shifted;grab=null;snd.zap(null);P.eye=shifted?1.12:KIND().eye;dress();say(shifted?'You look like a normal ape.':`You are ${KIND().name} again.`,3);return true}

// ---------- the lobby ----------
const buttons=[],screens=[],props=[],addProp=(o,x,z,r=34)=>{props.push({o,x,z,r,q:zoneAt(x,z)});return o},btn=o=>{const b=new Button(scene,o);buttons.push(b);addProp(b.g,o.x,o.z,30);return b},scr=(o,x=o.x,z=o.z)=>{const s=new Screen(o.on||scene,o);screens.push(s);if(!o.on)addProp(s.g,x,z,34);return s};
const mannequin=new Friend(scene,5),npc=new Friend(scene,5),shows=[],gore=new Gore(scene,mannequin);
function standAt(x,z,o,kind,press){const s=stand(scene,{x,z,...o});addProp(s.g,x,z);level.col(x-.9,x+.9,0,.5,z-.9,z+.9);const b=btn({x,y:.28,z:z+.96,label:press.label,color:press.color,w:.62,h:.24,fn:press.fn});if(kind){const c=makeCreature(kind,true);c.group.position.set(x,.52,z);c.group.scale.setScalar(kind=='pip'?1.7:kind=='hush'||kind=='half'?1.05:kind=='orderly'||kind=='drift'?.8:.9);scene.add(c.group);addProp(c.group,x,z,19);shows.push({c,x,z,o:rnd(9)})}return{...s,b}}
standAt(13.9*C+1.5,20.6*C+1.2,{title:'BTM',sub:'Be the monster',color:0xff2a18},'orderly',{label:'PLAY',color:0xc4281a,fn:()=>{snd.click();setMode(1)}});
// the light green Sandbox stand has a player on it, and OG next to it goes back to the version before the big update
const SX=[13.9*C-1.5,13.9*C-4.5],SZ=20.6*C+1.2,npc2=new Friend(scene,3);standAt(SX[0],SZ,{title:'SANDBOX',sub:'Test monsters free',color:0x7dffa0},null,{label:'PLAY',color:0x2fae62,fn:()=>{snd.click();setMode(2)}});
const og=(()=>{const g=new T.Group(),a=makeApeOG({n:1});g.add(a.group);a.group.position.y=.6;for(const s of[-1,1]){const f=makeForearm({fur:0xb0aaa4,n:1});f.position.set(s*.2,.1,-.17);f.rotation.set(-1.0,s*.12,0);g.add(f)}g.traverse(o=>{if(o.isSkinnedMesh)o.material.color.copy(rgb([5,3,2]))});g.position.set(SX[1],.52,SZ);scene.add(g);addProp(g,SX[1],SZ,17);return g})();
standAt(SX[1],SZ,{title:'OG',sub:'The version before',color:0xffb43a},null,{label:'GO',color:0xb07a12,fn:()=>{snd.click();save();net.leave();say('Loading the OG version...',9);fade(.85);setTimeout(()=>location.href='og/',800)}});
const ROW=i=>(66.05+i*1.36)*C;
standAt(ROW(0),36.6*C,{title:'NORMAL',sub:'Back to the lab',color:0x35d56a},null,{label:'PLAY',color:0x1f9a4a,fn:()=>{snd.click();setMode(0)}});
const picks=KINDS.map((m,i)=>standAt(ROW(i+1),36.6*C,{title:m.name,color:0xff2a18},m.kind,{label:'...',color:0x555555,fn:()=>{const l=lvl();if(l<m.lvl){snd.no();say(`${m.name} unlocks at level ${m.lvl}. You are level ${l}.`,4);return}if(self.mon==i&&!self.off){self.off=true;say('Off. You will not be picked as the monster.',4)}else{self.mon=i;self.off=false;say(`You will play as ${m.name}. Press again to opt out.`,4)}save();snd.pickup();labels()}}));
// the boombox plays the lobby music. The wall button is for all the other music
let boxOn=store('s9box')!='0';const box=boombox(scene,57.4,60.62);addProp(box.g,57.4,60.62);level.col(56.85,57.95,0,1.15,60.35,60.9);box.led.visible=boxOn;
btn({x:57.4,y:1.42,z:60.06,label:boxOn?'BOOMBOX ON':'BOOMBOX OFF',color:boxOn?0x1f9a4a:0x555555,w:.74,h:.22,fn:b=>{boxOn=!boxOn;store('s9box',boxOn?1:0);box.led.visible=boxOn;b.set(boxOn?'BOOMBOX ON':'BOOMBOX OFF',boxOn?0x1f9a4a:0x555555);snd.click()}});
snd.music(store('s9music')!='0');const mlab=()=>snd.musicOn?'MUSIC ON':'MUSIC OFF',mcol=()=>snd.musicOn?0x1f9a4a:0x555555;btn({x:58.6,y:1.42,z:60.06,label:mlab(),color:mcol(),w:.62,h:.22,fn:b=>{snd.music(!snd.musicOn);store('s9music',snd.musicOn?1:0);b.set(mlab(),mcol());snd.click()}});
// what you own, on the shop wall
const cash=scr({x:3.07,y:1.45,z:67.5,ry:Math.PI/2,w:4.2,h:2,px:1050});let cashK='';
function paintCash(){const k=self.coins+'|'+self.metila+'|'+self.name;if(k==cashK)return;cashK=k;cash.paint(s=>{s.text('Your money',s.W/2,56,56,'#ffd76a','center');s.g.fillStyle='#152024';s.g.fillRect(30,108,s.W-60,160);s.g.fillRect(30,290,s.W-60,160);s.g.fillStyle='#f0b428';s.g.beginPath();s.g.arc(110,188,42,0,7);s.g.fill();s.g.fillStyle='#b07a12';s.g.beginPath();s.g.arc(110,188,30,0,7);s.g.fill();metilaMark(s.g,110,370,46);s.text(fmt(self.coins),190,188,74,'#fff','left',580);s.text('coins',s.W-60,188,42,'#9fb0a8','right');s.text(fmt(self.metila),190,370,74,'#fff','left',580);s.text('metila',s.W-60,370,42,'#c79bff','right')})}
// the voting wall
const wall=scr({x:71.6*C,y:1.32,z:45*C-.05,ry:Math.PI,w:7.4,h:2.3,px:1480});let shots=[];
function paintVote(){const c=B.ph==2?tally('vm',4,voters('vm')):tally('vt',4,voters('vt')),mine=B.ph==2?vote2:vote,sel=mine&&mine[0]==B.n?mine[1]:-1;wall.paint(s=>{const g=s.g;s.text(B.ph==0?'BTM needs at least 2 players':B.ph==1?`Tap a map to vote   ${clock(B.t)}`:B.ph==2?`${MAPS[B.map][0]}: tap a mode   ${clock(B.t)}`:`Round running   ${clock(B.t)}   ${MODES[B.mode][0]}`,s.W/2,42,44,'#ffd76a','center');
  if(B.ph==2)MODES.forEach((m,i)=>{const x=24+i*364;s.btn('',x,90,340,340,()=>{vote2=[B.n,i];snd.click();paintVote()},sel==i?'#8e1f14':'#1c282c');s.text(m[0],x+170,160,38,'#fff','center',310);const w=m[1].split(' ');let l='',y=215;for(const q of w){if((l+q).length>21){s.text(l,x+170,y,25,'#b9c4be','center');y+=32;l=''}l+=q+' '}s.text(l,x+170,y,25,'#b9c4be','center');s.text(c[i]+(c[i]==1?' vote':' votes'),x+170,395,34,'#ffd76a','center')});
  else MAPS.forEach((m,i)=>{const x=24+i*364,on=B.ph<2;s.btn('',x,90,340,340,on?()=>{vote=[B.n,i];snd.click();paintVote()}:null,on&&sel==i?'#8e1f14':'#1c282c');if(shots[i])g.drawImage(shots[i],x+12,102,316,200);s.text(m[0],x+170,336,34,'#fff','center',310);if(on)s.text(c[i]+(c[i]==1?' vote':' votes'),x+170,392,34,'#ffd76a','center');else if(B.map==i)s.text('PLAYING NOW',x+170,392,30,'#7dffb8','center')})})}
// ---------- money and shop ----------
const hasMetila=n=>self.metila>=n,pay=(k,n)=>{if(self[k]<n){snd.no();say(`That costs ${fmt(n)} ${k}. You have ${fmt(self[k])}.`,4);return false}self[k]-=n;topUp();return true};
const GOODS=[...ITEMS.filter(it=>!it.only).map((it,i)=>({n:it.n,p:it.p,has:()=>self.own.includes(i),on:()=>self.wear[it.s]==i,get(){self.own.push(i);self.wear[it.s]=i},flip(){self.wear[it.s]=self.wear[it.s]==i?-1:i},f:it.f,s:it.s,at:it.at})),...PETS.map((p,i)=>({n:p.n,p:p.p,has:()=>self.pets.includes(i),on:()=>self.pet==i,get(){self.pets.push(i);self.pet=i},flip(){self.pet=self.pet==i?-1:i},pet:i}))];
const wares=GOODS.map((it,i)=>{const j=i-GOODS.slice(0,i).filter(q=>q.at).length,back=j>9,[x,z,ry]=it.at||(back?[[3.9,6.2,8.5,17.5,19.8,22.1,24.4][j-10],74,Math.PI]:[4.6+j*2.3,61,0]),fx=Math.round(Math.sin(ry)),fz=Math.round(Math.cos(ry)),d=new T.Group();d.position.set(x,1.02,z);if(it.pet!=null){const q=petModel(it.pet);q.position.y=.14;d.add(q)}else if(it.s==2){const q=makeHand({fur:0xb0aaa4,n:2});q.group.traverse(m=>m.isSkinnedMesh&&m.material.color.set(0x8a6a50));q.curl(.3,.3,.2);it.f(q.group);q.group.rotation.set(.5,Math.PI,0);q.group.position.y=.12;d.add(q.group)}else{const s=new T.Mesh(new T.SphereGeometry(.12,24,18),mat(0x59646a));s.position.y=.12;d.add(s);it.f(d)}d.rotation.y=ry+Math.PI;d.scale.setScalar(1.5);scene.add(d);addProp(d,x,z);const t=text(1.5,.24,it.n,{bg:'#10181a'});t.position.set(x-fx*.3,2,z-fz*.3);t.rotation.y=ry;scene.add(t);addProp(t,x,z);
 const buy=k=>()=>{if(it.has()){delete trying[it.pet!=null?'pet':it.s];it.flip();snd.click()}else{if(!pay(k,k=='coins'?it.p*5:it.p))return;it.get();delete trying[it.pet!=null?'pet':it.s];snd.pickup();say(`You bought: ${it.n}!`,4)}save();dress();labels();hud()};return{it,a:btn({x:x+fx*.34,y:.76,z:z+fz*.34,ry,label:'',color:0x555555,w:.54,h:.2,fn:buy('coins')}),b:btn({x:x+fx*.34,y:.48,z:z+fz*.34,ry,label:'',color:0x555555,w:.54,h:.2,fn:buy('metila')}),c:btn({x:x+fx*.34,y:.2,z:z+fz*.34,ry,label:'TRY',color:0x2a6aa8,w:.54,h:.2,fn:()=>tryOn(i)})}});
// TRY puts something on you for a while without buying it. Only you see it.
let trying={};const worn=()=>[0,1,2].map(s=>trying[s]??self.wear[s]),petOn=()=>trying.pet??self.pet;
function tryOn(i){const it=GOODS[i],k=it.pet!=null?'pet':it.s,v=it.pet??i;if(trying[k]===v)delete trying[k];else{trying[k]=v;say(it.pet!=null?`Trying the ${it.n.toLowerCase()}. It is following you.`:`Trying the ${it.n.toLowerCase()}. Check the mirror by the staff door.`,4)}snd.click();dress();labels()}
function labels(){const l=lvl();wares.forEach(({it,c},i)=>c.set(trying[it.pet!=null?'pet':it.s]===(it.pet??i)?'TRYING ON':'TRY',trying[it.pet!=null?'pet':it.s]===(it.pet??i)?0x1f9a4a:0x2a6aa8));picks.forEach((p,i)=>l<KINDS[i].lvl?p.b.set('LEVEL '+KINDS[i].lvl,0x3a3f42):self.mon==i?p.b.set(self.off?'OFF':'EQUIPPED',self.off?0x6a5a18:0x1f9a4a):p.b.set('EQUIP',0xc4281a));for(const{it,a,b}of wares){if(it.has()){a.set(it.on()?'TAKE OFF':it.pet!=null?'CALL PET':'WEAR',it.on()?0x1f9a4a:0x2a6aa8);b.set('OWNED',0x2b3134)}else{a.set(fmt(it.p*5)+' COINS',self.coins>=it.p*5?0xb07a12:0x3a3f42);b.set(fmt(it.p)+' METILA',hasMetila(it.p)?0x7a2ac0:0x3a3f42)}}paintLocker();paintMachines()}
// wardrobe: opens when you walk up to it
const LK=V(41.6,0,74.35),lockG=new T.Group();lockG.position.copy(LK);lockG.rotation.y=Math.PI;scene.add(lockG);addProp(lockG,LK.x,LK.z);const doors=[];{const b=(w,h,d,x,y,z,c,p=lockG)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c,{metalness:.2}));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m};b(1.7,2.3,.05,0,1.15,-.5,0x38464c);for(const s of[-1,1])b(.05,2.3,1,s*.85,1.15,0,0x46565d);b(1.75,.08,1.05,0,2.3,0,0x2a3338);b(1.75,.1,1.05,0,.05,0,0x2a3338);const l=new T.Mesh(new T.BoxGeometry(1.4,.03,.1),new T.MeshBasicMaterial({color:0xfff2d8}));l.position.set(0,2.22,.35);lockG.add(l);for(const s of[-1,1]){const h=new T.Group();h.position.set(s*.85,0,.5);lockG.add(h);b(.83,2.2,.05,-s*.415,1.15,0,0x5d7a86,h);for(let i=0;i<5;i++)b(.4,.02,.06,-s*.415,1.85+i*.06,0,0x15191a,h);b(.04,.3,.1,-s*.76,1.1,.02,0xc9ced0,h);doors.push([h,s])}}level.col(LK.x-.88,LK.x+.88,0,2.3,LK.z-.35,LK.z+.5);
const lockT=text(1.7,.28,'WARDROBE',{bg:'#10181a',fg:'#ffd76a'});lockT.position.set(0,2.52,.5);lockG.add(lockT);const lockS=scr({x:LK.x-2.15,y:.98,z:74.8,ry:Math.PI,w:1.5,h:1.3,px:760});let openL=0;
const cycle=(own,cur,d)=>{const L=[-1,...own];return L[(L.indexOf(cur)+d+L.length)%L.length]};
function paintLocker(){lockS?.paint(s=>{s.text('Your outfit',s.W/2,48,46,'#ffd76a','center');[['HEAD',0],['FACE',1],['HAND',2],['PET',3]].forEach(([n,k],i)=>{const y=100+i*135,own=k==3?self.pets:self.own.filter(q=>ITEMS[q].s==k),cur=k==3?self.pet:self.wear[k],go=d=>()=>{const v=cycle(own,cur,d);k==3?self.pet=v:self.wear[k]=v;snd.click();save();dress();labels()};s.g.fillStyle='#152024';s.g.fillRect(24,y,s.W-48,118);s.text(n,48,y+32,30,'#9fb0a8');s.text(cur<0?'Nothing':k==3?PETS[cur].n:ITEMS[cur].n,s.W/2,y+74,40,'#fff','center',400);s.btn('<',40,y+48,90,60,go(-1));s.btn('>',s.W-130,y+48,90,60,go(1))})})}
// ---------- mines ----------
const mine=new Mine(scene,MAP,C),shop1=machine(scene,253.5,9.55,'PICKAXES',0x8a6a2a),shop2=machine(scene,243,9.55,'BACKPACKS',0x3a2a5a),shop3=machine(scene,259.5,9.55,'SELL ORES',0x2a6a4a);for(const m of[shop1,shop2,shop3]){screens.push(m.s);addProp(m.g,m.g.position.x,9.55);level.col(m.g.position.x-.95,m.g.position.x+.95,0,2.4,9.1,9.9)}
// one storage, reachable from three places: spawn, by the sell machine, and in the level 20 tunnel
const stores=[[240.5,15,Math.PI/2],[245.4,54.5,0],[64.8,60.5,0]].map(([x,z,ry])=>{const m=machine(scene,x,z,'STORAGE',0x2f5d86,ry);screens.push(m.s);addProp(m.g,x,z);ry?level.col(x-.45,x+.45,0,2.4,z-.98,z+.98):level.col(x-.98,x+.98,0,2.4,z-.45,z+.45);return m});
const sum=v=>v?v[0]+v[1]+v[2]:0;
function stashIn(k){const b=self.bag[k];if(!sum(b))return 0;const t=self.stash[k]??=[0,0,0],n=sum(b);b.forEach((c,i)=>t[i]+=c);delete self.bag[k];return n}
// takes the biggest ones first, and stops when the bag is full
function stashOut(k){const t=self.stash[k];let room=bagMax()-bagN(),n=0;if(!sum(t))return 0;const b=self.bag[k]??=[0,0,0];for(const i of[2,1,0]){const c=Math.min(room,t[i]);t[i]-=c;b[i]+=c;room-=c;n+=c}if(!sum(b))delete self.bag[k];if(!sum(t))delete self.stash[k];return n}
const moveOres=(fn,keys,msg)=>()=>{const n=keys.reduce((a,k)=>a+fn(k),0);if(!n){snd.no();say(fn==stashIn?'Nothing in your bag to store.':self.pack<0?'You need a backpack to carry ores.':bagN()>=bagMax()?'Your bag is full.':'Nothing stored.',3);return}snd.pickup();say(`${msg} ${fmt(n)} ${n==1?'ore':'ores'}.`,3);save();paintMachines();hud()};
function paintStores(){const all=Object.keys(ORES);for(const m of stores)m.s.paint(s=>{s.text('Your ores are safe in here',s.W/2,36,32,'#ffd76a','center');s.text('Bag',282,78,26,'#9fb0a8','center');s.text('Stored',400,78,26,'#9fb0a8','center');all.forEach((k,i)=>{const y=100+i*78;s.g.fillStyle='#152024';s.g.fillRect(16,y,s.W-32,70);s.g.fillStyle='#'+new T.Color(ORES[k].c).getHexString();s.g.beginPath();s.g.arc(44,y+35,14,0,7);s.g.fill();s.text(ORES[k].n,70,y+36,30,'#fff');s.text(fmt(sum(self.bag[k])),282,y+36,30,'#fff','center',90);s.text(fmt(sum(self.stash[k])),400,y+36,30,'#7dffb8','center',120);s.btn('STORE',472,y+9,130,52,moveOres(stashIn,[k],'Stored'),sum(self.bag[k])?'#1f7a44':'#33393c','#fff',27);s.btn('TAKE',612,y+9,124,52,moveOres(stashOut,[k],'Took'),sum(self.stash[k])?'#2a5a88':'#33393c','#fff',27)});s.btn('STORE ALL',16,660,s.W/2-24,124,moveOres(stashIn,all,'Stored'),bagN()?'#1f7a44':'#33393c','#fff',40);s.btn('TAKE ALL',s.W/2+8,660,s.W/2-24,124,moveOres(stashOut,all,'Took'),all.some(k=>sum(self.stash[k]))?'#2a5a88':'#33393c','#fff',40)})}
const bagN=()=>Object.values(self.bag).reduce((a,b)=>a+b[0]+b[1]+b[2],0),bagMax=()=>self.pack<0?0:BAGS[self.pack].m,bagWorth=()=>Object.entries(self.bag).reduce((a,[k,v])=>a+v.reduce((q,n,i)=>q+n*ORES[k].v[i],0),0);
function paintMachines(){paintStores();const row=(s,y,n,sub,own,on,p,fn)=>{s.g.fillStyle='#152024';s.g.fillRect(20,y,s.W-40,150);s.text(n,40,y+42,38,'#fff','left',430);s.text(sub,40,y+100,28,'#9fb0a8');s.btn(on?'EQUIPPED':own?'EQUIP':p?fmt(p):'FREE',s.W-270,y+30,230,90,fn,on?'#1f7a44':own?'#2a5a88':hasMetila(p)?'#6a2ab0':'#33393c','#fff',38);if(!own&&p)metilaMark(s.g,s.W-300,y+75,22)};
 shop1.s.paint(s=>{s.text('Hits harder, mines faster',s.W/2,44,32,'#ffd76a','center');PICKS.forEach((p,i)=>row(s,82+i*172,p.n,'Power '+p.d,self.picks.includes(i),self.pick==i,p.p,()=>{if(!self.picks.includes(i)){if(!pay('metila',p.p))return;self.picks.push(i);snd.pickup();say('You got the '+p.n.toLowerCase()+'!',3)}else snd.click();self.pick=i;save();labels();hud()}))});
 shop2.s.paint(s=>{s.text('Holds the ores you mine',s.W/2,44,32,'#ffd76a','center');BAGS.forEach((p,i)=>row(s,82+i*172,p.n,'Holds '+fmt(p.m)+' ores',self.packs.includes(i),self.pack==i,p.p,()=>{if(!self.packs.includes(i)){if(!pay('metila',p.p))return;self.packs.push(i);snd.pickup();say('You got the '+p.n.toLowerCase()+'!',3)}else snd.click();self.pack=i;save();labels();hud()}));s.text(`In your bag: ${fmt(bagN())} of ${fmt(bagMax())}`,s.W/2,480,36,'#fff','center')});
 shop3.s.paint(s=>{const L=Object.entries(self.bag).filter(([,v])=>v[0]+v[1]+v[2]);s.text('Small / medium / huge',s.W/2,40,30,'#9fb0a8','center');Object.keys(ORES).forEach((k,i)=>{const y=84+i*72,v=self.bag[k]||[0,0,0];s.g.fillStyle='#'+new T.Color(ORES[k].c).getHexString();s.g.beginPath();s.g.arc(50,y,16,0,7);s.g.fill();s.text(ORES[k].n,80,y,32,'#fff');s.text(v.join(' / '),s.W/2+20,y,30,'#fff','center');s.text(ORES[k].v.map(fmt).join(' / '),s.W-30,y,25,'#c79bff','right',280)});const w=bagWorth();s.btn(L.length?`SELL ALL: ${fmt(w)} METILA + ${fmt(w*5)} COINS`:'YOUR BAG IS EMPTY',30,s.H-170,s.W-60,120,L.length?()=>{self.bag={};snd.sell();reward(w,w*5,0,'Sold everything!');save();labels()}:null,L.length?'#1f7a44':'#33393c','#fff',36)})}
let pickM=null,pickT=-2,swing=0,cool=0,tip0=null,picksOf=[];
function mineStep(dt,e){const on=zone==7||zone==8;mine.step(dt,on,mods.huge);cool-=dt;const show=on&&self.pick>=0&&!hamHeld&&!tool&&!md;if(show&&pickT!=self.pick){if(pickM)scene.remove(pickM);pickM=makePick(self.pick);scene.add(pickM);pickT=self.pick}if(pickM)pickM.visible=show;if(!show){tip0=null;return}
 const h=xr()?hands.find(h=>side(h)>0)||hands[1]:hands[1];pickM.position.copy(h.pos);swing=Math.max(0,swing-dt*3.4);if(xr())h.h.group.getWorldQuaternion(pickM.quaternion);else{const a=Math.sin(Math.min(1,(1-swing)*1.5)*Math.PI);pickM.quaternion.setFromEuler(new T.Euler(P.pitch*.6+.8-(swing>0?a*1.3:0),P.yaw+.15,0,'YXZ'))}pickM.updateMatrixWorld(true);
 if(xr()){const t=pickM.userData.head.getWorldPosition(V()),v=tip0?t.distanceTo(tip0)/dt:0;tip0=t;if(v>1.3&&v<40&&cool<0){const n=mine.near(t,.3);if(n){cool=.22;h.src?.gamepad?.hapticActuators?.[0]?.pulse?.(.8,50);strike(n)}}}}
function swingPick(o,d){if(!pickM?.visible)return false;if(cool>0)return true;cool=.3;swing=1;const n=mine.aim(o,d,2.9);if(n)setTimeout(()=>strike(n),110);return true}
function strike(n){if(n.wait>0)return;const o=ORES[n.t],b=n.s,full=bagN()>=bagMax();if(full){snd.no();say(self.pack<0?'Get the free backpack from the machine first.':'Your bag is full. Sell or store your ores at the machines.',3);return}snd.dig(n.p);if(!mine.hit(n,PICKS[self.pick].d))return;(self.bag[n.t]??=[0,0,0])[b]++;self.xp+=0;snd.pickup();reward(0,0,o.xp*[1,4,20][b],'');say(`${SIZES[b]} ${o.n.toLowerCase()}, worth ${fmt(o.v[b])} metila. Bag ${bagN()}/${fmt(bagMax())}`,b==2?6:2);save();paintMachines();hud()}
// ---------- pets ----------
function petModel(i,color){const g=new T.Group(),a=makeApe({n:1}),c=PETS[i]?.c!=null?new T.Color(PETS[i].c):color||new T.Color(0x9a6a4a);g.add(a.group);a.group.position.y=.44;for(const s of[-1,1]){const f=makeForearm({fur:0xb0aaa4,n:1});f.position.set(s*.21,.06,-.16);f.rotation.set(-.75,s*.25,0);g.add(f)}g.traverse(o=>{if(o.isSkinnedMesh)o.material.color.copy(c)});g.scale.setScalar(.34);g.userData.head=a.head;return g}
class Pet{constructor(){this.k=''}
 step(dt,i,color,hat,o,yaw,on,floor){const k=i<0?'':i+'|'+color.getHexString()+'|'+hat;if(k!=this.k){if(this.g)scene.remove(this.g);this.g=null;this.k=k;if(i>=0){this.g=petModel(i,color);if(ITEMS[hat])wearing(this.g.userData.head,[hat]);scene.add(this.g);this.p=null}}if(!this.g)return;this.g.visible=on;if(!on)return;const t=V(o.x+Math.cos(yaw)*.75+Math.sin(yaw)*.55,0,o.z-Math.sin(yaw)*.75+Math.cos(yaw)*.55);if(!this.p||this.p.distanceTo(t)>6)this.p=t.clone();const d=t.clone().sub(this.p),l=d.length();if(l>.25)this.p.addScaledVector(d,Math.min(1,dt*Math.min(5,1.5+l*1.6)));const b=V(this.p.x,.2,this.p.z);pushOut(b,.12);this.p.x=b.x;this.p.z=b.z;this.h=(this.h||0)+dt*(l>.3?11:2);this.g.position.set(this.p.x,l>.3?Math.abs(Math.sin(this.h))*.12:Math.abs(Math.sin(this.h))*.008,this.p.z);const w=l>.3?Math.atan2(-d.x,-d.z):Math.atan2(-(o.x-this.p.x),-(o.z-this.p.z));this.g.rotation.y+=Math.atan2(Math.sin(w-this.g.rotation.y),Math.cos(w-this.g.rotation.y))*Math.min(1,dt*8)}
 gone(){if(this.g)scene.remove(this.g);this.g=null;this.k=''}}
const myPet=new Pet();
// ---------- leaderboards ----------
let scroll=0;const muted=new Set(),reported=new Set(),boards=[scr({x:60,y:1.32,z:75-.05,ry:Math.PI,w:4.6,h:2.2,px:1160}),scr({x:195.06,y:1.32,z:118,ry:Math.PI/2,w:4.6,h:2.2,px:1160})];let rrN=null,rrS=0,asking=null;const REASONS=['TOXICITY','HATE SPEECH','CHEATING'];
const isFriend=id=>self.friends.some(f=>f.i==id);
function paintBoards(){const L=[{n:self.name.trim()||'APE',lv:staff?1e9:lvl(),me:1},...pals.filter(f=>f.peer).map(f=>({n:f.name,lv:f.lv,f}))].sort((a,b)=>b.lv-a.lv),N=6;scroll=clamp(scroll,0,Math.max(0,L.length-N));for(const b of boards)b.paint(s=>{s.text('Players',30,42,44,'#ffd76a');s.text(`${L.length} of ${CAP}`,s.W/2,42,32,'#9fb0a8','center');s.btn('UP',s.W-270,12,115,58,()=>{scroll--;snd.click();paintBoards()},'#26343a');s.btn('DOWN',s.W-145,12,120,58,()=>{scroll++;snd.click();paintBoards()},'#26343a');L.slice(scroll,scroll+N).forEach((q,i)=>{const y=84+i*78;s.g.fillStyle=q.me?'#123326':'#152024';s.g.fillRect(20,y,s.W-40,70);s.text((scroll+i+1)+'.  '+q.n,38,y+24,32,'#fff','left',390);s.text('ID '+pid(q.me?self.id:q.f.fid),76,y+53,20,'#8fa69b');s.text(q.lv>=1e9?'LEVEL 1,000,000,000 (MAX)':'Level '+fmt(q.lv),450,y+36,q.lv>=1e9?19:28,q.lv>=1e9?'#ffd76a':'#9fb0a8','left',260);if(q.me){s.text('You',s.W-60,y+36,28,'#7dffb8','right');return}const f=q.f,a=isFriend(f.fid);if(f.flag&&staff)s.text('Cheating?',450,y+58,18,'#ff6a5a');
  if(asking==f.peer){s.g.fillStyle='#2a1512';s.g.fillRect(440,y,s.W-460,70);[...REASONS,'CANCEL'].forEach((t,k)=>s.btn(t,448+k*172,y+9,164,52,()=>{asking=null;snd.click();if(k<3&&!reported.has(f.peer)){reported.add(f.peer);rrN=[f.name,++rrS,k,f.fid];say(`Reported ${f.name} for ${t.toLowerCase()}. Staff will see it.`,4)}else if(k==3)say('Report cancelled.',2);paintBoards()},k<3?'#8e1f14':'#33393c','#fff',22));return}
  s.btn(a?'ADDED':'ADD',s.W-440,y+9,125,52,()=>{if(a)self.friends=self.friends.filter(x=>x.i!=f.fid);else if(f.fid)self.friends.push({i:f.fid,n:f.name});save();snd.click();say(a?f.name+' removed from friends.':f.name+' added. See the FRIENDS tab on the computer.',4);paintBoards()},a?'#1f7a44':'#2a5a88');s.btn(muted.has(f.peer)?'MUTED':'MUTE',s.W-305,y+9,125,52,()=>{muted.has(f.peer)?muted.delete(f.peer):muted.add(f.peer);snd.click();paintBoards()},muted.has(f.peer)?'#6a5a18':'#33393c');s.btn(reported.has(f.peer)?'SENT':'REPORT',s.W-170,y+9,130,52,()=>{if(reported.has(f.peer))return;asking=f.peer;snd.click();say('Why are you reporting '+f.name+'?',4);paintBoards()},reported.has(f.peer)?'#33393c':'#8e1f14')})})}
function friendList(){const on=net.online();return self.friends.map(f=>{const o=on.find(o=>o.id==f.i);if(o&&o.n)f.n=o.n;return{n:f.n,on:!!o,c:o?.c||'',q:o?.q||0}}).sort((a,b)=>b.on-a.on)}
// ---------- map loaders ----------
const goTo=p=>{if(md)setMode(0,true);place(V(p.at[0]+2,0,p.at[1]),-Math.PI/2)};
// at: where its way back stands. The rest are places in the loader hall
const PORTS=[
 {n:'THE LAB',at:[3.5,40.5],h:[75.4,86.7,Math.PI],c:0x4be3a0},{n:'MAIN HALL',at:[102.7,37.5],h:[79.7,86.7,Math.PI],c:0xffc83a},{n:'STORAGE SUBLEVEL',at:[3.7,112.5],h:[84,86.7,Math.PI],c:0x3aa0ff},{n:'DEEP TUNNELS',at:[99.7,130.5],h:[88.3,86.7,Math.PI],c:0xff8a3a},
 {n:'LEVEL 20 MINES',at:[237.7,61.5],h:[92.6,86.7,Math.PI],c:0x7ff0ff,lv:20},{n:'THE SCHOOL',at:[105.7,210],h:[72.3,76.2,Math.PI/2],c:0x5a8aff},{n:'THE BACKROOMS',at:[3.7,178.5],h:[72.3,82,Math.PI/2],c:0xffe45a},{n:'THE MINES',at:[240.7,19.6],h:[95.7,76.2,-Math.PI/2],c:0xb48aff},{n:'SUPERMARKET',at:[213.7,179.4],h:[95.7,82,-Math.PI/2],c:0xff5a5a},
 {n:'SANDBOX',h:[76.2,72.3,0],c:0x7dffa0,go:()=>setMode(2)},{n:'BE THE MONSTER',h:[91,72.3,0],c:0xff2a18,go:()=>setMode(1)}];
for(const p of PORTS){const[x,z,ry]=p.h;p.gate=new Portal(scene,{x,z,ry,name:p.n,color:p.c,sub:p.lv?'Level 20 and up':'',fn:p.go||(()=>goTo(p))});addProp(p.gate.g,x,z,40);const wide=Math.abs(Math.cos(ry))>.7;for(const s of[-1,1])wide?level.col(x+s*1.07-.14,x+s*1.07+.14,0,2.6,z-.2,z+.2):level.col(x-.2,x+.2,0,2.6,z+s*1.07-.14,z+s*1.07+.14);
 if(p.at){const[a,b]=p.at;p.back=new Portal(scene,{x:a,z:b,ry:Math.PI/2,name:'BACK TO THE LOBBY',color:0x35d58c,fn:()=>place(V(84,0,79.4),0)});addProp(p.back.g,a,b,40)}}
function startLoad(g){if(load||ride||scare)return;load={g,t:0};vel.set(0,0,0);snd.play('portal')}
function loadStep(dt,e){if(!load){if(started&&!scare&&!ride&&!inRound)for(const p of PORTS)for(const g of[p.gate,p.back])if(g&&g.g.visible&&g.step(dt,e,false)){if(g==p.gate&&p.lv&&lvl()<p.lv){snd.no();say(`These mines need level ${p.lv}. You are level ${lvl()}.`,4);return}startLoad(g);return}return}
 const t0=load.t;load.t+=dt;const t=load.t;fade(t<1.7?clamp(t*2.4,0,1):clamp((2.2-t)*2.4,0,1));say(`Loading ${load.g.name.toLowerCase()}   ${Math.min(100,Math.round(t/1.6*20)*5)}%`,.6);
 if(t0<.8&&t>=.8){load.g.fn();zone=level.cull(eye());level.keep(zone)}if(t0<1.7&&t>=1.7)snd.play('arrive');if(t>2.2){fade(0);load=null;hud();if(zone==7&&self.pick<0)say('Grab the free pickaxe and backpack from the machines.',6)}}
// ---------- sandbox ----------
const sand=new Sandbox({scene,kinds:KINDS,gore,snd,pushOut,say,xr,points:f=>POINTS(f),tearApe:(f,k)=>tear(f,k)}),sandS=scr({x:195.06,y:1.42,z:154.5,ry:Math.PI/2,w:5.6,h:2.44,px:1400});let faces=[];
// a picture of every monster for the screen
function portraits(){const c=new T.PerspectiveCamera(30,1,.05,20),was=scene.fog.density;scene.fog.density=0;level.cull(V(ROW(4),1,36.6*C));const on=[];[...shows.slice(1),{c:{group:npc2.g,B:null}}].forEach((q,i)=>{const g=q.c.group,v=g.visible;g.visible=true;let p;if(i<9){q.c.animate(0,0,1.2+i,.35,false,V(q.x,1,q.z+4));g.updateMatrixWorld(true);p=q.c.headPos(V());c.position.set(p.x+.35,p.y-.02,p.z+(i==3?1.1:1.75))}else{p=V(SX[0],1.02,SZ);npc2.set('me',{n:'',r:self.rgb,e:[SX[0],1.12,SZ],l:[0,0,1],o:0,h:[[SX[0]+.3,.6,SZ+.2,0,1,0,0,.4,.4],[SX[0]-.3,.6,SZ+.2,0,1,0,0,.4,.4]],a:0,w:[-1,-1,-1]});npc2.fresh=true;npc2.step(.016);npc2.tag.visible=false;npc2.g.visible=true;level.cull(p);c.position.set(p.x+.5,p.y+.1,p.z+2)}c.lookAt(p.x,p.y-.1,p.z);for(const h of hands)h.h.group.visible=h.f.visible=false;ren.render(scene,c);const s=ren.domElement,k=Math.min(s.width,s.height),o=document.createElement('canvas');o.width=o.height=200;o.getContext('2d').drawImage(s,(s.width-k)/2,(s.height-k)/2,k,k,0,0,200,200);faces.push(o);g.visible=v});scene.fog.density=was}
function paintSand(){sandS.paint(s=>{const g=s.g,N=sand.names(),redo=fn=>()=>{fn();snd.click();paintSand()};s.text('Sandbox',30,44,46,'#9dffb8');s.text('Everything here is free',260,46,28,'#9fb0a8');
  N.forEach((n,i)=>{const x=30+(i%5)*166,y=84+(i/5|0)*254;s.btn('',x,y,156,244,redo(()=>{sand.sel=i}),sand.sel==i?'#1f8a4a':'#1a2529');if(faces[i])g.drawImage(faces[i],x+8,y+8,140,168);s.text(n,x+78,y+210,24,'#fff','center',146)});
  const X=880,W=490;s.btn('SPAWN '+N[sand.sel].toUpperCase(),X,84,W,104,()=>{sand.spawn();paintSand()},'#1f8a4a','#fff',38);
  const me=sand.kind>=0&&sand.sel==sand.kind;s.btn(sand.kind>=0&&(me||sand.sel==APE)?'BE AN APE AGAIN':sand.sel==APE?'YOU ARE AN APE':'BE '+N[sand.sel].toUpperCase(),X,198,W,84,()=>{beMon(sand.kind>=0&&(me||sand.sel==APE)?-1:sand.sel==APE?-1:sand.sel)},sand.kind>=0?'#8e1f14':'#5a2a8a','#fff',34);
  s.text('They',X,316,26,'#9fb0a8');AI.forEach((t,i)=>s.btn(t,X+i*166,334,158,66,redo(()=>{sand.mode=i}),sand.mode==i?'#1f8a4a':'#26343a','#fff',30));s.text('Size',X,426,26,'#9fb0a8');SBIG.forEach(([t],i)=>s.btn(t,X+i*166,444,158,66,redo(()=>{sand.size=i}),sand.size==i?'#1f8a4a':'#26343a','#fff',30));
  s.btn('REMOVE ALL',X,526,241,64,redo(()=>sand.clear()),'#33393c','#fff',28);s.btn('LOBBY',X+249,526,241,64,()=>{snd.click();setMode(0)},'#33393c','#fff',28)})}
function beMon(k){sand.kind=k;grab=pull=null;boost=0;powT=0;P.eye=k>=0?KIND().eye:1.12;const e=eye();place(V(e.x,0,e.z),xr()?rig.rotation.y:P.yaw);dress();if(k>=0){snd.roar(null,KIND().kind);say(`You are ${KIND().name}. ${xr()?'X':'E'} is your power: ${POW[KIND().kind][0].toLowerCase()}.`,6)}else say('You are an ape again.',3);paintSand()}
standAt(207,147.2,{title:'LOBBY',sub:'Leave the sandbox',color:0x35d58c},null,{label:'GO',color:0x1f9a4a,fn:()=>{snd.click();setMode(0)}});
let sandK='';function sandStep(dt,e){const R=pals.filter(f=>f.peer&&f.md==2&&f.sk<0).map(f=>f.eye);if(!look3())R.push(e);sand.hear(pals,myId(),true);sand.step(dt,time,e,R,xr()&&!grab?hands.filter(h=>h.src):null);heldStep(dt,e);grabStep(dt,e);banner(look3()?`${KIND().name}   ${powText()}`:'')}
// ---------- staff HQ ----------
const hammer=makeHammer();scene.add(hammer);const HAM=V(257.2,1.02,111);let hamOld=null,hamHeld=null,hamSwing=0,hamCd=0;const hamHome=()=>{hamHeld=null;hammer.position.copy(HAM);hammer.rotation.set(0,0,0)};hamHome();
const toys=new Toys(scene,pushOut,snd);let tool=null,toolCd=0,fxN=null,fxS=0,mgN=null,mgS=0;
const MSG=['Be nice to each other!','Everyone meet in the lobby.','BTM is starting. Get in!','Come to the sandbox!','Go to the mines!','Server is closing soon. Your stuff is saved.'];let mgI=0;
const mods={menu:false,huge:false,fly:false,speed:false,moon:false,ghost:false,night:false,xray:false,big:false,gold:false,party:false,dark:false,freeze:false};
const TELL={huge:['Every gem is huge now.','Gems are back to normal.'],fly:['','Flying is off.'],speed:['Speed boost is on. Swing and go!','Speed boost is off.'],moon:['Low gravity. Jump!','Gravity is back to normal.'],ghost:['Only staff can see you now.','Everyone can see you again.'],night:['Night goggles on.','Night goggles off.'],xray:['You can see players through walls.','X-ray off.'],big:['Big head! Look in the mirror.','Normal head again.'],gold:['You are solid gold.','Back to your own color.'],party:['Party lights for everyone!','Party over.'],dark:['Lights out for everyone.','Lights are back on.'],freeze:['All lab monsters are frozen.','The monsters can move again.']};
// what stands on the benches: [what, name, how it works]
const ITEMS_S=[['hammer','Kick hammer',()=>equipHammer(),()=>!!hamHeld],['launcher','Banana launcher',()=>equip('launcher'),()=>tool?.k=='launcher'],['cannon','Confetti cannon',()=>equip('cannon'),()=>tool?.k=='cannon'],['horn','Megaphone',()=>{mgN=[mgI,++mgS];snd.play('horn');say('You told everyone: '+MSG[mgI],5);mgI=(mgI+1)%MSG.length},null,'SHOUT'],
 ['jet','Jetpack','fly'],['speed','Speed boots','speed'],['moon','Moon gravity','moon'],['ghost','Ghost cloak','ghost'],
 ['night','Night goggles','night'],['xray','X-ray glasses','xray'],['big','Big head','big'],['gold','Solid gold','gold'],
 ['party','Party lights','party'],['dark','Lights out','dark'],['freeze','Freeze monsters','freeze'],['cage','Send monsters home',()=>{fire(3,eye(),look);if(host)resetMons();snd.play('power');say('All lab monsters are back in their cells.',4)},null,'SEND']];
const items=ITEMS_S.map(([k,n,f,on,word],i)=>{const right=i>7,back=(i>>2)%2,j=i%4,x=right?270.8:257.2,z=(back?124.1:111)+j*(back?1.55:1.68),ry=right?-Math.PI/2:Math.PI/2,fn=typeof f=='string'?()=>toggle(f):f,q=shelfItem(scene,k,n,x,z,ry);addProp(q.g,x,z,26);if(typeof f=='string')on=()=>mods[f];const b=btn({x:x+(right?-.55:.55),y:.62,z,ry,label:'',color:0x8a5a2a,w:.92,h:.24,fn:()=>{if(!staff){snd.no();return}fn();paintStaff()}});return{...q,b,on,word}});
function toggle(k,v=!mods[k]){if(!staff)return;mods[k]=v;snd.play('power');if(k=='huge')mine.roll(v);if(k=='fly'){vel.set(0,0,0);if(v)say(xr()?'Flying. Left stick up and down, right stick forward and back.':'Flying. Space up, C down.',4)}if(k=='moon')grav=v?.28:1;if(k=='gold')dress();const t=TELL[k]?.[v?0:1];if(t)say(t,3);if(k=='menu'){if(!v)menuS.g.visible=false;say(v?xr()?'Hold your left trigger to see the menu.':'Press G to see the menu.':'Mod menu off.',4)}paintStaff()}
function equipHammer(){if(tool)equip(tool.k);if(hamHeld)hamHome();else{hamHeld=hands.find(h=>side(h)>0)||hands[1];say('Touch someone with the red end to kick them. Press again to put it away.',5)}snd.click();paintStaff()}
function equip(k){if(tool){scene.remove(tool.g);const same=tool.k==k;tool=null;if(same){snd.click();paintStaff();return}}if(hamHeld)hamHome();const g=k=='launcher'?launcher():cannon();scene.add(g);tool={k,g,h:hands.find(h=>side(h)>0)||hands[1]};snd.click();say(xr()?'Pull the trigger to fire.':'Click to fire.',4);paintStaff()}
function fire(k,p,d){const q=v=>Math.round(v*100)/100;fxN=[k,++fxS,q(p.x),q(p.y),q(p.z),q(d.x),q(d.y),q(d.z)]}
function useTool(o,d){if(!tool||time<toolCd)return;toolCd=time+(tool.k=='cannon'?.8:.28);const k=tool.k=='cannon'?2:1;tool.g.updateMatrixWorld(true);const p=tool.g.localToWorld(V(0,.06,-.45)),v=xr()?V(0,0,-1).transformDirection(tool.g.matrixWorld):d.clone();toys.fire(k,p,v);fire(k,p,v);tool.kick=1;tool.h.src?.gamepad?.hapticActuators?.[0]?.pulse?.(.7,60)}
const menuS=scr({on:cam,w:.4,h:.42,px:640,frame:true},0,0);menuS.g.visible=false;menuS.g.children.forEach(o=>o.renderOrder=90);const staffS=scr({x:268.1,y:1.3,z:108.06,w:3.6,h:2.1,px:1240});
function paintStaff(){for(const q of items){const on=q.on?.();q.b.set(q.word||(on?'PUT BACK':'TAKE'),q.word?0x2a6aa8:on?0x1f9a4a:0x8a5a2a)}
 menuS.paint(s=>{s.text('Mod menu',s.W/2,40,42,'#ffd76a','center');[['Fly','fly'],['Speed','speed'],['Low gravity','moon'],['Huge gems','huge'],['Ghost','ghost'],['X-ray','xray'],['Night eyes','night'],['Big head','big'],['Gold','gold'],['Party','party'],['Lights out','dark'],['Freeze','freeze']].forEach(([n,k],i)=>s.btn(n,20+(i%2)*304,76+(i>>1)*97,296,87,()=>toggle(k),mods[k]?'#1f7a44':'#33393c','#fff',40))});
 staffS.paint(s=>{s.text('Go to',30,42,44,'#ffd76a');s.btn(mods.menu?'MOD MENU: ON':'MOD MENU: OFF',s.W-360,14,330,58,()=>toggle('menu'),mods.menu?'#1f7a44':'#5a3f22','#fff',30);const go=fn=>()=>{if(!staff||load)return;snd.play('portal');fn();zone=level.cull(eye());level.keep(zone);hud()};PORTS.forEach((p,i)=>s.btn(p.n,30+(i%2)*292,92+(i>>1)*96,282,84,go(()=>{p.go?p.go():goTo(p)}),'#2c3a40','#fff',26));s.btn('LOBBY',322,572,282,84,go(()=>{setMode(0)}),'#2c3a40','#fff',26);
  s.text('Players',650,112,30,'#9fb0a8');const L=pals.filter(f=>f.peer);if(!L.length)s.text('Nobody else is here.',650,170,28,'#9fb0a8');L.slice(0,7).forEach((f,i)=>s.btn(f.name,650,136+i*74,s.W-680,64,go(()=>{if(f.md!=md)setMode(f.md,true);place(V(f.e.x,0,f.e.z+.9))}),'#2a5a88','#fff',30))})}
// what other staff are doing: looks, shouts, bananas
function palStaff(f){const ok=staffPal(f),q=ok?f.sf:0,k=q+'|'+f.ck;if(k!==f.sfk){f.sfk=k;f.ape.head.scale.setScalar(q&2?1.9:1);const c=q&4?GOLD:rgb(String(f.ck).split(',').map(Number));f.g.traverse(o=>{if(o.isSkinnedMesh)o.material.color.copy(c)})}
 if(f.fx&&f.fx[1]!==f.fxk){const first=f.fxk===undefined;f.fxk=f.fx[1];if(!first&&ok&&f.fx.every(Number.isFinite)){const[t,,x,y,z,a,b,c]=f.fx;if(t==3){if(host)resetMons()}else if(f.md==md)toys.fire(t,V(x,y,z),V(clamp(a,-1,1),clamp(b,-1,1),clamp(c,-1,1)))}}else if(f.fxk===undefined)f.fxk=f.fx?f.fx[1]:0;
 if(f.mg&&f.mg[1]!==f.mgk){const first=f.mgk===undefined;f.mgk=f.mg[1];const m=MSG[f.mg[0]|0];if(!first&&ok&&m){snd.play('horn');say(`STAFF ${f.name}: ${m}`,8)}}else if(f.mgk===undefined)f.mgk=f.mg?f.mg[1]:0}
// the room itself: jungle window, fire, map on the table
const hq=new T.Group();scene.add(hq);addProp(hq,264,122,60);{const j=jungle(),w=new T.Mesh(new T.PlaneGeometry(17,2.5),new T.MeshBasicMaterial({map:j}));w.position.set(264,1.68,131.93);w.rotation.y=Math.PI;hq.add(w);const wd=mat(0x5a3820),b=(a,h,x,y)=>{const m=new T.Mesh(new T.BoxGeometry(a,h,.16),wd);m.position.set(x,y,131.9);hq.add(m)};b(17.3,.16,264,2.94);b(17.3,.16,264,.42);for(let i=0;i<=6;i++)b(.13,2.6,255.5+i*17/6,1.68);
 const m=new T.Mesh(new T.PlaneGeometry(2.45,1.96),new T.MeshBasicMaterial({map:level.feed.tex,transparent:true,opacity:.95}));m.rotation.x=-Math.PI/2;m.position.set(264,1.003,120);hq.add(m);
 const f=new T.Mesh(new T.PlaneGeometry(1.5,1.15),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:U.time},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float q=n(vec2(u.x*5.,u.y*4.-t*2.6))*.65+n(vec2(u.x*11.,u.y*8.-t*4.4))*.35;float w=1.-abs(u.x-.5)*2.;float f=smoothstep(.0,.55,q*w*1.7-u.y*.95+.12);gl_FragColor=vec4(vec3(2.2,.85,.2)*f*(1.2-u.y)+vec3(1.,.9,.5)*pow(f,4.),1.);}'}));f.position.set(278.12,.72,122.7);f.rotation.y=-Math.PI/2;hq.add(f)}
const tintT=V(1,1,1);function staffStep(dt,e){toys.step(dt);for(const q of items)if(q.m.userData.spin&&q.g.visible)q.m.rotation.y+=dt;
 if(tool){const g=tool.g;tool.kick=Math.max(0,(tool.kick||0)-dt*6);g.position.copy(tool.h.pos);if(xr()){tool.h.h.group.getWorldQuaternion(g.quaternion);const t=tool.h.ca>.7;if(t&&!tool.was)useTool();tool.was=t}else g.quaternion.setFromEuler(new T.Euler(P.pitch+tool.kick*.25,P.yaw,0,'YXZ'));g.visible=!crashed&&!scare}
 let party=mods.party,dark=mods.dark;for(const f of pals)if(f.peer&&staffPal(f)){if(f.sf&8)party=true;if(f.sf&16)dark=true}const h=time*.55;party?tintT.set(.55+.75*Math.sin(h*6.283),.55+.75*Math.sin(h*6.283+2.09),.55+.75*Math.sin(h*6.283+4.19)):tintT.setScalar(1);if(dark)tintT.multiplyScalar(.16);if(mods.night)tintT.set(tintT.x*1.2+.5,tintT.y*1.5+1.1,tintT.z*1.2+.5);U.tint.value.lerp(tintT,Math.min(1,dt*(party?9:4)));if((staffStep.t=(staffStep.t||0)-dt)<0&&staffS.g.visible){staffStep.t=1;paintStaff()}}
function menuStep(e){const h=xr()&&hands.find(h=>side(h)<0),v=staff&&mods.menu&&(xr()?h&&h.ca>.7&&!grab:key.KeyG);menuS.g.visible=!!v;if(!v)return;if(xr()){const p=h.pos.clone().add(V(0,.24,0));cam.worldToLocal(p);menuS.g.position.copy(p);const q=e.clone();cam.worldToLocal(q);menuS.g.lookAt(e)}else{menuS.g.position.set(-.18,-.02,-.62);menuS.g.rotation.set(0,.25,0)}}
// ---------- monster powers: every monster has one, on X (E on a keyboard) ----------
const POW={orderly:['CHARGE',9],foreman:['SENSE',12],hush:['LISTEN',11],pip:['LEAP',4],test:['TELEPORT',6],subject:['LEAP',5],drift:['GLIDE',10],half:['LEAP',5],twin:['SENSE',12]};let powT=0,boost=0,pings=[];
const powText=()=>{const p=POW[KIND().kind];return(xr()?'X':'E')+': '+(time<powT?`${p[0]} in ${Math.ceil(powT-time)}`:p[0])};
const pingM=new T.SpriteMaterial({color:0xff4a30,transparent:true,opacity:.9,depthTest:false,fog:false,map:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.strokeStyle='#fff';g.lineWidth=6;g.beginPath();g.arc(32,32,22,0,7);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(32,32,8,0,7);g.fill();return new T.CanvasTexture(c)})()}),pingS=Array.from({length:19},()=>{const o=new T.Sprite(pingM);o.renderOrder=97;o.visible=false;scene.add(o);return o});
function pingStep(e){const on=time<(pings.t||0)||mods.xray;const L=on?pals.filter(f=>f.peer&&f.md==md&&f.g&&zoneAt(f.e.x,f.e.z)==zone&&(mods.xray||btmLive(f))):[];pingS.forEach((o,i)=>{const f=L[i];o.visible=!!f&&!scare;if(f){o.position.copy(f.eye);o.scale.setScalar(clamp(f.eye.distanceTo(e)*.055,.12,1.6))}})}
function power(){const e=eye(),k=KIND().kind,p=POW[k];if(time<powT){snd.no();return}const f=look.clone().setY(0).normalize();
 if(p[0]=='TELEPORT'){let to=null;for(let i=9;i>1;i--){const q=e.clone().addScaledVector(f,i),b=V(q.x,.6,q.z);if(!solid(q.x,q.z)&&sees(e,q)&&!pushHit(b)){to=b;break}}if(!to){snd.no();return}rig.position.x+=to.x-e.x;rig.position.z+=to.z-e.z;warp++;snd.zap(null)}
 else if(p[0]=='LEAP'){vel.set(f.x*(k=='pip'?8.5:11),k=='pip'?3.4:4.2,f.z*(k=='pip'?8.5:11));hist.length=0;leap=.45;P.ground=false;snd.voice(e,k)}
 else if(p[0]=='SENSE'||p[0]=='LISTEN'){pings.t=time+(k=='hush'?5:4);const n=pals.filter(f=>f.peer&&btmLive(f)).sort((a,b)=>a.e.distanceTo(e)-b.e.distanceTo(e))[0];snd.voice(e,k);say(n?`${n.name} is ${Math.round(n.e.distanceTo(e))} m away.`:'Nobody is near.',4)}
 else{boost=time+(k=='drift'?5:3.5);snd.roar(e,k);say(k=='drift'?'Gliding!':'Charge!',2)}
 powT=time+p[1]}
let leap=0;const fast=()=>time<boost?1.75:1;
function useKey(){if(shift())return;const e=eye();if(look3()){power();return}
 if(staff&&(hamHeld||e.distanceTo(HAM)<2.6))equipHammer()}

let reports=[];try{const q=JSON.parse(store('s9reports')||'[]');if(Array.isArray(q))reports=q.slice(0,30)}catch(e){}const repS=scr({x:253.6,y:1.15,z:108.06,w:3.4,h:1.7,px:1180});
function paintReports(){repS.paint(s=>{s.text('Reports',s.W/2,46,46,'#ffd76a','center');s.btn('CLEAR',s.W-190,16,160,58,()=>{reports=[];store('s9reports','[]');snd.click();paintReports()},'#33393c');if(!reports.length)s.text('No reports yet.',s.W/2,300,36,'#9fb0a8','center');reports.slice(0,7).forEach((q,i)=>{const y=92+i*70;s.g.fillStyle='#152024';s.g.fillRect(20,y,s.W-40,62);s.text(String(q.n),40,y+32,30,'#fff','left',270);s.text('ID '+q.id,330,y+32,24,'#8fa69b');s.text(q.w,560,y+32,28,'#ff8a7a');s.text('from '+q.by,s.W-40,y+32,24,'#9fb0a8','right',300)})})}paintReports();
const pushHit=p=>{const o={},q=p.clone();pushOut(q,.3,o);return o.hit};
function hammerStep(dt,e){hammer.visible=!crashed&&(!!hamHeld||(zone==9&&e.distanceTo(HAM)<30));
 if(!hamHeld)return;hamSwing=Math.max(0,hamSwing-dt*2.6);hammer.position.copy(hamHeld.pos);if(xr())hamHeld.h.group.getWorldQuaternion(hammer.quaternion);else{const a=Math.sin(Math.min(1,(1-hamSwing)*1.6)*Math.PI);hammer.quaternion.setFromEuler(new T.Euler(P.pitch*.6+.75-(hamSwing>0?a*1.15:0),P.yaw+.12,0,'YXZ'))}hammer.updateMatrixWorld(true);
 hamCd-=dt;const hd=hammer.userData.head,red=[-.2,-.1,0,.1,.2].map(y=>hd.localToWorld(V(0,y,0))),old=hamOld||red;hamOld=red;if(hamCd>0||!net.on)return;
 // every part of the red end, and the path it took since the last frame, against the head, body and hands
 for(const f of pals)if(f.peer&&f.md==md&&f.g.visible){const top=f.eye.clone();top.y+=.12-f.drop;const low=f.eye.clone();low.y-=f.drop+.5;const ax=low.clone().sub(top),near=p=>{const k=clamp(p.clone().sub(top).dot(ax)/ax.lengthSq(),0,1);let d=p.distanceTo(top.clone().addScaledVector(ax,k))-.2;for(const a of f.arms)d=Math.min(d,p.distanceTo(a.h.group.position)-.09);return d};
  if(red.some((p,i)=>[0,.33,.66,1].some(k=>near(old[i].clone().lerp(p,k))<.17))){hamCd=2;snd.splat(f.eye);const n=f.name;hamHeld.src?.gamepad?.hapticActuators?.[0]?.pulse?.(1,150);net.kick(f.peer).then(()=>say(`${n} was kicked.`,4),()=>say('To kick, type the owner code on the CODE tab first.',4));break}}}
// coins lying around the lab
const coinM=new T.InstancedMesh(new T.CylinderGeometry(.14,.14,.035,22),mat(0xe0ab2c,{metalness:.5,roughness:.25,emissive:0x8a5a00,emissiveIntensity:.6}),110);coinM.frustumCulled=false;scene.add(coinM);const coins=Array.from({length:110},(_,i)=>({p:anyCell(i<70?0:i<90?1:2).add(V(rnd(1.6)-.8,.55,rnd(1.6)-.8)),t:0})),cm=new T.Matrix4(),cq=new T.Quaternion(),cu=new T.Euler(),one=V(1,1,1);
function coinStep(dt,e){coinM.visible=!md&&zone<3;if(md)return;coins.forEach((c,i)=>{c.t-=dt;const on=c.t<=0,d=on?Math.hypot(c.p.x-e.x,c.p.z-e.z):99;if(d<1.05&&!scare&&started){c.t=75;reward(0,5,5,'');labels();snd.coin()}cm.compose(c.p,cq.setFromEuler(cu.set(Math.PI/2,0,time*2+i)),one);if(!on)cm.makeScale(0,0,0);coinM.setMatrixAt(i,cm)});coinM.instanceMatrix.needsUpdate=true}
// elevators
function liftStep(dt,e){for(const l of level.lifts){if(Math.abs(l.x-e.x)>40||Math.abs(l.z-e.z)>40)continue;const far=Math.hypot(l.x-e.x,l.z-e.z),here=cellAt(e.x,e.z)=='E'&&far<1.5;if(!here&&rode==l&&far>2.4)rode=null;if(here&&!ride&&rode!=l&&!md&&!scare&&Math.abs(e.z-l.z)<1){if(l.name=='Level 20 mines'&&lvl()<20){rode=l;snd.no();say(`These mines need level 20. You are level ${lvl()}.`,4);continue}ride={l,t:0};snd.click();say('Going to: '+l.name,3)}l.move(!md&&!(ride&&ride.l==l)&&far<5,dt)}
 if(!ride)return;const t0=ride.t;ride.t+=dt;const t=ride.t,l=ride.l;fade(t<3?clamp((t-1)*1.6,0,1):clamp((3.7-t)*1.6,0,1));if(t0<1.2&&t>=1.2)snd.rumble();if(t0<3&&t>=3){const n=level.lifts[l.to];rig.position.x+=n.x-l.x;rig.position.z+=n.z-l.z;warp++;rig.updateMatrixWorld(true);zone=level.cull(eye());rode=n;for(const h of hands)h.touch=false;hist.length=0;snd.ding();if(zone==7&&self.pick<0)say('Grab the free pickaxe and backpack from the machines.',6)}if(t>3.7){fade(0);ride=null;hud()}}
let boardT=0;
function stageStep(dt,e){for(const p of props)p.o.visible=p.q==zone&&Math.hypot(p.x-e.x,p.z-e.z)<p.r;for(const s of shows)if(s.c.group.visible)s.c.animate(0,0,time+s.o,.35,false,e);for(const b of buttons)if(b.d||b.g.visible)b.step(dt);
 const nearL=!md&&zone==0&&Math.hypot(LK.x-e.x,LK.z-e.z)<3.2;openL+=((nearL?1:0)-openL)*Math.min(1,dt*4);for(const[h,s]of doors)h.rotation.y=-s*openL*1.95;
 const you=(f,x,z,y,o,far=18)=>{const on=zoneAt(x,z)==zone&&Math.hypot(x-e.x,z-e.z)<far;if(!on){f.g.visible=false;f.fresh=true;return}const a=o??Math.atan2(-(e.x-x),-(e.z-z)),s=Math.sin(a),c=Math.cos(a),h=[-1,1].map(k=>{const q=k*.27,w=-.34;return[x+q*c+w*s,y+.09+Math.sin(time*1.5+k)*.01,z-q*s+w*c,0,Math.sin(a/2),0,Math.cos(a/2),.35,.35]});f.set('me',{n:self.name.trim()||'APE',r:self.rgb,e:[x,y+.6,z],l:[-s,0,-c],o:0,h,a:0,w:self.wear});f.step(dt)};you(mannequin,LK.x,LK.z+.05,.12,0);if(openL<.03)mannequin.g.visible=false;you(npc,ROW(0),36.6*C,.52);you(npc2,SX[0],SZ,.52,undefined,17);og.rotation.y=Math.PI+Math.sin(time*.5)*.6;mannequin.tag.visible=npc.tag.visible=npc2.tag.visible=false;mirrorStep(dt,e);if(Object.keys(trying).length&&(zone!=0||e.x>30.5)){trying={};dress();labels()}
 myPet.step(dt,petOn(),rgb(self.rgb),worn()[0],e,P.yaw+(xr()?rig.rotation.y-P.yaw:0),!crashed&&!inRound&&started);menuStep(e);
 if(boxOn&&zone==0&&started){const k=1+.09*Math.max(0,Math.sin(time*9.2));for(const c of box.cones)c.scale.set(k,1,k)}if((boardT-=dt)<0){boardT=.5;if(cash.g.visible)paintCash();if(boards.some(b=>b.g.visible))paintBoards();if(wall.g.visible)paintVote();if(pc0.tab=='FRIENDS'&&pc0.near)pc0.draw()}
 if(xr()&&started)hands.forEach((h,i)=>{if(!h.src)return;const t=h.h.tip(V());for(const b of buttons)if(b.g.visible&&b.poke(i,t))h.src.gamepad?.hapticActuators?.[0]?.pulse?.(.6,40);for(const b of screens)if(b.g.visible&&!(b==menuS&&side(h)<0)&&t.distanceTo(b.g.getWorldPosition(V()))<b.w&&b.poke(i,t))h.src.gamepad?.hapticActuators?.[0]?.pulse?.(.6,40)})}
// a real mirror. You have no body in first person, so one is drawn only while the reflection is
const MIR=V(10.72,1.2,74.93),mirrorG=new T.Group(),twin=new Friend(scene,5);twin.tag.visible=false;mirrorG.position.copy(MIR);mirrorG.rotation.y=Math.PI;scene.add(mirrorG);addProp(mirrorG,MIR.x,MIR.z,26);
const glass=new Reflector(new T.PlaneGeometry(1.8,2.1),{textureWidth:700,textureHeight:816,clipBias:.003,color:0xc9d2d0,multisample:4});glass.position.z=.012;mirrorG.add(glass);{const dull=new T.Mesh(new T.PlaneGeometry(1.8,2.1),mat(0x55666a,{roughness:.1}));mirrorG.add(dull);for(const[w,h,x,y]of[[2,.1,0,1.1],[2,.1,0,-1.1],[.1,2.3,-.95,0],[.1,2.3,.95,0]]){const m=new T.Mesh(new T.BoxGeometry(w,h,.08),mat(0x8a6a2a,{metalness:.6,roughness:.3}));m.position.set(x,y,.02);mirrorG.add(m)}}
const reflect=glass.onBeforeRender;glass.onBeforeRender=function(...a){const hid=[];for(const h of hands)for(const o of[h.h.group,h.f])if(o.visible){o.visible=false;hid.push(o)}for(const o of[panel,tpan,black,menuS.g])if(o.visible){o.visible=false;hid.push(o)}twin.g.visible=!!twin.up;try{reflect.apply(this,a)}finally{twin.g.visible=false;for(const o of hid)o.visible=true}};
function mirrorStep(dt,e){const on=zone==0&&e.x<30&&e.z>60&&e.distanceTo(MIR)<11;glass.visible=on;twin.up=on&&!scare;if(!on){twin.g.visible=false;twin.fresh=true;return}const R=[...hands].sort((a,b)=>side(a)-side(b));twin.set('me',{n:'',r:self.rgb,e:e.toArray(),l:look.toArray(),o:xr()?0:clamp(P.eye-.6,0,1),h:R.map(h=>[...h.h.group.position.toArray(),...h.h.group.quaternion.toArray(),xr()?h.ca:h.curl,xr()?h.cb:h.curl]),a:0,w:worn()});twin.fresh=true;twin.step(dt);twin.tag.visible=false;twin.g.visible=false}
// photos of each map for the voting wall
function snapMaps(){portraits();const w=[];const keep=[lampOn];lampOn=false;scene.fog.density=.012;[[4,24,3.6*C+177,-1.1],[0,150,60,-.7],[5,108,209,-1.57],[6,222,217,.9],...PORTS.filter(p=>p.at).map(p=>[zoneAt(p.at[0],p.at[1]),p.at[0]+2.6,p.at[1],-Math.PI/2])].forEach(([q,x,z,y])=>{let p=V(x,0,z);if(zoneAt(x,z)!=q||cellAt(x,z)=='#')p=cellsOf[q][cellsOf[q].length>>1].clone();place(p,y);cam.rotation.set(-.05,0,0);cam.position.set(0,.35,0);rig.updateMatrixWorld(true);for(const h of hands)h.h.group.visible=h.f.visible=false;ren.render(scene,cam);const c=document.createElement('canvas');c.width=480;c.height=304;const g=c.getContext('2d'),s=ren.domElement,k=Math.max(480/s.width,304/s.height);g.drawImage(s,(480-s.width*k)/2,(304-s.height*k)/2,s.width*k,s.height*k);w.push(c)});scene.fog.density=.024;lampOn=keep[0];cam.position.set(0,0,0);shots=w;let i=4;for(const p of PORTS)if(p.at)p.gate.photo(w[i++])}

// ---------- co-op ----------
function snapshot(){const R=v=>Math.round(v*100)/100;return{v:net.term,d:hard,m:mons.map(m=>{const p=scare?.m==m&&savedPos?savedPos:m.g.position;return[m.on?1:0,R(p.x),R(p.z),R(m.g.rotation.y),R(m.sp||0),m.st||0,m.frozen?1:0]}),b:{p:B.ph,t:R(B.t),m:B.map,o:B.mode,n:B.n,w:B.win,i:B.inf.slice(0,CAP),l:B.pl.slice(0,CAP)}}}
function adopt(h){const N=(v,a,b)=>Number.isFinite(v)?clamp(v,a,b):a;hard=N(h.d,.5,1.5);mons.forEach((m,i)=>{const a=Array.isArray(h.m[i])?h.m[i]:[];m.on=!!a[0];m.net={x:N(a[1],0,300),z:N(a[2],0,260),r:N(a[3],-1e4,1e4),s:N(a[4],0,12),st:N(a[5],0,2),f:!!a[6]}});
 const b=h.b,S=a=>Array.isArray(a)?a.slice(0,CAP).map(String):[];if(b&&typeof b=='object'){B.ph=N(b.p,0,3)|0;B.t=N(b.t,0,ROUND);B.map=N(b.m,0,3)|0;B.mode=N(b.o,0,3)|0;B.n=N(b.n,0,1e9)|0;B.win=N(b.w,0,2)|0;B.inf=S(b.i);B.pl=S(b.l)}}
// Anti-cheat. This is a page in a browser, so it can't be perfect: it catches impossible speed and edited saves, ignores a cheater's grabs, and tells staff.
// Anti-cheat. Everyone's game watches everyone else: moving too fast, leaving the building, or arms that are far too long.
// Someone who keeps doing it is hidden and cannot touch you, and staff get a message.
function watch(f,dt){const n=f.te;if(!n)return;if(f.wp!==f.warp||!f.lastP){f.warps=(f.warps||0)+1;f.wp=f.warp;f.lastP=n.clone();f.watchT=0;return}f.watchT=(f.watchT||0)+dt;if(f.watchT<.5)return;const sp=(staffPal(f)?.5:1)*Math.hypot(n.x-f.lastP.x,n.z-f.lastP.z)/f.watchT,held=heldBy||f.wasHeld,far=!f.role&&f.arms.some(a=>a.tp&&a.tp.distanceTo(n)>1.9),out=cellAt(n.x,n.z)=='#'||n.y>H+.3||n.y<-1;f.warps=Math.max(0,(f.warps||0)-f.watchT*.2);f.lastP=n.clone();f.watchT=0;
 const why=held?'':sp>19?'moving impossibly fast':f.warps>9?'teleporting':out?'going through walls':far?'using very long arms':'';f.bad=why?(f.bad||0)+1:Math.max(0,(f.bad||0)-.1);if(f.bad>=4&&!f.flag){f.flag=true;if(staff)say(`Anti-cheat: ${f.name} (ID ${pid(f.fid)}) is ${why}.`,9);paintBoards()}}
const side=h=>xr()?(h.src?.handedness=='left'?-1:1):h.s;
function coop(dt,e){if(!net.on)return;const os=net.others().filter(o=>!o.presence.p.wt);
 for(const f of pals)if(f.peer&&!os.some(o=>o.peer==f.peer)){say(f.name+' left.',3);f.petO?.gone();f.rs=f.rk=f.lastP=undefined;f.flag=false;f.bad=0;f.free()}
 for(const o of os.slice(0,CAP-1)){let f=pals.find(f=>f.peer==o.peer);const isNew=!f;if(!f){f=pals.find(f=>!f.peer);if(!f)pals.push(f=new Friend(scene))}f.set(o.peer,o.presence.p,(p,r)=>{if(!f.md)noises.push({p,r,t:time});if(f.md==md&&!muted.has(f.peer))snd.slapAt(p,clamp(r/16,.1,.8))});if(isNew)say(f.name+' joined.',3);
  f.role=btmRole(f);watch(f,dt);f.wasHeld=pals.some(q=>q.peer&&q.gr?.[0]==f.peer)||grab?.f==f;const vis=(!f.flag||staff)&&!((staffPal(f)?f.sf:0)&1&&!staff)&&f.md==md&&zoneAt(f.e.x,f.e.z)==zone&&f.e.distanceTo(e)<70&&!(f.goneT>time);if(f.hold)f.te.copy(f.hold);f.step(dt,time,KINDS,vis);f.beam.visible=f.lamp&&f.eye.distanceTo(e)>2.6;f.tag.visible=!muted.has(f.peer)&&!(f.role&&!f.hid)&&!(f.role&&f.hid&&false);const lod=f.e.distanceTo(e)>9||lite;if(f.lod!==lod){f.lod=lod;f.g.traverse(o=>{if(o.isSkinnedMesh&&o.parent.children.filter(c=>c.isSkinnedMesh).indexOf(o)>(lod?2:99))o.visible=false;else if(o.isSkinnedMesh)o.visible=true})}
  // players who are monsters stomp and growl like the real thing
  if(f.role&&!f.hid&&f.body&&vis&&!muted.has(f.peer)){const k=f.body.k,h2=Math.floor(f.body.ph*2);if(h2!=f.st2){f.st2=h2;if(f.e.distanceTo(e)<20)snd.step(f.eye,k,f.body.sp)}if((f.gt=(f.gt??3)-dt)<0){f.gt=4+rnd(6);if(f.e.distanceTo(e)<18)snd.voice(f.eye,k)}}
  palStaff(f);
  (f.petO??=new Pet()).step(dt,f.pet,rgb(String(f.ck).split(',').map(Number)),+String(f.wk).split(',')[0],f.eye,f.yaw||0,vis&&!(f.md&&B.ph==3&&btmLive(f)));
  if(f.rp&&f.rp[2]!==f.rs){const first=f.rs===undefined;f.rs=f.rp[2];const k=f.rp[1]|0;if(!first&&f.role&&!f.flag&&k>=0&&k<6){if(f.rp[0]==myId()){if((inRound||md==2)&&!amMon()&&f.e.distanceTo(e)<6+(f.reach||0))hurt(f,k)}else{const v=pals.find(v=>v.peer==f.rp[0]);if(v&&v.g.visible)tear(v,k)}}}else if(f.rs===undefined)f.rs=f.rp?f.rp[2]:0;
  if(f.rr&&f.rr[1]!==f.rk){const first=f.rk===undefined;f.rk=f.rr[1];if(staff&&!first){const w=REASONS[f.rr[2]|0]||REASONS[0],n=String(f.rr[0]).slice(0,14);say(`Report: ${f.name} reported ${n} for ${w.toLowerCase()}.`,7);reports.unshift({n,id:pid(f.rr[3]),w,by:f.name});reports.length=Math.min(reports.length,30);store('s9reports',JSON.stringify(reports));paintReports()}}else if(f.rk===undefined)f.rk=0}
 const b=net.best();if(b&&!b.me){net.claimed=false;host=false;net.idle=0;adopt(b.h)}else if(b)host=true;
 else{net.idle+=dt;const rank=net.others().filter(o=>(o.presence.p.t||0)<net.t).length;if(net.idle>1+rank*1.5&&gap<=0){net.claim();host=true;for(const m of mons){m.path=null;m.goal=null;m.alert=0;m.state='patrol'}}}
 net.send(dt,pack({name:self.name.trim()||'APE',rgb:self.rgb,tick:++tickN%1e6,t:net.t,e,look,drop:xr()?0:clamp(P.eye-.6,0,1),hands:[...hands].sort((a,b)=>side(a)-side(b)).map(h=>({pos:h.h.group.position,q:h.h.group.quaternion,a:xr()?h.ca:h.curl,b:xr()?h.cb:h.curl})),lamp:lampOn,vr:xr(),nz,nr,caught:!!scare||!started,md,infN,infBy,mk:self.mon,wear:self.wear,ham:hamHeld?side(hamHeld):0,extra:{wt:started?0:1,f:self.id,L:staff?1e9:lvl(),P:self.pet,vt:vote,vm:vote2,of:self.off?1:0,dd:deadN,lm:limbs,gr:grab?.p?[grab.f.peer,...grab.p.toArray().map(v=>Math.round(v*100)/100)]:null,rp:ripN,sh:shifted?1:0,rr:rrN,W:warp,sk:md==2?sand.kind:-1,sb:md==2?sand.pack():null,sr:sand.ev,sf:staff?(mods.ghost?1:0)|(mods.big?2:0)|(mods.gold?4:0)|(mods.party?8:0)|(mods.dark?16:0)|(mods.freeze?32:0):0,fx:fxN,mg:mgN}}),host?snapshot():null)}

// ---------- loop ----------
let cardT=0,near0=false,slow=0,frames=0,acc=0,staffT=0;
function tick(dt){time+=dt;U.time.value=time;
 const f1=Math.sin(time*23)*Math.sin(time*7.1)*Math.sin(time*2.3),blinkL=calm?.7:(f1>.12?.12:1)*(Math.sin(time*61)>.9?.6:1);U.g.value.set(1,blinkL,.75+.25*Math.sin(time*2));
 let near=99;gap=Math.max(0,gap-dt);
 if(scare)scareStep(dt);else if(mode=='play'){xr()?moveVR(dt):moveDesk(dt)}
 rig.updateMatrixWorld(true);let e=eye();cam.getWorldDirection(look);if(zoneAt(e.x,e.z)!=zone)zone=level.cull(e);
 if(host){const ps=players(e),ice=mods.freeze||pals.some(f=>f.peer&&staffPal(f)&&f.sf&32);for(const m of mons)if(scare?.m!=m){if(ice){m.sp=0;m.st=0}else think(m,dt,ps)}hostBTM(dt)}else{B.t=Math.max(0,B.t-dt)}
 for(const m of mons){const d=show(m,dt,e);if(d<near)near=d}noises=noises.filter(n=>time-n.t<.25);
 if(md==1)localBTM(dt,e);else if(md==2)sandStep(dt,e);liftStep(dt,e);loadStep(dt,e);e=eye();coinStep(dt,e);mineStep(dt,e);coop(dt,e);stageStep(dt,e);gore.step(dt,solid);if(md==1)for(const f of pals)if(f.peer&&f.role)near=Math.min(near,f.e.distanceTo(e));if(dressed!=(look3()?KIND().kind:0))dress();
 if(!md&&Math.random()<dt*.04)snd.far();
 forearms();hammerStep(dt,e);staffStep(dt,e);pingStep(e);pc0.update(dt,e);const aimB=!xr()&&(pickM?.visible||tool||md==2||look3()||menuS.g.visible||buttons.some(b=>b.g.visible&&b.g.position.distanceTo(e)<3)||screens.some(b=>b.g.visible&&b!=menuS&&b.g.getWorldPosition(V()).distanceTo(e)<4.5));$('dot').hidden=!((pc0.near||aimB||hamHeld)&&locked);if(pc0.near&&!near0)say(xr()?'Poke the keys to set your name, color or code.':touch?'Tap the keys to set your name, color or code.':'Click the keys, or press E to type.',5);near0=pc0.near;
 if(xr()&&pc0.near)hands.forEach((h,i)=>{if(h.src&&pc0.poke(i,h.h.tip(V())))h.src.gamepad?.hapticActuators?.[0]?.pulse?.(.5,30)});
 if((staffT-=dt)<0&&!md&&e.distanceTo(V(4.5*C,1,24.6*C))<2.2){staffT=8;if(!staff)say('Staff only. The owner of the game can open this.',4)}
 flick=near<7&&!calm&&Math.random()<(7-near)*.02?.15:Math.min(1,flick+dt*9);
 const on=lampOn?1:0;lamp.intensity=on*4.5*flick*(.6+.4*U.bri.value);dust.on.value=on*flick;dust.e.value.copy(e);dust.d.value.copy(look);dust.t.value=time;
 const r=V(0,.1,0).applyQuaternion(cam.getWorldQuaternion(new T.Quaternion()));lamp.position.copy(e).add(r);const tg=lamp.position.clone().addScaledVector(look,5);lamp.target.position.distanceTo(tg)>14||xr()?lamp.target.position.copy(tg):lamp.target.position.lerp(tg,1-Math.exp(-dt*14));lamp.target.updateMatrixWorld();
 level.update(time,U);snd.update(e,look,near,started,dt);if(started)snd.mus?.at(zone==0?V(57.4,.8,60.6):null),snd.mus?.tick(scare||crashed?'none':md==1&&inRound||!md&&zone<3&&near<9&&!(SAFE+'E').includes(cellAt(e.x,e.z))&&mons.some(m=>m.on&&m.st==1&&m.g.visible)?'chase':zone==10?'sand':zone==7||zone==8?'mines':(SAFE+'E').includes(cellAt(e.x,e.z))||zone==3||zone==9?(boxOn?'lobby':'none'):'lab');
 if((acc+=dt)>.25){acc=0;if((cardT-=.25)<0){cardT=2;net.card({i:self.id,n:self.name.trim()||'APE',c:net.code,q:net.others().length+1})}level.cull(e);hud();labStatus();const zn=cellAt(e.x,e.z);if('XBZY'.includes(zn))drawMap(level.feed.canvas,true);mons.forEach((m,i)=>level.booths[i].material.color.set(m.on?0xff2a1a:0x35d58c));if(!$('map').hidden)drawMap()}
 sayT-=dt;if(sayT<0){$('say').style.opacity=0;panel.visible=false}else if(xr())panel.visible=true;tpan.visible=xr()&&!!ttx;
 post.set(near<8?1-near/8:0,time)}
let prev=performance.now();
function frame(now){if(crashed)return;const raw=Math.max(0,(now-prev)/1000);prev=now;if(raw>1)gap=2;const dt=Math.min(raw,.05)||.016;tick(dt);xr()?ren.render(scene,cam):post.render();
 if(!xr()&&!document.hidden){slow+=raw;if(++frames==50){if(slow/50>.024&&ratio>.55){ratio*=.8;size()}slow=frames=0}}}
booted=true;labels();dress();paintStaff();paintSand();paintBoards();paintVote();if(tampered)setTimeout(()=>say('Your save was edited outside the game, so your money and level were reset.',9),1500);if(fresh){save();setTimeout(()=>say('New account made for this device. You start with 1,000 coins and 10 metila. Set your name at the lobby computer.',9),1500)}navigator.storage?.persist?.().catch(()=>{});snapMaps();level.keep(0);paintSand();$('load').remove();begin();$('bld').onclick=e=>{gore.on=!gore.on;e.target.setAttribute('aria-pressed',gore.on)};$('start').hidden=false;
ren.setAnimationLoop(frame);
net.onKick=crash;
net.init(()=>{who();if(net.room&&!ready&&!busy&&!trip)setTimeout(()=>{if(trip)return;ready=1;online();who()},2500);if(!net.room)ready=0});setInterval(()=>{if(!$('menu').hidden)who()},2000);
(async()=>{let ok=!window.claude?.use;if(!ok)try{const u=await window.claude.use('user');ok=!!(u&&await u.canEdit())}catch(e){}staff=ok=ok||isStaff(self.id);topUp();level.staffDoor.set(!ok);labels();hud()})();
(async()=>{if(!navigator.xr)return;try{if(await navigator.xr.isSessionSupported('immersive-vr'))autoVR();else $('snote').textContent='This is a VR game. Open this page in the browser on your headset to play.'}catch(e){$('snote').textContent='This view does not allow VR. Open the page in its own tab in the headset browser.'}})();
window.sublevel={sand,PORTS,items,useTool,paintSand,get load(){return load},get tool(){return tool},power,startLoad,snd,hopVR,autoVR,stores,fmt,twin,glass,worn,tryOn,npc,T,rig,cam,P,mons,level,U,hands,tick,begin,play,key,post,ren,scene,vel,pals,net,eye,self,buttons,screens,wall,boards,staffS,menuS,lockS,shop1,shop2,shop3,mine,mods,toggle,gore,KINDS,rip,ripKey,clickGrab,shift,equipHammer,strike,friendList,paintBoards,hands,lvl,get grab(){return grab},get limbs(){return limbs},get heldBy(){return heldBy},get inRound(){return inRound},get shots(){return shots},get deadN(){return deadN},set lastVote(v){vote=[B.n,v]},set lastMode(v){vote2=[B.n,v]},joinCode,setMode,route,cellsOf,mannequin,pc:pc0,save,crash,reward,place,labels,get B(){return B},get md(){return md},get host(){return host},get zone(){return zone},get boost(){return boost},get scare(){return scare},get staff(){return staff},set staff(v){staff=v;topUp();level.staffDoor.set(!v);labels()},get crashed(){return crashed},amMon,set lamp(v){lampOn=v},useKey,hammer,stop(){ren.setAnimationLoop(null)},draw(){post.render()},get mode(){return mode}};
