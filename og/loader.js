// Map loaders: arches you walk through. Each one loads its map and unloads the one you left.
import * as T from 'three';
import {U} from './materials.js';
import {mat,text} from './things.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const W=.95,Y0=1.35;
function arch(){const s=new T.Shape();s.moveTo(-W,0);s.lineTo(-W,Y0);s.absarc(0,Y0,W,Math.PI,0,true);s.lineTo(W,0);const g=new T.ShapeGeometry(s,28),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+W)/(2*W),p.getY(i)/(Y0+W));return g}
function frame(){const L=[],add=(g,x,y,z,rz=0)=>{g=g.index?g.toNonIndexed():g;g.rotateZ(rz);g.translate(x,y,z);L.push(g)};for(const s of[-1,1]){add(new T.BoxGeometry(.24,Y0,.34),s*(W+.12),Y0/2,0);add(new T.BoxGeometry(.4,.16,.5),s*(W+.12),.08,0)}for(let i=0;i<13;i++){const a=(i+.5)/13*Math.PI;add(new T.BoxGeometry(.3,.24,.34),Math.cos(a)*(W+.12),Y0+Math.sin(a)*(W+.12),0,a+Math.PI/2)}return mergeGeometries(L)}
let aG,fG,rG;
export class Portal{
 // to: what it loads. pic: a canvas shown inside, or nothing for a plain glow
 constructor(scene,{x,z,ry=0,name,color=0x35d5ff,sub='',fn}){Object.assign(this,{x,z,ry,name,fn,armed:false});aG??=arch();fG??=frame();rG??=new T.TorusGeometry(W+.0,.022,6,36,Math.PI);const g=this.g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);const c=new T.Color(color);
  const f=new T.Mesh(fG,mat(0x2b3438,{metalness:.5,roughness:.35}));f.castShadow=f.receiveShadow=true;g.add(f);const gl=new T.MeshBasicMaterial({color:c.clone().multiplyScalar(1.7)}),r=new T.Mesh(rG,gl);r.position.set(0,Y0,.17);g.add(r);for(const s of[-1,1]){const b=new T.Mesh(new T.BoxGeometry(.04,Y0,.04),gl);b.position.set(s*W,Y0/2,.17);g.add(b)}
  this.u={t:U.time,c:{value:c},m:{value:null},has:{value:0},go:{value:0}};
  const m=new T.Mesh(aG,new T.ShaderMaterial({uniforms:this.u,side:T.DoubleSide,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform float t,has,go;uniform vec3 c;uniform sampler2D m;void main(){vec2 p=u-.5;float r=length(p*vec2(1.,1.2)),a=atan(p.y,p.x);float w=sin(a*3.+r*17.-t*2.6)*.5+.5;vec2 q=u+vec2(sin(u.y*13.+t*1.9),cos(u.x*11.+t*1.6))*(.006+.05*go)+p*sin(r*21.-t*3.4)*.02;vec3 o=mix(c*.12+c*.35*w,texture2D(m,clamp(q,.01,.99)).rgb*1.25+c*.05*w,has);float e=smoothstep(.30,.56,r);o+=c*(e*(.45+.5*w)+go*.9);gl_FragColor=vec4(o,1.);}`}));m.position.z=.02;g.add(m);
  const t=text(2.3,.34,name,{bg:'#0b1a20',fg:'#dff6ff'});t.position.set(0,Y0+W+.36,.2);g.add(t);if(sub){const q=text(1.7,.2,sub,{bg:'#0b1a20',fg:'#8fc9d8'});q.position.set(0,Y0+W+.11,.24);g.add(q)}}
 photo(cv){if(!cv)return;const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;this.u.m.value=t;this.u.has.value=1}
 // true on the moment someone steps in. It has to see you outside first, so you never bounce straight back
 step(dt,e,busy){const dx=e.x-this.x,dz=e.z-this.z,s=Math.sin(this.ry),c=Math.cos(this.ry),lx=dx*c-dz*s,lz=dx*s+dz*c,d=Math.hypot(dx,dz);this.u.go.value+=((d<2.4?1-d/2.4:0)-this.u.go.value)*Math.min(1,dt*6);if(d>1.7)this.armed=true;if(busy||!this.armed||Math.abs(lx)>W||Math.abs(lz)>.5)return false;this.armed=false;return true}}
