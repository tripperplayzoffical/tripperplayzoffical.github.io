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
const vh=`attribute float fur;varying vec3 vB;varying float vF;uniform float sh,len;`,bump=(a,f)=>`{float hh=(n3(vB*${f})+.5*n3(vB*${f}*2.3)+.8*smoothstep(.06,.0,abs(n3(vB*${(f*.33).toFixed(1)})-.5)))*${a};vec3 vp=-vViewPosition,sx=dFdx(vp),sy=dFdy(vp),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gd=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2);normal=normalize(abs(dt)*normal-gd);}`;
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
function beastMat(o,face){const U1={faceT:{value:face},c2:{value:new T.Color(o.c2??0x5a100a)},pale:{value:new T.Color(o.face)},spot:{value:o.spot||0},band:{value:o.band||0},gore:{value:o.gore??.5},vest:{value:new T.Color(o.vest||0)},ves:{value:o.vest?1:0}};
 return lit(new T.MeshStandardMaterial({map:chimpT[0],color:new T.Color(o.c),roughness:o.rough||.72,metalness:0}),{key:'beast',noDirt:1,uniforms:U1,vHead:'attribute float kind;attribute float part;varying float vK;varying float vP;varying vec3 vB;',vBody:'vK=kind;vP=part;vB=position;',fHead:N3.replace('varying float vF;','')+'varying float vK;varying float vP;uniform sampler2D faceT;uniform vec3 c2,pale,vest;uniform float spot,band,gore,ves;',
  fColor:`{vec3 a=texture2D(map,vMapUv).rgb,b=texture2D(faceT,vMapUv).rgb;float n=n3(vB*17.)*.6+n3(vB*41.)*.4,big=n3(vB*7.+3.);vec3 k=diffuse;if(ves>.5&&vP>.5&&vP<1.5){k=vest;}
  if(spot>0.)k=mix(k,c2,smoothstep(1.-spot,1.04-spot,n3(vB*13.+5.)));if(band>0.&&(vP>.5))k=mix(k*.55,c2,smoothstep(-.35,.1,sin(vB.y*band+vB.x*13.+sin(vB.z*9.)*2.)));
  vec3 c=vK<.5?pale*(.62+.45*n):vK<1.5?a*k:vK<2.5?b*k:vK<3.5?vec3(.05,.035,.03):vec3(.72,.62,.45)*(.6+.5*n);c*=mix(1.,.45,smoothstep(.55,.85,big)*.75);
  float bl=gore*smoothstep(.62,.7,n3(vB*9.+11.)*.75+n*.25);if(vK>1.5&&vK<2.5)bl=max(bl,gore*1.3*smoothstep(.34,.05,distance(vMapUv*vec2(1.,1.25),vec2(.5,.14))+n*.12));
  diffuseColor.rgb=mix(c,vec3(.17,.006,.004)*(.6+n),clamp(bl,0.,.92));diffuseColor.a=1.;}`})}
