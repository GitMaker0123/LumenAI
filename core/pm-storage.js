import {safeQuery,remember,validWiki} from './web-engine.js';
import {cleanResults} from './pm-gsa.js';
export function validateReferences(a){if(!Array.isArray(a))return [];return a.slice(0,300).flatMap(x=>{const r=cleanResults([x])[0];return r&&typeof x.query==='string'&&safeQuery(x.query)&&typeof x.date==='string'?[{title:r.title,url:r.url,...(r.allowStorage&&r.excerpt?{excerpt:r.excerpt,license:r.license,attribution:r.attribution,allowStorage:true}:{}),query:x.query,date:x.date.slice(0,40)}]:[]})}
export class Storage {
 article(data,r){if(!r||!validWiki(r.url)||!Array.isArray(data.acquired))return false;remember(data,r);return true}
 references(data,results,query){if(!safeQuery(query))return 0;const records=cleanResults(results),old=validateReferences(data.gsaReferences);const fresh=records.filter(r=>r.allowStorage&&r.excerpt).map(r=>({...r,query,date:new Date().toISOString()}));data.gsaReferences=[...fresh,...old.filter(r=>!fresh.some(x=>x.url===r.url))].slice(0,300);return fresh.length}
 recall(data,q){return validateReferences(data.gsaReferences).filter(r=>r.query.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()===q.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()).slice(0,5)}
}

export function referenceText(refs){return refs.map(r=>r.title+(r.excerpt?' — '+r.excerpt:'')).join('\n\n')}
