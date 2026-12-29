// Baboon Bunker map. Built with the same tools as Lobby, locker room, Sector 1, two warehouses, a dark aisle and a loading bay, plus the mines, BTM lobby, sandbox and staff room.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {U} from './materials.js';
import {got,keepRaw} from './pack.js';
export const C=3,H=3.2;
export const COLS=68,ROWS=50,SAFE='BYy';
export const ROOMS={B:'The Den (safe)',Y:'Staff room',y:'Staff room',O:'Hallway',X:'The Shaft',F:'Cafeteria',W:'Storage',L:'Laboratory',G:'Generator room',M:'Offices',K:'Cage room',U:'Vault',h:'Hidden room',v:'Vent',n:'Sewers',N:'Pump room'};
const mid0=0;export const ZONES=[{id:'main',x0:0,y0:0,x1:46,y1:50,w:'plast',f:'tileK',c:'roofK'},{id:'sewer',x0:47,y0:0,x1:68,y1:50,w:'brick',f:'conc',c:'brick'}];
const SKIN={Y:['plast','tileK','plast'],y:['plast','tileK','plast'],B:['wallC','lino','gridK'],F:['wallT','lino','gridK'],L:['wallT','tileK','gridK'],M:['wallC','lino','gridK'],O:['wallC','lino','gridK'],X:['plast','conc','roofK'],W:['plast','conc','roofK'],G:['plast','conc','roofK'],K:['wallT','conc','gridK'],U:['plast','tileK','roofK'],h:['wallC','conc','roofK'],v:['conc','conc','conc'],N:['brick','conc','brick']};
// how tall each room is
const HT={Y:4,y:2.7,B:4,O:3,X:14,F:4.2,W:7,L:4.2,G:5.4,M:3.2,K:4.4,U:3.4,h:3,v:1.05,n:3.6,N:5.6},hOf=k=>HT[k]||H;
const g0=Array.from({length:ROWS},()=>Array(COLS).fill('#')),put=(c,r,k)=>g0[r][c]=k,fill=(a,b,c,d,k)=>{for(let y=b;y<=d;y++)for(let x=a;x<=c;x++)g0[y][x]=k};
fill(17,37,24,42,'B');fill(10,41,15,43,'Y');put(16,42,'y');fill(20,32,21,36,'O');fill(14,16,27,31,'X');fill(2,18,11,27,'F');fill(12,22,13,23,'O');fill(30,16,42,29,'W');fill(28,20,29,21,'O');fill(28,27,29,27,'O');
fill(12,5,22,12,'L');fill(18,13,19,15,'O');fill(26,4,36,12,'G');fill(23,8,25,9,'O');fill(33,13,34,15,'O');fill(3,31,12,39,'M');fill(6,28,7,30,'O');fill(13,31,13,31,'O');fill(28,33,41,41,'K');fill(36,30,37,32,'O');fill(25,39,27,40,'O');
fill(39,5,43,9,'U');fill(37,7,38,7,'O');fill(3,10,6,13,'h');fill(8,10,8,17,'v');fill(7,12,7,12,'v');fill(9,10,11,10,'v');
// a long vent from the offices, under the Den, to the cages
fill(8,40,8,45,'v');fill(9,45,33,45,'v');fill(33,42,33,44,'v');
put(24,15,'E');put(41,15,'E');put(38,42,'E');
// the sewers
fill(50,5,52,40,'n');fill(53,38,64,40,'n');fill(62,8,64,37,'n');fill(53,8,61,10,'n');fill(53,22,61,24,'n');fill(56,11,58,15,'n');fill(56,30,60,34,'N');fill(57,35,58,37,'n');put(51,4,'E');
export const MAP=g0.map(r=>r.join(''));
export const at2=(c,r)=>MAP[r]?.[c]??'#';
export const zoneAt=(x,z)=>{const c=x/C,r=z/C;return ZONES.findIndex(q=>c>=q.x0&&c<q.x1&&r>=q.y0&&r<q.y1)};
const at=(c,r)=>MAP[r]?.[c]??'#';export const cellAt=(x,z)=>at(Math.floor(x/C),Math.floor(z/C));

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
  if(k=='#'){if([[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>at(c+a,r+b)!='#'))col(c*C,c*C+C,0,16,r*C,r*C+C);continue}
  const Q=SKIN[at(c,r)]||[Z.w,Z.f,Z.c],h=hOf(k),su=Q[0]=='plast'||Q[0]=='wallC'?4.5:3;quad(Q[1],C,C,x,0,z,{rx:-Math.PI/2});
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
 // ---- the Den: x 51 to 75, z 111 to 129 ----
 for(const[x,z,ry]of[[56,127.6,0],[69,127.6,0]])bench(x,z,ry,3);box('cloth',63,.012,120,7,.02,5,{c:0x7a2c22,sharp:1});box('cloth',63,.014,120,6.4,.02,4.4,{c:0xc79a4a,sharp:1});
 {const X=63,Z=120;box('cloth',X,.3,Z-3.4,4.6,.5,1,{c:0x3b5a34});box('cloth',X,.72,Z-3.85,4.6,.7,.3,{c:0x324c2c});for(const s of[-1,1])box('cloth',X+s*2.2,.5,Z-3.4,.35,.6,1,{c:0x324c2c});solidBox(X,Z-3.5,4.7,1.1,.6);box('crate',X,.2,Z-.6,1.5,.34,1,{c:0xb08452,sharp:1,uv:1});solidBox(X,Z-.6,1.5,1,.4)}
 crate(74.2,128.2,1);crateW(74.2,1,128.2,.7,.3,false);
 // ---- staff room: x 30 to 48, z 123 to 132 ----
 // the table itself is drawn in staffroom.js, this is only what you bump into
 const staffTable=(X,Z)=>{for(const s of[-1,1])solidBox(X,Z+s*1.35,3.8,.46,.47);solidBox(X,Z,4,1.35,.84)};
 staffTable(39,127.5);
 // ---- the Shaft: x 42 to 84, z 48 to 96. A giant pipe in the middle with a ramp winding up it ----
 {const X=63,Z=72,R0=1.7;pipe(X,Z,R0,0,14);for(let i=0;i<8;i++){const a=i*Math.PI/4;}col(X-1.5,X+1.5,0,14,Z-1.5,Z+1.5);col(X-1.72,X+1.72,0,14,Z-.7,Z+.7);col(X-.7,X+.7,0,14,Z-1.72,Z+1.72);shade(X,Z,4,4);
  const ST=132,TOP=9.9,W=1.5,rm=R0+W/2+.05;for(let i=0;i<ST;i++){const a=i/ST*Math.PI*2*3+Math.PI/2,y=.12+i/ST*(TOP-.12),x=X+Math.cos(a)*rm,z=Z+Math.sin(a)*rm;box('metal',x,y-.05,z,W,.1,.46,{ry:-a,c:i%4?0x8f9cac:0xd9a81c,sharp:1});col(x-Math.abs(Math.cos(a))*W/2-.2*Math.abs(Math.sin(a))-.04,x+Math.abs(Math.cos(a))*W/2+.2*Math.abs(Math.sin(a))+.04,y-.22,y,z-Math.abs(Math.sin(a))*W/2-.2*Math.abs(Math.cos(a))-.04,z+Math.abs(Math.sin(a))*W/2+.2*Math.abs(Math.cos(a))+.04);if(i%6==0){const q=R0+W;cyl('metal',X+Math.cos(a)*q,y+.45,Z+Math.sin(a)*q,.025,.9,{c:0xd9a81c,n:6})}}
  // where to step on
  box('metal',66.6,.75,75.36,.07,1.5,.04,{c:0x59626a,sharp:1});box('metal',66.6,1.5,75.37,2,.42,.04,{c:0x59626a,sharp:1});solidBox(66.6,75.36,.2,.2,1.7);
  {const x=X+1.3,z=Z+2.6;box('metal',X+.55,.04,Z+2.5,1.3,.08,1.5,{c:0xd9a81c,sharp:1});col(X-.1,X+1.2,0,.08,Z+1.75,Z+3.25)}
  // four floors of walkway round the walls, each with a bridge to the pipe
  const D=2.4,x0=42,x1=84,z0=48,z1=96;[[3.4,1],[6.6,0],[9.8,1]].forEach(([y,ns],i)=>{const b=[[x0,x1,z0,z0+D],[x0,x1,z1-D,z1],[x0,x0+D,z0+D,z1-D],[x1-D,x1,z0+D,z1-D]];b.forEach((q,k)=>{const r=k<2?(k?[x0+D,z1-D,x1-D,z1-D]:[x0+D,z0+D,x1-D,z0+D]):k==2?[x0+D,z0+D,x0+D,z1-D]:[x1-D,z0+D,x1-D,z1-D];const rails=k==1?[[r[0],r[1],X-1.1,r[3]],[X+1.1,r[1],r[2],r[3]]]:[r];walkway(...q,y,rails)});
   walkway(X-1.1,X+1.1,Z+3.1,z1-D,y,[[X-1.1,Z+3.4,X-1.1,z1-D],[X+1.1,Z+3.4,X+1.1,z1-D]]);
   for(const[a,c]of[[x0+D,z0+D],[x1-D,z0+D],[x0+D,z1-D],[x1-D,z1-D]])if(!i){box('metal',a,4.9,c,.3,9.8,.3,{c:0x6d7884,sharp:1});solidBox(a,c,.3,.3,9.8)}});
  for(const[a,c]of[[47,53],[79,53],[47,91],[79,91]])rack(a,c,0,4.8,{full:.7});for(const[a,c]of[[53,64],[73,80],[52,82],[74,62]])crate(a,c,rr(.9,1.3));barrel(45.6,70);barrel(45.6,71);pallet(80,75,3);forklift(55,88,1.2);
  for(const[a,c,h]of[[44,50.4,14],[82,50.4,14],[82,93.6,14]])pipe(a,c,.28,0,h,0x5c7f86);for(let i=0;i<4;i++)box('glow',42.06,1.4+i*3.3,72,.05,.3,6,{c:0xffb020,sharp:1,glow:.9})}
 // ---- cafeteria: x 6 to 36, z 54 to 84 ----
 for(const x of[12,20,28])for(const z of[64,71,78]){table(x,z,3.2,1.1);bench(x,z-1,0,3);bench(x,z+1,0,3)}
 {for(let i=0;i<5;i++){box('paint',10+i*3,.5,56.2,2.96,1,1,{c:0x9fb0b4,sharp:1});box('metal',10+i*3,1.03,56.2,3,.06,1.1,{c:0xd0d6da,sharp:1})}solidBox(16,56.2,15,1.1,1.07);box('metal',16,2.2,56.5,15,.08,.6,{c:0xc0c6ca,sharp:1});for(let i=0;i<6;i++)box('glow',9.4+i*2.6,2.13,56.4,1.2,.03,.1,{c:0xffd08a,sharp:1,glow:1.1});rack(33.6,59,1,4,{d:.9,full:.2,top:2.6,lv:[.5,1.5]});bin(34.8,82.6);bin(7,82.6)}
 // ---- storage: x 90 to 129, z 48 to 90. Tall racks you can climb ----
 for(const x of[97,106,115,124])for(const z of[54,59.4,69,74.4,83.4])rack(x,z,0,6,{top:4.6,lv:[.32,1.9,3.3],full:.6,d:1.5});spiral(93.4,86.6,3.1,0);walkway(91,95.6,75,84.8,3.1,[[95.6,75,95.6,84.8],[91,75,95.6,75]]);
 crate(127.6,88,1.2);crateW(127.6,1.2,88,.8,.3,false);pallet(120,64,4);forklift(109,64,.4);barrel(91.2,50);
 // ---- laboratory: x 36 to 69, z 15 to 39 ----
 for(let i=0;i<4;i++){const x=41+i*7.6,z=18.6,c=[0x46ff7a,0x46ff7a,0xffb52a,0x46ff7a][i];cyl('metal',x,.25,z,1.05,.5,{c:0x59636b,n:26});cyl('metal',x,3.1,z,1.05,.4,{c:0x59636b,n:26});cyl('glow',x,1.7,z,.74,2.36,{c,n:22,glow:.42});for(let k=0;k<6;k++)box('metal',x+Math.cos(k*1.047)*.96,1.7,z+Math.sin(k*1.047)*.96,.06,2.5,.06,{c:0x8d979c,sharp:1});add('cloth',new T.SphereGeometry(.34,14,10).scale(1,1.5,.9),x,1.75,z,{c:0x2a3a22});solidBox(x,z,2,2,3.4)}
 for(const[x,z]of[[44,28],[53,28],[62,28],[44,34],[62,34]]){table(x,z,3.4,1.2,0,0xe6ebee);for(let i=0;i<4;i++){const q=x-1.2+i*.8;cyl('glassy',q,.86,z+rr(-.3,.3),.07,.22,{c:pick([0x62ffa0,0xff6a5a,0x5ab8ff,0xffd23a]),n:12})}}lockers(36.4,24,Math.PI/2,6,2);
 // ---- generator room: x 78 to 111, z 12 to 39 ----
 for(const x of[86,96,105]){box('paint',x,1.1,20,4.4,2,2.4,{c:0xc88a18,sharp:1});box('metal',x,2.25,20,4.6,.16,2.6,{c:0x33393c,sharp:1});for(let i=0;i<7;i++)box('rubber',x-1.7+i*.56,1.15,21.22,.3,1.3,.06,{c:0x14181a,sharp:1});cyl('metal',x-1.4,3.6,20,.22,2.7,{c:0x8a949c,n:14});box('glow',x+1.7,1.7,21.23,.3,.16,.04,{c:0x35ff6a,sharp:1,glow:1.4});solidBox(x,20,4.5,2.5,2.35)}pipe(80,14,.4,0,5.4,0x8a3a2a);pipe(109,37,.4,0,5.4,0x8a3a2a);crate(82,36.6,1);barrel(100,37.6);barrel(101,37.4);bin(108,14);
 // ---- offices: x 9 to 39, z 93 to 120 ----
 for(const[x,z]of[[15,98],[24,98],[33,98],[15,107],[24,107],[33,107]]){table(x,z,2.6,1.1,0,0xa8794a);box('paint',x,.98,z-.1,.62,.42,.06,{c:0x22272b,sharp:1});box('glow',x,.98,z-.066,.54,.34,.01,{c:0x1a4f38,sharp:1,glow:1});box('paint',x,.76,z+.28,.5,.03,.18,{c:0xd4d0c0,sharp:1});box('cloth',x-1.7,.75,z,.06,1.5,2.4,{c:0x55707a,sharp:1});solidBox(x-1.7,z,.1,2.4,1.5)}rack(10,114,1,4,{d:.9,full:.3,top:2.4,lv:[.4,1.3]});bench(33,118.8,0,3);bin(37.6,118.6);
 // ---- cage room: x 84 to 126, z 99 to 126 ----
 for(const[x,z]of[[90,103],[97,103],[104,103],[96,121],[103,121],[118,121]]){for(let i=0;i<=10;i++)for(const e of[-1,1]){if(!(e==1&&z<110&&i>3&&i<7)&&!(e==-1&&z>110&&i>3&&i<7))box('metal',x-2+i*.4,1.3,z+e*1.8,.04,2.6,.04,{c:0x9aa4ac,sharp:1});box('metal',x+e*2,1.3,z-1.8+i*.36,.04,2.6,.04,{c:0x9aa4ac,sharp:1})}box('metal',x,2.62,z,4.1,.06,3.7,{c:0x6d7884,sharp:1});col(x-2.05,x-1.95,0,2.65,z-1.8,z+1.8);col(x+1.95,x+2.05,0,2.65,z-1.8,z+1.8);const f=z<110?1:-1;col(x-2,x+2,0,2.65,z-f*1.85,z-f*1.75);for(const s of[-1,1])col(x+s*1.3-.7,x+s*1.3+.7,0,2.65,z+f*1.75,z+f*1.85);col(x-2,x+2,2.55,2.65,z-1.85,z+1.85);for(let i=0;i<9;i++)box('crate',x+rr(-1.5,1.5),.03,z+rr(-1.2,1.2),.5,.03,.05,{c:0xd8b45a,sharp:1,ry:rr(0,3)})}pallet(123,102,4);crate(86,112,1);
 // ---- vault: x 117 to 132, z 15 to 30 ----
 for(const[x,z,ry]of[[125,17,0],[125,28,0],[130.6,22.5,1]])table(x,z,6,1.1,ry,0xd8b24a);box('glow',124.5,.012,22.5,8,.01,.06,{c:0xffd23a,sharp:1,glow:.9});
 // the hidden room at the end of the vent
 crate(10.4,31.6,.8);bench(15,40.6,0,2.4);box('cloth',14,.012,36,3.4,.02,2.6,{c:0x2c4a7a,sharp:1});
 // ---- sewers: a green river down the middle, stone paths on both sides ----
 {const goo=(x0,x1,z0,z1)=>{box('glow',(x0+x1)/2,.02,(z0+z1)/2,x1-x0,.03,z1-z0,{c:0x3f9a1c,sharp:1,glow:.62});for(const e of[-1,1]){const lx=x1-x0>z1-z0;lx?box('conc',(x0+x1)/2,.05,(e<0?z0:z1)+e*.09,x1-x0+.3,.1,.2,{c:0x8a8f86,sharp:1}):box('conc',(e<0?x0:x1)+e*.09,.05,(z0+z1)/2,.2,.1,z1-z0+.3,{c:0x8a8f86,sharp:1})}for(let i=0;i<(x1-x0)*(z1-z0)*.35;i++)add('glow',new T.SphereGeometry(rr(.05,.16),8,6),rr(x0+.2,x1-.2),.03,rr(z0+.2,z1-.2),{c:0x7ad838,glow:.8})};
  goo(153.4,155.6,19,120.6);goo(155.6,192.4,116.4,118.6);goo(189.4,191.6,24,116.4);goo(155.6,189.4,27.4,29.6);goo(155.6,189.4,69.4,71.6);
  for(let i=0;i<9;i++)for(const x of[150.02,158.98]){const z=22+i*11;if(cellAt(x+(x<154?-1:1),z)=='#')add('paint',new T.TorusGeometry(.62,.1,8,24),x,1.5,z,{ry:Math.PI/2,c:0x59636b})}for(const[x,z]of[[186.6,50],[186.6,90],[194.6,60]])barrel(x,z);
  for(let z=18;z<118;z+=8)pipe(150.35,z,.07,0,3.6,0x6a7a4a);pipe(174,97,1.1,0,5.6,0x4a6a3a);solidBox(174,97,2.1,2.1,5.6);crate(178.6,91.4,1);crate(169.4,102.4,.9)}
 // ---- lamps: square panels sunk into the ceiling. k: 0 white, 1 warm, 2 red, 3 broken ----
 const lamps=[],tubesL=[[],[],[]],lamp=(x,z,k,p=1.4,y)=>{lamps.push({x,z,k,p});const top=y??topAt(x,z);box('rubber',x,top-.02,z,1.16,.06,.72,{c:0x14181c,sharp:1});if(k<3)for(const o of[-.15,.15])tubesL[k].push([x,top-.055,z+o]);else box('rubber',x,top-.06,z,.94,.02,.5,{c:0x2a3036,sharp:1})};
 const lampGrid=(x0,z0,x1,z1,nx,nz,k,p,y)=>{for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)lamp(x0+(x1-x0)*(i+.5)/nx,z0+(z1-z0)*(j+.5)/nz,typeof k=='function'?k(i,j):k,p*.42,y)};
 lamp(39,127.5,0,1.05);for(const x of[33,45])lamps.push({x,z:127.5,k:0,p:.36});lampGrid(51,111,75,129,3,2,1,2.6);lamp(63,99,0,.8);lamp(63,106,1,.8);
 lampGrid(42,48,84,96,4,4,(i,j)=>(i*3+j)%7==5?3:0,3.4,13.9);for(const[x,z]of[[52,60],[74,60],[52,84],[74,84]])lamps.push({x,z,k:1,p:1.2});
 lampGrid(6,54,36,84,4,3,(i,j)=>(i+j)%5==4?3:1,2.4);lamp(39,69,0,.9);lampGrid(90,48,129,90,4,3,(i,j)=>(i*2+j)%5==3?3:0,2.6);lamp(87,63,0,.8);lamp(87,82.5,2,.8);
 lampGrid(36,15,69,39,4,3,0,2);lamps.push({x:48,z:19,k:0,p:.6});lamp(57,43,2,.9);lampGrid(78,12,111,39,3,3,(i,j)=>j==1?2:1,2);lamp(73.5,27,0,.7);lamp(102,43.5,0,.7);
 lampGrid(9,93,39,120,4,3,(i,j)=>(i+j*2)%5==1?3:0,2);lamp(21,88.5,1,.8);lamp(40.5,94.5,0,.5);lampGrid(84,99,126,126,4,3,(i,j)=>(i+j)%3==1?2:0,1.9);lamp(111,94,0,.7);lamp(79.5,120,1,.8);lampGrid(117,15,132,30,2,2,1,2);lamp(114,22.5,2,.6);lamp(13,35,1,.5);
 for(let z=22;z<120;z+=13){lamp(151.2,z,z%2?0:1,.62);lamp(194,z+4,1,.62)}for(const x of[163,176]){lamp(x,25.4,0,.6);lamp(x,68,1,.6);lamp(x,114.8,1,.6)}lamp(172.5,39,2,.8);lampGrid(168,90,183,105,2,2,0,1.7);
 const tubeMats=[0xe8f4ff,0xfff0cc,0xff3018].map(c=>new T.MeshBasicMaterial({color:c}));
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
 dec(0,52,.01,77,2.4,1);dec(1,100,.01,64,2,2);dec(0,111,.01,112,2.6,4);dec(1,22,.01,112,1.7,1);dec(0,57,.01,31,1.8,3);dec(1,163,.05,25.6,1.5,2);
 stencil('THE SHAFT',7,1.4,74.5,2.1,95.94,Math.PI);stencil('4',2.4,2.4,42.05,11.3,60,Math.PI/2);stencil('3',2.4,2.4,42.05,8.1,60,Math.PI/2);stencil('2',2.4,2.4,42.05,4.9,60,Math.PI/2);stencil('STORAGE',7,1.4,109.5,5.7,48.05,0);stencil('CAFETERIA',7,1.3,21,3.3,54.05,0);stencil('LAB',4,1.4,52,3.55,15.04,0);stencil('CAGES',5,1.2,105,3.5,99.05,0,'#5a0f0a');stencil('POWER',4.4,1.2,94.5,4.4,12.05,0,'#5a4a0a');stencil('VAULT',2.6,.7,116.96,2.7,22.5,-Math.PI/2);stencil('SAFE',2.8,.9,63,3.2,128.95,Math.PI,'#1f7a50');
 const arrow=(t,x,y,z,ry,c='#12325a')=>sign(t,1.9,.34,x,y,z,ry,{bg:c,fg:'#fff',fs:74});arrow('SHAFT',58.8,2.1,111.05,0);arrow('CAGES',74.95,2.1,124.3,-Math.PI/2);arrow('CAFETERIA',42.05,2.1,73.3,Math.PI/2);arrow('STORAGE',83.95,2.1,67.3,-Math.PI/2);arrow('LAB',52.6,2.1,48.06,0);arrow('OFFICES',42.05,2.1,91.7,Math.PI/2);arrow('THE DEN',58.6,2.1,95.95,Math.PI,'#1f7a50');arrow('POWER',68.95,2.1,31.3,-Math.PI/2);arrow('CLIMB UP',66.6,1.5,75.4,0,'#a8730f');arrow('VENT',25.5,1.35,54.06,0,'#6a5a18');
 // ---- working elevators, joined in pairs ----
 const lifts=[[24,15,'Sewers',1],[51,4,'The Shaft',0],[41,15,'Cage room',3],[38,42,'Storage',2,1]].map(([c,r,name,to,flip])=>{const x=c*C+1.5,z=r*C+1.5,f=flip?-1:1,F=z+f*1.5,K=z-f*1.5;box('steel',x,H/2,K+f*.05,C,H,.1,{c:0x9aa09c});col(c*C,(c+1)*C,0,H,Math.min(K,K+f*.12),Math.max(K,K+f*.12));for(const e of[-1,1]){box('steel',x+e*1.42,H/2,z,.12,H,C,{c:0x9aa09c});box('steel',x+e*1.2,H/2,F,.6,H,.16,{c:0x777f7a});col(x+e*1.2-.3,x+e*1.2+.3,0,H,F-.08,F+.08);col(x+e*1.42-.06,x+e*1.42+.06,0,H,r*C,F)}box('steel',x,2.8,F,1.9,.8,.16,{c:0x777f7a});box('glow',x,3.1,z,1.4,.02,1.4,{c:0xfff2d8,glow:1.4});sign('TO '+name.toUpperCase(),1.9,.3,x,2.72,F+f*.09,flip?Math.PI:0,{glow:1,bg:'#10181a',fg:'#ffd76a',fs:44});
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
  update(t,U){const g=U.g.value,v=[g.x,g.y,g.z];tubeMats.forEach((m,k)=>m.color.setHex([0xe8f4ff,0xfff0cc,0xff3018][k]).multiplyScalar(.05+v[k]*1.6))}};
 api.keep=q=>{let n=0;for(const[o,k]of all)if(k!=q&&o.isMesh&&o.geometry.attributes.position.count>300){o.geometry.dispose();n++}return n};
 return api}
