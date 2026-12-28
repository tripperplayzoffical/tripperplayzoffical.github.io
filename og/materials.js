// Procedural PBR textures, plus the baked-light shader patch every surface shares.
import * as T from 'three';
export const U={tint:{value:new T.Vector3(1,1,1)},lm:{value:null},nt:{value:null},g:{value:new T.Vector3(1,1,1)},alarm:{value:0},time:{value:0},bri:{value:1},dead:{value:1}};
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
const V=`varying vec3 vW;`,F=`varying vec3 vW;uniform sampler2D lm,nt;uniform vec3 g;uniform vec3 tint;uniform float alarm,bri,time;`;
export function lit(m,opt={}){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,opt.uniforms||{});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+V+(opt.vHead||'')).replace('#include <begin_vertex>','#include <begin_vertex>\n'+(opt.vBody||'')).replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+F+(opt.fHead||''))
 .replace('#include <color_fragment>','#include <color_fragment>\n'+(opt.noDirt?'':`{float d=texture2D(nt,vec2(vW.x+vW.y*.6,vW.z+vW.y*.4)*.061).r;float d2=texture2D(nt,vec2(vW.x-vW.y*.3,vW.z*.9+vW.y)*.21).g;diffuseColor.rgb*=mix(.66,1.12,smoothstep(.28,.68,d*.65+d2*.35));}`)+(opt.fColor||''))
 .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(opt.fNormal||''))
 .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 {vec3 wn=inverseTransformDirection(normal,viewMatrix);vec2 sz=vec2(300.,330.),q=vW.xz+wn.xz*.3;vec4 l=texture2D(lm,q/sz);float L=dot(l.rgb,g);
 vec2 gr=vec2(dot(texture2D(lm,(q+vec2(.6,0.))/sz).rgb,g)-L,dot(texture2D(lm,(q+vec2(0.,.6))/sz).rgb,g)-L)/(L+.03);
 vec3 dir=normalize(vec3(clamp(gr*2.2,-2.,2.),1.).xzy);vec3 col=l.r*g.r*vec3(.78,1.,.92)+l.g*g.g*vec3(1.,.93,.72)+l.b*g.b*vec3(1.,.09,.04);
 col+=alarm*vec3(1.,.05,.03)*(.05+.28*pow(.5+.5*sin(time*4.2+vW.x*.12),2.));col=(col+vec3(.15,.16,.162))*bri*tint;
 float ao=1.;if(abs(wn.y)>.6)ao=mix(.3,1.,l.a);else ao=mix(.4,1.,smoothstep(0.,.55,vW.y))*mix(.5,1.,smoothstep(3.2,2.75,vW.y));
 float nl=.42+.58*max(dot(wn,dir),0.);reflectedLight.indirectDiffuse+=col*nl*ao*max(material.diffuseColor,diffuseColor.rgb*.6);
 vec3 hv=normalize(dir+normalize(cameraPosition-vW));float sm=1.-roughnessFactor;reflectedLight.directSpecular+=col*ao*pow(max(dot(wn,hv),0.),mix(6.,260.,sm*sm))*sm*sm*mix(.55,1.6,metalnessFactor);}`)};
 const id=opt.key||'std';m.customProgramCacheKey=()=>id;return m}
export function makeMaterials(){
 const N=256,nd=new Uint8Array(N*N*4);for(let y=0,k=0;y<N;y++)for(let x=0;x<N;x++,k+=4){const u=x/N,v=y/N;nd[k]=fbm(u,v,4,5,1)*255;nd[k+1]=fbm(u,v,8,4,9)*255;nd[k+2]=fbm(u,v,16,3,5)*255;nd[k+3]=255}
 const nt=new T.DataTexture(nd,N,N);nt.wrapS=nt.wrapT=T.RepeatWrapping;nt.magFilter=T.LinearFilter;nt.minFilter=T.LinearMipmapLinearFilter;nt.generateMipmaps=true;nt.needsUpdate=true;U.nt.value=nt;
 const S=1024,std=o=>lit(new T.MeshStandardMaterial(o));
 const wall=bake(S,5,(u,v,o)=>{const dirt=fbm(u,v,5,5,2),fine=noise(u,v,200,4),drip=noise(u,.5,70,3)*noise(u,v*.6,9,8);o.metal=0;
  if(v<.36){const px=u*3,py=v/.36,fx=px%1,e=Math.min(fx,1-fx)*1,ey=Math.min(py,1-py)*.36,g=ss(.004,.014,Math.min(e/3,ey)),bx=Math.min(Math.abs(fx-.07),Math.abs(fx-.93)),by=Math.min(Math.abs(py-.12),Math.abs(py-.5),Math.abs(py-.88)),bolt=Math.hypot(bx/3,by*.36)<.0065?1:0,ru=ss(.52,.7,fbm(u,v,7,5,33)+(.25-v)*.35),c=.2+hash(px|0,3,6)*.05+fine*.05;
   o.r=mix(c*.86,.33+fine*.12,ru);o.g=mix(c*1.04,.15+fine*.06,ru);o.b=mix(c*1.14,.07+fine*.03,ru);if(bolt){o.r+=.16;o.g+=.17;o.b+=.18}o.r*=mix(.3,1,g);o.g*=mix(.3,1,g);o.b*=mix(.3,1,g);o.h=g*.8+bolt*.9+ru*fine*.4;o.rough=mix(.42,.92,ru);o.metal=mix(.55,.05,ru)}
  else if(v<.405){const st=((u*24+v*22)%1)<.5?1:0,w=ss(.5,.62,fbm(u,v,11,4,44)+fine*.1);o.r=mix(st?.86:.07,.26,w);o.g=mix(st?.62:.07,.27,w);o.b=mix(st?.06:.07,.27,w);o.h=1.15;o.rough=.55}
  else{const px=u*2,py=(v-.405)/.595*2,fx=px%1,fy=py%1,e=Math.min(fx,1-fx)*.5,ey=Math.min(fy,1-fy)*.3,g=ss(.002,.009,Math.min(e,ey)),id=hash(px|0,py|0,9),p=ss(.66,.68,fbm(u,v,6,5,12)),c=mix(.58,.68,id)+fine*.035;o.r=mix(c*.93,.36,p);o.g=mix(c,.35,p);o.b=mix(c*.99,.32,p);o.r*=mix(.35,1,g);o.g*=mix(.35,1,g);o.b*=mix(.35,1,g);o.h=g*.55-p*.35+fine*.06;o.rough=mix(.5,.95,p)}
  const st=ss(.4,.7,drip)*.62+ss(.1,0,v)*.5+ss(.86,1,v)*.3,k=Math.max(.1,1-st*.78);o.r*=k+.06*st;o.g*=k;o.b*=k*.92;o.rough*=mix(1,.75,ss(.5,.7,drip))});
 // hexagon plates, wet in places
 const floor=bake(S,3.2,(u,v,o)=>{const qx=u*10,qy=v*6*1.0,ax=((qx%1)+1)%1-.5,ay=((qy%1)+1)%1-.5,bx=(((qx+.5)%1)+1)%1-.5,by=(((qy+.5)%1)+1)%1-.5,k3=1.6667,da=ax*ax+ay*ay*k3*k3,db=bx*bx+by*by*k3*k3,A=da<db,lx=Math.abs(A?ax:bx),ly=Math.abs(A?ay:by)*k3,hx=Math.max(lx*1,lx*.5+ly*.866),g=ss(.5,.468,hx),ix=A?Math.floor(qx)*2:Math.floor(qx+.5)*2+1,iy=A?Math.floor(qy)*2:Math.floor(qy+.5)*2+1,id=hash(((ix%20)+20)%20,((iy%12)+12)%12,3),d=fbm(u,v,4,6,3),fine=noise(u,v,300,2),wet=ss(.56,.67,fbm(u,v,3,4,31)),sc=Math.abs(noise(u*3,v,22,9)-.5)<.018?.08:0,c=(id>.86?.44:.29+id*.1)*mix(.7,1.15,d)+fine*.04-sc;
  o.r=mix(.05,c*.9,g)*(1-wet*.5);o.g=mix(.055,c,g)*(1-wet*.46);o.b=mix(.06,c*1.04,g)*(1-wet*.44);o.h=(g*.6+fine*.1+id*.1)*(1-wet*.9);o.rough=mix(mix(.42,.72,d),.05,wet);o.metal=.12});
 const ceil=bake(S,4,(u,v,o)=>{const by=(v*3)%1,beam=ss(.09,.11,by)*(1-ss(.27,.29,by)),px=(u*12)%1,rib=ss(.06,.14,Math.min(px,1-px)),f=noise(u,v,190,2),st=fbm(u,v,5,5,17),ru=ss(.58,.7,st),hole=Math.hypot(((u*12)%1-.5)*1,((v*3-.18+1)%1-.0)*4)<.2&&beam?1:0;let c=beam?.3:.17+rib*.1;c+=f*.04;if(hole)c*=.35;o.r=mix(c*.92,.27+f*.1,ru*.7);o.g=mix(c,.13+f*.05,ru*.7);o.b=mix(c*1.03,.07+f*.02,ru*.7);o.h=beam*1.6+rib*.3-hole*1.2+f*.1;o.rough=.62+ru*.3;o.metal=.25*(1-ru)});
 // the safe rooms: clean, white, easy on the eyes
 const wallC=bake(512,3,(u,v,o)=>{const px=u*2,fx=px%1,py=v<.3?v/.3:(v-.3)/.7,e=Math.min(fx,1-fx)*.5,ey=Math.min(py,1-py)*(v<.3?.3:.7),g=ss(.002,.008,Math.min(e,ey)),d=fbm(u,v,4,5,61),f=noise(u,v,170,6),k=(.9+d*.12)*mix(.55,1,g),lo=v<.3;o.r=(lo?.3:.86)*k;o.g=(lo?.42:.88)*k;o.b=(lo?.4:.85)*k;const s=ss(.07,0,v)*.3;o.r*=1-s;o.g*=1-s;o.b*=1-s;o.h=g*.6+f*.03;o.rough=.38+d*.2;o.metal=0});
 const floorC=bake(512,1.6,(u,v,o)=>{const tx=u*3,ty=v*3,fx=tx%1,fy=ty%1,g=ss(.003,.01,Math.min(fx,1-fx,fy,1-fy)),a=noise(u,v,90,3),b=noise(u,v,64,8),d=fbm(u,v,4,5,81);let c=.68+d*.12;o.r=c;o.g=c*.99;o.b=c*.95;if(a>.76){o.r*=.55;o.g*=.6;o.b*=.62}else if(b>.8){o.r*=.95;o.g*=.8;o.b*=.62}o.r*=mix(.55,1,g);o.g*=mix(.55,1,g);o.b*=mix(.55,1,g);o.h=g*.2;o.rough=.14+d*.22;o.metal=0});
 // the staff HQ: timber
 const wood=(n,vert,a,sd)=>bake(512,3.4,(u,v,o)=>{const p=(vert?u:v)*n,l=vert?v:u,i=p|0,f=p%1,e=Math.min(f,1-f),g=ss(.015,.06,e),id=hash(i,3,sd),w=l+id,gr=fbm(vert?u*1:w%1,vert?w%1:v,vert?5:4,3,sd+2),ring=.5+.5*Math.sin((f*5+gr*9+Math.sin((w*2+id*6)*3.1416)*.8)*6.283*.9),fine=noise(vert?u*4%1:u,vert?v:v*4%1,150,sd),k=(.72+id*.34+ring*.15+fine*.1)*mix(.28,1,g);o.r=a[0]*k;o.g=a[1]*k;o.b=a[2]*k;o.h=g*.9+ring*.12+fine*.08;o.rough=.5+fine*.25;o.metal=0});
 const wallT=wood(12,true,[.72,.46,.27],131),floorT=wood(10,false,[.56,.35,.2],161),ceilT=wood(6,false,[.5,.33,.21],191);
 // the sandbox: a light green test chamber with a measuring grid
 const gridT=(big,sd,base,line)=>bake(512,2,(u,v,o)=>{const a=(u*big)%1,b=(v*big)%1,c=(u*big*5)%1,d=(v*big*5)%1,L=1-ss(.006,.014,Math.min(a,1-a,b,1-b)),l=(1-ss(.02,.05,Math.min(c,1-c,d,1-d)))*.35,n=fbm(u,v,4,5,sd),k=.86+n*.2;const m=Math.max(L,l);o.r=mix(base[0]*k,line[0],m);o.g=mix(base[1]*k,line[1],m);o.b=mix(base[2]*k,line[2],m);o.h=-L*.6;o.rough=.32+n*.3;o.metal=0});
 const wallN=gridT(2,211,[.66,.86,.68],[.16,.5,.27]),floorN=gridT(2,221,[.5,.64,.52],[.2,.62,.34]);
 const conc=bake(512,4,(u,v,o)=>{const d=fbm(u,v,4,6,4),f=noise(u,v,170,6),pit=f>.86?1:0,cr=Math.abs(fbm(u,v,5,4,21)-.5)<.006?1:0,c=.25+d*.28+f*.05-pit*.08-cr*.2;o.r=c;o.g=c*.98;o.b=c*.92;o.h=d*.6+f*.15-pit*.5-cr*.8;o.rough=.72+d*.25;o.metal=0});
 const metal=bake(512,2.5,(u,v,o)=>{const d=fbm(u,v,4,6,14),f=noise(u,v,150,6),r=ss(.6,.7,fbm(u,v,6,6,24)),sc=Math.abs(noise(u,v*4,40,9)-.5)<.03?.08:0,c=.62+sc-d*.15;o.r=mix(c,.24+f*.13,r);o.g=mix(c,.1+f*.06,r);o.b=mix(c,.045+f*.03,r);o.h=mix(.5,.2+f*.5,r);o.rough=mix(.28+d*.3,.93,r);o.metal=mix(.85,.1,r)});
 const wallY=bake(512,3,(u,v,o)=>{const d=fbm(u,v,4,5,41),f=noise(u,v,170,6),st=Math.abs((u*12)%1-.5)<.16?.05:0,ch=Math.abs(((u*24+v*24)%1)-.5)<.08?.03:0,dr=ss(.55,.75,fbm(u,v*.4,6,4,51))*.3+ss(.1,0,v)*.35,k=(1-dr)*(.88+d*.2);o.r=(.8-st-ch)*k+f*.02;o.g=(.7-st-ch)*k+f*.02;o.b=(.36-st)*k;o.h=f*.12+st*2;o.rough=.85;o.metal=0;if(v<.045){o.r=.62;o.g=.55;o.b=.36;o.h=1}});
 const carpet=bake(512,3,(u,v,o)=>{const f=noise(u,v,240,3),d=fbm(u,v,4,5,61),k=.62+d*.55+f*.25;o.r=.56*k;o.g=.47*k;o.b=.24*k;o.h=f*.7;o.rough=.97;o.metal=0});
 const wallS=bake(512,4,(u,v,o)=>{const y=v*14,x=u*6+((y|0)%2)*.5,fx=x%1,fy=y%1,g=ss(.02,.06,Math.min(fx,1-fx)*2)*ss(.03,.1,Math.min(fy,1-fy)),d=fbm(u,v,4,5,71),k=.8+d*.28,lo=v<.42;o.r=(lo?.22:.86)*k;o.g=(lo?.42:.82)*k;o.b=(lo?.6:.68)*k;if(v>.42&&v<.45){o.r=.9*k;o.g=.72*k;o.b=.2*k}o.h=g*.6+d*.1;o.rough=lo?.4:.7;o.metal=0});
 const floorS=bake(512,2,(u,v,o)=>{const tx=u*8,ty=v*8,fx=tx%1,fy=ty%1,g=ss(.006,.02,Math.min(fx,1-fx,fy,1-fy)),d=fbm(u,v,4,5,81),a=((tx|0)+(ty|0))%2,k=(.75+d*.35)*mix(.5,1,g);o.r=(a?.78:.52)*k;o.g=(a?.74:.56)*k;o.b=(a?.62:.56)*k;o.h=g*.3;o.rough=.25+d*.35;o.metal=0});
 const wallM=bake(512,2,(u,v,o)=>{const d=fbm(u,v,4,5,91),k=.86+d*.2,s=v>.7&&v<.8;o.r=(s?.8:.9)*k;o.g=(s?.16:.9)*k;o.b=(s?.13:.87)*k;o.h=d*.1;o.rough=.55;o.metal=0});
 const floorM=bake(512,2,(u,v,o)=>{const tx=u*5,ty=v*5,fx=tx%1,fy=ty%1,g=ss(.005,.014,Math.min(fx,1-fx,fy,1-fy)),d=fbm(u,v,4,5,95),k=(.78+d*.25)*mix(.6,1,g);o.r=.86*k;o.g=.87*k;o.b=.84*k;o.h=g*.2;o.rough=.1+d*.3;o.metal=0});
 const ceilY=bake(512,3,(u,v,o)=>{const tx=u*3,ty=v*3,fx=tx%1,fy=ty%1,g=ss(.015,.03,Math.min(fx,1-fx,fy,1-fy)),f=noise(u,v,150,2),d=fbm(u,v,4,4,99),k=(.8+d*.2+f*.05)*mix(.7,1,g);o.r=.84*k;o.g=.8*k;o.b=.66*k;o.h=g*.0+(1-g)*.6-(f>.7?.25:0);o.rough=.95;o.metal=0});
 const rockT=(a,b,c,sd)=>bake(512,7,(u,v,o)=>{const d=fbm(u,v,3,6,sd),e=fbm(u,v,9,5,sd+7),f=noise(u,v,130,6),cr=Math.abs(fbm(u,v,5,4,sd+3)-.5)<.012?1:0,k=.45+d*.7+f*.1-cr*.3;o.r=a*k;o.g=b*k;o.b=c*k;o.h=d*2.2+e*.9+f*.1-cr*.7;o.rough=.75+e*.25;o.metal=0}),rock=rockT(.5,.42,.34,111),rock2=rockT(.34,.33,.44,141),rock3=rockT(.5,.33,.46,171);
 const paint={...metal,metalness:.25};
 return{wall:std(wall),floor:std(floor),ceil:std(ceil),wallC:std(wallC),floorC:std(floorC),wallT:std(wallT),floorT:std(floorT),ceilT:std(ceilT),wallN:std(wallN),floorN:std(floorN),conc:std(conc),wallY:std(wallY),carpet:std(carpet),wallS:std(wallS),floorS:std(floorS),wallM:std(wallM),floorM:std(floorM),ceilY:std(ceilY),rock:std(rock),rock2:std(rock2),rock3:std(rock3),metal:std({...metal,color:new T.Color(1.5,1.5,1.5)}),paint:std({...paint,color:new T.Color(2.4,2.4,2.4)}),steel:std({color:0xffffff,vertexColors:true,roughness:.36,metalness:.45,normalMap:metal.normalMap,normalScale:new T.Vector2(.35,.35)}),
  rubber:std({color:0xffffff,vertexColors:true,roughness:.75}),cloth:std({color:0x8c8c8c,vertexColors:true,roughness:1,normalMap:conc.normalMap}),
  glow:new T.MeshBasicMaterial({vertexColors:true}),std}}
