let refresh=()=>{};
function startSync(p,adapter,initial){
 const key=storage.key(p),logKey=key+':log',controlKey=key+':sync-control',config=acquisitionConfig(p);
 let current=null,currentModel=null,busy=false,lastAttempt=0,lastAcquisition=null,diagnostics={},cacheStatus='Non verificata';
 let control={config,retryAt:0,manualAt:0};
 let coordination=globalThis.navigator?.locks?.request?'Web Locks':'lease locale prudenziale';
 let attempts=[];
 function readHistory(){
  const log=storage.read(logKey);
  if(Array.isArray(log))attempts=log.filter(x=>x&&Number.isFinite(x.at)&&typeof x.result==='string').slice(0,50);
  const a=storage.read(key+':acquisition');
  if(a&&Number.isFinite(Date.parse(a.at))&&/^[a-f0-9]{40}$/.test(a.sha)&&(!lastAcquisition||Date.parse(a.at)>=Date.parse(lastAcquisition.at)))lastAcquisition=a;
 }
 function readControl(){
  const c=storage.read(controlKey),now=Date.now();
  if(c?.config===config&&Number.isFinite(c.retryAt)&&c.retryAt>=0&&c.retryAt<=now+syncPolicy.headMs)control.retryAt=c.retryAt;
  if(Number.isFinite(c?.manualAt)&&c.manualAt>=0&&c.manualAt<=now)control.manualAt=Math.max(control.manualAt,c.manualAt);
  if(control.retryAt>now+syncPolicy.headMs)control.retryAt=0;
  if(control.manualAt>now)control.manualAt=0;
 }
 function saveControl(){storage.write(controlKey,control)}
 readHistory();readControl();
 const labels={head:p.branch+' · SHA iniziale',...Object.fromEntries(p.sources.map(s=>[s.id,s.label])),issues:'Issue aperte',prs:'Pull request aperte',check:p.branch+' · verifica finale',interpret:'Interpretazione e validazione'};
 const fmt=t=>t?new Date(t).toLocaleString('it-IT',{timeZone:'Europe/Rome'}):'—';
 const reader=createGitHubReader(p,(k,v)=>{diagnostics[k]=v;renderDiag()},adapter.acquireDocuments??null);
 function dueAt(now=Date.now()){
  const f=current?.freshness;
  if(!f||f.config!==config||Date.parse(current.at)>now)return now;
  const deadlines=[['headAt','headMs'],['issuesAt','issuesMs'],['prsAt','prsMs']].map(([at,age])=>Date.parse(f[at])+syncPolicy[age]);
  return deadlines.every(Number.isFinite)?Math.min(...deadlines):now;
 }
 function nextAutomaticAt(){return Math.max(dueAt(),control.retryAt,reader.waitUntil())}
 function counts(s){return s&&Number.isSafeInteger(s.rest)&&Number.isSafeInteger(s.raw)&&Number.isSafeInteger(s.failed)?'REST '+s.rest+' · Raw '+s.raw+' · richieste non riuscite '+s.failed:'Conteggi non disponibili'}
 function quotaText(q){return q&&Number.isFinite(q.at)?'Quota REST osservata '+fmt(q.at)+' · residua '+(q.remaining??'—')+'/'+(q.limit??'—')+' · utilizzate '+(q.used??'—')+' · reset '+(q.reset!==null&&Number.isFinite(q.reset)?fmt(q.reset*1000):'—'):'Header quota REST non disponibili'}
 function addAttempt(entry){readHistory();attempts.unshift(entry);attempts=attempts.slice(0,50);storage.write(logKey,attempts)}
 function renderDiag(){
  $('diagSources').innerHTML=Object.entries({...labels,...Object.fromEntries(Object.keys(diagnostics).filter(k=>k.startsWith('doc:')).map(k=>[k,k.slice(4)]))}).map(([k,label])=>'<div class="diagrow"><span>'+esc(label)+'</span><span>'+esc(diagnostics[k]||'Non acquisito in questa sessione')+'</span></div>').join('');
  $('diagMeta').textContent='Cache locale: '+cacheStatus+' · Coordinamento: '+coordination+' · Prossimo tentativo automatico: '+fmt(Math.max(Date.now(),nextAutomaticAt()))+' (pagina visibile) · '+counts(attempts[0]?.stats)+' · '+quotaText(attempts.find(a=>a.stats?.quota)?.stats.quota);
  $('diagLog').innerHTML=attempts.length?attempts.map(x=>'<div class="diagrow"><span>'+esc(fmt(x.at))+' · '+esc(x.mode||'')+'</span><span>'+esc(x.result)+' · '+esc(x.sha||'')+' · '+esc(counts(x.stats))+'</span></div>').join(''):'Nessun tentativo registrato.';
 }
 function freshnessText(d){const f=d?.freshness;return 'SHA verificato: '+fmt(Date.parse(f?.headAt))+' · Documenti acquisiti: '+fmt(Date.parse(f?.documentsAt))+' · Issue: '+fmt(Date.parse(f?.issuesAt))+' · PR: '+fmt(Date.parse(f?.prsAt))}
 function updateMeta(){$('syncMeta').textContent='Ultima fotografia valida: '+(current?fmt(Date.parse(current.at))+' · '+p.branch+' '+current.sha.slice(0,8):'—')+' | Ultima acquisizione riuscita: '+(lastAcquisition?fmt(Date.parse(lastAcquisition.at))+' · '+lastAcquisition.sha.slice(0,8):'—')+' | Ultimo tentativo: '+fmt(Math.max(lastAttempt,attempts[0]?.at||0))+' | '+freshnessText(current);renderDiag()}
 function label(status,error=''){$('syncState').textContent=status;$('syncWarnings').textContent=[...(currentModel?.warnings||[]),error].filter(Boolean).join(' · ');updateMeta();if(typeof renderDiagnosticPanel==='function')renderDiagnosticPanel(currentModel?.diagnostics??currentModel?.warnings??[],current,error)}
 function interpret(d){return validateModel(adapter.interpret(validateSnapshot(d,p),p),p,d)}
 function commit(d,m){mountModel(p,d,m);current=d;currentModel=m}
 const cached=storage.read(key);
 // A cache from changed acquisition settings or a future clock is not an
 // authorized fallback for this configuration. Preserve its bytes, not its view.
 const eligible=d=>d&&Number.isFinite(Date.parse(d.at))&&Date.parse(d.at)<=Date.now()&&(!d.freshness||d.freshness.config===config);
 for(const candidate of [cached,initial].filter(eligible).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at))){try{commit(candidate,interpret(candidate));cacheStatus=candidate===cached?'Recuperata':'Snapshot incorporato';break}catch{}}
 function adoptShared(){
  readHistory();readControl();
  const candidate=storage.read(key),at=Date.parse(candidate?.at),old=Date.parse(current?.at);
  if(candidate?.freshness?.config!==config||!Number.isFinite(at)||at>Date.now())return false;
  if(old<=Date.now()&&(at<old||(at===old&&JSON.stringify(candidate)===JSON.stringify(current))))return false;
  try{commit(candidate,interpret(candidate));diagnostics={};cacheStatus='Condivisa da altra scheda';label('Fotografia valida · aggiornata da altra scheda');return true}catch{return false}
 }
 label(current?'Ultima fotografia valida':'Nessuna fotografia disponibile');
 refresh=async(manual=false)=>{
  if(busy)return;
  busy=true;$('refresh').disabled=true;
  try{
   const outcome=await withSyncLock(async owns=>{
    adoptShared();readControl();
    if(!manual&&(document.hidden||dueAt()>Date.now()))return 'fresh';
    if(Date.now()<reader.waitUntil()){
     const reason=reader.waitReason();
     addAttempt({at:Date.now(),mode:manual?'Manuale':'Automatica',result:'Differita: '+reason,sha:current?.sha.slice(0,8)||'—',stats:{rest:0,raw:0,failed:0,quota:null}});
     label('Attesa GitHub · '+reason,'Riprovare dopo '+fmt(reader.waitUntil()));return;
    }
    if(!manual&&Date.now()<control.retryAt){label('Attesa dopo aggiornamento non riuscito','Riprovare dopo '+fmt(control.retryAt));return}
    if(manual&&control.manualAt&&Date.now()<control.manualAt+60000){
     label('Aggiornamento manuale limitato','Riprovare dopo '+fmt(control.manualAt+60000));return;
    }
    if(!owns())return 'busy';
    lastAttempt=Date.now();
    if(manual){control.manualAt=lastAttempt;saveControl()}
    diagnostics={};label('Aggiornamento in corso…');
    let result='Errore',error='';
    try{
     const fresh=await reader.acquire(current,{forceLists:manual,owns});
     if(!owns())throw Error('Coordinamento acquisizione perso; fotografia non sostituita');
     lastAcquisition={at:fresh.at,sha:fresh.sha};storage.write(key+':acquisition',lastAcquisition);
     diagnostics.interpret='In validazione';if(!eligible(fresh)||fresh.freshness?.config!==config)throw Error('Configurazione acquisizione non coerente');const model=interpret(fresh);commit(fresh,model);
     diagnostics.interpret=model.warnings.length?'Interpretato · '+model.warnings.length+' segnalazioni':'Interpretato';
     cacheStatus=storage.write(key,fresh)?'Salvata':'Non disponibile; fotografia in memoria';result='Riuscita';
    }catch(e){error=String(e.message||e);result='Fallita: '+error;if(diagnostics.interpret==='In validazione')diagnostics.interpret='Errore: '+error}
    finally{
     if(owns()){control.retryAt=error?Date.now()+syncPolicy.headMs:0;saveControl();addAttempt({at:lastAttempt,mode:manual?'Manuale':'Automatica',result,sha:current?.sha.slice(0,8)||'—',stats:reader.stats()})}
     label(error?(current?'Ultima fotografia valida · aggiornamento non riuscito':'Nessuna fotografia disponibile · aggiornamento non riuscito'):'Aggiornato da GitHub',error);
    }
   },mode=>{coordination=mode});
   if(outcome==='busy'){if(!adoptShared())label('Attesa · acquisizione in altra scheda',manual?'Riprovare dopo la conclusione':'')}
   if(outcome==='unavailable')label('Sincronizzazione sospesa','Coordinamento non disponibile: Web Locks e cache locale non accessibili');
  }catch(e){label('Aggiornamento non riuscito',String(e.message||e))}
  finally{busy=false;$('refresh').disabled=false}
 };
 function automatic(){
  if(busy)return;
  adoptShared();
  if(document.hidden||dueAt()>Date.now())return;
  if(Date.now()<reader.waitUntil()){
   const status='Attesa GitHub · '+reader.waitReason();
   if($('syncState').textContent!==status)label(status,'Riprovare dopo '+fmt(reader.waitUntil()));
   return;
  }
  if(Date.now()>=nextAutomaticAt())return refresh();
 }
 $('refresh').disabled=false;
 if(dueAt()>Date.now())label('Cache recente · nessuna richiesta GitHub');
 else if(!document.hidden)refresh();
 setInterval(automatic,15000);
 document.addEventListener('visibilitychange',automatic);
 globalThis.addEventListener?.('storage',e=>{
  if(busy)return;
  if(e.key===key)adoptShared();
  else if([logKey,controlKey,key+':acquisition',storage.quotaKey,key+':github-retry'].includes(e.key)){readHistory();readControl();updateMeta()}
 });
}
