// Co-op: every player shares one object ("presence"). One player hosts the monsters; if they drop out, another takes over.
import * as T from 'three';
import {wearing,allowed,makeHammer} from './things.js';
import {rgb} from './computer.js';
import {makeApe,makeHand,makeForearm,makeCreature} from './creatures.js';
const num=(v,a=-500,b=500)=>Number.isFinite(v)?Math.max(a,Math.min(b,v)):0,r2=v=>Math.round(v*100)/100,r3=v=>Math.round(v*1000)/1000;
export class Net{
 constructor(){this.base=this.room=null;this.code='';this.on=false;this.term=0;this.claimed=false;this.top=0;this.idle=0;this.sendT=0}
 async init(changed){try{this.base=this.room=await window.claude?.use?.('room')||null}catch(e){this.room=null}if(this.room){const dead=()=>{this.room=null;this.on=false;changed()};this.room.onPeers(changed,dead);this.hear(this.room);this.room.onConnection(changed,dead)}changed()}
 // codes are named rooms: only pages that joined the same name hear each other
 async go(code,changed){this.leave();const old=this.room;if(!this.base)throw 0;const r=code?await this.base.join('code-'+code.toLowerCase()):this.base;if(old&&old!==this.base&&old!==r)old.leave().catch(()=>{});this.room=r;this.code=code;this.top=this.term=0;
  if(code)this.hear(r);if(code)r.onPeers(changed,()=>{if(this.room===r){this.on=false;this.room=this.base;this.code='';changed('lost')}});changed()}
 // only the owner and editors may send this topic: the platform drops it from anyone else
 hear(r){r.on?.('kick',m=>{if(this.room===r&&!m.sameTab&&m.data&&m.data.to===this.me())this.onKick?.()})}
 kick(peer){return this.room.emit('kick',{to:peer})}
 all(){return this.room?this.room.peers().filter(p=>!p.sameTab&&p.kind=='viewer'):[]}
 me(){return this.room?.peers().find(p=>p.sameTab)?.peer||''}
 others(){const n=Date.now();return this.all().filter(p=>p.presence.p&&typeof p.presence.p=='object'&&n-p.updatedAt<6000)}
 // newest term wins; ties go to whoever started first, so two simultaneous starts settle themselves
 best(){let b=this.claimed?{me:true,peer:this.me(),v:this.term,t:this.t}:null;for(const p of this.others()){const h=p.presence.h;if(!h||typeof h!='object'||!Array.isArray(h.m))continue;const v=num(h.v,0,1e6);this.top=Math.max(this.top,v);const t=num(p.presence.p.t,0,1e15);if(!b||v>b.v||(v==b.v&&(t<b.t||(t==b.t&&p.peer<b.peer))))b={peer:p.peer,v,h,t}}return b}
 start(){this.on=true;this.t=Date.now();this.claimed=false;this.idle=0}
 claim(){this.term=++this.top;this.claimed=true}
 send(dt,p,h){this.sendT-=dt;if(this.sendT>0||!this.room)return;this.sendT=.05;this.room.presence({p,h:h||null}).catch(()=>{})}
 // a tiny card in the open room, so friends can see who is around and which lab they are in
 card(c){this.base?.presence({me:c}).catch(()=>{})}
 online(){return this.base?this.base.peers().filter(p=>!p.sameTab&&p.presence.me&&typeof p.presence.me=='object').map(p=>({peer:p.peer,id:String(p.presence.me.i||''),n:String(p.presence.me.n||'').slice(0,14),c:String(p.presence.me.c||'').replace(/[^A-Z0-9]/g,'').slice(0,12),q:num(p.presence.me.q,0,99)})):[]}
 leave(){if(this.on)this.room?.presence({p:null,h:null}).catch(()=>{});this.on=this.claimed=false}}
