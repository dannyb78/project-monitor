// D39 reproducible corpus sweep. Description-only oracles are not silently promoted to tests.
import {readFileSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {interpretV02} from '../core/pmds-v02/engine.mjs';
const root=fileURLToPath(new URL('../docs/standards/pmds-v0.2/corpus/',import.meta.url));
const names=readdirSync(join(root,'cases')).filter(x=>x.endsWith('.json')).sort();
const strict=new Set(['B00','G01','G03','G05','G06','G07','G08','G10','G11']);
const rows=[],issues=[];
for(const name of names){
  const scenario=JSON.parse(readFileSync(join(root,'cases',name),'utf8'));
  const oracle=JSON.parse(readFileSync(join(root,'attesi',name),'utf8'));
  const id=scenario.scenarioId;
  const r=interpretV02({sha:scenario.sha,at:scenario.at,docs:scenario.documents},{id:scenario.projectId,indexPath:'README.md'});
  const expected=oracle.candidatePromotion,actual=r.valid?'promote':'reject';
  const diagnostics=oracle.diagnosticsExpected||[];
  const codes=r.diagnostics.map(d=>d.code);
  const eventDriven=Boolean(scenario.events?.length);
  const structural=expected==='promote'||expected==='reject';
  const promotionMatch=structural?expected===actual:null;
  const diagnosisMatch=diagnostics.length?diagnostics.every(d=>codes.includes(d.code)):true;
  // Source corpus uses narrative assertions; a matching promotion alone does not prove semantics.
  const verified=strict.has(id)&&!eventDriven&&promotionMatch&&diagnosisMatch;
  rows.push({id,kind:scenario.kind,expected,actual,diagnosticCodes:codes,
    promotionMatch,diagnosisMatch,events:scenario.events?.length||0,verified,
    semanticOracle:'not_machine_readable'});
  if(strict.has(id)&&!verified)issues.push({id,expected,actual,codes});
}
const count=(predicate)=>rows.filter(predicate).length;
const summary={scenarios:rows.length,executed:rows.length,
  strictVerified:count(x=>x.verified),strictMismatches:issues.length,
  promotionMatching:count(x=>x.promotionMatch===true),
  promotionDiverging:count(x=>x.promotionMatch===false),
  promotionNonBinary:count(x=>x.promotionMatch===null),
  eventDrivenNotFullyExercised:count(x=>x.events>0),
  semanticNarrativeOraclesNotAutomaticallyVerified:rows.length,
  notClaimedAsPassed:count(x=>!x.verified)};
console.log('PMDS-v0.2 corpus sweep '+JSON.stringify(summary));
console.log('Divergent/unevaluated case IDs: '+rows.filter(x=>!x.verified).map(x=>x.id).join(','));
console.log('Promotion-divergent cases: '+JSON.stringify(rows.filter(x=>x.promotionMatch===false).map(x=>({id:x.id,expected:x.expected,actual:x.actual,codes:x.diagnosticCodes}))));
if(issues.length){console.error('Strict corpus mismatches '+JSON.stringify(issues));process.exitCode=1;}
