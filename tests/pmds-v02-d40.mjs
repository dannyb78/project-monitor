// D40: immutable source provenance and materially stored normalized fixtures.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {interpretV02} from '../core/pmds-v02/engine.mjs';
import {splitCells} from '../core/pmds-v02/grammar.mjs';
const root=new URL('../docs/piani/pm02.05-d40-fixtures/',import.meta.url);
const corpus=new URL('../docs/standards/pmds-v0.2/corpus/',import.meta.url);
const read=(base,path)=>JSON.parse(readFileSync(new URL(path,base),'utf8'));
const ids=readdirSync(new URL('normalized/',root)).filter(x=>x.endsWith('.json')).map(x=>x.slice(0,-5)).sort();
assert.equal(ids.length,35,'35 derived documents must be materialized');
const d40=read(root,'oracoli-riconciliati.json');
assert.equal(d40.originalOraclesUntouched,true);
assert.deepEqual(Object.keys(d40.diagnosticAdjustments).sort(),['C05','F02','I02','K05','V08','V11'].sort());
assert.equal(read(corpus,'attesi/K05.json').diagnosticsExpected[0].severity,'warning');
assert.equal(d40.cases.K05.original.diagnostics[0].severity,'error');
assert.equal(read(corpus,'attesi/G02.json').candidatePromotion,'promote_or_not_applicable');
assert.equal(d40.cases.G02.original.verdict,'reject');
assert.equal(read(corpus,'attesi/CT-ORG-01.json').candidatePromotion,'promote');
assert.equal(d40.cases['CT-ORG-01'].original.verdict,'reject');
for(const id of ids){
 const normalized=read(root,'normalized/'+id+'.json');
 const originalPath=new URL('cases/'+id+'.json',corpus);
 const originalBytes=readFileSync(originalPath);
 const hash=createHash('sha1').update('blob '+originalBytes.byteLength+'\0').update(originalBytes).digest('hex');
 assert.equal(hash,normalized.source.sourceBlob,id+' source blob changed; bytes='+originalBytes.length+' CRLF='+((originalBytes.toString('utf8').match(/\r\n/g)||[]).length));
 assert.equal(normalized.source.scenarioPath,'docs/standards/pmds-v0.2/corpus/cases/'+id+'.json');
 assert.equal(normalized.source.oraclePath,'docs/standards/pmds-v0.2/corpus/attesi/'+id+'.json');
 assert.equal(normalized.variant,'D40-normalized-integration');
 const original=JSON.parse(originalBytes);
 assert.equal(normalized.sha,original.sha);
 assert.equal(normalized.at,original.at);
 assert.deepEqual(normalized.config,original.config);
 assert.deepEqual(normalized.events,original.events);
 assert(normalized.docs['README.md']&&normalized.docs['roadmap.md']);
 const semantic=interpretV02({sha:normalized.sha,at:normalized.at,docs:normalized.docs},
   {id:normalized.projectId,indexPath:'README.md'});
 assert.equal(typeof semantic.valid,'boolean');
}
const originalG=read(corpus,'cases/G02.json');
const derivedG=read(root,'G02-escaped-pipe.json');
const raw=originalG.documents['roadmap.md'].split('\n')[4];
const escaped=derivedG.documents['roadmap.md'].split('\n')[4];
assert.equal(splitCells(raw).length,7,'Even slashes must expose a pipe delimiter');
assert.equal(splitCells(escaped).length,6,'Odd slashes must escape a pipe');
const gResult=interpretV02({sha:derivedG.sha,docs:derivedG.documents,at:derivedG.at},{id:derivedG.projectId,indexPath:'README.md'});
assert.equal(gResult.valid,true,JSON.stringify(gResult.diagnostics));
assert.equal(gResult.records.get('demo:default:A').title,'A|B');
const originalK=read(corpus,'cases/K05.json');
assert.deepEqual(originalK.events[0].pairs,[['urgent','high'],['normal','high'],['urgent','low']]);
const normalizedK=read(root,'normalized/K05.json');
const collision=interpretV02({sha:normalizedK.sha,at:normalizedK.at,docs:normalizedK.docs},{id:normalizedK.projectId,indexPath:'README.md'});
assert.equal(collision.valid,false);
assert(collision.diagnostics.some(x=>x.code==='PRIORITY_UNMAPPED'&&x.severity==='error'));
const validK=read(root,'K05-valid-mapping.json');
const correctText=normalizedK.docs['roadmap.md'].replace('| urgent | low |\n','');
assert.notEqual(correctText,normalizedK.docs['roadmap.md']);
assert.equal(validK.documents['roadmap.md'],correctText);
assert.equal(validK.documents['README.md'],normalizedK.docs['README.md']);
const validCase=interpretV02({sha:validK.sha,at:validK.at,docs:validK.documents},{id:validK.projectId,indexPath:'README.md'});
assert.equal(validCase.valid,true,JSON.stringify(validCase.diagnostics));
const originalCT=read(corpus,'cases/CT-ORG-01.json');
const derivedCT=read(root,'CT-ORG-01-compatible.json');
const oldCT=interpretV02({sha:originalCT.sha,at:originalCT.at,docs:originalCT.documents},{id:originalCT.projectId,indexPath:'README.md'});
const newCT=interpretV02({sha:derivedCT.sha,at:derivedCT.at,docs:derivedCT.documents},{id:derivedCT.projectId,indexPath:'README.md'});
assert.equal(oldCT.valid,false);
assert.equal(newCT.valid,true,JSON.stringify(newCT.diagnostics));
assert.equal(newCT.records.size,8); // 7 roadmap records and one decision
for(const [id,parent] of [['MET','PM'],['APP','PM'],['MET01','MET'],['PMDS01','MET'],['PM0201','APP'],['PM0301','APP']]){
 assert.equal(newCT.records.get('demo:default:'+id).references.parent[0].key,'demo:default:'+parent);
}
assert.equal(derivedCT.config.productRevisions.length,3);
assert.equal(derivedCT.config.aggregationPolicy,'not_defined');
assert.equal(newCT.coverage.used.includes('E6'),false);
const A05=read(corpus,'cases/A05.json');
assert.equal(A05.events[0].downloaded,true);
assert.equal(A05.events[1].afterPublication,true);
const local=interpretV02({sha:A05.sha,at:A05.at,docs:A05.documents},
 {id:A05.projectId,accessClass:'private'});
assert.equal(local.valid,false);assert.equal(local.records.size,0);
assert.equal(A05.events[0].downloaded,true,'A publicly distributed copy cannot be revoked remotely');
console.log('PASS D40: 35 normalized, original Git blob integrity, G02, K05, A05 and CT-ORG-01');
