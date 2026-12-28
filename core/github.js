// Public, unauthenticated, GET-only GitHub reader. One shared rate-limit gate.
function createGitHubReader(p,onSource=()=>{}){
 const api='https://api.github.com/repos/'+p.repository;
 const raw='https://raw.githubusercontent.com/'+p.repository+'/';
 let retryAt=0;
 function waitUntil(){return Math.max(retryAt,Number(storage.read(storage.quotaKey,0))||0)}
 async function get(url,kind='json'){
  const res=await fetch(url,{method:'GET',cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(15000),headers:kind==='json'?{Accept:'application/vnd.github+json'}:{}});
  if(!res.ok){
   if(res.status===403||res.status===429){
    retryAt=Math.max(waitUntil(),Number(res.headers?.get('x-ratelimit-reset')||0)*1000,Date.now()+Math.max(Number(res.headers?.get('retry-after')||0)*1000,300000));
    storage.write(storage.quotaKey,retryAt);
   }throw Error('GitHub HTTP '+res.status);
  }return kind==='json'?res.json():res.text();
 }
 async function tracked(key,fn){onSource(key,'In acquisizione…');try{let v=await fn();onSource(key,'Acquisito');return v}catch(e){onSource(key,'Errore: '+e.message);throw e}}
 async function all(kind){let list=[];for(let page=1;page<=10;page++){let batch=await get(api+'/'+kind+'?state=open&per_page=100&page='+page);if(!Array.isArray(batch))throw Error('Risposta GitHub non valida');list.push(...batch);if(batch.length<100)return list}throw Error('Troppe pagine: aggiornamento incompleto')}
 async function acquire(){
  if(Date.now()<waitUntil())throw Error('Attesa limite GitHub');
  const headUrl=api+'/commits/'+encodeURIComponent(p.branch);
  const head=await tracked('head',()=>get(headUrl));if(!/^[a-f0-9]{40}$/.test(head.sha))throw Error('SHA branch non valido');
  const requests=[...p.sources.map(s=>tracked(s.id,()=>get(raw+head.sha+'/'+s.path.split('/').map(encodeURIComponent).join('/'),'text'))),tracked('issues',()=>all('issues')),tracked('prs',()=>all('pulls'))];
  const outcomes=await Promise.allSettled(requests),rejected=outcomes.find(x=>x.status==='rejected');if(rejected)throw rejected.reason;
  const values=outcomes.map(x=>x.value),iss=values[p.sources.length],pr=values[p.sources.length+1];
  const head2=await tracked('check',()=>get(headUrl));if(head2.sha!==head.sha){onSource('check','Branch cambiato');throw Error('Branch cambiato durante l’acquisizione; riprovare')}
  return {sha:head.sha,message:head.commit?.message||'',at:new Date().toISOString(),docs:Object.fromEntries(p.sources.map((s,i)=>[s.path,values[i]])),issues:iss.filter(x=>!x.pull_request).map(x=>({number:x.number,title:x.title})),prs:pr.map(x=>({number:x.number,title:x.title,draft:x.draft}))};
 }
 return {acquire,waitUntil};
}
