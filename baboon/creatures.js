// Creatures are sculpted from a signed distance field, meshed once at load, then skinned to bones.
import * as T from 'three';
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
 const base=new T.Color(o.c),deep=base.clone().multiplyScalar(.38),pale=new T.Color(o.face),blood=new T.Color(0x3c0503),dk=new T.Color(0x080303),g=sculpt(pr,o.vox||.0145,(x,y,z,c,bn,q,ny)=>{const ax=Math.abs(x);q.c.copy(base);mixC(q.c,deep,.3+.42*sin(x*13+y*9)*sin(y*7+z*11)+(ny<-.3?.25:0));const face=!o.noHead&&bn>=3&&bn<=4&&z>hz+hr*.42&&ax<hr*.8&&y<hd+hr*.42,ch=bn<=1&&z>tr*.42&&Math.hypot(ax/(sw*.72+tr*.3),(y-(by-tr*.35))/(tr*1.25))<1;
   if(face||ch)q.c.copy(pale).lerp(deep,.18+.16*sin(x*40+y*23));if(o.paint)o.paint(x,y,z,q,{face,ch,bn,blood,dk,deep,pale});if((o.gore??.5)>0){mixC(q.c,blood,(sin(x*17+2)*sin(y*8+z*5)-.45)*1.6*(o.gore??.5));if(face&&y<hd-hr*.45)mixC(q.c,blood,.75);if(bn>4&&y<hand+.16&&y>hand-.4&&ax>sw)mixC(q.c,blood,.55*(o.gore??.5)+.1)}mixC(q.c,dk,Math.min(1,c*1.2))});
 const r=build(b,g,skin({rough:o.rough||.5,a:.0021,f:'70.'})),B=r.B;
 if(!o.noHead){const T1=[],T2=[],n=o.teeth||7,tl=hr*(o.tooth||.3);for(let i=0;i<n;i++){const q=(i-(n-1)/2)/((n-1)/2),fang=n>4&&Math.abs(Math.abs(q)-.67)<.17?1.7:1;T1.push([q*hr*.36,-hr*.16,hz*.2+hr*1.12-q*q*hr*.16,tl*fang,Math.PI]);T2.push([q*hr*.32,-hr*.44,hr*.78-q*q*hr*.14,tl*.9*fang])}teeth(B.head,T1);teeth(B.jaw,T2);
  if(o.eye!==0){const em=eyeM(o.glow||new T.Color(2.2,2,1.6));for(const s of S){const e=new T.Mesh(new T.SphereGeometry(hr*(o.pupil||.075),10,8),em);e.position.set(s*hr*.36,hr*.47,hz*.2+hr*.86);B.head.add(e)}}}
 const full=o.full||1.6;
 return{group:r.group,B,headPos:v=>B.head.getWorldPosition(v).add(V(0,hr*.35,0)),animate(p,sp,t,mad,fr){if(fr)return;const A=p*Math.PI*2,w=Math.min(1,sp/full),run=Math.min(1,Math.max(0,(sp-full)/3)),br=sin(t*1.7+hy*5),M2=mad>1;
  const ride=o.up?1:0;B.hip.position.y=hy+(o.float?.09*sin(t*1.9):0)+Math.abs(sin(A))*(legs?.045:.1)*w-(legs?.03*w:0);B.hip.rotation.set((o.up?.08:.16)*w+run*.14+(M2?-.12:0),sin(A)*.12*w,sin(A)*(o.sway||.07)*w);B.chest.rotation.set(br*.022+run*.08,-sin(A)*.16*w,0);
  const tw=o.twitch&&sin(t*1.7+hy)>.78?sin(t*47)*.22:0;B.neck.rotation.set(-run*.16-.05*w,0,.1*sin(t*.6));B.head.rotation.set(M2?-.12:-.05,(1-Math.min(1,mad))*.38*sin(t*.55+hy),.16*sin(t*.43)+tw);B.jaw.rotation.x=M2?.62+sin(t*36)*.1:mad==1?.32+.12*sin(t*8):.07+.04*br;
  S.forEach((s,k)=>{const n=k?'R':'L',q=A+(k?Math.PI:0),re=M2?1.45:mad==1&&o.up?.75:0,L=sin(q);
   B['arm'+n].rotation.set(o.up?L*.5*w*(1-re*.5)-re:-L*.72*w-re*.9,0,s*(.05+(M2?.35:0)));B['fore'+n].rotation.x=o.up?-.18-re*.35:-Math.max(0,cos(q))*.65*w-(M2?.45:0);B['hand'+n].rotation.x=o.up?-.12-.1*sin(t*3+k):Math.max(0,cos(q))*.5*w;
   if(legs){const u=o.up?q+Math.PI:q+Math.PI*.8;B['leg'+n].rotation.x=-sin(u)*(.48+run*.2)*w;B['shin'+n].rotation.x=Math.max(0,cos(u))*(.75+run*.4)*w;B['foot'+n].rotation.x=-Math.max(0,cos(u))*.2*w}})}}}
