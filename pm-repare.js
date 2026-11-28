// Repair runtime bindings, not source code or personal records.
export class ModuleRegistry {
 constructor(factories,{defer=false}={}){this.factories=Object.freeze({...factories});this.modules=new Map();if(!defer)this.restore();}
 restore(){for(const [name,make] of Object.entries(this.factories)){try{this.modules.set(name,make())}catch{this.modules.delete(name)}}}
 get(name){return this.modules.get(name)}
 async diagnose(){const results=[];for(const [name,make] of Object.entries(this.factories)){let module=this.get(name),repaired=false,ok=false;try{ok=module?.api!=null&&!!(await module?.health?.())}catch{}if(!ok){try{module=make();this.modules.set(name,module);ok=module.api!=null&&!!(await module.health());repaired=ok}catch{}}if(!ok)this.modules.delete(name);results.push({name,ok,repaired})}return results}
}
export class Repare {
 constructor(registry){this.registry=registry;this.active=false;this.last=[]}
 async run(data){if(this.active)return {text:'Repare já ativo.'};this.active=true;try{this.last=await this.registry.diagnose();const issues=[],migrations=[];for(const k of ['acquired','reviews','gsaReferences'])if(data[k]===undefined){data[k]=[];migrations.push(k+': campo ausente inicializado sem apagar outros dados.')}for(const k of ['notes','chats','acquired','reviews','gsaReferences'])if(!Array.isArray(data[k]))issues.push(k+' inválido; dados preservados, restaure um backup.');if(!data.settings||typeof data.settings!=='object'||Array.isArray(data.settings))issues.push('Configurações inválidas; restaure um backup.');const failed=this.last.filter(r=>!r.ok);return {text:'Repare: diagnóstico local concluído.\n'+this.last.map(r=>r.name+': '+(r.ok?(r.repaired?'restaurado e testado':'OK'):'falha não reparada')).join('\n')+(migrations.length?'\n'+migrations.join('\n'):'')+(issues.length?'\n'+issues.join('\n'):'')+'\n'+(failed.length||issues.length?'Há falhas que exigem intervenção.':'Verificações locais aprovadas.')+' Código fonte e dados pessoais não foram reescritos. Disponibilidade de serviços externos e inferência real não foram testadas. Repare desativado.'}}finally{this.active=false}}
}
