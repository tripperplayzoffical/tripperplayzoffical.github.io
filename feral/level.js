// Feral Base map: a dead air base. Camp, hangar, barracks, mess, armory, control room, lab, medbay, reactor, a flooded hall and treasury, and the Deep below.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {U} from './materials.js';
import {got,keepRaw} from './pack.js';
export const C=3,H=3.2,DEEP=-.95;
export const COLS=68,ROWS=50,SAFE='B';
export const ROOMS={B:'Camp (safe)',O:'Hallway',X:'Hangar',R:'Barracks',F:'Mess hall',W:'Armory',T:'Control room',L:'Laboratory',M:'Medbay',G:'Reactor',Q:'Flooded hall',l:'Flooded hall',U:'Treasury',v:'Vent',n:'The Deep',K:'Cold storage',N:'The Nest'};
export const ZONES=[{id:'main',x0:0,y0:0,x1:46,y1:50,w:'plast',f:'tileK',c:'roofK'},{id:'deep',x0:47,y0:0,x1:68,y1:50,w:'brick',f:'conc',c:'conc'}];
const SKIN={B:['wallT','conc','roofK'],O:['plast','conc','roofK'],X:['metal','conc','roofK'],R:['wallC','lino','gridK'],F:['wallT','lino','gridK'],W:['brick','conc','roofK'],T:['wallC','tileK','gridK'],L:['wallT','tileK','gridK'],M:['wallT','tileK','gridK'],G:['plast','metal','roofK'],Q:['wallT','conc','conc'],l:['wallT','tileK','conc'],U:['plast','tileK','roofK'],v:['metal','metal','metal'],K:['metal','tileK','gridK'],N:['conc','conc','conc']};
// how tall each room is
const HT={B:4,O:3,X:11,R:3.4,F:4,W:5,T:3.2,L:4.4,M:3.2,G:9,Q:5.4,l:5.4,U:3.6,v:1.05,n:3.4,K:4.6,N:6.6},hOf=k=>HT[k]||H;
const g0=Array.from({length:ROWS},()=>Array(COLS).fill('#')),put=(c,r,k)=>g0[r][c]=k,fill=(a,b,c,d,k)=>{for(let y=b;y<=d;y++)for(let x=a;x<=c;x++)g0[y][x]=k};
fill(17,37,24,42,'B');fill(20,32,21,36,'O');fill(12,38,16,38,'O');
fill(10,20,31,31,'X');fill(8,25,9,26,'O');fill(1,20,7,33,'R');fill(4,34,5,35,'O');fill(1,36,11,42,'F');fill(10,32,10,35,'v');
fill(1,6,8,15,'W');fill(6,16,7,19,'O');fill(9,13,11,14,'O');fill(12,12,19,19,'T');fill(20,13,21,14,'O');fill(22,6,32,15,'L');fill(26,16,27,19,'O');fill(23,16,23,19,'v');
fill(33,8,35,9,'O');fill(36,4,44,11,'M');fill(40,12,41,15,'O');fill(35,16,44,27,'G');fill(32,23,34,24,'O');fill(39,28,40,30,'O');
fill(29,32,30,36,'O');fill(31,35,34,36,'O');fill(36,32,44,41,'Q');fill(35,34,35,37,'l');fill(38,31,41,31,'l');fill(38,42,41,42,'l');fill(39,43,40,44,'O');fill(36,45,43,48,'U');
// the Deep
fill(49,4,51,45,'n');fill(52,4,62,6,'n');fill(63,4,65,45,'n');fill(52,43,62,45,'n');fill(52,22,62,24,'n');fill(54,9,60,19,'K');fill(57,7,57,8,'n');fill(57,20,57,21,'n');fill(54,27,60,40,'N');fill(57,25,57,26,'n');fill(57,41,57,42,'n');
put(43,15,'E');put(50,3,'E');put(4,19,'E');put(64,3,'E');
export const MAP=g0.map(r=>r.join(''));
export const at2=(c,r)=>MAP[r]?.[c]??'#';
export const zoneAt=(x,z)=>{const c=x/C,r=z/C;return ZONES.findIndex(q=>c>=q.x0&&c<q.x1&&r>=q.y0&&r<q.y1)};
const at=(c,r)=>MAP[r]?.[c]??'#';export const cellAt=(x,z)=>at(Math.floor(x/C),Math.floor(z/C));
export const floorAt=(x,z)=>cellAt(x,z)=='Q'?DEEP:0;
// hazard doors. dir: which way you walk through. need: the card that opens it
export const DOORS=[{x:81,z:54,dir:'z'},{x:123,z:42,dir:'z',need:'red'},{x:100.5,z:72,dir:'x',need:'red'},{x:90,z:100.5,dir:'z'},{x:120,z:130.5,dir:'z',need:'gold'}];
// glass you can smash: centre, width, bottom, top, and along x (0) or z (1)
export const PANES=[];for(const x of[37.75,41.25,44.75,51.25,54.75,58.25])PANES.push([x,60,3.4,.92,2.5,0]);
for(const[a,b,k]of[[0,-2,0],[0,2,0],[-2,0,1],[2,0,1]])PANES.push([82.5+a,33+b,3.9,.1,2.9,k]);
for(let i=0;i<4;i++)PANES.push([109.5+i*3,22,2.9,.1,3.1,0]);for(let i=0;i<3;i++)PANES.push([120,13.7+i*3.33,3.2,.1,3.1,1]);
// plates that float until you stand on them
export const PADS=[[110.2,108],[113.4,107],[116.6,108.6],[120.6,114],[119.2,117.3],[120.4,120.6],[119.6,123.9],[119.4,106],[120.6,102.6],[119.6,99.2],[123.6,109.4],[126.8,108],[130,109]];
export const topAt=(x,z)=>{const k=cellAt(x,z);return hOf(k)};
const hash=t=>{let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return(h>>>0).toString(36)};
export function buildLevel(scene,mats){
 let seed=99;const R=()=>(seed=(seed*16807)%2147483647)/2147483647,rr=(a,b)=>a+R()*(b-a),pick=a=>a[R()*a.length|0];
 const first=scene.children.length,parts={},boxes=[],grid=Array.from({length:COLS*ROWS},()=>[]),mid={};
 const col=(x0,x1,y0,y1,z0,z1)=>{const b={x0,x1,y0,y1,z0,z1};for(let r=Math.floor((z0-.6)/C);r<=Math.floor((z1+.6)/C);r++)for(let c=Math.floor((x0-.6)/C);c<=Math.floor((x1+.6)/C);c++)if(r>=0&&c>=0&&r<ROWS&&c<COLS)grid[r*COLS+c].push(b);boxes.push(b);return b};
 const near=(x,z)=>grid[clampI(z/C,ROWS)*COLS+clampI(x/C,COLS)],clampI=(v,n)=>Math.max(0,Math.min(n-1,Math.floor(v)));
 const col3=new T.Color(),m4=new T.Matrix4(),q=new T.Quaternion(),eu=new T.Euler();
 function add(mat,g,x,y,z,o={}){if(g.index)g=g.toNonIndexed();eu.set(o.rx||0,o.ry||0,o.rz||0);m4.compose(new T.Vector3(x,y,z),q.setFromEuler(eu),new T.Vector3(1,1,1));g.applyMatrix4(m4);const p=g.attributes.position,n=g.attributes.normal,s=o.uv||3,uv=new Float32Array(p.count*2),cl=new Float32Array(p.count*3);col3.set(o.c??0xffffff);
  for(let i=0;i<p.count;i+=3){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));for(let j=i;j<i+3;j++){const X=p.getX(j),Y=p.getY(j),Z=p.getZ(j);uv[j*2]=(ay>ax&&ay>az?X:ax>az?Z:X)/s;uv[j*2+1]=(ay>ax&&ay>az?Z:Y)/(s);cl[j*3]=col3.r*(o.glow||1);cl[j*3+1]=col3.g*(o.glow||1);cl[j*3+2]=col3.b*(o.glow||1)}}
  g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('color',new T.BufferAttribute(cl,3));for(const k in g.attributes)if(!['position','normal','uv','color'].includes(k))g.deleteAttribute(k);
  const id=mat+'|'+(x/21|0)+'|'+(z/21|0)+'|'+zoneAt(x,z);(parts[id]??=[]).push(g)}
 const box=(mat,x,y,z,w,h,d,o={})=>add(mat,o.sharp?new T.BoxGeometry(w,h,d):new RoundedBoxGeometry(w,h,d,1,Math.min(.012,w/3,h/3,d/3)),x,y,z,o);
 const cyl=(mat,x,y,z,r,h,o={})=>add(mat,new T.CylinderGeometry(o.r2??r,r,h,o.n||14),x,y,z,o);
 const tube=(mat,pts,r,o={})=>add(mat,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),pts.length*6,r,6),0,0,0,o);
 const quad=(mat,w,h,x,y,z,o)=>add(mat,new T.PlaneGeometry(w,h),x,y,z,o);
 // soft contact shadows
 const sc=document.createElement('canvas');sc.width=sc.height=64;{const g=sc.getContext('2d');g.filter='blur(6px)';g.fillStyle='#000';g.fillRect(12,12,40,40)}
 const shadeMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(sc),transparent:true,depthWrite:false,opacity:.8,polygonOffset:true,polygonOffsetFactor:-2}),shades=[];
 const shade=(x,z,w,d)=>{const g=new T.PlaneGeometry(w*1.6,d*1.6);g.rotateX(-Math.PI/2);g.translate(x,.006,z);shades.push(g)};
 // ---- shell ----
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){let k=at(c,r);if(k=='A')k='D';const x=c*C+C/2,z=r*C+C/2,Z=ZONES[zoneAt(x,z)]||ZONES[0];
  if(k=='#'){if([[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>at(c+a,r+b)!='#'))col(c*C,c*C+C,-1.2,16,r*C,r*C+C);continue}
  const Q=SKIN[at(c,r)]||[Z.w,Z.f,Z.c],h=hOf(k),su=Q[0]=='plast'||Q[0]=='wallC'?4.5:3;quad(Q[1],C,C,x,floorAt(x,z),z,{rx:-Math.PI/2});if(k=='Q')for(const[a,b,ry]of[[1,0,-Math.PI/2],[-1,0,Math.PI/2],[0,1,Math.PI],[0,-1,0]]){const n=at(c+a,r+b);if(n!='Q')quad('conc',C,-DEEP,x+a*C/2,DEEP/2,z+b*C/2,{ry});if(n!='Q'&&n!='#')col((c+a)*C,(c+a+1)*C,-1.2,0,(r+b)*C,(r+b+1)*C)}
  quad(Q[2],C,C,x,h,z,{rx:Math.PI/2,uv:Q[2]=='gridK'?3:4});
  if(ROOMS[k]){const m=mid[k]??={x:0,z:0,n:0};m.x+=x;m.z+=z;m.n++}
  let tall=false;for(const[a,b,ry]of[[1,0,-Math.PI/2],[-1,0,Math.PI/2],[0,1,Math.PI],[0,-1,0]]){const n=at(c+a,r+b);if(n=='#')quad(Q[0],C,h,x+a*C/2,h/2,z+b*C/2,{ry,uv:su});else{const hn=n=='A'||n=='D'?H:hOf(n);if(hn<h-.01)quad(Q[0],C,h-hn,x+a*C/2,(h+hn)/2,z+b*C/2,{ry,uv:su});if(hn>h)tall=true}}
  if(tall)col(c*C,c*C+C,h,16,r*C,r*C+C);
  if(k=='D'){const along=at(c,r-1)!='#',w=1.9,h=2.62,s=(C-w)/2;
   const put=(mat,off,y,wd,hh,len,o={})=>{along?box(mat,x+off,y,z,wd,hh,len,o):box(mat,x,y,z+off,len,hh,wd,o)},cc=(off,wd,y0,y1)=>along?col(x+off-wd/2,x+off+wd/2,y0,y1,z-C/2,z+C/2):col(x-C/2,x+C/2,y0,y1,z+off-wd/2,z+off+wd/2);
   for(const e of[-1,1]){put(Q[0],e*(w/2+s/2),H/2,s,H,C-.02,{sharp:1});cc(e*(w/2+s/2),s,0,H)}
   put(Q[0],0,(h+H)/2,w,H-h,C-.02,{sharp:1});cc(0,w,h,H);
   for(const e of[-1,1]){const fr=(o1,y,wd,hh)=>along?box('paint',x+o1,y,z+e*(C/2),wd,hh,.1,{c:0x55605a}):box('paint',x+e*(C/2),y,z+o1,.1,hh,wd,{c:0x55605a});fr(-w/2,h/2,.12,h);fr(w/2,h/2,.12,h);fr(0,h,w+.12,.12)}}}
 for(const k in mid){mid[k].x/=mid[k].n;mid[k].z/=mid[k].n}
 const solidBox=(x,z,w,d,h)=>{col(x-w/2,x+w/2,0,h,z-d/2,z+d/2);shade(x,z,w,d)},S1={sharp:1},P=(c,r)=>[c*C+1.5,r*C+1.5];

 // ---- things that stand around ----
 function crateW(x,y,z,s,ry=0,solid=true){const c=pick([0xa8794a,0x9a6b3e,0xb08452,0x8f6238]),d=new T.Color(c).multiplyScalar(.62).getHex(),b=(w,h,q,X,Y,Z)=>{const k=Math.cos(ry),n=Math.sin(ry);box('crate',x+X*k+Z*n,y+Y,z-X*n+Z*k,w,h,q,{ry,c:d,sharp:1,uv:1})},t=.09*s;box('crate',x,y+s/2,z,s*.94,s*.94,s*.94,{ry,c,sharp:1,uv:.9});
  for(const e of[-1,1]){const q=e*s*.48;b(s,t,.04,0,t/2,q);b(s,t,.04,0,s-t/2,q);for(const X of[-s/2+t/2,0,s/2-t/2])b(t,s-t*2,.04,X,s/2,q);b(.04,t,s,q,t/2,0);b(.04,t,s,q,s-t/2,0);b(.04,s-t*2,t,q,s/2,0)}
  if(solid){const w=s*(1+.35*Math.abs(Math.sin(ry*2)));solidBox(x,z,w,w,y+s)}}
 // steel racks with a cross brace on each end, full of wooden crates
 function rack(x,z,ry,L=5.6,o={}){const D=o.d||1.25,c=o.c||0x8f9cac,lv=o.lv||[.32,1.78],top=o.top||3.15,al=!ry,b=(w,h,d,lx,y,lz,q={})=>al?box('metal',x+lx,y,z+lz,w,h,d,{c,sharp:1,...q}):box('metal',x+lz,y,z+lx,d,h,w,{c,sharp:1,...q});
  for(const a of[-1,1])for(const e of[-1,1])b(.13,top,.13,a*(L/2-.06),top/2,e*(D/2-.06));for(const y of lv)b(L,.12,D,0,y,0,o.wood?{c:o.wood}:{});b(L,.1,D,0,top-.05,0,o.wood?{c:o.wood}:{});
  for(const a of[-1,1])for(let i=0;i<lv.length;i++){const y0=lv[i]+.08,y1=i+1<lv.length?lv[i+1]-.08:top-.12,h=y1-y0,l=Math.hypot(h,D-.2),an=Math.atan2(h,D-.2);for(const s of[-1,1])al?box('metal',x+a*(L/2-.06),(y0+y1)/2,z,.05,.1,l,{c,sharp:1,rx:s*an}):box('metal',x,(y0+y1)/2,z+a*(L/2-.06),l,.1,.05,{c,sharp:1,rz:s*an})}
  if(!o.empty)for(let i=0;i<lv.length;i++){const h=Math.min(1.12,(i+1<lv.length?lv[i+1]:top)-lv[i]-.28),n=Math.floor((L-.4)/(h+.12));for(let j=0;j<n;j++)if(R()<(o.full??.68)){const q=(j-(n-1)/2)*(h+.14)+rr(-.03,.03);crateW(al?x+q:x,lv[i]+.06,al?z:z+q,h*rr(.88,1),0,false)}}
  const w=al?L:D,d=al?D:L;solidBox(x,z,w,d,top)}
 function barrel(x,z){const c=pick([0x8a3a1e,0x3f5a78,0x54606a]);cyl('paint',x,.45,z,.3,.9,{c,n:18});for(const y of[.03,.3,.6,.88])add('metal',new T.TorusGeometry(.3,.014,5,18),x,y,z,{rx:Math.PI/2,c:0x777777});solidBox(x,z,.54,.54,.9)}
 const crate=(x,z,s=.8)=>crateW(x,0,z,s,rr(-.2,.2));
 function pallet(x,z,n=1,ry=0){for(let k=0;k<n;k++){for(let i=0;i<5;i++)box('crate',x+(ry?0:-.48+i*.24),.13+k*.16,z+(ry?-.48+i*.24:0),ry?1.1:.18,.03,ry?.18:1.1,{c:0xa88458,sharp:1,uv:1});for(let i=0;i<3;i++)box('crate',x+(ry?-.46+i*.46:0),.06+k*.16,z+(ry?0:-.46+i*.46),ry?.1:1.1,.1,ry?1.1:.1,{c:0x8a6a44,sharp:1,uv:1})}solidBox(x,z,1.15,1.15,.15+(n-1)*.16)}
 function forklift(x,z,ry){const L=(lx,ly,lz)=>[x+lx*Math.cos(ry)+lz*Math.sin(ry),ly,z-lx*Math.sin(ry)+lz*Math.cos(ry)],b=(m,w,h,d,lx,ly,lz,c,o={})=>box(m,...L(lx,ly,lz),w,h,d,{ry,c,...o});b('paint',1.05,.5,1.5,0,.5,.15,0xe0a010);b('paint',1.0,.42,.55,0,.92,.75,0xc88a08);b('rubber',.5,.12,.5,0,.82,.15,0x1a1c1e);b('rubber',.5,.5,.1,0,1.1,.42,0x1a1c1e);for(const s of[-1,1]){b('metal',.07,1.25,.07,s*.46,1.4,-.4,0x2a2e32);b('metal',.07,1.25,.07,s*.46,1.4,.7,0x2a2e32);b('metal',.09,2.5,.12,s*.3,1.3,-.72,0x33383c);b('metal',.12,.05,1.15,s*.25,.12,-1.35,0x33383c);for(const q of[-.42,.62])add('rubber',new T.CylinderGeometry(q<0?.27:.22,q<0?.27:.22,.2,18).rotateZ(Math.PI/2),...L(s*.52,q<0?.27:.22,q),{ry,c:0x131415})}b('metal',1.0,.05,1.25,0,2.05,.15,0x2a2e32);b('metal',.7,.4,.06,0,.45,-.79,0x33383c);b('metal',.03,.35,.03,0,1.05,-.2,0x222222,{rx:.4});b('glow',.12,.08,.03,.35,2.12,-.46,0xffa020,{sharp:1,glow:1.6});const h=Math.abs(Math.sin(ry))>.7;solidBox(x,z,h?2:1.2,h?1.2:2,2)}
 function bench(x,z,ry=0,L=2.2){const w=ry?.45:L,d=ry?L:.45;for(let i=0;i<4;i++)box('crate',x+(ry?-.165+i*.11:0),.46,z+(ry?0:-.165+i*.11),ry?.095:L,.05,ry?L:.095,{c:0xc9975c,sharp:1,uv:1});for(const s of[-1,1]){const X=x+(ry?0:s*(L/2-.25)),Z=z+(ry?s*(L/2-.25):0);box('metal',X,.22,Z,.06,.44,.06,{c:0x8d979c,sharp:1});box('metal',X,.42,Z,ry?.42:.06,.04,ry?.06:.42,{c:0x8d979c,sharp:1});box('metal',X,.02,Z,ry?.42:.08,.04,ry?.08:.42,{c:0x8d979c,sharp:1})}solidBox(x,z,w,d,.49)}
 function bin(x,z){for(let i=0;i<14;i++){const a=i/14*6.283;box('rubber',x+Math.cos(a)*.2,.28,z+Math.sin(a)*.2,.02,.54,.05,{ry:-a,c:0x15181a,sharp:1})}for(const y of[.04,.2,.38,.54])add('rubber',new T.TorusGeometry(.205,.014,5,18),x,y,z,{rx:Math.PI/2,c:0x15181a});solidBox(x,z,.42,.42,.56)}
 // blue lockers, n in a row. ry 0 faces +z
 function lockers(x,z,ry,n,open=-1){const s=Math.sin(ry),k=Math.cos(ry),L=(lx,lz)=>[x+lx*k+lz*s,z-lx*s+lz*k],W=.46,b=(m,w,h,d,lx,y,lz,c,o={})=>{const[X,Z]=L(lx,lz);box(m,X,y,Z,w,h,d,{ry,c,sharp:1,...o})};b('paint',n*W+.04,1.96,.5,0,1.03,0,0x3f6c96);b('paint',n*W+.04,.06,.46,0,.03,0,0x22384c);
  for(let i=0;i<n;i++){const X=(i-(n-1)/2)*W;if(i==open){b('rubber',W-.05,1.86,.01,X,1.03,.252,0x0a1016);b('paint',.02,1.86,W-.05,X+W/2-.02,1.03,.25+W/2,0x4d82b4);continue}b('paint',W-.03,1.88,.03,X,1.03,.262,0x4d82b4);for(let j=0;j<4;j++){b('rubber',.24,.018,.012,X,1.72-j*.05,.28,0x16283a);b('rubber',.24,.018,.012,X,.42-j*.05,.28,0x16283a)}b('metal',.03,.14,.04,X+W/2-.09,1.05,.29,0xcfd6da)}
  const h=Math.abs(s)>.7,w=n*W;solidBox(x,z,h?.56:w,h?w:.56,1.98)}
 // a big square pillar with a sunk panel on every side
 function pillar(x,z,s,h){box('plast',x,h/2,z,s,h,s,{sharp:1,uv:4.5});for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a*(s/2+.02),Z=z+b*(s/2+.02),w=s*.68,H1=Math.min(2.1,h*.5);for(const e of[-1,1])box('plast',X+(a?0:e*(s/2-.09*s)),h/2,Z+(a?e*(s/2-.09*s):0),a?.07:s*.18,h,a?s*.18:.07,{sharp:1,uv:4.5});box('plast',X,(H1+h)/2+.1,Z,a?.07:w,h-H1-.2,a?w:.07,{sharp:1,uv:4.5});box('plast',X,.1,Z,a?.07:w,.2,a?w:.07,{sharp:1,uv:4.5})}solidBox(x,z,s+.1,s+.1,h)}
 // ramps that wind round a post. Corner q (0 NW, 1 NE, 2 SE, 3 SW) is where you step on, and where you come out on top
 function spiral(cx,cz,top,q,dir=1){const p=.9,w=1.15,m=p+w/2,CN=[[-1,-1],[1,-1],[1,1],[-1,1]],c=0x8f9cac;box('metal',cx,(top+1)/2,cz,.5,top+1,.5,{c:0x6d7884,sharp:1});col(cx-.25,cx+.25,0,top+1,cz-.25,cz+.25);
  const slab=(x,z,w2,d2,y,o={})=>{box('metal',x,y-.06,z,w2,.12,d2,{c,sharp:1,...o})};
  for(let i=0;i<4;i++){const A=CN[(q+dir*i+8)%4],B=CN[(q+dir*(i+1)+8)%4],y0=top*i/4,y1=top*(i+1)/4,ax=B[0]!=A[0];if(i){slab(cx+A[0]*m,cz+A[1]*m,w,w,y0);col(cx+A[0]*m-w/2,cx+A[0]*m+w/2,y0-.14,y0,cz+A[1]*m-w/2,cz+A[1]*m+w/2)}
   // the sloped part, with grip strips across it
   const L=2*p,sl=Math.hypot(L,y1-y0),an=Math.atan2(y1-y0,L),sx=ax?B[0]:0,sz=ax?0:B[1],X=cx+(ax?0:A[0]*m),Z=cz+(ax?A[1]*m:0),Y=(y0+y1)/2-.06;box('metal',X,Y,Z,ax?sl:w,.12,ax?w:sl,{c,sharp:1,rz:ax?sx*an:0,rx:ax?0:-sz*an});
   for(let j=0;j<7;j++){const t=(j+.5)/7,yy=y0+(y1-y0)*t,o=(t-.5)*L,bx=cx+(ax?sx*o:A[0]*m),bz=cz+(ax?A[1]*m:sz*o),hl=L/14+.02;box('rubber',bx,yy+.012,bz,ax?.05:w-.1,.02,ax?w-.1:.05,{c:0xd9a81c,sharp:1,rz:ax?sx*an:0,rx:ax?0:-sz*an});ax?col(bx-hl,bx+hl,yy-.3,yy+.03,Z-w/2,Z+w/2):col(X-w/2,X+w/2,yy-.3,yy+.03,bz-hl,bz+hl)}
   // outer rail
   const ox=ax?0:A[0]*(m+w/2-.03),oz=ax?A[1]*(m+w/2-.03):0;for(const e of[.5,.95])box('metal',cx+ox,Y+.06+e,cz+oz,ax?sl:.04,.04,ax?.04:sl,{c:0xd9a81c,sharp:1,rz:ax?sx*an:0,rx:ax?0:-sz*an});for(const e of[-1,1])box('metal',cx+(ax?e*L/2:ox),(e*(sx+sz)>0?y1:y0)+.47,cz+(ax?oz:e*L/2),.05,.95,.05,{c:0xd9a81c,sharp:1})}
  const A=CN[q];slab(cx+A[0]*m,cz+A[1]*m,w,w,top);col(cx+A[0]*m-w/2,cx+A[0]*m+w/2,top-.14,top,cz+A[1]*m-w/2,cz+A[1]*m+w/2);shade(cx,cz,3.6,3.6)}
 function walkway(x0,x1,z0,z1,y,rails=[]){const X=(x0+x1)/2,Z=(z0+z1)/2;box('metal',X,y-.07,Z,x1-x0,.14,z1-z0,{c:0x8f9cac,sharp:1});col(x0,x1,y-.14,y,z0,z1);for(const[a,b,c,d]of rails){const ax=Math.abs(c-a)>Math.abs(d-b),L=ax?c-a:d-b;for(const e of[.5,.95])box('metal',(a+c)/2,y+e,(b+d)/2,ax?L:.04,.04,ax?.04:L,{c:0xd9a81c,sharp:1});const n=Math.max(1,Math.round(L/2.4));for(let i=0;i<=n;i++)box('metal',a+(c-a)*i/n,y+.48,b+(d-b)*i/n,.05,.95,.05,{c:0xd9a81c,sharp:1});col(Math.min(a,c)-.04,Math.max(a,c)+.04,y,y+1,Math.min(b,d)-.04,Math.max(b,d)+.04)}}

 // a fat round pipe, and a flat ring you can stand on
 const pipe=(x,z,r,y0,y1,c=0xb0702a)=>{cyl('paint',x,(y0+y1)/2,z,r,y1-y0,{c,n:28});for(let y=y0+1;y<y1;y+=2.4){cyl('paint',x,y,z,r+.09,.2,{c:0x6a4218,n:28});for(let i=0;i<12;i++)cyl('metal',x+Math.cos(i*.5236)*(r+.06),y+.13,z+Math.sin(i*.5236)*(r+.06),.035,.05,{c:0xaaaaaa,n:6})}};
 const table=(x,z,w=2.4,d=1,ry=0,c=0xc9ced2)=>{const W=ry?d:w,D=ry?w:d;box('paint',x,.72,z,W,.06,D,{c});for(const a of[-1,1])for(const b of[-1,1])box('metal',x+a*(W/2-.1),.35,z+b*(D/2-.1),.06,.7,.06,{c:0x59626a,sharp:1});solidBox(x,z,W,D,.76)};
 // ---- the camp: x 51 to 75, z 111 to 129 ----
 function tent(x,z,c){for(const s of[-1,1]){box('cloth',x+s*.72,.85,z,.05,2.1,3,{c,sharp:1,rz:s*.68});}box('cloth',x,.02,z,2.7,.04,3,{c:0x2a3138,sharp:1});for(const e of[-1.5,1.5])box('metal',x,.85,z+e,.05,1.7,.05,{c:0x8a949c,sharp:1});box('cloth',x,.16,z,1.1,.2,2.2,{c:0x39506a});solidBox(x,z,2.4,3,1.5)}
 tent(56.4,126.6,0x5c6b3a);tent(71.6,125.6,0x8a4a26);
 {const X=63,Z=117;cyl('paint',X,.42,Z,.36,.84,{c:0x6a3018,n:18});cyl('glow',X,.86,Z,.3,.06,{c:0xff8a2a,n:16,glow:1.6});for(let i=0;i<7;i++){const a=i*.9;add('glow',new T.ConeGeometry(.09,.36+.2*(i%3),6),X+Math.cos(a)*.16,1.02,Z+Math.sin(a)*.16,{c:i%2?0xffc04a:0xff5a1a,glow:1.5})}solidBox(X,Z,.7,.7,.9);for(const[a,b]of[[-2.2,.4],[2.2,-.2],[.3,2.3]])crateW(X+a,0,Z+b,.55,a)}
 crate(74.2,111.9,.9);barrel(51.8,115);for(let i=0;i<12;i++)add('glow',new T.SphereGeometry(.05,8,6),52.5+i*1.95,3.35-.25*Math.sin(i*1.05)**2,120,{c:[0xffc46a,0xff7a4a,0x6ad0ff][i%3],glow:1.5});tube('rubber',[[51,3.5,120],[57,3.25,120],[63,3.45,120],[69,3.25,120],[75,3.5,120]],.012,{c:0x111111});
 // ---- the hangar: x 30 to 96, z 60 to 96. A cargo plane that never left ----
 function container(x,z,al,c){const w=al?6:2.5,d=al?2.5:6;box('paint',x,1.32,z,w,2.56,d,{c,sharp:1});for(let i=0;i<13;i++){const q=-2.8+i*.466;for(const s of[-1,1])al?box('paint',x+q,1.32,z+s*1.27,.2,2.4,.07,{c,sharp:1}):box('paint',x+s*1.27,1.32,z+q,.07,2.4,.2,{c,sharp:1})}for(const s of[-1,1])for(const y of[.06,2.6])al?box('metal',x,y,z+s*1.25,6.05,.12,.12,{c:0x333a40,sharp:1}):box('metal',x+s*1.25,y,z,.12,.12,6.05,{c:0x333a40,sharp:1});solidBox(x,z,w+.1,d+.1,2.65)}
 {const X=63,Z=78,g=0x87929a,k=0x5f6b52;add('paint',new T.CylinderGeometry(2,2,22,30).rotateZ(Math.PI/2),X,2.6,Z,{c:k});add('paint',new T.SphereGeometry(2,28,18).scale(1.5,1,1),X+11,2.6,Z,{c:k});add('paint',new T.CylinderGeometry(2,.7,8,26).rotateZ(-Math.PI/2),X-15,3.1,Z,{c:k});
  for(let i=0;i<10;i++)add('metal',new T.TorusGeometry(2.01,.03,6,36),X-10+i*2.2,2.6,Z,{ry:Math.PI/2,c:0x3a4238});for(const s of[-1,1])for(let i=0;i<7;i++)cyl('rubber',X-6+i*2.2,3.2,Z+s*1.92,.24,.1,{rx:Math.PI/2,c:0x0b1218,n:16});for(const a of[-.5,0,.5])add('rubber',new T.BoxGeometry(.9,.62,.1),X+12.4,3.75-Math.abs(a)*.3,Z+a*1.7,{ry:Math.PI/2-a*.6,rx:0,c:0x0c1a24});
  box('paint',X,3.6,Z,5,.3,28,{c:k});col(X-2.5,X+2.5,3.45,3.75,64,92);box('paint',X-17,6.4,Z,3.2,4.4,.25,{c:k,sharp:1,rz:.12});box('paint',X-17.2,4,Z,2.6,.2,10,{c:k});col(X-18.5,X-15.9,3.9,4.1,Z-5,Z+5);for(const s of[-1,1])for(const q of[6.2,10.4]){cyl('paint',X+1.6,3,Z+s*q,.66,3.4,{rz:Math.PI/2,c:g,n:22});cyl('metal',X+3.5,3,Z+s*q,.2,.5,{rz:Math.PI/2,c:0x222222});for(let i=0;i<4;i++)box('rubber',X+3.62,3,Z+s*q,.06,2.9,.2,{rx:i*Math.PI/4+q,c:0x15181a,sharp:1})}
  col(X-11.4,X+13,0,4.5,Z-1.75,Z+1.75);col(X-19,X-11.4,2,4,Z-1.3,Z+1.3);for(const[a,b]of[[8,0],[-1,-3],[-1,3]]){box('metal',X+a,.8,Z+b,.18,1.6,.18,{c:0x3a4046,sharp:1});cyl('rubber',X+a,.45,Z+b,.45,.3,{rx:Math.PI/2,c:0x111315,n:20});if(b)solidBox(X+a,Z+b,.9,.5,1)}shade(X,Z,26,6);
  spiral(33.4,92.6,3.4,0);walkway(30,33.2,60,90.8,3.4,[[33.2,63,33.2,90.6]]);walkway(33.2,94,60,62.4,3.4,[[33.2,62.4,61.4,62.4],[64.6,62.4,94,62.4]]);walkway(61.5,64.5,62.4,64.1,3.4);
  container(42,86,1,0x2f6a8a);container(84,68.4,0,0xb8461e);container(87,86,1,0xc79a1e);crate(46,86,1);crate(84,72.6,1.1);crate(82.8,86,1.05);crateW(46.9,0,84.6,.7,.4);forklift(73,90,2.2);for(const[a,b]of[[36,72],[36.8,72.4],[93.6,93],[92.6,94],[75,63.8]])barrel(a,b);rack(40,65.4,0,5,{full:.7});rack(88,78.6,0,5,{full:.5});pallet(54,90,3);pallet(56,67,2);bench(70,94.8,0,3);
  for(let i=0;i<6;i++)box('metal',36+i*11,10.7,78,.4,.5,36,{c:0x3b444c,sharp:1});for(let i=0;i<14;i++)box('glow',34+i*4.4,.012,71.5,2.2,.01,.16,{c:0xc79a1e,sharp:1,glow:.5})}
 // ---- control room: x 36 to 60, z 36 to 60. Its windows look into the hangar ----
 for(const[a,b]of[[36,46.5],[49.5,60]]){box('plast',(a+b)/2,.45,60,b-a,.9,.24,{sharp:1});box('plast',(a+b)/2,2.86,60,b-a,.7,.24,{sharp:1});col(a,b,0,.92,59.88,60.12);col(a,b,2.5,3.4,59.88,60.12);for(let i=0;i<=3;i++){const x=a+i*3.5;box('paint',x,1.7,60,.14,1.7,.26,{c:0x39434c,sharp:1});col(x-.07,x+.07,.9,2.6,59.88,60.12)}}
 for(const x of[39.6,43.4,53,56.8]){table(x,57.4,3,1,0,0x59646e);for(const q of[-.8,.1,.95]){box('paint',x+q,1.05,57.6,.72,.5,.07,{c:0x1a1f24,sharp:1});box('glow',x+q,1.05,57.56,.64,.42,.01,{c:[0x1a5a78,0x7a3a10,0x1d6a44][(q*3+3|0)%3],sharp:1,glow:.9})}}for(let i=0;i<6;i++){const x=39+i*3.4;box('paint',x,1.1,40,1,2.2,1,{c:0x20262c,sharp:1});for(let j=0;j<7;j++)box('glow',x+rr(-.3,.3),.4+j*.24,40.51,.08,.03,.01,{c:pick([0x4aff8a,0xff5a2a,0x3ac0ff]),sharp:1,glow:1.4});solidBox(x,40,1.02,1.02,2.2)}table(48,48,4.6,1.8,0,0x6a5a44);for(const x of[46.6,48,49.4])box('cloth',x,.77,48+rr(-.4,.4),.6,.01,.45,{c:0xcfc7a8,sharp:1,ry:rr(-.5,.5)});bin(37.2,37.4);
 // ---- barracks: x 3 to 24, z 60 to 102 ----
 function bunk(x,z,c){for(const a of[-.95,.95])for(const b of[-.45,.45])box('metal',x+a,.95,z+b,.06,1.9,.06,{c:0x59646c,sharp:1});for(const y of[.42,1.5]){box('metal',x,y,z,1.96,.06,.94,{c:0x59646c,sharp:1});box('cloth',x,y+.12,z,1.86,.18,.86,{c});box('cloth',x-.7,y+.25,z,.36,.1,.6,{c:0xc9c6b6})}solidBox(x,z,2,1,1.75)}
 for(let i=0;i<8;i++){const z=69+i*4.1;if(z>98)break;bunk(4.6,z,pick([0x4a5a3a,0x3d4c5e,0x5e4a3a]));if(z<74||z>82)bunk(22.2,z,pick([0x4a5a3a,0x3d4c5e,0x5e4a3a]));if(i%2)bunk(13.4,z,pick([0x4a5a3a,0x3d4c5e]))}lockers(8.5,101.6,Math.PI,5,1);lockers(21.4,60.4,0,0);crate(23,62,.9);box('cloth',13.4,.012,64,5,.02,2.6,{c:0x4a2a22,sharp:1});bench(9,63,0,2);
 // ---- mess hall: x 3 to 36, z 108 to 129 ----
 for(const x of[11,19,27])for(const z of[114.4,120.4]){table(x,z,4,1.1);bench(x,z-1,0,3.6);bench(x,z+1,0,3.6)}for(let i=0;i<6;i++){box('paint',8+i*3,.5,127.4,2.96,1,1,{c:0x8fa0a8,sharp:1});box('metal',8+i*3,1.03,127.4,3,.06,1.1,{c:0xd0d6da,sharp:1})}solidBox(15.5,127.4,18,1.1,1.07);cyl('metal',9,1.3,127.4,.35,.5,{c:0x8d979c,n:20});cyl('metal',12,1.25,127.4,.28,.4,{c:0x8d979c,n:20});bin(34.8,109);barrel(4,109);box('paint',34.6,1,126.6,1.4,2,1.4,{c:0xd8dde0,sharp:1});solidBox(34.6,126.6,1.4,1.4,2);
 // ---- armory: x 3 to 27, z 18 to 48 ----
 for(const z of[27,33,39])for(const x of[8,18.5])rack(x,z,0,6,{top:3.4,lv:[.32,1.8],full:.55,d:1.3,c:0x5e6a50});table(15,21.4,3,1.1,0,0x5e6a50);for(let i=0;i<5;i++)box('crate',5+i*1.4,.3+(i%2)*.001,19.4,1.2,.6,.8,{c:0x566040,sharp:1,uv:1});solidBox(7.8,19.4,7,.8,.6);crate(25.6,19.6,1.2);crateW(25.6,1.2,19.6,.8,.3,false);lockers(4,44,Math.PI/2,5,3);pallet(13,45,4);
 // ---- laboratory: x 66 to 99, z 18 to 48 ----
 for(let i=0;i<5;i++){const x=70+i*6.2,z=20.4,c=[0x8a5aff,0x3ad0ff,0x8a5aff,0xff5a8a,0x3ad0ff][i];cyl('metal',x,.25,z,1.05,.5,{c:0x59636b,n:26});cyl('metal',x,3.3,z,1.05,.5,{c:0x59636b,n:26});cyl('glow',x,1.75,z,.74,2.5,{c,n:22,glow:.4});for(let k=0;k<6;k++)box('metal',x+Math.cos(k*1.047)*.96,1.75,z+Math.sin(k*1.047)*.96,.06,2.6,.06,{c:0x8d979c,sharp:1});add('cloth',new T.SphereGeometry(.3,14,10).scale(1,1.6,.9),x,1.7,z,{c:0x241c30});add('cloth',new T.SphereGeometry(.2,12,10),x,2.32,z+.08,{c:0x241c30});solidBox(x,z,2,2,3.5)}
 for(const[x,z]of[[72,29],[72,37],[94,29],[94,37],[72,44],[92,44]]){table(x,z,3.4,1.2,0,0xe6ebee);for(let i=0;i<4;i++)cyl('glow',x-1.2+i*.8,.87,z+rr(-.3,.3),.07,.22,{c:pick([0xb06aff,0xff6a8a,0x5ab8ff,0xffd23a]),n:12,glow:.7})}
 {const X=82.5,Z=33;box('metal',X,.05,Z,4.2,.1,4.2,{c:0x59636b,sharp:1});box('metal',X,2.96,Z,4.2,.12,4.2,{c:0x59636b,sharp:1});col(X-2.1,X+2.1,2.9,3.05,Z-2.1,Z+2.1);for(const a of[-2,2])for(const b of[-2,2]){box('metal',X+a,1.5,Z+b,.14,3,.14,{c:0x39434c,sharp:1});solidBox(X+a,Z+b,.14,.14,3)}cyl('metal',X,.5,Z,.5,.9,{c:0x8d979c,n:24});solidBox(X,Z,.9,.9,.95);box('glow',X,2.88,Z,1.4,.03,1.4,{c:0xd8f0ff,sharp:1,glow:1.2})}
 // ---- medbay: x 108 to 135, z 12 to 36 ----
 for(let i=0;i<4;i++){const x=124+i*3,z=14.4;box('metal',x,.5,z,1,.08,2.1,{c:0x9aa4ac,sharp:1});box('cloth',x,.62,z,.94,.16,2,{c:i==2?0x7a2a22:0xd6dcda});box('cloth',x,.74,z-.75,.6,.1,.36,{c:0xf0f0ea});for(const a of[-.44,.44])for(const b of[-.95,.95])box('metal',x+a,.25,z+b,.05,.5,.05,{c:0x59636b,sharp:1});solidBox(x,z,1,2.1,.72)}for(const x of[113,117])table(x,14,2.6,1,0,0xd6dcda);rack(110,17.6,1,4,{d:.8,full:.4,top:2.5,lv:[.4,1.4]});for(const[x,z]of[[128,26],[132,31]])table(x,z,2.6,1.1,0,0xe6ebee);lockers(134.6,21,-Math.PI/2,5,1);bin(121.4,34.6);bench(113,35.2,0,3);
 for(let i=0;i<=4;i++){box('paint',108+i*3,1.6,22,.12,3.2,.14,{c:0x39434c,sharp:1});solidBox(108+i*3,22,.12,.14,3.2)}for(let i=0;i<3;i++){box('paint',120,1.6,12+i*3.33,.14,3.2,.12,{c:0x39434c,sharp:1});solidBox(120,12.05+i*3.33,.14,.12,3.2)}
 // ---- reactor: x 105 to 135, z 48 to 84 ----
 {const X=120,Z=66;cyl('glow',X,4.5,Z,1.5,9,{c:0x2ab8ff,n:30,glow:.75});for(const y of[.3,2.6,4.8,7,8.8]){cyl('metal',X,y,Z,2.1,.5,{c:0x4a545c,n:32});for(let i=0;i<10;i++)cyl('paint',X+Math.cos(i*.628)*2,y,Z+Math.sin(i*.628)*2,.12,.62,{c:0xd9a81c,n:8})}for(let i=0;i<6;i++){const a=i*1.047;box('metal',X+Math.cos(a)*1.95,4.5,Z+Math.sin(a)*1.95,.18,9,.18,{c:0x39434c,sharp:1,ry:-a})}solidBox(X,Z,3.6,3.6,9);
  for(let i=0;i<16;i++){const a=i*Math.PI/8,x=X+Math.cos(a)*4.4,z=Z+Math.sin(a)*4.4;if(i%4==0)continue;box('metal',x,.5,z,.06,1,.06,{c:0xd9a81c,sharp:1});box('metal',x,.98,z,.06,.06,1.74,{c:0xd9a81c,sharp:1,ry:-a});col(x-.35,x+.35,0,1,z-.35,z+.35)}
  spiral(108.9,80,3.4,0);walkway(105,108.6,50,78.2,3.4,[[108.6,50,108.6,78]]);walkway(108.6,132,48,51,3.4,[[108.6,51,132,51]]);
  pipe(132.6,56,.5,0,9,0x2f6a8a);pipe(132.6,60,.5,0,9,0x2f6a8a);pipe(111.5,82.4,.35,0,9,0x8a3a2a);for(const z of[70,75])box('paint',133.6,1.1,z,1.6,2.2,3.4,{c:0x39505e,sharp:1});solidBox(133.6,72.5,1.6,8.6,2.2);table(130.4,81.6,4,1.2,0,0x59646e);for(const q of[-1.2,1.2]){box('paint',130.4+q,1.05,81.9,.8,.5,.07,{c:0x1a1f24,sharp:1});box('glow',130.4+q,1.05,81.86,.7,.42,.01,{c:0x1a5a78,sharp:1,glow:1})}crate(113,57,1.1);barrel(127.4,49.4);barrel(128.3,49.6)}
 // ---- flooded hall: x 108 to 135, z 96 to 126. The floor is under water ----
 function island(x,z,w,d){box('conc',x,-.45,z,w,.96,d,{sharp:1,c:0xaab4b8});col(x-w/2,x+w/2,DEEP,.03,z-d/2,z+d/2);for(const e of[-1,1]){box('paint',x+e*(w/2-.1),.035,z,.2,.012,d,{c:0xd9a81c,sharp:1});box('paint',x,.036,z+e*(d/2-.1),w,.012,.2,{c:0xd9a81c,sharp:1})}}
 island(120,110,3.2,3.2);island(133,110,3,3.4);island(110.4,98.4,2.6,2.6);for(const[x,z]of[[113,101.5],[127,101.5],[113,119.5],[127,119.5]]){box('plast',x,2.2,z,1.3,6.4,1.3,{sharp:1,uv:4.5});col(x-.66,x+.66,-1,5.4,z-.66,z+.66)}for(let i=0;i<5;i++){const x=rr(110,133),z=rr(98,124);if(Math.abs(x-120)>3&&Math.abs(z-109)>2.4)add('crate',new T.BoxGeometry(.9,.5,.9),x,-.32,z,{ry:rr(0,3),rx:.12,c:0x7a6248})}
 // ---- treasury: x 108 to 132, z 135 to 147 ----
 for(const[x,z,ry]of[[112,137,0],[128,137,0],[112,145,0],[128,145,0],[120,145.4,0]])table(x,z,5,1.1,ry,0xb8923a);for(let i=0;i<24;i++)add('metal',new T.CylinderGeometry(.09,.09,.03,14),rr(110,130),.02,rr(138.6,143.6),{c:0xffc83a});box('glow',120,.012,141,20,.01,.08,{c:0xffb02a,sharp:1,glow:.9});for(const x of[109,131])pillar(x,141,1.2,3.6);for(const[x,z,s]of[[114.6,140.6,1.5],[125.6,141.4,1.8],[120,142.6,1.1]]){add('metal',new T.ConeGeometry(s,s*.62,16),x,s*.3,z,{c:0xd89a1c});for(let i=0;i<70;i++){const a=rr(0,6.283),d=s*Math.sqrt(R())*1.05;add('metal',new T.CylinderGeometry(.09,.09,.025,10),x+Math.cos(a)*d,Math.max(.02,(1-d/s)*s*.62+.02),z+Math.sin(a)*d,{c:0xffd24a,rx:rr(-.6,.6),rz:rr(-.6,.6)})}solidBox(x,z,s*1.1,s*1.1,s*.35)}
 // ---- the Deep: two tunnels with rails, a cold room and a nest ----
 for(const x of[151.5,193.5]){for(const s of[-.7,.7])box('metal',x+s,.05,75,.09,.1,124,{c:0x6a5a50,sharp:1});for(let i=0;i<88;i++)box('crate',x,.025,14+i*1.4,2,.05,.24,{c:0x5a4636,sharp:1,uv:1})}
 function cart(x,z){box('metal',x,.75,z,1.3,.8,1.9,{c:0x6d7884});box('rubber',x,1.12,z,1.14,.08,1.74,{c:0x0c0e10,sharp:1});for(const a of[-.62,.62])for(const b of[-.6,.6])cyl('metal',x+a,.24,z+b,.22,.08,{rz:Math.PI/2,c:0x2a2e32,n:18});solidBox(x,z,1.3,1.9,1.16)}cart(151.5,40);cart(193.5,58);cart(193.5,102);
 for(const x of[147.4,198-.4])for(let z=18;z<136;z+=9)tube('rubber',[[x,2.9,z],[x,2.6,z+4.5],[x,2.9,z+9]],.05,{c:0x15181a});for(let z=20;z<134;z+=12)for(const x of[147.2,155.8,189.2,197.8])if(cellAt(x+(x<152||x>189&&x<190?-1:1),z)=='#')box('metal',x,1.7,z,.36,3.4,.4,{c:0x4a4038,sharp:1});crate(155,120,1);barrel(148,70);barrel(197,90);barrel(189.8,30);crate(158,136,.9);
 for(const x of[165.5,171,176.5])for(const z of[32,40,50])rack(x,z,1,5,{d:1.1,top:2.9,lv:[.3,1.6],full:.35,c:0x9fc0cc});for(let i=0;i<9;i++)add('glassy',new T.DodecahedronGeometry(rr(.25,.6)),rr(163,182),.2,rr(28,58),{c:0xb8e4f4,ry:rr(0,3)});
 for(let i=0;i<34;i++){const a=rr(0,6.283),d=rr(4,9.4),x=172.5+Math.cos(a)*d,z=102+Math.sin(a)*d*1.9,h=rr(.35,.9);if(z<82||z>122||x<162.6||x>182.4||Math.abs(x-172.5)<1.6)continue;add('cloth',new T.SphereGeometry(.42*h/.6,16,14).scale(1,1.5,1),x,h*.55,z,{c:0x9a4a34});for(let j=0;j<11;j++){const u=rr(-.5,.9),b=rr(0,6.283),k=.42*h/.6*Math.sqrt(1-u*u);add('glow',new T.SphereGeometry(rr(.03,.075)*h/.6,8,6),x+Math.cos(b)*k*.97,h*.55+u*.63*h/.6,z+Math.sin(b)*k*.97,{c:0xff7a2a,glow:.9})}if(h>.5)solidBox(x,z,.7,.7,h)}
 for(let i=0;i<60;i++)box('crate',rr(163,182),.02,rr(82,122),.7,.03,.05,{c:0xa88a5a,sharp:1,ry:rr(0,3)});for(const[x,z]of[[165,86],[180,92],[165,112],[180,118]])add('conc',new T.ConeGeometry(.9,6.6,7),x,3.3,z,{c:0x8a8076}),solidBox(x,z,1.2,1.2,5);crateW(172.5,0,117,.8,0);
 // ---- lamps: square panels sunk into the ceiling. k: 0 white, 1 warm, 2 red, 3 broken ----
 const lamps=[],tubesL=[[],[],[]],lamp=(x,z,k,p=1.4,y)=>{lamps.push({x,z,k,p});const top=y??topAt(x,z);box('rubber',x,top-.02,z,1.16,.06,.72,{c:0x14181c,sharp:1});if(k<3)for(const o of[-.15,.15])tubesL[k].push([x,top-.055,z+o]);else box('rubber',x,top-.06,z,.94,.02,.5,{c:0x2a3036,sharp:1})};
 const lampGrid=(x0,z0,x1,z1,nx,nz,k,p,y)=>{for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)lamp(x0+(x1-x0)*(i+.5)/nx,z0+(z1-z0)*(j+.5)/nz,typeof k=='function'?k(i,j):k,p*.42,y)};
 lampGrid(51,111,75,129,3,2,1,2.2);lamp(63,99,1,.7);lamp(63,106,0,.7);lamp(43,115.5,2,.6);
 lampGrid(30,60,96,96,5,3,(i,j)=>(i*2+j)%5==3?3:(i+j)%2,3.2,10.4);for(const x of[36,48,58])lamps.push({x,z:63,k:0,p:.5});lamp(27,78,1,.6);
 lampGrid(3,60,24,102,2,4,(i,j)=>(i+j)%3==2?3:1,1.7);lamp(13.5,105,2,.7);lampGrid(3,108,36,129,4,2,(i,j)=>i==2&&j?3:1,2);lampGrid(3,18,27,48,2,3,(i,j)=>i&&j==1?3:0,2);lamp(21,53,2,.8);lamp(31.5,42,0,.7);
 lampGrid(36,36,60,60,3,2,(i,j)=>j?2:0,1.6);lamp(63,42,0,.6);lampGrid(66,18,99,48,3,3,(i,j)=>i==1&&j==2?3:0,2);lamps.push({x:82.5,z:33,k:0,p:1.6});lamp(81,51,2,.8);lamp(81,57,1,.5);lamp(103,27,0,.6);
 lampGrid(108,12,135,36,3,2,(i,j)=>i==2&&!j?3:0,1.9);lamp(123,39,2,.7);lamp(123,45,2,.6);lampGrid(105,48,135,84,3,3,(i,j)=>i==1&&j==1?3:(i+j)%2?1:0,2.2,8.9);for(const[x,z]of[[116,66],[124,66],[120,62],[120,70]])lamps.push({x,z,k:0,p:1});lamp(98.5,72,1,.6);lamp(103,72,2,.6);lamp(120,88,1,.7);
 lamp(90,98,1,.6);lamp(90,106,2,.8);lamp(99,108,0,.6);lampGrid(108,96,135,126,3,3,(i,j)=>(i+j)%2?3:0,1.7);lamp(120,94.5,1,.6);lamp(106.5,108,1,.6);lamp(120,127.5,2,.7);lampGrid(108,135,132,147,3,1,1,2.4);
 for(let i=0;i<9;i++){lamp(151.5,18+i*14,i%3==1?2:1,.7);lamp(193.5,22+i*14,i%3==2?2:1,.7)}for(const x of[164,180]){lamp(x,16.5,1,.6);lamp(x,70.5,2,.7);lamp(x,133.5,1,.6)}lampGrid(162,27,183,60,2,3,0,1.6);lamps.push({x:172.5,z:117,k:1,p:1.6},{x:167,z:95,k:2,p:1.5},{x:178,z:106,k:2,p:1.5},{x:172,z:86,k:2,p:1});
 const tubeMats=[0xc4ecff,0xffb866,0xff3018].map(c=>new T.MeshBasicMaterial({color:c}));
 tubesL.forEach((l,k)=>{const g=new T.BoxGeometry(.92,.02,.22),m=new T.InstancedMesh(g,tubeMats[k],l.length);l.forEach(([x,y,z],i)=>m.setMatrixAt(i,m4.compose(new T.Vector3(x,y,z),q.setFromEuler(eu.set(0,0,0)),new T.Vector3(1,1,1))));m.frustumCulled=false;scene.add(m)});
 // ---- light bake: 8 texels a cell, shadowed by walls ----
 const N=8,W=COLS*N,D=ROWS*N,lamKey='lm'+hash(MAP.join('')+JSON.stringify(lamps));let half=got(lamKey);if(half)half=new Uint16Array(half.buffer.slice(half.byteOffset,half.byteOffset+half.byteLength));else{ const data=new Float32Array(W*D*4),open=new Uint8Array(W*D),blk=Uint8Array.from(MAP.join(''),k=>k=='#'||k=='v'||k=='E'?1:0),block=(c,r)=>c<0||r<0||c>=COLS||r>=ROWS||blk[r*COLS+c];
 for(let y=0;y<D;y++)for(let x=0;x<W;x++)open[y*W+x]=block(x/N|0,y/N|0)?0:1;
 const src=[...lamps.filter(l=>l.k<3).map(l=>({...l,p:l.p||[1.4,1.4,1.2][l.k]}))];
 for(const l of src){const R2=15;for(let y=Math.max(0,(l.z-R2)/C*N|0);y<Math.min(D,(l.z+R2)/C*N);y++)for(let x=Math.max(0,(l.x-R2)/C*N|0);x<Math.min(W,(l.x+R2)/C*N);x++){if(!open[y*W+x])continue;const px=(x+.5)/N*C,pz=(y+.5)/N*C,dx=px-l.x,dz=pz-l.z,d=Math.hypot(dx,dz);if(d>R2)continue;
   let vis=0;for(const j of[-.5,0,.5]){const lx=l.x+(Math.abs(dz)>Math.abs(dx)?j:0),lz=l.z+(Math.abs(dz)>Math.abs(dx)?0:j),n=Math.ceil(d/.35);let ok=1;for(let i=1;i<n;i++)if(block((lx+(px-lx)*i/n)/C|0,(lz+(pz-lz)*i/n)/C|0)){ok=0;break}vis+=ok}
   data[(y*W+x)*4+l.k]+=l.p*(vis/3)*11/(3.4+d*d)*(1-d/R2)}}
 // one soft bounce, then bleed into wall texels so filtering stays clean
 {const t=data.slice();for(let y=2;y<D-2;y++)for(let x=2;x<W-2;x++)if(open[y*W+x])for(let k=0;k<3;k++){let s=0,n=0;for(let j=-6;j<=6;j+=3)for(let i=-6;i<=6;i+=3){const a=(y+j)*W+x+i;if(open[a]){s+=t[a*4+k];n++}}data[(y*W+x)*4+k]=t[(y*W+x)*4+k]*.85+s/n*.22}}
 for(let y=0;y<D;y++)for(let x=0;x<W;x++){let m=9;for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=D||!open[Y*W+X])m=Math.min(m,Math.hypot(i,j))}data[(y*W+x)*4+3]=Math.min(1,Math.max(0,(m-.6)/3))}
 for(let it=0;it<3;it++){const f=[];for(let y=1;y<D-1;y++)for(let x=1;x<W-1;x++)if(!open[y*W+x]){const s=[0,0,0];let n=0;for(const a of[y*W+x-1,y*W+x+1,(y-1)*W+x,(y+1)*W+x])if(open[a]){n++;for(let k=0;k<3;k++)s[k]+=data[a*4+k]}if(n)f.push([y*W+x,s.map(v=>v/n)])}for(const[a,s]of f){open[a]=1;data.set(s,a*4)}}
  half=new Uint16Array(data.length);for(let i=0;i<half.length;i++)half[i]=T.DataUtils.toHalfFloat(data[i]);keepRaw(lamKey,half)}
 const lm=new T.DataTexture(half,W,D,T.RGBAFormat,T.HalfFloatType);lm.magFilter=lm.minFilter=T.LinearFilter;lm.needsUpdate=true;U.lm.value=lm;

 // ---- decals and signs ----
 const splat=(n,sm)=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');for(let i=0;i<n;i++){const a=R()*7,d=Math.pow(R(),2)*115,r=Math.max(1,(1-d/120)*rr(4,30));g.fillStyle=`rgba(${rr(50,85)|0},${rr(3,9)|0},${rr(2,8)|0},${rr(.6,.95)})`;g.beginPath();g.ellipse(128+Math.cos(a)*d,sm?rr(20,236):128+Math.sin(a)*d,r*(sm?.5:1),r*(sm?2:rr(.6,1)),sm?0:a,0,7);g.fill()}if(sm)for(let i=0;i<16;i++){const x=rr(90,166);g.fillRect(x,rr(20,90),rr(1,4),rr(40,150))}return new T.CanvasTexture(c)};
 const bm=[splat(160),splat(90),splat(60,1)].map(t=>{t.colorSpace=T.SRGBColorSpace;return mats.std({map:t,transparent:true,depthWrite:false,roughness:.16,polygonOffset:true,polygonOffsetFactor:-4})});
 const dec=(i,x,y,z,s,ry,wall)=>{const m=new T.Mesh(new T.PlaneGeometry(s,s),bm[i]);m.position.set(x,y,z);wall?m.rotation.y=ry:m.rotation.set(-Math.PI/2,0,ry);m.receiveShadow=true;scene.add(m)};

 const sign=(text,w,h,x,y,z,ry,o={})=>{const c=document.createElement('canvas');c.width=512;c.height=512*h/w|0;const g=c.getContext('2d');g.fillStyle=o.bg||'#d9ddd2';g.fillRect(0,0,512,c.height);g.fillStyle=o.fg||'#1b2a22';g.textAlign='center';g.textBaseline='middle';const L=text.split('\n');g.font=`600 ${o.fs||64}px Saira,Arial,sans-serif`;L.forEach((t,i)=>g.fillText(t,256,c.height*(i+.5)/L.length,490));if(!o.glow){g.globalAlpha=.4;for(let i=0;i<500;i++){g.fillStyle=R()>.6?'#3a2a18':'#0008';g.fillRect(R()*512,R()*c.height,rr(1,6),rr(1,14))}}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(w,h),o.glow?new T.MeshBasicMaterial({map:t}):mats.std({map:t,roughness:.5}));m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);return m};

 // worn paint straight on the concrete
 const stencil=(text,w,h,x,y,z,ry,color='#0a0b0d',fs=300)=>{const c=document.createElement('canvas');c.width=1536;c.height=1536*h/w|0;const g=c.getContext('2d');g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font=`400 ${fs}px "Saira Stencil One",Impact,sans-serif`;g.fillText(text,768,c.height/2,1480);g.globalCompositeOperation='destination-out';for(let i=0;i<900;i++){g.globalAlpha=R();g.beginPath();g.ellipse(R()*1536,R()*c.height,rr(1,9),rr(1,5),R()*3,0,7);g.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(w,h),mats.std({map:t,transparent:true,depthWrite:false,roughness:.9,polygonOffset:true,polygonOffsetFactor:-3}));m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);return m};
 dec(0,44,.01,76,2.4,1);dec(1,90,.01,90,2,2);dec(0,14,.01,88,2.2,4);dec(1,22,.01,112,1.7,1);dec(0,126,.01,30,1.8,3);dec(1,78,.01,41,1.6,2);dec(0,172,.01,45,2.4,2);dec(1,151,.12,110,1.8,2);
 stencil('HANGAR 9',11,2.2,78,7.4,60.06,0,'#c8d0d4');stencil('BARRACKS',5,1.1,13.4,2.7,60.05,0);stencil('MESS',4,1.3,24,2.9,108.05,0);stencil('ARMORY',6,1.4,15,4,18.05,0,'#d8dcc8');stencil('CONTROL',4.4,1,48,2.6,36.05,0);stencil('LAB',4,1.3,82.5,3.6,18.05,0);stencil('MEDBAY',4.4,1,128,2.6,12.05,0,'#7a1a14');stencil('REACTOR',9,2,120,7,48.05,0,'#1a4a66');stencil('DO NOT SWIM',8,1.5,121,3.9,96.05,0,'#7a1a14');stencil('SAFE',2.8,.9,63,3.3,128.95,Math.PI,'#1f7a50');stencil('NO WAY OUT',5,1.2,147.05,2.2,66,Math.PI/2,'#5a0f0a');
 const arrow=(t,x,y,z,ry,c='#26323c')=>sign(t,1.9,.34,x,y,z,ry,{bg:c,fg:'#fff',fs:74});arrow('LAB',76.4,2.1,60.05,0);arrow('CONTROL',48,2.7,60.14,0);arrow('REACTOR',95.95,2.1,67.4,-Math.PI/2);arrow('FLOODED HALL',85,2.1,95.95,Math.PI,'#14506a');arrow('CAMP',58.4,2.1,95.95,Math.PI,'#1f7a50');arrow('BARRACKS',30.05,2.1,73.4,Math.PI/2);arrow('HANGAR',58.8,2.1,111.05,0);arrow('MESS HALL',51.05,2.4,112.7,Math.PI/2);arrow('MEDBAY',98.95,2.1,22.4,-Math.PI/2);arrow('ARMORY',22,2.6,60.05,0);arrow('TREASURY',120,2.75,126.1,0,'#a8730f');arrow('CAMP',9.4,2.1,108.05,0,'#1f7a50');
 // ---- working elevators, joined in pairs ----
 const lifts=[[43,15,'The Deep',1],[50,3,'Reactor',0],[4,19,'The Deep',3],[64,3,'Barracks',2]].map(([c,r,name,to,flip])=>{const x=c*C+1.5,z=r*C+1.5,f=flip?-1:1,F=z+f*1.5,K=z-f*1.5;box('steel',x,H/2,K+f*.05,C,H,.1,{c:0x9aa09c});col(c*C,(c+1)*C,0,H,Math.min(K,K+f*.12),Math.max(K,K+f*.12));for(const e of[-1,1]){box('steel',x+e*1.42,H/2,z,.12,H,C,{c:0x9aa09c});box('steel',x+e*1.2,H/2,F,.6,H,.16,{c:0x777f7a});col(x+e*1.2-.3,x+e*1.2+.3,0,H,F-.08,F+.08);col(x+e*1.42-.06,x+e*1.42+.06,0,H,r*C,F)}box('steel',x,2.8,F,1.9,.8,.16,{c:0x777f7a});box('glow',x,3.1,z,1.4,.02,1.4,{c:0xfff2d8,glow:1.4});sign('TO '+name.toUpperCase(),1.9,.3,x,2.72,F+f*.09,flip?Math.PI:0,{glow:1,bg:'#10181a',fg:'#ffd76a',fs:44});
  const soon=false;if(soon){sign('MINES\nCOMING SOON',1.7,.72,x,1.5,F+f*.075,flip?Math.PI:0,{glow:1,bg:'#1a1206',fg:'#ffc83a',fs:74});for(const y of[.85,2.15])for(let i=0;i<9;i++)box('paint',x-.84+i*.21,y,F+f*.05,.2,.16,.05,{c:i%2?0x14171a:0xe0a81c,sharp:1})}
  const slab=[-1,1].map(s=>{const g=new RoundedBoxGeometry(.92,2.42,.07,1,.01);g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(.2),3));const m=new T.Mesh(g,mats.steel);m.position.set(x+s*.455,1.21,F-f*.02);m.castShadow=m.receiveShadow=true;scene.add(m);return m}),gate=col(x-.95,x+.95,0,2.45,Math.min(F-f*.06,F+f*.04),Math.max(F-f*.06,F+f*.04));let gap=0;return{c,r,x,z,name,to,gate,soon,flip:!!flip,move(open,dt){gap=Math.max(0,Math.min(.75,gap+(open?1:-1)*dt*1.3));gate.off=gap>.5;slab.forEach((m,i)=>m.position.x=x+(i?1:-1)*(.455+gap))}}});
 // ---- merge ----
 mats.oil=mats.std({vertexColors:true,roughness:.07});mats.leaf=mats.std({vertexColors:true,roughness:.6});mats.glassy=mats.std({vertexColors:true,roughness:.1});let tris=0;
 for(const id in parts){const k=id.split('|')[0],g=mergeGeometries(parts[id]);tris+=g.attributes.position.count/3;const m=new T.Mesh(g,mats[k]);m.castShadow=!['floor','ceil','glow'].includes(k);m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m)}
 {const m=new T.Mesh(mergeGeometries(shades),shadeMat);m.renderOrder=1;scene.add(m)}

 const fc=document.createElement('canvas');fc.width=750;fc.height=600;const ft=new T.CanvasTexture(fc);ft.colorSpace=T.SRGBColorSpace;{const m=new T.Mesh(new T.PlaneGeometry(3,2.4),new T.MeshBasicMaterial({map:ft}));m.position.set(74.93,1.7,115.6);m.rotation.y=-Math.PI/2;scene.add(m)}
 const all=[];scene.children.slice(first).forEach(o=>{if(o.isInstancedMesh||!o.geometry&&!o.isGroup)return;let x=o.position.x,z=o.position.z;if(o.isMesh&&x==0&&z==0){o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;if(b.max.x-b.min.x>90)return;x=(b.min.x+b.max.x)/2;z=(b.min.z+b.max.z)/2}all.push([o,zoneAt(x,z),x,z])});

 const api={feed:{canvas:fc,tex:ft},near,col,mid,tris,lifts,sign,topAt,
  cull(e){const q=zoneAt(e.x,e.z);for(const[o,k,x,z]of all)o.visible=k==q&&!o.userData.hid&&Math.hypot(x-e.x,z-e.z)<74;return q},
  update(t,U){const g=U.g.value,v=[g.x,g.y,g.z];tubeMats.forEach((m,k)=>m.color.setHex([0xc4ecff,0xffb866,0xff3018][k]).multiplyScalar(.05+v[k]*1.6))}};
 api.keep=q=>{let n=0;for(const[o,k]of all)if(k!=q&&o.isMesh&&o.geometry.attributes.position.count>300){o.geometry.dispose();n++}return n};
 return api}
