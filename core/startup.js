import {reportProgress,stopProgress} from './progress.js';
import {recallWeb} from './web-engine.js';
import {installRuntime,runtimeStatus} from '../neural/lumen-neural.js';
// A finite, public curriculum, never personal data or arbitrary chat messages.
export const START_TOPICS=Object.freeze(['Língua portuguesa','Matemática','História','Geografia','Arte','Ciência','Química','Física','Python','Java (linguagem de programação)','HTML','JavaScript']);
export function learnAll(data,learning){
 if(data.settings?.offline||data.settings?.webKnowledge===false||data.settings?.backgroundLearning===false)return {queued:0,known:0,total:START_TOPICS.length,paused:true};
 let queued=0,known=0;for(const q of START_TOPICS){if(recallWeb(data,q))known++;else if(learning?.enqueueTopic(data,q))queued++}return {queued,known,total:START_TOPICS.length,paused:false};
}
export function learningText(r){return r.paused?'Aprenda Tudo pausado: verifique modo offline e aprendizado em segundo plano.':`Aprenda Tudo: ${r.known}/${r.total} assuntos iniciais já armazenados; ${r.queued} novos na fila. A pesquisa ocorre enquanto a sessão está aberta. Não é treinamento dos pesos neurais.`}
export function autoInstaller({check=runtimeStatus,install=installRuntime}={}){
 let pending=null;return async ({offline=false,online=true,onProgress=()=>{}}={})=>{
  if(pending)return pending;
  pending=(async()=>{if(await check()){reportProgress('runtime',3,3,'complete','Arquivos já guardados');return {installed:true,cached:true}}if(offline||!online){reportProgress('runtime',0,3,'paused','Sem internet ou modo offline');return {installed:false,paused:true}}return install({offline,onProgress})})();
  try{return await pending}finally{pending=null}
 };
}
