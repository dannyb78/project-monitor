// PMDS 0.2 markdown-git/1: independent restricted grammar. No network/DOM.
export const FIELD_ALIASES = Object.freeze({
  id:'ID', title:'Titolo', type:'Tipo', status:'Stato', namespace:'Namespace',
  parent:'Genitore', depends_on:'Dipende da', assigned_to:'Responsabile',
  contributors:'Collaboratori', priority:'Priorità', acceptance:'Accettazione',
  authorization:'Autorizzazione', delivery:'Distribuzione', operativity:'Operatività',
  phase:'Fase', category:'Categoria', benefit:'Beneficio',
  execution_risk:'Rischio di esecuzione', effort:'Impegno', evidenced_by:'Evidenza',
  content:'Contenuto', date:'Data', authority:'Autorità', field:'Campo',
  value:'Valore', role:'Ruolo', document:'Documento', section:'Sezione',
  competence:'Competenza', reference:'Riferimento', property:'Proprietà',
  local_value:'Valore locale', canonical_value:'Valore canonico',
  source:'Sorgente', predicate:'Predicato', target:'Destinazione',
  scope:'Ambito', origin:'Origine', valid_from:'Dal', valid_until:'Al',
  coverage:'Copertura', qualification:'Qualificazione', rule:'Regola',
  activity:'Attività', transition:'Passaggio', group:'Gruppo',
  subject:'Oggetto', revision:'Revisione', note:'Nota',
  dimension:'Dimensione', outcome:'Esito', evidence:'Evidenza',
  reservations:'Riserve', supersedes:'Sostituisce',
  local_revision:'Revisione locale', repository:'Repository', issue:'Issue',
  capability:'Capacità', required:'Necessaria'
});
export const TOKEN = /^[A-Za-z0-9][A-Za-z0-9_.-]*$/;
export const NS = /^[A-Za-z0-9][A-Za-z0-9_.-]*(?:\/[A-Za-z0-9][A-Za-z0-9_.-]*)*$/;
export function canonicalPath(parent,raw) {
  if(typeof raw!=='string'||!raw||/[\\%?#\s]/.test(raw)||raw.startsWith('/'))throw Error('PATH_INVALID');
  const current=(parent||'README.md').split('/').slice(0,-1);
  for(const part of raw.split('/')){
    if(!part)throw Error('PATH_INVALID');
    if(part==='.')continue;
    if(part==='..'){if(!current.length)throw Error('PATH_INVALID');current.pop();continue;}
    if(!/^[A-Za-z0-9_.-]+$/.test(part))throw Error('PATH_INVALID');
    current.push(part);
  }
  if(!current.length||current.length>16)throw Error('PATH_INVALID');
  return current.join('/');
}
export function markdownLink(cell){
  const m=String(cell).trim().match(/^\[([^\]]+)\]\(([^)]+)\)$/);
  if(!m)throw Error('PATH_INVALID');
  return m[2];
}
export function splitCells(text){
  let s=String(text).trim(), cell='', cols=[], escaped=0;
  if(!s.includes('|'))return null;
  if(s[0]==='|')s=s.slice(1);
  for(let i=0;i<s.length;i++){
    const c=s[i];
    if(c==='|'){
      if(escaped%2){cell=cell.slice(0,-1)+'|';}
      else {cols.push(cell.trim());cell='';}
    }else cell+=c;
    if(c==='\\')escaped++;else escaped=0;
  }
  if(s.endsWith('|')&&escaped%2===0){if(cell.trim())cols.push(cell.trim());}
  else cols.push(cell.trim());
  return cols;
}
export function documentSections(text){
  if(typeof text!=='string')throw Error('RECORD_INVALID');
  const lines=text.replace(/^\uFEFF/,'').replace(/\r\n/g,'\n').split('\n'),out=[],heads=[];
  let fence=null,html=false,comment=false;
  for(let i=0;i<lines.length;i++){
    let raw=lines[i],masked=raw;
    if(fence){
      const close=raw.match(/^ {0,3}([~]{3,}|[\x60]{3,})\s*$/);
      if(close&&close[1][0]===fence[0]&&close[1].length>=fence.length)fence=null;
      out.push({line:i+1,text:'',heading:null});continue;
    }
    const start=raw.match(/^ {0,3}([~]{3,}|[\x60]{3,})/);
    if(start){fence=start[1];out.push({line:i+1,text:'',heading:null});continue;}
    if(/^ {4}|\t|^ {0,3}>|^ {0,3}[-*+]\s|^ {0,3}\d+\.\s/.test(raw)){
      out.push({line:i+1,text:'',heading:null});continue;
    }
    if(/^\s*<(?:div|table|script|section|pre|p|ul|ol|details|style)\b/i.test(raw))html=true;
    if(html){if(/<\/(?:div|table|script|section|pre|p|ul|ol|details|style)>/i.test(raw))html=false;out.push({line:i+1,text:'',heading:null});continue;}
    if(comment){const j=masked.indexOf('-->');if(j<0){out.push({line:i+1,text:'',heading:null});continue;}masked=masked.slice(j+3);comment=false;}
    while(masked.includes('<!--')){
      const p=masked.indexOf('<!--'),q=masked.indexOf('-->',p+4);
      if(q<0){comment=true;masked=masked.slice(0,p);break;}
      masked=masked.slice(0,p)+masked.slice(q+3);
    }
    const match=masked.match(/^ {0,3}(#{1,6})[ \t]+(.*)$/);
    let heading=null;
    if(match){
      const label=match[2].replace(/[ \t]+#+[ \t]*$/,'').trim();
      if(label&&!/[<>*_\x60\[\]]/.test(label)){heading={level:match[1].length,title:label};heads.push({i,line:i+1,...heading});}
    }
    out.push({line:i+1,text:masked,heading});
  }
  return {lines:out,heads};
}
export function tablesInSection(document,title){
  const {lines,heads}=document,found=heads.filter(h=>h.title===title);
  if(found.length!==1)throw Error(found.length?'SECTION_AMBIGUOUS':'SECTION_MISSING');
  const start=found[0],end=heads.find(h=>h.i>start.i&&h.level<=start.level)?.i??lines.length;
  const tables=[];
  for(let i=start.i+1;i<end-1;i++){
    const heading=lines[i].heading;
    if(heading){
      const next=heads.find(h=>h.i>i&&h.level<=heading.level);
      i=Math.min(end,next?.i??end)-1;continue;
    }
    const head=splitCells(lines[i].text),sep=splitCells(lines[i+1].text);
    if(!head||!sep||!sep.every(x=>/^:?-{3,}:?$/.test(x)))continue;
    if(head.length!==sep.length){
      const ids=head.map(x=>x.trim().toLowerCase());
      if(new Set(ids).size!==ids.length)throw Error('ALIAS_COLLISION');
      if(ids.some(x=>['id','campo','field','valore','value'].includes(x)))throw Error('RECORD_INVALID');
      continue;
    }
    if(lines[i].text.includes('\x60')||head.some(c=>c.includes('\x60')))throw Error('RECORD_INVALID');
    const body=[];let j=i+2;
    for(;j<end;j++){
      if(lines[j].heading||!lines[j].text.trim())break;
      const row=splitCells(lines[j].text);
      if(!row)break;
      if(row.some(c=>c.includes('\x60'))||row.length!==head.length)throw Error('RECORD_INVALID');
      body.push({values:row,line:lines[j].line});
    }
    tables.push({header:head,line:lines[i].line,body});
    i=j-1;
  }
  return tables;
}
export function signedTable(table,family,mandatory=[],discriminants=[]){
  const aliases=Object.entries(FIELD_ALIASES).map(([id,it])=>[id,it]);
  const names=new Map();
  for(const [field,it] of aliases){names.set(field.toLowerCase(),field);names.set(it.toLowerCase(),field);}
  if(mandatory.includes('title'))names.set('evidenza','evidenced_by');
  const columns=[],seen=new Set(),dupes=[];
  for(const name of table.header){
    const normalized=name.trim().toLowerCase();
    const canonical=names.get(normalized)||normalized;
    if(seen.has(canonical))dupes.push(canonical);
    seen.add(canonical);columns.push(canonical);
  }
  if(dupes.length)throw Error('ALIAS_COLLISION');
  const found=mandatory.every(k=>seen.has(k)),partial=discriminants.some(k=>seen.has(k));
  if(!found){if(partial)throw Error('RECORD_INVALID');return null;}
  return table.body.map(row=>({line:row.line,fields:Object.fromEntries(columns.map((c,i)=>[c,row.values[i]])),unknown:columns.filter(k=>!Object.hasOwn(FIELD_ALIASES,k))}));
}
export function selectedTables(document,title,mandatory,discriminants){
  const result=[];
  for(const table of tablesInSection(document,title)){
    const rows=signedTable(table,title,mandatory,discriminants);
    if(rows)result.push(...rows);
  }
  return result;
}
export function readIndex(text,indexPath='README.md'){
  const document=documentSections(text);
  const fields=selectedTables(document,'Standard documentale',['field','value'],['field','value']);
  if(!fields.length)throw Error('RECORD_INVALID');
  const values=Object.create(null);
  for(const r of fields){
    const key=r.fields.field.trim().toLowerCase();
    if(Object.hasOwn(values,key))throw Error('DECLARATION_AMBIGUOUS');
    values[key]=r.fields.value.trim();
  }
  if(values['standard']!=='PMDS'||!values['identificativo progetto'])throw Error('RECORD_INVALID');
  const version=values['versione standard'];
  if(version!=='0.1'&&version!=='0.2')throw Error('VERSION_UNSUPPORTED');
  if(version==='0.2'&&(values['profilo di scambio']!=='markdown-git'||values['versione profilo']!=='1'))throw Error('VERSION_UNSUPPORTED');
  if(!TOKEN.test(values['identificativo progetto']))throw Error('RECORD_INVALID');
  return {document,projectId:values['identificativo progetto'],contractVersion:version,profileId:values['profilo di scambio']??null,profileVersion:values['versione profilo']??null,values,indexPath};
}
export function indexSources(index){
  const rows=selectedTables(index.document,'Fonti ufficiali',['role','document','namespace','section','competence'],['role','document']);
  if(!rows.length)throw Error('SECTION_MISSING');
  return rows.map(({fields:r,line})=>{
    if(!r.role||!r.section||!NS.test(r.namespace))throw Error('RECORD_INVALID');
    const competence=r.competence.split(',').map(x=>x.trim());
    if(!competence.length||competence.some(x=>!TOKEN.test(x))||new Set(competence).size!==competence.length)throw Error('RECORD_INVALID');
    return {role:r.role.trim(),path:canonicalPath(index.indexPath,markdownLink(r.document)),namespace:r.namespace,section:r.section.trim(),competence,line};
  });
}
