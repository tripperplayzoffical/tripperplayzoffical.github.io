// The soundtrack: four short loops written in code, played by simple synths. No audio files.
const hz=n=>440*2**((n-69)/12);
// len: steps in a loop, bpm counts quarter notes, four steps each. play(i,at) sets off whatever happens on step i
export const TRACKS={
 // a chunky boombox beat with a spooky bell on top
 lobby:{bpm:88,len:128,vol:.8,play(m,i,t){const r=[33,33,36,31][i>>5],s=i%32,sw=i%2?.028:0;t+=sw;
  if(s==0||s==6||s==10||s==19||s==22)m.kick(t,.85);if(i%16==8||s%16==4&&0)m.snare(t,.42);if(i%8==4)m.snare(t,.4);if(i%2==0)m.hat(t,i%4==2?.13:.08);if(s==27||s==29)m.hat(t,.1);
  const b={0:0,3:0,6:12,8:0,11:3,14:5,16:0,19:0,22:7,24:5,27:3,30:-2}[s];if(b!==undefined)m.saw(r+b,t,.17,.3);
  const c=[[69,72,76],[69,72,76],[67,72,76],[67,71,74]][i>>5];if(s==4||s==20)for(const n of c)m.pluck(n,t,.07);
  const h={0:81,3:80,6:81,12:76,16:84,19:83,22:80,40:81,43:80,46:77,52:76,64:84,67:83,70:81,76:79,80:76,104:80,107:81,110:83,116:75,120:76}[i];if(h)m.bell(h,t,.1)}},
 lab:{bpm:58,len:128,vol:.75,play(m,i,t){const r=[33,33,34,31][i>>5];if(i%32==0){m.drone(r,t,8.6,.2);m.pad(r+36,t,8,.03);m.pad(r+37+(i>>5)%2*6,t+2,6,.026)}
  const b={6:69,13:68,38:69,45:65,70:70,77:69,102:67,109:63,111:64}[i];if(b)m.bell(b,t,.1);if(i%32==0||i%32==3)m.thud(t,.42);if(i%64==52)m.scrape(t,.12)}},
 mines:{bpm:96,len:128,vol:.95,play(m,i,t){const r=[40,43,45,38][i>>5],s=[0,7,12,15,19,15,12,7];if(i%4==0)m.pluck(r+12+s[(i>>2)%8],t,.17);if(i%8==6)m.pluck(r+24+s[(i>>3)%5],t,.08);
  if(i%16==0){m.kick(t,.45);m.bass(r,t,1.1,.3)}if(i%16==10)m.bass(r,t,.4,.22);if(i%16==8)m.tink(t,.16);if(i%32==28)m.tink(t,.1);if(i%4==2)m.hat(t,.035)}},
 chase:{bpm:148,len:64,vol:.72,play(m,i,t){const r=[33,33,36,32][i>>4];m.saw(r+(i%8==6?12:i%8==3?1:0),t,.1,.22);if(i%4==0)m.kick(t,.75);if(i%8==4)m.snare(t,.34);if(i%2)m.hat(t,.08);if(i%16==0)m.stab(r+36,t,.12);if(i%32==26)m.stab(r+42,t,.12)}}};
