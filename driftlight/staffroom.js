// The staff room walls: a pixel title with Enable and Disable buttons under it.
import * as T from 'three';
import {mat,mesh} from './things.js';
// blocky pixel words, on nothing or on a dark plate
export function pixel(w,h,t,color='#fff',bg){const L=String(t).split('\n'),n=Math.max(...L.map(s=>s.length)),P=16,r=w/h,H=Math.max(L.length*P*1.45,n*P*1.04/r)|0,c=document.createElement('canvas');c.height=H;c.width=Math.round(H*r);const g=c.getContext('2d');if(bg){g.fillStyle=bg;g.fillRect(0,0,c.width,H)}g.font=P+'px Pixel,monospace';g.textAlign='center';g.textBaseline='middle';L.forEach((s,i)=>{const y=Math.round(H*(i+.5)/L.length)+1,x=Math.round(c.width/2);if(!bg){g.fillStyle='rgba(0,0,0,.75)';g.fillText(s,x+2,y+2)}g.fillStyle=color;g.fillText(s,x,y)});const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.magFilter=T.NearestFilter;return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:x,transparent:!bg,fog:false}))}
// q: x z ry title color on() enable() disable(), or one:['SHOUT',fn] for a single button
export function staffPanel(scene,btn,addProp,q){const R=new T.Vector3(1,0,0).applyAxisAngle(new T.Vector3(0,1,0),q.ry),two=q.title.includes('\n'),t=pixel(2,two?.56:.3,q.title,q.color);t.position.set(q.x,two?1.8:1.68,q.z);t.rotation.y=q.ry;scene.add(t);addProp(t,q.x,q.z,24);
 const mk=(s,label,fn,w)=>{const b=btn({x:q.x+R.x*s,y:1.27,z:q.z+R.z*s,ry:q.ry,label:'',color:0x1d120c,w,h:.3,fn});b.cap.remove(b.t);const p=pixel(w*.9,.24,label);p.position.z=.028;b.cap.add(p);return b},glow=(b,c,k)=>{const m=b.cap.material;m.color.set(c);m.emissive.set(c);m.emissiveIntensity=k};
 if(q.one){const b=mk(0,q.one[0],q.one[1],.86);return{q,b:[b],paint(){}}}
 const a=mk(-.48,'Enable',()=>q.on()||q.enable(),.86),d=mk(.48,'Disable',()=>q.on()&&q.disable(),.86);
 return{q,b:[a,d],paint(){const on=!!q.on();glow(a,on?0x12803a:0x1d120c,on?.7:.35);glow(d,on?0x6a1812:0x1d120c,.35)}}}
// a white table with crossed blue legs and a blue bench on each side
export function staffTable(scene,addProp,X,Z){const W=[],B=[],b=(L,x,y,z,w,h,d,rx=0)=>L.push(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,0,0)),new T.Vector3(w,h,d)));
 b(W,0,.805,0,4,.07,1.35);b(B,0,.745,0,3.7,.05,1.1);for(const s of[-1,1]){for(const k of[-1,1])b(B,s*1.45,.37,k*.012,.08,1.1,.08,k*.86);b(B,0,.44,s*1.35,3.8,.06,.46);for(const k of[-1,1]){b(B,k*1.5,.22,s*1.35,.07,.4,.09);b(B,k*1.5,.025,s*1.35,.09,.05,.5);b(B,k*1.5,.39,s*1.35,.09,.05,.42)}}
 const g=new T.Group();g.position.set(X,0,Z);for(const[L,m]of[[W,mat(0xd4dae0,{roughness:.4,emissive:0x14161a})],[B,mat(0x0a2296,{roughness:.4,emissive:0x020a30})]]){const i=new T.InstancedMesh(new T.BoxGeometry(1,1,1),m,L.length);L.forEach((q,n)=>i.setMatrixAt(n,q));i.castShadow=i.receiveShadow=true;i.frustumCulled=false;g.add(i)}scene.add(g);addProp(g,X,Z,26)}
