import {UniversalTraining} from './uts.js';
import {Cooperative} from './pm-cooperative.js';
import {entries,referenceContext} from './knowledge.js';
import {naturalCommand} from './pm-commands.js';
import {calculate} from './reasoning.js';
import {Generative} from './pm-generative.js';
import {GSA} from './pm-gsa.js';
import {Storage} from './pm-storage.js';
import {Learning} from './pm-learning.js';
import {TrainingCoordinator} from './pm-training.js';
import {ModuleRegistry,Repare} from './pm-repare.js';
export class PMModules {
 constructor({gsa,learning,training,generative,cooperative}={}){let registry;const descriptor=(api,health)=>Object.freeze({api,health});const factories={Knowledge:()=>descriptor(referenceContext,()=>entries.length>0&&referenceContext('Python',{messages:[]},[],null).factory.includes('Python')),Commands:()=>descriptor(naturalCommand,()=>naturalCommand('Luminous seus status atuais',{settings:{}},{messages:[]}).input==='/Status'),Context:()=>{const a=chat=>Array.isArray(chat?.messages)?chat.messages:[];return descriptor(a,()=>a({messages:[1]})[0]===1)},Reasoning:()=>descriptor(calculate,()=>calculate('2+3*4')==='14'),Storage:()=>{const a=new Storage();return descriptor(a,()=>typeof a.article==='function'&&typeof a.references==='function')},Learning:()=>{const a=learning||new Learning();return descriptor(a,()=>typeof a.step==='function'&&typeof a.enqueue==='function')},'Generative Intelligence':()=>{const a=generative||new Generative();return descriptor(a,()=>typeof a.generate==='function'&&typeof a.train==='function')},GSA:()=>{const a=gsa||new GSA();return descriptor(a,()=>typeof a.search==='function'&&typeof a.wikipedia==='function')},Repare:()=>{const a=new Repare(registry);return descriptor(a,()=>typeof a.run==='function'&&a.registry===registry)}};registry=new ModuleRegistry(factories,{defer:true});registry.restore();this.registry=registry;this.training=training||new TrainingCoordinator();this.cooperative=cooperative||new Cooperative();this.uts=new UniversalTraining(this);}
 get(name){return this.registry.get(name)?.api}
 async repair(data){if(this.repairing)return {text:'Repare já ativo.'};this.repairing=true;try{let r=this.get('Repare'),selfRestored=false;if(!r||typeof r.run!=='function'||r.registry!==this.registry||r.active){const m=this.registry.factories.Repare();this.registry.modules.set('Repare',m);r=m.api;selfRestored=true;}let result;try{if(!this.uts||typeof this.uts.run!=='function')this.uts=new UniversalTraining(this);if(!this.cooperative||typeof this.cooperative.run!=='function'||typeof this.cooperative.status!=='function')this.cooperative=new Cooperative();result=await r.run(data);if(!result||typeof result.text!=='string')throw Error('Relatório inválido')}catch{const m=this.registry.factories.Repare();this.registry.modules.set('Repare',m);selfRestored=true;try{result=await m.api.run(data)}catch{return {text:'Repare não conseguiu restaurar o próprio funcionamento. Dados preservados; reinstale uma versão validada.'}}}if(selfRestored)result.text='Repare: vínculo próprio restaurado.\n'+result.text;return result}finally{this.repairing=false}}
}