export class Music{
 constructor(c,out,rev,noise){Object.assign(this,{c,rev,noise,cur:'',on:true,buses:{}});this.m=c.createGain();this.m.gain.value=1;this.m.connect(out);for(const k in TRACKS){const g=c.createGain();g.gain.value=0;if(k=='lobby'){const p=this.box=c.createPanner();p.panningModel='equalpower';p.refDistance=5;p.rolloffFactor=1.1;g.connect(p).connect(this.m)}else g.connect(this.m);this.buses[k]={g,i:0,t:0}}
  // a timer keeps the notes coming even while the game is busy drawing
  this.timer=setInterval(()=>this.fill(),120)}
 set(on){this.on=on;this.m.gain.setTargetAtTime(on?1:0,this.c.currentTime,.2)}
 at(p){const b=this.box;if(b&&(b.x!==p.x||b.z!==p.z)){b.x=p.x;b.z=p.z;b.positionX.value=p.x;b.positionY.value=p.y;b.positionZ.value=p.z}}
 // call often: fades to the wanted track
 tick(want){if(want==this.cur)return;const now=this.c.currentTime;this.cur=want;for(const k in this.buses)this.buses[k].g.gain.setTargetAtTime(k==want?TRACKS[k].vol:0,now,k=='chase'||want=='chase'?.35:1.4);const b=this.buses[want];if(b&&b.t<now){b.t=now+.05;b.i=0}this.fill()}
 // keeps most of a second of notes ready. After a freeze the missed notes are dropped, never all played at once
 fill(){const c=this.c,b=this.buses[this.cur],T=TRACKS[this.cur];if(!b||!this.on||c.state=='suspended')return;const now=c.currentTime,q=15/T.bpm;while(b.t<now+.02){b.i=(b.i+1)%T.len;b.t+=q}while(b.t<now+.8){this.o=b.g;T.play(this,b.i,b.t);b.i=(b.i+1)%T.len;b.t+=q}}
 env(t,a,len,v,wet){const c=this.c,g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+len);g.connect(this.o);if(wet){const w=c.createGain();w.gain.value=wet;g.connect(w).connect(this.o==this.solo?this.o:this.rev)}return g}
 osc(type,f,t,len,to,f1){const o=this.c.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+len);o.connect(to);o.start(t);o.stop(t+len+.05);o.onended=()=>o.disconnect();return o}
 low(f,to){const b=this.c.createBiquadFilter();b.type='lowpass';b.frequency.value=f;b.connect(to);return b}
 nz(t,len,type,f,q,v){const s=this.c.createBufferSource(),b=this.c.createBiquadFilter();s.buffer=this.noise;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;s.connect(b).connect(this.env(t,.002,len,v));s.start(t,(t*7)%1.5);s.stop(t+len+.05)}
 pad(n,t,len,v){const g=this.env(t,len*.3,len,v,.5),b=this.low(900,g);for(const d of[-.06,.07])this.osc('sawtooth',hz(n+d),t,len,b)}
 drone(n,t,len,v){const g=this.env(t,len*.25,len,v),b=this.low(170,g);for(const d of[0,.12,12.05])this.osc('sawtooth',hz(n+d),t,len,b)}
 bass(n,t,len,v){this.osc('triangle',hz(n),t,len,this.env(t,.02,len,v))}
 bell(n,t,v){this.osc('sine',hz(n),t,2.4,this.env(t,.004,2.4,v,.7));this.osc('sine',hz(n)*2.76,t,.7,this.env(t,.003,.7,v*.22,.5))}
 pluck(n,t,v){this.osc('triangle',hz(n),t,.5,this.low(1800,this.env(t,.004,.5,v,.5)))}
 saw(n,t,len,v){this.osc('sawtooth',hz(n),t,len,this.low(620,this.env(t,.004,len,v)))}
 stab(n,t,v){const b=this.low(2300,this.env(t,.01,.7,v,.6));for(const d of[0,1,6])this.osc('sawtooth',hz(n+d),t,.7,b)}
 kick(t,v){this.osc('sine',130,t,.22,this.env(t,.003,.24,v),44)}
 thud(t,v){this.osc('sine',70,t,.4,this.env(t,.01,.42,v,.4),32)}
 snare(t,v){this.nz(t,.15,'bandpass',1900,.7,v)}brush(t,v){this.nz(t,.2,'bandpass',3200,.6,v)}hat(t,v){this.nz(t,.05,'highpass',7500,.7,v)}
 tink(t,v){for(const f of[1870,2950])this.osc('triangle',f,t,.25,this.env(t,.002,.25,v*.5,.6))}
 scrape(t,v){this.nz(t,1.1,'bandpass',620,9,v)}}
