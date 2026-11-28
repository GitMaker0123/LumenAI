import test from 'node:test';import assert from 'node:assert/strict';import {sourcesOf,sourced,sanitizeMessage} from './sources.js';import {articleAnswer} from './web-engine.js';import {runNeural} from './neural-engine.js';import {seal,unseal} from './vault.js';
const r={title:'Saturno',url:'https://pt.wikipedia.org/wiki/Saturno',date:'2026-11-28',license:'CC BY-SA 4.0'};
for(const url of ['javascript:alert(1)','http://example.org','https://user:pass@example.org','https://127.0.0.1/x','https://host.local/x'])test('fonte bloqueada '+url,()=>assert.deepEqual(sourcesOf([{url}]),[]));
test('fontes deduplicadas',()=>assert.equal(sourcesOf([r,r]).length,1));
test('fontes limitadas',()=>assert.equal(sourcesOf(Array.from({length:20},(_,i)=>({url:'https://example.org/'+i}))).length,10));
test('metadados e texto separados',()=>{const a=articleAnswer({...r,extract:'Planeta gasoso.'});assert.doesNotMatch(a.text,/https:/);assert.equal(a.sources[0].url,r.url)});
test('fonte da ferramenta permanece sem duplicar texto',async()=>{let n=0;const a=await runNeural('Saturno',{},async()=>({text:'Planeta',sources:[r],link:r.url}),async()=>++n===1?' {"tool":"wikipedia","query":"Saturno"}':'{"answer":"É um planeta."}');assert.equal(a.text,'É um planeta.');assert.deepEqual(a.sources,[r])});
test('fonte preservada em backup criptografado',async()=>{const m=sanitizeMessage(sourced({role:'assistant',text:'Planeta'},[r]));assert.deepEqual((await unseal(await seal(m,'senha-teste-1234'),'senha-teste-1234')).sources,[r])});
