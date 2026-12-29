// Driftlight map: a harbor between cliffs. Built with the same tools as Lobby, locker room, Sector 1, two warehouses, a dark aisle and a loading bay, plus the mines, BTM lobby, sandbox and staff room.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {U} from './materials.js';
import {got,keepRaw} from './pack.js';
export const C=3,H=3.2;
export const COLS=48,ROWS=46,SAFE='BYy';
export const ROOMS={B:'Harbor house (safe)',Y:'Staff room',y:'Staff room',O:'Passage',w:'The shallows',s:'The beach',g:'The meadow',p:'Lighthouse square',c:'The net shed',k:'Sea cave'};
export const ZONES=[{id:'main',x0:0,y0:0,x1:48,y1:46,w:'plast',f:'conc',c:'roofK'}];export const OUT='wsgp';
const SKIN={Y:['plast','tileK','plast'],y:['plast','tileK','plast'],B:['wallT','lino','gridK'],O:['brick','conc','roofK'],c:['brick','tileK','roofK'],k:['plast','conc','plast']};
const HT={Y:4,y:2.7,B:4,O:3,c:5,k:3.6,w:15,s:15,g:15,p:15},hOf=k=>HT[k]||H;
const g0=Array.from({length:ROWS},()=>Array(COLS).fill('#')),put=(c,r,k)=>g0[r][c]=k,fill=(a,b,c,d,k)=>{for(let y=b;y<=d;y++)for(let x=a;x<=c;x++)if(g0[y][x]=='#')g0[y][x]=k};
for(let y=2;y<31;y++)for(let x=3;x<44;x++){const dx=(x-23)/19.4,dy=(y-16)/14,a=Math.atan2(dy,dx);if(dx*dx+dy*dy<1+.09*Math.sin(a*5+1)+.07*Math.sin(a*9))put(x,y,Math.hypot(x-24.6,y-15)<4.4?'p':y<10?'w':y<14?'s':'g')}
fill(17,37,24,42,'B');fill(20,28,21,36,'O');fill(10,41,15,43,'Y');put(16,42,'y');
fill(27,29,35,35,'c');fill(28,25,28,28,'O');fill(34,24,34,28,'O');
fill(7,22,8,34,'k');fill(7,33,15,34,'k');fill(14,26,15,34,'k');
export const MAP=g0.map(r=>r.join(''));
export const at2=(c,r)=>MAP[r]?.[c]??'#';
export const zoneAt=(x,z)=>{const c=x/C,r=z/C;return ZONES.findIndex(q=>c>=q.x0&&c<q.x1&&r>=q.y0&&r<q.y1)};
const at=(c,r)=>MAP[r]?.[c]??'#';export const cellAt=(x,z)=>at(Math.floor(x/C),Math.floor(z/C));

