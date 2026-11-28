// Progress counts completed, observable units, never elapsed-time guesses.
const entries=new Map(),listeners=new Set();
export function progressValue(done,total){if(!Number.isFinite(done)||!Number.isFinite(total)||total<=0)return null;return Math.floor(100*Math.max(0,Math.min(done,total))/total)}
export function reportProgress(id,done,total,state,detail=''){const p={id,done,total,percent:progressValue(done,total),state,detail:String(detail)};entries.set(id,p);for(const fn of listeners){try{fn(p)}catch{}}return p}
export function getProgress(id){return entries.get(id)||null}
export function onProgress(fn){listeners.add(fn);return ()=>listeners.delete(fn)}
export function resetProgress(ids){for(const id of ids)entries.delete(id)}
export function stopProgress(id,state,detail){const p=getProgress(id);return reportProgress(id,p?.done??0,p?.total??null,state,detail)}
export function learningProgress(topics,hasTopic,paused,queue=0){const known=topics.filter(hasTopic).length;return {done:known,total:topics.length,percent:progressValue(known,topics.length),state:known===topics.length?'complete':paused?'paused':queue>0?'running':'waiting',detail:`${known}/${topics.length} assuntos armazenados · ${queue} na fila`}}
export function progressLabel(p){if(!p)return 'Não iniciado';const states={running:'Em andamento',complete:'Concluído',paused:'Pausado',blocked:'Bloqueado',failed:'Falhou',cancelled:'Cancelado',waiting:'Aguardando',reviewed:'Inspecionado'};return `${p.percent===null?'':p.percent+'% · '}${states[p.state]||p.state}${p.detail?' — '+p.detail:''}`}

// The service worker owns this exact cache and adds only its shell asset list.
export const SHELL_FILE_COUNT=65;
export const SHELL_CACHE_VERSION='7.7.2_LAgent_PM_RC3';
export async function shellProgress(cacheStorage,scope){if(!cacheStorage)return reportProgress('shell',0,SHELL_FILE_COUNT,'blocked','Cache indisponível');const name='lumen:'+scope+':'+SHELL_CACHE_VERSION;try{if(!(await cacheStorage.keys()).includes(name))return reportProgress('shell',0,SHELL_FILE_COUNT,'waiting','Aguardando cache desta versão');const cache=await cacheStorage.open(name);const done=Math.min((await cache.keys()).length,SHELL_FILE_COUNT);return reportProgress('shell',done,SHELL_FILE_COUNT,done===SHELL_FILE_COUNT?'complete':'running',`${done}/${SHELL_FILE_COUNT} arquivos do aplicativo no cache`)}catch(e){return stopProgress('shell','failed',e.message)}}
