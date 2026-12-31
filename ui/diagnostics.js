// Structured diagnostics are a display layer; original diagnostics and warning
// strings remain intact for traceability and compatibility.
function diagnosticSeverity(d){
 const s=String(d?.severity??'').toLowerCase();
 if(['critical','fatal','error'].includes(s))return 'error';
 if(['warning','warn'].includes(s))return 'warning';
 if(['info','information'].includes(s))return 'info';
 return 'limit';
}
function renderDiagnosticPanel(diagnostics=[],snapshot=null,error=''){
 const root=document.getElementById('diagOverview');
 if(!root)return;
 const records=(Array.isArray(diagnostics)?diagnostics:[]).map(d=>typeof d==='string'?
  {code:'Segnalazione',message:d,severity:'warning'}:d).filter(Boolean);
 if(error)records.unshift({code:'SYNC_FAILED',message:String(error),severity:'error'});
 const counts={error:0,warning:0,info:0,limit:0};
 for(const d of records)counts[diagnosticSeverity(d)]++;
 const at=snapshot?.at;
 const identity=snapshot?.sha?esc(snapshot.sha.slice(0,12)):'Non disponibile';
 const age=at&&Number.isFinite(Date.parse(at))?new Date(at).toLocaleString('it-IT'):'Non disponibile';
 const f=snapshot?.freshness;
 const date=x=>x&&Number.isFinite(Date.parse(x))?new Date(x).toLocaleString('it-IT'):'Non disponibile';
 const mode=error?(snapshot?'Ultima fotografia valida preservata':'Nessuna fotografia valida'):'Fotografia corrente disponibile';
 const summary=records.length?counts.error+' errori · '+counts.warning+' avvisi · '+counts.info+' informazioni · '+counts.limit+' limiti':'Nessuna segnalazione diagnostica del modello';
 root.innerHTML='<div class="diag-overview-head"><strong>'+esc(mode)+'</strong><span>'+esc(summary)+'</span></div>'+
  '<p class="muted">Revisione '+identity+' · fotografia '+esc(age)+'</p>'+
  '<details><summary>Provenienza, freschezza e dettagli diagnostici</summary>'+
  '<dl class="record-dimensions"><div><dt>SHA verificato</dt><dd>'+identity+'</dd></div>'+
  '<div><dt>Documenti acquisiti</dt><dd>'+esc(date(f?.documentsAt??at))+'</dd></div>'+
  '<div><dt>Issue rilevate</dt><dd>'+esc(date(f?.issuesAt))+'</dd></div>'+
  '<div><dt>PR rilevate</dt><dd>'+esc(date(f?.prsAt))+'</dd></div></dl>'+
  (!records.length?'<p>Nessun dettaglio da mostrare.</p>':'<ol class="diagnostic-list">'+records.slice(0,80).map(d=>{
   const severity=diagnosticSeverity(d),code=String(d.code??'LIMIT_UNKNOWN');
   const path=d.path?String(d.path)+(d.line?':'+d.line:''):'Fonte non indicata';
   const message=d.message??d.detail??d.text??'Consultare il codice della diagnostica';
   return '<li><span class="diag-severity '+esc(severity)+'">'+esc(({error:'Errore',warning:'Avviso',info:'Info',limit:'Limite'})[severity])+'</span> <strong>'+esc(code)+'</strong> · '+esc(message)+' <small>'+esc(path)+'</small></li>'
  }).join('')+'</ol>')+'</details>';
}
