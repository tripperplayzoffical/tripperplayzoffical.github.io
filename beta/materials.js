// Procedural PBR textures, plus the baked-light shader patch every surface shares.
import * as T from 'three';
export const U={lm:{value:null},nt:{value:null},g:{value:new T.Vector3(1,1,1)},alarm:{value:0},time:{value:0},bri:{value:1},dead:{value:1}};
const tab=new Float32Array(65536);{let s=7;for(let i=0;i<65536;i++){s=(s*1664525+1013904223)>>>0;tab[i]=s/4294967296}}
const hash=(x,y,s)=>tab[(x*197+y*7919+s*3571)&65535];
export function noise(u,v,p,s=0){const x=u*p,y=v*p,i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const m=(n)=>((n%p)+p)%p,i0=m(i),i1=m(i+1),j0=m(j),j1=m(j+1);
 return(hash(i0,j0,s)*(1-a)+hash(i1,j0,s)*a)*(1-b)+(hash(i0,j1,s)*(1-a)+hash(i1,j1,s)*a)*b}
export function fbm(u,v,p,o=4,s=0){let a=.5,t=0,n=0;for(let i=0;i<o;i++){t+=noise(u,v,p,s+i)*a;n+=a;a*=.5;p*=2}return t/n}
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
function bake(size,strength,fn){const n=size*size,col=new Uint8Array(n*4),nor=new Uint8Array(n*4),orm=new Uint8Array(n*4),h=new Float32Array(n),o={r:0,g:0,b:0,h:0,rough:1,metal:0};
 for(let y=0,k=0;y<size;y++)for(let x=0;x<size;x++,k++){fn(x/size,y/size,o);h[k]=o.h;col[k*4]=Math.min(255,Math.max(0,o.r*255));col[k*4+1]=Math.min(255,Math.max(0,o.g*255));col[k*4+2]=Math.min(255,Math.max(0,o.b*255));col[k*4+3]=255;orm[k*4]=255;orm[k*4+1]=o.rough*255;orm[k*4+2]=o.metal*255;orm[k*4+3]=255}
 for(let y=0,k=0;y<size;y++)for(let x=0;x<size;x++,k++){const dx=(h[y*size+(x+1)%size]-h[y*size+(x+size-1)%size])*strength,dy=(h[(y+1)%size*size+x]-h[(y+size-1)%size*size+x])*strength,l=1/Math.hypot(dx,dy,1);nor[k*4]=(-dx*l*.5+.5)*255;nor[k*4+1]=(-dy*l*.5+.5)*255;nor[k*4+2]=(l*.5+.5)*255;nor[k*4+3]=255}
 const t=(d,srgb)=>{const x=new T.DataTexture(d,size,size);x.wrapS=x.wrapT=T.RepeatWrapping;x.magFilter=T.LinearFilter;x.minFilter=T.LinearMipmapLinearFilter;x.generateMipmaps=true;x.anisotropy=8;if(srgb)x.colorSpace=T.SRGBColorSpace;x.needsUpdate=true;return x};
 const r=t(orm);return{map:t(col,1),normalMap:t(nor),roughnessMap:r,metalnessMap:r,roughness:1,metalness:1,vertexColors:true}}
