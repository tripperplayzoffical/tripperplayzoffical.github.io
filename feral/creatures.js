// Creatures are sculpted from a signed distance field, meshed once at load, then skinned to bones.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {lit} from './materials.js';
import {got,keepRaw} from './pack.js';
import {PARTS as CP,HAND,TIP,FUR,FACE} from './chimp.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
// prim: [bone, ax,ay,az, bx,by,bz, ra,rb, blend, (1 = carve)]
const kept=new Map(),hs=t=>{let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return(h>>>0).toString(36)};
const PARTS=[['position',3,Float32Array],['normal',3,Int8Array],['color',3,Uint8Array],['fur',1,Uint8Array],['skinIndex',4,Uint8Array],['skinWeight',4,Uint8Array]];
// meshes are made once, then kept in the pack file as small numbers
function squeeze(G){const n=G.attributes.position.count,ix=G.index.array,A=PARTS.map(([k,s,Ty])=>{const a=G.attributes[k].array;if(Ty==Float32Array||k=='skinIndex')return new Ty(a);const m=Ty==Int8Array?127:255,o=new Ty(a.length);for(let i=0;i<a.length;i++)o[i]=Math.max(Ty==Int8Array?-127:0,Math.min(m,Math.round(a[i]*(k=='color'?m/2:m))));return o}),b=[new Uint32Array([n,ix.length]),A[0],n>65535?new Uint32Array(ix):new Uint32Array(ix),...A.slice(1)],L=b.reduce((q,x)=>q+x.byteLength+((4-x.byteLength%4)%4),0),o=new Uint8Array(L);let p=0;for(const x of b){o.set(new Uint8Array(x.buffer,x.byteOffset,x.byteLength),p);p+=x.byteLength+((4-x.byteLength%4)%4)}return o}
function unsqueeze(d){const b=d.buffer.slice(d.byteOffset,d.byteOffset+d.byteLength),[n,m]=new Uint32Array(b,0,2),G=new T.BufferGeometry();let p=8;const rd=(Ty,c)=>{const a=new Ty(b,p,c);p+=a.byteLength+((4-a.byteLength%4)%4);return a};G.setAttribute('position',new T.BufferAttribute(rd(Float32Array,n*3),3));G.setIndex(new T.BufferAttribute(rd(Uint32Array,m),1));for(const[k,s,Ty]of PARTS.slice(1)){let a=rd(Ty,n*s);if(k=='color'){const f=new Float32Array(a.length);for(let i=0;i<f.length;i++)f[i]=a[i]/127.5;G.setAttribute(k,new T.BufferAttribute(f,3))}else G.setAttribute(k,new T.BufferAttribute(a,s,k!='skinIndex'))}return G}
function sculpt(prims,h,paint){const key='geo'+hs(h+'|'+JSON.stringify(prims)+'|'+String(sculpt.tag||''));if(kept.has(key))return kept.get(key);const d=got(key);let g;if(d)g=unsqueeze(d);else{g=sculptNew(prims,h,paint);if(window.__raw)keepRaw(key,squeeze(g))}kept.set(key,g);return g}
function sculptNew(prims,h,paint){
 let lo=[9,9,9],hi=[-9,-9,-9];for(const p of prims)if(!p[10])for(let k=0;k<3;k++){const r=Math.max(p[7],p[8])+h*3+.02;lo[k]=Math.min(lo[k],p[1+k]-r,p[4+k]-r);hi[k]=Math.max(hi[k],p[1+k]+r,p[4+k]+r)}
 const seg=(p,x,y,z)=>{const ax=p[1],ay=p[2],az=p[3],bx=p[4]-ax,by=p[5]-ay,bz=p[6]-az,px=x-ax,py=y-ay,pz=z-az,t=Math.min(1,Math.max(0,(px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz+1e-9))),dx=px-bx*t,dy=py-by*t,dz=pz-bz*t;return Math.sqrt(dx*dx+dy*dy+dz*dz)-(p[7]+(p[8]-p[7])*t)};
 const add=prims.filter(p=>!p[10]),cut=prims.filter(p=>p[10]);
 const f=(x,y,z)=>{let d=1e3;for(const p of add){const e=seg(p,x,y,z),k=p[9];if(e-d>k)continue;if(d-e>k){d=e;continue}const m=Math.max(k-Math.abs(d-e),0)/k;d=Math.min(d,e)-m*m*k*.25}
  for(const p of cut){const e=-seg(p,x,y,z),k=p[9];if(d-e>k)continue;const m=Math.max(k-Math.abs(d-e),0)/k;d=Math.max(d,e)+m*m*k*.25}return d};
 const S=4,n=lo.map((l,k)=>Math.ceil((hi[k]-l)/h/S)*S+1),[nx,ny,nz]=n,g=new Float32Array(nx*ny*nz).fill(1),id=(i,j,k)=>i+nx*(j+ny*k);
 for(let k=0;k<nz-1;k+=S)for(let j=0;j<ny-1;j+=S)for(let i=0;i<nx-1;i+=S){const d=f(lo[0]+(i+2)*h,lo[1]+(j+2)*h,lo[2]+(k+2)*h);if(Math.abs(d)>h*S*1.35+.03){if(d<0)for(let c=0;c<=S;c++)for(let b=0;b<=S;b++)for(let a=0;a<=S;a++){const q=id(i+a,j+b,k+c);if(g[q]==1)g[q]=-1}continue}
  for(let c=0;c<=S;c++)for(let b=0;b<=S;b++)for(let a=0;a<=S;a++)g[id(i+a,j+b,k+c)]=f(lo[0]+(i+a)*h,lo[1]+(j+b)*h,lo[2]+(k+c)*h)}
 const vi=new Int32Array(nx*ny*nz).fill(-1),pos=[],ix=[];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let c=0,x=0,y=0,z=0,m=0;const v=[];for(let q=0;q<8;q++){const d=g[id(i+(q&1),j+(q>>1&1),k+(q>>2))];v.push(d);if(d<0)m|=1<<q}if(m==0||m==255)continue;
  for(let a=0;a<8;a++)for(const b of[1,2,4])if(!(a&b)){const e=a|b;if(v[a]<0!=v[e]<0){const t=v[a]/(v[a]-v[e]);x+=(a&1)+(b==1?t:0);y+=(a>>1&1)+(b==2?t:0);z+=(a>>2)+(b==4?t:0);c++}}
  vi[id(i,j,k)]=pos.length/3;pos.push(lo[0]+(i+x/c)*h,lo[1]+(j+y/c)*h,lo[2]+(k+z/c)*h)}
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const a=g[id(i,j,k)]<0;const q=(e,p)=>{if(p.some(t=>t<0))return;a?ix.push(p[0],p[1],p[2],p[0],p[2],p[3]):ix.push(p[0],p[2],p[1],p[0],p[3],p[2])};
  if(a!=g[id(i+1,j,k)]<0)q(0,[vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)]]);
  if(a!=g[id(i,j+1,k)]<0)q(1,[vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)]]);
  if(a!=g[id(i,j,k+1)]<0)q(2,[vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)]])}
 const N=pos.length/3,nor=new Float32Array(N*3),col=new Float32Array(N*3),fur=new Float32Array(N),si=new Uint16Array(N*4),sw=new Float32Array(N*4),e=h*.7,o={c:new T.Color(),fur:0};
 for(let i=0;i<N;i++){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];let a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e);const l=Math.hypot(a,b,c)||1;nor.set([a/l,b/l,c/l],i*3);
  const w={};for(const p of add){const d=Math.max(0,seg(p,x,y,z));const v=Math.exp(-d/.018);if(!(w[p[0]]>v))w[p[0]]=v}const t=Object.entries(w).sort((a,b)=>b[1]-a[1]).slice(0,4),s=t.reduce((a,b)=>a+b[1],0)||1;t.forEach(([b,v],k)=>{si[i*4+k]=+b;sw[i*4+k]=v/s});
  let cv=0;for(const p of cut)cv=Math.max(cv,1-Math.max(0,Math.abs(seg(p,x,y,z)))/.02);o.fur=0;paint(x,y,z,Math.max(0,cv),+t[0][0],o,b/l);col.set([o.c.r,o.c.g,o.c.b],i*3);fur[i]=o.fur}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(pos,3));G.setAttribute('normal',new T.BufferAttribute(nor,3));G.setAttribute('color',new T.BufferAttribute(col,3));G.setAttribute('fur',new T.BufferAttribute(fur,1));G.setAttribute('skinIndex',new T.BufferAttribute(si,4));G.setAttribute('skinWeight',new T.BufferAttribute(sw,4));G.setIndex(ix);return G}
