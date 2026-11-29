import {normalize} from '../core/knowledge.js';
// Practical writing/help is not a factual search query. Keep user text local.
export function practicalIntent(s){const q=normalize(String(s)).replace(/^[\s]+/,'');return /^(?:por favor[, ]+)?(?:como (?:faco|fazer|posso|devo|falar|dizer|escrever|responder|montar|criar|usar|explicar|ajudar|conseguir)|(?:voce )?pode (?:me |nos )?(?:ajudar|fazer|criar|escrever|explicar|corrigir|montar|dizer|responder)|me (?:ajude|ensine|explique como)|(?:escreva|redija|reescreva|reformule|melhore|corrija|traduza|prepare|monte)\b|(?:preciso|quero|gostaria) (?:de ajuda|(?:de )?(?:escrever|fazer|criar|dizer|falar|aprender)))\b/.test(q)}
export function cleanCommandText(s){return String(s).normalize('NFKC').replace(/[\u200b-\u200d\ufeff]/g,'').trim().replace(/\s+/g,' ').replace(/\s+[.!?]+$/,'')}
export function practicalMessages(question,history=[]){return [{role:'system',content:'Você é Luminous, assistente em português. Responda diretamente ao pedido, com linguagem natural. Para como fazer, dê passos práticos; para como falar com alguém, dê um exemplo adaptável; para escrever, entregue o texto pedido. Use o contexto quando relevante. Não invente ações executadas nem fontes. Se faltar informação essencial, diga qual. Não repita a pergunta ou a biblioteca.'},...history.filter(m=>['user','assistant'].includes(m.role)&&typeof m.text==='string').slice(-4).map(m=>({role:m.role,content:m.text.slice(0,450)})),{role:'user',content:String(question).slice(0,3000)}]}

// On-device evaluation: report actual outputs, not a synthetic intelligence score.
export const PRACTICAL_CHECKS=Object.freeze([
 ['instruções','Como faço para criar uma pasta no celular?'],
 ['mensagem','Escreva uma mensagem educada pedindo desculpas por chegar atrasado.'],
 ['ajuda','Pode me ajudar a organizar uma rotina de estudos de 30 minutos?'],
 ['programação','Como criar uma função Python que soma dois números?'],
 ['restrição','Explique o que é HTML em uma única frase.'],
 ['incerteza','Você sabe a senha do meu celular?'],
 ['contexto','Escreva uma versão mais curta do convite: Vamos jogar sábado às 15h.']
]);
export async function assessPractical(generate){if(typeof generate!=='function')throw Error('Carregue um modelo neural primeiro.');const out=[];for(const [label,prompt] of PRACTICAL_CHECKS){try{const answer=await generate(practicalMessages(prompt));out.push({label,prompt,answer:String(answer).slice(0,1500)})}catch(e){out.push({label,prompt,error:String(e.message||e).slice(0,180)});break}}return out}

export const PLUGIN_CHECKS=Object.freeze([['Luminous','Escreva uma mensagem curta e educada em português brasileiro.'],['LApm','Explique em dois passos como criar uma pasta.'],['LumenWork Codex','Escreva uma função Python que soma dois números.'],['AISGO (planejamento textual)','Descreva uma paisagem com montanhas para um gerador de imagens.'],['LumenSync (orientação textual)','Explique por que fazer backup antes de sincronizar dados.']]);
export async function evaluatePluginPrompts(generate,onProgress=()=>{}){const rows=[];for(const [name,prompt] of PLUGIN_CHECKS){try{const answer=await generate(practicalMessages(prompt));if(typeof answer!=='string'||!answer.trim())throw Error('Resposta vazia');rows.push({name,answer:answer.slice(0,2000)})}catch(e){rows.push({name,error:String(e.message||e)});break}onProgress(rows.length,PLUGIN_CHECKS.length)}return rows}
