// Map: a storage facility. Lobby, locker room, Sector 1, two warehouses, a dark aisle and a loading bay, plus the mines, BTM lobby, sandbox and staff room.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {U} from './materials.js';
import {got,keepRaw} from './pack.js';
export const C=3,H=3.2;
export const COLS=100,ROWS=110,SAFE='BQtPAYJVhus';
export const ROOMS={B:'Lobby',Q:'Locker room',t:'Locker room',X:'Sector 1',R:'Checkpoint',W:'Warehouse',K:'Shelf room',a:'Dark aisle',L:'Loading bay',O:'Hallway',Y:'Staff room',s:'Sandbox',u:'Level 40 entrance',n:'Level 40 mines',o:'The nest',J:'BTM lobby',V:'Mine entrance',q:'Mines',i:'Diamond mine',r:'Ruby mine',h:'Staff entrance'};
const gone={id:'gone',x0:-9,y0:-9,x1:-8,y1:-8,w:'plast',f:'tileK',c:'roofK'};
export const ZONES=[{id:'main',x0:0,y0:0,x1:76,y1:33,w:'plast',f:'tileK',c:'roofK'},gone,gone,{id:'btm',x0:64,y0:34,x1:80,y1:46,w:'plast',f:'tileK',c:'roofK'},gone,gone,gone,{id:'mine',x0:77,y0:0,x1:100,y1:16,w:'rock',f:'rock',c:'rock'},{id:'deep',x0:77,y0:16,x1:100,y1:33,w:'rock2',f:'rock2',c:'rock2'},{id:'staff',x0:81,y0:34,x1:96,y1:46,w:'plast',f:'tileK',c:'gridK'},{id:'sand',x0:64,y0:47,x1:98,y1:56,w:'wallN',f:'floorN',c:'gridK'},{id:'forty',x0:0,y0:86,x1:48,y1:109,w:'rock3',f:'rock3',c:'rock3'}];
const SKIN={Q:['plast','tileK','gridK'],K:['plast','tileK','gridK'],B:['plast','tileK','roofK']};
// how tall each room is
const HT={B:4.6,X:7.2,R:3.7,W:7.6,K:4.8,a:4.3,L:5.4,Q:3.6,t:2.35,O:3,P:4.6,Y:3.4},hOf=k=>HT[k]||H;
const g0=Array.from({length:ROWS},()=>Array(COLS).fill('#')),put=(c,r,k)=>g0[r][c]=k,fill=(a,b,c,d,k)=>{for(let y=b;y<=d;y++)for(let x=a;x<=c;x++)g0[y][x]=k};
fill(10,20,21,27,'B');fill(22,23,24,23,'t');fill(25,20,34,27,'Q');put(20,19,'E');put(9,25,'A');fill(6,24,8,26,'h');put(7,27,'E');
fill(13,19,14,19,'P');fill(7,9,18,18,'X');fill(9,8,10,8,'O');put(14,8,'O');fill(9,6,15,7,'R');fill(16,6,19,6,'O');
fill(20,2,39,12,'W');put(40,6,'O');fill(41,2,54,12,'K');fill(30,13,30,14,'O');fill(24,15,39,18,'a');fill(40,16,46,16,'O');fill(46,13,46,15,'O');put(55,7,'O');fill(56,3,63,11,'L');
fill(83,36,92,43,'Y');fill(65,48,96,54,'s');put(87,35,'E');fill(65,35,78,44,'J');
fill(80,3,86,6,'V');put(82,2,'E');put(85,2,'E');put(80,17,'E');put(82,17,'E');
const cave=(x0,y0,x1,y1,k,seed)=>{let q=seed;const n=()=>(q=q*16807%2147483647)/2147483647;fill(x0,y0,x1,y1,k);for(let y=y0+1;y<y1;y++)for(let x=x0+1;x<x1;x++)if(n()<.2)put(x,y,'#')};
cave(88,1,98,14,'q',7);cave(79,8,87,14,'q',11);fill(87,4,88,5,'q');fill(82,7,83,8,'q');cave(79,18,87,31,'i',23);fill(79,18,82,20,'i');cave(90,18,98,31,'r',31);put(88,24,'D');put(89,24,'r');fill(86,24,87,24,'i');fill(90,24,91,24,'r');
{const seen=new Set(),L=[[82,4],[80,18]];L.forEach(p=>seen.add(p+''));for(const[x,y]of L)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=g0[y+b]?.[x+a],i=[x+a,y+b]+'';if('VqirD'.includes(k)&&!seen.has(i)){seen.add(i);L.push([x+a,y+b])}}for(let y=0;y<33;y++)for(let x=77;x<100;x++)if('qir'.includes(g0[y][x])&&!seen.has([x,y]+''))put(x,y,'#')}
// ---- level 40: a safe entrance hall, tunnels full of the best ores, and the nest at the far end ----
{let q=53;const n=()=>(q=q*16807%2147483647)/2147483647;fill(13,88,46,107,'n');for(let y=89;y<107;y++)for(let x=14;x<46;x++)if(n()<.24)put(x,y,'#');fill(33,97,44,105,'o');fill(2,88,9,94,'u');put(5,87,'E');put(10,91,'u');put(11,91,'u');put(12,91,'D');fill(13,90,15,92,'n');
 const ok=new Set(['13,91']),l=[[13,91]];for(const[x,y]of l)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=g0[y+b]?.[x+a],i=[x+a,y+b]+'';if((k=='n'||k=='o')&&!ok.has(i)){ok.add(i);l.push([x+a,y+b])}}for(let y=86;y<109;y++)for(let x=12;x<48;x++)if(g0[y][x]=='n'&&!ok.has([x,y]+''))put(x,y,'#')}
