// Ready-made textures, models and lighting, all in one file, so the game starts in a few seconds.
// If the file is missing or something changed since it was made, that part is simply built on the spot.
const M=new Map(),RAW=new Map();export const packed=()=>M.size;
export async function loadPack(url='pack.gz'){if(new URLSearchParams(location.search).has('bake'))return;try{const r=await(window.packFetch||fetch(url));if(!r.ok)return;const b=new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),n=new DataView(b.buffer).getUint32(0,true),ix=JSON.parse(new TextDecoder().decode(b.subarray(4,4+n))),o=4+n+((4-n%4)%4);
 await Promise.all(ix.map(async([k,at,len,img])=>{const d=b.subarray(o+at,o+at+len);M.set(k,img?await createImageBitmap(new Blob([d],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none'}):d)}))}catch(e){console.warn('pack',e)}}
export const got=k=>M.get(k),keepRaw=(k,a)=>RAW.set(k,a);window.__raw=RAW;
