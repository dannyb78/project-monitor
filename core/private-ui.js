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
  return registry.projects.filter(p=>p.adapter==='home-assistant'&&p.id==='home-assistant').map(p=>({...p,name:'Home Assistant',privateLocal:true}));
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
 const p=entry;
 const adapter=await import('../adapters/home-assistant.mjs');
 const path='/api/projects/'+entry.id;
 let current=null,busy=false,lastAttempt=0,ended=false,model=null;
 function expire(){
  if(ended)return;
  ended=true;current=model=null;
  clearPrivateView();
  location.replace(location.origin+'/');
 }
 async function request(suffix,options={}){
  const r=await fetch(path+suffix,{...options,cache:'no-store',credentials:'same-origin',redirect:'error'});
  if(r.status===403){expire();throw Error('Sessione non valida')}
  if(!r.ok&&r.status!==503&&r.status!==404&&r.status!==429)throw Error('Servizio locale non disponibile');
  return {status:r.status,...await r.json()};
 }
 function adopt(d){
  if(ended)return;
  validatePrivateSnapshot(d,p);
  const m=validateModel(adapter.interpret(d,p),p,d);
  mountModel(p,d,m);current=d;model=m;
 }
 function show(status,error=''){
  if(ended)return;
  $('syncState').textContent=status;
  $('syncMeta').textContent=current?'SHA '+current.sha.slice(0,8)+' · Documenti acquisiti '+new Date(current.documentsAt).toLocaleString('it-IT'):'Nessuna fotografia valida';
  $('syncWarnings').textContent=[...(model?.warnings||[]),error].filter(Boolean).join(' · ');
  $('diagMeta').textContent='Cache sul servizio locale · aggiornamento ogni 5 minuti a pagina visibile · '+['issues','prs'].map(k=>(k==='issues'?'Issue':'PR')+': '+(current?.availability?.[k]==='acquired'?new Date(current[k+'At']).toLocaleString('it-IT'):'non acquisite')).join(' · ');
  $('diagSources').textContent=p.sources.map(s=>s.path).join(' · ');
  $('diagLog').textContent=lastAttempt?'Ultimo tentativo: '+new Date(lastAttempt).toLocaleString('it-IT'):'Nessun tentativo in questa sessione.';
  if(typeof renderDiagnosticPanel==='function')renderDiagnosticPanel(model?.diagnostics??model?.warnings??[],current,error);
 }
 $('projectRepo').textContent=p.repository;
 try{const r=await request('/snapshot');if(r.status===200)adopt(r.snapshot);show(current?'Fotografia privata locale · sola lettura':'Nessuna fotografia disponibile')}catch{show('Caricamento non riuscito')}
 refresh=async(manual=false)=>{
  if(busy||ended)return;
  if(Date.now()-lastAttempt<(manual?60000:300000))return;
  busy=true;lastAttempt=Date.now();$('refresh').disabled=true;show('Aggiornamento privato in corso');
  try{
   const r=await request('/refresh',{method:'POST',headers:{'X-PM-Local':'refresh'}});
   if(r.snapshot)adopt(r.snapshot);
   show(r.status===200?'Aggiornato da GitHub · servizio locale':r.status===429?'Aggiornamento rinviato · intervallo minimo locale':(current?'Ultima fotografia valida':'Nessuna fotografia disponibile')+' · aggiornamento non riuscito');
  }catch{if(!ended)show('Aggiornamento non riuscito','Fotografia precedente conservata, se disponibile')}
  finally{busy=false;if(!ended)$('refresh').disabled=ended}
 };
 async function check(){
  if(ended)return;
  try{await privateRequest('/api/projects')}catch{expire();return}
  if(!document.hidden&&!busy&&Date.now()-Math.max(lastAttempt,Date.parse(current?.at)||0)>=300000)await refresh();
 }
 if(ended)return;
 $('refresh').disabled=false;
 window.addEventListener('pagehide',()=>{ended=true;current=model=null;clearPrivateView()});
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 setInterval(check,15000);document.addEventListener('visibilitychange',check);
 if(!current)await refresh();
}
