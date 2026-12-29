let refresh=()=>{};
function startSync(p,adapter,initial){
 const key=storage.key(p),logKey=key+':log';
 let current=null,currentModel=null,busy=false,lastAttempt=0,retryAt=0,lastAcquisition=null,diagnostics={},cacheStatus='Non verificata';
 let attempts=storage.read(logKey,[]);if(!Array.isArray(attempts))attempts=[];attempts=attempts.filter(x=>x&&Number.isFinite(x.at)&&typeof x.result==='string').slice(0,50);
 const labels={head:p.branch+' · SHA iniziale',...Object.fromEntries(p.sources.map(s=>[s.id,s.label])),issues:'Issue aperte',prs:'Pull request aperte',check:p.branch+' · verifica finale',interpret:'Interpretazione e validazione'};
 const fmt=t=>t?new Date(t).toLocaleString('it-IT',{timeZone:'Europe/Rome'}):'—';
 const reader=createGitHubReader(p,(k,v)=>{diagnostics[k]=v;renderDiag()},adapter.acquireDocuments??null);
 const storedAcquisition=storage.read(key+':acquisition');if(storedAcquisition&&Number.isFinite(Date.parse(storedAcquisition.at))&&/^[a-f0-9]{40}$/.test(storedAcquisition.sha))lastAcquisition=storedAcquisition;
 // The earliest expiry of independently refreshed components drives the next
 // automatic cycle. A valid but legacy/incompatible/clock-skewed snapshot is due now.
 function dueAt(now=Date.now()){
  const f=current?.freshness;
  if(!f||f.config!==acquisitionConfig(p)||Date.parse(current.at)>now)return now;
  const deadlines=[['headAt','headMs'],['issuesAt','issuesMs'],['prsAt','prsMs']].map(([at,age])=>Date.parse(f[at])+syncPolicy[age]);
  return deadlines.every(Number.isFinite)?Math.min(...deadlines):now;
 }
 function nextAutomaticAt(){return Math.max(dueAt(),retryAt,reader.waitUntil())}
 function counts(s){return s&&Number.isSafeInteger(s.rest)&&Number.isSafeInteger(s.raw)&&Number.isSafeInteger(s.failed)?'REST '+s.rest+' · Raw '+s.raw+' · richieste non riuscite '+s.failed:'Conteggi non disponibili'}
 function quotaText(q){return q&&Number.isFinite(q.at)?'Quota REST osservata '+fmt(q.at)+' · residua '+(q.remaining??'—')+'/'+(q.limit??'—')+' · utilizzate '+(q.used??'—')+' · reset '+(q.reset!==null&&Number.isFinite(q.reset)?fmt(q.reset*1000):'—'):'Header quota REST non disponibili'}
 function addAttempt(entry){attempts.unshift(entry);attempts=attempts.slice(0,50);storage.write(logKey,attempts)}
 function renderDiag(){
  $('diagSources').innerHTML=Object.entries({...labels,...Object.fromEntries(Object.keys(diagnostics).filter(k=>k.startsWith('doc:')).map(k=>[k,k.slice(4)]))}).map(([k,label])=>'<div class="diagrow"><span>'+esc(label)+'</span><span>'+esc(diagnostics[k]||'Non acquisito in questa sessione')+'</span></div>').join('');
  $('diagMeta').textContent='Cache locale: '+cacheStatus+' · Prossimo tentativo automatico: '+fmt(Math.max(Date.now(),nextAutomaticAt()))+' (pagina visibile) · '+counts(attempts[0]?.stats)+' · '+quotaText(attempts.find(a=>a.stats?.quota)?.stats.quota);
  $('diagLog').innerHTML=attempts.length?attempts.map(x=>'<div class="diagrow"><span>'+esc(fmt(x.at))+' · '+esc(x.mode||'')+'</span><span>'+esc(x.result)+' · '+esc(x.sha||'')+' · '+esc(counts(x.stats))+'</span></div>').join(''):'Nessun tentativo registrato.';
 }
 function freshnessText(d){const f=d?.freshness;return 'SHA verificato: '+fmt(Date.parse(f?.headAt))+' · Documenti acquisiti: '+fmt(Date.parse(f?.documentsAt))+' · Issue: '+fmt(Date.parse(f?.issuesAt))+' · PR: '+fmt(Date.parse(f?.prsAt))}
 function label(status,error=''){$('syncState').textContent=status;$('syncMeta').textContent='Ultima fotografia valida: '+(current?fmt(Date.parse(current.at))+' · '+p.branch+' '+current.sha.slice(0,8):'—')+' | Ultima acquisizione riuscita: '+(lastAcquisition?fmt(Date.parse(lastAcquisition.at))+' · '+lastAcquisition.sha.slice(0,8):'—')+' | Ultimo tentativo: '+fmt(lastAttempt||attempts[0]?.at)+' | '+freshnessText(current);$('syncWarnings').textContent=[...(currentModel?.warnings||[]),error].filter(Boolean).join(' · ');renderDiag()}
 function interpret(d){return validateModel(adapter.interpret(validateSnapshot(d,p),p))}
 function commit(d,m){mountModel(p,d,m);current=d;currentModel=m}
 const cached=storage.read(key);
 for(const candidate of [cached,initial].filter(Boolean).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at))){try{commit(candidate,interpret(candidate));cacheStatus=candidate===cached?'Recuperata':'Snapshot incorporato';break}catch{}}
 label(current?'Ultima fotografia valida':'Nessuna fotografia disponibile');
 refresh=async(manual=false)=>{
  if(busy||(!manual&&dueAt()>Date.now()))return;if(Date.now()<reader.waitUntil()){const reason=reader.waitReason();addAttempt({at:Date.now(),mode:manual?'Manuale':'Automatica',result:'Differita: '+reason,sha:current?.sha.slice(0,8)||'—',stats:{rest:0,raw:0,failed:0,quota:null}});label('Attesa GitHub · '+reason,'Riprovare dopo '+fmt(reader.waitUntil()));return}
  busy=true;lastAttempt=Date.now();diagnostics={};$('refresh').disabled=true;label('Aggiornamento in corso…');
  let result='Errore',error='';
  try{const fresh=await reader.acquire(current,{forceLists:manual});lastAcquisition={at:fresh.at,sha:fresh.sha};storage.write(key+':acquisition',lastAcquisition);diagnostics.interpret='In validazione';const model=interpret(fresh);commit(fresh,model);diagnostics.interpret=model.warnings.length?'Interpretato · '+model.warnings.length+' segnalazioni':'Interpretato';cacheStatus=storage.write(key,fresh)?'Salvata':'Non disponibile; fotografia in memoria';result='Riuscita'}
  catch(e){error=String(e.message||e);result='Fallita: '+error;if(diagnostics.interpret==='In validazione')diagnostics.interpret='Errore: '+error}
  finally{retryAt=error?Date.now()+syncPolicy.headMs:0;addAttempt({at:lastAttempt,mode:manual?'Manuale':'Automatica',result,sha:current?.sha.slice(0,8)||'—',stats:reader.stats()});busy=false;$('refresh').disabled=false;label(error?(current?'Ultima fotografia valida · aggiornamento non riuscito':'Nessuna fotografia disponibile · aggiornamento non riuscito'):'Aggiornato da GitHub',error)}
 };
 // Local-only polling: reopening a page does not restart the freshness window.
 // A stale opening reports a quota deferral once; later ticks respect the gate.
 function automatic(){if(!busy&&!document.hidden&&Date.now()>=nextAutomaticAt())return refresh()}
 $('refresh').disabled=false;
 if(dueAt()>Date.now())label('Cache recente · nessuna richiesta GitHub');
 else if(!document.hidden)refresh();
 setInterval(automatic,15000);
 document.addEventListener('visibilitychange',automatic);
}
