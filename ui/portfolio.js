// Only the selected project's mounted snapshot. Never load other repositories.
function renderPortfolio(){
 const all=[...records.values()].filter(r=>!r.referenceOnly&&frontActivity(r));
 const ms=all.filter(r=>r.type==='milestone'||(!r.type&&milestones.some(m=>m[0]===r.id)));
 const done=all.filter(r=>completed(r.id));
 const active=all.filter(r=>['active','review'].includes(frontStatus(r)));
 const parents=new Map();
 for(const [id,ids] of Object.entries(children))for(const child of ids)parents.set(child,id);
 const scopes=new Set();
 for(const r of active){
  let k=r.id;
  while(k&&!scopes.has(k)){scopes.add(k);k=parents.get(k)}
 }
 const row=r=>'<div class="item"><div><strong>'+esc(displayId(r.id))+'</strong> · '+esc(r.name)+
  (parents.has(r.id)?'<br><small>In '+esc(displayId(parents.get(r.id)))+'</small>':'')+
  (r.dimensions?.acceptance?.value==='accepted_with_reservations'?'<br>Accettata con riserve':'')+
  '</div>'+tag(r.state)+'</div>';
 const list=rows=>rows.map(row).join('')||'<p>Nessun elemento identificato nei dati disponibili.</p>';
 const closed=ms.filter(r=>done.includes(r));
 const future=ms.filter(r=>!scopes.has(r.id)&&/^(planned|pianificat[ao])$/i.test(r.status??r.state));
 const planned=all.filter(r=>!ms.includes(r)&&/^(planned|pianificat[ao]|da programmare)$/i.test(r.status??r.state)&&(scopes.has(parents.get(r.id))||future.some(m=>m.id===parents.get(r.id))));
 function links(items,kind,path){
  const rows=[];
  for(const item of items){
   if(!Number.isSafeInteger(item.number))continue;
   const tokens=String(item.title).match(/[\p{L}\d_]+(?:[.-][\p{L}\d_]+)*/gu)||[];
   const refs=[];
   for(const r of done){
    const id=displayId(r.id);
    const explicit=kind==='Issue'&&issueAssociations.some(a=>a.activity?.key===r.id&&a.provider?.provider==='github'&&a.provider.repository===project.repository&&a.provider.number===item.number);
    if(explicit||(/^[a-z]+\d/i.test(id)&&tokens.includes(id)))refs.push(esc(id)+(explicit?' · documentato':' · ID nel titolo, da verificare'));
   }
   if(refs.length)rows.push('<p><a href="'+esc(base+path+item.number)+'">'+kind+' #'+item.number+' · '+esc(item.title)+'</a><br>'+refs.join(', ')+'</p>');
  }
  return rows.join('');
 }
 const matches=project.privateLocal?'Non acquisiti nel pilota privato.':
  links(issues,'Issue','/issues/')+links(prs,'PR','/pull/')||'Nessun collegamento individuato. La copertura può essere parziale.';
 $('view').innerHTML='<h2>'+esc(project.name)+'</h2><div class="front-grid"><section class="panel"><h2>Milestone con lavori attivi</h2>'+
 list(ms.filter(r=>scopes.has(r.id)))+'<h3>In corso o in verifica</h3>'+list(active.filter(r=>!ms.includes(r)))+
 (future.length?'<h3>Milestone pianificate</h3>'+list(future):'')+
 (planned.length?'<h3>Attività pianificate</h3>'+list(planned):'')+
 '</section><section class="panel"><h2>Milestone concluse</h2>'+list(closed.slice(-1))+
 (closed.length>1?'<details><summary>Altre concluse ('+(closed.length-1)+')</summary>'+list(closed.slice(0,-1))+'</details>':'')+
 '<h3>Issue e PR aperte su lavori conclusi</h3>'+matches+
 '<p class="muted">Si considerano le associazioni Issue documentate e gli ID nei titoli. Un riferimento non riapre il lavoro.</p></section></div>';
}