const V=`varying vec3 vW;`,F=`varying vec3 vW;uniform sampler2D lm,nt;uniform vec3 g;uniform float alarm,bri,time;`;
export function lit(m,opt={}){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,opt.uniforms||{});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+V+(opt.vHead||'')).replace('#include <begin_vertex>','#include <begin_vertex>\n'+(opt.vBody||'')).replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+F+(opt.fHead||''))
 .replace('#include <color_fragment>','#include <color_fragment>\n'+(opt.noDirt?'':`{float d=texture2D(nt,vec2(vW.x+vW.y*.6,vW.z+vW.y*.4)*.061).r;float d2=texture2D(nt,vec2(vW.x-vW.y*.3,vW.z*.9+vW.y)*.21).g;diffuseColor.rgb*=mix(.66,1.12,smoothstep(.28,.68,d*.65+d2*.35));}`)+(opt.fColor||''))
 .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(opt.fNormal||''))
 .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 {vec3 wn=inverseTransformDirection(normal,viewMatrix);vec2 sz=vec2(300.,258.),q=vW.xz+wn.xz*.3;vec4 l=texture2D(lm,q/sz);float L=dot(l.rgb,g);
 vec2 gr=vec2(dot(texture2D(lm,(q+vec2(.6,0.))/sz).rgb,g)-L,dot(texture2D(lm,(q+vec2(0.,.6))/sz).rgb,g)-L)/(L+.03);
 vec3 dir=normalize(vec3(clamp(gr*2.2,-2.,2.),1.).xzy);vec3 col=l.r*g.r*vec3(.78,1.,.92)+l.g*g.g*vec3(1.,.93,.72)+l.b*g.b*vec3(1.,.09,.04);
 col+=alarm*vec3(1.,.05,.03)*(.05+.28*pow(.5+.5*sin(time*4.2+vW.x*.12),2.));col=(col+vec3(.15,.16,.162))*bri;
 float ao=1.;if(abs(wn.y)>.6)ao=mix(.3,1.,l.a);else ao=mix(.4,1.,smoothstep(0.,.55,vW.y))*mix(.5,1.,smoothstep(3.2,2.75,vW.y));
 float nl=.42+.58*max(dot(wn,dir),0.);reflectedLight.indirectDiffuse+=col*nl*ao*max(material.diffuseColor,diffuseColor.rgb*.6);
 vec3 hv=normalize(dir+normalize(cameraPosition-vW));float sm=1.-roughnessFactor;reflectedLight.directSpecular+=col*ao*pow(max(dot(wn,hv),0.),mix(6.,260.,sm*sm))*sm*sm*mix(.55,1.6,metalnessFactor);}`)};
 const id=opt.key||'std';m.customProgramCacheKey=()=>id;return m}
export function makeMaterials(){
 const N=256,nd=new Uint8Array(N*N*4);for(let y=0,k=0;y<N;y++)for(let x=0;x<N;x++,k+=4){const u=x/N,v=y/N;nd[k]=fbm(u,v,4,5,1)*255;nd[k+1]=fbm(u,v,8,4,9)*255;nd[k+2]=fbm(u,v,16,3,5)*255;nd[k+3]=255}
 const nt=new T.DataTexture(nd,N,N);nt.wrapS=nt.wrapT=T.RepeatWrapping;nt.magFilter=T.LinearFilter;nt.minFilter=T.LinearMipmapLinearFilter;nt.generateMipmaps=true;nt.needsUpdate=true;U.nt.value=nt;
 const S=1024,std=o=>lit(new T.MeshStandardMaterial(o));
 const wall=bake(S,5,(u,v,o)=>{const dirt=fbm(u,v,5,5,2),fine=noise(u,v,200,4),drip=noise(u,.5,70,3)*noise(u,v*.6,9,8);
  if(v<.47){const tx=u*20,ty=v*20,fx=tx%1,fy=ty%1,e=Math.min(fx,1-fx,fy,1-fy),g=ss(.03,.075,e),id=hash(tx|0,ty|0,5),gone=id>.955?1:0,crack=Math.abs(noise(u,v,14,6)-.5)<.012&&id>.6?1:0,c=mix(.8,.92,id)*mix(.72,1,dirt*1.4);
   o.r=mix(.2,c*.93,g);o.g=mix(.19,c,g);o.b=mix(.16,c*.92,g);o.h=g*.5+id*.12;o.rough=mix(.95,.16+dirt*.42,g);if(gone){o.r=.3+fine*.08;o.g=.28+fine*.08;o.b=.25+fine*.07;o.h=-.3+fine*.3;o.rough=.95}if(crack){o.r*=.3;o.g*=.3;o.b*=.3;o.h-=.4}}
  else if(v<.495){o.r=.1;o.g=.3;o.b=.36;o.h=.9;o.rough=.45}
  else{const peel=fbm(u,v,7,5,12),p=ss(.63,.645,peel);o.r=mix(.74,.42,p)+fine*.03;o.g=mix(.77,.4,p)+fine*.03;o.b=mix(.74,.36,p)+fine*.03;o.h=mix(.35,0,p)+fine*.05+fbm(u,v,30,3,3)*.12;o.rough=mix(.62,.95,p);if(peel>.62&&peel<.637){o.r+=.1;o.g+=.1;o.b+=.09;o.h+=.3}}
  const st=ss(.42,.72,drip)*.6+ss(.12,0,v)*.55,k=Math.max(.08,1-st*.8);o.r*=k+.07*st;o.g*=k;o.b*=k*.9;o.metal=0});
 const floor=bake(S,3.5,(u,v,o)=>{const tx=u*6,ty=v*6,fx=tx%1,fy=ty%1,e=Math.min(fx,1-fx,fy,1-fy),g=ss(.008,.02,e),id=hash(tx|0,ty|0,3),d=fbm(u,v,4,6,3),fine=noise(u,v,300,2),wet=ss(.58,.68,fbm(u,v,3,4,31)),sc=Math.abs(noise(u*3,v,22,9)-.5)<.02?.12:0;const c=(((tx|0)+(ty|0))%2?.55:.68)*mix(.62,1.1,d)*(.9+id*.15)+fine*.05-sc;
  o.r=mix(.06,c*.95,g)*(1-wet*.45);o.g=mix(.06,c,g)*(1-wet*.42);o.b=mix(.05,c*.9,g)*(1-wet*.42);o.h=(g*.4+fine*.12+id*.08)*(1-wet);o.rough=mix(mix(.55,.8,d),.06,wet);o.metal=0});
 const ceil=bake(S,4,(u,v,o)=>{const tx=u*5,ty=v*5,fx=tx%1,fy=ty%1,e=Math.min(fx,1-fx,fy,1-fy),g=ss(.02,.04,e),id=hash(tx|0,ty|0,8),f=noise(u,v,190,2),st=fbm(u,v,5,5,17),ring=ss(.58,.63,st)*(1-ss(.63,.72,st));let c=.5+f*.12;c+=.2;if(id>.99)c=.03;
  o.r=mix(.16,c*(1-ring*.35),g);o.g=mix(.16,c*(1-ring*.5),g);o.b=mix(.15,c*(.93-ring*.62),g);o.h=(f>.7?-.3:0)*g+(1-g)*.6-(id>.99?1:0);o.rough=.95;o.metal=0});
 const conc=bake(512,4,(u,v,o)=>{const d=fbm(u,v,4,6,4),f=noise(u,v,170,6),pit=f>.86?1:0,cr=Math.abs(fbm(u,v,5,4,21)-.5)<.006?1:0,c=.25+d*.28+f*.05-pit*.08-cr*.2;o.r=c;o.g=c*.98;o.b=c*.92;o.h=d*.6+f*.15-pit*.5-cr*.8;o.rough=.72+d*.25;o.metal=0});
 const metal=bake(512,2.5,(u,v,o)=>{const d=fbm(u,v,4,6,14),f=noise(u,v,150,6),r=ss(.6,.7,fbm(u,v,6,6,24)),sc=Math.abs(noise(u,v*4,40,9)-.5)<.03?.08:0,c=.62+sc-d*.15;o.r=mix(c,.24+f*.13,r);o.g=mix(c,.1+f*.06,r);o.b=mix(c,.045+f*.03,r);o.h=mix(.5,.2+f*.5,r);o.rough=mix(.28+d*.3,.93,r);o.metal=mix(.85,.1,r)});
 const wallY=bake(512,3,(u,v,o)=>{const d=fbm(u,v,4,5,41),f=noise(u,v,170,6),st=Math.abs((u*12)%1-.5)<.16?.05:0,ch=Math.abs(((u*24+v*24)%1)-.5)<.08?.03:0,dr=ss(.55,.75,fbm(u,v*.4,6,4,51))*.3+ss(.1,0,v)*.35,k=(1-dr)*(.88+d*.2);o.r=(.8-st-ch)*k+f*.02;o.g=(.7-st-ch)*k+f*.02;o.b=(.36-st)*k;o.h=f*.12+st*2;o.rough=.85;o.metal=0;if(v<.045){o.r=.62;o.g=.55;o.b=.36;o.h=1}});
 const carpet=bake(512,3,(u,v,o)=>{const f=noise(u,v,240,3),d=fbm(u,v,4,5,61),k=.62+d*.55+f*.25;o.r=.56*k;o.g=.47*k;o.b=.24*k;o.h=f*.7;o.rough=.97;o.metal=0});
 const wallS=bake(512,4,(u,v,o)=>{const y=v*14,x=u*6+((y|0)%2)*.5,fx=x%1,fy=y%1,g=ss(.02,.06,Math.min(fx,1-fx)*2)*ss(.03,.1,Math.min(fy,1-fy)),d=fbm(u,v,4,5,71),k=.8+d*.28,lo=v<.42;o.r=(lo?.22:.86)*k;o.g=(lo?.42:.82)*k;o.b=(lo?.6:.68)*k;if(v>.42&&v<.45){o.r=.9*k;o.g=.72*k;o.b=.2*k}o.h=g*.6+d*.1;o.rough=lo?.4:.7;o.metal=0});
 const floorS=bake(512,2,(u,v,o)=>{const tx=u*8,ty=v*8,fx=tx%1,fy=ty%1,g=ss(.006,.02,Math.min(fx,1-fx,fy,1-fy)),d=fbm(u,v,4,5,81),a=((tx|0)+(ty|0))%2,k=(.75+d*.35)*mix(.5,1,g);o.r=(a?.78:.52)*k;o.g=(a?.74:.56)*k;o.b=(a?.62:.56)*k;o.h=g*.3;o.rough=.25+d*.35;o.metal=0});
 const wallM=bake(512,2,(u,v,o)=>{const d=fbm(u,v,4,5,91),k=.86+d*.2,s=v>.7&&v<.8;o.r=(s?.8:.9)*k;o.g=(s?.16:.9)*k;o.b=(s?.13:.87)*k;o.h=d*.1;o.rough=.55;o.metal=0});
 const floorM=bake(512,2,(u,v,o)=>{const tx=u*5,ty=v*5,fx=tx%1,fy=ty%1,g=ss(.005,.014,Math.min(fx,1-fx,fy,1-fy)),d=fbm(u,v,4,5,95),k=(.78+d*.25)*mix(.6,1,g);o.r=.86*k;o.g=.87*k;o.b=.84*k;o.h=g*.2;o.rough=.1+d*.3;o.metal=0});
 const ceilY=bake(512,3,(u,v,o)=>{const tx=u*3,ty=v*3,fx=tx%1,fy=ty%1,g=ss(.015,.03,Math.min(fx,1-fx,fy,1-fy)),f=noise(u,v,150,2),d=fbm(u,v,4,4,99),k=(.8+d*.2+f*.05)*mix(.7,1,g);o.r=.84*k;o.g=.8*k;o.b=.66*k;o.h=g*.0+(1-g)*.6-(f>.7?.25:0);o.rough=.95;o.metal=0});
 const rockT=(a,b,c,sd)=>bake(512,7,(u,v,o)=>{const d=fbm(u,v,3,6,sd),e=fbm(u,v,9,5,sd+7),f=noise(u,v,130,6),cr=Math.abs(fbm(u,v,5,4,sd+3)-.5)<.012?1:0,k=.45+d*.7+f*.1-cr*.3;o.r=a*k;o.g=b*k;o.b=c*k;o.h=d*2.2+e*.9+f*.1-cr*.7;o.rough=.75+e*.25;o.metal=0}),rock=rockT(.5,.42,.34,111),rock2=rockT(.34,.33,.44,141);
 const paint={...metal,metalness:.25};
 return{wall:std(wall),floor:std(floor),ceil:std(ceil),conc:std(conc),wallY:std(wallY),carpet:std(carpet),wallS:std(wallS),floorS:std(floorS),wallM:std(wallM),floorM:std(floorM),ceilY:std(ceilY),rock:std(rock),rock2:std(rock2),metal:std({...metal,color:new T.Color(1.5,1.5,1.5)}),paint:std({...paint,color:new T.Color(2.4,2.4,2.4)}),steel:std({color:0xffffff,vertexColors:true,roughness:.36,metalness:.45,normalMap:metal.normalMap,normalScale:new T.Vector2(.35,.35)}),
  rubber:std({color:0xffffff,vertexColors:true,roughness:.75}),cloth:std({color:0x8c8c8c,vertexColors:true,roughness:1,normalMap:conc.normalMap}),
  glow:new T.MeshBasicMaterial({vertexColors:true}),std}}
