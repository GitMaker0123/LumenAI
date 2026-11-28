import {reportProgress,stopProgress} from './progress.js';
import {loadRuntime,runtimeURL} from './lumen-neural.js';
// Optional local Wllama 2.x runtime, no network inference.
let engine=null, busy=false;
export const browserReady=()=>!!engine;
export async function loadBrowserModel(file, loader=loadRuntime){
 if(busy||engine)throw Error('Descarregue o modelo atual primeiro.');
 busy=true;reportProgress('model',0,2,'running','Verificando GGUF');let instance;try{if(!file||file.size<16||file.size>2*1024**3||!file.name?.toLowerCase().endsWith('.gguf')||await file.slice(0,4).text()!=='GGUF')throw Error('Selecione um GGUF válido de até 2 GiB.');reportProgress('model',1,2,'running','GGUF validado; carregando modelo');const {Wllama}=await loader();instance=new Wllama({'single-thread/wllama.wasm':runtimeURL('single-thread/wllama.wasm')});await instance.loadModel([file],{n_threads:1,n_ctx:2048});engine=instance;reportProgress('model',2,2,'complete','Modelo carregado; teste a inferência');}catch(e){stopProgress('model','failed',e.message);try{await instance?.exit()}catch{}throw Error('Falha ao carregar motor GGUF: '+e.message)}finally{busy=false}}
export async function unloadBrowserModel(){if(busy)throw Error('Aguarde a geração.');const e=engine;engine=null;reportProgress('model',0,2,'waiting','Selecione um GGUF');if(e)await e.exit()}
export function chatPrompt(messages){return messages.map(m=>'<|im_start|>'+(['system','assistant','user'].includes(m.role)?m.role:'user')+'\n'+String(m.content).replace(/<\|(?:im_start|im_end|endoftext)\|>/g,'').slice(0,2400)+'<|im_end|>\n').join('')+'<|im_start|>assistant\n'}
export async function browserGenerate(messages){if(!engine||busy)throw Error('Modelo no navegador indisponível ou ocupado.');busy=true;try{const result=await engine.createCompletion(chatPrompt(messages),{nPredict:256,sampling:{temp:0.25,top_p:0.85,min_p:0.05}});if(typeof result!=='string'||!result.trim())throw Error('Resposta vazia');return result.split(/<\|(?:im_end|endoftext)\|>/)[0].trim()||(()=>{throw Error('Resposta vazia')})()}finally{busy=false}}
