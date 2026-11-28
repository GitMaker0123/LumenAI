import {searchMemory} from './reasoning.js';
export const help='/Image descrição · /Storage texto · /Recall termo · /Forget número · /Search assunto · /Offline · /Status · /Help · /Backup · /Restore · /Plugins';export function command(s){const m=s.match(/^\/([a-z]+)(?:\s+([\s\S]*))?$/i);return m?{name:m[1].toLowerCase(),arg:(m[2]||'').trim()}:null}export const recall=searchMemory;
