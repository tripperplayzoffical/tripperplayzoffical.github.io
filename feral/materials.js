// Procedural PBR textures, plus the baked-light shader patch every surface shares.
import * as T from 'three';
import {got} from './pack.js';
export const RAWTEX=new Map();
export const U={tint:{value:new T.Vector3(1,1,1)},lm:{value:null},nt:{value:null},g:{value:new T.Vector3(1,1,1)},alarm:{value:0},time:{value:0},bri:{value:1},dead:{value:1}};
const tab=new Float32Array(65536);{let s=7;for(let i=0;i<65536;i++){s=(s*1664525+1013904223)>>>0;tab[i]=s/4294967296}}
const hash=(x,y,s)=>tab[(x*197+y*7919+s*3571)&65535];
export function noise(u,v,p,s=0){const x=u*p,y=v*p,i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const m=(n)=>((n%p)+p)%p,i0=m(i),i1=m(i+1),j0=m(j),j1=m(j+1);
 return(hash(i0,j0,s)*(1-a)+hash(i1,j0,s)*a)*(1-b)+(hash(i0,j1,s)*(1-a)+hash(i1,j1,s)*a)*b}
export function fbm(u,v,p,o=4,s=0){let a=.5,t=0,n=0;for(let i=0;i<o;i++){t+=noise(u,v,p,s+i)*a;n+=a;a*=.5;p*=2}return t/n}
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const setup=(x,srgb)=>{x.wrapS=x.wrapT=T.RepeatWrapping;x.magFilter=T.LinearFilter;x.minFilter=T.LinearMipmapLinearFilter;x.generateMipmaps=true;x.anisotropy=8;x.flipY=false;if(srgb)x.colorSpace=T.SRGBColorSpace;x.needsUpdate=true;return x};
function bake(name,size,strength,fn){const pk=['c','n','o'].map(k=>got('tx_'+name+'_'+k));if(pk[0]&&pk[1]&&pk[2]){const r=setup(new T.Texture(pk[2]));return{map:setup(new T.Texture(pk[0]),1),normalMap:setup(new T.Texture(pk[1])),roughnessMap:r,metalnessMap:r,roughness:1,metalness:1,vertexColors:true}}
 return bakeNew(name,size,strength,fn)}
function bakeNew(name,size,strength,fn){const n=size*size,col=new Uint8Array(n*4),nor=new Uint8Array(n*4),orm=new Uint8Array(n*4),h=new Float32Array(n),o={r:0,g:0,b:0,h:0,rough:1,metal:0};
 for(let y=0,k=0;y<size;y++)for(let x=0;x<size;x++,k++){fn(x/size,y/size,o);h[k]=o.h;col[k*4]=Math.min(255,Math.max(0,o.r*255));col[k*4+1]=Math.min(255,Math.max(0,o.g*255));col[k*4+2]=Math.min(255,Math.max(0,o.b*255));col[k*4+3]=255;orm[k*4]=255;orm[k*4+1]=o.rough*255;orm[k*4+2]=o.metal*255;orm[k*4+3]=255}
 for(let y=0,k=0;y<size;y++)for(let x=0;x<size;x++,k++){const dx=(h[y*size+(x+1)%size]-h[y*size+(x+size-1)%size])*strength,dy=(h[(y+1)%size*size+x]-h[(y+size-1)%size*size+x])*strength,l=1/Math.hypot(dx,dy,1);nor[k*4]=(-dx*l*.5+.5)*255;nor[k*4+1]=(-dy*l*.5+.5)*255;nor[k*4+2]=(l*.5+.5)*255;nor[k*4+3]=255}
 RAWTEX.set('tx_'+name+'_c',[col,size]).set('tx_'+name+'_n',[nor,size]).set('tx_'+name+'_o',[orm,size]);
 const t=(d,srgb)=>{const x=new T.DataTexture(d,size,size);x.wrapS=x.wrapT=T.RepeatWrapping;x.magFilter=T.LinearFilter;x.minFilter=T.LinearMipmapLinearFilter;x.generateMipmaps=true;x.anisotropy=8;if(srgb)x.colorSpace=T.SRGBColorSpace;x.needsUpdate=true;return x};
 const r=t(orm);return{map:t(col,1),normalMap:t(nor),roughnessMap:r,metalnessMap:r,roughness:1,metalness:1,vertexColors:true}}
