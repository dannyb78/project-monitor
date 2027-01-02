// Freshness policy (milliseconds). Opening/cache scheduling and inter-tab locking
// are deliberately separate from this acquisition transaction.
const syncPolicy=Object.freeze({headMs:300000,issuesMs:900000,prsMs:900000});
function acquisitionConfig(p){return JSON.stringify([1,p.id,p.repository,p.branch,p.adapter,p.sources,p.pmds??null,p.pmds02??null,...(p.adapter==='chords-viewer'&&p.cvGovernance===true?['cv-governance-v1']:[])])}
function acquisitionFresh(at,maxAge,now=Date.now()){const age=now-Date.parse(at);return Number.isFinite(age)&&age>=0&&age<maxAge}
// Public, unauthenticated, GET-only GitHub reader. Shared REST quota gate and per-project precautionary cooldown.
function createGitHubReader(p,onSource=()=>{},documentAcquirer=null){
 if(p.pmds02&&(p.privateLocal||[p.accessClass,p.pmds02.accessClass].some(x=>x!==undefined&&x!=='public')||!documentAcquirer))throw Error('ACCESS_UNCERTAIN');
 const api='https://api.github.com/repos/'+p.repository;
 const raw='https://raw.githubusercontent.com/'+p.repository+'/';
 const localKey=storage.key(p)+':github-retry';
 const blankStats=()=>({rest:0,raw:0,failed:0,quota:null});
 let stats=blankStats(),memoryGlobal=null,memoryLocal=null;
 function gateValue(v){if(typeof v==='number'&&Number.isFinite(v))return {until:v,reason:'Attesa prudenziale GitHub (precedente)',streak:0};return v&&Number.isFinite(v.until)&&typeof v.reason==='string'?v:null}
 function latest(a,b){return !a||b?.until>a.until?b:a}
 function globalGate(){return latest(memoryGlobal,gateValue(storage.read(storage.quotaKey)))}
 function localGate(){return latest(memoryLocal,gateValue(storage.read(localKey)))}
 function currentGate(){return latest(globalGate(),localGate())}
 function waitUntil(){return currentGate()?.until??0}
 function waitReason(){return currentGate()?.reason??'Attesa GitHub'}
 function header(res,name){return res.headers?.get(name)??null}
 function numberHeader(res,name){const s=header(res,name);if(s===null||!/^\d+$/.test(s.trim()))return null;const n=Number(s);return Number.isSafeInteger(n)?n:null}
 function retryTime(res,now){const s=header(res,'retry-after');if(s===null)return null;if(/^\d+$/.test(s.trim())){const t=now+Number(s)*1000;return Number.isFinite(t)?t:null}const t=Date.parse(s);return Number.isFinite(t)?t:null}
 function quotaHeaders(res){return {limit:numberHeader(res,'x-ratelimit-limit'),remaining:numberHeader(res,'x-ratelimit-remaining'),used:numberHeader(res,'x-ratelimit-used'),reset:numberHeader(res,'x-ratelimit-reset'),resource:header(res,'x-ratelimit-resource'),at:Date.now()}}
 function setGate(shared,until,reason,streak=0){
  const before=shared?globalGate():localGate();
  const next=latest(before,{until,reason,streak});
  if(shared)memoryGlobal=next;else memoryLocal=next;
  storage.write(shared?storage.quotaKey:localKey,next);
 }
 function primaryGate(q,reason,now,retry=null){setGate(true,Math.max(q.reset!==null&&q.reset*1000>now?q.reset*1000:now+60000,retry??0),reason)}
 let ownsAcquisition=()=>true;
 async function get(url,kind='json'){
  if(!ownsAcquisition())throw Error('Coordinamento acquisizione perso; riprovare');
  const rest=url.startsWith(api+'/'),now=Date.now();
  if(now<waitUntil())throw Error(waitReason());
  stats[rest?'rest':'raw']++;
  let res;
  try{res=await fetch(url,{method:'GET',cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(15000),headers:kind==='json'?{Accept:'application/vnd.github+json'}:{}})}
  catch(e){stats.failed++;throw Error(e.name==='TimeoutError'||e.name==='AbortError'?'Timeout acquisizione GitHub':'Errore di rete o CORS GitHub')}
  const q=rest?quotaHeaders(res):null;
  if(q&&[q.limit,q.remaining,q.used,q.reset].some(v=>v!==null))stats.quota=q;
  if(!res.ok){
   stats.failed++;
   let detail='',reason='';
   const at=Date.now(),retry=retryTime(res,at);
   if(res.status===403||res.status===429){
    if(rest){try{const body=await res.json();detail=typeof body?.message==='string'?body.message:''}catch{}}
    if(rest&&q.remaining===0){reason='Quota primaria REST esaurita';primaryGate(q,reason,at,retry)}
    else if(rest&&/secondary rate limit|abuse detection/i.test(detail)){
     reason='Limite secondario REST';const streak=Math.min((globalGate()?.streak||0)+1,6);
     setGate(true,Math.max(at+60000*2**(streak-1),retry??0),reason,streak);
    }else if(rest&&(res.status===429||retry!==null)){
     reason='Limitazione REST non classificata';const streak=Math.min((globalGate()?.streak||0)+1,6);
     setGate(true,Math.max(at+60000*2**(streak-1),retry??0),reason,streak);
    }else{
     reason=rest&&/forbidden|access denied|resource not accessible/i.test(detail)?'Accesso negato REST':(!rest&&res.status===429?'Limitazione Raw non classificata':(rest?'REST':'Raw')+' · causa non determinata');
     // No evidence of exhausted REST quota: only this project's cooldown.
     setGate(false,Math.max(at+300000,retry??0),reason);
    }
   }
   const error=Error('GitHub HTTP '+res.status+(reason?' · '+reason:''));
   error.status=res.status;throw error;
  }
  if(rest&&q.remaining===0)primaryGate(q,'Quota primaria REST esaurita',Date.now());
  try{if(kind==='text'&&p.pmds02){
    const bytes=await res.arrayBuffer();
    if(bytes.byteLength>2097152)throw Error('CAPABILITY_LIMIT');
    return new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes);
   }
   return await (kind==='json'?res.json():res.text())}catch{stats.failed++;throw Error('Risposta GitHub non leggibile')}
 }
 async function tracked(key,fn){onSource(key,'In acquisizione…');try{let v=await fn();onSource(key,'Acquisito');return v}catch(e){onSource(key,'Errore: '+e.message);throw e}}
 async function all(kind){let list=[];for(let page=1;page<=10;page++){let batch=await get(api+'/'+kind+'?state=open&per_page=100&page='+page);if(!Array.isArray(batch))throw Error('Risposta GitHub non valida');list.push(...batch);if(batch.length<100)return list}throw Error('Troppe pagine: aggiornamento incompleto')}
 async function acquire(previous=null,{forceLists=false,owns=()=>true}={}){
  ownsAcquisition=owns;stats=blankStats();
  if(Date.now()<waitUntil())throw Error(waitReason());
  const headUrl=api+'/commits/'+encodeURIComponent(p.branch);
  const head=await tracked('head',()=>get(headUrl));if(!/^[a-f0-9]{40}$/.test(head.sha))throw Error('SHA branch non valido');
  const config=acquisitionConfig(p),stamp=()=>new Date(Date.now()).toISOString();
  let headAt=stamp();
  // Only an already validated snapshot from startSync may be supplied. A legacy
  // snapshot lacks acquisition metadata and is deliberately refreshed once.
  const prior=previous?.freshness?.config===config&&Date.parse(previous.at)<=Date.now()?previous:null;
  const reuseDocs=Boolean(prior&&prior.sha===head.sha);
  const readPath=(path,key)=>{if(!/^[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*$/.test(path)||path.split('/').some(x=>x==='.'||x==='..'))throw Error('Percorso fonte non valido');return tracked(key,()=>get(raw+head.sha+'/'+path.split('/').map(encodeURIComponent).join('/'),'text'))};
  let tree;
  async function readVerified(path){
   // Pin metadata to the commit tree before any Raw content request.
   if(!tree){
    const id=head.commit?.tree?.sha;
    if(!/^[a-f0-9]{40}$/.test(id))throw Error('REVISION_INCONSISTENT');
    const listing=await get(api+'/git/trees/'+id+'?recursive=1');
    if(listing.sha!==id||listing.truncated!==false||!Array.isArray(listing.tree))throw Error('CAPABILITY_LIMIT');
    tree=new Map(listing.tree.map(x=>[x.path,x]));
   }
   const entry=tree.get(path);
   if(!entry)throw Error('REQUIRED_SOURCE_UNAVAILABLE');
   if(entry.type!=='blob'||!['100644','100755'].includes(entry.mode))throw Error('PATH_INVALID');
   if(!Number.isSafeInteger(entry.size)||entry.size<0||entry.size>2097152)throw Error('CAPABILITY_LIMIT');
   const content=await readPath(path,'doc:'+path);
   return {kind:'blob',revision:head.sha,sizeBytes:entry.size,content};
  }
  async function getDocuments(){
   if(reuseDocs){
    for(const path of Object.keys(prior.docs))onSource(documentAcquirer?'doc:'+path:p.sources.find(s=>s.path===path)?.id??path,'Riutilizzato · stesso SHA');
    for(const [path,r] of Object.entries(prior.sourceResults??{}))if(r.status==='missing')onSource('doc:'+path,'Assente nella revisione · cache');
    const {docs,identity,sourceResults}=prior;
    return {data:{docs,...(identity?{identity}:{}),...(sourceResults?{sourceResults}:{})},at:prior.freshness.documentsAt};
   }
   const data=documentAcquirer
    ?await documentAcquirer({sha:head.sha,project:p,read:p.pmds02?readVerified:path=>readPath(path,'doc:'+path)})
    :{docs:Object.fromEntries(await Promise.all(p.sources.map(async s=>[s.path,await readPath(s.path,s.id)])))};
   return {data,at:stamp()};
  }
  async function getList(kind){
   const atKey=kind+'At',key=kind==='prs'?'prs':'issues';
   if(!forceLists&&prior&&acquisitionFresh(prior.freshness[atKey],syncPolicy[kind+'Ms'])){
    onSource(key,'Riutilizzato · non scaduto');return {data:prior[key],at:prior.freshness[atKey]};
   }
   const list=await tracked(key,()=>all(kind==='prs'?'pulls':'issues'));
   return {data:kind==='prs'?list.map(x=>({number:x.number,title:x.title,draft:x.draft})):list.filter(x=>!x.pull_request).map(x=>({number:x.number,title:x.title})),at:stamp()};
  }
  const outcomes=await Promise.allSettled([getDocuments(),getList('issues'),getList('prs')]),rejected=outcomes.find(x=>x.status==='rejected');if(rejected)throw rejected.reason;
  const [documents,iss,pr]=outcomes.map(x=>x.value);
  if(!reuseDocs){
   const head2=await tracked('check',()=>get(headUrl));if(head2.sha!==head.sha){onSource('check','Branch cambiato');throw Error('Branch cambiato durante l’acquisizione; riprovare')}
   headAt=stamp();
  }else onSource('check','Non necessario · documenti già validati allo SHA');

  if(globalGate()?.until<=Date.now()&&globalGate()?.streak){memoryGlobal=null;storage.write(storage.quotaKey,null)}
  return {sha:head.sha,message:head.commit?.message||'',at:stamp(),...documents.data,issues:iss.data,prs:pr.data,
   freshness:{config,headAt,documentsAt:documents.at,issuesAt:iss.at,prsAt:pr.at}};
 }
 return {acquire,waitUntil,waitReason,stats:()=>({...stats,quota:stats.quota?{...stats.quota}:null})};
}