const N3=`varying vec3 vB;varying float vF;float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const vh=`attribute float fur;varying vec3 vB;varying float vF;uniform float sh,len;`,bump=(a,f)=>`{float hh=(n3(vB*${f})+.5*n3(vB*${f}*2.3)+.8*smoothstep(.06,.0,abs(n3(vB*${(parseFloat(f)*.33).toFixed(1)})-.5)))*${a};vec3 vp=-vViewPosition,sx=dFdx(vp),sy=dFdy(vp),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gd=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2);normal=normalize(abs(dt)*normal-gd);}`;
function skin(o){return lit(new T.MeshStandardMaterial({vertexColors:true,roughness:o.rough,metalness:0}),{key:'skin'+o.f+o.a,noDirt:1,uniforms:{sh:{value:0},len:{value:0}},vHead:vh,vBody:'vB=position;vF=fur;',fHead:N3,fColor:`{float v=n3(vB*22.)*.6+n3(vB*70.)*.4;diffuseColor.rgb*=mix(.62,1.2,v);diffuseColor.r*=1.+.35*smoothstep(.07,.0,abs(n3(vB*13.)-.5));}`,fNormal:bump(o.a,o.f)})}
// smooth and even, for players
function plain(){return lit(new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0}),{key:'plain',noDirt:1,uniforms:{sh:{value:0},len:{value:0}},vHead:vh,vBody:'vB=position;vF=fur;',fHead:N3,fColor:'diffuseColor.rgb*=.93+.1*n3(vB*55.);'})}
function furMat(i,n,len,dens){const u={sh:{value:i/n},len:{value:len}};return lit(new T.MeshStandardMaterial({vertexColors:true,roughness:.7}),{key:'fur'+dens,noDirt:1,uniforms:u,vHead:vh,vBody:'vB=position;vF=fur;transformed+=normalize(objectNormal)*sh*len*fur*(.7+.3*sin(position.y*31.+position.x*23.))+vec3(0.,-.45,0.)*sh*sh*len*fur;',
 fHead:N3+'uniform float sh;',fColor:`{if(vF<.06)discard;vec3 q=vB*${dens};vec3 c=floor(q);float r=h3(c+.37);float d=length(fract(q)-.5);if(r<sh*.92||d>.72*(1.08-sh))discard;diffuseColor.rgb*=mix(.28,1.5,sh)*(.75+.5*r);}`})}
function build(bones,geo,mat,shells){const list=bones.map(b=>{const o=new T.Bone();o.name=b[0];return o}),g=new T.Group();bones.forEach((b,i)=>{const p=b[1]<0?null:bones[b[1]];list[i].position.set(b[2]-(p?p[2]:0),b[3]-(p?p[3]:0),b[4]-(p?p[4]:0));p?list[b[1]].add(list[i]):g.add(list[i])});g.updateMatrixWorld(true);const sk=new T.Skeleton(list);
 const mk=(m,cast)=>{const s=new T.SkinnedMesh(geo,m);s.bind(sk,new T.Matrix4());s.frustumCulled=false;s.castShadow=cast;s.receiveShadow=true;g.add(s);return s};mk(mat,true);if(shells)for(let i=1;i<=shells.n;i++)mk(furMat(i,shells.n,shells.len,shells.dens),false);
 const B={};list.forEach(b=>B[b.name]=b);return{group:g,B}}
const mir=(a,s)=>a.map((v,i)=>i==1||i==4?v*s:v);
const toothM=lit(new T.MeshStandardMaterial({color:0xb9a878,roughness:.25}),{noDirt:1}),eyeM=c=>new T.MeshBasicMaterial({color:c});
function teeth(bone,list){for(const[x,y,z,l,rx=0,rz=0]of list){const m=new T.Mesh(new T.ConeGeometry(.0085+l*.05,l,7),toothM);m.position.set(x,y,z);m.rotation.set(rx,0,rz);bone.add(m)}}

// ---------- monsters: the players' own body, gone wrong ----------
// Everyone here is an ape like you. Some still have legs, some lost them and run on their arms. Faces +z, feet on the floor.
const mixC=(a,b,t)=>a.lerp(b,Math.min(1,Math.max(0,t)));
function brute(o){const S=[-1,1],sin=Math.sin,cos=Math.cos,{hy,by,hd,hz=.12,hr,sw,tr,ar}=o,legs=!!o.legs,b=[['hip',-1,0,hy,o.back||0],['chest',0,0,by-tr*.35,0],['neck',1,0,by+tr*.45,hz*.35],['head',2,0,hd-hr*.35,hz*.8],['jaw',3,0,hd-hr*.35,hz+hr*.2]],pr=[],a=(...q)=>pr.push(q),bk=o.back||0;
 a(0,-tr*.28,hy,bk,tr*.28,hy,bk,tr*.72,tr*.72,.08);a(0,0,hy,bk,0,by-tr*.3,0,tr*.7,tr*.86,.1);a(1,-sw*.45,by,0,sw*.45,by,0,tr,tr,.1);a(1,-sw*.9,by+tr*.25,-.01,sw*.9,by+tr*.25,-.01,ar*1.45,ar*1.45,.08);a(2,0,by+tr*.4,hz*.2,0,hd-hr*.5,hz*.8,hr*.7,hr*.62,.06);
 if(!o.noHead){a(3,0,hd,hz,0,hd+hr*.14,hz-hr*.08,hr,hr*.98,.04);a(3,-hr*.4,hd-hr*.02,hz+hr*.82,hr*.4,hd-hr*.02,hz+hr*.82,hr*.25,hr*.25,.02);a(3,-hr*.18,hd-hr*.5,hz+hr*.8,hr*.18,hd-hr*.5,hz+hr*.8,hr*.42,hr*.42,.03);a(4,-hr*.2,hd-hr*.86,hz+hr*.62,hr*.2,hd-hr*.86,hz+hr*.7,hr*.3,hr*.3,.02);
  const e=o.ear||1;for(const s of S){a(3,s*hr*.95,hd+hr*.02,hz-hr*.1,s*hr*(1.05+.22*e),hd+hr*.12*e,hz-hr*.12,hr*.24*e,hr*.2*e,.015);a(3,s*hr*(1.1+.3*e),hd+hr*.1*e,hz+hr*.12,s*hr*(1.05+.2*e),hd+hr*.1*e,hz-hr*.02,hr*.13*e,hr*.11*e,.01,1)}
  if(o.eye!==0)for(const s of S)a(3,s*hr*.36,hd+hr*.12,hz+hr*1.3,s*hr*.36,hd+hr*.12,hz+hr*.7,hr*(o.eye||.24),hr*(o.eye||.24)*.95,.01,1);
  a(3,0,hd-hr*.68,hz+hr*1.5,0,hd-hr*.7,hz+hr*.5,hr*.34,hr*.26,.012,1);for(const s of S)a(3,s*hr*.1,hd-hr*.3,hz+hr*1.35,s*hr*.09,hd-hr*.28,hz+hr*1.05,hr*.06,hr*.06,.006,1)}
 const hand=o.up?by-o.arm:.075,hf=o.up?.06:.1,out=o.out??.1,el=(by+tr*.2+hand)/2+(o.up?0:.06),ex=sw+out*1.25;
 S.forEach(s=>{const n=s<0?'L':'R',k=b.length,x0=s*sw,x1=s*ex,x2=s*(sw+out);b.push(['arm'+n,1,x0,by+tr*.25,0],['fore'+n,k,x1,el,-.05],['hand'+n,k+1,x2,hand+ar*.4,hf]);a(k,x0,by+tr*.25,0,x1,el,-.05,ar*1.3,ar*.95,.05);a(k+1,x1,el,-.05,x2,hand+ar*.6,hf,ar*1.08,ar*.8,.05);a(k+2,x2,hand+ar*.4,hf,x2,hand,hf+.03,ar*.86,ar*.86,.03);
  const f=o.claw||1;for(let i=0;i<2;i++){const q=(i-.5)*ar*.95,dy=o.up?-ar*1.3*f:0,dz=o.up?.02:ar*1.5*f;a(k+2,x2+q,hand-(o.up?ar*.3:0),hf+.03,x2+q*1.2,hand+dy-.005,hf+.03+dz,ar*.4,ar*.3,.015);a(k+2,x2+q*1.2,hand+dy-.005,hf+.03+dz,x2+q*1.1,Math.max(.022,hand+dy*1.9-.02),hf+.05+dz*1.5,ar*.3,ar*(f>1.1?.07:.22),.01)}a(k+2,x2-s*ar*.5,hand+.01,hf+.02,x2-s*ar*1.3,hand-(o.up?ar*.9:0),hf+ar*.9,ar*.36,ar*.26,.015);
  if(legs){const L=b.length,h=o.lw||tr*.55,lr=o.lr||ar*1.1;b.push(['leg'+n,0,s*h,hy-.02,bk],['shin'+n,L,s*h*1.15,hy*.52,bk+.05],['foot'+n,L+1,s*h*1.15,.09,bk]);a(L,s*h,hy-.02,bk,s*h*1.15,hy*.52,bk+.05,lr*1.25,lr*.95,.06);a(L+1,s*h*1.15,hy*.52,bk+.05,s*h*1.15,.11,bk,lr*.95,lr*.66,.04);a(L+2,s*h*1.15,.055,bk-.02,s*h*1.25,.045,bk+lr*2.1,lr*.62,lr*.52,.03);for(let i=0;i<2;i++)a(L+2,s*h*1.22+(i-.5)*lr*.6,.04,bk+lr*2,s*h*1.25+(i-.5)*lr*.8,.03,bk+lr*3,lr*.3,lr*.2,.012)}});
 if(!legs)a(0,0,hy,bk,0,hy-tr*.75,bk+.02,tr*.72,tr*.42,.08);for(const q of o.more||[])pr.push(q);
 const r=monkey(b,o),B=r.B;
 const full=o.full||1.6;
 return{group:r.group,B,K:r.K,headPos:v=>B.head.getWorldPosition(v).add(V(0,hr*.35,0)),animate(p,sp,t,mad,fr){if(fr)return;const A=p*Math.PI*2,w=Math.min(1,sp/full),run=Math.min(1,Math.max(0,(sp-full)/3)),br=sin(t*1.7+hy*5),M2=mad>1;
  const ride=o.up?1:0;B.hip.position.y=hy+(o.float?.09*sin(t*1.9):0)+Math.abs(sin(A))*(legs?.045:.1)*w-(legs?.03*w:0);B.hip.rotation.set((o.up?.08:.16)*w+run*.14+(M2?-.12:0),sin(A)*.12*w,sin(A)*(o.sway||.07)*w);B.chest.rotation.set(br*.022+run*.08,-sin(A)*.16*w,0);
  const tw=o.twitch&&sin(t*1.7+hy)>.78?sin(t*47)*.22:0;B.neck.rotation.set(-run*.16-.05*w,0,.1*sin(t*.6));B.head.rotation.set(M2?-.12:-.05,(1-Math.min(1,mad))*.38*sin(t*.55+hy),.16*sin(t*.43)+tw);B.jaw.rotation.x=M2?.62+sin(t*36)*.1:mad==1?.32+.12*sin(t*8):.07+.04*br;r.jaw(B.jaw.rotation.x);
  S.forEach((s,k)=>{const n=k?'R':'L',q=A+(k?Math.PI:0),re=M2?1.45:mad==1&&o.up?.75:0,L=sin(q);
   B['arm'+n].rotation.set(o.up?L*.5*w*(1-re*.5)-re:-L*.72*w-re*.9,0,s*(.05+(M2?.35:0)));B['fore'+n].rotation.x=o.up?-.18-re*.35:-Math.max(0,cos(q))*.65*w-(M2?.45:0);B['hand'+n].rotation.x=o.up?-.12-.1*sin(t*3+k):Math.max(0,cos(q))*.5*w;
   if(legs){const u=o.up?q+Math.PI:q+Math.PI*.8;B['leg'+n].rotation.x=-sin(u)*(.48+run*.2)*w;B['shin'+n].rotation.x=Math.max(0,cos(u))*(.75+run*.4)*w;B['foot'+n].rotation.x=-Math.max(0,cos(u))*.2*w}})}}}
// ---------- monsters made from the player's own model: same head, fur, belly and hands, gone wrong ----------
const beastTone=(c,l)=>new T.Color(c).multiplyScalar(l);
// kind: 0 belly, 1 fur, 2 face, 3 claw, 4 bare bone
const bloodOn={value:1};export const setBlood=v=>bloodOn.value=v?1:0;
function beastMat(o,face){const U1={faceT:{value:face},c2:{value:new T.Color(o.c2??0x5a100a)},pale:{value:new T.Color(o.face)},spot:{value:o.spot||0},band:{value:o.band||0},gore:{value:o.gore??.5},vest:{value:new T.Color(o.vest||0)},ves:{value:o.vest?1:0},bOn:bloodOn,low:{value:o.up?o.by-o.arm:.05},top:{value:o.by}};
 return lit(new T.MeshStandardMaterial({map:chimpT[0],color:new T.Color(o.c),roughness:o.rough||.78,metalness:0}),{key:'beast',noDirt:1,uniforms:U1,vHead:'attribute float kind;attribute float part;varying float vK;varying float vP;varying vec3 vB;',vBody:'vK=kind;vP=part;vB=position;',fHead:N3.replace('varying float vF;','')+'varying float vK;varying float vP;uniform sampler2D faceT;uniform vec3 c2,pale,vest;uniform float spot,band,gore,ves,bOn,low,top;float wetB;',
  fColor:`{vec3 a=texture2D(map,vMapUv).rgb,b=texture2D(faceT,vMapUv).rgb;float n=n3(vB*17.)*.6+n3(vB*41.)*.4,big=n3(vB*7.+3.),hair=n3(vec3(vB.x*95.,vB.y*24.,vB.z*95.));vec3 k=diffuse;if(ves>.5&&vP>.5&&vP<1.5){k=vest;}
  if(spot>0.)k=mix(k,c2,smoothstep(1.-spot,1.04-spot,n3(vB*13.+5.)));if(band>0.&&(vP>.5))k=mix(k*.55,c2,smoothstep(-.35,.1,sin(vB.y*band+vB.x*13.+sin(vB.z*9.)*2.)));
  vec3 c=vK<.5?pale*(.4+.6*n)*(.75+.35*hair):vK<1.5?a*k*(.45+.95*hair):vK<2.5?b*k*(.8+.3*hair):vK<3.5?vec3(.05,.035,.03):vec3(.72,.62,.45)*(.6+.5*n);c*=mix(1.,.32,smoothstep(.5,.85,big)*.8);
  // blood: soaked hands and forearms, a wet mouth, runs down the front, and splashes
  float m=n3(vB*11.+11.)*.65+n*.35,run=n3(vec3(vB.x*42.,vB.y*5.,vB.z*42.)),bl=smoothstep(.76-gore*.12,.79-gore*.12,m);
  if(vP>1.5)bl=max(bl,smoothstep(.0,.16,gore*.72-(vB.y-low)/max(.2,top-low)+(run-.5)*.75+(m-.5)*.6));
  if(vP>.5&&vP<1.5)bl=max(bl,smoothstep(.0,.14,gore*.55-(top-vB.y)*.95+(run-.5)*1.2)*step(0.,vB.z+.05));
  if(vK>1.5&&vK<2.5)bl=max(bl,smoothstep(.0,.1,gore*.36+.02-distance(vMapUv*vec2(1.,1.25),vec2(.5,.14))+(run-.5)*.22));
  bl*=bOn;wetB=bl;vec3 rd=mix(vec3(.15,.003,.002),vec3(.035,.001,.001),smoothstep(.3,.7,n));diffuseColor.rgb=mix(c,rd,clamp(bl,0.,.95));diffuseColor.a=1.;}`,
  fNormal:bump('.0045*(1.-.75*wetB)','60.')+'roughnessFactor=mix(roughnessFactor,.27,wetB);'})}
const beastFaces={};
// the player's face with the eyes gouged out, or sewn shut
function beastFace(kind){if(beastFaces[kind])return beastFaces[kind];const c=document.createElement('canvas');c.width=c.height=448;const g=c.getContext('2d');g.drawImage(chimpT[0].image,0,0,448,448);const blob=(x,y,a,b,al)=>{const r=g.createRadialGradient(0,0,0,0,0,1);r.addColorStop(0,`rgba(0,0,0,${al})`);r.addColorStop(.62,`rgba(4,1,1,${al})`);r.addColorStop(1,'rgba(20,2,2,0)');g.save();g.translate(x,y);g.scale(a,b);g.fillStyle=r;g.beginPath();g.arc(0,0,1,0,7);g.fill();g.restore()};
 g.lineCap='round';const line=(w,al,...p)=>{g.strokeStyle=`rgba(12,4,4,${al})`;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);g.quadraticCurveTo(...p.slice(2));g.stroke()};
 for(let i=0;i<5;i++)line(5,.35-i*.04,120+i*8,196-i*17,224,176-i*19,328-i*8,196-i*17);line(8,.45,216,214,224,250,220,300);line(8,.45,232,214,224,250,228,300);
 for(const s of[-1,1]){const x=224+s*98;for(let i=0;i<4;i++)line(6-i,.5-i*.09,x-62,292+i*13,x,326+i*13,x+62,288+i*13);line(9,.5,224+s*44,322,224+s*92,360,224+s*104,420);
  if(kind=='blind'){blob(x,262,60,40,.75);g.strokeStyle='#160505';g.lineWidth=9;g.beginPath();g.moveTo(x-40,260);g.quadraticCurveTo(x,276,x+40,258);g.stroke();g.lineWidth=5;for(let i=-3;i<4;i++){g.beginPath();g.moveTo(x+i*12-4,243);g.lineTo(x+i*12+5,286);g.stroke()}}
  else if(kind=='eyes'){blob(x,254,74,66,.95);blob(x,258,58,54,1);blob(x,258,50,48,1);for(let i=0;i<6;i++){const q=x-34+i*14,l=26+(i*53%74);const w=g.createLinearGradient(0,290,0,300+l);w.addColorStop(0,'#1a0202');w.addColorStop(1,'rgba(90,4,3,0)');g.strokeStyle=w;g.lineWidth=8-(i%3)*2;g.beginPath();g.moveTo(q,288);g.lineTo(q+(i%2?3:-3),300+l);g.stroke()}}
  blob(224+s*27,316,12,14,1)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return beastFaces[kind]=t}
// parts as plain numbers, so a whole monster can become one single mesh
const beastParts={};
function beastPart(k){if(beastParts[k])return beastParts[k];let g;if(k=='ball'){g=new T.SphereGeometry(1,16,12);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*1.4,u.getY(i)*.7)}else if(k=='claw'){g=new T.ConeGeometry(1,1,7);g.translate(0,.5,0)}else g=chimpGeo(k=='head'||k=='body'?'ape':k);
 const n=g.attributes.position.count,p=new Float32Array(n*3),nn=new Float32Array(n*3),u=new Float32Array(n*2),kd=new Float32Array(n);for(let i=0;i<n;i++){p.set([g.attributes.position.getX(i),g.attributes.position.getY(i),g.attributes.position.getZ(i)],i*3);nn.set([g.attributes.normal.getX(i),g.attributes.normal.getY(i),g.attributes.normal.getZ(i)],i*3);u.set([g.attributes.uv.getX(i),g.attributes.uv.getY(i)],i*2);kd[i]=g.attributes.kind?g.attributes.kind.getX(i):k=='claw'?3:1}
 let ix=[...g.index.array];if(k=='head'||k=='body'){const w=chimpGeo('ape').attributes.skinWeight,o=[];for(let i=0;i<ix.length;i+=3){const h=(w.getY(ix[i])+w.getY(ix[i+1])+w.getY(ix[i+2]))/3>.5;if(h==(k=='head'))o.push(ix[i],ix[i+1],ix[i+2])}ix=o}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(p,3));G.setAttribute('normal',new T.BufferAttribute(nn,3));G.setAttribute('uv',new T.BufferAttribute(u,2));G.setAttribute('kind',new T.BufferAttribute(kd,1));G.setIndex(ix);
 // both turned round to face +z, middle at the origin
 if(k=='head')G.translate(0,.018,-.058).rotateY(Math.PI);if(k=='body')G.translate(0,.322,-.077).rotateY(Math.PI);return beastParts[k]=G}
class Beast{constructor(b,o){this.b=b;this.o=o;this.ix={};b.forEach((q,i)=>this.ix[q[0]]=i);this.P=[]}
 at(n){const q=this.b[this.ix[n]];return V(q[2],q[3],q[4])}
 add(k,bone,m,part=0,kind=null){const g=beastPart(k).clone();g.applyMatrix4(m);if(m.determinant()<0){const x=g.index.array;for(let i=0;i<x.length;i+=3){const t=x[i];x[i]=x[i+1];x[i+1]=t}}const n=g.attributes.position.count;if(kind!=null)g.attributes.kind.array.fill(kind);g.setAttribute('part',new T.BufferAttribute(new Float32Array(n).fill(part),1));const si=new Uint16Array(n*4),sw=new Float32Array(n*4);for(let i=0;i<n;i++){si[i*4]=this.ix[bone]??bone;sw[i*4]=1}g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));this.P.push(g)}
 // an arm or leg piece from a (thin end) to b (joint)
 limb(bone,a,b,r,k='fore',kind=null,part=2){const d=b.clone().sub(a),l=d.length()||.001;this.add(k,bone,new T.Matrix4().compose(a,new T.Quaternion().setFromUnitVectors(V(0,0,1),d.divideScalar(l)),V(r/.055,r/.055,l/.34)),part,kind)}
 ball(bone,p,r,s=V(1,1,1),kind=null){this.add('ball',bone,new T.Matrix4().compose(p,new T.Quaternion(),s.clone().multiplyScalar(r)),2,kind)}
 // e: which way the fingers point. sd: -1 or 1
 hand(bone,p,s,sd,e,claw=1){const m=new T.Matrix4().compose(p,new T.Quaternion().setFromEuler(e),V(s*(sd<0?-1:1),s,s)),q=new T.Matrix4();this.add('hand',bone,m,3);for(const[x,y,z,X,Z]of[[-.031,0,-.094,0,-1],[.0237,0,-.094,0,-1],[.083,-.007,.004,1,-.4]]){const d=V(X,-.18,Z).normalize();this.add('claw',bone,m.clone().multiply(q.compose(V(x,y,z),new T.Quaternion().setFromUnitVectors(V(0,1,0),d),V(.0095,.045*claw,.0095))),3)}}
 body(bone,lo,hi,rx,rz){const d=hi.clone().sub(lo),l=d.length();this.add('body',bone,new T.Matrix4().compose(lo.clone().add(hi).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.divideScalar(l)),V(rx/.131,l/.345,rz/.115)),1)}
 head(bone,p,k){this.add('head',bone,new T.Matrix4().compose(p,new T.Quaternion(),V(k,k,k)),0)}
 done(){const o=this.o,g=mergeGeometries(this.P),r=build(this.b,g,beastMat(o,beastFace(o.eye===0?'blind':o.many?'none':'eyes')));return r}}
const clawTooth=lit(new T.MeshStandardMaterial({color:0xcbbd8e,roughness:.3}),{key:'thing',noDirt:1}),gum=lit(new T.MeshStandardMaterial({color:0x070102,roughness:.25}),{key:'thing',noDirt:1});
// glowing pupils and a mouth full of teeth. Returns the function that opens the mouth
function beastMug(bone,p,k,o){const g=new T.Group();g.position.copy(p);g.scale.setScalar(k);bone.add(g);
 if(o.eye!==0){const em=eyeM(o.glow||new T.Color(2.4,2.1,1.6)),L=o.many?[[.047,.019,.114,.013],[.026,.047,.113,.009],[.072,.045,.1,.009],[.046,.071,.098,.007]]:[[.0472,.017,.1175,o.pin||.0078]];for(const s of[-1,1])for(const[x,y,z,r]of L){const e=new T.Mesh(new T.SphereGeometry(r,12,10),em);e.position.set(s*x,y,z);g.add(e)}}
 const W=.056*(o.wide||1),m=new T.Group();m.position.set(0,-.068,.128);m.rotation.x=.12;g.add(m);const hole=new T.Mesh(new T.SphereGeometry(1,24,14),gum);m.add(hole);const n=o.teeth||9,tl=.018*(o.tooth||.3)/.3,row=dn=>{const G=[];for(let i=0;i<n;i++){const q=(i-(n-1)/2)/((n-1)/2),f=Math.abs(Math.abs(q)-.6)<.15?1.55:1,c=new T.ConeGeometry(.0058,tl*f*(dn?1:.85),6);if(dn)c.rotateX(Math.PI);c.rotateZ((dn?1:-1)*q*.16);c.translate(q*W*.86,0,.0125-q*q*.012);G.push(c)}const t=new T.Mesh(mergeGeometries(G),clawTooth);m.add(t);return t},up=row(true),lo=row(false);
 return a=>{const h=.011+Math.min(.62,Math.max(0,a))*.075;hole.scale.set(W,h,.0125);up.position.y=h*.82-tl*.32;lo.position.y=-h*.82+tl*.3;m.position.y=-.066-h*.35}}
// b: bones, o: the recipe
function monkey(b,o){const M=new Beast(b,o),A=n=>M.at(n),{hy,by,hd,hz=.12,hr,sw,tr,ar}=o,bk=o.back||0,th=ar*1.15,lr=(o.lr||ar)*1.1,K=hr*1.42/.131;
 M.body('chest',V(0,hy-tr*.8,bk),V(0,by+tr*.62,0),Math.max(tr*1.12,sw*.86),tr*1.12);
 const hc=A('head').add(V(0,hr*.35,hz*.2));if(!o.noHead){M.limb('neck',hc.clone().add(V(0,-hr*.5,-hr*.2)),V(0,by+tr*.2,0),hr*.66);M.head('head',hc,K);if((o.ear||1)>1.2)for(const s of[-1,1])M.ball('head',hc.clone().add(V(s*K*(.135+.03*o.ear),K*.035,-K*.01)),K*.036*o.ear,V(.85,1.15,.28))}else M.limb('neck',V(0,hd-hr*.6,hz*.6),V(0,by+tr*.2,0),hr*.5);
 for(const s of[-1,1]){const n=s<0?'L':'R',a=A('arm'+n),f=A('fore'+n),h=A('hand'+n),hs=1.2*th/.055*(o.big||1);M.limb('arm'+n,f,a,th*1.08,'upper');M.limb('fore'+n,h,f,th);
  if(o.up)M.hand('hand'+n,h.clone().add(V(0,-.055*hs,0)),hs,s,new T.Euler(-Math.PI/2,0,0,'YXZ'),o.claw||1);else M.hand('hand'+n,V(h.x,.045*hs*.62,h.z+.05*hs),hs,s,new T.Euler(0,Math.PI,0),o.claw||1);
  if(o.legs){const l=A('leg'+n),q=A('shin'+n),t=A('foot'+n),fs=1.15*lr/.055;M.limb('leg'+n,q,l,lr*1.12,'upper');M.limb('shin'+n,t,q,lr);M.hand('foot'+n,V(t.x,.045*fs*.62,t.z+.05*fs),fs,s,new T.Euler(0,Math.PI,0),.8)}}
 for(const q of o.more||[]){if(q[10])continue;const a=V(q[1],q[2],q[3]),e=V(q[4],q[5],q[6]);a.distanceTo(e)<q[7]*.8?M.ball(q[0],a,q[7],V(1,.72,1)):M.limb(q[0],e,a,q[7],'fore',o.boneTail&&q[3]<-.3?4:null)}
 let two=null;if(o.two){two=hc.clone().add(V(o.two,-hr*.25,-hr*.2));M.limb('neck',two.clone().add(V(0,-hr*.5,0)),V(o.two*.45,by+tr*.2,0),hr*.55);M.head('neck',two,K*.86)}
 const r=M.done(),mug=[];if(!o.noHead){mug.push(beastMug(r.B.head,V(0,hr*.35,hz*.2),K,o));if(two)mug.push(beastMug(r.B.neck,two.clone().sub(A('neck')),K*.86,o))}r.K=K;r.jaw=a=>mug.forEach(f=>f(a));r.jaw(.07);return r}
const RECIPE={
 // two heads on one body, so it sees almost everything
 double:()=>({legs:1,hy:.72,by:1.12,hd:1.52,hz:.24,back:-.24,hr:.18,sw:.36,tr:.27,ar:.088,lw:.16,lr:.085,out:.12,two:-.42,teeth:11,tooth:.44,wide:1.25,claw:1.6,c:0x6e6a68,face:0x8a6a60,full:2,gore:.72,glow:new T.Color(3,.5,.25)}),
 // huge and blind. It hears everything
 howler:()=>({hy:.8,by:1.3,hd:1.66,hz:.42,back:-.4,hr:.25,sw:.56,tr:.42,ar:.15,out:.18,eye:0,teeth:15,tooth:.55,wide:1.6,claw:1.5,ear:1.6,c:0x2c2a2c,face:0x6a4a46,full:1.6,gore:.6}),
 // small, too many eyes, fits in vents, hates light
 nibbles:()=>({legs:1,hy:.22,by:.34,hd:.56,hz:.07,hr:.115,sw:.11,tr:.095,ar:.034,out:.06,lw:.055,lr:.034,many:1,ear:1.5,tooth:.34,teeth:9,claw:1.5,c:0x5a4a74,face:0x8a7088,twitch:1,full:2,gore:.55,glow:new T.Color(2.2,.7,2.8)}),
 // white as stone. Only moves when nobody looks
 marble:()=>({legs:1,up:1,hy:.98,by:1.5,hd:1.98,hz:.1,hr:.18,sw:.3,tr:.2,ar:.066,arm:1.0,claw:1.5,lw:.13,lr:.075,out:.12,c:0xa9a59c,face:0xa39e94,tooth:.36,wide:1.3,full:1.5,gore:.34,glow:new T.Color(2.6,.25,.15)}),
 // tall, in an old orange guard vest. Never hurries, always knows
 warden:()=>({legs:1,up:1,hy:1.3,by:2,hd:2.56,hz:.16,hr:.16,sw:.27,tr:.19,ar:.056,arm:1.38,claw:1.8,lw:.12,lr:.062,out:.14,c:0x30343a,face:0x5a5e62,vest:0xa8481a,tooth:.4,sway:.1,full:1.5,gore:.5,glow:new T.Color(3,2.6,1.6)}),
 // swims in the flooded hall
 undertow:()=>({hy:.34,by:.56,hd:.74,hz:.5,back:-.5,hr:.21,sw:.36,tr:.26,ar:.1,out:.26,teeth:15,tooth:.6,wide:1.5,claw:1.9,c:0x1d4a58,c2:0x7ad0c0,spot:.28,face:0x4a6a66,rough:.24,full:1.2,gore:.42,glow:new T.Color(.5,2.8,2.2)}),
 // striped sprinter from the Deep
 gnaw:()=>({legs:1,hy:.62,by:.86,hd:1.14,hz:.36,back:-.42,hr:.175,sw:.28,tr:.21,ar:.075,lw:.14,lr:.078,out:.08,teeth:17,tooth:.55,wide:1.7,claw:1.6,c:0x9a6a34,c2:0x1c0d08,band:24,face:0x8a6a54,full:2.2,gore:.78,glow:new T.Color(2.8,2,.4)})};
const steel=(c,r=.45)=>lit(new T.MeshStandardMaterial({color:c,roughness:r,metalness:.55}),{key:'thing',noDirt:1});
const bit=(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);p.add(o);return o};
// links hanging from a bone. Returns the last one
function chain(p,n,x,y,z,m,s=.035){let o;const g=new T.TorusGeometry(s,s*.3,6,12).scale(.7,1.15,1);for(let i=0;i<n;i++)o=bit(p,g,m,x,y-i*s*1.75,z,0,i%2?Math.PI/2:0,0);return o}
const cuff=(b,r,m,y=0)=>bit(b,new T.CylinderGeometry(r,r,r*.9,16,1),m,0,y,0);
// what each one carries or has bolted on
const GEAR={
 double(c){const r=steel(0x4a2a1c,.7),i=steel(0x767c80);bit(c.B.chest,new T.TorusGeometry(.3,.03,8,24),r,0,.02,0,1.45);for(let k=0;k<9;k++){const a=k*.7;bit(c.B.chest,new T.ConeGeometry(.018,.09,6),i,Math.cos(a)*.33,.03,Math.sin(a)*.33,Math.PI/2*Math.sin(a),0,-Math.PI/2*Math.cos(a))}},
 howler(c){const m=steel(0x3a3634,.6),r=steel(0x5a2c18,.75);for(const n of['L','R']){cuff(c.B['hand'+n],.2,r,.16);chain(c.B['hand'+n],n=='L'?3:4,n=='L'?-.2:.2,.14,.04,m,.045)}bit(c.B.neck,new T.TorusGeometry(.25,.045,8,24),r,0,.02,.02,1.3);chain(c.B.neck,6,0,-.03,.29,m,.05)},
 marble(c){const m=steel(0x15100e,.9);for(const[a,x,y,z,l,rz]of[['chest',.05,.1,.205,.34,.5],['chest',-.08,-.12,.2,.26,-.7],['chest',.02,-.3,.19,.22,.3]])for(let i=0;i<4;i++)bit(c.B[a],new T.BoxGeometry(.012,l/3.4,.02),m,x+(i%2?.018:-.018),y+(i-1.5)*l/4,z,0,0,rz*(i%2?1:-1))},
 warden(c){const m=steel(0x5b5f62),r=steel(0x5e2412,.6),h=new T.Group();h.position.set(.0,-.1,.03);c.B.handR.add(h);chain(h,7,0,0,0,m,.036);const k=bit(h,new T.TorusGeometry(.1,.017,8,20,4),r,0,-.56,0,0,0,2.6);bit(k,new T.ConeGeometry(.019,.09,8),r,.1,-.03,0,0,0,Math.PI);cuff(c.B.handR,.07,r,.05);const L=new T.Group();L.position.set(0,-.2,.03);c.B.handL.add(L);bit(L,new T.CylinderGeometry(.055,.055,.14,10),new T.MeshBasicMaterial({color:new T.Color(2.6,1.3,.35)}),0,-.1,0);for(const y of[-.01,-.19])bit(L,new T.CylinderGeometry(.075,.08,.04,10),r,0,y,0);for(let i=0;i<4;i++)bit(L,new T.CylinderGeometry(.006,.006,.18,5),m,Math.cos(i*1.571)*.07,-.1,Math.sin(i*1.571)*.07);bit(L,new T.TorusGeometry(.05,.007,6,14),m,0,.05,0);const q=new T.Quaternion(),u=new T.Euler(),hang=(o,a,b)=>{o.parent.getWorldQuaternion(q);o.quaternion.copy(q.invert()).multiply(q.clone().setFromEuler(u.set(a,0,b)))};return t=>{hang(h,.22*Math.sin(t*2.1),.16*Math.sin(t*1.6));hang(L,.14*Math.sin(t*2.4),.1*Math.sin(t*1.9))}},
 undertow(c){const m=steel(0x2e4a2a,.5);for(let i=0;i<9;i++){const a=i*.7-2.6;bit(c.B.chest,new T.BoxGeometry(.035,.3+(i%3)*.12,.012),m,Math.sin(a)*.27,.08,Math.cos(a)*.24,.25*Math.cos(a),a,.2*Math.sin(i))}},
 // a saw blade where one hand used to be useful
 gnaw(c){const m=steel(0x8d8f8e,.3),r=steel(0x5a1a0e,.55),h=new T.Group();h.position.set(.13,.17,.06);c.B.handR.add(h);const s=new T.Shape(),N=22;for(let i=0;i<N*2;i++){const a=i*Math.PI/N+(i%2?.09:0),q=i%2?.225:.185;i?s.lineTo(Math.cos(a)*q,Math.sin(a)*q):s.moveTo(Math.cos(a)*q,Math.sin(a)*q)}const g=new T.ExtrudeGeometry(s,{depth:.01,bevelEnabled:false});g.translate(0,0,-.005);g.rotateY(Math.PI/2);const d=bit(h,g,m);for(let i=0;i<5;i++)bit(d,new T.BoxGeometry(.014,.05+.02*(i%3),.1),r,0,Math.cos(i*1.26)*.15,Math.sin(i*1.26)*.15,-i*1.26);bit(h,new T.CylinderGeometry(.06,.06,.16,14),r,-.05,0,0,0,0,Math.PI/2);bit(h,new T.BoxGeometry(.05,.05,.34),steel(0x2a2c2e),-.1,.04,-.1,.35);let q=0,o=0;return(t,mad)=>{q+=Math.min(.1,Math.max(0,t-o))*(mad?26:5);o=t;d.rotation.x=q}}};
export function makeCreature(kind){const c=brute(RECIPE[kind]()),f=GEAR[kind]?.(c);if(f){const a=c.animate;c.animate=(p,sp,t,mad,fr,...r)=>{a(p,sp,t,mad,fr,...r);if(!fr)f(t,mad)}}return c}

// plain, unskinned material and geometry for loose pieces
const bare=new T.Color();export const pieceMat=c=>{const m=chimpMat();m.color.copy(bare.set(c));m.userData.fur=[];return m};
export function clip(geo,keep){const p=geo.attributes.position,ix=geo.index.array,o=[];for(let i=0;i<ix.length;i+=3){const y=(p.getY(ix[i])+p.getY(ix[i+1])+p.getY(ix[i+2]))/3;if(keep(y,(p.getX(ix[i])+p.getX(ix[i+1])+p.getX(ix[i+2]))/3))o.push(ix[i],ix[i+1],ix[i+2])}const g=geo.clone();g.setIndex(o);return g}
// ---------- the player: FlexoFrogVR's Chaotic Chimps model (see chimp.js) ----------
const chimpT=[FUR,FACE].map((u,i)=>{const im=new Image(),t=new T.Texture(im);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.ready=new Promise(r=>{im.onload=()=>{t.needsUpdate=true;r()};im.onerror=r});im.src=u;return t});
export const chimpReady=Promise.all(chimpT.map(t=>t.ready));
const cgeo={},raw=(s,Ty)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);return new Ty(u.buffer)};
function chimpGeo(k){if(cgeo[k])return cgeo[k];const d=CP[k],g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(raw(d.p,Float32Array),3));g.setAttribute('normal',new T.BufferAttribute(raw(d.n,Int8Array),3,true));g.setAttribute('uv',new T.BufferAttribute(raw(d.u,Float32Array),2));g.setAttribute('kind',new T.BufferAttribute(raw(d.k,Uint8Array),1));g.setAttribute('skinIndex',new T.BufferAttribute(raw(d.s,Uint8Array),4));g.setAttribute('skinWeight',new T.BufferAttribute(raw(d.w,Uint8Array),4,true));g.setIndex(new T.BufferAttribute(raw(d.i,Uint16Array),1));return cgeo[k]=g}
// kind: 0 smooth belly, 1 fur, 2 face. The whole face keeps its own grey, whatever colour the player picks.
function chimpMat(){return lit(new T.MeshStandardMaterial({map:chimpT[0],roughness:.8,metalness:0}),{key:'chimp',noDirt:1,uniforms:{faceT:{value:chimpT[1]}},vHead:'attribute float kind;varying float vK;',vBody:'vK=kind;',fHead:'varying float vK;uniform sampler2D faceT;',fColor:`{vec3 a=texture2D(map,vMapUv).rgb;vec3 b=texture2D(faceT,vMapUv).rgb;diffuseColor.rgb=vK<.5?mix(diffuse,vec3(.8),.22)*.72:vK<1.5?a*diffuse:b;diffuseColor.a=1.;}`})}
export function makeHand(){const b=HAND.map(([n,...p],i)=>[n,[-1,0,1,2,0,4,5,0,7][i],...p]),r=build(b,chimpGeo('hand'),chimpMat()),B=r.B;r.group.userData.fit={2:[0,0,.012]};
 return{group:r.group,tip:v=>B.f12.localToWorld(v.set(0,0,TIP)),curl(i,m,t){for(let f=0;f<2;f++){const c=f==1?i:m;B['f'+f+0].rotation.x=-c*.62;B['f'+f+1].rotation.x=-c*1.35;B['f'+f+2].rotation.x=-c*1.45}B.t0.rotation.set(-t*.35,t*.45,0);B.t1.rotation.set(-t*.3,t*.95,0)}}}
export function makeForearm(opt={}){return build([['a',-1,0,0,0]],chimpGeo(opt.upper?'upper':'fore'),chimpMat()).group}

// Origin at the eyes, facing -z. Hats and faces were made for a rounder head, so "fit" nudges them into place
export function makeApe(){const r=build([['body',-1,0,-.16,.055],['head',0,0,-.07,.05]],chimpGeo('ape'),chimpMat()),B=r.B;B.head.userData.fit={0:[0,-.058,0],1:[0,-.012,.024]};return{group:r.group,head:B.head,body:B.body,live(){}}}
