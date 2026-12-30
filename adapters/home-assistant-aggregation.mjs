// Count operational groups once; never count original references or phases.
export function aggregateHomeAssistant(records){
 const counts={completed:0,planned:0,in_progress:0,in_review:0,blocked:0,deferred:0,suspended:0,unknown:0};
 const seen=new Set();
 for(const r of records){if(seen.has(r.id))throw Error('Gruppo duplicato');seen.add(r.id);const s=Object.hasOwn(counts,r.state)?r.state:'unknown';counts[s]++}
 return {total:seen.size,counts,unit:'intervention',progress:null};
}
