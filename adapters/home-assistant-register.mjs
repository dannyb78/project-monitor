// Temporary, isolated register interpreter. No private source data embedded.
const header=['ID','ID originali','Intervento','Responsabile','Priorità','Beneficio','Rischio','Impegno','Tipo','Nuovo HW','Stato','Dipendenze','Accettazione / note'];
export function isRegister(text){
 return typeof text==='string'&&text.split(/\r?\n/).some(line=>line.trim().startsWith('|')&&JSON.stringify(cells(line))===JSON.stringify(header));
}
const states=new Map([['completata','completed'],['da avviare','planned'],['da pianificare','planned'],['da collaudare','in_review'],['rinviata','deferred'],['sospesa','suspended'],['in implementazione','in_progress'],['in collaudo','in_review']]);
export function normalizeHomeAssistantState(raw){
 const s=raw.trim().toLowerCase();
 if(states.has(s))return states.get(s);
 if(/^da (valutare|progettare|analizzare|definire|approfondire)(?:$|[ ,;])/.test(s))return 'planned';
 if(/^da verificare$/.test(s))return 'in_review';
 if(/^bloccata(?:$| da )/.test(s))return 'blocked';
 if(/^parziale:/.test(s))return 'in_progress';
 if(/^implementata(?:$|[ ;])/.test(s)&&/collaud[oi]|osservazione funzionale residua/.test(s))return 'in_review';
 if(/^completata \(s\d+, \d{2}\/\d{2}\/\d{4}\)$/.test(s))return 'completed';
 return 'unknown';
}
function cells(line){return line.trim().slice(1,-1).split(/(?<!\\)\|/).map(x=>x.trim().replace(/\\\|/g,'|'))}
export function parseHomeAssistantRegister(markdown){
 if(typeof markdown!=='string')throw Error('Registro non valido');
 const phases=[],records=[],warnings=[],seen=new Set();let phase=null,table=false;
 for(const [index,line] of markdown.split(/\r?\n/).entries()){
  const h=/^##\s+(?:Fase\s+(\d+)\s*[—–-]\s*(.+)|(Accantonate))\s*$/.exec(line);
  if(/^#{1,2}\s/.test(line)){phase=null;table=false}
  if(h){phase={id:h[1]??'deferred',name:h[2]??h[3],line:index+1};if(phases.some(p=>p.id===phase.id))throw Error('Fase duplicata');phases.push(phase);continue}
  if(!phase||!line.trim().startsWith('|')||!line.trim().endsWith('|')){table=false;continue}
  const c=cells(line);
  if(c[0]==='ID'){if(JSON.stringify(c)!==JSON.stringify(header))throw Error('Intestazione registro incompatibile');table=true;continue}
  if(!table){if(/^(B|M)\d+$/.test(c[0]))warnings.push({id:c[0],code:'uninterpreted_register_row',line:index+1});continue}
  if(c.every(x=>/^:?-+:?$/.test(x)))continue;
  if(c.length!==header.length||! /^(B|M)\d+$/.test(c[0])||!c[2]||!c[10])throw Error('Riga registro non valida: '+(index+1));
  if(seen.has(c[0]))throw Error('ID gruppo duplicato');seen.add(c[0]);
  const [id,originalsRaw,name,responsible,priority,benefit,risk,effort,type,hardware,statusRaw,dependenciesRaw,acceptanceRaw]=c;
  const state=normalizeHomeAssistantState(statusRaw);
  if(state==='unknown')warnings.push({id,code:'unmapped_state',line:index+1});
  records.push({id,phaseId:phase.id,originalsRaw,name,responsible,priority,benefit,risk,effort,type,hardware,statusRaw,state,dependenciesRaw,acceptanceRaw,line:index+1});
 }
 if(!records.length||phases.some(p=>!records.some(r=>r.phaseId===p.id)))throw Error('Registro incompleto');
 return {phases,records,warnings};
}
