// Original identifiers are references, not independently accepted tasks.
export function reconcileOriginals(records){
 const originals=new Map(),warnings=[];
 for(const r of records){
  const seen=new Set();
  for(const raw of r.originalsRaw.split(',').map(s=>s.trim())){
   if(!/^(?:HA\d{2}-\d{2}|\d{2}\.\d{2})$/.test(raw)){warnings.push({groupId:r.id,code:'invalid_original',raw});continue}
   if(seen.has(raw)){warnings.push({groupId:r.id,code:'duplicate_original',raw});continue}
   seen.add(raw);
   if(!originals.has(raw))originals.set(raw,{id:raw,groupIds:[]});
   originals.get(raw).groupIds.push(r.id);
  }
 }
 for(const o of originals.values())if(o.groupIds.length>1)warnings.push({id:o.id,code:'shared_original',groupIds:o.groupIds});
 return {originals:[...originals.values()],warnings};
}
