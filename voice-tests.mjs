import test from 'node:test';import assert from 'node:assert/strict';import {Voice,selectVoice} from './voice.js';
const local={lang:'pt-BR',localService:true},remote={lang:'pt-BR',localService:false},en={lang:'en-US',localService:true};
class R{static async available(){return 'available'};processLocally=false;start(){this.started=true}abort(){this.aborted=true}}
function env(){const e={SpeechRecognition:R,SpeechSynthesisUtterance:class{constructor(text){this.text=text}},speechSynthesis:{getVoices:()=>[remote,local],cancel(){this.cancelled=true},speak(u){this.last=u}}};return e}
test('voice preferred Portuguese',()=>assert.equal(selectVoice([en,remote]),remote));
test('voice offline rejects network voice',()=>assert.equal(selectVoice([remote],'pt-BR',true),null));
test('voice offline chooses local',()=>assert.equal(selectVoice([remote,local],'pt-BR',true),local));
test('missing recognition explicit failure',async()=>assert.rejects(new Voice({}).listen(),/não suportado/));
test('microphone result trimmed and bounded',async()=>{const v=new Voice(env());let result;await v.listen({onText:t=>result=t});v.recognition.onresult({results:[[{transcript:' oi '}]]});assert.equal(result,'oi');v.stopListening()});
test('offline microphone local flag',async()=>{const v=new Voice(env());await v.listen({offline:true});assert.equal(v.recognition.processLocally,true);v.stopListening()});
test('offline microphone never starts unsupported engine',async()=>{class X{start(){assert.fail()}}await assert.rejects(new Voice({SpeechRecognition:X}).listen({offline:true}),/offline/)});
test('stop ignores late recognition events',async()=>{const v=new Voice(env());await v.listen({onText:()=>assert.fail()});const r=v.recognition;v.stop();r.onresult({results:[[{transcript:'late'}]]});assert.equal(r.aborted,true)});
test('synthesis chooses local offline and stops',()=>{const e=env(),v=new Voice(e);v.speak('olá',{offline:true});assert.equal(e.speechSynthesis.last.voice,local);assert.equal(v.speaking,true);v.stop();assert.equal(v.speaking,false)});
test('synthesis refuses no local voice offline',()=>{const e=env();e.speechSynthesis.getVoices=()=>[remote];assert.throws(()=>new Voice(e).speak('olá',{offline:true}),/Nenhuma voz local/)});
