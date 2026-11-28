// Luminous is the presentation facade; LAgent owns decisions and tools.
import {LAgentPM} from './lagent-pm.js';
export class LuminousAI { constructor(agent=new LAgentPM()){this.agent=agent;} async respond(message,data,chat){return this.agent.respond(message,data,chat);} }
