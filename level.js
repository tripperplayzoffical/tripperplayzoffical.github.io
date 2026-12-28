// Map, geometry, props, baked light grid, power cells, elevator.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {U,fbm} from './materials.js';
export const C=3,H=3.2;
const LAB=[
'##################################',
'#WWWWW#OOOOO#LLLLL#RRRRR#XXXXXXXX#',
'#WWWWW#OOOOO#LLLLL#RRRRR#XXXXXXXX#',
'#WWWWWvOOOOOvLLLLLvRRRRRvXXXXXXXX#',
'#WWWWW#OOOOO#LLLLL#RRRRR#XXXXXXXX#',
'###D#####D#####D#####D######D#####',
'#.......................#GGGGGGGG#',
'#.######.###E###.######.#GGGGGGGG#',
'#.#MMMM#.#SSSSS#.#KKKK#.#GGGGGGGG#',
'#.DMMMM#.#SSSSS#.#KKKKD.#GGGGGGGG#',
'#.#MMMMv.DSSSSSD.vKKKK#.DGGGGGGGG#',
'#.#MMMM#.#SSSSS#.#KKKK#.#GGGGGGGG#',
'#.######.#######.######.#GGGGGGGG#',
'#.......................#GGGGGGGG#',
'####D######D####.#D#########D#####',
'#TTTTTT#PPPPPPP#.#CCCCCC#IIIIIIII#',
'#TTTTTTvPPPPPPPv.vCCCCCCvI##II##I#',
'#TTTTTT#PPPPPPP#.#CCCCCC#I##II##I#',
'#TTTTTT#PPPPPPP#.#CCCCCC#IIIIIIII#',
'################A#################',
'##########BBBBBBBBBBBB############',
'##########BBBBBBBBBBBB############',
'##########BBBBBBBBBBBB############',
'##########BBBBBBBBBBBB############',
'##########BBBBBBBBBBBB############',
'##################################'];
export const COLS=100,ROWS=86,SAFE='BAQYZJVhes';
export const ROOMS={W:'Primate ward',O:'Surgery',L:'Specimen lab',R:'Server room',M:'Morgue',S:'Elevator hall',K:'Records',T:'Storage',P:'Pump room',C:'Containment',X:'Security',G:'Parking garage',I:'Tunnels',B:'Lobby',H:'Main hall',N:'Control room',Q:'Shop',Y:'Staff HQ',e:'Map loader',s:'Sandbox',Z:'Monster room',U:'Storage sublevel',J:'BTM lobby',k:'The backrooms',c:'School hallway',d:'Classroom',y:'Gym',m:'Supermarket',w:'Stock room',f:'Freezer room','.':'Corridor',V:'Mine entrance',q:'Mines',i:'Diamond mine',r:'Ruby mine',h:'Staff entrance'};
export const ZONES=[{id:'lab',x0:0,y0:0,x1:76,y1:32,w:'wall',f:'floor',c:'ceil'},{id:'sub',x0:0,y0:34,x1:30,y1:54,w:'wall',f:'conc',c:'ceil'},{id:'tun',x0:32,y0:34,x1:62,y1:56,w:'conc',f:'conc',c:'conc'},{id:'btm',x0:64,y0:34,x1:80,y1:46,w:'wall',f:'floor',c:'ceil'},{id:'back',x0:0,y0:57,x1:32,y1:84,w:'wallY',f:'carpet',c:'ceilY'},{id:'school',x0:34,y0:57,x1:68,y1:84,w:'wallS',f:'floorS',c:'ceil'},{id:'market',x0:70,y0:57,x1:98,y1:83,w:'wallM',f:'floorM',c:'ceilY'},{id:'mine',x0:77,y0:0,x1:100,y1:16,w:'rock',f:'rock',c:'rock'},{id:'deep',x0:77,y0:16,x1:100,y1:33,w:'rock2',f:'rock2',c:'rock2'},{id:'staff',x0:81,y0:34,x1:96,y1:46,w:'wall',f:'floor',c:'ceil'},{id:'sand',x0:64,y0:47,x1:98,y1:56,w:'wallN',f:'floorN',c:'ceilY'}];
// some rooms look different from the rest of their map
const SKIN={Y:['wallT','floorT','ceilT'],s:['wallN','floorN','ceilY']};for(const k of'BAQZVeh')SKIN[k]=['wallC','floorC','ceilY'];;
const g0=Array.from({length:ROWS},()=>Array(COLS).fill('#')),put=(c,r,k)=>g0[r][c]=k,fill=(a,b,c,d,k)=>{for(let y=b;y<=d;y++)for(let x=a;x<=c;x++)g0[y][x]=k};
LAB.forEach((r,j)=>[...r].forEach((k,i)=>put(i,j,k)));
fill(34,2,74,24,'H');put(33,10,'D');put(33,17,'D');put(33,2,'v');put(44,1,'E');put(64,1,'E');fill(52,10,57,14,'#');fill(53,11,56,13,'N');put(54,14,'D');put(52,12,'v');put(57,12,'v');
put(22,22,'A');fill(23,22,32,22,'.');put(33,22,'D');fill(1,20,8,24,'Q');put(9,22,'A');fill(2,27,8,28,'h');put(4,26,'h');put(4,29,'E');fill(83,36,92,43,'Y');put(27,23,'A');fill(24,24,31,28,'e');fill(65,48,96,54,'s');put(87,35,'E');put(20,19,'E');put(4,25,'A');fill(10,26,21,30,'Z');put(16,25,'A');
fill(1,36,28,52,'U');put(14,35,'E');put(24,35,'E');fill(9,36,9,52,'#');put(9,40,'D');put(9,48,'D');fill(19,44,28,44,'#');put(22,44,'D');put(26,44,'v');fill(18,44,18,52,'#');put(18,48,'D');
for(const y of[37,43,49,54])fill(33,y,60,y,'I');for(const x of[33,40,47,54,60])fill(x,37,x,54,'I');fill(44,41,50,45,'I');fill(36,47,38,51,'I');fill(56,38,58,41,'I');put(36,36,'E');
fill(65,35,78,44,'J');
fill(1,59,30,82,'k');{let q=5;const n=()=>(q=q*16807%2147483647)/2147483647;for(let y=61;y<82;y+=3)for(let x=3;x<30;x+=3){const t=n();if(t<.42)fill(x,y,Math.min(30,x+1),y,'#');else if(t<.84)fill(x,y,x,Math.min(82,y+1),'#')}const ok=new Set(['1,59']),l=[[1,59]];for(const[x,y]of l)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(g0[y+b][x+a]=='k'&&!ok.has(x+a+','+(y+b))){ok.add(x+a+','+(y+b));l.push([x+a,y+b])}for(let y=59;y<83;y++)for(let x=1;x<31;x++)if(g0[y][x]=='k'&&!ok.has(x+','+y))put(x,y,'#')}
fill(35,69,66,70,'c');fill(50,59,51,82,'c');for(const[a,b,c,d]of[[35,59,41,67],[43,59,48,67],[53,59,59,67],[61,59,66,67],[35,72,41,82],[43,72,48,82]])fill(a,b,c,d,'d');fill(53,72,66,82,'y');for(const[c,r]of[[38,68],[45,68],[56,68],[63,68],[38,71],[45,71],[56,71],[63,71],[49,63],[52,63],[49,77],[52,77],[42,62],[60,62],[42,77]])put(c,r,'D');
fill(71,59,96,74,'m');fill(71,76,82,80,'w');fill(84,76,96,80,'f');put(75,75,'D');put(80,75,'D');put(90,75,'D');put(83,78,'D');
fill(80,3,86,6,'V');put(82,2,'E');put(85,2,'E');put(80,17,'E');
const cave=(x0,y0,x1,y1,k,seed)=>{let q=seed;const n=()=>(q=q*16807%2147483647)/2147483647;fill(x0,y0,x1,y1,k);for(let y=y0+1;y<y1;y++)for(let x=x0+1;x<x1;x++)if(n()<.2)put(x,y,'#')};
cave(88,1,98,14,'q',7);cave(79,8,87,14,'q',11);fill(87,4,88,5,'q');fill(82,7,83,8,'q');cave(79,18,87,31,'i',23);fill(79,18,82,20,'i');cave(90,18,98,31,'r',31);put(88,24,'D');put(89,24,'r');fill(86,24,87,24,'i');fill(90,24,91,24,'r');
{const seen=new Set(),L=[[82,4],[80,18]];L.forEach(p=>seen.add(p+''));for(const[x,y]of L)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=g0[y+b]?.[x+a],i=[x+a,y+b]+'';if('VqirD'.includes(k)&&!seen.has(i)){seen.add(i);L.push([x+a,y+b])}}for(let y=0;y<33;y++)for(let x=77;x<100;x++)if('qir'.includes(g0[y][x])&&!seen.has([x,y]+''))put(x,y,'#')}
export const MAP=g0.map(r=>r.join(''));
export const zoneAt=(x,z)=>{const c=x/C,r=z/C;return ZONES.findIndex(q=>c>=q.x0&&c<q.x1&&r>=q.y0&&r<q.y1)};
const at=(c,r)=>MAP[r]?.[c]??'#';export const cellAt=(x,z)=>at(Math.floor(x/C),Math.floor(z/C));
const BOOTHS=[['The Orderly','sees you'],['The Foreman','always knows where you are'],['Hush','blind, hears you'],['Pip','fits in vents, hates light'],['Subject 9','moves when you look away'],['Test Pattern','teleports, keep moving']];
export function buildLevel(scene,mats){
 let seed=99;const R=()=>(seed=(seed*16807)%2147483647)/2147483647,rr=(a,b)=>a+R()*(b-a),pick=a=>a[R()*a.length|0];
 const first=scene.children.length,parts={},boxes=[],grid=Array.from({length:COLS*ROWS},()=>[]),mid={};
 const col=(x0,x1,y0,y1,z0,z1)=>{const b={x0,x1,y0,y1,z0,z1};for(let r=Math.floor((z0-.6)/C);r<=Math.floor((z1+.6)/C);r++)for(let c=Math.floor((x0-.6)/C);c<=Math.floor((x1+.6)/C);c++)if(r>=0&&c>=0&&r<ROWS&&c<COLS)grid[r*COLS+c].push(b);boxes.push(b);return b};
 const near=(x,z)=>grid[clampI(z/C,ROWS)*COLS+clampI(x/C,COLS)],clampI=(v,n)=>Math.max(0,Math.min(n-1,Math.floor(v)));
 const col3=new T.Color(),m4=new T.Matrix4(),q=new T.Quaternion(),eu=new T.Euler();
 function add(mat,g,x,y,z,o={}){if(g.index)g=g.toNonIndexed();eu.set(o.rx||0,o.ry||0,o.rz||0);m4.compose(new T.Vector3(x,y,z),q.setFromEuler(eu),new T.Vector3(1,1,1));g.applyMatrix4(m4);const p=g.attributes.position,n=g.attributes.normal,s=o.uv||3,uv=new Float32Array(p.count*2),cl=new Float32Array(p.count*3);col3.set(o.c??0xffffff);
  for(let i=0;i<p.count;i+=3){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));for(let j=i;j<i+3;j++){const X=p.getX(j),Y=p.getY(j),Z=p.getZ(j);uv[j*2]=(ay>ax&&ay>az?X:ax>az?Z:X)/s;uv[j*2+1]=(ay>ax&&ay>az?Z:Y)/(mat.startsWith('wall')?H:s);cl[j*3]=col3.r*(o.glow||1);cl[j*3+1]=col3.g*(o.glow||1);cl[j*3+2]=col3.b*(o.glow||1)}}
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
  if(k=='#'){if([[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>at(c+a,r+b)!='#'))col(c*C,c*C+C,0,H,r*C,r*C+C);continue}
  const Q=SKIN[at(c,r)]||[Z.w,Z.f,Z.c];quad(Q[1],C,C,x,0,z,{rx:-Math.PI/2});if(k!='v')quad(Q[2],C,C,x,H,z,{rx:Math.PI/2});
  if(ROOMS[k]){const m=mid[k]??={x:0,z:0,n:0};m.x+=x;m.z+=z;m.n++}
  for(const[a,b,ry]of[[1,0,-Math.PI/2],[-1,0,Math.PI/2],[0,1,Math.PI],[0,-1,0]])if(at(c+a,r+b)=='#'){quad(Q[0],C,H,x+a*C/2,H/2,z+b*C/2,{ry});if(k!='v'&&k!='D'&&!Z.w.startsWith('rock'))box('rubber',x+a*(C/2-.012),.06,z+b*(C/2-.012),a?.024:C,.12,a?C:.024,{c:0x1b1f1d,sharp:1})}
  if(k=='D'||k=='v'){const along=at(c,r-1)!='#',w=k=='D'?1.9:1.25,h=k=='D'?2.62:1.02,s=(C-w)/2;
   const put=(mat,off,y,wd,hh,len,o={})=>{along?box(mat,x+off,y,z,wd,hh,len,o):box(mat,x,y,z+off,len,hh,wd,o)},cc=(off,wd,y0,y1)=>along?col(x+off-wd/2,x+off+wd/2,y0,y1,z-C/2,z+C/2):col(x-C/2,x+C/2,y0,y1,z+off-wd/2,z+off+wd/2);
   for(const e of[-1,1]){put(k=='D'?Q[0]:'metal',e*(w/2+s/2),H/2,s,H,C-.02,{sharp:1,c:k=='D'?0xffffff:0x777d7a});cc(e*(w/2+s/2),s,0,H)}
   put(k=='D'?Q[0]:'metal',0,(h+H)/2,w,H-h,C-.02,{sharp:1,c:k=='D'?0xffffff:0x777d7a});cc(0,w,h,H);
   for(const e of[-1,1]){const fr=(o1,y,wd,hh)=>along?box('paint',x+o1,y,z+e*(C/2),wd,hh,.1,{c:k=='D'?0x55605a:0xb98a1c}):box('paint',x+e*(C/2),y,z+o1,.1,hh,wd,{c:k=='D'?0x55605a:0xb98a1c});fr(-w/2,h/2,.12,h);fr(w/2,h/2,.12,h);fr(0,h,w+.12,.12);
    if(k=='v'){const wl=(o1,wd,y,hh)=>along?box('wall',x+o1,y,z+e*(C/2+.004),wd,hh,.02,{sharp:1}):box('wall',x+e*(C/2+.004),y,z+o1,.02,hh,wd,{sharp:1});wl(-(w/2+s/2),s,H/2,H);wl(w/2+s/2,s,H/2,H);wl(0,w,(h+H)/2,H-h)}}
   if(k=='D'){if(c==4&&r==25)continue;const o=w/2-.08;along?box('paint',x+o,1.28,z-.6,.07,2.5,1.7,{c:0x6d7d74}):box('paint',x-.6,1.28,z+o,1.7,2.5,.07,{c:0x6d7d74})}}}
 for(const k in mid){mid[k].x/=mid[k].n;mid[k].z/=mid[k].n}
 // ---- pipes and trays along corridors ----
 for(const r of[6,13])for(const[dz,rad,y,c]of[[-1.2,.09,2.95,0x7c8580],[-.95,.05,3,0x8a3b2a],[1.2,.07,2.98,0x59635e]]){add('paint',new T.CylinderGeometry(rad,rad,C*23,10),C*12.5,y,r*C+1.5+dz,{rz:Math.PI/2,c});for(let i=1;i<23;i+=2)box('metal',i*C+1.5,3.08,r*C+1.5+dz,.05,.24,rad*2+.05,{c:0x777777})}
 for(const c of[1,8,16,23]){add('paint',new T.CylinderGeometry(.08,.08,C*6,10),c*C+.35,2.95,10*C,{rx:Math.PI/2,c:0x737c77});for(let i=0;i<6;i++)box('metal',c*C+2.6,3.02,(7.5+i)*C,.3,.04,.05,{c:0x888888});box('paint',c*C+2.6,3.05,10*C,.28,.05,C*6,{c:0x3b423e})}
 // ---- props ----
 // coloured guide lines on the corridor floors, and a light strip over every room door in the same colour
 const TINT={W:0xff8a3a,O:0xff3a3a,L:0x4be3a0,R:0x3aa0ff,M:0xb48aff,S:0x35ffd5,K:0xffd23a,T:0xc9a05a,P:0x3ad0ff,C:0xff3ab0,X:0xff5a3a,G:0xf0f0f0,I:0xffa02a};
 [[6,'WOLR'],[13,'TPCI']].forEach(([rw,ks])=>[...ks].forEach((k,i)=>box('glow',12.5*C,.008,rw*C+1.02+i*.14,23*C-1.2,.006,.045,{c:TINT[k],sharp:1,glow:.42})));
 {const D={W:[3,5,1],O:[9,5,1],L:[15,5,1],R:[21,5,1],X:[28,5,1],T:[4,14,-1],P:[11,14,-1],C:[18,14,-1]};for(const k in D){const[c,rw,s]=D[k],z=s>0?(rw+1)*C+.06:rw*C-.06;box('glow',c*C+1.5,2.72,z,2,.05,.05,{c:TINT[k],sharp:1,glow:1.5});for(const e of[-1,1])box('glow',c*C+1.5+e*1.04,1.35,z,.04,2.6,.04,{c:TINT[k],sharp:1,glow:1.1})}}
 // big square air ducts and cable bundles
 for(const rw of[6,13]){for(let i=0;i<7;i++){const x=(2.5+i*3.3)*C;box('steel',x,2.86,rw*C+.62,C*2.6,.42,.52,{c:0x6f7a7c,sharp:1});box('steel',x+C*1.3,2.86,rw*C+.62,.08,.5,.6,{c:0x4a5456,sharp:1});box('rubber',x,2.64,rw*C+.62,.7,.02,.3,{c:0x101416,sharp:1})}for(let i=0;i<4;i++)add('rubber',new T.CylinderGeometry(.022,.022,C*23,6),C*12.5,2.72-i*.05,rw*C+2.86,{rz:Math.PI/2,c:[0x2a2f33,0x7a1f18,0x1f3f6a,0x2a2f33][i]})}
 const solidBox=(x,z,w,d,h)=>{col(x-w/2,x+w/2,0,h,z-d/2,z+d/2);shade(x,z,w,d)};
 function table(x,z,ry=0,o={}){const w=ry?.8:1.8,d=ry?1.8:.8;box('metal',x,.86,z,w,.05,d);box('metal',x,.3,z,w-.12,.03,d-.12,{c:0x9a9a9a});for(const a of[-1,1])for(const b of[-1,1])cyl('metal',x+a*(w/2-.07),.43,z+b*(d/2-.07),.022,.86,{n:8});solidBox(x,z,w,d,.89);if(!o.bare)clutter(x,.885,z,w,d)}
 function clutter(x,y,z,w,d){for(let i=0;i<5;i++){const a=x+rr(-w/2+.15,w/2-.15),b=z+rr(-d/2+.15,d/2-.15),t=R();if(t<.35)cyl('glassy',a,y+.07,b,.035,.14,{c:pick([0x7a9a55,0x9a3322,0x8aa0a0]),n:12});else if(t<.6)box('cloth',a,y+.012,b,.21,.02,.28,{ry:R()*3,c:0xb8b19a});else if(t<.8){box('rubber',a,y+.06,b,.26,.12,.2,{ry:R(),c:0x3a4844})}else cyl('metal',a,y+.03,b,.1,.05,{r2:.13})}}
 function cage(x,z,open){const s=1.15,h=1.25;box('metal',x,.05,z,s,.1,s,{c:0x8b8b80});box('metal',x,h,z,s,.05,s,{c:0x8b8b80});for(let i=0;i<=8;i++){const t=-s/2+s*i/8;for(const[a,b]of[[t,-s/2],[-s/2,t],[s/2,t]])cyl('metal',x+a,h/2,z+b,.013,h,{n:6});if(!open)cyl('metal',x+t,h/2,z+s/2,.013,h,{n:6});else cyl('metal',x-s/2-.02-(i*.105),h/2,z+s/2+i*.09,.013,h,{n:6})}solidBox(x,z,s,s,h+.03);for(let i=0;i<6;i++)box('cloth',x+rr(-.4,.4),.11,z+rr(-.4,.4),.3,.02,.04,{ry:R()*3,c:0x8d7a3d})}
 function locker(x,z,ry){for(let i=0;i<3;i++){const o=(i-1)*.46,a=ry?0:o,b=ry?o:0,w=ry?.5:.44,d=ry?.44:.5,tilt=R()>.75;box('paint',x+a,.95,z+b,w,1.9,d,{c:pick([0x5d7a6c,0x5b7168,0x64786a])});for(let j=0;j<4;j++)for(const e of[-1,1])ry?box('rubber',x+a+e*w/2,1.6+j*.05,z+b,.012,.014,.22,{c:0x0b0d0c}):box('rubber',x+a,1.6+j*.05,z+b+e*d/2,.22,.014,.012,{c:0x0b0d0c})}ry?solidBox(x,z,.5,1.4,1.9):solidBox(x,z,1.4,.5,1.9)}
 function crate(x,z,s=.8){const ry=rr(-.2,.2);box('conc',x,s/2,z,s,s,s,{ry,c:0x8d6b40,uv:1.2});for(const y of[.05,s-.05])box('metal',x,y,z,s+.02,.07,s+.02,{ry,c:0x555049});solidBox(x,z,s,s,s)}
 function barrel(x,z){const c=pick([0x8a3a1e,0x9a7a1a,0x43604f]);cyl('paint',x,.45,z,.3,.9,{c,n:20});for(const y of[.03,.3,.6,.88])add('metal',new T.TorusGeometry(.3,.014,6,20),x,y,z,{rx:Math.PI/2,c:0x777777});solidBox(x,z,.54,.54,.9)}
 function gurney(x,z,ry,body){const w=ry?1.9:.7,d=ry?.7:1.9;box('metal',x,.62,z,w,.05,d);box('cloth',x,.7,z,w-.06,.1,d-.06,{c:0x9aa195});for(const a of[-1,1])for(const b of[-1,1]){cyl('metal',x+a*(w/2-.08),.34,z+b*(d/2-.08),.018,.56,{n:8});add('rubber',new T.TorusGeometry(.05,.02,6,12),x+a*(w/2-.08),.06,z+b*(d/2-.08),{c:0x111111})}
  if(body){const g=new T.SphereGeometry(1,20,14),p=g.attributes.position;for(let i=0;i<p.count;i++){let X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);const l=Z;let ww=.24+.06*Math.cos(l*5),hh=.2+.05*Math.cos(l*7)+(l>.72?.04:0);p.setXYZ(i,X*ww*(1+.12*Math.sin(Z*19)),Math.max(-.02,Y*hh+.012*Math.sin(X*30+Z*14)),Z*.86)}g.computeVertexNormals();add('cloth',g,x,.75,z,{ry:ry?Math.PI/2:0,c:0xb9b5a4})}solidBox(x,z,w,d,.75)}
 function tank(x,z,g){cyl('metal',x,.2,z,.5,.4,{n:24,c:0x777f7b});cyl('metal',x,2.55,z,.5,.5,{n:24,c:0x777f7b});tanks.push([x,z,g]);tube('rubber',[[x+.3,2.8,z],[x+.5,3,z+.2],[x+.4,3.2,z+.4]],.04,{c:0x222222});solidBox(x,z,.95,.95,2.8)}
 function rack(x,z,ry){const w=ry?.9:.65,d=ry?.65:.9;box('paint',x,1.05,z,w,2.1,d,{c:0x20262a});for(let i=0;i<11;i++){const y=.25+i*.165;for(const e of[-1,1]){ry?box('metal',x,y,z+e*(d/2),w-.1,.12,.02,{c:0x3b4247}):box('metal',x+e*(w/2),y,z,.02,.12,d-.1,{c:0x3b4247});for(let j=0;j<4;j++)if(R()>.55){const o=-.3+j*.05,cc=pick([0x20ff60,0x20ff60,0xff8a10,0xff2010]);ry?box('glow',x+o,y,z+e*(d/2+.012),.014,.014,.006,{c:cc,sharp:1,glow:2}):box('glow',x+e*(w/2+.012),y,z+o,.006,.014,.014,{c:cc,sharp:1,glow:2})}}}solidBox(x,z,w,d,2.1)}
 function shelf(x,z,ry,files){const w=ry?.5:2.2,d=ry?2.2:.5;for(let i=0;i<4;i++){const y=.12+i*.6;box('metal',x,y,z,w,.03,d);for(let j=0;j<9;j++)if(R()>.3){const o=-.95+j*.23,h=rr(.2,.42),t=rr(.12,.2),c=files?pick([0x8a7c5c,0x7d6b48,0x5b2f26,0x39493f]):pick([0x8b7a55,0x44524c,0x6e6e68]);ry?box('cloth',x,y+.015+h/2,z+o,.34,h,t,{c}):box('cloth',x+o,y+.015+h/2,z,t,h,.34,{c})}}for(const a of[-1,1])for(const b of[-1,1])box('metal',x+a*w/2,1.05,z+b*d/2,.04,2.1,.04);solidBox(x,z,w,d,2.1)}
 const tanks=[],P=(c,r)=>[c*C+1.5,r*C+1.5];
 // ---- the reactor, in the middle of the elevator hall ----
 const RX=12*C+1.5,RZ=9*C+2.6;cyl('steel',RX,.18,RZ,2.1,.36,{c:0x59646a,n:32});cyl('steel',RX,.42,RZ,1.5,.14,{c:0x39434a,n:32});cyl('steel',RX,2.98,RZ,1.5,.44,{c:0x59646a,n:32});for(let i=0;i<6;i++){const a=i/6*6.283+.5;box('steel',RX+Math.cos(a)*1.3,1.7,RZ+Math.sin(a)*1.3,.14,2.6,.14,{c:0x2f383d,ry:-a});box('glow',RX+Math.cos(a)*1.385,1.7,RZ+Math.sin(a)*1.385,.02,2,.05,{c:0x35ffd5,ry:-a,sharp:1,glow:1.1});tube('rubber',[[RX+Math.cos(a)*1.8,.3,RZ+Math.sin(a)*1.8],[RX+Math.cos(a)*2.3,.12,RZ+Math.sin(a)*2.3],[RX+Math.cos(a+.3)*3,.05,RZ+Math.sin(a+.3)*3]],.06,{c:0x15191b})}add('glow',new T.TorusGeometry(2.1,.03,6,48),RX,.37,RZ,{rx:Math.PI/2,c:0x35ffd5,glow:1.3});solidBox(RX,RZ,3,3,3.2);
 const desk2=(x,z,ry,c=0x4be3a0)=>{const L=(lx,lz)=>[x+lx*Math.cos(ry)+lz*Math.sin(ry),z-lx*Math.sin(ry)+lz*Math.cos(ry)];box('steel',x,.45,z,1.9,.9,.6,{c:0x3c474c,ry});const[a,b]=L(0,.12);box('steel',a,.96,b,1.9,.08,.5,{c:0x59646a,ry,rx:0});for(let i=0;i<3;i++){const[q,w]=L(-.6+i*.6,-.2);box('rubber',q,1.28,w,.54,.42,.05,{c:0x0f1315,ry});const[e,f]=L(-.6+i*.6,-.17);box('glow',e,1.28,f,.47,.34,.01,{c,ry,sharp:1,glow:.35+.25*i})}for(let i=0;i<14;i++){const[q,w]=L(-.8+i*.12,.16);box('glow',q,1.005,w,.05,.012,.05,{c:pick([0xff4a2a,0x35ffd5,0xffc83a,0x333a3e]),ry,sharp:1,glow:.8})}const h=Math.abs(Math.sin(ry))>.7;solidBox(x,z,h?.7:1.9,h?1.9:.7,1.4)};
 desk2(...P(10.1,8.6),Math.PI/2);desk2(...P(13.9,8.6),-Math.PI/2);desk2(...P(20,15.1),0,0xff3ab0);desk2(P(26,1)[0],P(26,1.2)[1],0,0xff5a3a);desk2(...P(5,9),0,0xb48aff);desk2(...P(8,1.0),0,0xff5a5a);
 // ward
 for(const c of[1,2,4,5]){let[x,z]=P(c,1);cage(x,z-.75,R()>.5)}for(const r of[2,4]){let[x,z]=P(1,r);cage(x-.75,z,1);[x,z]=P(5,r);cage(x+.7,z,R()>.5)}table(...P(3,2.7),0);
 // surgery
 {const[x,z]=P(9,2.4);gurney(x,z,0,1);cyl('metal',x,2.75,z,.03,.9);cyl('paint',x,2.28,z,.46,.1,{r2:.2,n:24,c:0xb0b8b4});cyl('glow',x,2.225,z,.36,.015,{c:0xfff4d8,glow:1.6,n:24});table(x+1.6,z-.2,1);table(...P(7.1,1),1);table(...P(10.9,1.4),1);gurney(...P(7.2,3.9),0,0);locker(P(9,1)[0],P(9,1)[1]-1.2,0);for(const e of[-1.1,1.2]){cyl('metal',x+e,.95,z+1.1,.014,1.9,{n:6});box('cloth',x+e+.1,1.7,z+1.1,.14,.26,.04,{c:0x7a2018});tube('rubber',[[x+e+.1,1.57,z+1.1],[x+e*.7,1,z+.8],[x+e*.2,.82,z+.4]],.006,{c:0x661008})}}
 // lab
 for(let i=0;i<4;i++){const[x,z]=P(13+i+(i>1?1:0),1);tank(x,z-.7,i)}table(...P(14,3),0);table(...P(16,3),0);locker(P(17,4)[0]+1.2,P(17,4)[1],1);locker(P(13,4)[0]-1.2,P(13,4)[1]-.6,1);
 // servers
 for(const c of[20,22])for(const r of[1,2,3.3])rack(...P(c,r),0);for(const r of[1,2])rack(P(23,r)[0]+.9,P(23,r)[1],0);table(P(19,4)[0],P(19,4)[1]+.9,0);
 // morgue drawers
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){const x=P(3+i,8)[0]-.75,y=.5+j*.85,z=8*C+.1;for(const e of[0,1.5]){box('metal',x+e,y,z,1.4,.78,.2);box('rubber',x+e,y+.02,z+.13,.3,.05,.05,{c:0x111111});box('cloth',x+e-.4,y+.2,z+.105,.2,.12,.01,{c:0xc8c2ac})}}col(3*C,7*C,0,2.7,8*C,8*C+.2);gurney(...P(4,10.6),0,1);gurney(...P(5.4,10.2),0,1);gurney(...P(6,11),1,0);
 // records
 for(const r of[8.2,11])for(const c of[18.6,20.8])shelf(...P(c,r),0,1);shelf(P(18,9.4)[0]-1.1,P(18,9.4)[1],1,1);table(...P(20,9.6),0);
 // storage
 for(const[c,r]of[[1,15],[1.35,15.1],[1,15.4],[6,18],[5.6,18],[6,17.6],[1,18],[3,18.1]])crate(...P(c,r),rr(.6,1));for(const[c,r]of[[6,15],[5.7,15.1],[6,15.3],[1.1,17.2],[3.5,18.1]])barrel(...P(c,r));shelf(...P(3,16.6),0);shelf(...P(5,16.6),0);
 // pumps
 for(const[c,r]of[[9,17],[11,17.4],[13,17],[13.8,15.4]]){const[x,z]=P(c,r);cyl('paint',x,.55,z,.5,1,{c:0x4f6a5c,n:24});add('paint',new T.SphereGeometry(.5,24,10,0,7,0,1.57),x,1.05,z,{c:0x4f6a5c});box('conc',x,.06,z,1.3,.12,1.3);tube('paint',[[x,1.4,z],[x,2.4,z],[x+.4,2.8,z+.2],[x+1.6,2.9,z+.3]],.1,{c:0x7a3c28});add('metal',new T.TorusGeometry(.18,.02,8,20),x,1.72,z+.16,{c:0xa02a1a});solidBox(x,z,1.1,1.1,1.5)}barrel(...P(14,18.1));barrel(...P(8,15));
 // containment
 for(const[c,r]of[[19,16],[22,16]]){const[x,z]=P(c,r);for(const a of[-1.4,1.4])for(const b of[-1.2,1.2])box('paint',x+a,1.6,z+b,.12,3.2,.12,{c:0x9a7a1a});for(let i=0;i<10;i++){const o=-1.4+i*.311;if(i>3&&i<7)cyl('metal',x+o,2.2,z+1.2,.02,2,{n:6,rx:.1*(i-5)});else cyl('metal',x+o,1.6,z+1.2,.02,3.2,{n:6});cyl('metal',x+o,1.6,z-1.2,.02,3.2,{n:6})}col(x-1.45,x-.4,0,H,z+1.14,z+1.26);col(x+.55,x+1.45,0,H,z+1.14,z+1.26);col(x-1.45,x+1.45,0,H,z-1.26,z-1.14)}tank(...P(23,18),1);tank(...P(18.05,18),2);crate(...P(20,18.1));
 // corridor and lobby litter
 for(const[c,r,k]of[[5.2,5.72,'g'],[6,6.25,'l'],[14,5.72,'b'],[19,6.3,'c'],[5,13.3,'b'],[14,12.7,'g'],[20,12.72,'l'],[.75,11,'c'],[23.3,7.6,'b'],[10,8,'c'],[14,11,'c'],[10,11,'b']]){const[x,z]=P(c,r);k=='g'?gurney(x,z,1,R()>.4):k=='l'?locker(x,z,0):k=='b'?barrel(x,z):crate(x,z,.7)}
 for(let i=0;i<330;i++){const c=1+R()*32|0,r=1+R()*18|0;if('#vEA'.includes(at(c,r)))continue;const x=(c+R())*C,z=(r+R())*C;R()<.6?box('cloth',x,.006,z,.21,.004,.29,{ry:R()*6,c:0x9c9682,sharp:1}):box('conc',x,.015,z,rr(.03,.12),.03,rr(.03,.1),{ry:R()*6,c:0xaaaaa0})}

 // ---- parking garage ----
 function car(x,z,ry,c){const sh=new T.Shape();[[-2.1,.35],[-2.12,.8],[-1.95,.98],[-1.35,1.03],[-.75,1.48],[.55,1.5],[1.15,1.04],[1.95,.92],[2.12,.72],[2.12,.35]].forEach((p,i)=>i?sh.lineTo(...p):sh.moveTo(...p));const g=new T.ExtrudeGeometry(sh,{depth:1.5,bevelSize:.07,bevelThickness:.09,bevelSegments:3});g.translate(0,0,-.75);add('paint',g,x,0,z,{ry,c,uv:2});
  const w=(lx,ly,lz)=>[x+lx*Math.cos(ry)+lz*Math.sin(ry),ly,z-lx*Math.sin(ry)+lz*Math.cos(ry)];for(const e of[-1,1]){for(const a of[-1.35,1.35]){add('rubber',new T.CylinderGeometry(.33,.33,.22,20).rotateX(Math.PI/2),...w(a,.33,e*.78),{ry,c:0x141414});add('metal',new T.CylinderGeometry(.19,.19,.24,14).rotateX(Math.PI/2),...w(a,.33,e*.79),{ry,c:0x999999})}
   const gs=new T.Shape();[[-1.1,1.06],[-.68,1.42],[.48,1.43],[.92,1.06]].forEach((p,i)=>i?gs.lineTo(...p):gs.moveTo(...p));add('glassy',new T.ExtrudeGeometry(gs,{depth:.02,bevelEnabled:false}),...w(0,0,e*.845-.01),{ry,c:0x0c1214});add('glow',new T.BoxGeometry(.03,.12,.32),...w(2.2,.7,e*.52),{ry,c:0xfff0cc,glow:R()>.5?1.5:.25});add('glow',new T.BoxGeometry(.03,.1,.3),...w(-2.2,.8,e*.55),{ry,c:0x901008})}
  const h=Math.abs(Math.sin(ry))>.7;solidBox(x,z,h?1.75:4.35,h?4.35:1.75,1.2)}
 [[25.6,7,0x8a1d1a],[25.6,9,0xc9ccc8],[25.6,12.4,0x2d4a6b],[31.4,6.6,0x3c4a3c],[31.4,8.6,0xb8a83a],[31.4,11.6,0xd8dad6]].forEach(([c,r,k],i)=>car(...P(c,r),(c<28?0:Math.PI)+(i==3?.0:0),k));
 for(const c of[27,30])for(const r of[7,10,12.6]){const[x,z]=P(c,r);box('conc',x,H/2,z,.6,H,.6,{sharp:1});box('paint',x,.6,z,.62,1.1,.62,{c:0xd9a81c,sharp:1});solidBox(x,z,.62,.62,H)}
 for(let r=6;r<14;r++)for(const c of[25.4,31.6])box('cloth',P(c,0)[0],.007,r*C,4,.005,.1,{c:0xe8e6d8,sharp:1});barrel(...P(28.4,13.1));crate(...P(29.3,6),.9);
 // ---- security: desks and a wall of screens ----
 table(...P(27,3.3),0);table(...P(28,3.3),0);table(...P(30,3.3),0);locker(P(25,1)[0]-1.2,P(25,1)[1],1);shelf(P(32,2)[0]+1.1,P(32,2)[1],1);
 // ---- tunnels ----
 for(const[r,dz]of[[15,-1.15],[18,1.15]])for(const[y,rad,c]of[[.5,.2,0x8a5030],[1.1,.14,0x6d7a75],[2.7,.22,0x7c8580]]){add('paint',new T.CylinderGeometry(rad,rad,C*8,14),29*C,y,P(0,r)[1]+dz,{rz:Math.PI/2,c});for(let i=0;i<8;i+=2)cyl('metal',P(25.4+i,0)[0],y,P(0,r)[1]+dz,rad*1.25,.09,{rz:Math.PI/2,c:0x888888})}barrel(...P(25,17.6));crate(...P(32,16.4),.7);
 col(25*C,28*C-.01,0,1.3,15*C,15*C+.6);col(29*C,33*C,0,1.3,15*C,15*C+.6);col(25*C,33*C,0,1.3,19*C-.6,19*C);
 // ---- lobby: clean, bright, never entered by monsters ----
 for(const x of[11.2,13.2,19.2]){const[X,Z]=P(x,22.1);box('cloth',X,.42,Z,2.2,.16,.7,{c:0x3f7d8c});box('cloth',X,.72,Z+.3,2.2,.5,.12,{c:0x3f7d8c});for(const a of[-1,1])box('metal',X+a*.95,.18,Z,.05,.36,.6);solidBox(X,Z,2.2,.7,.5)}
 
 solidBox(54.6,60.25,1.5,.5,1.5);
 locker(P(10,20.3)[0]-1.2,P(10,20.7)[1],1);for(const x of[10,21.0]){const[X,Z]=P(x,23);cyl('paint',X,.25,Z,.28,.5,{c:0xd8dcd6,r2:.32});for(let i=0;i<13;i++){const a=i*2.4,l=.25+R()*.35;tube('leaf',[[X,.5,Z],[X+Math.cos(a)*l*.4,.95+R()*.3,Z+Math.sin(a)*l*.4],[X+Math.cos(a)*l,1.05+R()*.25,Z+Math.sin(a)*l]],.022,{c:0x3f7a35})}solidBox(X,Z,.6,.6,1)}
 
 for(const e of[-.95,.95])box('glow',P(16,0)[0]+e*.98,.012,20*C+2.4,.07,.01,4.8,{c:0x35d58c,sharp:1});
 // glass cells where the monsters wait until they get out
 for(let i=0;i<=6;i++){const x=(10+i*2)*C;box('steel',x,H/2,30.5*C,.16,H,C,{c:0xb4bab7,sharp:1});box('steel',x,H/2,30*C,.2,H,.16,{c:0x8f9693,sharp:1})}box('steel',16*C,.12,30*C,36,.24,.14,{c:0x8f9693,sharp:1});box('steel',16*C,3.05,30*C,36,.3,.16,{c:0x8f9693,sharp:1});col(10*C,22*C,0,H,30*C-.06,30*C+.06);

 const S1={sharp:1};
 function big(x,z,ry,food){const L=5.4,D=.95,w=ry?D:L,d=ry?L:D;for(const a of[-1,0,1])for(const b of[-1,1])box('paint',x+(ry?b*D/2:a*L/2),1.28,z+(ry?a*L/2:b*D/2),.07,2.56,.07,{c:food?0xd6d9d6:0x2f5d86,sharp:1});
  for(let i=0;i<3;i++){const y=.14+i*.84;box('metal',x,y,z,w,.05,d,{c:food?0xe8e8e4:0xc06a1c,sharp:1});for(let j=0;j<(food?9:6);j++){if(R()>.78)continue;const n=food?9:6,o=(j-(n-1)/2)*L/n,h=food?rr(.22,.5):rr(.3,.66),t=L/n*rr(.6,.88),q=food?rr(.55,.8):rr(.6,.85),cc=food?pick([0xb8322a,0x2f7d46,0xd9a62a,0x315fa8,0xd8d4c4,0x8a4a9a]):pick([0x9a7748,0x8b6a3e,0x6f7a72,0xa58354]);box('cloth',x+(ry?0:o),y+.03+h/2,z+(ry?o:0),ry?q:t,h,ry?t:q,{c:cc,sharp:1})}}solidBox(x,z,w,d,2.6)}
 function gen(x,z,bad){const c=pick([0xc49a1c,0x4d6b52,0x7a3a2a]);box('conc',x,.1,z,3,.2,1.6,S1);box('paint',x-.2,.85,z,2.1,1.2,1.1,{c});for(let i=0;i<9;i++)box('metal',x-1+i*.2,.9,z+.57,.05,.85,.06,{c:0x555b58,sharp:1});add('metal',new T.CylinderGeometry(.48,.48,.5,20),x+1.1,.8,z,{rz:Math.PI/2,c:0x7b827e});cyl('metal',x-.8,1.85,z-.2,.09,.9,{c:0x3a3d3b});box('rubber',x+.35,1.6,z+.2,.7,.35,.5,{c:0x20262a,rz:bad?.25:0});for(let i=0;i<4;i++)box('glow',x+.1+i*.14,1.62,z+.46,.05,.05,.02,{c:bad?(i?0x200400:0xff2a10):0x30ff70,sharp:1,glow:1.6});
  if(bad){box('paint',x-.9,.25,z+1.15,1.1,.05,.9,{c,rx:-.5,ry:.3});tube('rubber',[[x+.9,1.2,z+.4],[x+1.5,.9,z+.8],[x+1.4,.2,z+1.2],[x+1.9,.05,z+1.5]],.035,{c:0x111111});tube('rubber',[[x-.2,1.5,z+.5],[x-.1,1.1,z+.9],[x+.3,.5,z+1]],.025,{c:0x7a1a10});quad('oil',2.6,2,x+.5,.012,z+1.1,{rx:-Math.PI/2,c:0x070605})}solidBox(x,z,3,1.6,1.7)}
 const pillar=(x,z)=>{box('conc',x,H/2,z,.8,H,.8,S1);box('paint',x,.55,z,.82,1.1,.82,{c:0xd9a81c,sharp:1});solidBox(x,z,.82,.82,H)};
 // ---- the huge main hall ----
 for(const c of[36.5,39,41.5,44,46.5,49])for(const r of[5,7.1,16.6,18.7,20.8])big(...P(c,r),1);for(const c of[60.5,63,65.5,68,70.5,73])for(const r of[5,7.1,16.6,18.7,20.8])big(...P(c,r),1);
 [36,39,42,45,48.5,60,63,66,69,72].forEach((c,i)=>gen(...P(c,i%2?11.2:13),i%3!=1));[[52,18],[55.5,17],[57.5,21],[53,22],[55,5],[52,7.5],[58,6]].forEach(([c,r],i)=>gen(...P(c,r),i!=2));for(const c of[37.7,42.8,47.7,61.7,66.7,71.7])for(const r of[9.4,14.9])pillar(...P(c,r));
 for(const[c,r]of[[50.5,4],[50.6,23],[59,23.4],[74,10],[74,14],[34.4,5],[34.5,20],[58.6,9],[51,15.5]])crate(...P(c,r),rr(.7,1.1));for(const[c,r]of[[50.4,8.6],[59,15.3],[74,12],[34.4,14.5],[55,23.8],[56,23.6]])barrel(...P(c,r));
 for(let i=0;i<3;i++)table(...P(53.3+i*1.3,11),0);rack(...P(56.3,13),0);
 for(const r of[2.4,24])for(const[y,q,c]of[[2.95,.11,0x7c8580],[2.7,.08,0x8a3b2a]])add('paint',new T.CylinderGeometry(q,q,C*40.5,10),54.5*C,y,P(0,r)[1]+(r>9?1.1:-1),{rz:Math.PI/2,c});
 // ---- storage sublevel ----
 for(const c of[2.5,5,7.4])for(const r of[38,40.2,45.5,47.7,50.6])big(...P(c,r),1);for(const c of[11.5,16.5])for(const r of[40,42.2,46.5,50])big(...P(c,r),1);for(const c of[21,23.6,26.4])for(const r of[39.5,41.7])big(...P(c,r),1);gen(...P(14,41),1);gen(...P(14,47),1);gen(...P(14,51),0);for(const[c,r]of[[21,47],[25,47],[21,50.5],[25,50.5]])gen(...P(c,r),c>22);
 // ---- deep tunnels ----
 for(const r of[37,43,49,54])for(const[y,q,c]of[[2.8,.2,0x7a4b30],[2.45,.1,0x6d7a75]])add('paint',new T.CylinderGeometry(q,q,C*28,12),47*C,y,P(0,r)[1]-1.15,{rz:Math.PI/2,c});for(const c of[33,40,54,60])add('paint',new T.CylinderGeometry(.16,.16,C*17,12),P(c,0)[0]-1.2,2.8,46*C,{rx:Math.PI/2,c:0x59635e});
 for(const[c,r]of[[45,42],[49.4,42]])gen(...P(c,r),1);for(const[c,r]of[[37,48],[58,39],[40.3,46],[60.3,52],[33.3,40],[47.3,51.6]])barrel(...P(c,r));for(const[c,r]of[[36.4,50.6],[56.4,40.7],[50,45],[44,44.8],[54.3,46.5]])crate(...P(c,r),.8);big(...P(37.6,50.4),0);
 // ---- school ----
 function desk(x,z){box('cloth',x,.62,z,.62,.04,.46,{c:0xb08a56,sharp:1});for(const a of[-1,1])box('metal',x+a*.27,.31,z,.03,.6,.4,{c:0x777777,sharp:1});box('cloth',x,.38,z+.5,.38,.04,.36,{c:0x2f6a9a,sharp:1});box('cloth',x,.62,z+.68,.38,.36,.03,{c:0x2f6a9a,sharp:1});box('metal',x,.19,z+.5,.3,.36,.03,{c:0x777777,sharp:1});solidBox(x,z,.62,.46,.64)}
 for(const[a,b,c,d]of[[35,59,41,67],[43,59,48,67],[53,59,59,67],[61,59,66,67],[35,72,41,82],[43,72,48,82]]){for(let y=b+2.4;y<d-.4;y+=1.05)for(let x=a+.5;x<c+.2;x+=.95)if(R()>.16)desk(P(x,0)[0],P(0,y)[1]);const X=(a+c+1)/2*C;box('cloth',X,1.7,b*C+.05,5,1.3,.06,{c:0x1d3a2c,sharp:1});box('cloth',X,1.02,b*C+.1,5,.05,.12,{c:0xb08a56,sharp:1});table(X+2.6,P(0,b+.75)[1],0)}
 for(let c=36.5;c<66;c+=3)for(const[r,o]of[[69,-1.24],[70,1.24]])if(![38,45,56,63].some(d=>Math.abs(d-c)<1.1)&&Math.abs(c-50.5)>1.6)locker(P(c,0)[0],P(0,r)[1]+o,0);for(const r of[60.5,66,73.5,80])for(const[c,o]of[[50,-1.24],[51,1.24]])locker(P(c,0)[0]+o,P(0,r)[1],1);
 for(const[x,z,w,d]of[[60*C,77.5*C,38,.08],[60*C,72.6*C,38,.08],[60*C,82.5*C,38,.08],[60*C,77.5*C,.08,29]])box('cloth',x,.008,z,w,.006,d,{c:0xe9e4d0,sharp:1});for(const x of[53*C+.3,67*C-.3]){box('cloth',x,2.5,77.5*C,.06,1,1.6,{c:0xf0f0ea,sharp:1});add('paint',new T.TorusGeometry(.23,.02,8,20),x+(x>180?-.35:.35),2.25,77.5*C,{rx:Math.PI/2,c:0xe0601c})}for(const x of[55,59,63])for(let i=0;i<3;i++){box('cloth',P(x,0)[0],.22+i*.25,P(0,82)[1]+.2+i*.4,8,.44+i*.0,.38,{c:0xa87f4a,sharp:1});if(!i)solidBox(P(x,0)[0],P(0,82)[1]+.6,8,1.2,.95)}for(let i=0;i<6;i++)add('cloth',new T.SphereGeometry(.12,16,12),P(54+i*2,0)[0],.12,P(0,73+i%3*3)[1],{c:0xc8622a});
 // ---- supermarket ----
 for(let c=73;c<96;c+=2.35)for(const r of[61.6,63.7,67.4,69.5])big(...P(c,r),1,1);for(let c=73;c<95;c+=3.4){const[x,z]=P(c,73);box('paint',x,.45,z,.8,.9,2.6,{c:0xd8dbd6});box('rubber',x,.92,z-.3,.6,.03,1.8,{c:0x15181a,sharp:1});box('rubber',x,1.15,z+.8,.4,.34,.3,{c:0x262b2e});box('glow',x+.3,2.1,z+.9,.3,.24,.05,{c:R()>.4?0x40ff80:0x300a08,sharp:1,glow:1.3});cyl('metal',x+.3,1.5,z+.9,.02,1.1,{n:6});solidBox(x,z,.8,2.6,1)}
 for(const c of[73,76,79,81.6])for(const r of[77,79.4])R()>.3?crate(...P(c,r),1):barrel(...P(c,r));for(let c=85;c<96;c+=2.2)for(const r of[76.3,80]){const[x,z]=P(c,r);box('paint',x,1.05,z,2.4,2.1,.8,{c:0xdfe6e8});box('glassy',x,1.1,z+(r<78?.41:-.41),2.1,1.8,.02,{c:0x3a5a66,sharp:1});box('glow',x,1.95,z+(r<78?.38:-.38),2.1,.05,.05,{c:0xcfeaff,sharp:1,glow:1.2});solidBox(x,z,2.4,.8,2.1)}
 for(let i=0;i<9;i++){const[x,z]=P(72+R()*23,71.4);box('metal',x,.62,z,.55,.4,.85,{c:0x9aa2a0,ry:R()*6,sharp:1});solidBox(x,z,.6,.6,.85)}
 for(const[c,r]of[[5,62.5],[17,70.4],[25.4,79],[11,77.4],[28.5,60]]){const[x,z]=P(c,r);if(at(c|0,r|0)=='k')desk(x,z)}
 // ---- shop, staff room, corridor to the hall ----
 for(let i=0;i<10;i++){const x=4.6+i*2.3;box('steel',x,.45,61,.62,.9,.62,{c:0xb9c2c4});solidBox(x,61,.62,.62,1.5)}box('cloth',15,.006,66.5,20,.006,3,{c:0x7a1f2a,sharp:1});
 // ---- staff HQ: a timber lodge. x 249 to 279, z 108 to 132 ----
 {const W=(m,x,y,z,w,h,d,c,o={})=>box(m,x,y,z,w,h,d,{c,sharp:1,...o}),cx=264,cz=120;
  for(let i=0;i<6;i++)W('cloth',cx,3.02,110+i*4,30,.24,.3,0x6a4426);for(const x of[249.3,256.7,271.3,278.7])for(const z of[110,118,126,131.7]){if(x>250&&x<278&&z>111&&z<131)continue;cyl('cloth',x,H/2,z,.2,H,{c:0x7a5230,n:12})}
  // round rug and the war table
  for(const[r,c,y]of[[5.2,0x5a1f1a,.008],[4.7,0xc9a14a,.011],[4.5,0x6e2a20,.014],[2.6,0xc9a14a,.017],[2.45,0x4a1814,.02]])cyl('cloth',cx,y,cz,r,.006,{c,n:48});
  cyl('cloth',cx,.45,cz,.5,.9,{c:0x5a3820,n:20,r2:.7});cyl('cloth',cx,.93,cz,1.55,.1,{c:0x8a5a30,n:40});cyl('metal',cx,.985,cz,1.4,.02,{c:0x2c3a40,n:40});add('metal',new T.TorusGeometry(1.5,.03,8,48),cx,.98,cz,{rx:Math.PI/2,c:0xd9a84a});solidBox(cx,cz,2.5,2.5,1);
  // couch corner
  for(const[x,z,w,d,bx,bz]of[[251,129.6,3.4,1,0,.42],[250,126.6,1,3.2,-.42,0]]){W('cloth',x,.28,z,w,.36,d,0x3f5a3a);W('cloth',x+bx,.66,z+bz,bx?.22:w,.6,bz?.22:d,0x35502f);solidBox(x,z,w,d,.8)}cyl('cloth',252.4,.24,127.2,.55,.48,{c:0x8a5a30,n:24});solidBox(252.4,127.2,.9,.9,.48);
  // stone fireplace on the right wall
  for(let i=0;i<34;i++){const a=i%6,b=i/6|0;if(b<3&&a>1&&a<4)continue;W('conc',278.55+rr(-.05,.05),.25+b*.5,121.4+a*.52,.75,.46,.5,pick([0x8a8478,0x746e64,0x9a9488]),{sharp:0})}W('cloth',278.3,1.72,122.7,1,.14,3.5,0x6a4426);W('conc',278.2,.06,122.7,1.6,.12,2.6,0x5a554c);col(278,279,0,3.2,121.1,124.3);for(let i=0;i<4;i++)cyl('cloth',278.4,.2+(i>1?.13:0),122.4+(i%2)*.4,.075,.8,{c:0x4a2c18,rx:Math.PI/2,n:8,rz:.15*(i-1.5)});
  // bookshelves and the banana fridge
  for(const z of[110.6,113.2])shelf(249.45,z,1,1);W('paint',249.6,1.05,116,.9,2.1,.95,0xf0c93a);W('glassy',250.07,1.2,116,.02,1.5,.75,0x8fd0c8);W('metal',250.1,1.1,116.42,.04,.7,.04,0xdddddd);for(let i=0;i<9;i++)add('cloth',new T.TorusGeometry(.13,.035,8,12,2),249.86,.72+(i/3|0)*.42,115.72+(i%3)*.28,{ry:Math.PI/2,rz:.6,c:0xffd83a});solidBox(249.6,116,.9,.95,2.1);
  // counters the staff items stand on: two long benches and the back row
  for(const[x,z,w,d]of[[257.2,113.5,1,7],[270.8,113.5,1,7],[257.2,126.4,1,6.4],[270.8,126.4,1,6.4]]){W('cloth',x,.4,z,w-.1,.8,d-.1,0xa06a3c);W('cloth',x,.84,z,w,.08,d,0x9a6838);W('metal',x,.9,z,w-.3,.012,d-.2,0x2c3a40);solidBox(x,z,w,d,.9)}
  // vines hanging from the beams, plants
  for(let i=0;i<26;i++){let x=rr(250,278);const z=108.3+rr(0,1)*(R()>.5?.5:23);if(z<112&&(x>250.5&&x<256||x>260&&x<270.4))x=258;const l=rr(.5,1.5);tube('leaf',[[x,3,z],[x+rr(-.1,.1),3-l*.5,z+.05],[x+rr(-.2,.2),3-l,z]],.018,{c:0x3f7a35});for(let j=0;j<5;j++)add('leaf',new T.SphereGeometry(.07,6,4),x+rr(-.1,.1),3-l*j/5,z+rr(-.08,.08),{c:pick([0x4a8f3c,0x35702c])})}
  for(const[x,z]of[[250,131.2],[278,131],[278,109.2]]){cyl('cloth',x,.3,z,.32,.6,{c:0x9a5a34,r2:.38,n:18});for(let i=0;i<14;i++){const a=i*2.4,l=.35+R()*.45;tube('leaf',[[x,.6,z],[x+Math.cos(a)*l*.4,1.3+R()*.4,z+Math.sin(a)*l*.4],[x+Math.cos(a)*l,1.35+R()*.3,z+Math.sin(a)*l]],.028,{c:0x3f7a35})}solidBox(x,z,.7,.7,1)}}
 // ---- map loader hall: x 72 to 96, z 72 to 87 ----
 for(let i=0;i<4;i++){box('glow',84,.012,74.2+i*3.4,.9-.12*i,.01,.07,{c:0x35d5ff,sharp:1,glow:1.2})}for(const x of[73.2,94.8])box('glow',x,3.1,79.5,.06,.03,14,{c:0x35d5ff,sharp:1,glow:1.2});for(const[x,z]of[[80,79.6],[88,79.6]]){box('cloth',x,.42,z,2.6,.14,.7,{c:0x2b5a6a});for(const a of[-1,1])box('metal',x+a,.18,z,.06,.36,.6);solidBox(x,z,2.6,.7,.5)}
 // BTM lobby: dark, with red light lines
 for(const z of[35*C+.05,45*C-.05])for(const y of[.35,2.9])box('glow',72*C,y,z,41.6,.04,.04,{c:0xff2a18,sharp:1,glow:1.1});for(const x of[65*C+.05,79*C-.05])for(const y of[.35,2.9])box('glow',x,y,40*C,.04,.04,29.6,{c:0xff2a18,sharp:1,glow:1.1});cyl('glow',72*C,.01,40.5*C,3.4,.01,{c:0xff2a18,n:48,glow:.8});cyl('floor',72*C,.014,40.5*C,3.28,.012,{n:48});
 // ---- sandbox: x 195 to 291, z 144 to 165 ----
 {const pad=(x,z,r,c)=>{cyl('glow',x,.01,z,r,.01,{c,n:48,glow:.9});cyl('floorN',x,.014,z,r-.09,.012,{n:48})};pad(201,154.5,2.4,0x7dffa0);pad(228,154.5,6,0x7dffa0);pad(262,154.5,6,0x7dffa0);
  for(const[x,z]of[[215,147],[215,162],[241,149.5],[241,159.5],[250,154.5],[276,148],[276,161]]){box('wallN',x,.8,z,1.6,1.6,1.6);solidBox(x,z,1.6,1.6,1.6)}for(const[x,z]of[[242.8,149.5],[251.8,154.5],[274.2,161]]){box('wallN',x,.4,z,1.6,.8,1.6);solidBox(x,z,1.6,1.6,.8)}
  for(const z of[144.05,164.95])for(let x=198;x<290;x+=6)box('glow',x,2.75,z,3.4,.05,.04,{c:0x7dffa0,sharp:1,glow:1.1});
  for(let x=200;x<290;x+=5)box('cloth',x,.007,154.5,.08,.006,20.6,{c:x%25?0x9ad8a6:0x2f8a4a,sharp:1})}
 for(const x of[3.9,6.2,8.5,17.5,19.8,22.1,24.4]){box('steel',x,.45,74,.62,.9,.62,{c:0xb9c2c4});solidBox(x,74,.62,.62,1.5)}box('steel',26,.45,63.6,.62,.9,.62,{c:0xb9c2c4});solidBox(26,63.6,.62,.62,1.5);
 // cave boulders and mine timbers
 for(let y=0;y<33;y++)for(let x=77;x<100;x++){const k=at(x,y);if(!'qir'.includes(k)||!k)continue;const[X,Z]=P(x,y),m=y<16?'rock':'rock2';for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(at(x+a,y+b)=='#'&&R()<.7){const s=rr(.35,.8),g=new T.IcosahedronGeometry(s,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const f=.8+.35*Math.abs(Math.sin(p.getX(i)*7+p.getY(i)*9+x)*Math.cos(p.getZ(i)*8+y));p.setXYZ(i,p.getX(i)*f,p.getY(i)*f,p.getZ(i)*f)}g.computeVertexNormals();const o=rr(-1,1);add(m,g,X+a*1.45+(a?0:o),R()<.6?.1:rr(2.4,3.2),Z+b*1.45+(b?0:o))}
  if((x*3+y*5)%9==0){for(const e of[-1.3,1.3])box('cloth',X+e,1.6,Z,.2,3.2,.2,{c:0x7a5a34,sharp:1});box('cloth',X,3.05,Z,2.9,.22,.22,{c:0x7a5a34,sharp:1})}}
 for(const c of[24.5,28,31])barrel(...P(c,22.3));
 // ---- lamps ----
 const lamps=[],lamp=(x,z,k,ry)=>{lamps.push({x,z,k});const w=ry?.22:1.3,d=ry?1.3:.22;box('paint',x,3.12,z,w+.1,.07,d+.1,{c:0xaab2ac});if(k<3)for(const o of[-.06,.06])tubesL[k].push([x+(ry?o:0),3.065,z+(ry?0:o),ry])},tubesL=[[],[],[]];
 const kinds=[0,0,1,0,0,0,3,0,1,0];let li=0;for(const r of[6,13])for(let c=2;c<24;c+=3)lamp(...P(c,r),c==9&&r==6||c==11&&r==6?1:kinds[li++%10],0);for(const c of[1,8,16,23])for(const r of[8,11])lamp(...P(c,r),kinds[(li++)%10],1);
 for(const[c,r,k]of[[10,6,1],[2,2.5,0],[4.5,3.5,0],[9,2.4,0],[7.5,3.8,0],[14,2.8,0],[16.5,3.5,0],[21,3.8,1],[21,1.6,0],[4,9.6,0],[6,10.5,0],[19,9.7,0],[20.5,11,1],[10.5,9.5,0],[13.5,9.5,0],[2.5,16,0],[5,17.5,0],[9.5,16,0],[13,16.2,0],[19.5,17.3,0],[22,17.4,1],[16,16,0],[16,18.2,0],[26,2.4,0],[28.5,2.4,0],[31.5,2.4,0],[26,8,0],[29,8,0],[31.5,10,0],[25.8,10,0],[28.5,6.4,0],[31.4,12.6,0],[26,11.6,0],[28.6,12,0],[25.5,15,0],[28.5,15.4,1],[31.6,15.2,0],[28.5,18,0],[32,18,2],[25.2,18,0],[11,21,0],[13.5,22,0],[16,21,0],[16,23,0],[18.5,22,0],[21,21,0],[11,24,0],[13,24,0],[15,24,0],[17,24,0],[19,24,0],[21,24,0]])lamp(...P(c,r),k,0);
 lamp(...P(27,22),0,0);lamp(...P(31,22),0,0);for(const c of[2.5,5,7.4])lamp(...P(c,21.6),0,0);lamp(10.7,72.2,0,0);lamp(20.5,72.2,0,0);for(const c of[2.5,6.5])lamp(...P(c,28),0,0);for(const c of[11,13.5,16,18.5,21])lamp(...P(c,27),0,0);for(const c of[11,13,15,17,19,21])lamp(...P(c,30),0,0);for(const c of[25,27.5,30])for(const q of[24.6,27.4])lamp(...P(c,q),0,0);
 ZONES.forEach((q,zi)=>{for(let r=q.y0;r<q.y1;r++)for(let c=q.x0;c<q.x1;c++){const k=at(c,r);if('#vDEA'.includes(k)||(!zi&&(c<34)))continue;const tun=q.id=='tun',cor=k=='c';if(tun?(c*2+r)%5:cor?(c%4!=2&&r%4!=2)||(r==70)||(c==51):c%3!=1||r%3!=1)continue;const t=R();if(q.id=='staff'){const[X,Z]=P(c,r);lamps.push({x:X,z:Z,k:1,p:2.6});cyl('rubber',X,2.94,Z,.012,.5,{c:0x20140c,n:6});cyl('metal',X,2.7,Z,.16,.05,{c:0x3a2a18,n:8,r2:.05});cyl('glow',X,2.52,Z,.1,.28,{c:0xffb75a,n:8,glow:1.7});cyl('metal',X,2.36,Z,.13,.04,{c:0x3a2a18,n:8});for(let i=0;i<4;i++){const a=i*1.571+.785;cyl('metal',X+Math.cos(a)*.115,2.52,Z+Math.sin(a)*.115,.009,.3,{c:0x3a2a18,n:5})}continue}lamp(...P(c,r),q.id=='back'||q.id=='btm'?0:q.id=='sand'?0:q.id=='staff'?1:q.id=='mine'||q.id=='deep'?0:t<.8?0:t<.92?1:3,0)}});
 const tubeMats=[0xd8fff0,0xfff0cc,0xff3018].map(c=>new T.MeshBasicMaterial({color:c}));
 tubesL.forEach((l,k)=>{const g=new T.CylinderGeometry(.018,.018,1.2,6),m=new T.InstancedMesh(g,tubeMats[k],l.length);l.forEach(([x,y,z,ry],i)=>m.setMatrixAt(i,m4.compose(new T.Vector3(x,y,z),q.setFromEuler(eu.set(ry?Math.PI/2:0,0,ry?0:Math.PI/2)),new T.Vector3(1,1,1))));m.frustumCulled=false;scene.add(m)});
 // haze under each live lamp
 const hz=document.createElement('canvas');hz.width=64;hz.height=128;{const g=hz.getContext('2d'),a=g.createLinearGradient(0,0,0,128);a.addColorStop(0,'#fff');a.addColorStop(.4,'#555');a.addColorStop(1,'#000');g.fillStyle=a;g.fillRect(0,0,64,128);const b=g.createLinearGradient(0,0,64,0);b.addColorStop(0,'#000');b.addColorStop(.5,'#0000');b.addColorStop(1,'#000');g.fillStyle=b;g.fillRect(0,0,64,128)}
 const hazeM=tubeMats.map((m,k)=>new T.MeshBasicMaterial({map:new T.CanvasTexture(hz),color:m.color.clone(),transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));
 [0,1,2].forEach(k=>{const gs=[];for(const[x,y,z,ry]of tubesL[k].filter((_,i)=>i%2==0))for(const a of[0,Math.PI/2]){const g=new T.PlaneGeometry(2.6,2.6),p=g.attributes.position;for(let i=0;i<4;i++)if(p.getY(i)>0)p.setX(i,p.getX(i)*.35);g.rotateY(a+.4);g.translate(x,1.72,z);gs.push(g)}if(gs.length)scene.add(new T.Mesh(mergeGeometries(gs),hazeM[k]))});
 // ---- light bake: 8 texels a cell, shadowed by walls ----
 const N=8,W=COLS*N,D=ROWS*N,data=new Float32Array(W*D*4),open=new Uint8Array(W*D),blk=Uint8Array.from(MAP.join(''),k=>k=='#'||k=='v'||k=='E'?1:0),block=(c,r)=>c<0||r<0||c>=COLS||r>=ROWS||blk[r*COLS+c];
 for(let y=0;y<D;y++)for(let x=0;x<W;x++)open[y*W+x]=block(x/N|0,y/N|0)?0:1;
 const src=[{x:RX-2.4,z:RZ,k:0,p:2.2},{x:RX+2.4,z:RZ,k:0,p:2.2},{x:RX,z:RZ+2.4,k:0,p:2.2},{x:277.3,z:122.7,k:1,p:2.6},{x:P(13.9,0)[0],z:P(0,20.6)[1]+.8,k:2,p:1.5},...lamps.filter(l=>l.k<3).map(l=>({...l,p:l.p||[1.4,1.4,1.2][l.k]})),...tanks.map(([x,z])=>({x,z:z+.7,k:0,p:.32}))];
 for(const l of src){const R2=11;for(let y=Math.max(0,(l.z-R2)/C*N|0);y<Math.min(D,(l.z+R2)/C*N);y++)for(let x=Math.max(0,(l.x-R2)/C*N|0);x<Math.min(W,(l.x+R2)/C*N);x++){if(!open[y*W+x])continue;const px=(x+.5)/N*C,pz=(y+.5)/N*C,dx=px-l.x,dz=pz-l.z,d=Math.hypot(dx,dz);if(d>R2)continue;
   let vis=0;for(const j of[-.5,0,.5]){const lx=l.x+(Math.abs(dz)>Math.abs(dx)?j:0),lz=l.z+(Math.abs(dz)>Math.abs(dx)?0:j),n=Math.ceil(d/.35);let ok=1;for(let i=1;i<n;i++)if(block((lx+(px-lx)*i/n)/C|0,(lz+(pz-lz)*i/n)/C|0)){ok=0;break}vis+=ok}
   data[(y*W+x)*4+l.k]+=l.p*(vis/3)*11/(2.6+d*d)*(1-d/R2)}}
 // one soft bounce, then bleed into wall texels so filtering stays clean
 {const t=data.slice();for(let y=2;y<D-2;y++)for(let x=2;x<W-2;x++)if(open[y*W+x])for(let k=0;k<3;k++){let s=0,n=0;for(let j=-6;j<=6;j+=3)for(let i=-6;i<=6;i+=3){const a=(y+j)*W+x+i;if(open[a]){s+=t[a*4+k];n++}}data[(y*W+x)*4+k]=t[(y*W+x)*4+k]*.85+s/n*.22}}
 for(let y=0;y<D;y++)for(let x=0;x<W;x++){let m=9;for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=D||!open[Y*W+X])m=Math.min(m,Math.hypot(i,j))}data[(y*W+x)*4+3]=Math.min(1,Math.max(0,(m-.6)/3))}
 for(let it=0;it<3;it++){const f=[];for(let y=1;y<D-1;y++)for(let x=1;x<W-1;x++)if(!open[y*W+x]){const s=[0,0,0];let n=0;for(const a of[y*W+x-1,y*W+x+1,(y-1)*W+x,(y+1)*W+x])if(open[a]){n++;for(let k=0;k<3;k++)s[k]+=data[a*4+k]}if(n)f.push([y*W+x,s.map(v=>v/n)])}for(const[a,s]of f){open[a]=1;data.set(s,a*4)}}
 const half=new Uint16Array(data.length);for(let i=0;i<half.length;i++)half[i]=T.DataUtils.toHalfFloat(data[i]);const lm=new T.DataTexture(half,W,D,T.RGBAFormat,T.HalfFloatType);lm.magFilter=lm.minFilter=T.LinearFilter;lm.needsUpdate=true;U.lm.value=lm;
 // ---- decals: blood, signs, screens ----
 const splat=(n,sm)=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');for(let i=0;i<n;i++){const a=R()*7,d=Math.pow(R(),2)*115,r=Math.max(1,(1-d/120)*rr(4,30));g.fillStyle=`rgba(${rr(50,85)|0},${rr(3,9)|0},${rr(2,8)|0},${rr(.6,.95)})`;g.beginPath();g.ellipse(128+Math.cos(a)*d,sm?rr(20,236):128+Math.sin(a)*d,r*(sm?.5:1),r*(sm?2:rr(.6,1)),sm?0:a,0,7);g.fill()}if(sm)for(let i=0;i<16;i++){const x=rr(90,166);g.fillRect(x,rr(20,90),rr(1,4),rr(40,150))}return new T.CanvasTexture(c)};
 const bm=[splat(160),splat(90),splat(60,1)].map(t=>{t.colorSpace=T.SRGBColorSpace;return mats.std({map:t,transparent:true,depthWrite:false,roughness:.16,polygonOffset:true,polygonOffsetFactor:-4})});
 const dec=(i,x,y,z,s,ry,wall)=>{const m=new T.Mesh(new T.PlaneGeometry(s,s),bm[i]);m.position.set(x,y,z);wall?m.rotation.y=ry:m.rotation.set(-Math.PI/2,0,ry);m.receiveShadow=true;scene.add(m)};
 for(const[c,r,s]of[[9,3.1,2.4],[9.6,6,2.2],[4,6.2,1.6],[17,13,2.6],[4.7,10.9,1.8],[3,3.4,2],[21,17.2,3],[12,16.4,2.2],[16,9,1.8],[1,9,1.7],[20,9.1,1.5],[12.2,11.3,1.2]])dec(R()*2|0,...[P(c,r)[0],.008+R()*.004,P(c,r)[1]],s,R()*6);
 for(let i=0;i<9;i++)dec(1,P(10+i*.8,13.1)[0],.009,P(0,13+Math.sin(i)*.1)[1],.8,i);
 dec(2,10.3*C,1.4,6*C+.03,2,0,1);dec(2,4*C,1.3,13*C+.03,1.8,0,1);dec(2,5*C,1.4,15*C+.03,2,0,1);
 const sign=(text,w,h,x,y,z,ry,o={})=>{const c=document.createElement('canvas');c.width=512;c.height=512*h/w|0;const g=c.getContext('2d');g.fillStyle=o.bg||'#d9ddd2';g.fillRect(0,0,512,c.height);g.fillStyle=o.fg||'#1b2a22';g.textAlign='center';g.textBaseline='middle';const L=text.split('\n');g.font=`600 ${o.fs||64}px Saira,Arial,sans-serif`;L.forEach((t,i)=>g.fillText(t,256,c.height*(i+.5)/L.length,490));if(!o.glow){g.globalAlpha=.4;for(let i=0;i<500;i++){g.fillStyle=R()>.6?'#3a2a18':'#0008';g.fillRect(R()*512,R()*c.height,rr(1,6),rr(1,14))}}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(w,h),o.glow?new T.MeshBasicMaterial({map:t}):mats.std({map:t,roughness:.5}));m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);return m};
 const doors={W:[3,6,0,-1],O:[9,6,0,-1],L:[15,6,0,-1],R:[21,6,0,-1],T:[4,13,0,1],P:[11,13,0,1],C:[18,13,0,1],X:[28,6,0,-1],G:[23,10,1,0],I:[28,13,0,1],M:[1,9,1,0],K:[23,9,-1,0]};
 for(const k in doors){const[c,r,a,b]=doors[k],[x,z]=P(c,r);sign(ROOMS[k],1.5,.32,x+a*1.43,2.88,z+b*1.43,b==-1?0:b==1?Math.PI:a==1?-Math.PI/2:Math.PI/2)}
 sign('Elevator hall',1.5,.32,8*C+2.93,2.88,P(0,10)[1],-Math.PI/2,{bg:'#1f6b43',fg:'#fff'});sign('Elevator hall',1.5,.32,16*C+.07,2.88,P(0,10)[1],Math.PI/2,{bg:'#1f6b43',fg:'#fff'});
 sign('KEEP LIGHTS LOW\nIT WATCHES',1.2,.6,6.5*C,1.8,6*C+.03,0,{bg:'#b98a1c',fs:52});sign('NO NOISE',1.1,.4,14*C,1.8,14*C-.03,Math.PI,{bg:'#8e1f14',fg:'#fff',fs:80});sign('DO NOT LOOK AWAY',1.6,.4,20*C,1.8,14*C-.03,Math.PI,{bg:'#8e1f14',fg:'#fff',fs:50});
 sign('LOBBY  SAFE ZONE',2.2,.36,...[P(16,0)[0],2.88,19*C-.07],Math.PI,{bg:'#1f8f5b',fg:'#fff',fs:52});sign('TO THE LAB',1.8,.34,P(16,0)[0],2.86,20*C+.07,0,{bg:'#1f8f5b',fg:'#fff'});sign('SAFE ZONE',4.2,.8,P(18.6,0)[0],2.42,20*C+.03,0,{bg:'#eef3ef',fg:'#1f8f5b',fs:84});
 sign('Main hall',1.5,.32,33*C-.07,2.88,P(0,22)[1],Math.PI/2*-1,{});sign('MAIN HALL',1.8,.34,22*C-.07,2.86,P(0,22)[1],-Math.PI/2,{bg:'#1f8f5b',fg:'#fff'});sign('SHOP',1.6,.36,10*C+.07,2.86,P(0,22)[1],Math.PI/2,{bg:'#c98a12',fg:'#fff'});sign('MONSTER ROOM',2,.34,P(16,0)[0],2.86,25*C-.07,Math.PI,{bg:'#8e1f14',fg:'#fff',fs:56});sign('STAFF ONLY',1.8,.34,P(4,0)[0],2.86,25*C-.07,Math.PI,{bg:'#8e1f14',fg:'#fff'});sign('COSMETICS',5,.7,15,2.6,20*C+.03,0,{bg:'#10181a',fg:'#ffd76a',glow:1,fs:84});sign('MAP LOADERS',2.2,.36,P(27,0)[0],2.86,23*C-.07,Math.PI,{bg:'#0b2a36',fg:'#7fe6ff',fs:64});sign('SUBLEVEL REACTOR',2.6,.34,RX,2.98,RZ+1.52,0,{glow:1,bg:'#06201c',fg:'#7dffe0',fs:52});sign('GOLD AND COPPER',2.6,.4,P(84,0)[0]+1.5,2.6,7*C-.03,Math.PI,{bg:'#10181a',fg:'#ffd76a',glow:1});sign('DIAMOND + EMERALD',2.4,.4,P(82.2,0)[0],2.6,18*C+.04,0,{bg:'#10181a',fg:'#7ff0ff',glow:1});sign('RUBY, JADE, IRON',1.8,.32,88*C-.07,2.86,P(0,24)[1],-Math.PI/2,{bg:'#10181a',fg:'#ff6a7a',glow:1});
 const screens=[['SUBJECT 9\nSTATUS: LOOSE',14,3],['TANK 3\nBREACH',16,3],['LINK LOST',19,4.3],['17 DAYS\nNO CONTACT',3,2.7],['FILE REMOVED',20,9.6]];for(const[t,c,r]of screens){const[x,z]=P(c,r);box('rubber',x+.45,1.17,z-.1,.56,.42,.06,{c:0x15181a});box('rubber',x+.45,.93,z-.1,.06,.12,.06,{c:0x15181a});sign(t,.5,.36,x+.45,1.17,z-.066,0,{glow:1,bg:'#04140d',fg:'#4be39a',fs:62})}
 // ---- specimen tanks ----
 const gl=new T.MeshStandardMaterial({color:0x2c6b4c,transparent:true,opacity:.28,roughness:.05,emissive:0x1d6b48,emissiveIntensity:.5,depthWrite:false,side:T.DoubleSide}),fl=mats.std({color:0x8c7a66,roughness:.3});
 for(const[x,z,k]of tanks){const t=new T.Mesh(new T.CylinderGeometry(.44,.44,1.95,28,1,true),gl);t.position.set(x,1.35,z);scene.add(t);const b=new T.Group();b.position.set(x,1.3,z);const m=(r,X,Y,Z,sx=1,sy=1,sz=1)=>{const o=new T.Mesh(new T.SphereGeometry(r,18,14),fl);o.position.set(X,Y,Z);o.scale.set(sx,sy,sz);b.add(o)};m(.17,0,0,0,1,1.35,1);m(.14,0,.27,.09);for(const s of[-1,1]){m(.05,s*.17,.0,.1,1,3,1);m(.055,s*.12,-.28,.12,1,2.4,1.3);m(.03,s*.05,.29,.21)}b.rotation.y=k*1.3;b.scale.setScalar(.9+k*.08);scene.add(b);b.userData.y=1.3;(tanks.f??=[]).push(b)}
 // ---- reactor core ----
 const coreM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:U.time},vertexShader:'varying vec2 u;varying vec3 n;void main(){u=uv;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;varying vec3 n;uniform float t;void main(){float a=sin(u.x*38.+sin(u.y*14.-t*3.)*2.4+t*1.7)*.5+.5,b=sin(u.y*46.-t*9.+sin(u.x*19.)*2.)*.5+.5;float k=pow(a*b,2.)*1.5+.22+.1*sin(t*2.3);gl_FragColor=vec4(vec3(.12,1.,.8)*k*(.5+.5*abs(n.z)),1.);}'}),core=new T.Mesh(new T.CylinderGeometry(.62,.62,2.3,32,1,true),coreM);core.position.set(RX,1.62,RZ);scene.add(core);const heart=new T.Mesh(new T.CylinderGeometry(.2,.2,2.3,16),new T.MeshBasicMaterial({color:new T.Color(.7,2.4,2)}));heart.position.copy(core.position);scene.add(heart);
 const rings=[0,1,2].map(i=>{const m=new T.Mesh(new T.TorusGeometry(.95-.05*i,.045,8,40),mats.std({color:0x9fb0b4,metalness:.6,roughness:.3}));m.position.set(RX,1.2+i*.45,RZ);m.rotation.x=Math.PI/2;scene.add(m);return m});
 // ---- water in the pump room ----
 const water=new T.Mesh(new T.PlaneGeometry(24,12,1,1),mats.std({color:0x0b1512,transparent:true,opacity:.82,roughness:.04,metalness:.1,normalMap:mats.conc.normalMap.clone(),normalScale:new T.Vector2(.13,.13)}));water.geometry.attributes.uv.array.forEach((v,i,a)=>a[i]=v*(i%2?4:8));water.rotation.x=-Math.PI/2;water.position.set(12*C,.05,17*C);water.receiveShadow=true;scene.add(water);
 // ---- working elevators, joined in pairs ----
 const lifts=[[12,7,'Storage sublevel',1],[14,35,'Lab',0],[44,1,'Deep tunnels',3],[36,36,'Main hall',2],[64,1,'Storage sublevel',5],[24,35,'Main hall',4],[20,19,'The mines',7],[82,2,'Lobby',6],[85,2,'Level 20 mines',9],[80,17,'Mines',8],[4,29,'Staff room',11,1],[87,35,'Shop',10]].map(([c,r,name,to,flip])=>{const x=c*C+1.5,z=r*C+1.5,f=flip?-1:1,F=z+f*1.5,K=z-f*1.5;box('steel',x,H/2,K+f*.05,C,H,.1,{c:0x9aa09c});col(c*C,(c+1)*C,0,H,Math.min(K,K+f*.12),Math.max(K,K+f*.12));for(const e of[-1,1]){box('steel',x+e*1.42,H/2,z,.12,H,C,{c:0x9aa09c});box('steel',x+e*1.2,H/2,F,.6,H,.16,{c:0x777f7a});col(x+e*1.2-.3,x+e*1.2+.3,0,H,F-.08,F+.08);col(x+e*1.42-.06,x+e*1.42+.06,0,H,r*C,F)}box('steel',x,2.8,F,1.9,.8,.16,{c:0x777f7a});box('glow',x,3.1,z,1.4,.02,1.4,{c:0xfff2d8,glow:1.4});sign('TO '+name.toUpperCase(),1.9,.3,x,2.72,F+f*.09,flip?Math.PI:0,{glow:1,bg:'#10181a',fg:'#ffd76a',fs:44});
  const slab=[-1,1].map(s=>{const g=new RoundedBoxGeometry(.92,2.42,.07,1,.01);g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(.2),3));const m=new T.Mesh(g,mats.steel);m.position.set(x+s*.455,1.21,F-f*.02);m.castShadow=m.receiveShadow=true;scene.add(m);return m}),gate=col(x-.95,x+.95,0,2.45,Math.min(F-f*.06,F+f*.04),Math.max(F-f*.06,F+f*.04));let gap=0;return{c,r,x,z,name,to,gate,flip:!!flip,move(open,dt){gap=Math.max(0,Math.min(.75,gap+(open?1:-1)*dt*1.3));gate.off=gap>.5;slab.forEach((m,i)=>m.position.x=x+(i?1:-1)*(.455+gap))}}});
 // doors that only matter sometimes: staff door, and the lobby doors during a BTM round
 const shut=(x,z,along,c)=>{const m=new T.Mesh(new T.BoxGeometry(along?1.86:.12,2.56,along?.12:1.86),mats.std({color:c,roughness:.4}));m.position.set(x,1.28,z);m.castShadow=true;scene.add(m);const b=along?col(x-.95,x+.95,0,2.6,z-.1,z+.1):col(x-.1,x+.1,0,2.6,z-.95,z+.95);return{set(on){m.visible=on;b.off=!on},m}};
 const staffDoor=(()=>{const d=shut(P(4,0)[0],25*C+.6,1,0x59636a),z=-.075,b=(w,h,x,y,c,o={})=>{const m=new T.Mesh(new T.BoxGeometry(w,h,.03),mats.std({color:c,roughness:.35,...o}));m.position.set(x,y,z);d.m.add(m)};b(1.7,.06,0,1.18,0x2a3034);b(1.7,.06,0,-1.18,0x2a3034);b(.06,2.4,-.86,0,0x2a3034);b(.06,2.4,.86,0,0x2a3034);b(1.62,.5,0,.72,0x8e1f14);for(let i=0;i<9;i++)b(.09,.2,-.72+i*.18,-.98,i%2?0x111111:0xd9a81c);b(.7,.3,0,.18,0x0b1418,{roughness:.05});b(.76,.36,0,.18,0x444b4f);b(.7,.3,0,.18,0x0b1418,{roughness:.05});for(const y of[-.35,-.6])b(1.3,.05,0,y,0x3a4246);b(.09,.42,.66,-.2,0xc9ced0,{metalness:.7});b(.2,.3,-.66,-.2,0x15191a);for(let i=0;i<9;i++)b(.04,.04,-.72+(i%3)*.06,-.12-(i/3|0)*.07,0xb9c2c4);const t=sign('STAFF ONLY',1.5,.36,0,.72,-.095,Math.PI,{bg:'#8e1f14',fg:'#fff',fs:74});d.m.add(t);const l=new T.Mesh(new T.SphereGeometry(.035,12,8),new T.MeshBasicMaterial({color:0xff2a1a}));l.position.set(-.66,.05,-.1);d.m.add(l);return d})(),btmDoors=[shut(P(16,0)[0],19*C+.4,1,0x46524c),shut(23*C-.4,P(0,22)[1],0,0x46524c)];btmDoors.forEach(d=>d.set(false));
 // ---- merge ----
 mats.oil=mats.std({vertexColors:true,roughness:.07});mats.leaf=mats.std({vertexColors:true,roughness:.6});mats.glassy=mats.std({vertexColors:true,roughness:.1});let tris=0;
 for(const id in parts){const k=id.split('|')[0],g=mergeGeometries(parts[id]);tris+=g.attributes.position.count/3;const m=new T.Mesh(g,mats[k]);m.castShadow=!['floor','ceil','glow'].includes(k);m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m)}
 {const m=new T.Mesh(mergeGeometries(shades),shadeMat);m.renderOrder=1;scene.add(m)}
 const booths=BOOTHS.map(([n,t],i)=>{const x=(11+i*2)*C;sign(n+'\n'+t,2.6,.5,x,2.62,30*C-.1,Math.PI,{bg:'#10181a',fg:'#e9f2ec',fs:40,glow:1});const m=new T.Mesh(new T.BoxGeometry(2.6,.06,.05),new T.MeshBasicMaterial({color:0x35d58c}));m.position.set(x,2.3,30*C-.1);scene.add(m);return m});
 {const m=new T.Mesh(new T.PlaneGeometry(36,3),new T.MeshStandardMaterial({color:0x9fc4bb,transparent:true,opacity:.1,roughness:.03,depthWrite:false,side:T.DoubleSide}));m.position.set(16*C,1.6,30*C);scene.add(m)}
 const fc=document.createElement('canvas');fc.width=750;fc.height=600;const ft=new T.CanvasTexture(fc);ft.colorSpace=T.SRGBColorSpace;for(const[x,y,w]of[[28.5*C+0,1.75,3]]){const m=new T.Mesh(new T.PlaneGeometry(w,w*.8),new T.MeshBasicMaterial({map:ft}));m.position.set(x,y,1*C+.06);scene.add(m)}{const m=new T.Mesh(new T.PlaneGeometry(2.4,1.92),new T.MeshBasicMaterial({map:ft}));m.position.set(P(11.3,0)[0],1.75,20*C+.03);scene.add(m)}for(const[t,c]of[['CAM 01\nWARD',26.6],['CAM 04\nNO SIGNAL',31]])sign(t,1.7,1.1,P(c,0)[0],1.8,C+.04,0,{glow:1,bg:'#0b1f1c',fg:'#8fe8c8',fs:80});
 sign('COMPUTER',1.1,.24,54.6,1.72,60.03,0,{bg:'#1f8f5b',fg:'#fff',fs:80});
 const all=[];scene.children.slice(first).forEach(o=>{if(o.isInstancedMesh||!o.geometry&&!o.isGroup)return;let x=o.position.x,z=o.position.z;if(o.isMesh&&x==0&&z==0){o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;if(b.max.x-b.min.x>90)return;x=(b.min.x+b.max.x)/2;z=(b.min.z+b.max.z)/2}all.push([o,zoneAt(x,z),x,z])});
 const api={feed:{canvas:fc,tex:ft},booths,near,col,mid,tris,lifts,staffDoor,btmDoors,sign,
  cull(e){const q=zoneAt(e.x,e.z);for(const[o,k,x,z]of all)o.visible=k==q&&Math.hypot(x-e.x,z-e.z)<78;return q},
  update(t,U){const g=U.g.value,v=[g.x,g.y,g.z];tubeMats.forEach((m,k)=>{m.color.setHex([0xd8fff0,0xfff0cc,0xff3018][k]).multiplyScalar(.05+v[k]*1.7);hazeM[k].color.setHex([0x9fd8c4,0xd8c69a,0xff3018][k]).multiplyScalar(v[k]*.035)});water.material.normalMap.offset.set(t*.012,t*.009);rings.forEach((m,i)=>{m.position.y=1.6+Math.sin(t*(.9+i*.2)+i*2.1)*.8;m.rotation.y=Math.sin(t*.7+i)*.16});heart.scale.setScalar(1);heart.scale.x=heart.scale.z=1+.14*Math.sin(t*5.2);for(const b of tanks.f){b.position.y=1.3+Math.sin(t*.5+b.position.x)*.05;b.rotation.y+=.0008}}};
 // map loader: only the chosen map stays in graphics memory. The others are sent again when they are next needed
 api.keep=q=>{let n=0;for(const[o,k]of all)if(k!=q&&o.isMesh&&o.geometry.attributes.position.count>300){o.geometry.dispose();n++}return n};
 return api}
