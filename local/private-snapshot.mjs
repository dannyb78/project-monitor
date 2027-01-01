// Documents pinned to a SHA; open lists are independent observations.
export function createPrivateAcquirer({reader,projectId,repository,branch,sources}) {
 const paths=[...sources];
 if(!paths.length||new Set(paths).size!==paths.length)throw Error('Fonti non valide');
 const identity={projectId,repository,branch};
 const config=JSON.stringify([1,identity,paths]);
 const validSha=s=>typeof s==='string'&&/^[a-f0-9]{40}$/.test(s);
 return async function acquire(previous=null){
  const {sha}=await reader.head();
  if(!validSha(sha))throw Error('SHA non valido');
  const reuse=previous?.config===config&&previous.sha===sha&&paths.every(p=>typeof previous.docs?.[p]==='string'&&previous.docs[p].trim()&&previous.sourceResults?.[p]?.revision===sha&&previous.sourceResults[p].status==='acquired');
  const docs=Object.create(null),sourceResults=Object.create(null);
  for(const path of paths){
   const content=reuse?previous.docs[path]:await reader.document(path,sha);
   if(typeof content!=='string'||!content.trim())throw Error('Fonte obbligatoria non valida');
   docs[path]=content;sourceResults[path]={revision:sha,status:'acquired'};
  }
  if(!reuse&&(await reader.head()).sha!==sha)throw Error('Branch cambiato durante acquisizione');
  const lists={},availability={issues:'not_acquired',prs:'not_acquired'};
  for(const k of ['issues','prs']){
   if(typeof reader[k]!=='function')continue;
   lists[k]=await reader[k]();
   lists[k+'At']=new Date().toISOString();
   availability[k]='acquired';
  }
  const at=new Date().toISOString();
  return {schemaVersion:1,kind:'private-documents',identity:{...identity},config,sha,at,documentsAt:reuse?previous.documentsAt:at,docs,sourceResults,availability,...lists};
 };
}