export const MAP=g0.map(r=>r.join(''));
export const zoneAt=(x,z)=>{const c=x/C,r=z/C;return ZONES.findIndex(q=>c>=q.x0&&c<q.x1&&r>=q.y0&&r<q.y1)};
const at=(c,r)=>MAP[r]?.[c]??'#';export const cellAt=(x,z)=>at(Math.floor(x/C),Math.floor(z/C));
// the big warehouse has a pitched roof
const WZ0=2*C,WZ1=13*C,roofW=z=>5.3+2.3*(1-Math.abs(z-(WZ0+WZ1)/2)/((WZ1-WZ0)/2));
export const topAt=(x,z)=>{const k=cellAt(x,z);return k=='W'?roofW(z):hOf(k)};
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
  if(k=='#'){if([[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>at(c+a,r+b)!='#'))col(c*C,c*C+C,0,9,r*C,r*C+C);continue}
  const Q=SKIN[at(c,r)]||[Z.w,Z.f,Z.c],h=hOf(k),su=Q[0]=='plast'?4.5:3;quad(Q[1],C,C,x,0,z,{rx:-Math.PI/2});
  if(k=='W'){const y0=roofW(r*C),y1=roofW(r*C+C),a=Math.atan2(y1-y0,C);quad(Q[2],C,Math.hypot(C,y1-y0),x,(y0+y1)/2,z,{rx:Math.PI/2-a})}else quad(Q[2],C,C,x,h,z,{rx:Math.PI/2,uv:Q[2]=='gridK'?3:4});
  if(ROOMS[k]){const m=mid[k]??={x:0,z:0,n:0};m.x+=x;m.z+=z;m.n++}
  let tall=false;for(const[a,b,ry]of[[1,0,-Math.PI/2],[-1,0,Math.PI/2],[0,1,Math.PI],[0,-1,0]]){const n=at(c+a,r+b);if(n=='#')quad(Q[0],C,h,x+a*C/2,h/2,z+b*C/2,{ry,uv:su});else{const hn=n=='A'||n=='D'?H:hOf(n);if(hn<h-.01)quad(Q[0],C,h-hn,x+a*C/2,(h+hn)/2,z+b*C/2,{ry,uv:su});if(hn>h)tall=true}}
  if(tall)col(c*C,c*C+C,h,9,r*C,r*C+C);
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
 // ---- lobby: x 30 to 66, z 60 to 84 ----
 for(const[x,z]of[[38.6,67],[38.6,77],[56.4,67],[56.4,77]])pillar(x,z,1.5,4.6);
 // the seating pit in the middle: low walls, a step on two sides, couches
 {const x0=43,x1=52,z0=68,z1=76,w=(a,b,c,d)=>{box('plast',(a+c)/2,.4,(b+d)/2,c-a,.8,d-b,{sharp:1,uv:4.5});box('metal',(a+c)/2,.82,(b+d)/2,c-a+.06,.05,d-b+.06,{c:0x6d7884,sharp:1});solidBox((a+c)/2,(b+d)/2,c-a,d-b,.85)};w(x0,z0,x0+3.2,z0+.3);w(x1-3.2,z0,x1,z0+.3);w(x0,z1-.3,x0+3.2,z1);w(x1-3.2,z1-.3,x1,z1);w(x0,z0+.3,x0+.3,z1-.3);w(x1-.3,z0+.3,x1,z1-.3);
  for(const s of[-1,1]){const X=47.5+s*3.55;box('cloth',X,.24,72,.8,.34,4.4,{c:0x2f4a66});box('cloth',X+s*.34,.58,72,.22,.55,4.4,{c:0x28405a});for(const z of[70.6,72,73.4])box('cloth',X-s*.06,.46,z,.66,.12,1.3,{c:0x3a5a7c});solidBox(X,72,.8,4.4,.5)}box('metal',47.5,.36,72,1.7,.05,1.1,{c:0x9aa4ac});for(const a of[-1,1])for(const b of[-1,1])cyl('metal',47.5+a*.75,.18,72+b*.45,.025,.36,{n:8});solidBox(47.5,72,1.7,1.1,.39);box('glow',47.5,.012,72,4.6,.01,.05,{c:0xff3a28,sharp:1,glow:1});
  for(const s of[-1,1])box('glow',47.5,.75,72+s*3.68,8.4,.03,.02,{c:0xff3a28,sharp:1,glow:1.2})}
 crate(31.2,61.2,1);crateW(31.2,1,61.2,.7,.4,false);crate(32.6,61,.8);barrel(31.1,82.8);
 // ---- the tunnel to the locker room, x 66 to 75 ----
 for(let i=0;i<4;i++)for(const s of[-1,1])box('metal',67.1+i*2.3,1.17,70.5+s*1.44,.12,2.34,.1,{c:0x6d7884,sharp:1});for(let i=0;i<4;i++)box('metal',67.1+i*2.3,2.28,70.5,.12,.12,2.9,{c:0x6d7884,sharp:1});box('glow',70.5,2.31,70.5,8.6,.02,.12,{c:0xe4f2ff,sharp:1,glow:1.2});
 // ---- locker room: x 75 to 105, z 60 to 84 ----
 lockers(87.4,71.4,0,5);lockers(87.4,72,Math.PI,5);lockers(92.6,71.4,0,6,4);lockers(92.6,72,Math.PI,6);lockers(97.8,71.4,0,5);lockers(97.8,72,Math.PI,5);bench(90,74.6,0,2.6);bench(95.4,74.6,0,2.6);bench(90,68.8,0,2.6);bench(95.4,68.8,0,2.6);bench(80.2,66.4,0,2.6);bin(84.4,71.4);bin(100.2,72);bin(76,68);
 // ---- Sector 1: x 21 to 57, z 27 to 57 ----
 pillar(26,33.5,3.2,7.2);pillar(50.6,33.5,3.2,7.2);pillar(26,48,2.2,7.2);pillar(50.6,48,2.2,7.2);bench(38,31.6,0,2.8);bench(31,53.6,0,2.4);
 for(const[a,b]of[[27,33],[42,45]])for(let i=0;i<(b-a)/.5;i++)box('cloth',a+.25+i*.5,.008,27.12,.3,.008,.16,{c:0xe0b01a,sharp:1});
 crate(23,55,1);crate(24.4,55.2,.8);pallet(54.6,54.6,3);barrel(55.8,30);barrel(55.1,29.4);spiral(24.2,40.9,3,0);walkway(21,22.2,38.85,46,3,[[22.2,40.1,22.2,46],[21.05,46,22.2,46]]);
 // ---- checkpoint: the tiny red room both openings lead to, x 27 to 48, z 18 to 24 ----
 forklift(43.4,21.4,2.2);pallet(46.6,19,4);pallet(45.1,18.8,2,1);crateW(46.6,.67,19,.8,.1,false);rack(37,18.75,0,4.6,{d:.9,full:.5,top:2.9,lv:[.3,1.6]});barrel(28,18.9);barrel(28.7,18.6);
 for(const x of[33.5,41])for(const z of[23.9]){box('metal',x,3,z,.18,.18,.14,{c:0x22262a});add('glow',new T.SphereGeometry(.09,12,8),x,2.98,z-.1,{c:0xff2a18,glow:2.2})}
 // ---- the warehouse: x 60 to 120, z 6 to 39 ----
 for(let i=0;i<7;i++){const x=66.4+i*7.8;for(const z of[14.4,24.6,30.6,36.6])if(!(z>28&&i==3)&&!(z==36.6&&i==4))rack(x,z,0)}
 spiral(62.2,9.85,3,0);spiral(117.8,9.85,3,1,-1);walkway(60,120,6,7.8,3,[[61.4,7.8,118.6,7.8]]);for(let x=66;x<117;x+=8)box('metal',x,1.43,7.6,.14,2.86,.14,{c:0x6d7884,sharp:1});
 for(let x=60;x<=120;x+=7.5){for(const s of[-1,1]){const a=Math.atan2(2.3,16.5);box('metal',x,6.38,22.5+s*8.25,.2,.26,16.7,{c:0x5d6873,sharp:1,rx:s*a})}}
 // strings of coloured bulbs across the main aisle
 {const cols=[0xff3a30,0x34e05a,0x3a7aff,0xffd23a];let n=0;for(let x=64;x<118;x+=4.6)for(let q=0;q<2;q++){const a=[x,5.0,14.6+q*4.9],b=[x+rr(-.4,.4),5.0,19.5+q*4.9],pts=[];for(let i=0;i<=8;i++){const t=i/8;pts.push([a[0]+(b[0]-a[0])*t,5.0-.9*4*t*(1-t),a[2]+(b[2]-a[2])*t])}add('rubber',new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),12,.012,3),0,0,0,{c:0x16351f});for(let i=0;i<10;i++){const t=(i+.5)/10;add('glow',new T.SphereGeometry(.055,6,5),a[0]+(b[0]-a[0])*t,4.93-.9*4*t*(1-t),a[2]+(b[2]-a[2])*t,{c:cols[n++%4],glow:1.7})}}}
 pallet(63.4,34,3);crate(118.4,37.4,1.1);crate(117,37.6,.8);barrel(61,38);barrel(118.8,27);crate(90.5,34.4,1);forklift(74,11,1.7);
 // ---- dark aisle: x 72 to 120, z 45 to 57 ----
 for(let i=0;i<8;i++)for(const z of[46.1,55.9])if(!(z<50&&i==3))rack(75.2+i*5.95,z,0,5.8,{d:1.7,top:3.7,lv:[.4,2],full:.6});
 // ---- shelf room: x 123 to 165, z 6 to 39 ----
 const br={wood:0x8a5a34,c:0x9aa0a6,lv:[.55,1.45],top:2.4,full:.28,d:1};for(const z of[14.4,18.1,26.9,30.6])rack(163.8,z,1,3.2,{...br,empty:z<20||z<28});for(const x of[128.5,135.5,142.5,149.5])for(const z of[11.6,15.4,28.6,32.6])rack(x,z,0,4.8,br);for(const[x,z]of[[125,8],[126.3,7.6],[152.6,37.2],[158,9]])crate(x,z,rr(.7,1.05));barrel(124.4,36.8);barrel(125,37.6);pallet(156,34,2);
 // ---- loading bay: x 168 to 192, z 9 to 36 ----
 spiral(171.2,13.2,2.8,0);walkway(168,192,9,11.15,2.8,[[172.2,11.15,192,11.15]]);{const x=182,z=29.6;box('metal',x,1.55,z,11,2.7,3,{c:0x4a6f8f,sharp:1});for(let i=0;i<22;i++)for(const s of[-1,1])box('metal',x-5.25+i*.5,1.55,z+s*1.53,.16,2.5,.06,{c:0x5d86aa,sharp:1});box('metal',x-5.53,1.55,z,.06,2.5,2.8,{c:0x3a5a76,sharp:1});solidBox(x,z,11.1,3.1,2.9)}for(const[a,b]of[[176,17],[178,20.5],[186,15.6],[190,22]])pallet(a,b,2+(a%3));for(const[a,b]of[[184,19.6],[185.1,19.4],[189.6,34.6],[170,34]])crate(a,b,rr(.8,1.1));barrel(191,12.6);barrel(169,27.2);forklift(174.6,23.4,.6);
 // ---- BTM lobby ----
 for(const z of[35*C+.05,45*C-.05])for(const y of[.35,2.9])box('glow',72*C,y,z,41.6,.04,.04,{c:0xff2a18,sharp:1,glow:1.1});for(const x of[65*C+.05,79*C-.05])for(const y of[.35,2.9])box('glow',x,y,40*C,.04,.04,29.6,{c:0xff2a18,sharp:1,glow:1.1});cyl('glow',72*C,.01,40.5*C,3.4,.01,{c:0xff2a18,n:48,glow:.8});cyl('tileK',72*C,.014,40.5*C,3.28,.012,{n:48});
 {const pad=(x,z,r,c)=>{cyl('glow',x,.01,z,r,.01,{c,n:48,glow:.9});cyl('floorN',x,.014,z,r-.09,.012,{n:48})};pad(201,154.5,2.4,0x7dffa0);pad(228,154.5,6,0x7dffa0);pad(262,154.5,6,0x7dffa0);
  for(const[x,z]of[[215,147],[215,162],[241,149.5],[241,159.5],[250,154.5],[276,148],[276,161]]){box('wallN',x,.8,z,1.6,1.6,1.6);solidBox(x,z,1.6,1.6,1.6)}for(const[x,z]of[[242.8,149.5],[251.8,154.5],[274.2,161]]){box('wallN',x,.4,z,1.6,.8,1.6);solidBox(x,z,1.6,1.6,.8)}
  for(const z of[144.05,164.95])for(let x=198;x<290;x+=6)box('glow',x,2.75,z,3.4,.05,.04,{c:0x7dffa0,sharp:1,glow:1.1});
  for(let x=200;x<290;x+=5)box('cloth',x,.007,154.5,.08,.006,20.6,{c:x%25?0x9ad8a6:0x2f8a4a,sharp:1})}
 // ---- level 40 ----
 for(const x of[8.2,28.4])for(const z of[266.5,281.4])cyl('metal',x,H/2,z,.22,H,{c:0x5a4650,n:12});box('glow',36.1,2.72,274.5,.05,.05,2,{c:0xff3a5a,sharp:1,glow:1.4});for(let i=0;i<5;i++)box('cloth',28+i*1.6,.012,274.5,.9,.01,.12,{c:0xd9a81c,sharp:1});
 for(const[x,z]of[[12,268],[24,281.5]])crate(x,z,.8);barrel(27,267.6);barrel(10.5,281.4);
 {const X0=33*C,Z0=97*C;for(let i=0;i<34;i++){const x=X0+rr(1,35),z=Z0+rr(1,26),a=rr(0,6),t=R();if(t<.45){const h=rr(.5,1.1);add('cloth',new T.SphereGeometry(.3,14,10).scale(1,h/.42,1),x,h*.62,z,{rz:rr(-.3,.3),c:0xd8d2c4});for(let j=0;j<4;j++)add('cloth',new T.TorusGeometry(.31-.03*Math.abs(j-1.5),.012,5,18),x,h*(.25+j*.24),z,{rx:Math.PI/2+rr(-.3,.3),c:0xf4f0e6});if(h>.8)solidBox(x,z,.5,.5,1.3)}else if(t<.75){for(let j=0;j<6;j++)add('leaf',new T.SphereGeometry(rr(.1,.2),12,8),x+rr(-.4,.4),.12,z+rr(-.4,.4),{c:pick([0xc9b48a,0xb89a70,0xd8c8a0])})}else for(let j=0;j<5;j++)cyl('cloth',x+rr(-.4,.4),.05,z+rr(-.4,.4),.022,rr(.25,.5),{rx:Math.PI/2,ry:a+j,rz:rr(-.5,.5),c:0xcfc4a4,n:6})}
  for(let i=0;i<9;i++){const x=X0+3+rr(0,30),z=Z0+2+rr(0,23);add('glow',new T.SphereGeometry(.11,10,8),x,.1,z,{c:0xff3a6a,glow:.8})}}

 // ---- staff room: x 249 to 279, z 108 to 132 ----
 for(const[x,z,w,d]of[[257.2,113.5,1,7],[270.8,113.5,1,7],[257.2,126.4,1,6.4],[270.8,126.4,1,6.4],[264,120,3.6,1.1]]){box('metal',x,.42,z,w-.08,.84,d-.08,{c:0x55606a,sharp:1});box('metal',x,.87,z,w,.06,d,{c:0x9aa4ac,sharp:1});box('glow',x,.05,z,w+.04,.02,d+.04,{c:0xb44dff,sharp:1,glow:1});solidBox(x,z,w,d,.9)}
 for(const x of[252.5,275.5])for(const z of[113,127])pillar(x,z,1,3.4);for(const z of[108.05,131.95])for(let x=252;x<278;x+=6)if(z>120||x<260||x>265)box('glow',x,3.2,z,4.6,.05,.04,{c:0xb44dff,sharp:1,glow:1.3});lockers(249.4,120,Math.PI/2,8,3);bench(251.3,120,1,2.8);crate(277.6,130.4,1);crate(277.8,129.2,.7);
 // cave boulders and mine timbers
 for(let y=0;y<109;y++)for(let x=y<33?77:12;x<(y<33?100:48);x++){if(y==33)y=86;const k=at(x,y);if(!'qirno'.includes(k)||!k)continue;const[X,Z]=P(x,y),m=y<16?'rock':y<33?'rock2':'rock3';for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(at(x+a,y+b)=='#'&&R()<.7){const s=rr(.35,.8),g=new T.IcosahedronGeometry(s,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const f=.8+.35*Math.abs(Math.sin(p.getX(i)*7+p.getY(i)*9+x)*Math.cos(p.getZ(i)*8+y));p.setXYZ(i,p.getX(i)*f,p.getY(i)*f,p.getZ(i)*f)}g.computeVertexNormals();const o=rr(-1,1);add(m,g,X+a*1.45+(a?0:o),R()<.6?.1:rr(2.4,3.2),Z+b*1.45+(b?0:o))}
  if((x*3+y*5)%9==0){for(const e of[-1.3,1.3])box('cloth',X+e,1.6,Z,.2,3.2,.2,{c:0x7a5a34,sharp:1});box('cloth',X,3.05,Z,2.9,.22,.22,{c:0x7a5a34,sharp:1})}}

 // ---- lamps: square panels sunk into the ceiling. k: 0 white, 1 warm, 2 red, 3 broken ----
 const lamps=[],tubesL=[[],[],[]],lamp=(x,z,k,p=1.4,y)=>{lamps.push({x,z,k,p});const top=y??topAt(x,z);box('rubber',x,top-.02,z,1.16,.06,.72,{c:0x14181c,sharp:1});if(k<3)for(const o of[-.15,.15])tubesL[k].push([x,top-.055,z+o]);else box('rubber',x,top-.06,z,.94,.02,.5,{c:0x2a3036,sharp:1})};
 const lampGrid=(x0,z0,x1,z1,nx,nz,k,p,y)=>{for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)lamp(x0+(x1-x0)*(i+.5)/nx,z0+(z1-z0)*(j+.5)/nz,typeof k=='function'?k(i,j):k,p*.42,y)};
 lampGrid(30,60,66,84,5,3,(i,j)=>0,2.3);lampGrid(75,60,105,84,5,3,0,2.1);lamps.push({x:68.5,z:70.5,k:0,p:.6},{x:72.5,z:70.5,k:0,p:.6},{x:47.5,z:69,k:2,p:.7},{x:47.5,z:75,k:2,p:.7});
 lampGrid(21,27,57,57,4,3,(i,j)=>i==1&&j==2?3:0,3.4);lamps.push({x:33.5,z:22.4,k:2,p:2.2},{x:41,z:22.4,k:2,p:2.2},{x:28.5,z:28.6,k:2,p:.5},{x:43.5,z:28.6,k:2,p:.5});lamp(30.4,20.5,0,.45);
 lampGrid(60,6,120,39,8,3,(i,j)=>(i*3+j*5)%11==4?3:0,3.1);lampGrid(72,45,120,57,6,1,(i)=>i%2?0:i==2?3:1,2);lamps.push({x:88,z:19,k:1,p:.9},{x:104,z:19,k:1,p:.9},{x:72,z:19,k:1,p:.9});
 lampGrid(123,6,165,39,6,4,(i,j)=>(i+j*4)%13==7?3:0,2.1);lamp(174,18,1,.8);lamp(186,24,2,1.5);lamp(188,13,0,.8);lamp(176,33,3,1);
 for(const[x,z]of[[52.5,19.5],[58,19.5],[121.5,19.5],[91.5,42],[126,49.5],[136,49.5],[139.5,43.5],[166.5,22.5]])lamp(x,z,x==136?2:0,.5);lamp(22.5,76.5,0,.6);
 lampGrid(249,108,279,132,4,3,0,2.1);lampGrid(195,105,237,135,4,3,(i,j)=>(i+j)%2?2:0,1.5);lampGrid(195,144,291,165,8,2,0,1.9);
 ZONES.forEach(q=>{if(!['mine','deep','forty'].includes(q.id))return;for(let r=q.y0;r<q.y1;r++)for(let c=q.x0;c<q.x1;c++){const k=at(c,r);if('#vDEA'.includes(k)||c%3!=1||r%3!=1)continue;lamp(...P(c,r),q.id=='forty'?(k=='o'?2:1):0,q.id=='forty'?(k=='u'?2.4:k=='o'?1.9:2.3):1.4)}});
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

 dec(0,163,.01,22.6,2.6,1);dec(1,160.6,.011,23.4,1.6,4);dec(1,158.8,.012,22.3,1.2,2);dec(2,164.94,1.0,24.3,1.6,-Math.PI/2,1);dec(0,108,.01,50.4,2.4,2);dec(1,84,.01,51.6,1.8,5);dec(0,184,.01,24.8,2.8,3);dec(1,112,.01,19.6,1.7,1);dec(1,35,.01,20.8,1.5,1);
 const sign=(text,w,h,x,y,z,ry,o={})=>{const c=document.createElement('canvas');c.width=512;c.height=512*h/w|0;const g=c.getContext('2d');g.fillStyle=o.bg||'#d9ddd2';g.fillRect(0,0,512,c.height);g.fillStyle=o.fg||'#1b2a22';g.textAlign='center';g.textBaseline='middle';const L=text.split('\n');g.font=`600 ${o.fs||64}px Saira,Arial,sans-serif`;L.forEach((t,i)=>g.fillText(t,256,c.height*(i+.5)/L.length,490));if(!o.glow){g.globalAlpha=.4;for(let i=0;i<500;i++){g.fillStyle=R()>.6?'#3a2a18':'#0008';g.fillRect(R()*512,R()*c.height,rr(1,6),rr(1,14))}}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(w,h),o.glow?new T.MeshBasicMaterial({map:t}):mats.std({map:t,roughness:.5}));m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);return m};

 // worn paint straight on the concrete
 const stencil=(text,w,h,x,y,z,ry,color='#0a0b0d',fs=300)=>{const c=document.createElement('canvas');c.width=1536;c.height=1536*h/w|0;const g=c.getContext('2d');g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font=`400 ${fs}px "Saira Stencil One",Impact,sans-serif`;g.fillText(text,768,c.height/2,1480);g.globalCompositeOperation='destination-out';for(let i=0;i<900;i++){g.globalAlpha=R();g.beginPath();g.ellipse(R()*1536,R()*c.height,rr(1,9),rr(1,5),R()*3,0,7);g.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(w,h),mats.std({map:t,transparent:true,depthWrite:false,roughness:.9,polygonOffset:true,polygonOffsetFactor:-3}));m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);return m};
 stencil('SECTOR 1',13,2.6,39,4.9,27.04,0);stencil('SAFE ZONE',4.4,.8,58.4,3.4,83.96,Math.PI,'#1f7a50',260);stencil('LOCKERS',2.6,.5,65.96,2.9,70.5,-Math.PI/2);stencil('WAREHOUSE',9,1.5,60.04,4.3,30,Math.PI/2);stencil('AISLE 9',5,1,91.5,3.75,45.04,0);stencil('BAY 3',6,1.4,191.96,3.9,22,-Math.PI/2);stencil('SHELVES',4,.8,123.04,3.8,28,Math.PI/2);
 sign('STAFF ONLY',1.7,.34,30.07,2.9,76.5,Math.PI/2,{bg:'#8e1f14',fg:'#fff'});sign('GAMEMODES',5,.5,36.6,2.95+.3,83.93,Math.PI,{bg:'#10081a',fg:'#e6ccff',glow:1,fs:64});sign('GOLD AND COPPER',2.6,.4,P(84,0)[0]+1.5,2.6,7*C-.03,Math.PI,{bg:'#10181a',fg:'#ffd76a',glow:1});sign('DIAMOND + EMERALD',2.4,.4,P(82.2,0)[0],2.6,18*C+.04,0,{bg:'#10181a',fg:'#7ff0ff',glow:1});sign('RUBY, JADE, IRON',1.8,.32,88*C-.07,2.86,P(0,24)[1],-Math.PI/2,{bg:'#10181a',fg:'#ff6a7a',glow:1});sign('DIAMOND PICKAXE RECOMMENDED',2.6,.3,P(12,0)[0]-1.6,2.86,274.5,-Math.PI/2,{bg:'#10181a',fg:'#ff9ab0',glow:1,fs:36});sign('LEVEL 40 MINES',4,.5,24,2.5,264.05,0,{bg:'#10181a',fg:'#ff6a8a',glow:1,fs:64});sign('THE NEST',2,.36,33*C,2.7,101*C,-Math.PI/2,{bg:'#10181a',fg:'#ff3a3a',glow:1,fs:80});
 // the half-open shutter between the shelf room and the loading bay
 {const x=165.06,z=22.5;for(let i=0;i<9;i++)box('metal',x,2.05+i*.115,z,.05,.1,2.96,{c:i%2?0x9aa09a:0x868c86,sharp:1});for(let i=0;i<14;i++)box('paint',x-.02,1.95,z-1.4+i*.215,.08,.12,.2,{c:i%2?0x15181a:0xe0b01a,sharp:1,rx:0});box('metal',x-.12,3.16,z,.36,.36,3.3,{c:0x6d7884,sharp:1});for(const s of[-1,1])box('metal',x-.02,1.6,z+s*1.52,.14,3.2,.12,{c:0x6d7884,sharp:1});col(165,168,1.93,3.1,21,24)}
 // drink machines, with drinks that only exist here
 const vend=(x,z,ry,a,b,n)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);const m=(w,h,d,X,Y,Z,c)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),mats.std({color:c,roughness:.5}));o.position.set(X,Y,Z);o.castShadow=o.receiveShadow=true;g.add(o)};m(1.1,2.1,.85,0,1.05,0,0x4a5058);const c=document.createElement('canvas');c.width=256;c.height=490;const q=c.getContext('2d'),l=q.createLinearGradient(0,0,256,490);l.addColorStop(0,a);l.addColorStop(1,b);q.fillStyle=l;q.fillRect(0,0,256,490);for(let i=0;i<46;i++){q.fillStyle=`rgba(255,255,255,${.05+R()*.16})`;q.beginPath();q.arc(R()*180,R()*490,3+R()*20,0,7);q.fill()}q.save();q.translate(92,210);q.rotate(-.35);q.fillStyle='#fff';q.font='400 62px "Saira Stencil One",Impact,sans-serif';q.textAlign='center';n.split(' ').forEach((t,i)=>q.fillText(t,0,i*60,190));q.restore();q.fillStyle='#10151a';q.fillRect(186,90,58,190);for(let i=0;i<6;i++){q.fillStyle=['#ffd23a','#5ad0ff','#ff6a5a'][i%3];q.fillRect(194,102+i*28,42,12)}q.fillRect(50,400,120,62);q.fillStyle='#05080a';q.fillRect(46,396,128,70);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const f=new T.Mesh(new T.PlaneGeometry(1.04,2),new T.MeshBasicMaterial({map:t,color:0xc8c8c8}));f.position.set(0,1.06,.43);g.add(f);solidBox(x,z,Math.abs(Math.sin(ry))>.7?.9:1.1,Math.abs(Math.sin(ry))>.7?1.1:.9,2.1)};
 vend(56.4,40.4,-Math.PI/2,'#7a0f3a','#ff4a6a','GRAPE GRIP');vend(56.4,41.6,-Math.PI/2,'#0a3a9a','#5ac8ff','ICE APE');vend(65.4,79,-Math.PI/2,'#0f6a3a','#c8f05a','LIME LEAP');
 // ---- webs in the nest ----
 {const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.strokeStyle='rgba(235,235,240,.75)';g.translate(128,128);const N=13,A=i=>i/N*6.283+.13*Math.sin(i*5);for(let i=0;i<N;i++){g.lineWidth=1.6;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(A(i))*128,Math.sin(A(i))*128);g.stroke()}for(let k=1;k<9;k++){g.lineWidth=1.1;g.beginPath();for(let i=0;i<=N;i++){const d=k*14+4*Math.sin(i*3+k),a=A(i%N),b=A((i+1)%N)+(i+1>=N?6.283:0);i?0:g.moveTo(Math.cos(a)*d,Math.sin(a)*d);const m=(a+b)/2;g.quadraticCurveTo(Math.cos(m)*d*.86,Math.sin(m)*d*.86,Math.cos(b)*(k*14+4*Math.sin((i+1)%N*3+k)),Math.sin(b)*(k*14+4*Math.sin((i+1)%N*3+k)))}g.stroke()}const t=new T.CanvasTexture(c),gs=[];
  for(let i=0;i<30;i++){const s=rr(1.6,3.2),g=new T.PlaneGeometry(s,s);if(i<18){const side=i%4,w=33*C+rr(1,35),d=97*C+rr(1,26);g.rotateY([0,Math.PI,Math.PI/2,-Math.PI/2][side]+rr(-.35,.35));g.translate(side<2?w:side==2?33*C+.5:45*C-.5,rr(1.4,2.2),side==0?97*C+.5:side==1?106*C-.5:d)}else{g.rotateX(Math.PI/2+rr(-.3,.3));g.translate(33*C+rr(2,34),2.9,97*C+rr(2,25))}gs.push(g)}const m=new T.Mesh(mergeGeometries(gs),new T.MeshBasicMaterial({map:t,transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide,color:0xb8b0b4}));scene.add(m)}
 // ---- working elevators, joined in pairs ----
 const lifts=[[20,19,'The mines',1],[82,2,'Lobby',0],[85,2,'Level 20 mines',3],[80,17,'Mines',2],[7,27,'Staff room',5,1],[87,35,'Lobby',4],[82,17,'Level 40 mines',7],[5,87,'Level 20 mines',6]].map(([c,r,name,to,flip])=>{const x=c*C+1.5,z=r*C+1.5,f=flip?-1:1,F=z+f*1.5,K=z-f*1.5;box('steel',x,H/2,K+f*.05,C,H,.1,{c:0x9aa09c});col(c*C,(c+1)*C,0,H,Math.min(K,K+f*.12),Math.max(K,K+f*.12));for(const e of[-1,1]){box('steel',x+e*1.42,H/2,z,.12,H,C,{c:0x9aa09c});box('steel',x+e*1.2,H/2,F,.6,H,.16,{c:0x777f7a});col(x+e*1.2-.3,x+e*1.2+.3,0,H,F-.08,F+.08);col(x+e*1.42-.06,x+e*1.42+.06,0,H,r*C,F)}box('steel',x,2.8,F,1.9,.8,.16,{c:0x777f7a});box('glow',x,3.1,z,1.4,.02,1.4,{c:0xfff2d8,glow:1.4});sign(c==20&&r==19?'COMING SOON':'TO '+name.toUpperCase(),1.9,.3,x,2.72,F+f*.09,flip?Math.PI:0,{glow:1,bg:'#10181a',fg:'#ffd76a',fs:44});
  const soon=c==20&&r==19;if(soon){sign('MINES\nCOMING SOON',1.7,.72,x,1.5,F+f*.075,flip?Math.PI:0,{glow:1,bg:'#1a1206',fg:'#ffc83a',fs:74});for(const y of[.85,2.15])for(let i=0;i<9;i++)box('paint',x-.84+i*.21,y,F+f*.05,.2,.16,.05,{c:i%2?0x14171a:0xe0a81c,sharp:1})}
  const slab=[-1,1].map(s=>{const g=new RoundedBoxGeometry(.92,2.42,.07,1,.01);g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(.2),3));const m=new T.Mesh(g,mats.steel);m.position.set(x+s*.455,1.21,F-f*.02);m.castShadow=m.receiveShadow=true;scene.add(m);return m}),gate=col(x-.95,x+.95,0,2.45,Math.min(F-f*.06,F+f*.04),Math.max(F-f*.06,F+f*.04));let gap=0;return{c,r,x,z,name,to,gate,soon,flip:!!flip,move(open,dt){gap=Math.max(0,Math.min(.75,gap+(open?1:-1)*dt*1.3));gate.off=gap>.5;slab.forEach((m,i)=>m.position.x=x+(i?1:-1)*(.455+gap))}}});
 // doors that only matter sometimes: staff door, and the lobby doors during a BTM round
 const shut=(x,z,along,c,wide)=>{const m=new T.Mesh(new T.BoxGeometry(along?wide||1.86:.12,wide?4.6:2.56,along?.12:1.86),mats.std({color:c,roughness:.4}));m.position.set(x,wide?2.3:1.28,z);m.castShadow=true;scene.add(m);const b=along?col(x-(wide||1.9)/2,x+(wide||1.9)/2,0,wide?4.6:3,z-.1,z+.1):col(x-.1,x+.1,0,2.6,z-.95,z+.95);return{set(on){m.visible=on;m.userData.hid=!on;b.off=!on},m}};
 const staffDoor=(()=>{const d=shut(28.9,76.5,0,0x59636a);d.m.geometry=new T.BoxGeometry(1.86,2.56,.12);d.m.rotation.y=-Math.PI/2;const _=0,z=-.075,b=(w,h,x,y,c,o={})=>{const m=new T.Mesh(new T.BoxGeometry(w,h,.03),mats.std({color:c,roughness:.35,...o}));m.position.set(x,y,z);d.m.add(m)};b(1.7,.06,0,1.18,0x2a3034);b(1.7,.06,0,-1.18,0x2a3034);b(.06,2.4,-.86,0,0x2a3034);b(.06,2.4,.86,0,0x2a3034);b(1.62,.5,0,.72,0x8e1f14);for(let i=0;i<9;i++)b(.09,.2,-.72+i*.18,-.98,i%2?0x111111:0xd9a81c);b(.7,.3,0,.18,0x0b1418,{roughness:.05});b(.76,.36,0,.18,0x444b4f);b(.7,.3,0,.18,0x0b1418,{roughness:.05});for(const y of[-.35,-.6])b(1.3,.05,0,y,0x3a4246);b(.09,.42,.66,-.2,0xc9ced0,{metalness:.7});b(.2,.3,-.66,-.2,0x15191a);for(let i=0;i<9;i++)b(.04,.04,-.72+(i%3)*.06,-.12-(i/3|0)*.07,0xb9c2c4);const t=sign('STAFF ONLY',1.5,.36,0,.72,-.095,Math.PI,{bg:'#8e1f14',fg:'#fff',fs:74});d.m.add(t);const l=new T.Mesh(new T.SphereGeometry(.035,12,8),new T.MeshBasicMaterial({color:0xff2a1a}));l.position.set(-.66,.05,-.1);d.m.add(l);return d})(),btmDoors=[shut(40.52,59.3,1,0x46524c,2.98),shut(43.48,59.3,1,0x46524c,2.98)];btmDoors.forEach(d=>d.set(false));
 // ---- the blast door between the lobby and Sector 1. It fills the whole passage and slides up into the wall ----
 const blast=(()=>{const X=42,Z=57.9,W=5.94,HH=4.6,D=.4,d=new T.Group();d.position.set(X,0,Z);scene.add(d);
  const M=(c,o={})=>mats.std({color:c,roughness:.42,metalness:.35,...o}),steelM=M(0x7c8894),dark=M(0x343c44),yel=M(0xe0a81c,{metalness:.1}),blk=M(0x14171a,{metalness:.1}),bolt=M(0xb4bec6),b=(w,h,dd,x,y,z,m,rz=0)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,dd),m);o.position.set(x,y,z);o.rotation.z=rz;o.castShadow=o.receiveShadow=true;d.add(o);return o};
  b(W,HH,D-.1,0,HH/2,0,steelM);
  for(const s of[-1,1]){const z=s*(D/2-.03);b(W,.16,.08,0,.44,z,dark);b(W,.16,.08,0,HH-.1,z,dark);for(const e of[-1,1]){b(.34,HH-.7,.09,e*(W/2-.17),2.45,z,dark);b(.2,HH-.7,.08,e*1.62,2.45,z,dark)}for(const y of[1.3,3.62])b(W-.7,.18,.08,0,y,z,dark);
   for(const e of[-1,1])for(const y of[.75,1.65,2.45,3.25,4.05]){const o=new T.Mesh(new T.CylinderGeometry(.055,.055,.05,8),bolt);o.rotation.x=Math.PI/2;o.position.set(e*(W/2-.17),y,z+s*.06);d.add(o)}
   b(W,.34,.06,0,.18,z,blk);const g=new T.PlaneGeometry(.3,.33),p=g.attributes.position;for(let i=0;i<4;i++)if(p.getY(i)>0)p.setX(i,p.getX(i)+.2);for(let i=0;i<10;i++){const o=new T.Mesh(g,yel);yel.side=T.DoubleSide;o.position.set(-W/2+.28+i*.58,.18,z+s*.032);d.add(o)}
   const t=stencil('SECTOR 1',2.9,.72,0,2.46,s*(D/2-.045),s>0?0:Math.PI,'#0a0b0d',330);d.add(t)}
  // fixed frame: side rails and a lip across the top
  for(const e of[-1,1])for(const s of[-1,1])box('metal',X+e*2.93,HH/2,Z+s*.3,.14,HH,.12,{c:0x3a4249,sharp:1});for(const s of[-1,1])box('metal',X,HH-.07,Z+s*.3,6,.14,.12,{c:0x3a4249,sharp:1});
  const lampM=new T.MeshBasicMaterial({color:0x30ff70});for(const[z,s]of[[60.05,1],[56.95,-1]]){const o=new T.Mesh(new T.BoxGeometry(5.6,.07,.06),lampM);o.position.set(0,HH+(s<0?.14:-.06),z-Z);const h=new T.Group();h.position.set(X,0,Z);h.add(o);scene.add(h)}
  const c=col(X-3,X+3,0,HH,Z-D/2,Z+D/2);let was=-1;
  return{X,Z,D,H:HH,g:d,set(k,moving){const y=k*(HH-.22);d.position.y=y;c.y0=y;c.y1=y+HH;c.off=k>.985;const m=moving?1:0;if(m!==was){was=m;lampM.color.setHex(m?0xff2a18:0x30ff70)}}}})();
 // ---- merge ----
 mats.oil=mats.std({vertexColors:true,roughness:.07});mats.leaf=mats.std({vertexColors:true,roughness:.6});mats.glassy=mats.std({vertexColors:true,roughness:.1});let tris=0;
 for(const id in parts){const k=id.split('|')[0],g=mergeGeometries(parts[id]);tris+=g.attributes.position.count/3;const m=new T.Mesh(g,mats[k]);m.castShadow=!['floor','ceil','glow'].includes(k);m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m)}
 {const m=new T.Mesh(mergeGeometries(shades),shadeMat);m.renderOrder=1;scene.add(m)}

 const fc=document.createElement('canvas');fc.width=750;fc.height=600;const ft=new T.CanvasTexture(fc);ft.colorSpace=T.SRGBColorSpace;{const m=new T.Mesh(new T.PlaneGeometry(3,2.4),new T.MeshBasicMaterial({map:ft}));m.position.set(278.94,1.75,120);m.rotation.y=-Math.PI/2;scene.add(m)}
 const all=[];scene.children.slice(first).forEach(o=>{if(o.isInstancedMesh||!o.geometry&&!o.isGroup)return;let x=o.position.x,z=o.position.z;if(o.isMesh&&x==0&&z==0){o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;if(b.max.x-b.min.x>90)return;x=(b.min.x+b.max.x)/2;z=(b.min.z+b.max.z)/2}all.push([o,zoneAt(x,z),x,z])});

 const api={feed:{canvas:fc,tex:ft},near,col,mid,tris,lifts,staffDoor,btmDoors,blast,sign,topAt,
  cull(e){const q=zoneAt(e.x,e.z);for(const[o,k,x,z]of all)o.visible=k==q&&!o.userData.hid&&Math.hypot(x-e.x,z-e.z)<74;return q},
  update(t,U){const g=U.g.value,v=[g.x,g.y,g.z];tubeMats.forEach((m,k)=>m.color.setHex([0xe8f4ff,0xfff0cc,0xff3018][k]).multiplyScalar(.05+v[k]*1.6))}};
 api.keep=q=>{let n=0;for(const[o,k]of all)if(k!=q&&o.isMesh&&o.geometry.attributes.position.count>300){o.geometry.dispose();n++}return n};
 return api}
