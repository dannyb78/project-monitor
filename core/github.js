// Public, unauthenticated, GET-only GitHub reader. Shared REST quota gate and per-project precautionary cooldown.
function createGitHubReader(p,onSource=()=>{},documentAcquirer=null){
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
 async function get(url,kind='json'){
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
  try{return await (kind==='json'?res.json():res.text())}catch{stats.failed++;throw Error('Risposta GitHub non leggibile')}
 }
 async function tracked(key,fn){onSource(key,'In acquisizione…');try{let v=await fn();onSource(key,'Acquisito');return v}catch(e){onSource(key,'Errore: '+e.message);throw e}}
 async function all(kind){let list=[];for(let page=1;page<=10;page++){let batch=await get(api+'/'+kind+'?state=open&per_page=100&page='+page);if(!Array.isArray(batch))throw Error('Risposta GitHub non valida');list.push(...batch);if(batch.length<100)return list}throw Error('Troppe pagine: aggiornamento incompleto')}
 async function acquire(){
  stats=blankStats();
  if(Date.now()<waitUntil())throw Error(waitReason());
  const headUrl=api+'/commits/'+encodeURIComponent(p.branch);
  const head=await tracked('head',()=>get(headUrl));if(!/^[a-f0-9]{40}$/.test(head.sha))throw Error('SHA branch non valido');
  const readPath=(path,key)=>{if(!/^[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*$/.test(path)||path.split('/').some(x=>x==='.'||x==='..'))throw Error('Percorso fonte non valido');return tracked(key,()=>get(raw+head.sha+'/'+path.split('/').map(encodeURIComponent).join('/'),'text'))};
  const getDocuments=documentAcquirer
   ?()=>documentAcquirer({sha:head.sha,project:p,read:path=>readPath(path,'doc:'+path)})
   :async()=>({docs:Object.fromEntries(await Promise.all(p.sources.map(async s=>[s.path,await readPath(s.path,s.id)])))});
  const requests=[getDocuments(),tracked('issues',()=>all('issues')),tracked('prs',()=>all('pulls'))];
  const outcomes=await Promise.allSettled(requests),rejected=outcomes.find(x=>x.status==='rejected');if(rejected)throw rejected.reason;
  const values=outcomes.map(x=>x.value),iss=values[1],pr=values[2];
  const head2=await tracked('check',()=>get(headUrl));if(head2.sha!==head.sha){onSource('check','Branch cambiato');throw Error('Branch cambiato durante l’acquisizione; riprovare')}
  if(globalGate()?.until<=Date.now()&&globalGate()?.streak){memoryGlobal=null;storage.write(storage.quotaKey,null)}
  return {sha:head.sha,message:head.commit?.message||'',at:new Date().toISOString(),...values[0],issues:iss.filter(x=>!x.pull_request).map(x=>({number:x.number,title:x.title})),prs:pr.map(x=>({number:x.number,title:x.title,draft:x.draft}))};
 }
 return {acquire,waitUntil,waitReason,stats:()=>({...stats,quota:stats.quota?{...stats.quota}:null})};
}
