// Remote private access. Credentials and private data are never persisted here.
async function remoteRequest(path,options={}){
 let r;try{r=await fetch(path,{...options,credentials:'same-origin',cache:'no-store',redirect:'error'})}catch{throw Error('ACCESS_UNVERIFIED')}
 if(r.status===401||r.status===403)throw Error('ACCESS_REVOKED');
 if(!r.ok)throw Error('Remote HTTP '+r.status);
 try{return await r.json()}catch{throw Error('ACCESS_UNVERIFIED')}
}
async function discoverPrivateProjects(){
 try{const r=await remoteRequest('/api/remote?op=projects');return r.projects.filter(p=>p.id==='home-assistant'&&p.adapter==='home-assistant').map(p=>({...p,privateLocal:true}))}catch{return []}
}
async function mountPrivateProject(p){
 $('refresh').disabled=true;
 const adapter=await import('../adapters/home-assistant.mjs');
 let current=null,model=null,busy=false,ended=false,lastAttempt=0;
 const endpoint='/api/remote?op=refresh&id='+encodeURIComponent(p.id);
 function expire(){
  if(ended)return;
  ended=true;current=null;model=null;clearPrivateView();
  location.replace(location.origin+'/remote.html');
 }
 function show(message,error=''){
  if(ended)return;
  $('syncState').textContent=message;
  $('syncMeta').textContent=current?'SHA '+current.sha.slice(0,8)+' · Documenti acquisiti '+new Date(current.documentsAt).toLocaleString('it-IT'):'Nessuna fotografia privata valida';
  $('syncWarnings').textContent=[...(model?.warnings||[]),error].filter(Boolean).join(' · ');
  $('diagMeta').textContent='Sessione browser, senza persistenza privata · aggiornamento ogni 5 minuti a pagina visibile · '+['issues','prs'].map(k=>(k==='issues'?'Issue':'PR')+': '+(current?.availability?.[k]==='acquired'?new Date(current[k+'At']).toLocaleString('it-IT'):'non acquisite')).join(' · ');
  $('diagSources').textContent=p.sources.map(s=>s.path).join(' · ');
  $('diagLog').textContent=lastAttempt?'Ultimo tentativo: '+new Date(lastAttempt).toLocaleString('it-IT'):'Nessun tentativo in questa sessione.';
  if(typeof renderDiagnosticPanel==='function')renderDiagnosticPanel(model?.diagnostics??model?.warnings??[],current,error);
 }
 function adopt(snapshot){
  validatePrivateSnapshot(snapshot,p);
  const m=validateModel(adapter.interpret(snapshot,p),p,snapshot);
  if(ended)return;
  mountModel(p,snapshot,m);current=snapshot;model=m;
 }
 $('projectRepo').textContent=p.repository;
 refresh=async(manual=false)=>{
  if(busy||ended)return;
  if(lastAttempt&&Date.now()-lastAttempt<(manual?60000:300000))return;
  busy=true;lastAttempt=Date.now();$('refresh').disabled=true;show(p.synthetic?'Acquisizione sintetica D58 in corso':'Acquisizione privata in corso');
  try{
   const result=await remoteRequest(endpoint,{method:'POST',headers:{'X-PM-Remote':'refresh'}});
   if(Boolean(result.synthetic)!==Boolean(p.synthetic))throw Error('ACCESS_UNVERIFIED');
   adopt(result.snapshot);
   show(p.synthetic?'COLLAUDO SINTETICO D58 · nessun dato HA reale':'Aggiornato da GitHub · servizio riservato');
  }catch(e){
   if(e.message==='ACCESS_REVOKED'||e.message==='ACCESS_UNVERIFIED'){expire();return}
   show((p.synthetic?'COLLAUDO SINTETICO D58 · ':'')+(current?'Ultima fotografia valida in questa sessione':'Acquisizione non riuscita'),'Nessun aggiornamento disponibile');
  }finally{busy=false;if(!ended)$('refresh').disabled=false}
 };
 async function check(){
  if(ended||document.hidden)return;
  try{
   const r=await remoteRequest('/api/remote?op=projects');
   if(!r.projects.some(x=>x.id===p.id&&x.repository===p.repository&&x.branch===p.branch&&Boolean(x.synthetic)===Boolean(p.synthetic))){expire();return}
  }catch{expire();return}
  if(!busy&&Date.now()-lastAttempt>=300000)await refresh();
 }
 $('refresh').disabled=false;
 window.addEventListener('pagehide',()=>{ended=true;current=null;model=null;clearPrivateView()});
 window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()});
 setInterval(check,60000);
 document.addEventListener('visibilitychange',check);
 await refresh();
}
