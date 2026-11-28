import {safePath,zip} from './lumenwork-archiver.js';
const MAX=4*1024*1024;
export function validateWork(w){if(!w||!Array.isArray(w.projects)||w.projects.length>50)throw Error('Projetos inválidos');const ids=new Set();for(const p of w.projects){if(typeof p.id!=='string'||ids.has(p.id)||typeof p.name!=='string'||p.name.length>100||!Array.isArray(p.files)||p.files.length>512||!Array.isArray(p.notes)||p.notes.length>500||!p.notes.every(n=>typeof n==='string'&&n.length<=8000))throw Error('Projeto inválido');ids.add(p.id);if(p.history!==undefined){if(!Array.isArray(p.history)||p.history.length>10)throw Error('Histórico inválido');for(const s of p.history){if(typeof s.id!=='string'||typeof s.label!=='string'||s.label.length>100)throw Error('Versão inválida');validateWork({projects:[{id:p.id,name:p.name,files:s.files,notes:s.notes}]})}}const names=new Set();for(const f of p.files){const n=safePath(f.path).toLowerCase();if(names.has(n)||typeof f.text!=='string')throw Error('Arquivo inválido');names.add(n)}}if(new TextEncoder().encode(JSON.stringify(w)).length>MAX)throw Error('Limite de projetos: 4 MiB');return w}
export function create(w,name){name=name.trim();if(!name||name.length>100)throw Error('Nome inválido');const p={id:crypto.randomUUID(),name,notes:[],files:[]};validateWork({projects:[...w.projects,p]});w.projects.push(p);return p}
export function update(w,id,fn){const copy=structuredClone(w),p=copy.projects.find(p=>p.id===id);if(!p)throw Error('Projeto não encontrado');fn(p);validateWork(copy);w.projects=copy.projects;return p}
export function put(w,id,path,text){path=safePath(path);return update(w,id,p=>{const i=p.files.findIndex(f=>f.path.toLowerCase()===path.toLowerCase());if(i<0)p.files.push({path,text});else p.files[i]={path,text}})}
export function note(w,id,text){if(!text.trim())throw Error('Nota vazia');return update(w,id,p=>p.notes.push(text))}
export function packageProject(p){return zip(p.files.map(f=>({path:f.path,data:f.text})))}


export function snapshot(w,id,label){return update(w,id,p=>{p.history??=[];if(p.history.length>=10)throw Error('Limite de 10 versões');p.history.push({id:crypto.randomUUID(),label:String(label).slice(0,100),files:structuredClone(p.files),notes:[...p.notes]})})}
export function restore(w,id,version){return update(w,id,p=>{const s=p.history?.find(x=>x.id===version);if(!s)throw Error('Versão ausente');p.files=structuredClone(s.files);p.notes=[...s.notes]})}