const beastFaces={};
// the player's face with the eyes gouged out, or sewn shut
function beastFace(kind){if(beastFaces[kind])return beastFaces[kind];const c=document.createElement('canvas');c.width=c.height=448;const g=c.getContext('2d');g.drawImage(chimpT[0].image,0,0,448,448);const blob=(x,y,a,b,al)=>{const r=g.createRadialGradient(0,0,0,0,0,1);r.addColorStop(0,`rgba(0,0,0,${al})`);r.addColorStop(.62,`rgba(4,1,1,${al})`);r.addColorStop(1,'rgba(20,2,2,0)');g.save();g.translate(x,y);g.scale(a,b);g.fillStyle=r;g.beginPath();g.arc(0,0,1,0,7);g.fill();g.restore()};
 g.lineCap='round';for(const s of[-1,1]){const x=224+s*98;if(kind=='blind'){g.strokeStyle='#160505';g.lineWidth=9;g.beginPath();g.moveTo(x-36,258);g.quadraticCurveTo(x,274,x+36,256);g.stroke();g.lineWidth=5;for(let i=-3;i<4;i++){g.beginPath();g.moveTo(x+i*11-3,246);g.lineTo(x+i*11+4,282);g.stroke()}}
  else if(kind=='eyes'){blob(x,256,58,52,1);blob(x,262,46,44,1);g.strokeStyle='#120303';for(let i=0;i<4;i++){const q=x-24+i*16;g.lineWidth=7-i;g.beginPath();g.moveTo(q,290);g.lineTo(q+s*(i-1)*3,320+(i*37%50));g.stroke()}g.lineWidth=12;g.beginPath();g.moveTo(224+s*32,234);g.lineTo(224+s*140,186);g.stroke()}
  blob(224+s*27,316,9,11,1)}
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
 if(o.eye!==0){const em=eyeM(o.glow||new T.Color(2.4,2.1,1.6)),L=o.many?[[.047,.019,.114,.013],[.026,.047,.113,.009],[.072,.045,.1,.009],[.046,.071,.098,.007]]:[[.0472,.017,.1175,Math.min(.0165,.0085+(o.pupil||.07)*.06)]];for(const s of[-1,1])for(const[x,y,z,r]of L){const e=new T.Mesh(new T.SphereGeometry(r,12,10),em);e.position.set(s*x,y,z);g.add(e)}}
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
 // legs, tall, wrapped in old bandages
 orderly:()=>({legs:1,up:1,hy:.95,by:1.52,hd:2.0,hz:.12,hr:.135,sw:.26,tr:.18,ar:.058,arm:1.02,claw:1.6,lw:.11,lr:.066,c:0xa89a86,c2:0xe6dcc0,band:62,face:0x9a8a74,twitch:1,gore:.7}),
 // legs, huge, orange work vest and a hard hat
 foreman:()=>({legs:1,up:1,hat:1,hy:.72,by:1.28,hd:1.78,hz:.14,hr:.16,sw:.42,tr:.34,ar:.11,arm:.8,lw:.22,lr:.12,c:0x7a5a48,vest:0xff7a1a,face:0xd8d8a0,sway:.13,full:1.7,gore:.45}),
 // no legs, no eyes, enormous ears
 hush:()=>({hy:.42,by:.62,hd:.84,hz:.3,back:-.22,hr:.155,sw:.27,tr:.19,ar:.066,out:.24,ear:2.4,eye:0,teeth:13,tooth:.42,wide:1.3,claw:1.8,c:0xa89c98,face:0xb06a60,twitch:1,full:1.2,gore:.4}),
 // legs, tiny, all eyes
 pip:()=>({legs:1,hy:.2,by:.33,hd:.54,hz:.05,hr:.1,sw:.1,tr:.085,ar:.031,out:.05,lw:.05,lr:.032,pupil:.13,ear:1.4,tooth:.34,teeth:9,c:0xc07ab0,face:0xe8b8b0,twitch:1,full:2,gore:.35}),
 // no legs, a mountain of black fur
 subject:()=>({hy:.6,by:.98,hd:1.34,hz:.2,back:-.16,hr:.175,sw:.4,tr:.31,ar:.115,out:.12,teeth:11,tooth:.5,wide:1.25,claw:1.5,c:0x2c2830,face:0x6a5a56,full:1.5,gore:.4,glow:new T.Color(3,.35,.2)}),
 // legs, a television for a head
 test:()=>({legs:1,up:1,noHead:1,hy:.88,by:1.4,hd:1.86,hz:.05,hr:.12,sw:.22,tr:.17,ar:.052,arm:.9,claw:1.5,lw:.1,lr:.062,c:0x4a5666,face:0x8a94a0,twitch:1,gore:.4}),
 // no legs, floats, trailing rags
 drift:()=>({up:1,float:1,hy:1.12,by:1.56,hd:1.97,hz:.1,hr:.13,sw:.22,tr:.16,ar:.044,arm:1.05,claw:2,c:0x86a4c0,face:0xd0dfe6,glow:new T.Color(.7,2.2,2.8),full:2,sway:.03,gore:.15,more:Array.from({length:9},(_,i)=>{const a=i*.7,q=.05+i%3*.03;return[0,Math.sin(a)*.08,1.05,Math.cos(a)*.07,Math.sin(a)*(.12+q),.42+(i*5%4)*.1,Math.cos(a)*(.1+q)-.12,.026,.006,.04]})}),
 // no legs, torn off at the waist, drags its spine
 half:()=>({boneTail:1,hy:.34,by:.52,hd:.78,hz:.2,back:-.12,hr:.145,sw:.25,tr:.18,ar:.07,out:.14,c:0xc89468,face:0xd8b090,glow:new T.Color(2.6,1.4,.4),full:1.4,gore:1,more:Array.from({length:7},(_,i)=>[0,Math.sin(i)*.015,.25-i*.02,-.24-i*.075,Math.sin(i+1)*.015,.235-i*.02,-.31-i*.075,.036-i*.003,.03-i*.003,.014])}),
 // legs, and one head too many
 twin:()=>({legs:1,up:1,two:.36,hy:.94,by:1.5,hd:1.95,hz:.12,hr:.13,sw:.34,tr:.22,ar:.07,arm:.96,claw:1.4,lw:.13,lr:.078,c:0xb0503a,face:0xe0b098,twitch:1,gore:.5})};
