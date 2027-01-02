// Temporary D58 P05 fixture. No real repository or external transport.
const repository='d58-synthetic-fixture/home-assistant',branch='fixture';
const sha='d58'.repeat(13)+'0',token='D58-FICTITIOUS-NOT-A-CREDENTIAL';
const docs=Object.freeze({
 'knowledge/09_roadmap_master.md':'# Roadmap esclusivamente sintetica D58',
 'knowledge/10_registro_interventi.md':[
  '## Fase 0 — Collaudo sintetico D58',
  '| ID | ID originali | Intervento | Responsabile | Priorità | Beneficio | Rischio | Impegno | Tipo | Nuovo HW | Stato | Dipendenze | Accettazione / note |',
  '| B91 | HA99-91 | Attività sintetica completata | TEST | P1 | A | M | B | Test | No | Completata | — | Evidenza fittizia |',
  '| B92 | HA99-92 | Attività sintetica da verificare | TEST | P2 | A | M | B | Test | No | Da collaudare | B91 | Evidenza fittizia |',
  '| B93 | HA99-93 | Diagnostica sintetica intenzionale | TEST | P2 | A | M | B | Test | No | Stato fittizio | — | Avviso atteso |'
 ].join('\n'),
 'knowledge/11_governo.md':'# Governo esclusivamente sintetico D58',
 'knowledge/12_decisioni.md':'# Decisioni esclusivamente sintetiche D58'
});
export function syntheticRuntime(env,fetcher){
 const flag=env.PM_D58_SYNTHETIC;
 if(flag===undefined||flag==='0')return {env,fetcher,synthetic:false};
 if(flag!=='1'||env.VERCEL_ENV!=='preview'||env.VERCEL_GIT_COMMIT_REF!=='pm02.09-d58-online-private'||Object.hasOwn(env,'PM_REMOTE_CONFIG_JSON')||Object.hasOwn(env,'PM_GITHUB_READ_TOKEN'))throw Error('Synthetic mode forbidden');
 const config={schemaVersion:1,projects:[{projectId:'home-assistant',repository,branch,sources:Object.keys(docs)}]};
 return {synthetic:true,env:{PM_REMOTE_CONFIG_JSON:JSON.stringify(config),PM_GITHUB_READ_TOKEN:token},fetcher:async(url,options)=>{
  if(options.method!=='GET'||options.headers.Authorization!=='Bearer '+token)throw Error('Synthetic request forbidden');
  const base='https://api.github.com/repos/'+repository;
  if(url===base+'/commits/'+branch)return Response.json({sha});
  if(url===base+'/issues?state=open&per_page=100&page=1')return Response.json([{number:901,title:'Issue sintetica D58'}]);
  if(url===base+'/pulls?state=open&per_page=100&page=1')return Response.json([{number:902,title:'PR sintetica D58',draft:true}]);
  for(const path of Object.keys(docs))if(url===base+'/contents/'+path+'?ref='+sha)return new Response(docs[path]);
  throw Error('Unknown synthetic request');
 }};
}
