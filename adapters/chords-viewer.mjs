import {semanticModel} from '../core/semantic-model.mjs';
import {governanceProfile,acquireCvDocuments} from '../core/governance-profile.mjs';
export {acquireCvDocuments as acquireDocuments};
export function cvRowCoverage(text,path,revision,knownIds){
 const lines=text.split(/\r?\n/),known=new Set(knownIds),diagnostics=[];
 for(let i=0;i<lines.length;i++){
  const m=lines[i].match(/^\s*\|\s*(?:\*\*)?((?:M|I)\d+(?:bis|\.\d+[a-z]?)?|v\d+(?:\.\d+)+[a-z]?)(?=\s|\*|\|)/i);
  if(m&&!known.has(m[1]))diagnostics.push({code:'CV_ROW_NOT_PROJECTED',id:m[1],path,line:i+1,revision});
 }
 return diagnostics;
}
import {sourceInventory,propertyClaim} from '../core/source-inventory.mjs';
// Only explicit production declarations in the competent checkpoint section.
export function productionClaim(text,path,revision){
 const lines=text.split(/\r?\n/),current=lines.findIndex(l=>/^##\s+Checkpoint corrente\s*$/i.test(l.trim())),start=current>=0?current:lines.findIndex(l=>/^##\s+Baseline\s*$/i.test(l.trim()));
 const candidates=[];
 if(start>=0)for(let i=start+1;i<lines.length&&!/^##\s/.test(lines[i]);i++){
  const m=lines[i].match(/^\s*[-*]?\s*(?:\*\*)?Produzione(?:\*\*)?\s*:?\s*(v\d+(?:\.\d+)+)(?![\w.-])/i);
  if(m)candidates.push({value:m[1],path,line:i+1,revision});
 }
 const values=[...new Set(candidates.map(x=>x.value))];
 return {value:values.length===1?values[0]:null,classification:values.length===1?'documented':'unknown',competence:'production_declaration',validity:'unknown',reason:values.length>1?'conflict':values.length===0?'not_interpreted':null,sources:candidates,rule:'cv-status-baseline-production'};
}
function section(t,name){let lines=t.split(/\r?\n/),i=lines.findIndex(l=>l.startsWith('## ')&&l.toLowerCase().includes(name.toLowerCase()));if(i<0)return '';let end=lines.findIndex((l,j)=>j>i&&l.startsWith('## '));return lines.slice(i+1,end<0?undefined:end).join('\n')}
function rows(t){return t.split(/\r?\n/).filter(l=>l.trim().startsWith('|')).map(l=>l.trim().slice(1,-1).split('|').map(v=>v.trim())).filter(r=>r.length>=2&&!r[0].startsWith('---'))}
export function statusOf(text){if(/\b(?:non|da)\s+(?:accettat|completat|conclus|chius)|non ancora/i.test(text))return 'Stato da riconciliare';if(/accettat[aoe].{0,35}riserva.*superata/i.test(text))return 'Accettata';if(/accettat[aoe].{0,35}riserva/i.test(text))return /#137/.test(text)?'Accettata con riserva #137':'Accettata con riserva';if(/\bcompletat[aoe]|\bconclus[aoe]/i.test(text))return 'Completata';if(/non accettat|non chius|da accettare/i.test(text))return 'Stato da riconciliare';if(/chius[ao] tecnicamente/i.test(text))return 'Chiusa tecnicamente';if(/accettat[aoe]/i.test(text))return 'Accettata';if(/chius[ao]/i.test(text))return 'Chiusa';if(/in corso/i.test(text))return 'In corso';if(/\bapert[aoe]\b/i.test(text))return 'Aperta';if(/\bsospes[aoe]\b/i.test(text))return 'Sospesa';if(/implementazione autorizzata/i.test(text))return 'Stato da riconciliare';if(/pianificat|previst|da avviare/i.test(text))return 'Pianificata';return 'Stato da riconciliare'}
export function validateDocumentStructure(d,project){const paths=project.sources.map(s=>s.path);if(!section(d.docs[paths[1]],'Milestone')||!section(d.docs[paths[2]],'Esito per fase')||!(section(d.docs[paths[0]],'Checkpoint corrente')||section(d.docs[paths[0]],'Baseline')))throw Error('Struttura documentale cambiata: interpretazione sospesa');}
const unknownState='Stato da riconciliare';
const milestoneId=/^(M\d+|v\d+(?:\.\d+)+[a-z]?)(?=\s|$)/;
function scopedRows(text,heading){
 const lines=text.split(/\r?\n/),start=lines.findIndex(l=>heading.test(l.trim()));
 if(start<0)return [];
 const result=[];
 for(let i=start+1;i<lines.length&&!/^#{1,2}\s/.test(lines[i]);i++){
  const line=lines[i].trim();if(!line.startsWith('|')||!line.endsWith('|'))continue;
  const cells=line.slice(1,-1).split('|').map(v=>v.trim().replace(/\*\*/g,''));
  if(cells.length>=2&&!/^[: -]+$/.test(cells[0]))result.push({cells,line:i+1});
 }
 return result;
}
const cleanLabel=s=>s.replace(/\[([^\]]+)\]\([^)]*\)/g,'$1').trim();
function milestoneLabel(raw,id){
 const tail=raw.slice(id.length).trim(),parts=tail.split('·');
 let label=cleanLabel(parts[0]).replace(/^(?:chius[aoe]|accettat[aoe]|completat[aoe]|pianificat[aoe])\b.*$/i,'').trim();
 if(!label&&parts.length>1){const linked=parts.slice(1).join('·').match(/\[([^\]]+)\]/);if(linked)label=linked[1]}
 return label||id;
}
function claim(path,line,revision,raw,competence,rule,value,classification='derived'){
 return {...propertyClaim({path,line,revision,raw,competence,rule,classification}),value};
}
export function extractCvRoadmap(text,path,revision){
 const records=new Map(),diagnostics=[];
 for(const {cells,line} of scopedRows(text,/^## Milestone$/i)){
  const raw=cells[0],id=raw.match(milestoneId)?.[1];
  if(!id){if(!/^(?:Tappa|Evoluzioni)$/i.test(raw))diagnostics.push({code:'CV_MILESTONE_UNINTERPRETED',path,line,revision});continue}
  const name=milestoneLabel(raw,id),statusText=raw.includes('·')?raw.slice(raw.indexOf('·')+1).trim():raw.slice(id.length).trim(),state=statusOf(statusText);
  if(records.has(id)){const old=records.get(id);old.state=unknownState;old.propertyProvenance.state={classification:'unknown',reason:'conflict',competence:'roadmap_status',validity:'unknown',sources:[...old.propertyProvenance.state.sources,{path,line,revision}]};diagnostics.push({code:'CV_DUPLICATE_ID',id,path,line,revision});continue}
  const propertyProvenance={
   name:claim(path,line,revision,raw,'roadmap_identity','cv-milestone-label',name),
   state:claim(path,line,revision,raw,'roadmap_status','cv-milestone-status',state,state===unknownState?'unknown':'derived'),
   type:claim(path,line,revision,raw,'roadmap_identity','cv-milestone-table','Milestone')};
  records.set(id,{id,name,state,propertyProvenance,condition:cells[1],line});
  if(state===unknownState)diagnostics.push({code:'CV_STATUS_UNINTERPRETED',id,path,line,revision});
 }
 return {records,diagnostics};
}
const taskToken=/\bM03\.([1-8])(?!\d|\.\d)/gi;
function taskIds(text){
 const ids=new Set();
 const clean=text.replace(/\bM03\.([1-8])\s*[-–—]\s*(?:M03\.)?([1-8])(?!\d|\.\d)/gi,(_,a,b)=>{if(+a<=+b)for(let i=+a;i<=+b;i++)ids.add('M03.'+i);return ' '});
 for(const m of clean.matchAll(taskToken))ids.add('M03.'+m[1]);return [...ids];
}
function explicitTaskState(text){
 const s=text.replace(/\*\*/g,'').trim();
 if(/\b(?:non|ancora da)\s+(?:completat|conclus|chius|accettat)|\b(?:da completare|da concludere|da chiudere|da accettare|non ancora)/i.test(s))return 'Stato da riconciliare';
 if(/\b(?:pianificat[oaie]|previst[oaie]|da avviare|non avviat[oaie])\b/i.test(s))return 'Pianificata';
 if(/\b(?:in corso|in consolidamento|in lavorazione|avviat[oaie])\b/i.test(s))return 'In corso';
 if(/\b(?:sospes[oaie]|bloccat[oaie])\b/i.test(s))return 'Sospesa';
 const hit=s.match(/\b(?:completat[oaie]|conclus[oaie]|accettat[oaie]|chius[oaie]|terminat[oaie])\b/i);
 if(hit&&!/#\d+|\b(?:PR|Issue|test|CI)\s+#?\d+/i.test(s.slice(0,hit.index)))return 'Completata';
 return null;
}
function parseTaskStatements(text){
 const out={},conflicts=[];
 const put=(id,state,source)=>{if(!state)return;if(out[id]&&out[id].state!==state){conflicts.push(id);out[id]={state:'Stato da riconciliare',source:out[id].source+' / '+source};return}out[id]={state,source}};
 for(const sentence of text.split(/\r?\n|(?<=[.!?])\s+/)){
  let future=false;
  for(let clause of sentence.split(';')){
   clause=clause.trim().replace(/^[-*]\s+|^\|\s*/,'').replace(/\*\*/g,'');
   if(!clause)continue;
   if(/^(?:Prossim[oi]|Successiv[oi]|Da avviare|Pianificate)\s*:/i.test(clause)){future=true;clause=clause.replace(/^[^:]+:\s*/,'')}
   if(!/^M03\.[1-8](?!\d|\.\d)/i.test(clause))continue;
   if(future){for(const id of taskIds(clause))put(id,'Pianificata',clause);continue}
   const pieces=[];let remain=clause;
   while(true){const boundaries=[...remain.matchAll(/,\s*(?=M03\.[1-8](?!\d|\.\d))/gi)];
    const cut=boundaries.find(m=>explicitTaskState(remain.slice(0,m.index)));
    if(!cut){pieces.push(remain);break}pieces.push(remain.slice(0,cut.index));remain=remain.slice(cut.index+cut[0].length)}
   for(const piece of pieces){const state=explicitTaskState(piece);if(!state)continue;
    // Completion acts on the leading task declaration, not references after its state.
    const marker=piece.search(/\b(?:completat[oaie]|conclus[oaie]|accettat[oaie]|chius[oaie]|terminat[oaie]|in corso|in consolidamento|in lavorazione|pianificat[oaie]|previst[oaie]|da avviare|sospes[oaie]|bloccat[oaie])\b/i);
    const ids=taskIds(marker<0?piece:piece.slice(0,marker));for(const id of ids)put(id,state,piece.trim())}
  }
 }
 return {out,conflicts:[...new Set(conflicts)]};
}


export function interpret(d,project){
validateDocumentStructure(d,project);const paths=project.sources.map(s=>s.path);let issues=[],prs=[],warnings=[],priorities={};
const base='https://github.com/'+project.repository,doc=base+'/blob/main/docs/',road=doc+'06_roadmap.md',plan=base+'/blob/f68bcfbbe3ead3077942f4873d76980b5fe5bbb0/docs/20_consolidamento_m02.md',dec=doc+'05_decisions.md';
let nodes=[['M02','Consolidamento','Milestone','In corso',plan,450,65],['I01','Review UI','Attività','Chiusura tecnica',plan,110,170],['I02','Repertorio indipendente','Attività','Stato da riconciliare',plan,280,170],['I03','Packaging','Attività','Chiusura tecnica',plan,450,170],['I04','Regressione integrata','Attività','Stato da riconciliare',plan,620,170],['I05','CI e pubblicazione','Attività','Chiusura tecnica candidata',plan,790,170],['I06','Integrazione e collaudo','Attività','In corso',plan,450,290],['D50','Repertorio indipendente','Decisione','Approvata',dec,110,290],['D51','Architettura repertorio','Decisione','Approvata',dec,280,290],['D56','Normalizzazione enarmonica','Decisione','Approvata',dec,790,290],['#137','Ottimizzazione CI','Issue','Aperta',base+'/issues/137',110,420],['#163','Aggiornamento CRD','Issue','Aperta',base+'/issues/163',280,420],['I06.5','Collaudo / C12','Attività','In corso',plan,450,420],['#172','Trasposizione B#','Issue','Aperta',base+'/issues/172',790,420],['I07','Dismissione','Attività','Non anticipare',plan,450,540],['I08','Accettazione','Attività','Pianificata',plan,450,640]];
let edges=[['M02','I01','include'],['M02','I02','include'],['M02','I03','include'],['M02','I04','include'],['M02','I05','include'],['M02','I06','include'],['I01','I02','sequenza'],['I02','I03','sequenza'],['I03','I04','sequenza'],['I04','I05','sequenza'],['I05','I06','sequenza'],['D50','I02','disciplina'],['D51','I02','disciplina'],['D56','I04','verifica'],['D56','#172','requisito'],['#137','I06','verifica residua'],['#163','I06','verifica residua'],['I06','I06.5','include'],['I06.5','I07','precede'],['I07','I08','precede']];
let milestones=[];
const extra=[['I01.3','Correzioni UI','Chiusura tecnica'],['I01.4','Regressione CI','Chiusura tecnica'],['I01.5','Collaudo HTTPS','Accettata'],['I01.6','Consolidamento','Chiusura tecnica'],['I01bis','Distribuzione indipendente','Accettata progettualmente'],['I02.0','Architettura D51','Accettata progettualmente'],['I02.5','Implementazione','Stato da riconciliare'],['I02.6','Implementazione','Stato da riconciliare'],['I02.7','Collaudo integrato','Stato da riconciliare'],['I03.4','Chiusura packaging','Chiusura tecnica'],['I04.3','D56 e PK13','Stato da riconciliare'],['I04.4','Regressione integrata','Stato da riconciliare'],['I04.5','Raccordo AC00','Stato da riconciliare'],['I05.3','Candidato PWA unica','Stato da riconciliare'],['I05.4','CI Draft/Ready','Stato da riconciliare'],['I05.5','Ripristino R1/R2/R3','Stato da riconciliare'],['I05.6a','Collaudo preliminare','Stato da riconciliare'],['I05.6b','Collaudo desktop','Stato da riconciliare'],['I05.7','Chiusura tecnica candidata','Chiusura tecnica candidata'],['I06.1','Preparazione integrazione','Stato da riconciliare'],['I06.2','CI candidato','Stato da riconciliare'],['I06.3','Bootstrap repertorio','Stato da riconciliare'],['I06.4','Pubblicazione v0.7.1','Pubblicazione documentata'],['C12','Identità release nelle impostazioni','Candidata']];
const children={M02:['I01','I01bis','I02','I03','I04','I05','I06','I07','I08'],I01:['I01.3','I01.4','I01.5','I01.6'],I02:['I02.0','I02.5','I02.6','I02.7'],I03:['I03.4'],I04:['I04.3','I04.4','I04.5'],I05:['I05.3','I05.4','I05.5','I05.6a','I05.6b','I05.7'],I06:['I06.1','I06.2','I06.3','I06.4','I06.5'],'I06.5':['C12']};
let records=new Map(milestones.map(m=>[m[0],{id:m[0],name:m[1],state:m[2],url:m[0]==='M02'?plan:road}]));nodes.forEach(n=>records.set(n[0],{id:n[0],name:n[1],state:n[3],url:n[4]}));extra.forEach(n=>records.set(n[0],{id:n[0],name:n[1],state:n[2],url:plan}));

const additions=[['I01.1','Ricognizione','Completata'],['I01.2','Recupero collaudi','Completata'],['I05.1','Preparazione I05.1','Accettata tecnicamente'],['I05.2','Preparazione I05.2','Accettata tecnicamente']];
additions.forEach(n=>records.set(n[0],{id:n[0],name:n[1],state:n[2],url:plan}));children.I01.unshift('I01.1','I01.2');children.I05.unshift('I05.1','I05.2');
const evidence={I01:'PR #153 integrata secondo roadmap P01.',I01bis:'D50: analisi e accettazione progettuale.',I02:'Stato dettagliato non riconciliato.',I05:'I06.1 documenta accettazione tecnica AC00 di I05.1–I05.7 nel perimetro locale.', 'I06.4':'Release v0.7.1, run 52262531963, SHA 37131ba0b336e61f3801f31ab3d6c541a18610d2.', 'I06.5':'Collaudi riferiti positivi salvo identità release C12.',C12:'Test locali 13/13; regressione browser e aggiornamento reale residui nel piano.',I07:'Non anticipare prima del collaudo I06.',I08:'Accettazione AC00 dopo I07.'};
['I05','I05.3','I05.4','I05.5','I05.6a','I05.6b','I05.7'].forEach(id=>{records.get(id).state='Accettata tecnicamente';evidence[id]=evidence.I05});
records.get('I06.1').state='Completata documentalmente';records.get('I06.4').state='Pubblicata';records.get('I06.5').state='In corso';
nodes.forEach(n=>n[3]=records.get(n[0]).state);
let blockers={'I07':['I06.5'],'I08':['I07']};
const historicalIds=new Set(nodes.map(n=>n[0])),m03Ids=new Set(['M03','M03.1','M03.2','M03.3','M03.4','M03.5','M03.6','M03.7','M03.8','#137','#172','#185','#165']);
const m03Names=['Documentazione','Branch','Pull request','Issue e priorità','Workflow e CI','Codice e dipendenze','Configurazioni e artefatti','Verifica finale'];
const m03coords=[[450,65],[110,180],[335,180],[560,180],[785,180],[110,320],[335,320],[560,320],[785,320]];
const m03edges=[...m03Names.map((_,i)=>['M03','M03.'+(i+1),'include']),...m03Names.slice(1).map((_,i)=>['M03.'+(i+1),'M03.'+(i+2),'sequenza']),['M03.5','#137','verifica residua'],['M03.4','#172','riconciliazione'],['M03','#185','precede'],['M03','#165','precede']];
 const currentDoc=base+'/blob/'+d.sha+'/docs/',rp=d.docs[paths[1]],st=d.docs[paths[0]],mp=d.docs[paths[2]],statusBaseline=section(st,'Baseline');
 const releaseClaim=productionClaim(st,paths[0],d.sha);
 if(releaseClaim.reason)warnings.push('Produzione: '+releaseClaim.reason);
 const extracted=extractCvRoadmap(rp,paths[1],d.sha),phaseRows=scopedRows(mp,/^## Esito per fase$/i);
 const roadmapUrl=base+'/blob/'+d.sha+'/'+paths[1];
 for(const [id,r] of extracted.records){
  records.set(id,{...records.get(id),...r,url:roadmapUrl+'#L'+r.line});
  milestones.push([id,r.name,r.state]);
  evidence[id]=r.condition;
 }
 if(!extracted.records.size)throw Error('Milestone CV non interpretabili');
 // M02/M03 are retained historical groups; current catalog is document-driven.
 const m03State=records.get('M03')?.state??unknownState;
 if(!records.has('M03'))records.set('M03',{id:'M03',name:'M03',state:unknownState,url:roadmapUrl});
 children.M03=m03Names.map((_,i)=>'M03.'+(i+1));
 const taskTable=new Map();
 for(const {cells,line} of scopedRows(rp,/^## Gerarchia M03 e stato delle sottoattività$/i)){
  if(/^M03\.\d+$/.test(cells[0])&&cells.length>=3){
   const id=cells[0],state=explicitTaskState(cells[2])??unknownState;
   if(taskTable.has(id)){const old=taskTable.get(id);old.state=unknownState;old.conflict=true;old.lines.push(line)}
   else taskTable.set(id,{name:cells[1],state,source:cells[2],lines:[line]});
  }
 }
 if(taskTable.size)children.M03=[...taskTable.keys()];
 const m03section=section(st,'M03'),statusParsed=parseTaskStatements(m03section),roadParsed=parseTaskStatements(section(rp,'M03 – Sequenza'));
 for(const id of statusParsed.conflicts)warnings.push(id+': dichiarazioni discordanti in STATUS.');
 for(const id of roadParsed.conflicts)warnings.push(id+': dichiarazioni discordanti nella roadmap.');
 for(const [i,id] of children.M03.entries()){
  let official=statusParsed.out[id],roadEvidence=taskTable.get(id)||roadParsed.out[id],state=taskTable.size?(roadEvidence?.state??unknownState):(official?.state||roadEvidence?.state||unknownState);
  const selected=taskTable.size?roadEvidence:(official||roadEvidence);const source=taskTable.size?'06_roadmap.md':official?'STATUS.md':roadEvidence?'06_roadmap.md':'Nessuna dichiarazione esplicita';
  if(!taskTable.size&&official&&roadEvidence&&official.state!==roadEvidence.state)warnings.push(id+': STATUS ('+official.state+') e roadmap ('+roadEvidence.state+') non allineati; prevale STATUS.');
  const linked=d.prs.filter(p=>taskIds(p.title).includes(id));
  if(linked.length&&state==='Pianificata')warnings.push(id+': '+linked.map(p=>'PR #'+p.number).join(', ')+' aperta/e, mentre lo stato documentato è pianificato.');
  const table=taskTable.get(id);
  const statementPath=table?paths[1]:official?paths[0]:paths[1];
  const statementLine=table?.lines[0]??(selected?d.docs[statementPath].split(/\r?\n/).findIndex(l=>l.includes(selected.source))+1:null);
  const provenance=claim(statementPath,statementLine||null,d.sha,selected?.source??null,'task_status',table?'cv-task-table':'cv-task-statement',state,state===unknownState?'unknown':'derived');
  if(table?.conflict){provenance.reason='conflict';provenance.sources=table.lines.map(line=>({path:statementPath,line,revision:d.sha}))}
  records.set(id,{id,name:table?.name??m03Names[i]??id,state,url:base+'/blob/'+d.sha+'/'+statementPath,propertyProvenance:{state:provenance,...(table?{name:claim(statementPath,statementLine,d.sha,table.name,'task_identity','cv-task-table',table.name,'documented')}: {})}});
  evidence[id]=source+(selected?' — '+selected.source:': stato non dedotto dalla sequenza.')+(linked.length?' · PR aperte correlate: '+linked.map(p=>'#'+p.number).join(', ')+'. Non implicano avanzamento o accettazione.':'');
 }
 const unknown=children.M03.filter(id=>records.get(id).state==='Stato da riconciliare');if(unknown.length)warnings.push('Stati non interpretabili con certezza: '+unknown.join(', ')+'.');
 for(const match of m03section.matchAll(/PR #([0-9]+) Draft/gi)){const num=Number(match[1]);if(!d.prs.some(x=>x.number===num))warnings.push('STATUS indica PR #'+num+' Draft, ma non figura tra le PR aperte.');}

 const phaseClaims=new Map();
 for(const {cells,line} of phaseRows){
  for(const id of cells[0].split(/[,\s]+/).filter(id=>/^I\d+(?:bis|\.\d+[a-z]?)?$/.test(id))){
   const old=phaseClaims.get(id);
   if(old){old.lines.push(line);old.state=unknownState;old.conflict=true}
   else phaseClaims.set(id,{state:statusOf(cells[1]),raw:cells[1],lines:[line]});
  }
 }
 for(const id of phaseClaims.keys()){
  if(!records.has(id)){
   records.set(id,{id,name:id,state:unknownState,url:base+'/blob/'+d.sha+'/'+paths[2]});
   children.M02.push(id);
  }
  if(!id.includes('.')&&!children.M02.includes(id))children.M02.push(id);
 }
 for(const id of new Set([...children.M02,...phaseClaims.keys()])){
  const r=phaseClaims.get(id),record=records.get(id),state=r?.state??unknownState;
  record.state=state;record.url=base+'/blob/'+d.sha+'/'+paths[2]+(r?'#L'+r.lines[0]:'');
  const provenance=claim(paths[2],r?.lines[0]??null,d.sha,r?.raw??null,'m02_phase_outcome','cv-phase-table',state,state===unknownState?'unknown':'derived');
  if(r?.conflict){provenance.reason='conflict';provenance.sources=r.lines.map(line=>({path:paths[2],line,revision:d.sha}))}
  record.propertyProvenance={...record.propertyProvenance,state:provenance};
  evidence[id]=r?.raw??'Esito non riconosciuto nel piano corrente.';
 }
 for(const [id,r] of records){if((/^I\d{2}\.|^C12$/.test(id))&&!phaseClaims.has(id)){r.state='Storico · non verificato';r.propertyProvenance={state:{classification:'unknown',reason:'historical_detail_not_revalidated',competence:'historical_reference',validity:'historical',sources:[]}};evidence[id]='Dettaglio conservato dalla v0.3.1; per l’esito storico individuale consultare il registro M02. Non è un’attività corrente.'}}
 evidence.M02='Esito per fase dal piano M02 corrente.';
 const reserveText=section(st,'Accettazioni e riserve');
 if(/riserva #137 superata/i.test(reserveText)){
  const raw=reserveText.split(/\r?\n/).find(l=>/riserva #137 superata/i.test(l));
  const line=st.split(/\r?\n/).indexOf(raw)+1;
  for(const id of ['M02','I08']){const r=records.get(id);r.state='Accettata';r.propertyProvenance={...r.propertyProvenance,state:claim(paths[0],line,d.sha,raw,'acceptance_reserve','cv-reserve-resolution','Accettata')};evidence[id]+=' STATUS documenta il superamento della riserva #137.'}
 }
 evidence.M03='Sequenza operativa della roadmap; le fasi non sono considerate accettate senza evidenza.';
 blockers={I07:['I06.5'],I08:['I07']};
 for(const r of rows(section(rp,'Backlog vigente'))){if(!/^(Alta|Media|Bassa|Molto bassa)$/i.test(r[0]))continue;const nums=[...r[1].matchAll(/#(\d+)/g)].map(m=>Number(m[1]));for(const n of nums)priorities[n]={priority:r[0],detail:r[2]||''}}
 issues=d.issues.slice().sort((a,b)=>{let order=['Alta','Media','Bassa','Molto bassa'];let rank=x=>{let i=order.indexOf(priorities[x.number]?.priority);return i<0?4:i};return rank(a)-rank(b)||b.number-a.number});prs=d.prs.slice().sort((a,b)=>b.number-a.number);
 for(const [id,name] of [['#137','Ottimizzazione CI'],['#163','Aggiornamento CRD'],['#172','Riconciliazione D56'],['#185','Gerarchia repertorio'],['#165','Notazione IT/EN']]){records.set(id,{id,name,state:issues.some(x=>x.number===Number(id.slice(1)))?'Aperta':'Non fra le aperte',url:base+'/issues/'+id.slice(1)})}
 for(const id of ['D50','D51','D56']){const r=records.get(id);r.url=currentDoc+'05_decisions.md';r.state='Storico · non verificato';r.propertyProvenance={state:{classification:'unknown',reason:'decision_source_not_acquired',competence:'decision',validity:'unknown',sources:[]}}}
 nodes.forEach(n=>{let r=records.get(n[0]);n[1]=r.name;n[3]=r.state;n[4]=r.url});
 for(const [i,id] of ['M03',...children.M03].entries()){let r=records.get(id);nodes.push([id,r.name,i===0?'Milestone':'Attività',r.state,r.url,...(m03coords[i]??[110+225*((i-1)%4),320+100*Math.floor((i-1)/4)])])}
 for(const [id,x,y] of [['#185',335,505],['#165',560,505]]){let r=records.get(id);nodes.push([id,r.name,'Issue',r.state,r.url,x,y])}
 // Shared Issue nodes retain M02 positions; M03 layout places them on the lower row independently.
 edges.push(...m03edges.filter(e=>records.has(e[0])&&records.has(e[1])&&(!taskTable.size||e[2]!=='sequenza')));
 if(taskTable.size){for(const id of children.M03){m03Ids.add(id);if(!edges.some(e=>e[0]==='M03'&&e[1]===id))edges.push(['M03',id,'include'])}for(const id of [...m03Ids])if(!nodes.some(n=>n[0]===id))m03Ids.delete(id)}
const groups={M03:m03Ids,M02:historicalIds};
 for(const m of milestones){const r=records.get(m[0]);m[1]=r.name;m[2]=r.state}
 // Preserve the historical group and add a separate graph group for new milestones.
 for(const id of children.M02)if(!nodes.some(n=>n[0]===id)&&phaseClaims.has(id)){
  const r=records.get(id);nodes.push([id,r.name,'Attività',r.state,r.url,450,65]);groups[id]=new Set([id]);
 }
 for(const [id,r] of extracted.records){
  if(nodes.some(n=>n[0]===id))continue;
  nodes.push([id,r.name,'Milestone',r.state,r.url,450,65]);
  groups[id]=new Set([id]);
 }
 const activeM03=children.M03.filter(id=>records.get(id).state==='In corso');
 const current=section(st,'Checkpoint corrente');
 const phaseLine=current.split(/\r?\n/).find(l=>/^\s*-\s*Fase corrente:/i.test(l));
 const currentId=phaseLine?.match(/\b(v\d+(?:\.\d+)+[a-z]?|M\d+)\b/)?.[1];
 const phase=currentId&&extracted.records.has(currentId)?currentId:m03State==='In corso'?(activeM03.length?activeM03.join(', '):'M03'):milestones.find(m=>m[2]==='In corso')?.[0]||'Da verificare';
 const defaultGroup=groups[currentId]?currentId:'M03';
 const phaseClaim=phaseLine&&currentId&&extracted.records.has(currentId)?claim(paths[0],st.split(/\r?\n/).indexOf(phaseLine)+1,d.sha,phaseLine,'current_checkpoint','cv-current-phase',phase):{classification:'unknown',reason:'no_explicit_current_checkpoint',competence:'current_checkpoint',validity:'unknown',sources:[],value:phase};
 const taskDiagnostics=[...taskTable].flatMap(([id,r])=>r.conflict?[{code:'CV_DUPLICATE_ID',id,path:paths[1],line:r.lines.at(-1),revision:d.sha}]:r.state===unknownState?[{code:'CV_STATUS_UNINTERPRETED',id,path:paths[1],line:r.lines[0],revision:d.sha}]:[]);
 const phaseDiagnostics=[...phaseClaims].flatMap(([id,r])=>r.conflict?[{code:'CV_DUPLICATE_ID',id,path:paths[2],line:r.lines.at(-1),revision:d.sha}]:r.state===unknownState?[{code:'CV_STATUS_UNINTERPRETED',id,path:paths[2],line:r.lines[0],revision:d.sha}]:[]);
 const diagnostics=[...extracted.diagnostics,...taskDiagnostics,...phaseDiagnostics,...(releaseClaim.reason?[{code:'CV_RELEASE_'+(releaseClaim.reason==='conflict'?'CONFLICT':'UNINTERPRETED'),path:paths[0],line:releaseClaim.sources[0]?.line??null,revision:d.sha}]:[]),...cvRowCoverage(rp,paths[1],d.sha,records.keys()),...cvRowCoverage(mp,paths[2],d.sha,records.keys())];

 warnings.push(...diagnostics.map(x=>x.code+' · '+x.id));
 return {semantic:semanticModel(records,{profile:'cv',revision:d.sha,projectId:project.id,governance:governanceProfile(d,project,'cv'),structure:{children,edges,nodes}}),diagnostics,sourceInventory:sourceInventory(d,project),nodes,edges,milestones,records,children,evidence,blockers,issues,prs,priorities,warnings,groups,defaultGroup,defaultSelection:defaultGroup,release:releaseClaim.value??'Non rilevata',propertyProvenance:{release:releaseClaim,phase:phaseClaim},phase};
}
