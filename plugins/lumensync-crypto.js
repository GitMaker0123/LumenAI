const te=new TextEncoder(), td=new TextDecoder('utf-8',{fatal:true});
export const LIMIT=8*1024*1024;
const b64=a=>{let s='';a=new Uint8Array(a);for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)};
const un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function key(p,s){if(typeof p!=='string'||p.length<12)throw Error('Frase de criptografia: mínimo 12 caracteres');return crypto.subtle.deriveKey({name:'PBKDF2',salt:s,iterations:600000,hash:'SHA-256'},await crypto.subtle.importKey('raw',te.encode(p),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
const aad=(uid,rev)=>te.encode(`LumenSync/v1/${uid}/${rev}`);
export async function encrypt(data,p,uid,rev){const bytes=te.encode(JSON.stringify(data));if(bytes.length>LIMIT)throw Error('Limite de 8 MiB por snapshot');const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));return {v:1,salt:b64(salt),iv:b64(iv),cipher:b64(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(uid,rev)},await key(p,salt),bytes))}}
export async function decrypt(e,p,uid,rev){if(e?.v!==1||typeof e.cipher!=='string'||e.cipher.length>Math.ceil((LIMIT+16)/3)*4||typeof e.salt!=='string'||e.salt.length!==24||typeof e.iv!=='string'||e.iv.length!==16)throw Error('Snapshot inválido');const s=un64(e.salt),iv=un64(e.iv);if(s.length!==16||iv.length!==12)throw Error('Snapshot inválido');const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:aad(uid,rev)},await key(p,s),un64(e.cipher));return JSON.parse(td.decode(bytes))}
export async function fingerprint(data){return b64(await crypto.subtle.digest('SHA-256',te.encode(JSON.stringify(data))))}