export function pack(o){const h=o.hands.map(h=>[...h.pos.toArray().map(r2),...h.q.toArray().map(r3),r2(h.a),r2(h.b)]);return{...o.extra,n:o.name,r:o.rgb,k:o.tick,t:o.t,e:o.e.toArray().map(r2),l:o.look.toArray().map(r3),o:r2(o.drop),h,a:o.lamp?1:0,v:o.vr?1:0,z:[o.nz,r2(o.nr)],d:o.md,i:o.infN,b:o.infBy,m:o.mk,w:o.wear,H:o.ham,x:o.caught?1:0}}
export class Friend{
 constructor(scene,n=5){this.scene=scene;this.g=new T.Group();this.ape=makeApe({n:n+2});this.g.add(this.ape.group);this.arms=[-1,1].map(s=>{const h=makeHand({fur:0xb0aaa4,n}),f=makeForearm({fur:0xb0aaa4,n}),u=makeForearm({fur:0xb0aaa4,n,upper:1});h.group.scale.set(-s*1.15,1.15,1.15);this.g.add(h.group,f,u);return{s,h,f,u,p:new T.Vector3(),q:new T.Quaternion()}});
  this.cv=document.createElement('canvas');this.cv.width=512;this.cv.height=96;this.tx=new T.CanvasTexture(this.cv);this.tag=new T.Sprite(new T.SpriteMaterial({map:this.tx,transparent:true,fog:false,depthWrite:false}));this.tag.scale.set(.8,.15,1);this.g.add(this.tag);
  this.lens=new T.Mesh(new T.SphereGeometry(.022,12,8),new T.MeshBasicMaterial({color:new T.Color(3,2.7,2.1)}));this.ape.head.add(this.lens);this.lens.position.set(0,.13,-.12);
  const cg=new T.ConeGeometry(.9,4,20,1,true);cg.translate(0,-2,0);cg.rotateX(Math.PI/2);cg.rotateY(0);this.beam=new T.Mesh(cg,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying float d;void main(){d=length(position)/4.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float d;void main(){gl_FragColor=vec4(vec3(1.,.92,.75)*.045*pow(max(0.,1.-d),2.),1.);}'}));this.beam.position.copy(this.lens.position);this.ape.head.add(this.beam);
  scene.add(this.g);this.e=new T.Vector3();this.look=new T.Vector3(0,0,-1);this.eye=new T.Vector3();this.free()}
 free(){this.peer=null;this.role=false;this.g.visible=false;if(this.body)this.body.c.group.visible=false;this.fresh=true;this.nz=null;this.name=''}
 label(n){this.name=n;const g=this.cv.getContext('2d');g.clearRect(0,0,512,96);g.font='600 54px Saira,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=10;g.strokeStyle='#000b';g.strokeText(n,256,50,490);g.fillStyle='#fff';g.fillText(n,256,50,490);this.tx.needsUpdate=true}
 set(peer,d,noise=()=>{}){if(this.peer!==peer){this.peer=peer;this.ck=null}
  const cr=[0,1,2].map(i=>Math.round(num(d.r?.[i],0,9)));if(cr.join()!==this.ck){this.ck=cr.join();const t=rgb(cr);this.g.traverse(o=>{if(o.isSkinnedMesh)o.material.color.copy(t);else if(o.material?.userData.lid)o.material.color.set(0x453832).multiplyScalar(.75).multiply(t)})}
  let n=String(d.n||'Friend').slice(0,14);if(this.clean)n=this.clean(n,d);if(n!==this.name)this.label(n);const a=(v,i,l,h)=>num(Array.isArray(v)?v[i]:0,l,h);
  this.te=new T.Vector3(a(d.e,0),a(d.e,1,0,4),a(d.e,2));this.look.set(a(d.l,0,-1,1),a(d.l,1,-1,1),a(d.l,2,-1,1));if(this.look.lengthSq()<.01)this.look.set(0,0,-1);this.look.normalize();this.drop=num(d.o,0,1);this.lamp=!!d.a;this.vr=!!d.v;this.caught=!!d.x;this.md=num(d.d,0,2)|0;this.sk=this.md==2?num(d.sk,-1,9)|0:-1;this.sf=num(d.sf,0,63)|0;this.fx=Array.isArray(d.fx)?d.fx:null;this.mg=Array.isArray(d.mg)?d.mg:null;this.infN=num(d.i,-1,1e9);this.infBy=String(d.b||'');this.mk=this.sk>=0?this.sk:num(d.m,0,9)|0;this.ham=num(d.H,-1,1);const w=[0,1,2].map(i=>Number.isInteger(d.w?.[i])&&(d.f===undefined||allowed(d.w[i],d.f,d.L))?d.w[i]:-1);if(w.join()!==this.wk){this.wk=w.join();wearing(this.ape.head,w.slice(0,2));for(const m of this.arms)wearing(m.h.group,[w[2]])}
  this.fid=String(d.f||'').slice(0,24);this.lv=num(d.L,0,1e9);this.pet=num(d.P,-1,9)|0;this.vt=d.vt;this.vm=d.vm;this.off=!!d.of;this.dead=num(d.dd,-1,1e9);this.lm=num(d.lm,0,63)|0;this.gr=Array.isArray(d.gr)?d.gr:null;this.rp=Array.isArray(d.rp)?d.rp:null;this.hid=!!d.sh;this.rr=Array.isArray(d.rr)?d.rr:null;this.warp=num(d.W,0,1e9);this.pk=num(d.K,-1,9)|0
  this.arms.forEach((m,i)=>{const h=d.h?.[i];m.tp=new T.Vector3(a(h,0),a(h,1,-1,4),a(h,2));m.tq=new T.Quaternion(a(h,3,-1,1),a(h,4,-1,1),a(h,5,-1,1),a(h,6,-1,1));if(m.tq.lengthSq()<.1)m.tq.set(0,0,0,1);m.tq.normalize();m.a=a(h,7,0,1);m.b=a(h,8,0,1)});
  const z=num(d.z?.[0],0,1e9);if(this.nz!==null&&z!==this.nz)noise(this.te.clone(),num(d.z?.[1],0,14));this.nz=z;this.e.copy(this.te)}
 // time and mons are only passed for real players, who may be playing a monster
 step(dt,time,mons,seen=true){const k=this.fresh||this.eye.distanceTo(this.te)>3?1:1-Math.exp(-dt*16);if(this.hold){this.te.copy(this.hold);this.te.y+=.25+this.drop;this.eye.copy(this.te)}this.fresh=false;this.g.visible=!this.caught&&seen;const old=this.eye.clone();this.eye.lerp(this.te,k);const y=this.eye.y-this.drop,yaw=Math.atan2(-this.look.x,-this.look.z);
  this.yaw=k==1?yaw:(this.yaw||0)+Math.atan2(Math.sin(yaw-(this.yaw||0)),Math.cos(yaw-(this.yaw||0)))*k;this.ape.group.position.set(this.eye.x,y,this.eye.z);this.ape.group.rotation.y=this.yaw;const pi=Math.asin(this.look.y);this.ape.head.rotation.x+=(pi-this.ape.head.rotation.x)*k;const sp=this.eye.distanceTo(old)/Math.max(dt,.001);this.ape.body.rotation.x+=(Math.min(.35,sp*.05)-this.ape.body.rotation.x)*.1;
  this.ape.live(performance.now()/1000,sp,dt);this.lens.visible=this.beam.visible=this.lamp;this.tag.position.set(this.eye.x,y+.42,this.eye.z);const rx=Math.cos(this.yaw),rz=-Math.sin(this.yaw);
  if(mons){const mk=this.role&&!this.hid?mons[this.mk]?.kind||'':'';if(mk&&this.body?.k!=mk){if(this.body)this.scene.remove(this.body.c.group);const c=makeCreature(mk);this.scene.add(c.group);this.body={k:mk,c,ph:0}}if(this.body){const b=this.body,on=!!mk&&this.g.visible;b.c.group.visible=on;if(on){b.sp=(b.sp||0)+(Math.min(8,sp)-(b.sp||0))*Math.min(1,dt*8);b.ph+=b.sp*dt*.62;b.c.group.position.set(this.eye.x,0,this.eye.z);b.c.group.rotation.y=this.yaw+Math.PI;b.c.animate(b.ph,b.sp,time,b.sp>1.5?1:.4,false,this.eye)}}const ape=!mk;this.ape.group.visible=ape;for(const m of this.arms){const i=m.s<0?0:1,up=this.lm>>(2+i)&1,lo=up||this.lm>>i&1;m.h.group.visible=m.f.visible=ape&&!lo;m.u.visible=ape&&!up}
   if(this.ham&&!this.hm){this.hm=makeHammer();this.g.add(this.hm)}if(this.hm){this.hm.visible=!!this.ham;const a=this.arms[this.ham<0?0:1];this.hm.position.copy(a.h.group.position);this.hm.quaternion.copy(a.q)}}
  for(const m of this.arms){if(this.hold)m.p.copy(m.tp);m.p.lerp(m.tp,k);m.q.slerp(m.tq,k);m.h.group.position.copy(m.p);m.h.group.position.y-=this.drop;m.h.group.quaternion.copy(m.q);m.h.curl(m.a,m.b,m.b*.6);
   m.sh=null;const w=new T.Vector3(0,0,.07).applyQuaternion(m.q).add(m.h.group.position),sh=new T.Vector3(this.eye.x+rx*m.s*.19,y-.21,this.eye.z+rz*m.s*.19),d=w.distanceTo(sh),L=Math.max(.27,d/2+.002),el=w.clone().add(sh).multiplyScalar(.5),b=Math.sqrt(Math.max(0,L*L-d*d/4));el.x+=rx*m.s*b*.8;el.z+=rz*m.s*b*.8;el.y-=b*.35;m.sh=sh;m.el=el;
   for(const[o,p,q]of[[m.f,w,el],[m.u,el,sh]]){o.position.copy(p);o.lookAt(q);o.scale.z=Math.max(.3,p.distanceTo(q)/.34)}}}
}