export function makeCreature(kind,few){if(kind=='weaver')return makeWeaver(few);const o=RECIPE[kind](),m=brute(o),B=m.B,K=m.K;
 if(o.hat){const y=lit(new T.MeshStandardMaterial({color:0xf0b418,roughness:.35}),{key:'thing',noDirt:1}),h=new T.Mesh(new T.SphereGeometry(.142,26,12,0,7,0,1.45),y),r=new T.Mesh(new T.CylinderGeometry(.172,.172,.011,26),y),g=new T.Group();g.position.set(0,o.hr*.35+.055*K,o.hz*.2);g.scale.setScalar(K);r.position.set(0,.012,.02);h.castShadow=true;g.add(h,r);B.head.add(g)}
 if(kind=='test')return tvHead(m);return m}
function tvHead(m){const g=new T.Group();g.position.set(0,.09,.05);m.B.head.add(g);
 const sh=lit(new T.MeshStandardMaterial({color:0x4b4a42,roughness:.45}),{noDirt:1}),B=(w,h,d,x,y,z)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),sh);q.position.set(x,y,z);q.castShadow=true;g.add(q)};B(.46,.38,.22,0,0,-.02);B(.32,.28,.16,0,0,-.18);B(.46,.04,.05,0,.17,.11);B(.46,.05,.05,0,-.165,.11);B(.04,.38,.05,-.21,0,.11);B(.07,.38,.05,.195,0,.11);for(const s of[-1,1]){const a=new T.Mesh(new T.CylinderGeometry(.004,.004,.36,5),sh);a.position.set(s*.08,.34,-.06);a.rotation.z=-s*.4;g.add(a)}
 const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d'),tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;const s=new T.Mesh(new T.PlaneGeometry(.37,.3),new T.MeshBasicMaterial({map:tx}));s.position.set(-.012,0,.105);g.add(s);let last=0;const an=m.animate;
 m.animate=(p,sp,t,mad)=>{an(p,sp,t,mad);if(t-last<.07&&t>=last)return;last=t;const bad=mad>=1;['#c9c9c9','#c9c02e','#2ec0c0','#2ec02e','#c02ec0','#c02e2e','#2e2ec0'].forEach((c,i)=>{x.fillStyle=bad?['#3a0000','#7a0500'][i%2]:c;x.fillRect(i*18.3,0,19,128)});x.fillStyle='#000';const j=()=>(Math.random()-.5)*(bad?9:2);x.beginPath();x.arc(40+j(),46+j(),bad?14:9,0,7);x.arc(88+j(),46+j(),bad?14:9,0,7);x.fill();x.lineWidth=7;x.beginPath();x.moveTo(22,78+j());for(let i=1;i<9;i++)x.lineTo(22+i*10.5,bad?(i%2?72:102)+j():80+Math.sin(i/8*3.14)*22+j());x.stroke();for(let i=0;i<70;i++){x.fillStyle=`rgba(255,255,255,${Math.random()*.35})`;x.fillRect(Math.random()*128,Math.random()*128,Math.random()*30,1.5)}tx.needsUpdate=true};return m}

