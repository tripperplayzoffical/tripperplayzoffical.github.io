// The lobby computer: a keyboard you poke in VR, click on screen, or type on after pressing E.
import * as T from 'three';
const P=.082,KEYS=[];
const row=(s,y,x0)=>[...s].forEach((k,i)=>KEYS.push({k,x:x0+i*P,y,w:.072}));
row('1234567890',.164,-.53);row('QWERTYUIOP',.082,-.53);row('ASDFGHJKL',0,-.49);row('ZXCVBNM',-.082,-.45);
KEYS.push({k:'DEL',x:.165,y:-.082,w:.15},{k:'ENTER',x:-.12,y:-.164,w:.5});
[['NAME','#d9e6df'],['COLOR','#d9e6df'],['CODE','#d9e6df'],['FRIENDS','#d9e6df']].forEach(([k,c],i)=>KEYS.push({k,c,side:1,x:.45,y:.164-i*.082,w:.23}));
export const rgb=a=>{const f=v=>Math.max(.07,v/9);return new T.Color().setRGB(f(a[0]),f(a[1]),f(a[2]),T.SRGBColorSpace)};
export class Computer{
 constructor(scene,mats,x,z,who,changed,click,join,friends=()=>[],pid=i=>i){this.pid=pid;Object.assign(this,{who,changed,click,join,friends,code:'',status:'',tab:'NAME',ch:0,typing:false,near:false,blink:0,arm:[true,true]});
  const g=this.g=new T.Group();g.position.set(x,Computer.y||0,z);scene.add(g);const std=(c,r=.6)=>mats.std({color:c,roughness:r}),box=(w,h,d,X,Y,Z,m,p=g)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(X,Y,Z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
  const shell=std(0xb9b7a6),dark=std(0x23282a),steel=std(0x6d7675,.35);{const top=std(0x9a6d42,.6);box(2.1,.05,1.15,0,.4,.5,top);box(2.1,.03,1.15,0,.36,.5,steel);for(const a of[-1,1])for(const b of[-.03,1.03])box(.06,.36,.06,a*.99,.18,b,steel);for(const a of[-1,1])box(.04,.04,1.05,a*.99,.12,.5,steel);box(1.96,.24,.03,0,.24,.02,steel)}box(.5,.3,.22,0,.55,.2,shell);
  const mon=new T.Group();mon.position.set(0,1.12,.3);mon.rotation.x=-.1;g.add(mon);box(1.08,.74,.36,0,0,-.06,shell,mon);box(.96,.62,.03,0,.01,.125,dark,mon);
  this.cv=document.createElement('canvas');this.cv.width=768;this.cv.height=480;this.tx=new T.CanvasTexture(this.cv);this.tx.colorSpace=T.SRGBColorSpace;const s=new T.Mesh(new T.PlaneGeometry(.9,.5625),new T.MeshBasicMaterial({map:this.tx}));s.position.set(0,.01,.142);mon.add(s);
  const kb=this.kb=new T.Group();kb.position.set(0,.55,.7);kb.rotation.x=-.75;g.add(kb);box(1.26,.45,.05,0,0,-.03,shell,kb);
  const base=new T.BoxGeometry(1,.07,.024),im=this.im=new T.InstancedMesh(base,mats.std({color:0xffffff,roughness:.5}),KEYS.length);im.castShadow=im.receiveShadow=true;KEYS.forEach((k,i)=>{k.i=i;k.d=0;im.setColorAt(i,new T.Color(k.c||'#e9e6d8'));this.place(k)});kb.add(im);
  const lc=document.createElement('canvas');lc.width=1536;lc.height=549;const c=lc.getContext('2d');c.textAlign='center';c.textBaseline='middle';for(const k of KEYS){c.font=`600 ${k.k.length>6?36:k.k.length>1?42:56}px Saira,Arial,sans-serif`;c.fillStyle=k.c&&k.c!='#d9e6df'?'#fff':'#16201c';c.fillText(k.k,(k.x/1.26+.5)*1536,(.5-k.y/.45)*549+3)}
  const lab=new T.Mesh(new T.PlaneGeometry(1.26,.45),new T.MeshBasicMaterial({map:new T.CanvasTexture(lc),transparent:true,depthWrite:false,color:0xbbbbbb}));lab.position.z=.026;kb.add(lab);
  g.updateMatrixWorld(true);this.inv=kb.matrixWorld.clone().invert();this.pos=new T.Vector3(x,(Computer.y||0)+1,z+.7);this.draw()}
 place(k){this.im.setMatrixAt(k.i,new T.Matrix4().compose(new T.Vector3(k.x,k.y,.012-k.d*.01),new T.Quaternion(),new T.Vector3(k.w,1,1)));this.im.instanceMatrix.needsUpdate=true}
 at(x,y,pad=.003){return KEYS.find(k=>Math.abs(x-k.x)<k.w/2+pad&&Math.abs(y-k.y)<.035+pad)}
 // a ray from the eye through the crosshair or the pointer
 aim(o,d){const a=o.clone().applyMatrix4(this.inv),b=o.clone().add(d).applyMatrix4(this.inv).sub(a);if(b.z>-.01)return null;const t=(.024-a.z)/b.z;if(t<0||t>3)return null;return this.at(a.x+b.x*t,a.y+b.y*t)}
 // a fingertip: must lift off before it can press again
 poke(i,tip){const p=tip.clone().applyMatrix4(this.inv),over=Math.abs(p.x)<.63&&Math.abs(p.y)<.24;if(!over||p.z>.055){this.arm[i]=true;return false}if(p.z<.035&&p.z>-.25&&this.arm[i]){const k=this.at(p.x,p.y,.004);if(k){this.arm[i]=false;this.press(k.k);return true}}return false}
 press(n){const k=KEYS.find(k=>k.k==n);if(!k)return;k.d=1;this.place(k);this.click();const w=this.who;
  if(n=='NAME'||n=='COLOR'||n=='CODE'||n=='FRIENDS')this.tab=n;else if(n=='ENTER'){this.typing=false;if(this.tab=='CODE')this.join(this.code)}
  else if(this.tab=='FRIENDS'){const f=/^\d$/.test(n)&&this.friends()[+n-1];if(f&&f.on)this.join(f.c)}
  else if(this.tab=='CODE'){if(n=='DEL')this.code=this.code.slice(0,-1);else if(n!='SPACE'&&this.code.length<12)this.code+=n}
  else if(this.tab=='NAME'){if(n=='DEL')w.name=w.name.slice(0,-1);else if(w.name.length<12)w.name=n=='SPACE'?(w.name&&!w.name.endsWith(' ')?w.name+' ':w.name):w.name+n;this.changed()}
  else if(/^\d$/.test(n)){w.rgb[this.ch]=+n;this.ch=(this.ch+1)%3;this.changed()}else if('RGB'.includes(n))this.ch='RGB'.indexOf(n);else if(n=='DEL'){w.rgb[this.ch]=0;this.changed()}
  this.draw()}
 type(e){const k=e.key;if(k=='Enter'){this.press('ENTER')}else if(k=='Tab')this.press({NAME:'COLOR',COLOR:'CODE',CODE:'FRIENDS',FRIENDS:'NAME'}[this.tab]);else if(k=='Backspace')this.press('DEL');else if(k==' ')this.press('SPACE');else if(/^[a-z0-9]$/i.test(k))this.press(k.toUpperCase());this.draw()}
 draw(){const g=this.cv.getContext('2d'),w=this.who,F=(s,x,y,t,c='#d9a8ff',b=400)=>{g.font=`${b} ${s}px Saira,Arial,sans-serif`;g.fillStyle=c;g.fillText(t,x,y)};g.fillStyle='#0d0618';g.fillRect(0,0,768,480);g.textAlign='left';
  ['NAME','COLOR','CODE','FRIENDS'].forEach((t,i)=>{const on=this.tab==t;g.fillStyle=on?'#d9a8ff':'#2a1440';g.fillRect(28+i*180,24,170,58);F(33,40+i*180,65,t,on?'#0d0618':'#d9a8ff',600)});
  if(this.tab=='NAME'){F(32,34,156,'Your name');g.strokeStyle='#d9a8ff';g.lineWidth=3;g.strokeRect(30,180,708,104);F(66,48,255,w.name+(this.blink<.5?'_':''),'#fff',600);F(28,34,340,`${w.name.length} of 12 letters. Friends see this over your head.`);F(28,34,384,'Your player ID: '+this.pid(w.id),'#ffd76a',600)}
  else if(this.tab=='FRIENDS'){const L=this.friends();F(26,34,122,L.length?'Press a number to join a friend.':'No friends yet. Press ADD next to a name on the leaderboard.');L.slice(0,6).forEach((f,i)=>{const y=140+i*50;g.fillStyle=f.on?'#3a1c58':'#180c28';g.fillRect(28,y,712,44);F(30,42,y+33,(i+1)+'  '+f.n,f.on?'#fff':'#6f8f80',600);F(26,360,y+32,f.on?(f.c?'In lobby '+f.c:'In the open lobby')+(f.q>=20?' (full)':''):'Offline',f.on?'#ffd76a':'#6f8f80')});if(this.status)F(26,34,470,this.status,'#ffd76a',600)}
  else if(this.tab=='CODE'){F(32,34,156,'Type a code, then press ENTER');g.strokeStyle='#d9a8ff';g.lineWidth=3;g.strokeRect(30,180,708,104);F(66,48,255,this.code+(this.blink<.5?'_':''),'#fff',600);F(32,34,340,this.status,'#ffd76a',600);F(26,34,390,'Friends who enter the same code join your lobby.');F(26,34,424,'Leave it empty and press ENTER for the open lobby.')}
  else{['Red','Green','Blue'].forEach((t,i)=>{const y=112+i*94,on=this.ch==i,c=['#ff6353','#5fdc79','#6fa0ff'][i];g.fillStyle=on?'#3a1c58':'#180c28';g.fillRect(28,y,452,82);if(on){g.strokeStyle=c;g.lineWidth=4;g.strokeRect(30,y+2,448,78)}F(38,46,y+54,t,c,600);for(let k=0;k<9;k++){g.fillStyle=k<w.rgb[i]?c:'#2c1a40';g.fillRect(180+k*22,y+24,17,34)}F(54,410,y+61,w.rgb[i],'#fff',600)});g.fillStyle='#'+rgb(w.rgb).getHexString();g.fillRect(516,112,222,270);F(28,34,424,'Press R, G or B to pick, then 0 to 9.')}
  if(this.typing)F(26,34,462,'Typing. Press Enter to stop.','#ffd76a',600);this.tx.needsUpdate=true}
 tell(t){if(t!==this.status){this.status=t;this.draw()}}
 update(dt,e){for(const k of KEYS)if(k.d>0){k.d=Math.max(0,k.d-dt*6);this.place(k)}this.near=e.distanceTo(this.pos)<2.3;if(this.typing&&e.distanceTo(this.pos)>3){this.typing=false;this.draw()}const b=this.blink;this.blink=(b+dt)%1;if(this.near&&(b<.5)!=(this.blink<.5))this.draw()}
}
