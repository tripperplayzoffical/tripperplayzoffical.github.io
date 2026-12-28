// All sound is recorded ahead of time (audio/*.ogg), so a headset that is busy drawing only has to press play.
const MAN={"s":{"slap":[[0.05,0.9301,0.8228],[1.0301,0.967,0.8635],[2.0471,0.9419,0.8048],[3.039,0.9744,0.7195]],"step_orderly":[[4.0634,0.9661,1.5876],[5.0796,1.0353,1.5406],[6.1649,0.9899,1.4821]],"step_hush":[[7.2047,0.9978,0.2258],[8.2525,1.0032,0.2414],[9.3057,1.0074,0.2535]],"step_pip":[[10.3631,1.0257,1.4162],[11.4387,1.0533,1.425],[12.542,1.0337,1.3581]],"step_foreman":[[13.6258,1.0251,1.4207],[14.7009,1.0052,1.4358],[15.7561,1.0003,1.4554]],"step_subject":[[16.8064,1.0384,1.439],[17.8947,0.9994,1.502],[18.9441,0.9706,1.5033]],"voice_orderly":[[19.9646,2.3721,0.3568],[22.3867,2.3566,0.351]],"voice_hush":[[24.7934,1.8647,0.3113]],"voice_pip":[[26.708,1.6527,0.4365]],"voice_foreman":[[28.4107,2.7795,0.4898],[31.2402,2.8094,0.4831]],"voice_subject":[[34.0996,2.1073,0.4916],[36.2569,2.139,0.4877]],"zap":[[38.4458,1.2444,1.2333],[39.7402,1.2118,1.3592]],"click3":[[41.002,1.8609,0.3919]],"scream":[[42.9129,2.0524,2.177],[45.0153,2.0486,2.252]],"jumpscare":[[47.1138,1.9626,2.0664]],"far_a":[[49.1264,1.581,2.0077],[50.7575,1.4546,1.9841]],"far_b":[[52.2621,1.9548,0.9417]],"click":[[54.2669,0.6,0.1506]],"pickup":[[54.9169,1.1758,0.1873]],"rip":[[56.1426,1.0385,2.8337],[57.2311,1.0534,2.2895]],"dig":[[58.3345,0.9691,1.0957],[59.3536,1.0081,1.09],[60.4117,0.9645,1.2334]],"sell":[[61.4261,1.2764,0.1448]],"coin":[[62.7526,1.1045,0.1033]],"no":[[63.9071,1.1952,0.1079]],"splat":[[65.1523,0.9613,1.8724],[66.1636,1.0223,1.6153]],"rumble":[[67.2358,1.7953,0.1457]],"crash":[[69.0812,1.2046,0.4098]],"ding":[[70.3358,1.7997,0.3168]],"beat":[[72.1855,1.1093,0.9935]],"alarm":[[73.4448,2.9851,2.0173]],"tense":[[76.6799,8.0,0.0318]]},"m":{"bed":[0.2,22.0,1.977],"lobby":[0.2,21.818167,1.3051],"lab":[0.2,33.103437,0.5028],"mines":[0.2,20.0,0.6418],"chase":[0.2,6.486479,1.1856]}};
const U=n=>fetch('audio/'+n+'.ogg').then(r=>{if(!r.ok)throw Error(n);return r.arrayBuffer()});
const get=n=>U(n).catch(()=>new Promise(r=>setTimeout(r,1500)).then(()=>U(n)));
const FILES={};for(const n of['sfx','lobby','bed','lab','chase','mines'])FILES[n]=get(n);for(const n in FILES)FILES[n].catch(()=>{});
const VOL={lobby:.8,lab:.75,mines:.95,chase:.72};
class Music{
 constructor(c,out){Object.assign(this,{c,cur:'',want:'',since:0,on:true,buses:{}});const m=this.m=c.createGain();m.connect(out);
  // the boombox: part of it comes from its corner, part from everywhere, so turning your head never silences it
  const p=this.box=c.createPanner();p.panningModel='equalpower';p.refDistance=5;p.rolloffFactor=1.1;this.near=c.createGain();this.all=c.createGain();this.near.gain.value=.6;this.all.gain.value=.45;this.near.connect(p).connect(m);this.all.connect(m);this.boxed=true;
  for(const k in VOL){const g=c.createGain();g.gain.value=0;if(k=='lobby'){g.connect(this.near);g.connect(this.all)}else g.connect(m);this.buses[k]={g,buf:null,src:null,off:0}}}
 set(on){this.on=on;this.m.gain.setTargetAtTime(on?1:0,this.c.currentTime,.2)}
 at(p){if(!!p!=this.boxed){this.boxed=!!p;const t=this.c.currentTime;this.near.gain.setTargetAtTime(p?.6:0,t,.3);this.all.gain.setTargetAtTime(p?.45:.9,t,.3)}const b=this.box;if(p&&(b.x!==p.x||b.z!==p.z)){b.x=p.x;b.z=p.z;b.positionX.value=p.x;b.positionY.value=p.y;b.positionZ.value=p.z}}
 ready(k,buf){this.buses[k].buf=buf;if(this.cur==k)this.run(k)}
 run(k){const b=this.buses[k],M=MAN.m[k];if(b.src||!b.buf)return;const s=b.src=this.c.createBufferSource(),g=this.c.createGain();s.buffer=b.buf;s.loop=true;s.loopStart=M[0];s.loopEnd=M[0]+M[1];g.gain.value=M[2];s.connect(g).connect(b.g);s.start(0,M[0])}
 // a new track has to be wanted for a moment first, so standing on a border can't cut the music in and out
 tick(want){const t=this.c.currentTime;for(const k in this.buses){const b=this.buses[k];if(b.src&&k!=this.cur&&t>b.off){b.src.stop();b.src.disconnect();b.src=null}}
  if(want==this.cur){this.want=want;return}if(want!=this.want){this.want=want;this.since=t}if(t-this.since<(!this.cur||want=='none'?0:want=='chase'?.2:this.cur=='chase'?3:1.2))return;
  const fast=want=='chase'||this.cur=='chase'||want=='none';this.cur=want;for(const k in this.buses){const b=this.buses[k];b.g.gain.setTargetAtTime(k==want?VOL[k]:0,t,fast?.35:1.1);if(k!=want)b.off=t+8}if(this.buses[want])this.run(want)}
}
export class Sound{
 constructor(){this.on=true;this.musicOn=true}
 start(){if(this.c){this.held=this.away=false;this.c.resume();return}const A=window.AudioContext||window.webkitAudioContext;let c;try{c=this.c=new A({latencyHint:.08})}catch(e){try{c=this.c=new A()}catch(e){return}}
  // music and room tone go around the limiter, so a loud slap or scream never pushes them down
  const m=this.m=c.createGain(),cl=c.createWaveShaper(),cc=new Float32Array(2049);m.gain.value=this.on?.8:0;for(let i=0;i<2049;i++){const x=(i/1024-1)*1,a=Math.abs(x);cc[i]=Math.sign(x)*(a<.6?a:.6+.38*Math.tanh((a-.6)/.38))}cl.curve=cc;m.connect(cl).connect(c.destination);
  const fx=this.fx=c.createGain(),lim=c.createDynamicsCompressor(),mk=c.createGain();lim.threshold.value=-9;lim.knee.value=6;lim.ratio.value=12;lim.attack.value=.002;lim.release.value=.12;mk.gain.value=.7;fx.connect(lim).connect(mk).connect(m);
  const bg=c.createGain();bg.gain.value=1;bg.connect(m);this.nv=0;this.last={};this.steady={};this.mus=new Music(c,bg);this.mus.set(this.musicOn);
  const load=n=>FILES[n].then(a=>c.decodeAudioData(a.slice(0)));
  load('sfx').then(b=>{this.sfx=b;this.tg=this.keep('tense',0,fx)}).catch(e=>console.warn('sound',e));
  load('bed').then(b=>{const s=c.createBufferSource(),g=c.createGain(),M=MAN.m.bed;s.buffer=b;s.loop=true;s.loopStart=M[0];s.loopEnd=M[0]+M[1];g.gain.value=.16*M[2];s.connect(g).connect(bg);s.start(0,M[0])}).catch(()=>{});
  for(const k in VOL)load(k).then(b=>this.mus.ready(k,b)).catch(()=>{});this.beat=0;this.tv=0;this.wd=0}
 mute(m){this.on=!m;if(this.m)this.m.gain.value=m?0:.8}
 music(on){this.musicOn=on;this.mus?.set(on)}
 hold(h){if(!this.c||this.held)return;this.away=h;h?this.c.suspend():this.c.resume()}
 // a steady looping sound
 keep(k,vol,to){const c=this.c,M=MAN.s[k][0],s=c.createBufferSource(),g=c.createGain();s.buffer=this.sfx;s.loop=true;s.loopStart=M[0];s.loopEnd=M[0]+M[1];g.gain.value=vol;g.k=M[2];s.connect(g).connect(to);s.start(0,M[0]);g.src=s;return g}
 pan(p,ref){const n=this.c.createPanner();n.panningModel='equalpower';n.refDistance=ref;n.rolloffFactor=1.4;n.positionX.value=p.x;n.positionY.value=p.y+1;n.positionZ.value=p.z;return n}
 // one recorded sound, once. gap: the same sound can't repeat faster than this
 one(k,p,vol=1,ref=2.2,gap=.04,max=20,vary=.05){const c=this.c;if(!c||!this.sfx||c.state!='running')return;const t=c.currentTime;if(this.nv>=max||t-(this.last[k]??-9)<gap)return;this.last[k]=t;const V=MAN.s[k],M=V[Math.random()*V.length|0],s=c.createBufferSource(),g=c.createGain();s.buffer=this.sfx;s.playbackRate.value=1+(Math.random()*2-1)*vary;g.gain.value=vol*M[2];s.connect(g);const n=p?this.pan(p,ref):null;if(n)g.connect(n).connect(this.fx);else g.connect(this.fx);this.nv++;s.onended=()=>{this.nv--;s.disconnect();g.disconnect();n?.disconnect()};s.start(0,M[0],M[1]);return s}
 slap(v){this.one('slap',null,v,1,.05,18,.1)}
 slapAt(p,v){if(this.c){this.one('slap',p,v*1.7,2.2,.05,12,.1)}}
 step(p,k,sp){this.one('step_'+(MAN.s['step_'+k]?k:'orderly'),p,Math.min(1.3,.35+sp*.16),2.2,.06,14,.07)}
 voice(p,k){if(k=='test')this.zap(p);else this.one('voice_'+(MAN.s['voice_'+k]?k:'subject'),p,1,3,.25)}
 zap(p){this.one('zap',p)}
 click3(p){this.one('click3',p,1,2.2,.3)}
 scream(p){this.one('scream',p,1,3,.3,40)}
 jumpscare(){this.one('jumpscare',null,1,1,.5,99,.02)}
 far(){const a=Math.random()*7;this.one(Math.random()<.6?'far_a':'far_b',{x:(this.e?.x||0)+Math.cos(a)*14,y:0,z:(this.e?.z||0)+Math.sin(a)*14},1,4,1,20,.2)}
 click(){this.one('click')}
 pickup(){this.one('pickup',null,1,1,.04,20,0)}
 rip(p){this.one('rip',p,1,2.2,.12)}
 dig(p){this.one('dig',p,1,2.2,.05,20,.12)}
 sell(){this.one('sell',null,1,1,.04,20,0)}
 coin(){this.one('coin',null,1,1,.04,20,0)}
 no(){this.one('no',null,1,1,.1,20,0)}
 splat(p){this.one('splat',p,1,2.2,.08)}
 rumble(){this.one('rumble')}
 crash(){if(this.c){this.held=true;this.one('crash',null,1,1,0,99,0);setTimeout(()=>{if(this.held)this.c.suspend()},1100)}}
 ding(){this.one('ding',null,1,1,.1,20,0)}
 alarm(on){if(!this.c||!this.sfx)return;if(this.al){this.al.g.src.stop();this.al.g.disconnect();this.al.n.disconnect();this.al=null}if(on){const n=this.pan({x:37.5,y:1,z:27},6);n.connect(this.fx);const g=this.keep('alarm',0,n);g.gain.value=.35*g.k;this.al={g,n}}}
 update(e,look,near,play,dt){const c=this.c;if(!c)return;this.e=e;const L=c.listener,t=c.currentTime;
  // if the headset paused the sound by itself, switch it back on
  if((this.wd-=dt)<0){this.wd=1;if(!this.held&&c.state!='running'){this.away=false;c.resume().catch(()=>{})}}
  if(L.positionX){L.positionX.value=e.x;L.positionY.value=e.y;L.positionZ.value=e.z;L.forwardX.value=look.x;L.forwardY.value=look.y;L.forwardZ.value=look.z}else{L.setPosition(e.x,e.y,e.z);L.setOrientation(look.x,look.y,look.z,0,1,0)}
  const f=play?Math.max(0,1-near/13):0,v=f*f*1.1;if(this.tg&&(Math.abs(v-this.tv)>.03||(v==0&&this.tv))){this.tv=v;this.tg.gain.setTargetAtTime(v*this.tg.k,t,.4)}
  if(f>.15&&(this.beat-=dt)<0){this.beat=1.05-f*.6;this.one('beat',null,f*.9,1,.2,30,0)}}
}
