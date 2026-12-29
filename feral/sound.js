// All sound is recorded ahead of time (audio/*.ogg), so a headset that is busy drawing only has to press play.
const MAN={"s": {"slap": [[0.05, 0.995, 0.8166], [1.095, 0.9745, 0.7639], [2.1195, 0.9662, 0.777], [3.1357, 1.017, 0.8]], "zap": [[4.2028, 1.2605, 1.3481], [5.5133, 1.2017, 1.4708]], "far_a": [[6.765, 1.4233, 2.1261], [8.2383, 1.4558, 2.0438]], "far_b": [[9.7441, 1.8999, 0.9195]], "click": [[11.694, 0.6, 0.1668]], "pickup": [[12.344, 1.2375, 0.1821]], "rip": [[13.6315, 1.0315, 2.7863], [14.713, 1.0506, 2.7996]], "dig": [[15.8136, 0.9708, 1.1538], [16.8344, 0.9971, 1.0065], [17.8814, 0.9799, 1.0792]], "sell": [[18.9114, 1.2842, 0.1362]], "coin": [[20.2456, 1.0958, 0.1072]], "no": [[21.3913, 1.1548, 0.1096]], "splat": [[22.5961, 1.0364, 1.5707], [23.6825, 0.9478, 1.716]], "rumble": [[24.6804, 1.7639, 0.1821]], "crash": [[26.4943, 1.2184, 0.3902]], "ding": [[27.7627, 1.6401, 0.3149]], "beat": [[29.4529, 1.0741, 1.005]], "voice_orderly": [[30.5769, 2.9348, 0.8889], [33.5617, 2.948, 0.8889]], "roar_orderly": [[36.5597, 2.869, 1.1111]], "die_orderly": [[39.4787, 2.3305, 1.1111]], "step_orderly": [[41.8592, 0.7774, 0.8889], [42.6866, 0.7785, 0.8889], [43.5151, 0.7782, 0.8889]], "voice_foreman": [[44.3434, 3.7308, 0.8889], [48.1241, 3.6633, 0.8889]], "roar_foreman": [[51.8375, 3.3851, 1.1111]], "die_foreman": [[55.2726, 2.5374, 1.1111]], "step_foreman": [[57.86, 0.9521, 0.8889], [58.8622, 0.952, 0.8889], [59.8642, 0.9519, 0.8889]], "voice_hush": [[60.8661, 2.4428, 0.8889], [63.3589, 2.9183, 0.8889]], "roar_hush": [[66.3273, 2.661, 1.1111]], "die_hush": [[69.0383, 2.2641, 1.1111]], "step_hush": [[71.3524, 0.6444, 0.8889], [72.0468, 0.6413, 0.8889], [72.7381, 0.6466, 0.8889]], "voice_pip": [[73.4348, 2.027, 0.8889], [75.5117, 2.2275, 0.8889]], "roar_pip": [[77.7892, 2.3836, 1.1111]], "die_pip": [[80.2228, 2.3525, 1.1111]], "step_pip": [[82.6253, 0.6997, 0.8889], [83.375, 0.6983, 0.8889], [84.1233, 0.6997, 0.8889]], "voice_test": [[84.873, 2.1433, 0.8889], [87.0664, 2.1432, 0.8889]], "roar_test": [[89.2595, 2.435, 1.1111]], "die_test": [[91.7445, 2.4154, 1.1111]], "step_test": [[94.2099, 0.6651, 0.8889], [94.925, 0.6739, 0.8889], [95.6489, 0.6825, 0.8889]], "voice_subject": [[96.3814, 3.3679, 0.8889], [99.7993, 3.7032, 0.8889]], "roar_subject": [[103.5525, 3.1233, 1.1111]], "die_subject": [[106.7258, 2.3581, 1.1111]], "step_subject": [[109.1339, 0.887, 0.8889], [110.0709, 0.887, 0.8889], [111.0078, 0.8875, 0.8889]], "voice_drift": [[111.9453, 4.5346, 0.8889], [116.53, 4.5067, 0.8889]], "roar_drift": [[121.0867, 3.2351, 1.1111]], "die_drift": [[124.3717, 2.355, 1.1111]], "step_drift": [[126.7767, 1.1153, 0.8889], [127.942, 1.1037, 0.8889], [129.0958, 1.1006, 0.8889]], "voice_half": [[130.2464, 3.2647, 0.8889], [133.5611, 3.3197, 0.8889]], "roar_half": [[136.9308, 2.819, 1.1111]], "die_half": [[139.7998, 2.3859, 1.1111]], "step_half": [[142.2357, 0.9133, 0.8889], [143.199, 0.93, 0.8889], [144.179, 0.9366, 0.8889]], "voice_twin": [[145.1656, 3.0889, 0.8889], [148.3045, 3.0356, 0.8889]], "roar_twin": [[151.3901, 3.1512, 1.1111]], "die_twin": [[154.5913, 2.3643, 1.1111]], "step_twin": [[157.0056, 0.8774, 0.8889], [157.933, 0.8774, 0.8889], [158.8604, 0.8772, 0.8889]], "voice_weaver": [[159.7876, 2.8491, 0.8889], [162.6867, 3.0547, 0.8889]], "roar_weaver": [[165.7915, 2.8877, 1.1111]], "die_weaver": [[168.7292, 2.3598, 1.1111]], "step_weaver": [[171.139, 0.8019, 0.8889], [171.9909, 0.7669, 0.8889], [172.8079, 0.8382, 0.8889]], "jumpscare": [[173.696, 1.6, 1.1111]], "portal": [[175.346, 2.7652, 0.8889]], "arrive": [[178.1613, 1.9438, 0.8889]], "confetti": [[180.155, 0.9568, 0.8889]], "launch": [[181.1619, 0.5065, 0.8889]], "horn": [[181.7184, 1.8861, 0.8889]], "power": [[183.6545, 0.8734, 0.8889]], "pop": [[184.5779, 0.3498, 0.8889]], "alarm": [[185.0777, 2.9851, 2.1079]], "tense": [[188.3128, 8.0, 0.0369]]}, "m": {"bed": [0.2, 22.0, 1.8971], "lobby": [0.2, 21.818167, 1.3026], "lab": [0.2, 35.555542, 0.5823], "mines": [0.2, 20.0, 0.6377], "chase": [0.2, 12.307688, 1.3711], "sand": [0.2, 17.142854, 1.1389]}};
const U=n=>fetch('../audio/'+n+'.ogg').then(r=>{if(!r.ok)throw Error(n);return r.arrayBuffer()});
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
 // the blast door: a low motor rumble while it moves, a hiss at the start and a heavy thud at the end
 blast(p,len){const c=this.c;if(!c||c.state!='running'||len<.3)return;const t=c.currentTime,n=this.pan(p,5);n.connect(this.fx);if(!this.nb){const b=this.nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const N=(f,type,v,a,l,r)=>{const s=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nb;s.loop=true;q.type=type;q.frequency.value=f;g.gain.setValueAtTime(0,t+a);g.gain.linearRampToValueAtTime(v,t+a+.03);g.gain.setValueAtTime(v,t+a+Math.max(.04,l-r));g.gain.linearRampToValueAtTime(0,t+a+l);s.connect(q).connect(g).connect(n);s.start(t+a);s.stop(t+a+l+.02);return s},O=(f0,f1,type,v,a,l)=>{const s=c.createOscillator(),g=c.createGain();s.type=type;s.frequency.setValueAtTime(f0,t+a);s.frequency.exponentialRampToValueAtTime(f1,t+a+l);g.gain.setValueAtTime(0,t+a);g.gain.linearRampToValueAtTime(v,t+a+.02);g.gain.linearRampToValueAtTime(0,t+a+l);s.connect(g).connect(n);s.start(t+a);s.stop(t+a+l+.02)};
  N(2600,'highpass',.12,0,.5,.45);N(170,'lowpass',.9,.05,len,.3);O(46,58,'sawtooth',.16,.05,len);const e=N(320,'lowpass',1.4,len,.35,.32);O(82,34,'sine',.9,len,.5);e.onended=()=>setTimeout(()=>n.disconnect(),400)}
 smash(p,v=1){const c=this.c;if(!c||c.state!='running')return;const t=c.currentTime,n=this.pan(p,5);n.connect(this.fx);if(!this.nb){const b=this.nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const s=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nb;q.type='highpass';q.frequency.value=2400;g.gain.setValueAtTime(.9*v,t);g.gain.exponentialRampToValueAtTime(.001,t+.45);s.connect(q).connect(g).connect(n);s.start(t,Math.random());s.stop(t+.5);
  for(let i=0;i<16;i++){const o=c.createOscillator(),h=c.createGain(),a=t+.02+Math.random()**2*.7,l=.05+Math.random()*.16;o.type='triangle';o.frequency.value=2200+Math.random()*5200;h.gain.setValueAtTime(0,a);h.gain.linearRampToValueAtTime(.13*v,a+.003);h.gain.exponentialRampToValueAtTime(.0008,a+l);o.connect(h).connect(n);o.start(a);o.stop(a+l+.02)}setTimeout(()=>n.disconnect(),1500)}
 splash(p,v=1){const c=this.c;if(!c||c.state!='running')return;const t=c.currentTime,n=this.pan(p,4);n.connect(this.fx);if(!this.nb){this.smash({x:-900,y:0,z:-900},.001)}const s=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nb;q.type='bandpass';q.Q.value=.7;q.frequency.setValueAtTime(1500,t);q.frequency.exponentialRampToValueAtTime(320,t+.5);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1.1*v,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.7);s.connect(q).connect(g).connect(n);s.start(t,Math.random());s.stop(t+.75);setTimeout(()=>n.disconnect(),1000)}
 ding(){this.one('ding',null,1,1,.1,20,0)}
 alarm(on){if(!this.c||!this.sfx)return;if(this.al){this.al.g.src.stop();this.al.g.disconnect();this.al.n.disconnect();this.al=null}if(on){const n=this.pan({x:37.5,y:1,z:27},6);n.connect(this.fx);const g=this.keep('alarm',0,n);g.gain.value=.35*g.k;this.al={g,n}}}
 update(e,look,near,play,dt){const c=this.c;if(!c)return;this.e=e;const L=c.listener,t=c.currentTime;
  // if the headset paused the sound by itself, switch it back on
  if((this.wd-=dt)<0){this.wd=1;if(!this.held&&c.state!='running'){this.away=false;c.resume().catch(()=>{})}}
  if(L.positionX){L.positionX.value=e.x;L.positionY.value=e.y;L.positionZ.value=e.z;L.forwardX.value=look.x;L.forwardY.value=look.y;L.forwardZ.value=look.z}else{L.setPosition(e.x,e.y,e.z);L.setOrientation(look.x,look.y,look.z,0,1,0)}
  const f=play?Math.max(0,1-near/13):0,v=f*f*1.1;if(this.tg&&(Math.abs(v-this.tv)>.03||(v==0&&this.tv))){this.tv=v;this.tg.gain.setTargetAtTime(v*this.tg.k,t,.4)}
  if(f>.15&&(this.beat-=dt)<0){this.beat=1.05-f*.6;this.one('beat',null,f*.9,1,.2,30,0)}}
}
