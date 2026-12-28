// Connects players straight to each other, with no accounts. Public relays only help them find each other.
import {joinRoom} from '../lib/trystero.js';
const OWNER={"app": "sublevel-nine-LHVTDo8V", "pub": {"kty": "EC", "crv": "P-256", "x": "sCptDWWhXD522rLCNTJTTGbY_ZZECnj9Eeh4H7673A4", "y": "nx8s4v4cP9CfAYJ91dlEwYSsvB6flRCgcaP6HfrG8wA"}, "salt": "6dAWFqGouk++6Lf2Z2zoeg==", "iv": "kcY2V6J/S3UQzv6d", "box": "1UbTdKlhZvV56I6qjgSkMqLuIECGwq1Li4bKr+y97uEuIy2BRFwdKTmjiribM08dS/b8X5bYTjsqkFeN2GM+WtFgG/SidcsQSnebTvS7/HGZxgDJO+3Tb1uGooP4Aps56VoeJ5UHUo/QIMB4d2zYV3zjBVcPx2Bgu1IosCAJiTVeM8u0jzBIBgetKB6tHStkT0FtxTfdlm+PNyMB+bjdYjyxB3qosHrJrKPVJZPuqGPoHYeVi5K5Jpw4Y16UpGvQTREW374xyfpZRW3csVT2hBNTQvuxJWxVQEV81PyS"};
OWNER.app+='-og';// OG players only meet other OG players
const S=crypto.subtle,enc=t=>new TextEncoder().encode(t),un=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)),b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))),EC={name:'ECDSA',namedCurve:'P-256'},SG={name:'ECDSA',hash:'SHA-256'};
const pub=S.importKey('jwk',OWNER.pub,EC,false,['verify']);let key=null;
const load=j=>S.importKey('jwk',j,EC,false,['sign']).then(k=>key=k);
const ready=(async()=>{try{const j=localStorage.getItem('s9owner');if(j)await load(JSON.parse(j))}catch(e){}})();
// the owner code unlocks a signing key; everyone else's game checks that signature before obeying a kick
async function owner(code){try{const m=await S.importKey('raw',enc(code),'PBKDF2',false,['deriveKey']),k=await S.deriveKey({name:'PBKDF2',salt:un(OWNER.salt),iterations:600000,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['decrypt']),j=JSON.parse(new TextDecoder().decode(await S.decrypt({name:'AES-GCM',iv:un(OWNER.iv)},k,un(OWNER.box))));await load(j);try{localStorage.setItem('s9owner',JSON.stringify(j))}catch(e){}return true}catch(e){return false}}
const join=(...a)=>(window.__join||joinRoom)(...a);
async function open(name){const r=join({appId:OWNER.app,password:OWNER.app+'/'+name},name),me=(await r.getSelf()).peerId,P=new Map(),L=new Set(),T={};let my={},gone=false,t=null;const fire=()=>L.forEach(f=>f({})),mk=(k,p,s)=>({peer:k,by:null,isMe:s,sameTab:s,kind:'viewer',guest:false,presence:p,updatedAt:Date.now()}),pa=r.makeAction('p'),ka=r.makeAction('k');
 pa.onMessage((d,c)=>{if(d&&typeof d=='object'&&!Array.isArray(d)&&JSON.stringify(d).length<9000){P.set(c.peerId,mk(c.peerId,d,false));fire()}});
 ka.onMessage(async(d,c)=>{if(!d||d.to!==me||Math.abs(Date.now()-d.at)>3e5||T[d.sig])return;T[d.sig]=1;try{if(await S.verify(SG,await pub,un(d.sig),enc(`kick|${name}|${d.to}|${d.at}`)))(E.kick||[]).forEach(f=>f({topic:'kick',data:{to:d.to},peer:c.peerId,sameTab:false}))}catch(e){}});const E={};
 r.onPeerJoin(({peerId})=>{if(!P.has(peerId))P.set(peerId,mk(peerId,{},false));pa.send(my,{target:peerId}).catch(()=>{});fire()});r.onPeerLeave(({peerId})=>{P.delete(peerId);fire()});r.onError?.(e=>console.warn('connection',e?.code||e));
 return{name,peers:()=>[mk(me,my,true),...P.values()],onPeers(f){L.add(f);setTimeout(()=>f({}));return()=>L.delete(f)},onConnection(){return()=>{}},connected:()=>!gone,on(k,f){(E[k]??=[]).push(f);return()=>{}},
  async presence(p){my={...my,...p};for(const k in my)if(my[k]===null)delete my[k];if(!gone&&!t)t=setTimeout(()=>{t=null;if(!gone&&P.size)pa.send(my).catch(()=>{})},15)},
  async emit(k,d){await ready;if(k!='kick'||!key)throw Object.assign(Error('no'),{code:'not_permitted'});const at=Date.now(),sig=b64(await S.sign(SG,key,enc(`kick|${name}|${d.to}|${at}`)));await ka.send({to:d.to,at,sig},{target:d.to})},
  async leave(){gone=true;L.clear();await r.leave()}}}
let base=null;const room=()=>base??=open('open').then(b=>Object.assign(b,{join:open}));
window.claude={owner,use:async n=>n=='room'?room().catch(e=>(console.warn(e),null)):n=='user'?(await ready,{canEdit:async()=>!!key}):null};
if('serviceWorker'in navigator&&location.protocol=='https:'&&document.querySelector('link[rel=manifest]'))navigator.serviceWorker.register('sw.js').catch(()=>{});
let ask=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;const b=document.getElementById('inst');if(b)b.hidden=false});document.getElementById('inst')?.addEventListener('click',()=>ask?.prompt());
