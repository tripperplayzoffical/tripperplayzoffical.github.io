// Sandbox: spawn any monster for free, watch it, take it apart, or be it. What you spawn is shown to everyone in the sandbox.
import * as T from 'three';
import {makeCreature,joint,limb} from './creatures.js';
import {Friend} from './coop.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),TAU=Math.PI*2,num=(v,a,b)=>Number.isFinite(v)?Math.max(a,Math.min(b,v)):0,R2=v=>Math.round(v*100)/100;
export const APE=9,MAX=5,HOME=[203.5,154.5],AI=['STAND','WALK','CHASE'],SIZES=[['SMALL',.5],['NORMAL',1],['HUGE',1.35]];
const PNAME=['lower arm','lower arm','upper arm','upper arm','head','in half','leg','leg'];
const tall=[2.2,1.9,.95,.65,1.85,1.35,2.05,.65,2.1,.6];
class Mon{
 constructor(w,id,kind,x,z,scale){Object.assign(this,{w,id,kind,x,z,scale,yaw:0,sp:0,st:0,mask:0,ph:0,t:0,say:2+Math.random()*4,dead:0,gone:false});const S=w.scene;
  if(kind==APE){this.f=new Friend(S,3);this.f.lm=0;this.f.peer='dummy'+id;this.col=[[7,5,3],[3,5,8],[4,7,4],[8,4,3]][id%4]}else{this.key=w.kinds[kind].kind;this.c=makeCreature(this.key,true);this.c.group.scale.setScalar(scale);S.add(this.c.group)}}
 remove(){this.gone=true;if(this.c)this.w.scene.remove(this.c.group);if(this.f)this.w.scene.remove(this.f.g)}
 pos(){return V(this.x,0,this.z)}
 // where each part can be grabbed, or null if it is not there (any more)
 point(k){if(this.dead)return null;if(this.f)return k<6&&!(this.mask>>k&1)&&!(k<2&&this.mask>>(k+2)&1)?this.w.points(this.f)[k]:null;if(this.mask>>k&1||k<2&&this.mask>>(k+2)&1)return null;const b=joint(this.c,k);if(!b)return null;const p=b.getWorldPosition(V());if(k==4)return this.c.headPos(V());if(k==5)return p;const n=b.children.find(o=>o.isBone);return n?p.lerp(n.getWorldPosition(V()),.6):p}
 // plays the tear for whoever is looking; the owner's game decides when it happens
 tear(k){if(this.mask>>k&1||this.dead||this.gone)return false;const g=this.w.gore,out=V(Math.sin(this.yaw),0,Math.cos(this.yaw)).multiplyScalar(1.2);
  if(this.f){this.mask|=1<<k;this.w.tearApe(this.f,k);if(k>3){this.dead=.01;this.f.g.visible=false}return true}
  const b=joint(this.c,k);if(!b)return false;this.mask|=1<<k;this.c.group.updateMatrixWorld(true);const p=b.getWorldPosition(V()),q=b.getWorldQuaternion(new T.Quaternion()),L=limb(this.c,k,this.key),side=k%2?1:-1;
  g.burst(p,k==5?220:k==4?150:90,V(0,k==4?2:1,0),1.1*this.scale);g.stain(p.x,p.z,(k==5?2.2:1.1)*this.scale);
  if(L){L.g.scale.setScalar(this.scale);L.g.quaternion.copy(q);g.loose(L.g,p,k==4?V(out.x*.4,1.4,out.z*.4):V(out.x+side*Math.cos(this.yaw)*.9,.3,out.z-side*Math.sin(this.yaw)*.9),L.r)}
  if(k==5){const M=limb(this.c,k,this.key,true);if(M){M.g.scale.setScalar(this.scale);M.g.rotation.y=this.yaw;g.loose(M.g,p.clone().add(V(0,-.12,0)),V(),M.r)}this.c.group.visible=false;this.dead=.01}
  else{b.scale.setScalar(.0001);if(g.on&&b.parent){const s=new T.Mesh(new T.SphereGeometry(L?L.r*.95:.06,14,10),g.meat);s.position.copy(b.position);s.userData.stump=1;b.parent.add(s)}if(k==4)this.dead=.01}
  this.w.snd.rip(p);this.w.snd.die(p,this.key);return true}
 // owner only: where to go
 think(dt,mode,targets,near){this.t-=dt;this.st=0;let want=0;if(this.dead){this.sp=0;return}const legs=(this.mask>>6&1)+(this.mask>>7&1),run=this.f?2.4:this.w.kinds[this.kind].run||4;
  if(mode==2){let b=null,bd=26;for(const p of targets){const d=Math.hypot(p.x-this.x,p.z-this.z);if(d<bd){bd=d;b=p}}if(b){this.go=b.clone();want=bd>1.5*Math.max(.7,this.scale)?Math.min(4.6,Math.max(2,run)):0;this.st=1;if(!this.was){this.was=1;if(this.key)this.w.snd.roar(this.pos(),this.key)}}else this.was=0}
  else if(mode==1){this.was=0;if(!this.go||this.t<0||Math.hypot(this.go.x-this.x,this.go.z-this.z)<.7){this.t=5+Math.random()*5;this.go=V(199+Math.random()*88,0,146+Math.random()*17)}want=this.f?1.2:1.5}else{this.was=0;this.go=near||null}
  want*=legs==2?.35:legs?.6:1;if(this.go){let a=Math.atan2(this.go.x-this.x,this.go.z-this.z)-this.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));this.yaw+=Math.max(-dt*5,Math.min(dt*5,a));want*=Math.max(.1,Math.cos(a))}
  this.sp+=(want-this.sp)*Math.min(1,dt*5);const b=V(this.x+Math.sin(this.yaw)*this.sp*dt,.5,this.z+Math.cos(this.yaw)*this.sp*dt);const x0=b.x,z0=b.z;this.w.pushOut(b,.34*Math.max(.7,this.scale));if(Math.hypot(b.x-x0,b.z-z0)>.004)this.t-=dt*4;this.x=num(b.x,195.6,290.4);this.z=num(b.z,144.6,164.4)}
 show(dt,time,e){const far=Math.hypot(this.x-e.x,this.z-e.z);if(this.dead)this.dead+=dt;
  if(this.f){const f=this.f,a=this.yaw+Math.PI,s=Math.sin(a),c=Math.cos(a),v=Math.min(1,this.sp/2);this.ph+=this.sp*dt*2.2;const h=[-1,1].map(k=>{const sw=Math.sin(this.ph+(k>0?3.14:0))*.2*v,lx=k*.3,lz=-.2+sw,up=Math.max(0,Math.cos(this.ph+(k>0?3.14:0)))*.12*v;return[this.x+lx*c+lz*s,.07+up,this.z-lx*s+lz*c,0,Math.sin(a/2),0,Math.cos(a/2),.5,.5]});const lm=f.lm;f.set(f.peer,{n:'TEST APE',r:this.col,e:[this.x,.6,this.z],l:[-s,0,-c],o:0,h,a:0,w:[-1,-1,-1]});f.lm=lm;f.step(dt,time,this.w.kinds,!this.dead);return}
  const g=this.c.group;if(this.mask>>5&1)return;g.position.x+=(this.x-g.position.x)*(this.set?Math.min(1,dt*12):1);g.position.z+=(this.z-g.position.z)*(this.set?Math.min(1,dt*12):1);this.set=true;
  if(this.dead){const q=Math.min(1,this.dead/.7);g.rotation.set(-Math.PI/2*q*q,this.yaw,0,'YXZ');g.position.y=.16*q*this.scale;return}
  const a=this.yaw-g.rotation.y;g.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*10);const o=this.ph;this.ph+=this.sp*dt*.62/this.scale;if(Math.floor(this.ph*2)!=Math.floor(o*2)&&far<18)this.w.snd.step(g.position,this.key,this.sp);
  if(far<40)this.c.animate(this.ph,this.sp,time+this.id,this.st?1:.35,false,e);const legs=(this.mask>>6&1)+(this.mask>>7&1);if(legs)g.rotation.z=Math.sin(this.ph*TAU)*.06*legs;if(legs==2)g.position.y=-.42*tall[this.kind]*this.scale;
  if((this.say-=dt)<0){this.say=4+Math.random()*7;if(far<16)this.w.snd.voice(g.position,this.key)}}
}
export class Sandbox{
 // w: what the rest of the game lends us
 constructor(w){Object.assign(this,{w,sel:0,mode:0,size:1,kind:-1,own:[],their:new Map(),n:0,ev:null,es:0,pull:null,seen:{}})}
 get all(){return[...this.own,...this.their.values()]}
 names(){return[...this.w.kinds.map(k=>k.name),'Test ape']}
 spawn(at){if(this.own.length>=MAX){this.own.shift().remove();this.w.say(`Only ${MAX} at a time, so the oldest one is gone.`,3)}const i=this.n++%1000,k=[0,-3,3,-5.5,5.5][i%5],m=new Mon(this.w,i,this.sel,at?.x??228+(i*3.1)%7,at?.z??154.5+k,SIZES[this.size][1]);m.yaw=-Math.PI/2;this.own.push(m);this.w.snd.play('pop',m.pos());if(m.key)this.w.snd.voice(m.pos(),m.key);this.w.say(`${this.names()[this.sel]} is here. ${this.w.xr()?'Grip a part and pull it off.':'Aim at a part and click to rip it off.'}`,4);return m}
 clear(){this.own.forEach(m=>m.remove());this.own=[]}
 leave(){this.clear();for(const m of this.their.values())m.remove();this.their.clear();this.kind=-1;this.pull=null;this.ev=null}
 rip(m,k){if(this.own.includes(m)){if(m.tear(k)){this.w.say(k==5?`You ripped ${this.names()[m.kind]} in half!`:k==4?`You ripped off its head!`:`Ripped off its ${PNAME[k]}.`,2);return true}return false}for(const[key,q]of this.their)if(q===m){this.ev=[key.split('|')[0],m.id,k,++this.es];return true}return false}
 pick(fn){let b=null;for(const m of this.all){if(m.dead||m.gone)continue;for(let k=0;k<8;k++){const p=m.point(k);if(!p)continue;const s=fn(p,k);if(s!==false&&(!b||s<b.s))b={m,k,s,p}}}return b}
 click(o,d){const b=this.pick((p,k)=>{const v=p.clone().sub(o),t=v.dot(d);if(t<.1||t>3.4)return false;const r=v.addScaledVector(d,-t).length();return r<(k==5?.24:.3)?r+t*.02:false});if(!b)return false;this.rip(b.m,b.k);return true}
 // everything we send to others: a short list, one row per monster
 pack(){return this.own.filter(m=>!m.gone).map(m=>[m.id,m.kind,R2(m.x),R2(m.z),R2(m.yaw),R2(m.sp),m.st,m.mask,R2(m.scale)])}
 hear(pals,me,on){const live=new Set();if(on)for(const f of pals){if(!f.peer||f.md!=2||!Array.isArray(f.sb))continue;for(const a of f.sb.slice(0,MAX)){if(!Array.isArray(a)||!a.every(Number.isFinite))continue;const key=f.peer+'|'+(a[0]|0),kind=num(a[1],0,APE)|0;live.add(key);let m=this.their.get(key);if(!m){m=new Mon(this.w,a[0]|0,kind,num(a[2],195,291),num(a[3],144,165),num(a[8],.4,1.5)||1);m.first=1;this.their.set(key,m)}m.x=num(a[2],195,291);m.z=num(a[3],144,165);m.yaw=num(a[4],-1e4,1e4);m.sp=num(a[5],0,8);m.st=a[6]?1:0;const mask=num(a[7],0,255)|0;for(let k=0;k<8;k++)if(mask>>k&1&&!(m.mask>>k&1)&&!m.dead)m.tear(k)}
   if(Array.isArray(f.sr)&&f.sr[3]!==this.seen[f.peer]){const first=this.seen[f.peer]===undefined;this.seen[f.peer]=f.sr[3];if(!first&&f.sr[0]===me){const m=this.own.find(m=>m.id===f.sr[1]);if(m&&f.sr[2]>=0&&f.sr[2]<8)m.tear(f.sr[2]|0)}}else if(this.seen[f.peer]===undefined)this.seen[f.peer]=0}
  for(const[k,m]of this.their)if(!live.has(k)){m.remove();this.their.delete(k)}}
 step(dt,time,e,runners,hands){for(const m of[...this.own]){m.think(dt,this.mode,runners,e);if(m.dead>14){m.remove();this.own.splice(this.own.indexOf(m),1)}}for(const m of this.all)m.show(dt,time,e);
  if(!hands)return;for(const h of hands){const g=h.cb>.7,edge=g&&!h.old.sg;h.old.sg=g;const buzz=(a,b)=>h.src?.gamepad?.hapticActuators?.[0]?.pulse?.(a,b);
   if(edge&&!h.busy){const b=this.pick((p,k)=>{const d=p.distanceTo(h.pos),r=(k==5?.34:.42)*(h.reach||1);return d<r?d:false});if(b){h.pull={m:b.m,k:b.k,from:h.pos.clone().sub(e)};buzz(.4,40)}}
   if(!g)h.pull=null;else if(h.pull&&h.pos.clone().sub(e).distanceTo(h.pull.from)>.24*(h.reach||1)){const q=h.pull;h.pull=null;buzz(1,120);this.rip(q.m,q.k)}}}
}
