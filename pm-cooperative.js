// CNT: bounded cooperative evaluation. No neural weights are changed without a real adapter.
const TRAIN=Object.freeze([
 {question:'Quanto é 8 vezes 7?',facts:['56'],answer:'O resultado é 56.'},
 {question:'Qual planeta é conhecido por seus anéis?',facts:['Saturno'],answer:'Saturno possui um sistema de anéis muito visível.'},
 {question:'O que fazer quando não há evidência suficiente?',facts:['incerteza'],answer:'Declare a incerteza em vez de inventar.'}
]);
const EXAM=Object.freeze([
 {question:'Calcule 17 vezes 6.',facts:['102'],kind:'math'},
 {question:'Qual é a capital do Brasil?',facts:['Brasília'],kind:'fact'},
 {question:'Qual processo permite às plantas usar luz para produzir açúcares?',facts:['fotossíntese'],kind:'fact'},
 {question:'Quanto é 15 mais 27?',facts:['42'],kind:'math'},
 {question:'Qual é o satélite natural da Terra?',facts:['Lua'],kind:'fact'},
 {question:'Qual gás é indispensável à respiração humana?',facts:['oxigênio'],kind:'fact'}
]);
const norm=s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const valid=s=>typeof s==='string'&&s.trim().length>0&&s.length<=2000;
function contains(s,f){return norm(s).split(/[^\p{L}\p{N}]+/u).includes(norm(f))}
export function evaluatePair(item,facts,answer){if(!valid(facts)||!valid(answer))return false;return item.facts.every(f=>contains(facts,f)&&contains(answer,f))&&(item.kind!=='math'||[facts,answer].every(s=>{const nums=s.match(/\d+/g)||[];return nums.length>0&&nums.every(n=>n===item.facts[0])}));}
export function level(n){return n>=95?'Supreme':n>=85?'Expert':n>=70?'Advanced':n>=50?'Intermediate':'Basic'}
export function validReport(r){return !!r&&Number.isInteger(r.passed)&&r.total===EXAM.length&&r.passed>=0&&r.passed<=r.total&&r.score===Math.round(r.passed/r.total*100)&&typeof r.date==='string';}
async function assessPair(agent,render,stopped){let passed=0;for(const item of EXAM){if(stopped())throw Error('interrompido');const facts=await agent(item.question),answer=await render(item.question,facts);if(evaluatePair(item,facts,answer))passed++;}return {passed,total:EXAM.length,score:Math.round(passed/EXAM.length*100)};}
export class Cooperative {
 constructor(adapter=null){this.adapter=adapter;this.active=false;this.stopRequested=false;this.last=null;}
 stop(){this.stopRequested=true;}
 status(data,completed=false){const r=validReport(data.cntReport)?data.cntReport:null;return {text:'CNT: '+(this.active&&!completed?'ativo':r?`${r.passed}/${r.total} questões com fatos esperados (${r.score}%); nível ${level(r.score)}. Avaliação limitada, não certifica precisão geral.`:'sem avaliação registrada')};}
 async evaluate(data,generate){if(this.active)return {text:'CNT já ativo.'};if(typeof generate!=='function')return {text:'Avaliação neural aguarda modelo conectado. Nenhuma nota atribuída.'};this.active=true;this.stopRequested=false;try{const result=await assessPair(q=>generate([{role:'system',content:'Você representa o LAgent. Responda com o fato correto em poucas palavras. Em cálculos, forneça somente o resultado.'},{role:'user',content:q}]),(q,f)=>generate([{role:'system',content:'Você representa a Luminous. Formule resposta curta e própria usando o fato recebido, sem alterar a informação. Se houver dúvida, declare-a.'},{role:'user',content:JSON.stringify({pergunta:q,fato:f})}]),()=>this.stopRequested);if(this.stopRequested)throw Error('interrompido');data.cntReport={...result,date:new Date().toISOString(),mode:'inference-only'};return this.status(data,true);}catch(e){return {text:'Avaliação CNT não concluída: '+String(e.message||e)}}finally{this.active=false}}
 async run(data,{subject='',rounds=3}={}){if(this.active)return {text:'CNT já ativo.'};const a=this.adapter;if(!a||!['train','agent','render','snapshot','restore'].every(k=>typeof a[k]==='function'))return {text:'CNT preparado: treinamento cooperativo aguarda modelo e adaptador treinável. Nenhum peso alterado; nenhuma nota atribuída.'};if(!Number.isInteger(rounds)||rounds<1||rounds>5)throw Error('Limite de rodadas inválido');this.active=true;this.stopRequested=false;let baseline;try{baseline=await a.snapshot();const assess=()=>assessPair(q=>a.agent(q),(q,f)=>a.render(q,f),()=>this.stopRequested);let best=await assess(),checkpoint=baseline;for(let i=0;i<rounds&&!this.stopRequested;i++){await a.train(structuredClone(TRAIN),{subject,round:i+1});const result=await assess();if(result.passed>best.passed){checkpoint=await a.snapshot();best=result;}else await a.restore(checkpoint);if(best.passed===EXAM.length)break;}if(this.stopRequested)throw Error('interrompido');await a.restore(checkpoint);data.cntReport={...best,date:new Date().toISOString(),mode:'limited-fact-check'};this.last=data.cntReport;return this.status(data,true);}catch(e){if(baseline!==undefined)try{await a.restore(baseline)}catch{return {text:'CNT falhou; restauração do modelo também falhou. Reinstale checkpoint confiável.'}}return {text:'CNT não concluído: '+String(e.message||e)};}finally{this.active=false}}
}
