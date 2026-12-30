// Private documents remain in memory; no public reader or browser storage.
async function privateRequest(path,options={}){
 const r=await fetch(path,{...options,cache:'no-store',credentials:'same-origin',redirect:'error'});
 if(!r.ok)throw Error('Servizio privato: HTTP '+r.status);
 return r.json();
}
async function discoverPrivateProjects(){
 if(location.origin!=='http://127.0.0.1:8765')return [];
 let health;try{health=await privateRequest('/api/health')}catch{return []}
 if(!health.privateMode)return [];
 try{
  const registry=await privateRequest('/api/projects');
  return registry.projects.filter(p=>p.id==='home-assistant').map(p=>({id:p.id,name:'Home Assistant',privateLocal:true}));
 }catch{
  $('privateLogin').hidden=false;
  $('privateUnlock').onclick=async()=>{
   const code=$('privateCode').value.trim();$('privateCode').value='';
   $('privateUnlock').disabled=true;
   try{if(!/^[a-f0-9]{64}$/.test(code))throw Error('Codice non valido');
    await privateRequest('/api/session',{method:'POST',headers:{'Content-Type':'text/plain','X-PM-Local':'session'},body:code});
    location.reload();
   }catch{$('privateMessage').textContent='Accesso non riuscito. Verificare il codice o riavviare il servizio.'}
   finally{$('privateUnlock').disabled=false}
  };
  return [];
 }
}
async function mountPrivateProject(entry){
 $('refresh').disabled=true;
 $('syncState').textContent='Caricamento fotografia privata';
 const {snapshot:d}=await privateRequest('/api/projects/'+entry.id+'/snapshot');
 const p={...entry,repository:'dannyb78/Home-AssistantConfig',branch:'master',sources:['knowledge/README.md','knowledge/09_roadmap_master.md','knowledge/10_registro_interventi.md'].map(path=>({path}))};
 validatePrivateSnapshot(d,p);
 const adapter=await import('../adapters/home-assistant.mjs');
 const model=validateModel(adapter.interpret(d,p));
 $('projectRepo').textContent=p.repository;
 mountModel(p,d,model);
 $('syncState').textContent='Fotografia privata locale · sola lettura';
 $('syncMeta').textContent='SHA '+d.sha.slice(0,8)+' · Documenti acquisiti '+new Date(d.documentsAt).toLocaleString('it-IT');
 $('syncWarnings').textContent=model.warnings.join(' · ');
 $('diagMeta').textContent='Cache sul servizio locale; sincronizzazione browser non ancora attiva.';
 $('diagSources').textContent=p.sources.map(s=>s.path).join(' · ');
 $('diagLog').textContent='Nessun tentativo in questa sessione.';
}
