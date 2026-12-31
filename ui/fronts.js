// D43: presentation-only projection over the active project's common model.
// This deliberately does not interpret narrative documents or fetch other projects.
function frontStatus(r){
 const s=String(r.status??r.state??'').toLowerCase().replace(/\s+/g,'_');
 if(['in_progress','in_corso'].includes(s))return 'active';
 if(['blocked','bloccata','bloccato'].includes(s))return 'blocked';
 if(['suspended','sospesa','sospeso','deferred','rinviata','rinviato'].includes(s))return 'suspended';
 if(['in_review','in_verifica'].includes(s))return 'review';
 return '';
}
function frontActivity(r){
 const t=String(r.type??'').toLowerCase();
 return ['task','milestone','project','workstream','attività','milestone'].includes(t) ||
  (!r.type && !String(r.id).startsWith('#') && !/^D\d+/.test(r.id));
}
function frontPriority(r){
 const value=r.dimensions?.priority?.value;
 return ['very_high','high','medium','low','very_low'].includes(value)?value:null;
}
function frontProjectionOf(source){
 const all=[...source.records.values()].filter(r=>!r.referenceOnly);
 const activities=all.filter(frontActivity);
 const direct=activities.filter(r=>!['milestone','project','workstream'].includes(String(r.type??'').toLowerCase()) ||
  !(source.children[r.id]||[]).some(id=>frontStatus(source.records.get(id)||{})==='active'));
 const active=direct.filter(r=>frontStatus(r)==='active');
 const blocked=activities.filter(r=>frontStatus(r)==='blocked'||frontStatus(r)==='suspended');
 const review=activities.filter(r=>frontStatus(r)==='review');
 const pending=all.filter(r=>r.type==='decision'&&['pending','in_progress'].includes(String(r.status??'').toLowerCase()) ||
  ['pending'].includes(r.dimensions?.authorization?.value));
 const high=activities.filter(r=>['very_high','high'].includes(frontPriority(r)));
 return {active,blocked,review,pending,high,all};
}
function frontProjection(){return frontProjectionOf({records,children})}
function frontItem(r,extra=''){
 const source=r.url?'<a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">Fonte documentale</a>':'Fonte non disponibile';
 const dim=r.dimensions||{};
 const parts=[
  dim.acceptance?.value?'Accettazione: '+(dimensionValues[dim.acceptance.value]??dim.acceptance.value):null,
  dim.authorization?.value?'Autorizzazione: '+(dimensionValues[dim.authorization.value]??dim.authorization.value):null,
  dim.delivery?.value?'Distribuzione: '+(dimensionValues[dim.delivery.value]??dim.delivery.value):null,
 ].filter(Boolean);
 return '<li class="front-item"><div><strong>'+esc(displayId(r.id))+'</strong> · '+esc(r.name)+'</div><small>'+esc(r.state??r.status??'Non determinabile')+
 (extra?' · '+esc(extra):'')+'</small>'+(parts.length?'<div class="front-dim">'+esc(parts.join(' · '))+'</div>':'')+
 '<div>'+source+'</div></li>';
}
function frontSection(title,items,description,emptyText){
 return '<section class="panel front-section"><h2>'+esc(title)+' <span class="front-count">'+items.length+'</span></h2><p class="muted">'+esc(description)+'</p>'+
 (items.length?'<ul class="front-list">'+items.slice(0,80).map(r=>frontItem(r)).join('')+'</ul>'+
 (items.length>80?'<p class="muted">Mostrati i primi 80 record.</p>':''):
 '<p class="muted">'+esc(emptyText)+'</p>')+'</section>';
}
function frontAlerts(){
 const data=modelDiagnostics.length?modelDiagnostics:warnings.map(w=>({severity:'warning',code:'LEGACY_WARNING',message:w}));
 const actionable=data.filter(d=>['error','critical','warning','warn'].includes(String(d.severity??'').toLowerCase()));
 return '<section class="panel front-section"><h2>Criticità diagnostiche <span class="front-count">'+actionable.length+'</span></h2>'+
 '<p class="muted">Segnalazioni del modello, non nuovi impedimenti attribuiti alle attività. Consultare la diagnostica per la provenienza completa.</p>'+
 (actionable.length?'<ul class="front-list">'+actionable.slice(0,20).map(d=>
  '<li class="front-item"><strong>'+esc(d.code??'Segnalazione')+'</strong> · '+esc(d.message??d.detail??'Consultare la diagnostica')+
  '<small>'+esc(d.path??'Fonte non indicata')+(d.line?':'+esc(d.line):'')+'</small></li>').join('')+'</ul>':
  '<p class="muted">Nessun errore o avviso identificato nel modello corrente.</p>')+
 '<p><a href="#diagOverview">Provenienza e freschezza della fotografia</a></p></section>';
}
function renderFronts(){
 const f=frontProjection(),missing=!f.all.length;
 const stamp=snapshot?.at?new Date(snapshot.at).toLocaleString('it-IT'):'Non disponibile';
 const rev=snapshot?.sha?snapshot.sha.slice(0,12):'Non disponibile';
 $('view').innerHTML='<div class="front-intro panel"><h2>Fronti aperti · '+esc(project?.name??'Progetto')+'</h2>'+
 '<p>Situazioni esplicitamente rappresentate nel modello del progetto selezionato. Questa vista non dipende dai filtri del grafo. I conteggi non misurano il lavoro residuo e non sono una percentuale di avanzamento.</p>'+
 '<p class="muted">Fotografia: '+esc(stamp)+' · revisione '+esc(rev)+
 '. Progetti non caricati e dati non acquisiti non rientrano nel riepilogo.</p></div>'+
 (missing?'<div class="panel">Dati non determinabili: nessun modello valido acquisito.</div>':
 '<div class="front-grid">'+
 frontSection('Attività in corso',f.active,'Stato in corso documentato. Un padre attivo non è ricontato quando contiene attività dirette in corso.','Nessuna attività in corso identificata nei dati acquisiti.')+
 frontSection('Sospese o bloccate',f.blocked,'Solo stati espliciti; un prerequisito non prova da solo un impedimento.','Nessuna sospensione o blocco esplicito rilevato.')+
 frontSection('Decisioni, verifiche e autorizzazioni', [...new Map([...f.pending,...f.review].map(r=>[r.id,r])).values()], 'Solo valori pending / in_review presenti nei record. Non sottoposto non equivale a decisione pendente.','Nessuna pendenza esplicita identificata; i dati mancanti restano non determinabili.')+
 frontSection('Priorità alte documentate',f.high,'Solo priorità high e very_high del modello; nessuna priorità dedotta da Issue o PR.','Nessuna priorità alta determinabile nel modello corrente.')+
 frontAlerts()+'</div>')+
 '<p class="muted">Riepilogo limitato al progetto aperto. Una panoramica multiprogetto richiede fotografie validate individualmente e una copertura dichiarata; non è simulata tramite dati di altre sessioni.</p>';
}
