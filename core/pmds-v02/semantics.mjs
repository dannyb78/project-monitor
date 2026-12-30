// PMDS 0.2 semantic primitives. No dependency on DOM, network or v0.1 parser.
export const STATES=Object.freeze({
  task:'proposed planned in_progress in_review completed suspended cancelled superseded',
  milestone:'proposed planned in_progress in_review completed suspended cancelled superseded',
  decision:'proposed approved rejected suspended revoked superseded'
});
export const ENUMS=Object.freeze({
  acceptance:'not_required not_submitted pending accepted_with_reservations accepted rejected unknown',
  authorization:'not_required pending granted denied revoked unknown',
  delivery:'local remote_branch pull_request integrated published unknown',
  operativity:'clear at_risk blocked unknown',
  priority:'very_high high medium low very_low unknown',
  phase:'observation planning implementation verification closure'
});
export const LEGACY_VALUES={
  proposed:'proposto',planned:'pianificato',in_progress:'in corso',in_review:'in verifica',
  completed:'completato',suspended:'sospeso',cancelled:'annullato',superseded:'superato',
  approved:'approvato',rejected:'respinto',revoked:'revocato',
  not_required:'non richiesta',not_submitted:'non sottoposta',pending:'in attesa',
  accepted_with_reservations:'accettata con riserva',accepted:'accettata',
  granted:'concessa',denied:'negata',
  local:'locale',remote_branch:'branch remoto',pull_request:'pull request',
  integrated:'integrato',published:'pubblicato',unknown:'non determinabile',
  clear:'libero',at_risk:'a rischio',blocked:'bloccato',
  very_high:'molto alta',high:'alta',medium:'media',low:'bassa',very_low:'molto bassa'
};
export const SCALAR_FIELDS=['acceptance','authorization','delivery','operativity','priority'];
export function semanticDiagnostic(code,severity='error',where={},category='semantic'){
  return {catalogVersion:'PMDS-v0.2/1',category,severity,code,
    path:where.path??null,revision:where.revision??null,line:where.line??null,
    scope:where.scope??null,record:where.record??null,
    consequence:severity==='critical'?'suppress':severity==='error'?'reject':'retain',
    remedy:code==='CAPABILITY_LIMIT'?'Declare required reader coverage or remove unsupported feature':
      code==='SECTION_MISSING'?'Declare a unique exact ATX heading':
      code==='PATH_INVALID'?'Use an authorized canonical relative path':
      'Correct the documented source; do not infer missing data'};
}
export function normalizeEnum(raw,values){
  if(typeof raw!=='string'||!raw.trim())return null;
  const v=raw.trim().toLowerCase();
  if(values.includes(v))return v;
  for(const k of values)if(LEGACY_VALUES[k]===v)return k;
  return undefined;
}
export function isDate(raw){
  if(typeof raw!=='string')return false;
  const m=raw.match(/^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d):(\d\d)(?:\.\d+)?(Z|[+-]\d\d:\d\d))?$/);
  if(!m)return false;
  const [y,mo,d]=[+m[1],+m[2],+m[3]];
  if(mo<1||mo>12||d<1||d>new Date(Date.UTC(y,mo,0)).getUTCDate())return false;
  if(m[4]!==undefined&&(+m[4]>23||+m[5]>59||+m[6]>59))return false;
  if(m[7]&&m[7]!=='Z'&&(+m[7].slice(1,3)>23||+m[7].slice(4)>59))return false;
  return true;
}
export function canonicalRevision(raw){
  if(typeof raw!=='string'||!raw.trim())return null;
  const v=raw.trim(),m=v.match(/^git:([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)@([a-fA-F0-9]{40})$/);
  return m?{kind:'git',value:'git:'+m[1].toLowerCase()+'/'+m[2].toLowerCase()+'@'+m[3].toLowerCase(),original:v}:
    {kind:'local',value:v,original:v};
}
export function canonicalIssue(repository,issue){
  if(typeof repository!=='string'||!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repository))throw Error('RECORD_INVALID');
  if(typeof issue!=='string'||!/^[1-9]\d*$/.test(issue))throw Error('RECORD_INVALID');
  const n=Number(issue);
  if(!Number.isSafeInteger(n))throw Error('RECORD_INVALID');
  return {provider:'github',repository:repository.toLowerCase(),repositoryOriginal:repository,number:n,key:'github:'+repository.toLowerCase()+'#'+n};
}
export function triAnd(values){
  if(!values.length)return null;
  if(values.includes(false))return false;
  return values.every(v=>v===true)?true:null;
}
export function triOr(values){
  if(!values.length)return null;
  if(values.includes(true))return true;
  return values.every(v=>v===false)?false:null;
}
export function validRef(raw,projectId,currentNS){
  if(typeof raw!=='string'||!raw.trim())throw Error('RECORD_INVALID');
  const p=raw.trim().split(':');
  let project,ns,id;
  if(p.length===1){project=projectId;ns=currentNS;id=p[0];}
  else if(p.length===2){project=projectId;ns=p[0];id=p[1];}
  else if(p.length===3)[project,ns,id]=p;
  else throw Error('RECORD_INVALID');
  const T=/^[A-Za-z0-9][A-Za-z0-9_.-]*$/,N=/^[A-Za-z0-9][A-Za-z0-9_.-]*(?:\/[A-Za-z0-9][A-Za-z0-9_.-]*)*$/;
  if(!T.test(project)||!N.test(ns)||!T.test(id))throw Error('RECORD_INVALID');
  return {project,namespace:ns,id,key:project+':'+ns+':'+id,external:project!==projectId};
}
export function parseRefList(raw,projectId,namespace){
  if(!raw?.trim()||/^(none|nessuno|—)$/i.test(raw.trim()))return [];
  const parts=raw.split(',').map(x=>x.trim());
  if(parts.some(x=>!x)||new Set(parts).size!==parts.length)throw Error('RECORD_INVALID');
  return parts.map(x=>validRef(x,projectId,namespace));
}
