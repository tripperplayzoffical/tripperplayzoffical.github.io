// All sound is recorded ahead of time (audio/*.ogg), so a headset that is busy drawing only has to press play.
const MAN={"s":{"slap":[[0.05,0.9525,0.7939],[1.0525,1.0085,0.7786],[2.111,0.9485,0.8509],[3.1096,0.9938,0.7617]],"zap":[[4.1533,1.2384,1.2214],[5.4417,1.2695,1.222]],"far_a":[[6.7611,1.5731,1.9103],[8.3842,1.4446,1.7676]],"far_b":[[9.8789,1.9,0.94]],"click":[[11.8289,0.5999,0.1556]],"pickup":[[12.4787,1.262,0.1831]],"rip":[[13.7907,1.0841,2.6754],[14.9248,1.0826,2.1076]],"dig":[[16.0574,0.9698,1.0344],[17.0772,0.945,1.2865],[18.0722,0.9629,1.1132]],"sell":[[19.0851,1.2525,0.1454]],"coin":[[20.3876,1.1071,0.1061]],"no":[[21.5447,1.1769,0.1101]],"splat":[[22.7716,0.9863,1.5214],[23.8079,0.953,1.8426]],"rumble":[[24.8109,1.7181,0.1513]],"crash":[[26.579,1.2248,0.3885]],"ding":[[27.8538,1.6289,0.3022]],"beat":[[29.5326,1.1206,0.9931]],"voice_orderly":[[30.7032,2.9348,0.8889],[33.688,2.948,0.8889]],"roar_orderly":[[36.686,2.869,1.1111]],"die_orderly":[[39.605,2.3305,1.1111]],"step_orderly":[[41.9855,0.7774,0.8889],[42.8129,0.7785,0.8889],[43.6415,0.7782,0.8889]],"voice_foreman":[[44.4697,3.7308,0.8889],[48.2505,3.6633,0.8889]],"roar_foreman":[[51.9638,3.3851,1.1111]],"die_foreman":[[55.3989,2.5374,1.1111]],"step_foreman":[[57.9863,0.9521,0.8889],[58.9885,0.952,0.8889],[59.9905,0.9519,0.8889]],"voice_hush":[[60.9924,2.4428,0.8889],[63.4853,2.9183,0.8889]],"roar_hush":[[66.4536,2.661,1.1111]],"die_hush":[[69.1646,2.2641,1.1111]],"step_hush":[[71.4787,0.6444,0.8889],[72.1731,0.6413,0.8889],[72.8644,0.6466,0.8889]],"voice_pip":[[73.5611,2.027,0.8889],[75.638,2.2275,0.8889]],"roar_pip":[[77.9155,2.3836,1.1111]],"die_pip":[[80.3491,2.3525,1.1111]],"step_pip":[[82.7516,0.6997,0.8889],[83.5014,0.6983,0.8889],[84.2496,0.6997,0.8889]],"voice_test":[[84.9993,2.1433,0.8889],[87.1927,2.1432,0.8889]],"roar_test":[[89.3859,2.435,1.1111]],"die_test":[[91.8708,2.4154,1.1111]],"step_test":[[94.3362,0.6651,0.8889],[95.0513,0.6739,0.8889],[95.7752,0.6825,0.8889]],"voice_subject":[[96.5078,3.3679,0.8889],[99.9256,3.7032,0.8889]],"roar_subject":[[103.6788,3.1233,1.1111]],"die_subject":[[106.8521,2.3581,1.1111]],"step_subject":[[109.2602,0.887,0.8889],[110.1972,0.887,0.8889],[111.1341,0.8875,0.8889]],"voice_drift":[[112.0716,4.5346,0.8889],[116.6563,4.5067,0.8889]],"roar_drift":[[121.213,3.2351,1.1111]],"die_drift":[[124.498,2.355,1.1111]],"step_drift":[[126.903,1.1153,0.8889],[128.0684,1.1037,0.8889],[129.2221,1.1006,0.8889]],"voice_half":[[130.3727,3.2647,0.8889],[133.6874,3.3197,0.8889]],"roar_half":[[137.0571,2.819,1.1111]],"die_half":[[139.9261,2.3859,1.1111]],"step_half":[[142.362,0.9133,0.8889],[143.3253,0.93,0.8889],[144.3054,0.9366,0.8889]],"voice_twin":[[145.2919,3.0889,0.8889],[148.4308,3.0356,0.8889]],"roar_twin":[[151.5164,3.1512,1.1111]],"die_twin":[[154.7176,2.3643,1.1111]],"step_twin":[[157.1319,0.8774,0.8889],[158.0593,0.8774,0.8889],[158.9867,0.8772,0.8889]],"jumpscare":[[159.914,1.6,1.1111]],"portal":[[161.564,2.78,0.8889]],"arrive":[[164.394,1.9699,0.8889]],"confetti":[[166.4138,0.9812,0.8889]],"launch":[[167.445,0.5065,0.8889]],"horn":[[168.0015,1.8861,0.8889]],"power":[[169.9377,0.8734,0.8889]],"pop":[[170.861,0.3497,0.8889]],"alarm":[[171.3607,2.9851,1.9008]],"tense":[[174.5958,8.0,0.0386]]},"m":{"bed":[0.2,22.0,1.9053],"lobby":[0.2,21.818167,1.3053],"lab":[0.2,35.555542,0.5744],"mines":[0.2,20.0,0.6395],"chase":[0.2,12.307688,1.3594],"sand":[0.2,17.142854,1.1489]}};
const U=n=>fetch('audio/'+n+'.ogg').then(r=>{if(!r.ok)throw Error(n);return r.arrayBuffer()});
const get=n=>U(n).catch(()=>new Promise(r=>setTimeout(r,1500)).then(()=>U(n)));
const FILES={};for(const n of['sfx','lobby','bed','lab','chase','mines','sand'])FILES[n]=get(n);for(const n in FILES)FILES[n].catch(()=>{});
const VOL={lobby:.8,lab:.75,mines:.95,chase:.72,sand:.6};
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
 step(p,k,sp){this.one('step_'+(MAN.s['step_'+k]?k:'orderly'),p,Math.min(1.2,.3+sp*.15),2.2,.06,14,.07)}
 // every monster has its own voice, a roar for when it spots you, and a cry for when it comes apart
 voice(p,k){this.one('voice_'+(MAN.s['voice_'+k]?k:'orderly'),p,1,3.4,.5)}
 roar(p,k){this.one('roar_'+(MAN.s['roar_'+k]?k:'orderly'),p,1.25,4,.4,40)}
 die(p,k){this.one('die_'+(MAN.s['die_'+k]?k:'orderly'),p,1.1,3.4,.1,40)}
 zap(p){this.one('zap',p)}
 click3(p){this.roar(p,'hush')}
 scream(p){this.roar(p,'orderly')}
 play(k,p,v=1){this.one(k,p||null,v,3,.05,30,.04)}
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
