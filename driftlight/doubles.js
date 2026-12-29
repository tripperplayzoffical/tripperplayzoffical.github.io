// The monsters are doubles: the very same body the players have, moved by the monster brain instead of a person.
import * as T from 'three';
import {Friend} from './coop.js';
// o: size, coat (a colour, or null to copy whoever is watching), eyes, gait
const M=new T.Matrix4(),UP=new T.Vector3(0,1,0);
export function makeDouble(o,mirror){const G=new T.Group(),f=new Friend(G,5),S=o.size||1,eyes=new T.MeshBasicMaterial({color:new T.Color(o.eyes||0xffffff).multiplyScalar(2.2),fog:false}),E=[];G.scale.setScalar(S);
 for(const s of[-1,1]){const e=new T.Mesh(new T.SphereGeometry(.0135,12,10),eyes);e.position.set(s*.0472,.069,-.111);f.ape.head.add(e);E.push(e)}
 let last=0,ck='';const coat=()=>{const c=o.coat==null?mirror().rgb:[0,0,0],k=c.join();if(k!=ck){ck=k;f.ck=null}return c};
 const paint=()=>{if(o.coat==null||f.painted)return;f.painted=true;const c=new T.Color(o.coat);f.g.traverse(m=>{if(m.isSkinnedMesh)m.material.color.copy(c)})};
 return{group:G,f,headPos:v=>v.copy(f.eye).applyMatrix4(G.matrixWorld),animate(p,sp,t,mad,frozen,e){let dt=Math.min(.1,Math.max(.001,t-last));last=t;if(frozen&&!f.fresh)return;const A=p*Math.PI*2,w=Math.min(1,sp/1.6),run=Math.min(1,Math.max(0,(sp-2.5)/2.5)),grab=mad>1,nod=grab?0:(1-w)*Math.sin(t*.8+S*4),y=1.02+w*.07*Math.abs(Math.sin(A))-run*.08;
   // hands swing one after the other when it walks and together when it runs, just like a player does
   const h=[-1,1].map((k,i)=>{const q=A+(i?Math.PI*(1-run*.8):0),x=-k*(.29+run*.03);if(grab)return[x*.75,y+.02+Math.sin(t*38+i)*.03,.42,0,1,0,0,.1,.1,.1];const z=.2+Math.sin(q)*(.18+.2*run)*w,u=.07+Math.max(0,Math.cos(q))*(.14+.16*run)*w;return[x,u,z,0,1,0,0,.12,.12,.08]});
   const l=new T.Vector3(nod*.5,mad?-.02:-.12-w*.08,1).normalize();
   f.set('double',{n:'',r:coat(),e:[0,y,0],l:[l.x,l.y,l.z],o:0,h,a:0,w:o.coat==null?mirror().wear:o.wear||[-1,-1,-1]});paint();f.step(grab?.1:dt);
   // the arms were aimed in world space, but this body stands inside a group that turns, so aim them again in here
   for(const m of f.arms)for(const[a,q]of[[m.f,m.el],[m.u,m.sh]])a.quaternion.setFromRotationMatrix(M.lookAt(q,a.position,UP));f.tag.visible=f.beam.visible=f.lens.visible=false;f.g.visible=true;
   // Copycat hides its eyes until it is close
   const d=e?Math.hypot(e.x-G.position.x,e.z-G.position.z):9,on=!o.shy||mad||d<7;for(const q of E)q.visible=on;f.ape.head.scale.setScalar(grab?1.12:1)}}}
