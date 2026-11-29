import {APIS} from '../LuminousAPIs.js';
import {reportProgress,stopProgress} from '../core/progress.js';
// LumenNeural: version-pinned local runtime installation, independent of GitHub Actions.
// The model and prompts are never sent to the CDN by this module.
export const RUNTIME_VERSION=APIS.wllamaVersion;
export const RUNTIME_CDN=APIS.wllamaPrimary;
export const RUNTIME_MIRROR=APIS.wllamaMirror;
export const RUNTIME_FILES=Object.freeze(['index.js','single-thread/wllama.wasm']);
const base=new URL('../',import.meta.url);
export const runtimeURL=(file)=>{if(!RUNTIME_FILES.includes(file))throw Error('Arquivo neural desconhecido.');return new URL('vendor/wllama-2.3.7/'+file,base).href};
export const runtimeCacheName=()=> 'lumen-neural:'+base.href+':'+RUNTIME_VERSION;
export async function runtimeStatus(cacheStorage=globalThis.caches){if(!cacheStorage)return false;const c=await cacheStorage.open(runtimeCacheName());const found=await Promise.all(RUNTIME_FILES.map(p=>c.match(runtimeURL(p))));return found.every(Boolean)}
export async function validateRuntimeAsset(file,response){
 if(!RUNTIME_FILES.includes(file)||!response?.ok||response.type==='opaque')throw Error('Download inválido: '+file);
 const mime=(response.headers.get('content-type')||'').split(';')[0].toLowerCase();
 const bytes=await response.arrayBuffer();
 if(bytes.byteLength>10*1024*1024)throw Error('Arquivo neural excede limite: '+file);
 if(file.endsWith('.wasm')){if(bytes.byteLength<100000||!WebAssembly.validate(bytes))throw Error('WebAssembly inválido: '+file);return new Response(bytes,{headers:{'Content-Type':'application/wasm'}})}
 const code=new TextDecoder().decode(bytes);if(!['application/javascript','text/javascript','application/x-javascript','application/octet-stream'].includes(mime)||bytes.byteLength<10000||!code.includes('Wllama')||/^\s*</.test(code))throw Error('Módulo JavaScript inválido: '+file);
 return new Response(bytes,{headers:{'Content-Type':'text/javascript; charset=utf-8'}});
}
let installing=false;
export async function installRuntime({offline=false,cacheStorage=globalThis.caches,fetcher=globalThis.fetch,onProgress=()=>{}}={}){
 if(installing)throw Error('Instalação neural em andamento.');if(!cacheStorage)throw Error('Cache do navegador indisponível. Use HTTPS.');
 if(offline)throw Error('Modo offline ativo. Conecte-se para instalar o motor.');
 installing=true;reportProgress('runtime',0,RUNTIME_FILES.length+1,'running','Verificando arquivos');try{
 if(await runtimeStatus(cacheStorage)){reportProgress('runtime',RUNTIME_FILES.length+1,RUNTIME_FILES.length+1,'complete','Arquivos já guardados');return {installed:true,cached:true};}
 const c=await cacheStorage.open(runtimeCacheName());const files=[];
 for(const p of RUNTIME_FILES){onProgress('Baixando '+p+'…');let asset,error;for(const source of [RUNTIME_CDN,RUNTIME_MIRROR]){try{const response=await fetcher(source+p,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-cache',redirect:'follow',signal:AbortSignal.timeout(60000)});if(response.url&&new URL(response.url).origin!==new URL(source).origin)throw Error('Redirecionamento externo não autorizado');asset=await validateRuntimeAsset(p,response);break}catch(e){error=e;onProgress('Falha em '+new URL(source).hostname+': '+e.message)}}if(!asset)throw Error(p+': '+error?.message);files.push([p,asset]);reportProgress('runtime',files.length,RUNTIME_FILES.length+1,'running',p+' validado')}
 try{for(const [p,r] of files)await c.put(runtimeURL(p),r)}catch(e){for(const p of RUNTIME_FILES)await c.delete(runtimeURL(p)).catch(()=>{});throw e}
 onProgress('Motor armazenado localmente.');reportProgress('runtime',RUNTIME_FILES.length+1,RUNTIME_FILES.length+1,'complete','Arquivos guardados no cache');return {installed:true,cached:false};
 }catch(e){stopProgress('runtime','failed',e.message);throw e}finally{installing=false}
}
export async function loadRuntime(){
 if(!await runtimeStatus())throw Error('Instale o motor Wllama na aba Plugin primeiro.');
 if(!globalThis.navigator?.serviceWorker?.controller)throw Error('Reabra o LumenAI para ativar o cache local.');
 // Check that the current service worker can serve the installed file before importing it.
 const r=await fetch(runtimeURL('index.js'),{cache:'no-store'});if(!r.ok||!(r.headers.get('content-type')||'').includes('javascript'))throw Error('Cache neural não acessível. Feche todas as abas do LumenAI e reabra.');
 return import(runtimeURL('index.js'));
}
