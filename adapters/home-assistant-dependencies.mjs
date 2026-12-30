// Only bare ID lists are interpreted as precedence. Mixed prose remains evidence.
export function interpretDependencies(records){
 const ids=new Set(records.map(r=>r.id)),relations=[],warnings=[],notes=[];
 for(const r of records){
  const raw=r.dependenciesRaw.trim();
  if(/^(?:—|-|indipendente)$/i.test(raw))continue;
  const expanded=raw.replace(/([BM])(\d{2})\s*[–—-]\s*([BM])(\d{2})/g,(all,a,x,b,y)=>{
   if(a!==b||+x>+y)return all;
   return Array.from({length:+y-+x+1},(_,i)=>a+String(+x+i).padStart(2,'0')).join(' ');
  });
  const strict=/^[BM]\d{2}(?:[\s,/]+[BM]\d{2})*$/.test(expanded);
  const refs=[...new Set(expanded.match(/\b[BM]\d{2}\b/g)??[])];
  if(!strict)notes.push({groupId:r.id,raw,referenceIds:refs});
  for(const id of refs){
   if(!ids.has(id)){warnings.push({code:'missing_reference',groupId:r.id,targetId:id});continue}
   relations.push({from:r.id,to:id,kind:strict?'dependency':'reference'});
  }
 }
 const graph=new Map(records.map(r=>[r.id,[]]));
 for(const e of relations)if(e.kind==='dependency')graph.get(e.from).push(e.to);
 const active=new Set(),done=new Set();
 function visit(id){if(active.has(id)){warnings.push({code:'dependency_cycle',groupId:id});return}if(done.has(id))return;active.add(id);for(const next of graph.get(id))visit(next);active.delete(id);done.add(id)}
 for(const id of ids)visit(id);
 return {relations,notes,warnings};
}