export const topAt=(x,z)=>{const k=cellAt(x,z);return hOf(k)};
const hash=t=>{let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return(h>>>0).toString(36)};
const W3=(x,y,z)=>{const s=Math.sin,q=Math.min(1,.25+y/7);return[(s(x*.9+z*1.3+y*.7)+s(x*2.3-y*1.9+z*.6)*.5)*.5*q,s(x*1.1+z*.8)*(y>1?.5:0)*(y>13?2:1),(s(z*.8-x*1.2+y*.9)+s(z*2.1+y*2.2+x*.5)*.5)*.5*q]};
const lerpC=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const ground=(x,z)=>{const w=Math.sin(x*.21)*1.6+Math.sin(x*.53+1)*.8,n=.9+.13*Math.sin(x*.9+z*.4)*Math.sin(z*.7);let c=lerpC([.45,.75,.7],[2.6,1.8,.95],sm(26,32,z+w));c=lerpC(c,[.5,1.15,.3],sm(39,45,z+w));const d=Math.hypot(x-75,z-46);c=lerpC([1.9,1.75,1.6],c,sm(11,13.5,d));const f=.115*(1+.16*Math.sin(x*2.1+Math.sin(z*1.7)*2)*Math.sin(z*2.6+x*.8));return c.map(v=>v*n*f)};
const strata=(c,x,y,z)=>{const b=Math.sin(y*1.6+Math.sin(x*.3)*.8+Math.sin(z*.27)*.9);const k=.75+.25*Math.min(1,y/9);c.setRGB((1.25+b*.16)*k,(.86+b*.1)*k,(.66+b*.05)*k)};
export function buildLevel(scene,mats){
 let seed=99;const R=()=>(seed=(seed*16807)%2147483647)/2147483647,rr=(a,b)=>a+R()*(b-a),pick=a=>a[R()*a.length|0];
 const first=scene.children.length,parts={},boxes=[],grid=Array.from({length:COLS*ROWS},()=>[]),mid={};
 const col=(x0,x1,y0,y1,z0,z1)=>{const b={x0,x1,y0,y1,z0,z1};for(let r=Math.floor((z0-.6)/C);r<=Math.floor((z1+.6)/C);r++)for(let c=Math.floor((x0-.6)/C);c<=Math.floor((x1+.6)/C);c++)if(r>=0&&c>=0&&r<ROWS&&c<COLS)grid[r*COLS+c].push(b);boxes.push(b);return b};
 const near=(x,z)=>grid[clampI(z/C,ROWS)*COLS+clampI(x/C,COLS)],clampI=(v,n)=>Math.max(0,Math.min(n-1,Math.floor(v)));
 const col3=new T.Color(),m4=new T.Matrix4(),q=new T.Quaternion(),eu=new T.Euler();
 function add(mat,g,x,y,z,o={}){if(g.index)g=g.toNonIndexed();eu.set(o.rx||0,o.ry||0,o.rz||0);m4.compose(new T.Vector3(x,y,z),q.setFromEuler(eu),new T.Vector3(1,1,1));g.applyMatrix4(m4);const p=g.attributes.position,n=g.attributes.normal,s=o.uv||3,uv=new Float32Array(p.count*2),cl=new Float32Array(p.count*3);col3.set(o.c??0xffffff);
  for(let i=0;i<p.count;i+=3){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));for(let j=i;j<i+3;j++){const X=p.getX(j),Y=p.getY(j),Z=p.getZ(j);if(o.cf)o.cf(col3,X,Y,Z);uv[j*2]=(ay>ax&&ay>az?X:ax>az?Z:X)/s;uv[j*2+1]=(ay>ax&&ay>az?Z:Y)/(s);cl[j*3]=col3.r*(o.glow||1);cl[j*3+1]=col3.g*(o.glow||1);cl[j*3+2]=col3.b*(o.glow||1)}}
  g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('color',new T.BufferAttribute(cl,3));for(const k in g.attributes)if(!['position','normal','uv','color'].includes(k))g.deleteAttribute(k);
  if(o.at)[x,z]=o.at;const id=mat+'|'+(x/36|0)+'|'+(z/36|0)+'|'+zoneAt(x,z);(parts[id]??=[]).push(g)}
 const box=(mat,x,y,z,w,h,d,o={})=>add(mat,o.sharp?new T.BoxGeometry(w,h,d):new RoundedBoxGeometry(w,h,d,1,Math.min(.012,w/3,h/3,d/3)),x,y,z,o);
 const cyl=(mat,x,y,z,r,h,o={})=>add(mat,new T.CylinderGeometry(o.r2??r,r,h,o.n||14),x,y,z,o);
 const tube=(mat,pts,r,o={})=>add(mat,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),pts.length*6,r,6),0,0,0,o);
 const quad=(mat,w,h,x,y,z,o)=>add(mat,new T.PlaneGeometry(w,h),x,y,z,o);
 // soft contact shadows
 const sc=document.createElement('canvas');sc.width=sc.height=64;{const g=sc.getContext('2d');g.filter='blur(6px)';g.fillStyle='#000';g.fillRect(12,12,40,40)}
 const shadeMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(sc),transparent:true,depthWrite:false,opacity:.8,polygonOffset:true,polygonOffsetFactor:-2}),shades=[];
 const shade=(x,z,w,d)=>{const g=new T.PlaneGeometry(w*1.6,d*1.6);g.rotateX(-Math.PI/2);g.translate(x,.006,z);shades.push(g)};
 // ---- shell ----
 const cliff=(x,z,ry,y0,h)=>{let g=new T.PlaneGeometry(C,h,2,Math.max(1,Math.round(h/1.5)));g.rotateY(ry);g.translate(x,y0+h/2,z);const p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),d=W3(a,b,c);p.setXYZ(i,a+d[0],b+d[1],c+d[2])}g=g.toNonIndexed();g.computeVertexNormals();add('plast',g,0,0,0,{cf:strata,uv:4.5,at:[x,z]})},turf=(x,z)=>add('turf',new T.PlaneGeometry(C,C,4,4).rotateX(-Math.PI/2),x,0,z,{cf:(c,X,Y,Z)=>c.setRGB(...ground(X,Z)),uv:4});
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){let k=at(c,r);if(k=='A')k='D';const x=c*C+C/2,z=r*C+C/2,Z=ZONES[zoneAt(x,z)]||ZONES[0];
  if(k=='#'){if([[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>at(c+a,r+b)!='#'))col(c*C,c*C+C,0,16,r*C,r*C+C);continue}
  const Q=SKIN[at(c,r)]||[Z.w,Z.f,Z.c],h=hOf(k),su=Q[0]=='plast'||Q[0]=='wallC'?4.5:3;const out=OUT.includes(k);if(out)turf(x,z);else quad(Q[1],C,C,x,0,z,{rx:-Math.PI/2});
  if(!out)quad(Q[2],C,C,x,h,z,{rx:Math.PI/2,uv:Q[2]=='gridK'?3:4});
  if(ROOMS[k]){const m=mid[k]??={x:0,z:0,n:0};m.x+=x;m.z+=z;m.n++}
  let tall=false;for(const[a,b,ry]of[[1,0,-Math.PI/2],[-1,0,Math.PI/2],[0,1,Math.PI],[0,-1,0]]){const n=at(c+a,r+b);if(out&&n=='#')cliff(x+a*C/2,z+b*C/2,ry,0,h);else if(n=='#')quad(Q[0],C,h,x+a*C/2,h/2,z+b*C/2,{ry,uv:su});else{const hn=n=='A'||n=='D'?H:hOf(n);if(hn<h-.01&&out)cliff(x+a*C/2,z+b*C/2,ry,hn,h-hn);else if(hn<h-.01)quad(Q[0],C,h-hn,x+a*C/2,(h+hn)/2,z+b*C/2,{ry,uv:su});if(hn>h)tall=true}}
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
 // ---- the lighthouse, with a ramp winding up it ----
 {const X=75,Z=46,R0=1.7;for(let i=0;i<8;i++)cyl('paint',X,i*2+1,Z,R0-i*.06,2,{r2:R0-(i+1)*.06,c:i%2?0x1c8f8a:0xf2e6cf,n:28});cyl('paint',X,16.2,Z,2.1,.4,{c:0x28343c,n:28});cyl('glow',X,17.2,Z,.8,1.6,{c:0xffe2a0,n:20,glow:1.6});for(let i=0;i<8;i++)box('metal',X+Math.cos(i*.785)*1.3,17.2,Z+Math.sin(i*.785)*1.3,.08,1.7,.08,{c:0x28343c,sharp:1});cyl('paint',X,18.6,Z,1.7,1.2,{r2:.1,c:0xd9583a,n:28});
  col(X-1.5,X+1.5,0,16,Z-1.5,Z+1.5);col(X-1.72,X+1.72,0,16,Z-.7,Z+.7);col(X-.7,X+.7,0,16,Z-1.72,Z+1.72);shade(X,Z,5,5);
  const ST=132,TOP=9.9,W=1.5,rm=R0+W/2+.05;for(let i=0;i<ST;i++){const a=i/ST*Math.PI*6+Math.PI/2,y=.12+i/ST*(TOP-.12),x=X+Math.cos(a)*rm,z=Z+Math.sin(a)*rm;box('crate',x,y-.05,z,W,.1,.46,{ry:-a,c:i%2?0xb98a55:0xa67844,sharp:1,uv:1});col(x-Math.abs(Math.cos(a))*W/2-.2*Math.abs(Math.sin(a))-.04,x+Math.abs(Math.cos(a))*W/2+.2*Math.abs(Math.sin(a))+.04,y-.22,y,z-Math.abs(Math.sin(a))*W/2-.2*Math.abs(Math.cos(a))-.04,z+Math.abs(Math.sin(a))*W/2+.2*Math.abs(Math.cos(a))+.04);if(i%6==0){const q=R0+W;cyl('metal',X+Math.cos(a)*q,y+.45,Z+Math.sin(a)*q,.025,.9,{c:0xf2e6cf,n:6})}}
  box('metal',X+.55,.04,Z+2.5,1.3,.08,1.5,{c:0xd9a81c,sharp:1});col(X-.1,X+1.2,0,.08,Z+1.75,Z+3.25);
  // two lookouts on legs: the low one runs over to the crane, the high one is the best view
  walkway(X-1.1,X+1.1,Z+3.1,Z+17,3.4,[[X-1.1,Z+3.4,X-1.1,Z+17],[X+1.1,Z+3.4,X+1.1,Z+14.6]]);walkway(X+1.1,X+13,Z+14.6,Z+17,3.4,[[X+1.1,Z+14.6,X+13,Z+14.6],[X-1.1,Z+17,X+13,Z+17]]);
  walkway(X-3,X+3,Z+3.1,Z+8,9.8,[[X-3,Z+3.1,X-3,Z+8],[X+3,Z+3.1,X+3,Z+8],[X-3,Z+8,X+3,Z+8]]);
  for(const[a,b,h]of[[X-2.8,Z+7.8,9.7],[X+2.8,Z+7.8,9.7],[X-.95,Z+16.8,3.3],[X+12.8,Z+14.8,3.3],[X+12.8,Z+16.8,3.3]]){box('crate',a,h/2,b,.28,h,.28,{c:0x7d5a36,sharp:1,uv:1});solidBox(a,b,.28,.28,h)}}
 // planks on posts. Steps go up from one end
 const deck=(x0,x1,z0,z1,y)=>{const lx=x1-x0>z1-z0,L=lx?x1-x0:z1-z0,n=Math.round(L/.55),t=L/n;for(let i=0;i<n;i++){const o=(lx?x0:z0)+t*(i+.5);box('crate',lx?o:(x0+x1)/2,y-.05,lx?(z0+z1)/2:o,lx?t-.05:x1-x0,.1,lx?z1-z0:t-.05,{c:[0xb98a55,0xa67844,0xc79a64][(i*7+(i>>2))%3],sharp:1,uv:1})}col(x0,x1,y-.14,y,z0,z1);for(let o=0;o<=Math.round(L/4);o++)for(const e of[0,1]){const q=o/Math.round(L/4),a=lx?x0+.15+(x1-x0-.3)*q:e?x1-.15:x0+.15,b=lx?e?z1-.15:z0+.15:z0+.15+(z1-z0-.3)*q;cyl('crate',a,(y+.35)/2,b,.13,y+.35,{c:0x6d4c2c,n:10,uv:1});solidBox(a,b,.24,.24,y+.35)}},
 steps=(x,z,dx,dz,y,w=2.4)=>{const n=Math.ceil(y/.085);for(let i=0;i<n;i++){const h=y*(i+1)/n,X=x+dx*i*.17,Z=z+dz*i*.17;box('crate',X,h-.05,Z,dx?.2:w,.1,dz?.2:w,{c:i%2?0xb98a55:0xa67844,sharp:1,uv:1});col(X-(dx?.1:w/2),X+(dx?.1:w/2),0,h,Z-(dz?.1:w/2),Z+(dz?.1:w/2))}};
 deck(58,62,12,33,1.1);steps(60,35.4,0,-1,1.1,3.4);deck(36,58,15,18,1.1);deck(62,84,12,15,1.1);deck(80,84,15,26,1.1);
 // a lamp on a pole, and strings of paper lanterns between poles
 const pole=(x,z,h=3.6)=>{cyl('crate',x,h/2,z,.09,h,{c:0x6d4c2c,n:10,uv:1});solidBox(x,z,.18,.18,h);box('metal',x,h+.02,z,.4,.06,.4,{c:0x28343c,sharp:1})},LC=[0xffb03a,0xff6a4a,0x4ae0c8,0xffe07a],string=(a,b,h=3.5)=>{const n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/1.3),P=[];for(let i=0;i<=n;i++){const k=i/n,y=h-Math.sin(k*Math.PI)*.7,x=a[0]+(b[0]-a[0])*k,z=a[1]+(b[1]-a[1])*k;P.push([x,y,z]);if(i&&i<n)add('glow',new T.SphereGeometry(.13,8,6).scale(1,1.25,1),x,y-.2,z,{c:LC[i%4],glow:1.15})}tube('rubber',P,.014,{c:0x1c2226})};
 {const P=[[63,82],[69,71],[62,60],[64,48],[62,37],[86,55],[89,40],[78,33]];P.forEach(q=>pole(...q));for(const[a,b]of[[0,1],[1,2],[2,3],[3,4],[1,5],[5,6],[6,7],[7,4]])string(P[a],P[b])}
 // stilt huts you can climb on
 const hut=(x,z,c,face=1)=>{const y=1.5,w=5.4,d=4.4;deck(x-w/2,x+w/2,z-d/2,z+d/2,y);steps(x-.9,z+face*(d/2+3.15),0,-face,y,1.6);const wall=(X,Z,W,D)=>{box('crate',X,y+1.15,Z,W,2.3,D,{c,sharp:1,uv:1});col(X-W/2,X+W/2,y,y+2.3,Z-D/2,Z+D/2)};wall(x,z-face*1.8,w-.3,.12);wall(x-2.5,z-face*.2,.12,3.2);wall(x+2.5,z-face*.2,.12,3.2);wall(x+1.4,z+face*1.4,2.2,.12);
  for(const s of[-1,1]){box('paint',x,y+2.85,z+s*1.2,w+.7,.12,3,{rx:s*.42,c:s>0?0x2a8f88:0x237a76,sharp:1});for(let i=0;i<4;i++)col(x-w/2-.3,x+w/2+.3,y+3.4-i*.32-.3,y+3.42-i*.32,z+s*(.35+i*.68)-.36,z+s*(.35+i*.68)+.36)}box('glow',x+2.42,y+1.5,z,.04,.5,.8,{c:0xffc46a,sharp:1,glow:1});lamps.push({x,z,k:1,p:1.2})};
 const lamps=[];hut(34,56,0xd98a5a);hut(47,72,0x7aa6b8);hut(108,66,0xd9b45a);hut(104,34,0xc96a5a);
 // a fishing boat that came in too far
 {const X=108,Z=49,b=(m,x,y,z,w,h,d,c,o={})=>{box(m,X+x,y,Z+z,w,h,d,{c,sharp:1,...o});col(X+x-w/2,X+x+w/2,y-h/2,y+h/2,Z+z-d/2,Z+z+d/2)};b('paint',0,.55,0,11,1.1,3.6,0xc2452e);b('paint',0,1.2,0,11.2,.24,3.8,0xf2e6cf);b('paint',6.3,.75,0,1.6,1.1,2.4,0xc2452e);b('paint',7.4,.95,0,.9,.9,1.2,0xf2e6cf);b('paint',-3,2.4,0,3,2.2,2.6,0xf2e6cf);b('paint',-3,3.6,0,3.5,.2,3.1,0x1c8f8a);box('glow',X-1.47,2.7,Z,.04,.7,1.8,{c:0xffd08a,sharp:1,glow:.9});cyl('crate',X+2,4,Z,.1,5.4,{c:0x6d4c2c,uv:1});solidBox(X+2,Z,.2,.2,6.6);tube('rubber',[[X+2,6.5,Z],[X+5,3.6,Z],[X+7.5,1.4,Z]],.02,{c:0x1c2226});tube('rubber',[[X+2,6.5,Z],[X-1,4.9,Z],[X-3,3.7,Z]],.02,{c:0x1c2226});steps(X+.5,Z+4.55,0,-1,1.32,1.4)}
 // rocks to climb
 const rock=(x,z,r,h)=>{const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=1+.16*Math.sin(a*4+x)+.13*Math.sin(b*5+z)+.1*Math.sin(c*6+a*3);p.setXYZ(i,a*k*r,b*k*h,c*k*r)}g.computeVertexNormals();add('plast',g,x,h*.55,z,{cf:strata,uv:4});for(let i=0;i<5;i++){const y0=h*1.5*i/5,q=r*.92*Math.sqrt(Math.max(.12,1-Math.pow((y0+h*.15-h*.55)/h,2)));col(x-q*.86,x+q*.86,y0,h*1.5*(i+1)/5,z-q*.86,z+q*.86)}shade(x,z,r*2,r*2)};
 for(const[x,z,r,h]of[[24,38,2.4,2.6],[27.6,35.6,1.4,1.3],[96,22,2.2,4.2],[92.6,24.6,1.5,1.7],[46,30,1.6,1.4],[118,40,2,2.4],[56,66,1.5,1.2],[90,66,1.8,1.7],[26,64,2.2,2],[44,12,2,3.6],[72,24,1.5,1.9],[97,57,1.3,1]])rock(x,z,r,h);
 for(let i=0;i<240;i++){const x=rr(12,126),z=rr(41,88);if(cellAt(x,z)!='g'||Math.hypot(x-75,z-46)<14)continue;for(let k=0;k<4;k++)add('leaf',new T.ConeGeometry(.035,rr(.3,.62),3),x+rr(-.2,.2),.18,z+rr(-.2,.2),{rx:rr(-.3,.3),rz:rr(-.3,.3),c:pick([0x5f9a3a,0x86b04a,0xb8b552])})}
 for(const[x,z]of[[56,34],[54,33.4],[98,45],[69.5,33],[42,64]])crate(x,z,rr(.8,1.15));for(const[x,z]of[[66,34],[100,54],[38,62],[84,58]])barrel(x,z);
 // ---- the net shed: x 81 to 108, z 87 to 108 ----
 for(const[x,z]of[[86,92],[94,92],[102,92],[86,103],[94,103],[102,103]])rack(x,z,0,4.8,{full:.6,top:3.4,lv:[.4,2]});for(const[x,z]of[[90,97.6],[99,97.6]])table(x,z,3.4,1.2,0,0xa8794a);crate(106.6,106.6,1);barrel(82.4,106.8);
 // ---- the sea cave ----
 for(let i=0;i<26;i++){const x=rr(21.6,47.4),z=rr(68,104);if(cellAt(x,z)!='k')continue;const h=rr(.4,1.5);add('paint',new T.ConeGeometry(h*.16,h,5),x,h/2,z,{rx:rr(-.2,.2),rz:rr(-.2,.2),c:pick([0x39e0c0,0x2ab0d8]),glow:1.3});add('glow',new T.ConeGeometry(h*.07,h*.7,5),x+.2,h*.35,z,{c:0x5affe0,glow:.8})}
 // ---- lamps: square panels sunk into the ceiling. k: 0 white, 1 warm, 2 red, 3 broken ----
 const tubesL=[[],[],[]],lamp=(x,z,k,p=1.4,y)=>{lamps.push({x,z,k,p});const top=y??topAt(x,z);box('rubber',x,top-.02,z,1.16,.06,.72,{c:0x14181c,sharp:1});if(k<3)for(const o of[-.15,.15])tubesL[k].push([x,top-.055,z+o]);else box('rubber',x,top-.06,z,.94,.02,.5,{c:0x2a3036,sharp:1})};
 const lampGrid=(x0,z0,x1,z1,nx,nz,k,p,y)=>{for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)lamp(x0+(x1-x0)*(i+.5)/nx,z0+(z1-z0)*(j+.5)/nz,typeof k=='function'?k(i,j):k,p*.42,y)};
 lamp(39,127.5,0,1.05);for(const x of[33,45])lamps.push({x,z:127.5,k:0,p:.36});lampGrid(51,111,75,129,3,2,1,6);lamp(63,106,1,.9);lamp(63,96,1,.8);
 for(let r=0;r<ROWS;r+=3)for(let c=0;c<COLS;c+=3)if(OUT.includes(at(c,r)))lamps.push({x:c*C+1.5,z:r*C+1.5,k:1,p:.95});
 lampGrid(81,87,108,108,3,2,1,3.4);for(const[x,z]of[[25,74],[25,86],[25,98],[35,102],[45,98],[45,87]])lamps.push({x,z,k:0,p:1.2});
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
 stencil('SAFE',2.8,.9,63,3.2,128.95,Math.PI,'#1f7a50');
 const arrow=(t,x,y,z,ry,c='#12325a')=>sign(t,1.9,.34,x,y,z,ry,{bg:c,fg:'#fff',fs:74});arrow('OUTSIDE',58.6,2.1,111.05,0,'#1f7a50');arrow('CLIMB UP',77.6,1.5,49.4,0,'#a8730f');box('metal',77.6,.75,49.36,.07,1.5,.04,{c:0x59626a,sharp:1});
 // ---- working elevators, joined in pairs ----
 const lifts=[].map(([c,r,name,to,flip])=>{const x=c*C+1.5,z=r*C+1.5,f=flip?-1:1,F=z+f*1.5,K=z-f*1.5;box('steel',x,H/2,K+f*.05,C,H,.1,{c:0x9aa09c});col(c*C,(c+1)*C,0,H,Math.min(K,K+f*.12),Math.max(K,K+f*.12));for(const e of[-1,1]){box('steel',x+e*1.42,H/2,z,.12,H,C,{c:0x9aa09c});box('steel',x+e*1.2,H/2,F,.6,H,.16,{c:0x777f7a});col(x+e*1.2-.3,x+e*1.2+.3,0,H,F-.08,F+.08);col(x+e*1.42-.06,x+e*1.42+.06,0,H,r*C,F)}box('steel',x,2.8,F,1.9,.8,.16,{c:0x777f7a});box('glow',x,3.1,z,1.4,.02,1.4,{c:0xfff2d8,glow:1.4});sign('TO '+name.toUpperCase(),1.9,.3,x,2.72,F+f*.09,flip?Math.PI:0,{glow:1,bg:'#10181a',fg:'#ffd76a',fs:44});
  const soon=false;if(soon){sign('MINES\nCOMING SOON',1.7,.72,x,1.5,F+f*.075,flip?Math.PI:0,{glow:1,bg:'#1a1206',fg:'#ffc83a',fs:74});for(const y of[.85,2.15])for(let i=0;i<9;i++)box('paint',x-.84+i*.21,y,F+f*.05,.2,.16,.05,{c:i%2?0x14171a:0xe0a81c,sharp:1})}
  const slab=[-1,1].map(s=>{const g=new RoundedBoxGeometry(.92,2.42,.07,1,.01);g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(.2),3));const m=new T.Mesh(g,mats.steel);m.position.set(x+s*.455,1.21,F-f*.02);m.castShadow=m.receiveShadow=true;scene.add(m);return m}),gate=col(x-.95,x+.95,0,2.45,Math.min(F-f*.06,F+f*.04),Math.max(F-f*.06,F+f*.04));let gap=0;return{c,r,x,z,name,to,gate,soon,flip:!!flip,move(open,dt){gap=Math.max(0,Math.min(.75,gap+(open?1:-1)*dt*1.3));gate.off=gap>.5;slab.forEach((m,i)=>m.position.x=x+(i?1:-1)*(.455+gap))}}});
 // ---- merge ----
 mats.turf=mats.std({vertexColors:true,roughness:.95});mats.oil=mats.std({vertexColors:true,roughness:.07});mats.leaf=mats.std({vertexColors:true,roughness:.6});mats.glassy=mats.std({vertexColors:true,roughness:.1});let tris=0;
 for(const id in parts){const k=id.split('|')[0],g=mergeGeometries(parts[id]);tris+=g.attributes.position.count/3;const m=new T.Mesh(g,mats[k]);m.castShadow=!['floor','ceil','glow'].includes(k);m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m)}
 {const m=new T.Mesh(mergeGeometries(shades),shadeMat);m.renderOrder=1;scene.add(m)}

 const fc=document.createElement('canvas');fc.width=750;fc.height=600;const ft=new T.CanvasTexture(fc);ft.colorSpace=T.SRGBColorSpace;{const m=new T.Mesh(new T.PlaneGeometry(3,2.4),new T.MeshBasicMaterial({map:ft}));m.position.set(74.93,1.7,115.6);m.rotation.y=-Math.PI/2;scene.add(m)}
 const all=[];scene.children.slice(first).forEach(o=>{if(o.isInstancedMesh||!o.geometry&&!o.isGroup)return;let x=o.position.x,z=o.position.z;if(o.isMesh&&x==0&&z==0){o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;if(b.max.x-b.min.x>130)return;x=(b.min.x+b.max.x)/2;z=(b.min.z+b.max.z)/2}all.push([o,zoneAt(x,z),x,z])});

 const api={feed:{canvas:fc,tex:ft},near,col,mid,tris,lifts,sign,topAt,
  cull(e){const q=zoneAt(e.x,e.z);for(const[o,k,x,z]of all)o.visible=k==q&&!o.userData.hid&&Math.hypot(x-e.x,z-e.z)<175;return q},
  update(t,U){const g=U.g.value,v=[g.x,g.y,g.z];tubeMats.forEach((m,k)=>m.color.setHex([0xe8f4ff,0xfff0cc,0xff3018][k]).multiplyScalar(.05+v[k]*1.6))}};
 api.keep=q=>{let n=0;for(const[o,k]of all)if(k!=q&&o.isMesh&&o.geometry.attributes.position.count>300){o.geometry.dispose();n++}return n};
 return api}
