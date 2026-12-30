// Register trusted adapters here; projects only refer to an adapter ID.
const adapters={'chords-viewer':()=>import('../adapters/chords-viewer.mjs'),'pmds':()=>import('../adapters/pmds.mjs')};
function validProject(p,id){
 const slug=/^[a-z0-9][a-z0-9-]*$/;
 if(p.schemaVersion!==1||p.id!==id||!slug.test(id)||typeof p.name!=='string'||!/^[-\w.]+\/[-\w.]+$/.test(p.repository)||!/^[-\w./]+$/.test(p.branch)||!Object.hasOwn(adapters,p.adapter)||!Array.isArray(p.sources)||!p.sources.length||!p.sources.every(s=>slug.test(s.id)&&typeof s.label==='string'&&/^[\w./-]+$/.test(s.path)&&!s.path.split('/').includes('..'))||new Set(p.sources.map(s=>s.id)).size!==p.sources.length||p.snapshot!=='projects/'+id+'.snapshot.json')throw Error('Configurazione progetto non valida');
 if(p.adapter==='pmds'){const c=p.pmds;if(!c||c.projectId!==p.id||typeof c.indexPath!=='string'||!p.sources.some(s=>s.path===c.indexPath)||!c.sections||typeof c.sections!=='object'||!['roadmap','decisions','status'].every(k=>typeof c.sections[k]==='string'&&c.sections[k].trim())||!Array.isArray(c.historicalDecisionExceptions)||!c.historicalDecisionExceptions.every(x=>typeof x==='string'&&x.startsWith(p.id+':')))throw Error('Configurazione PMDS non valida')}
 else if(p.pmds)throw Error('Configurazione adattatore incompatibile');
 return p;
}
async function localJSON(path){const r=await fetch(path,{cache:'no-cache'});if(!r.ok)throw Error('Impossibile caricare '+path);return r.json()}
async function boot(){
 $('refresh').addEventListener('click',()=>refresh(true));
 try{
  const registry=await localJSON('config/projects.json');if(registry.schemaVersion!==1||!Array.isArray(registry.projects)||!registry.projects.length||!registry.projects.every(x=>/^[a-z0-9][a-z0-9-]*$/.test(x.id)&&x.config==='projects/'+x.id+'.json')||new Set(registry.projects.map(x=>x.id)).size!==registry.projects.length)throw Error('Registro progetti non valido');
  const configs=await Promise.all(registry.projects.map(async x=>validProject(await localJSON(x.config),x.id)));
  const privateConfigs=typeof discoverPrivateProjects==='function'?await discoverPrivateProjects():[];
  const all=[...configs,...privateConfigs.filter(x=>!configs.some(y=>y.id===x.id))];
  const requested=new URL(location.href).searchParams.get('project'),p=all.find(x=>x.id===requested)||configs[0];
  const select=$('projectSelect');select.innerHTML=all.map(x=>'<option value="'+esc(x.id)+'"'+(x.id===p.id?' selected':'')+'>'+esc(x.name)+'</option>').join('');select.disabled=false;select.onchange=()=>{const url=new URL(location.href);url.searchParams.set('project',select.value);location.assign(url.href)};
  $('projectTitle').textContent=p.name;$('projectRepo').textContent=p.repository;document.title=p.name+' · Project Monitor';
  if(p.privateLocal){await mountPrivateProject(p);return}
  const adapter=await adapters[p.adapter]();let initial=null;try{initial=await localJSON(p.snapshot)}catch{}
  startSync(p,adapter,initial);
 }catch(e){$('syncState').textContent='Avvio non riuscito';$('syncWarnings').textContent=String(e.message||e);$('refresh').disabled=true}
}
boot();
