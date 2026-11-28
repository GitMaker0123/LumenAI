import {express} from './neural-format.js';
import {runNeural} from './neural-engine.js';
import {CURRICULUM} from './pm-curriculum.js';
// Independent generative module; a real trainer is optional and must be supplied by trusted code.
export const GENERATIVE_STAGES=Object.freeze(['Compreensão','Respostas próprias','Ferramentas e contexto']);
export class Generative {
 constructor(adapter=null){this.adapter=adapter;this.active=false;this.stopRequested=false;this.last=[]}
 async generate(prompt,context,tools,generate){const result=await runNeural(prompt,context,tools,generate);return context.cooperativeVoice===true?express(prompt,result,generate):result}
 stop(){this.stopRequested=true}
 async train({maxSteps=12,target=.9}={}){if(this.active)return {text:'Treinamento generativo já em andamento.'};if(!this.adapter||!['trainStep','evaluate','checkpoint'].every(k=>typeof this.adapter[k]==='function'))return {text:'Generative Intelligence: awaiting-model — é necessário um modelo treinável e um adaptador real. GGUF de inferência não é um treinador.'};if(!Number.isInteger(maxSteps)||maxSteps<1||maxSteps>100||!Number.isFinite(target)||target<=0||target>1)throw Error('Limites inválidos');this.active=true;this.stopRequested=false;const done=[];try{for(const stage of GENERATIVE_STAGES){let passed=false;for(let i=0;i<maxSteps&&!this.stopRequested;i++){await this.adapter.trainStep(stage,{examples:structuredClone(CURRICULUM[stage].train)});if(this.stopRequested)break;const score=await this.adapter.evaluate(stage,{split:'heldout',examples:structuredClone(CURRICULUM[stage].heldout)});if(!Number.isFinite(score)||score<0||score>1)throw Error('Avaliação inválida');if(score>=target){await this.adapter.checkpoint(stage);done.push(stage);passed=true;break}}if(!passed){this.last=done;return {text:'Treinamento generativo '+(this.stopRequested?'interrompido':'limitado')+'; etapas aprovadas pelo adaptador: '+done.join(', ')}}}this.last=done;return {text:'Adaptador reportou as três etapas concluídas; precisão real exige avaliação independente.'}}catch(e){return {text:'Treinamento generativo falhou: '+e.message}}finally{this.active=false}}
}