// a baboon's long muzzle, added to every head
const snout=(hd,hz,hr,l=1)=>[[3,0,hd-hr*.3,hz+hr*.5,0,hd-hr*.42,hz+hr*(1.15+.75*l),hr*.56,hr*.44,.04],[3,-hr*.16,hd-hr*.3,hz+hr*(1.2+.8*l),hr*.16,hd-hr*.3,hz+hr*(1.2+.8*l),hr*.24,hr*.24,.02]];
const RECIPE={
 // three metres of bones. Always knows where you are, never hurries
 lanky:()=>({legs:1,up:1,hy:1.35,by:2.1,hd:2.62,hz:.16,hr:.14,sw:.25,tr:.17,ar:.052,arm:1.5,claw:1.7,lw:.11,lr:.062,out:.16,c:0x8d9096,face:0xa8382c,eye:.2,pupil:.05,tooth:.3,sway:.1,full:1.5,gore:.35,more:snout(2.62,.16,.14,1.2)}),
 // runs on all fours with a grin that is far too wide
 grin:()=>({legs:1,hy:.62,by:.86,hd:1.12,hz:.36,back:-.4,hr:.165,sw:.27,tr:.22,ar:.078,lw:.14,lr:.08,out:.08,teeth:13,tooth:.44,claw:1.3,c:0xb98a2c,face:0xe6c9a8,full:2.2,gore:.5,glow:new T.Color(2.6,2.1,.6),more:snout(1.12,.36,.165,.55)}),
 // covered in mushrooms. Only moves when nobody looks
 mold:()=>({hy:.6,by:.98,hd:1.32,hz:.24,back:-.14,hr:.17,sw:.38,tr:.3,ar:.115,out:.12,c:0x3f5a2c,face:0x8f9a6a,full:1.5,rough:.7,gore:.1,glow:new T.Color(.9,2.6,.7),vox:.0165,more:[...snout(1.32,.24,.17,.8),...[[.3,1.22,.05,.09],[-.34,1.18,0,.075],[.12,1.3,-.12,.07],[-.1,1.12,-.24,.1],[.2,.86,-.24,.08],[-.24,.8,.2,.06],[.02,1.52,.2,.07]].map(([x,y,z,r])=>[y>1.45?3:1,x*.98,y+.05,z,x*1.04,y+.062,z,r,r*.9,.008])],paint(x,y,z,q,f){const n=Math.sin(x*31)*Math.sin(y*27)*Math.sin(z*29);if(n>.35)q.c.set(0xc8b26a);else if(n<-.42)q.c.set(0x1c2a14)}}),
 // small enough for the vents
 runt:()=>({legs:1,hy:.2,by:.33,hd:.52,hz:.09,back:-.05,hr:.1,sw:.1,tr:.09,ar:.034,out:.05,lw:.05,lr:.034,eye:.34,pupil:.12,ear:1.5,tooth:.24,teeth:9,c:0x9a4038,face:0xd9a08a,vox:.0072,twitch:1,full:2,gore:.35,more:snout(.52,.09,.1,.45)}),
 // lives in the sewer river. No eyes, hears everything
 gurgle:()=>({hy:.46,by:.72,hd:.92,hz:.36,back:-.26,hr:.17,sw:.32,tr:.25,ar:.1,out:.2,eye:0,teeth:13,tooth:.42,claw:1.5,c:0x14201a,face:0x3a5a34,rough:.16,full:1.3,gore:.05,more:[...snout(.92,.36,.17,1),...Array.from({length:8},(_,i)=>{const a=i*.8;return[1,Math.sin(a)*.24,.66,Math.cos(a)*.2,Math.sin(a)*.27,.3+(i*3%4)*.06,Math.cos(a)*.24,.045,.018,.05]})],paint(x,y,z,q,f){if(Math.sin(y*22+x*9)*Math.sin(z*17)>.55)q.c.set(0x5aa028)}})};
export function makeCreature(kind){sculpt.tag=kind+'b1';return brute(RECIPE[kind]())}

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
