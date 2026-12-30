// D39 reader manifest: explicit, versioned and narrower than the normative contract.
// Verification references are executable tests, not a PMDS certification claim.
const cap=(id,support,included=[],excluded=[],verificationReference=null)=>({
  capabilityId:id,support,coverage:{included,excluded},verificationReference,
  acquisitionScope:['project'],access:['external policy required for private scope'],
  use:['read-only interpretation'],disclosure:['deny unknown private scope']
});
export const readerManifest=Object.freeze({
  contractVersion:'0.2',profileId:'markdown-git',profileVersion:'1',
  readerId:'project-monitor-pmds-v02',readerVersion:'D39-candidate-2',
  capabilities:[
    cap('N0','partial',['B00','G01','G03','G05','G06','G07','G08','G10','G11','D40:G02-escaped-pipe','D40:CT-ORG-01 milestone hierarchy'],['v0.1 sheets','project/workstream','multi-hop delegation','nonidentity ID remapping','private acquisition'], 'tests/pmds-v02.mjs, tests/pmds-v02-corpus.mjs, tests/pmds-v02-d40.mjs'),
    cap('E1','partial',['namespace slash identity','qualified references'],['cross-project acquisition'],'tests/pmds-v02.mjs, tests/pmds-v02-corpus.mjs, tests/pmds-v02-d40.mjs'),
    cap('E2','partial',['related_to','governed_by','contributes_to','supersedes','consolidates'],['E2 advanced aggregation','predicates without defined types'],'tests/pmds-v02.mjs, tests/pmds-v02-corpus.mjs, tests/pmds-v02-d40.mjs'),
    cap('E3','partial',['transition AND/OR trivalence','completed','approved','accepted','authorized','verified','integrated','published','manual'],['event_confirmed'],'tests/pmds-v02.mjs, tests/pmds-v02-corpus.mjs, tests/pmds-v02-d40.mjs'),
    cap('E4','partial',['scoped pronouncements','explicit replacement','same-key revocation'],['cross-scope revocation'],'tests/pmds-v02.mjs, tests/pmds-v02-corpus.mjs, tests/pmds-v02-d40.mjs'),
    cap('E5','partial',['immutable Git revisions','local subject revisions'],['composite configurations'],'tests/pmds-v02.mjs, tests/pmds-v02-corpus.mjs, tests/pmds-v02-d40.mjs'),
    cap('E6','unsupported',[],['advanced progress aggregation']),
    cap('E7','unsupported',[],['recurrence evaluation']),
    cap('E8','unsupported',[],['exception transfers']),
    cap('E9','partial',['explicit issue links','direct documentary priority','provider identity'],['remote issue status guarantees','label priority inference'],'tests/pmds-v02.mjs, tests/pmds-v02-corpus.mjs, tests/pmds-v02-d40.mjs'),
    cap('E10','unsupported',[],['private publication certification','retroactive removal of already-distributed public copies (A05)'])
  ]
});
export function validateReaderManifest(m){
  if(!m||m.contractVersion!=='0.2'||m.profileId!=='markdown-git'||m.profileVersion!=='1'||
    ![m.readerId,m.readerVersion].every(x=>typeof x==='string'&&x.trim())||!Array.isArray(m.capabilities))throw Error('MANIFEST_INVALID');
  const seen=new Set(),scopes=new Map();
  for(const c of m.capabilities){
    if(!/^N0$|^E(?:[1-9]|10)$/.test(c.capabilityId)||seen.has(c.capabilityId)||
      !['supported','partial','unsupported','not_evaluated'].includes(c.support))throw Error('MANIFEST_INVALID');
    seen.add(c.capabilityId);
    if(!c.coverage||!Array.isArray(c.coverage.included)||!Array.isArray(c.coverage.excluded)||
      !['acquisitionScope','access','use','disclosure'].every(k=>Array.isArray(c[k])))throw Error('MANIFEST_INVALID');
    for(const field of ['access','use','disclosure']){
      if(c[field].some(x=>typeof x!=='string'||!x.trim())||new Set(c[field]).size!==c[field].length)throw Error('MANIFEST_INVALID');
    }
    const included=c.coverage.included,excluded=c.coverage.excluded;
    if(included.some(x=>typeof x!=='string'||!x)||excluded.some(x=>typeof x!=='string'||!x)||
      new Set(included).size!==included.length||new Set(excluded).size!==excluded.length||
      included.some(x=>excluded.includes(x)))throw Error('MANIFEST_INVALID');
    if(['supported','partial'].includes(c.support)&&(!c.verificationReference||!included.length))throw Error('MANIFEST_INVALID');
    if(c.support==='unsupported'&&included.length)throw Error('MANIFEST_INVALID');
    const local=new Set();
    for(const entry of c.acquisitionScope){
      const identity=entry==='project'?'project':JSON.stringify([entry?.path,entry?.namespace,entry?.section,entry?.competence]);
      if(local.has(identity))throw Error('MANIFEST_INVALID');
      local.add(identity);
      const signature=JSON.stringify([c.access,c.use,c.disclosure].map(x=>[...x].sort()));
      if(scopes.has('project')&&scopes.get('project')!==signature||
        entry==='project'&&[...scopes.values()].some(p=>p!==signature)||
        scopes.has(identity)&&scopes.get(identity)!==signature)throw Error('MANIFEST_INVALID');
      scopes.set(identity,signature);
      if(entry==='project')continue;
      if(!entry||!['path','namespace','section','competence'].every(k=>typeof entry[k]==='string'&&entry[k]))throw Error('MANIFEST_INVALID');
      if(Object.keys(entry).length!==4||!entry.path.split('/').every(part=>/^[A-Za-z0-9_.-]+$/.test(part)&&!['.','..'].includes(part)))throw Error('MANIFEST_INVALID');
    }
  }
  if(!seen.has('N0'))throw Error('MANIFEST_INVALID');
  return m;
}
export function capabilityStatus(manifest,id){
  validateReaderManifest(manifest);
  return manifest.capabilities.find(x=>x.capabilityId===id)?.support??'unsupported';
}