const V=`varying vec3 vW;`,F=`varying vec3 vW;uniform sampler2D lm,nt;uniform vec3 g;uniform vec3 tint;uniform float alarm,bri,time;`;
export function lit(m,opt={}){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,opt.uniforms||{});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+V+(opt.vHead||'')).replace('#include <begin_vertex>','#include <begin_vertex>\n'+(opt.vBody||'')).replace('#include <project_vertex>','#include <project_vertex>\n#ifdef USE_INSTANCING\nvW=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#else\nvW=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif\n');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+F+(opt.fHead||''))
 .replace('#include <color_fragment>','#include <color_fragment>\n'+(opt.noDirt?'':`{float d=texture2D(nt,vec2(vW.x+vW.y*.6,vW.z+vW.y*.4)*.061).r;float d2=texture2D(nt,vec2(vW.x-vW.y*.3,vW.z*.9+vW.y)*.21).g;diffuseColor.rgb*=mix(.66,1.12,smoothstep(.28,.68,d*.65+d2*.35));}`)+(opt.fColor||''))
 .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(opt.fNormal||''))
 .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 {vec3 wn=inverseTransformDirection(normal,viewMatrix);vec2 sz=vec2(204.,150.),q=vW.xz+wn.xz*.3;vec4 l=texture2D(lm,q/sz);float L=dot(l.rgb,g);
 vec2 gr=vec2(dot(texture2D(lm,(q+vec2(.6,0.))/sz).rgb,g)-L,dot(texture2D(lm,(q+vec2(0.,.6))/sz).rgb,g)-L)/(L+.03);
 vec3 dir=normalize(vec3(clamp(gr*2.2,-2.,2.),1.).xzy);vec3 col=l.r*g.r*vec3(.7,.93,1.14)+l.g*g.g*vec3(1.14,.78,.46)+l.b*g.b*vec3(1.,.09,.04);
 col+=alarm*vec3(1.,.05,.03)*(.05+.28*pow(.5+.5*sin(time*4.2+vW.x*.12),2.));col=(col+vec3(.105,.125,.15))*bri*tint;
 float ao=1.;if(wn.y<-.6)ao=mix(.62,.4,smoothstep(3.,7.,vW.y));else if(wn.y>.6)ao=mix(mix(.3,1.,l.a),1.,smoothstep(.3,1.2,vW.y));else ao=mix(.4,1.,smoothstep(0.,.55,vW.y))*mix(1.,.62,smoothstep(2.6,7.4,vW.y));
 float nl=.42+.58*max(dot(wn,dir),0.);reflectedLight.indirectDiffuse+=col*nl*ao*max(material.diffuseColor,diffuseColor.rgb*.6);
 vec3 hv=normalize(dir+normalize(cameraPosition-vW));float sm=1.-roughnessFactor;reflectedLight.directSpecular+=col*ao*pow(max(dot(wn,hv),0.),mix(6.,80.,sm*sm))*sm*sm*mix(.55,1.6,metalnessFactor);}`)};
 const id=opt.key||'std';m.customProgramCacheKey=()=>id;return m}
export function makeMaterials(){
 const N=256,np=got('nt'),nd=np?new Uint8Array(np):new Uint8Array(N*N*4);if(!np)for(let y=0,k=0;y<N;y++)for(let x=0;x<N;x++,k+=4){const u=x/N,v=y/N;nd[k]=fbm(u,v,4,5,1)*255;nd[k+1]=fbm(u,v,8,4,9)*255;nd[k+2]=fbm(u,v,16,3,5)*255;nd[k+3]=255}
 const nt=new T.DataTexture(nd,N,N);nt.wrapS=nt.wrapT=T.RepeatWrapping;nt.magFilter=T.LinearFilter;nt.minFilter=T.LinearMipmapLinearFilter;nt.generateMipmaps=true;nt.needsUpdate=true;U.nt.value=nt;RAWTEX.set('nt',nd);
 const S=1024,std=o=>lit(new T.MeshStandardMaterial(o));
// rough painted concrete, brushed on in strokes, with grime low down
 const plast=bake('plast',1024,1.9,(u,v,o)=>{const d=fbm(u,v,4,5,2),st=fbm((u*1.0+v*.5)%1,(v*3)%1,9,4,31),st2=fbm((u*3)%1,(v+u*.25)%1,11,4,47),f=noise(u,v,210,6),ridge=ss(.5,.56,st)*ss(.62,.55,st)+ss(.52,.57,st2)*ss(.64,.57,st2)*.7,pit=noise(u,v,64,12)>.9?1:0,dr=ss(.55,.8,fbm(u,v*.35%1,8,4,71))*.12;const c=.55+d*.24+f*.04+ridge*.05-dr-pit*.05;o.r=c*.93;o.g=c*.965;o.b=c*1.03;o.h=st*.75+st2*.55+ridge*.55+f*.07-pit*.35;o.rough=.72+d*.25;o.metal=0});
 // big pale floor tiles with dark joints
 const tileK=bake('tileK',1024,2.6,(u,v,o)=>{const tx=u*2,ty=v*2,fx=tx%1,fy=ty%1,e=Math.min(fx,1-fx,fy,1-fy),g=ss(.004,.0095,e),id=hash(tx|0,ty|0,7),d=fbm(u,v,4,6,3),f=noise(u,v,260,2),sm=ss(.52,.72,fbm(u,v,3,5,23)),sc=Math.abs(noise((u+v)%1,(v*4)%1,34,9)-.5)<.012?.05:0,c=(.5+id*.06+d*.16)*mix(1,.82,sm)+f*.03-sc;o.r=mix(.12,c*.95,g);o.g=mix(.13,c*.975,g);o.b=mix(.15,c*1.03,g);o.h=g*.7+f*.05+d*.1;o.rough=mix(.42+d*.3,.24,sm);o.metal=0});
 // ceilings: dark smooth concrete, and white panels in a black frame
 const roofK=bake('roofK',512,2.4,(u,v,o)=>{const d=fbm(u,v,4,5,17),f=noise(u,v,170,6),px=u*2%1,g=ss(.003,.008,Math.min(px,1-px)),c=(.36+d*.16+f*.03)*mix(.6,1,g);o.r=c*.92;o.g=c*.96;o.b=c*1.04;o.h=d*.4+g*.3+f*.05;o.rough=.85;o.metal=0});
 const gridK=bake('gridK',512,3,(u,v,o)=>{const tx=u*3,ty=v*3,fx=tx%1,fy=ty%1,g=ss(.022,.034,Math.min(fx,1-fx,fy,1-fy)),f=noise(u,v,150,2),d=fbm(u,v,4,4,99),k=(.62+d*.16+f*.05);o.r=mix(.05,k*.96,g);o.g=mix(.055,k*.98,g);o.b=mix(.065,k*1.02,g);o.h=(1-g)*.6+g*(f>.72?-.18:0);o.rough=.95;o.metal=0});
 // rough boards for crates and benches
 const crate=bake('crate',512,4,(u,v,o)=>{const n=4,x=u*n,i=x|0,f=x%1,e=Math.min(f,1-f),g=ss(.012,.05,e),id=hash(i,3,131),gr=fbm(u,(v*.35+id)%1,22,4,133),kn=ss(.72,.8,fbm(u,v,7,3,139)),fi=noise(u,v*.3%1,190,5),k=(.62+id*.2+gr*.42+fi*.12-kn*.25)*mix(.3,1,g);o.r=.98*k;o.g=.9*k;o.b=.8*k;o.h=g*.8+gr*.5+fi*.2-kn*.2;o.rough=.8;o.metal=0});
 // two tone walls: glossy tiles below and paint above, repeating every 3 m
 const wallT=bake('wallT',1024,2.2,(u,v,o)=>{const n=12,tx=u*n,ty=v*n,row=ty|0,fx=(tx+(row%2)*.5)%1,fy=ty%1,e=Math.min(fx,1-fx,fy,1-fy),g=ss(.03,.07,e),id=hash((tx+(row%2)*.5)|0,row,3)*.1,d=fbm(u,v,4,5,61),dirt=ss(.5,.78,fbm(u,v*.4%1,6,5,67)),band=v>.42&&v<.5?1:0,k=(.66+id+d*.14)*mix(1,.62,dirt);o.r=mix(.2,band?.12*k:k*.9,g);o.g=mix(.21,band?.42*k:k,g);o.b=mix(.2,band?.36*k:k*.93,g);o.h=g*.8-dirt*.1;o.rough=mix(.9,.22+dirt*.5,g);o.metal=0});
 const wallC=bake('wallC',1024,1.6,(u,v,o)=>{const d=fbm(u,v,4,6,81),f=noise(u,v,200,6),dr=ss(.52,.76,fbm(u,v*.3%1,9,5,83)),pl=ss(.66,.69,fbm(u,v,5,6,87)),lo=v<.4?1:0,ln=Math.abs(v-.4)<.008?1:0,k=(.62+d*.2+f*.03)*mix(1,.7,dr);o.r=mix(lo?k*.3:k*1.02,.5,pl);o.g=mix(lo?k*.5:k*.96,.47,pl);o.b=mix(lo?k*.47:k*.78,.42,pl);if(ln){o.r=o.g=o.b=.1}o.h=(1-pl)*.6+f*.06+d*.2;o.rough=.5+d*.35;o.metal=0});
 const lino=bake('lino',1024,1.5,(u,v,o)=>{const tx=u*4,ty=v*4,fx=tx%1,fy=ty%1,ch=((tx|0)+(ty|0))%2,g=ss(.004,.012,Math.min(fx,1-fx,fy,1-fy)),d=fbm(u,v,4,6,91),f=noise(u,v,220,2),sc=Math.abs(noise((u*2+v)%1,(v*3)%1,30,9)-.5)<.012?.06:0,w=ss(.55,.75,fbm(u,v,3,5,93)),k=((ch?.62:.3)+d*.16+f*.04-sc)*mix(1,.72,w);o.r=mix(.08,k*(ch?1:.75),g);o.g=mix(.08,k*(ch?.96:1),g);o.b=mix(.08,k*(ch?.84:.9),g);o.h=g*.5+f*.05-sc;o.rough=.24+d*.35+w*.2;o.metal=0});
 const brick=bake('brick',1024,4,(u,v,o)=>{const ny=12,nx=6,ty=v*ny,row=ty|0,tx=(u*nx+(row%2)*.5)%nx,fx=tx%1,fy=ty%1,ex=Math.min(fx,1-fx)*2,ey=Math.min(fy,1-fy),g=ss(.05,.16,Math.min(ex,ey)),id=hash(tx|0,row,17),d=fbm(u,v,5,6,101),sl=ss(.5,.75,fbm(u,v*.45%1,6,5,103)),f=noise(u,v,170,6),k=(.34+id*.16+d*.24+f*.05)*mix(.5,1,g);o.r=mix(k*.92,k*.5,sl);o.g=mix(k*.86,k*.82,sl);o.b=mix(k*.7,k*.4,sl);o.h=g+d*.25+f*.12;o.rough=mix(.85,.3,sl);o.metal=0});
 const conc=bake('conc',512,4,(u,v,o)=>{const d=fbm(u,v,4,6,4),f=noise(u,v,170,6),pit=f>.86?1:0,cr=Math.abs(fbm(u,v,5,4,21)-.5)<.006?1:0,c=.25+d*.28+f*.05-pit*.08-cr*.2;o.r=c;o.g=c*.98;o.b=c*.92;o.h=d*.6+f*.15-pit*.5-cr*.8;o.rough=.72+d*.25;o.metal=0});
 const metal=bake('metal',512,2.5,(u,v,o)=>{const d=fbm(u,v,4,6,14),f=noise(u,v,150,6),r=ss(.6,.7,fbm(u,v,6,6,24)),sc=Math.abs(noise(u,v*4,40,9)-.5)<.03?.08:0,c=.62+sc-d*.15;o.r=mix(c,.24+f*.13,r);o.g=mix(c,.1+f*.06,r);o.b=mix(c,.045+f*.03,r);o.h=mix(.5,.2+f*.5,r);o.rough=mix(.28+d*.3,.93,r);o.metal=mix(.85,.1,r)});
 const paint={...metal,metalness:.25};
 return{plast:std(plast),tileK:std(tileK),roofK:std(roofK),gridK:std(gridK),crate:std(crate),wallT:std(wallT),wallC:std(wallC),lino:std(lino),brick:std(brick),conc:std(conc),metal:std({...metal,color:new T.Color(1.5,1.5,1.5)}),paint:std({...paint,color:new T.Color(2.4,2.4,2.4)}),steel:std({color:0xffffff,vertexColors:true,roughness:.36,metalness:.45,normalMap:metal.normalMap,normalScale:new T.Vector2(.35,.35)}),
  rubber:std({color:0xffffff,vertexColors:true,roughness:.75}),cloth:std({color:0x8c8c8c,vertexColors:true,roughness:1,normalMap:conc.normalMap}),
  glow:new T.MeshBasicMaterial({vertexColors:true}),std}}
