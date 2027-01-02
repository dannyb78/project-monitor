// Additive metadata; no document content, authority or currency inferred.
export function sourceInventory(snapshot,project){
 const configured=(project.sources??[]).map(s=>typeof s==='string'?s:s.path);
 if(project.adapter==='chords-viewer'&&project.cvGovernance===true)configured.push('docs/25_governo.md','docs/05_decisions.md');
 const paths=[...new Set([...configured,...Object.keys(snapshot.docs??{}),...Object.keys(snapshot.sourceResults??{})])];
 return paths.map(path=>{
  const result=snapshot.sourceResults?.[path],present=Object.hasOwn(snapshot.docs??{},path);
  return {path,configured:configured.includes(path),acquisition:result?.status??(present?'acquired':'not_acquired'),revision:result?.revision??(present?snapshot.sha:null),acquiredAt:present?(snapshot.documentsAt??snapshot.freshness?.documentsAt??snapshot.at??null):null,competence:'unknown',validity:'unknown'};
 });
}
export function propertyClaim({path,line,revision,rule,classification='documented',reason=null,competence='unknown',raw=null}){
 return {classification,reason,rule,competence,raw,validity:'unknown',sources:[{path,line,revision}]};
}