// plain, unskinned material and geometry for loose pieces
const bare=new T.Color();export const pieceMat=c=>{const m=chimpMat();m.color.copy(bare.set(c));m.userData.fur=[];return m};
export function clip(geo,keep){const p=geo.attributes.position,ix=geo.index.array,o=[];for(let i=0;i<ix.length;i+=3){const y=(p.getY(ix[i])+p.getY(ix[i+1])+p.getY(ix[i+2]))/3;if(keep(y,(p.getX(ix[i])+p.getX(ix[i+1])+p.getX(ix[i+2]))/3))o.push(ix[i],ix[i+1],ix[i+2])}const g=geo.clone();g.setIndex(o);return g}
// ---------- the player: FlexoFrogVR's Chaotic Chimps model (see chimp.js) ----------
const chimpT=[FUR,FACE].map((u,i)=>{const im=new Image(),t=new T.Texture(im);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.ready=new Promise(r=>{im.onload=()=>{t.needsUpdate=true;r()};im.onerror=r});im.src=u;return t});
export const chimpReady=Promise.all(chimpT.map(t=>t.ready));
const cgeo={},raw=(s,Ty)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);return new Ty(u.buffer)};
function chimpGeo(k){if(cgeo[k])return cgeo[k];const d=CP[k],g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(raw(d.p,Float32Array),3));g.setAttribute('normal',new T.BufferAttribute(raw(d.n,Int8Array),3,true));g.setAttribute('uv',new T.BufferAttribute(raw(d.u,Float32Array),2));g.setAttribute('kind',new T.BufferAttribute(raw(d.k,Uint8Array),1));g.setAttribute('skinIndex',new T.BufferAttribute(raw(d.s,Uint8Array),4));g.setAttribute('skinWeight',new T.BufferAttribute(raw(d.w,Uint8Array),4,true));g.setIndex(new T.BufferAttribute(raw(d.i,Uint16Array),1));return cgeo[k]=g}
// kind: 0 smooth belly, 1 fur, 2 face. The face picture is see-through where the eyes and mouth are, and those keep their own colours
function chimpMat(){return lit(new T.MeshStandardMaterial({map:chimpT[0],roughness:.8,metalness:0}),{key:'chimp',noDirt:1,uniforms:{faceT:{value:chimpT[1]}},vHead:'attribute float kind;varying float vK;',vBody:'vK=kind;',fHead:'varying float vK;uniform sampler2D faceT;',fColor:`{vec3 a=texture2D(map,vMapUv).rgb;vec4 b=texture2D(faceT,vMapUv);diffuseColor.rgb=vK<.5?mix(diffuse,vec3(.8),.22)*.72:vK<1.5?a*diffuse:b.rgb*mix(vec3(1.),diffuse,b.a);diffuseColor.a=1.;}`})}
export function makeHand(){const b=HAND.map(([n,...p],i)=>[n,[-1,0,1,2,0,4,5,0,7][i],...p]),r=build(b,chimpGeo('hand'),chimpMat()),B=r.B;r.group.userData.fit={2:[0,0,.012]};
 return{group:r.group,tip:v=>B.f12.localToWorld(v.set(0,0,TIP)),curl(i,m,t){for(let f=0;f<2;f++){const c=f==1?i:m;B['f'+f+0].rotation.x=-c*.62;B['f'+f+1].rotation.x=-c*1.35;B['f'+f+2].rotation.x=-c*1.45}B.t0.rotation.set(-t*.35,t*.45,0);B.t1.rotation.set(-t*.3,t*.95,0)}}}
export function makeForearm(opt={}){return build([['a',-1,0,0,0]],chimpGeo(opt.upper?'upper':'fore'),chimpMat()).group}

