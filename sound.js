// Every sound is synthesised: no audio files.
import {Music} from './music.js';
export class Sound{
 constructor(){this.on=true;this.musicOn=true}
 start(){if(this.c){this.held=false;this.c.resume();return}let c;const A=window.AudioContext||window.webkitAudioContext;// a slightly longer buffer: a headset that is busy drawing must not run out of sound
  try{c=this.c=new A({latencyHint:.06})}catch(e){try{c=this.c=new A()}catch(e){return}}
  const m=this.m=c.createGain(),lim=c.createDynamicsCompressor();m.gain.value=this.on?.8:0;lim.threshold.value=-15;lim.knee.value=12;lim.ratio.value=9;lim.attack.value=.002;lim.release.value=.18;const trim=c.createGain(),cl=c.createWaveShaper(),cc=new Float32Array(1025);trim.gain.value=.8;for(let i=0;i<1025;i++){const x=(i/512-1),a=Math.abs(x);cc[i]=Math.sign(x)*(a<.7?a:.7+.27*Math.tanh((a-.7)/.27))}cl.curve=cc;m.connect(lim).connect(trim).connect(cl).connect(c.destination);this.nv=0;this.last={};
  const n=Math.round(c.sampleRate*1.3),ir=c.createBuffer(2,n,c.sampleRate);for(let k=0;k<2;k++){const d=ir.getChannelData(k);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.4)}
  const rv=this.rv=c.createConvolver();rv.buffer=ir;const wet=c.createGain();wet.gain.value=.7;rv.connect(wet).connect(m);
  const nb=this.nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const cv=this.cv=new Float32Array(257);for(let i=0;i<257;i++)cv[i]=Math.tanh((i/128-1)*4);
  // room tone: beating sub drones, air handling, mains hum
  const bed=c.createGain();bed.gain.value=.16;bed.connect(m);for(const f of[36,36.7,54.3,71.8]){const o=c.createOscillator(),g=c.createGain();o.type=f>50?'sine':'triangle';o.frequency.value=f;g.gain.value=.35;o.connect(g).connect(bed);o.start();const l=c.createOscillator(),lg=c.createGain();l.frequency.value=.03+f*.0007;lg.gain.value=.25;l.connect(lg).connect(g.gain);l.start()}
  const air=this.noise(),af=c.createBiquadFilter(),ag=c.createGain();af.type='bandpass';af.frequency.value=190;af.Q.value=.6;ag.gain.value=.22;air.connect(af).connect(ag).connect(bed);air.start();const h=c.createOscillator(),hg=c.createGain();h.type='sawtooth';h.frequency.value=120;hg.gain.value=.012;h.connect(hg).connect(bed);h.start();
  this.mus=new Music(c,m,rv,nb);this.mus.set(this.musicOn);
  // tension strings rise as something gets close
  const tg=this.tg=c.createGain();tg.gain.value=0;const tf=c.createBiquadFilter();tf.type='lowpass';tf.frequency.value=1500;tf.connect(rv);this.tf=tf;this.tv=0;this.tOn=false;for(const f of[311,329.6,349.2,466,493.9]){const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;const v=c.createOscillator(),vg=c.createGain();v.frequency.value=4+f%3;vg.gain.value=5;v.connect(vg).connect(o.frequency);v.start();const g=c.createGain();g.gain.value=.035;o.connect(g).connect(tg);o.start()}this.beat=0}
 mute(m){this.on=!m;if(this.m)this.m.gain.value=m?0:.8}
 music(on){this.musicOn=on;this.mus?.set(on)}
 // headset off or the system menu over the game: stop cleanly instead of droning on
 hold(h){if(!this.c||this.held)return;h?this.c.suspend():this.c.resume()}
 noise(){const s=this.c.createBufferSource();s.buffer=this.nb;s.loop=true;return s}
 // one sound: counted so there are never too many, and taken apart when it ends. Only voices get the costly full 3D model.
 out(p,vol,ref=2.2,hq=false){const c=this.c,g=c.createGain();g.gain.value=vol;g.k=0;this.nv++;const ends=[g];if(p){const n=c.createPanner();hq=hq&&(this.nh||0)<3;if(hq){this.nh=(this.nh||0)+1;g.hq=1}n.panningModel=hq?'HRTF':'equalpower';n.refDistance=ref;n.rolloffFactor=1.4;n.positionX.value=p.x;n.positionY.value=p.y+1;n.positionZ.value=p.z;g.connect(n);n.connect(this.m);n.connect(this.rv);ends.push(n)}else{g.connect(this.m);g.connect(this.rv)}g.ends=ends;return g}
 // call for each source feeding o: when the last one stops, everything is unplugged
 use(src,o){o.k++;src.onended=()=>{src.disconnect();if(--o.k==0&&o.ends){const e=o.ends;o.ends=null;this.nv--;if(o.hq)this.nh--;setTimeout(()=>e.forEach(n=>n.disconnect()),60)}}}
 // false when the same sound just played, or too much is playing already
 ok(k,gap,max=18){const t=this.c.currentTime;if(this.nv>=max||t-(this.last[k]??-9)<gap)return false;this.last[k]=t;return true}
 burst(o,f,q,len,vol,type='bandpass',at=0){const c=this.c,t=c.currentTime+at,s=this.noise(),b=c.createBiquadFilter(),g=c.createGain();b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.0015);g.gain.exponentialRampToValueAtTime(.0008,t+len);s.connect(b).connect(g).connect(o);this.use(s,o);s.start(t,Math.random());s.stop(t+len)}
 tone(o,type,f0,f1,len,vol,at=0){const c=this.c,t=c.currentTime+at,s=c.createOscillator(),g=c.createGain();s.type=type;s.frequency.setValueAtTime(f0,t);s.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.002);g.gain.exponentialRampToValueAtTime(.0008,t+len);s.connect(g).connect(o);this.use(s,o);s.start(t);s.stop(t+len)}
 slap(v){if(!this.c||!this.ok('slap',.05))return;const o=this.out(null,v);this.burst(o,900+Math.random()*500,.8,.09,.5);this.tone(o,'sine',130,55,.1,.6)}
 slapAt(p,v){if(!this.c||!this.ok('slapAt',.05,12))return;const o=this.out(p,v*1.6);this.burst(o,900+Math.random()*500,.8,.09,.6);this.tone(o,'sine',130,55,.1,.6)}
 step(p,k,sp){if(!this.c||!this.ok('step',.06,14))return;const o=this.out(p,Math.min(1.3,.35+sp*.16));if(k=='hush'){for(let i=0;i<3;i++)this.burst(o,2600+Math.random()*1500,3,.03,.6,'bandpass',i*.028)}else{this.tone(o,'sine',k=='foreman'?52:k=='subject'?75:k=='pip'?190:95,38,.2,1.3);this.burst(o,k=='subject'?300:650,.7,.13,.6)}}
 throat(p,f,len,vol,a,b,rasp=28){const c=this.c,t=c.currentTime,o=this.out(p,vol,3,true),s=c.createOscillator(),w=c.createWaveShaper(),g=c.createGain(),am=c.createGain(),r=c.createOscillator(),rg=c.createGain();s.type='sawtooth';w.curve=this.cv;s.frequency.setValueAtTime(f,t);s.frequency.linearRampToValueAtTime(f*a,t+len*.3);s.frequency.linearRampToValueAtTime(f*b,t+len);r.type='square';r.frequency.value=rasp;rg.gain.value=.45;am.gain.value=.55;r.connect(rg).connect(am.gain);
  const n=this.noise(),ng=c.createGain();ng.gain.value=.5;n.connect(ng).connect(w);s.connect(w).connect(am);for(const[ff,q,v]of[[620,5,1],[1150,7,.7],[2600,6,.45]]){const x=c.createBiquadFilter(),y=c.createGain();x.type='bandpass';x.frequency.setValueAtTime(ff*.8,t);x.frequency.linearRampToValueAtTime(ff*1.2,t+len*.4);x.Q.value=q;y.gain.value=v;am.connect(x).connect(y).connect(g)}
  g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(1,t+len*.12);g.gain.setValueAtTime(1,t+len*.6);g.gain.exponentialRampToValueAtTime(.001,t+len);g.connect(o);for(const z of[s,r,n]){this.use(z,o);z.start(t);z.stop(t+len+.05)}}
 voice(p,k){if(!this.c)return;if(k=='orderly')this.throat(p,62,2.2,.7,.85,.7,17);else if(k=='hush')this.click3(p);else if(k=='pip'){const o=this.out(p,.8);for(let i=0;i<6;i++)this.tone(o,'triangle',950-i*70,1250-i*90,.09,.5,i*.13)}else if(k=='test')this.zap(p);else this.throat(p,k=='foreman'?36:44,k=='foreman'?2.8:1.8,1,1.1,.8,k=='foreman'?9:13)}
 zap(p){if(!this.c)return;const o=this.out(p,1);this.burst(o,4200,.3,.45,.8,'highpass');this.tone(o,'square',1000,1000,.3,.12,.1);this.burst(o,2400,1,.25,.6,'bandpass',.4)}
 click3(p){if(!this.c||!this.ok('click3',.3))return;const o=this.out(p,1.1);for(let i=0,t=0;i<11;i++){this.burst(o,1700+i*90,9,.035,1.6,'bandpass',t);t+=.13-i*.008}}
 scream(p){if(this.c){this.throat(p,310,1.7,1.7,1.9,.7,43);this.throat(p,205,1.7,1.4,1.7,.6,31)}}
 jumpscare(){if(!this.c)return;this.throat(null,420,1.5,1.1,2.1,1.2,57);this.throat(null,277,1.5,1.1,2.4,.9,39);const o=this.out(null,.9);this.burst(o,3000,.4,1.1,.8,'highpass');this.tone(o,'sawtooth',60,28,1.3,.9)}
 far(){if(!this.c)return;const a=Math.random()*7,p={x:(this.e?.x||0)+Math.cos(a)*14,y:0,z:(this.e?.z||0)+Math.sin(a)*14},o=this.out(p,2.4,4);if(Math.random()<.6){const f=140+Math.random()*200;[1,2.76,5.4].forEach((k,i)=>this.tone(o,'sine',f*k,f*k*.98,1.6-i*.4,.35/(i+1)));this.burst(o,900,.6,.1,.8)}else this.tone(o,'triangle',240,150,1.9,.35)}
 click(){if(this.c)this.burst(this.out(null,.4),3200,2,.025,1)}
 pickup(){if(!this.c)return;const o=this.out(null,.22);[392,523,784].forEach((f,i)=>this.tone(o,'triangle',f,f,.5,.6,i*.09));this.burst(o,5000,2,.2,.4)}
 rip(p){if(this.c&&this.ok('rip',.12)){const o=this.out(p,1.6);for(let i=0;i<9;i++)this.burst(o,700+Math.random()*2200,1.4,.05,.9,'bandpass',i*.022);this.burst(o,380,.5,.35,1.1);this.tone(o,'sine',95,36,.28,1.1)}}
 dig(p){if(this.c&&this.ok('dig',.05)){const o=this.out(p,1);this.tone(o,'triangle',1500+Math.random()*500,900,.09,.4);this.burst(o,2600,1.5,.07,.7);this.tone(o,'sine',170,70,.08,.7)}}
 sell(){if(this.c){const o=this.out(null,.2);[660,880,1100,1320,1760].forEach((f,i)=>this.tone(o,'triangle',f,f,.18,.6,i*.06))}}
 coin(){if(this.c){const o=this.out(null,.16);this.tone(o,'triangle',1180,1180,.12,.6);this.tone(o,'triangle',1570,1570,.25,.6,.07)}}
 no(){if(this.c){const o=this.out(null,.2);this.tone(o,'square',170,150,.12,.5);this.tone(o,'square',130,115,.18,.5,.13)}}
 splat(p){if(this.c&&this.ok('splat',.08)){const o=this.out(p,1.2);this.burst(o,500,.6,.25,1);this.burst(o,1800,1,.12,.6);this.tone(o,'sine',110,40,.2,1)}}
 rumble(){if(this.c){const o=this.out(null,.5);this.burst(o,130,.5,2,1,'lowpass');this.tone(o,'sawtooth',48,60,1.7,.25)}}
 crash(){if(this.c){this.held=true;const o=this.out(null,.35);this.tone(o,'square',220,220,.9,.4);this.burst(o,3000,.2,.8,.7);setTimeout(()=>this.c.suspend(),1100)}}
 ding(){if(this.c){const o=this.out(null,.3);this.tone(o,'sine',880,880,1.4,.8);this.tone(o,'sine',659,659,1.6,.8,.35)}}
 alarm(on){if(!this.c)return;if(this.al){this.al.forEach(x=>x.stop());this.alg.ends.forEach(n=>n.disconnect());this.nv--;this.al=null}if(on){const c=this.c,o=c.createOscillator(),l=c.createOscillator(),lg=c.createGain(),g=this.out({x:37.5,y:1,z:27},.35,6),f=c.createBiquadFilter();o.type='square';o.frequency.value=430;l.frequency.value=.67;lg.gain.value=130;l.connect(lg).connect(o.frequency);f.type='lowpass';f.frequency.value=1100;o.connect(f).connect(g);o.start();l.start();this.al=[o,l];this.alg=g}}
 update(e,look,near,play,dt){if(!this.c)return;this.e=e;const L=this.c.listener,t=this.c.currentTime;if(L.positionX){L.positionX.value=e.x;L.positionY.value=e.y;L.positionZ.value=e.z;L.forwardX.value=look.x;L.forwardY.value=look.y;L.forwardZ.value=look.z}else{L.setPosition(e.x,e.y,e.z);L.setOrientation(look.x,look.y,look.z,0,1,0)}
  const f=play?Math.max(0,1-near/13):0;const v=f*f*1.1;if(v>0&&!this.tOn){this.tOn=true;this.tg.connect(this.tf)}if(Math.abs(v-this.tv)>.03||(v==0&&this.tv)){this.tv=v;this.tg.gain.cancelScheduledValues(t);this.tg.gain.setTargetAtTime(v,t,.4);this.tz=t+4}if(v==0&&this.tOn&&t>this.tz){this.tOn=false;this.tg.disconnect()}
  if(f>.15&&(this.beat-=dt)<0){this.beat=1.05-f*.6;const o=this.out(null,f*.9);this.tone(o,'sine',62,38,.13,1);this.tone(o,'sine',55,34,.13,.7,.17)}}
}
