// Public-only summary of independently validated snapshots.
// Does not query GitHub, inspect private projects or infer updates for other projects.
const portfolioSnapshots=new Map();
let portfolioConfigured=[];
function registerPortfolioSnapshot(p,d,m){
 if(!p||p.privateLocal||p.accessClass&&p.accessClass!=='public'||!d||!m)return;
 if(!Number.isFinite(Date.parse(d.at))||!/^\w{40}$/.test(d.sha))return;
 const prev=portfolioSnapshots.get(p.id);
 if(!prev||Date.parse(d.at)>=Date.parse(prev.snapshot.at))portfolioSnapshots.set(p.id,{project:p,snapshot:d,model:m});
}
async function initializePublicPortfolio(configs){
 portfolioConfigured=configs.filter(p=>!p.privateLocal&&(!p.accessClass||p.accessClass==='public'));
 // Embedded snapshots are only an initial reference, never a claim of live freshness.
 await Promise.all(portfolioConfigured.map(async p=>{
  try{
   const snapshot=await localJSON(p.snapshot);
   const adapter=await adapters[p.adapter]();
   const model=validateModel(adapter.interpret(validateSnapshot(snapshot,p),p));
   registerPortfolioSnapshot(p,snapshot,model);
  }catch{/* Unavailable projects are reported as such, never silently counted as zero. */}
 }));
 if(typeof tab!=='undefined'&&tab==='Panoramica'&&!project?.privateLocal)renderPortfolio();
}
function renderPortfolio(){
 const rows=portfolioConfigured.map(p=>({p,entry:portfolioSnapshots.get(p.id)}));
 const complete=rows.filter(x=>x.entry).length;
 $('view').innerHTML='<div class="panel"><h2>Panoramica dei progetti pubblici</h2>'+
 '<p>Fotografie documentali verificate individualmente per identità e struttura. Una fotografia incorporata può essere storica: non equivale a sincronizzazione live. I progetti privati sono esclusi.</p>'+
 '<p class="muted">Copertura: '+complete+'/'+rows.length+' progetti pubblici con una fotografia valida. Nessun dato acquisito da repository diversi da quello selezionato durante questa consultazione.</p></div>'+
 '<div class="front-grid">'+rows.map(({p,entry})=>{
  const target='?project='+encodeURIComponent(p.id);
  if(!entry)return '<section class="panel"><h2>'+esc(p.name)+'</h2><p>Dati non determinabili: fotografia valida non disponibile.</p><a href="'+target+'">Apri progetto</a></section>';
  const f=frontProjectionOf(entry.model);
  const at=new Date(entry.snapshot.at).toLocaleString('it-IT');
  return '<section class="panel"><h2>'+esc(p.name)+'</h2>'+
   '<p class="muted">Fotografia '+esc(at)+' · SHA '+esc(entry.snapshot.sha.slice(0,12))+'</p>'+
   '<dl class="record-dimensions"><div><dt>Attività in corso documentate</dt><dd>'+f.active.length+'</dd></div>'+
   '<div><dt>Sospese/bloccate esplicite</dt><dd>'+f.blocked.length+'</dd></div>'+
   '<div><dt>Verifiche in corso</dt><dd>'+f.review.length+'</dd></div>'+
   '<div><dt>Priorità alte documentate</dt><dd>'+f.high.length+'</dd></div></dl>'+
   '<a href="'+target+'">Apri progetto e verifica aggiornamenti</a></section>';
 }).join('')+'</div>'+
 '<p class="muted">Non vengono sommate automaticamente le attività fra progetti: strutture e granularità possono differire. Nessun numero indica completamento, accettazione o rilascio.</p>';
}