// Origin at the eyes, facing -z. Hats and faces were made for a rounder head, so "fit" nudges them into place
export function makeApe(){const r=build([['body',-1,0,-.16,.055],['head',0,0,-.07,.05]],chimpGeo('ape'),chimpMat()),B=r.B;B.head.userData.fit={0:[0,-.058,0],1:[0,-.012,.024]};return{group:r.group,head:B.head,body:B.body,live(){}}}
// The Weaver: a monkey from the waist up, a spider from the waist down
export function makeWeaver(few){sculpt.tag='weaver';const S=[-1,1],sin=Math.sin,cos=Math.cos,b=[['hip',-1,0,.78,-.12],['spine',0,0,.95,.02],['chest',1,0,1.2,.1],['neck',2,0,1.42,.2],['head',3,0,1.5,.3],['jaw',4,0,1.44,.34],['sac',0,0,.84,-.36]];
 const pr=[[0,0,.78,-.22,0,.8,.06,.17,.15,.08],[1,0,.92,.02,0,1.1,.07,.13,.15,.08],[2,-.09,1.24,.13,.09,1.24,.13,.145,.145,.07],[2,-.2,1.33,.09,.2,1.33,.09,.095,.095,.08],[3,0,1.36,.12,0,1.47,.24,.09,.08,.06],[4,0,1.56,.27,0,1.6,.25,.112,.1,.05],[4,-.05,1.58,.36,.05,1.58,.36,.028,.028,.025],[4,-.02,1.5,.37,.02,1.5,.37,.05,.05,.04],[5,-.03,1.445,.35,.03,1.445,.37,.032,.032,.025],
  [6,0,.86,-.34,0,.98,-.72,.2,.33,.1],[6,0,1.0,-.86,0,.96,-1.12,.27,.12,.12],[6,-.04,.9,-1.16,-.05,.88,-1.27,.03,.012,.02],[6,.04,.9,-1.16,.05,.88,-1.27,.03,.012,.02],[4,0,1.455,.47,0,1.46,.33,.03,.03,.012,1],[4,-.012,1.525,.43,-.012,1.52,.39,.007,.007,.005,1],[4,.012,1.525,.43,.012,1.52,.39,.007,.007,.005,1]];
 for(let i=0;i<4;i++)for(const s of S)pr.push([4,s*(.026+i*.021),1.555+(i%2)*.022,.45-i*.022,s*(.026+i*.021),1.555+(i%2)*.022,.37-i*.02,.0135-i*.0012,.012,.006,1]);
 S.forEach(s=>{const n=s<0?'L':'R',o=b.length;b.push(['arm'+n,2,s*.24,1.32,.1],['fore'+n,o,s*.4,1.02,.16],['hand'+n,o+1,s*.4,.78,.42]);const a=(...q)=>pr.push(q);a(o,s*.24,1.32,.1,s*.4,1.02,.16,.075,.05,.05);a(o+1,s*.4,1.02,.16,s*.4,.8,.4,.058,.036,.04);a(o+2,s*.4,.78,.42,s*.4,.73,.48,.042,.04,.02);for(let i=0;i<3;i++){const x=s*(.37+i*.03);a(o+2,x,.73,.48,x+s*.005,.67,.55,.015,.012,.01);a(o+2,x+s*.005,.67,.55,x,.6,.56,.012,.004,.008)}
  for(let i=0;i<4;i++){const q=b.length,A=(i-1.5)*.62-.1,dx=cos(A),dz=sin(A),z0=-.24+i*.1;b.push(['up'+n+i,0,s*.13,.8,z0],['lo'+n+i,q,s*(.13+dx*.52),1.3,z0+dz*.52],['ft'+n+i,q+1,s*(.13+dx*1.0),.55,z0+dz*1.0]);a(q,s*.1,.8,z0,s*(.13+dx*.52),1.3,z0+dz*.52,.06,.036,.05);a(q+1,s*(.13+dx*.52),1.3,z0+dz*.52,s*(.13+dx*1.0),.55,z0+dz*1.0,.042,.024,.03);a(q+2,s*(.13+dx*1.0),.55,z0+dz*1.0,s*(.13+dx*1.16),.02,z0+dz*1.16,.026,.0165,.02)}});
 const o={c:0x4a3a46,c2:0xc01410,spot:.2,face:0x9a7a74,gore:.45,many:1,glow:new T.Color(2.8,.4,.2),teeth:13,tooth:.5,wide:1.35},M=new Beast(b,o),A=n=>M.at(n),HC=V(0,1.57,.3),K=1.18;
 M.ball('sac',V(0,1.0,-.66),.31,V(1,.95,1.25));M.ball('sac',V(0,.96,-1.02),.2,V(1,.95,1.2));M.limb('sac',V(0,.93,-.6),V(0,.86,-.2),.13);M.limb('sac',V(0,.88,-1.3),V(0,.95,-1.1),.05);M.body('chest',V(0,.8,-.02),V(0,1.42,.1),.24,.19);M.limb('neck',V(0,1.5,.26),V(0,1.33,.1),.08);M.head('head',HC,K);
 for(const s of S){const n=s<0?'L':'R';M.limb('arm'+n,A('fore'+n),A('arm'+n),.055,'upper');M.limb('fore'+n,A('hand'+n),A('fore'+n),.047);M.hand('hand'+n,A('hand'+n).add(V(0,-.02,.06)),1.05,s,new T.Euler(0,Math.PI,0),2);for(let i=0;i<4;i++){const u=A('up'+n+i),l=A('lo'+n+i),f=A('ft'+n+i),e=f.clone().add(f.clone().sub(l).setY(0).normalize().multiplyScalar(.16)).setY(.03);M.limb('up'+n+i,l,u,.05,'upper');M.limb('lo'+n+i,f,l,.04);M.limb('ft'+n+i,e,f,.028);M.ball('lo'+n+i,l,.05)}}
 const r=M.done(),B=r.B,jaw=beastMug(B.head,HC.clone().sub(A('head')),K,o);
 return{group:r.group,B,headPos:v=>B.head.getWorldPosition(v).add(V(0,.05,.02)),animate(p,sp,t,mad){const a=p*Math.PI*2,w=Math.min(1,sp/1.2),idle=sin(t*2.1);B.hip.position.y=.78+.02*idle-(mad>1?.06:0)+Math.abs(sin(a*2))*.03*w;B.hip.rotation.set(mad>1?-.22:0,sin(a)*.05*w,sin(a*2)*.03*w);B.sac.rotation.set(.06*idle+.12*sin(a*2)*w,0,.05*sin(t*1.3));B.spine.rotation.set(.04*idle+.12*w,0,0);B.chest.rotation.set(.03*idle,sin(t*.7)*.12*(1-w),0);B.neck.rotation.set(-.1*w,0,.1*sin(t*.9));B.head.rotation.set(-.05*w+(mad>1?-.1:0),(1-Math.min(1,mad))*.4*sin(t*.6),sin(t*1.7)>.85?sin(t*44)*.2:.1*sin(t*.5));B.jaw.rotation.x=mad>1?.6+sin(t*36)*.1:mad==1?.3+.12*sin(t*9):.06;jaw(B.jaw.rotation.x);
  S.forEach((s,k)=>{const n=k?'R':'L',re=mad>1?1.3:mad==1?.55:0;B['arm'+n].rotation.set(-re+.2*sin(t*1.6+k*2)+sin(a+k*Math.PI)*.25*w,0,s*(mad>1?.35:.05));B['fore'+n].rotation.x=-.2*re+.1*sin(t*2.3+k);B['hand'+n].rotation.x=.2*sin(t*3.1+k);
   for(let i=0;i<4;i++){const q=a*1.6+((i+k)%2?Math.PI:0)+i*.35,l=Math.max(0,cos(q))*w,tap=w<.2&&sin(t*1.1+i*1.7+k*2.3)>.9?.12:0;B['up'+n+i].rotation.set(0,sin(q)*.32*w*-s,(l*.28+tap)*s);B['lo'+n+i].rotation.set(0,0,-(l*.22+tap*.5)*s);B['ft'+n+i].rotation.z=l*.18*s}})}}}
