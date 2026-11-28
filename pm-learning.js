import {safeQuery,topic,recallWeb} from './web-engine.js';
import {normalize} from './knowledge.js';
// Queue only public factual topics already requested by the user, not private conversations.
export class Learning {
 constructor({clock=()=>Date.now(),interval=30000}={}){this.clock=clock;this.interval=interval;this.sessions=new WeakMap();}
 state(d){if(!this.sessions.has(d))this.sessions.set(d,{queue:[],pending:null,busy:false,last:-Infinity,controller:null});return this.sessions.get(d)}
 enqueue(d,message){const m=String(message).match(/^(?:o que (?:é|são)|quem (?:é|foi)|defina|explique|fale sobre)\s+(.+)/iu);return m?this.enqueueTopic(d,m[1]):false}
 enqueueTopic(d,subject){if(d.settings?.offline||d.settings?.webKnowledge===false||d.settings?.backgroundLearning===false)return false;const q=topic(subject);if(!safeQuery(q)||/\b(?:voce|luminous|lumen|eu|apelido|seu|sua)\b/i.test(normalize(q))||recallWeb(d,q))return false;const s=this.state(d);if(s.queue.length>=12||s.queue.some(x=>normalize(x)===normalize(q))||s.pending?.query===q||s.current===q)return false;s.queue.push(q);return true}
 async step(d,{search,store,canCommit=()=>true}={}){const s=this.state(d);if(s.busy||d.settings?.offline||d.settings?.webKnowledge===false||d.settings?.backgroundLearning===false||globalThis.navigator?.onLine===false)return false;if(s.pending){if(!canCommit())return false;const r=s.pending;const ok=store(r);if(ok)s.pending=null;return !!ok}if(!s.queue.length||this.clock()-s.last<this.interval)return false;s.busy=true;s.last=this.clock();const q=s.queue.shift();s.current=q;s.controller=new AbortController();try{if(recallWeb(d,q))return false;const r=await search(q,s.controller.signal);if(!r||s.controller.signal.aborted||d.settings?.offline||d.settings?.webKnowledge===false||d.settings?.backgroundLearning===false)return false;s.pending=r;if(!canCommit())return false;const ok=store(r);if(ok)s.pending=null;return !!ok}catch{return false}finally{s.busy=false;s.controller=null;s.current=null}}
 count(d){const s=this.state(d);return s.queue.length+Number(!!s.pending)}
 pause(d){const s=this.sessions.get(d);s?.controller?.abort();if(s)s.pending=null}
 reset(d){this.pause(d);this.sessions.delete(d)}
}
