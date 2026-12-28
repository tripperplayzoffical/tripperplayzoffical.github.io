// Ores: where they grow, how big they are, what they are worth. Each player has their own ores, so nobody can steal yours.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {lit} from './materials.js';
export const SIZES=['Small','Medium','Huge'];
export const ORES={copper:{n:'Copper',c:0xc8682c,v:[2,6,40],xp:2},gold:{n:'Gold',c:0xf0b428,v:[4,12,80],xp:3},iron:{n:'Iron',c:0xb9c0c4,v:[25,120,900],xp:8},
 jade:{n:'Jade',c:0x2fbf7a,v:[110,1100,10000],xp:20,g:1},emerald:{n:'Emerald',c:0x18e060,v:[130,1300,10000],xp:22,g:1},ruby:{n:'Ruby',c:0xff2038,v:[140,1400,10000],xp:24,g:1},diamond:{n:'Diamond',c:0x6af0ff,v:[150,1500,10000],xp:26,g:1}};
export const PICKS=[{n:'Wood pickaxe',p:0,d:1},{n:'Stone pickaxe',p:100,d:2},{n:'Iron pickaxe',p:600,d:4},{n:'Diamond pickaxe',p:3000,d:8}];
export const BAGS=[{n:'Backpack',p:0,m:100},{n:'Obsidian backpack',p:800,m:1000}];
const HP=[2,5,12],SC=[1.2,1.8,2.8],V=(x,y,z)=>new T.Vector3(x,y,z);
export class Mine{constructor(scene,MAP,C){this.nodes=[];let q=77;const R=()=>(q=q*16807%2147483647)/2147483647,kinds={V:['copper','gold'],q:['gold','copper','copper'],i:['diamond','emerald'],r:['ruby','jade','iron']};
 // the walls are packed, with more clusters growing out of the floor beside them. Machines and elevators stay clear
 const busy=[[253.5,9.55],[243,9.55],[259.5,9.55],[240.5,15],[245.4,54.5],[247.5,7.5],[256.5,7.5],[241.5,52.5]],clear=p=>busy.every(([x,z])=>Math.hypot(p.x-x,p.z-z)>2.3);
 MAP.forEach((row,y)=>[...row].forEach((k,x)=>{if(!kinds[k]||x<77)return;const w=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>MAP[y+b]?.[x+a]=='#');for(const[a,b]of w)for(let j=0;j<(k=='V'?6:4);j++){const o=((j*.37)%1-.5)*2.4+(R()-.5)*.5,t=kinds[k][R()*kinds[k].length|0],r=R()*6,floor=j%3==2,d=floor?1.1+R()*.15:1.42,p=V((x+.5)*C+a*d+(a?0:o),floor?.03:.3+R()*1.5,(y+.5)*C+b*d+(b?0:o));if(R()<(floor?.7:.85)&&clear(p))this.nodes.push({p,n:floor?V(-a*.35,1,-b*.35).normalize():V(-a,0,-b),t,k,s:0,hp:1,wait:0,shake:0,r})}}));
 const crystal=[],R2=()=>R();for(let i=0;i<7;i++){const h=.12+R2()*.17,g=new T.CylinderGeometry(.012,.036+R2()*.014,h,6);g.translate(0,h/2,0);g.rotateX((R2()-.5)*1.5);g.rotateZ((R2()-.5)*1.5);crystal.push(g.toNonIndexed())}const nug=[];for(let i=0;i<6;i++){const g=new T.IcosahedronGeometry(.045+R2()*.035,0);g.translate((R2()-.5)*.2,.03+R2()*.06,(R2()-.5)*.2);nug.push(g)}const rock=[];for(let i=0;i<4;i++){const g=new T.IcosahedronGeometry(.1+R2()*.05,1);g.scale(1,.55,1);g.translate((R2()-.5)*.16,0,(R2()-.5)*.16);rock.push(g)}
 const mk=(gs,m)=>{const g=mergeGeometries(gs);g.computeVertexNormals();const o=new T.InstancedMesh(g,m,this.nodes.length);o.frustumCulled=false;o.castShadow=true;scene.add(o);return o};
 this.a=mk(crystal,lit(new T.MeshStandardMaterial({roughness:.08,color:0xffffff}),{key:'gem',noDirt:1,fNormal:'totalEmissiveRadiance+=diffuseColor.rgb*.6;'}));this.b=mk(nug,lit(new T.MeshStandardMaterial({roughness:.25,metalness:.45}),{key:'nug',noDirt:1,fNormal:'totalEmissiveRadiance+=diffuseColor.rgb*.1;'}));this.c=mk(rock,lit(new T.MeshStandardMaterial({color:0x5a524a,roughness:.95}),{key:'thing',noDirt:1}));this.m=new T.Matrix4();this.zero=new T.Matrix4().makeScale(0,0,0);this.roll(false)}
 size(n,lucky){return lucky&&ORES[n.t].g?2:Math.random()<.001?2:Math.random()<.1?1:0}
 // lucky is the staff switch: every gem that is still standing comes up huge
 roll(lucky){for(const n of this.nodes){n.s=this.size(n,lucky);n.hp=HP[n.s]}this.all()}
 put(i){const n=this.nodes[i],on=n.wait<=0,g=ORES[n.t].g,s=SC[n.s]*(1+n.shake*.12),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),n.n).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),n.r));this.m.compose(n.p,q,V(s,s,s));this.a.setMatrixAt(i,on?this.m:this.zero);this.b.setMatrixAt(i,on&&!g?this.m:this.zero);this.c.setMatrixAt(i,on?this.m:this.zero);const c=new T.Color(ORES[n.t].c);this.a.setColorAt(i,c);this.b.setColorAt(i,c);for(const o of[this.a,this.b,this.c])o.instanceMatrix.needsUpdate=true}
 all(){this.nodes.forEach((_,i)=>this.put(i));this.a.instanceColor.needsUpdate=this.b.instanceColor.needsUpdate=true}
 near(p,r){let b=null,bd=9;for(const n of this.nodes)if(n.wait<=0){const d=n.p.distanceTo(p)-SC[n.s]*.16;if(d<r&&d<bd){bd=d;b=n}}return b}
 aim(o,d,max){let b=null,bt=max;for(const n of this.nodes)if(n.wait<=0){const v=n.p.clone().sub(o),t=v.dot(d);if(t<0||t>bt)continue;if(v.addScaledVector(d,-t).length()<.16+SC[n.s]*.17){bt=t;b=n}}return b}
 hit(n,dmg){n.hp-=dmg;n.shake=1;const i=this.nodes.indexOf(n);if(n.hp<=0){n.wait=25+Math.random()*30;this.put(i);return true}this.put(i);return false}
 step(dt,on,lucky){this.a.visible=this.b.visible=this.c.visible=on;this.nodes.forEach((n,i)=>{if(n.wait>0&&(n.wait-=dt)<=0){n.s=this.size(n,lucky);n.hp=HP[n.s];this.put(i)}if(n.shake>0){n.shake=Math.max(0,n.shake-dt*5);if(on)this.put(i)}})}}
