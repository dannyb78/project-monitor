// Server-side only. No arbitrary URL or request method accepted.
export function createPrivateReader({repository,branch,sources,token,fetcher=globalThis.fetch}) {
 if(!/^[\w.-]+\/[\w.-]+$/.test(repository)||repository.split('/').some(x=>x==='.'||x==='..')||typeof branch!=='string'||!branch.trim()||typeof token!=='string'||!token.trim()||/[\r\n]/.test(token))throw Error('Configurazione privata non valida');
 const validPath=p=>typeof p==='string'&&/^[\w.-]+(?:\/[\w.-]+)*$/.test(p)&&!p.split('/').some(x=>x==='.'||x==='..');
 if(!Array.isArray(sources)||!sources.length||!sources.every(validPath))throw Error('Fonti non valide');
 let waitUntil=0;
 const allowed=new Set(sources),base='https://api.github.com/repos/'+repository.split('/').map(encodeURIComponent).join('/');
 const shaValid=s=>typeof s==='string'&&/^[a-f0-9]{40}$/.test(s);
 async function get(path,accept){
  if(Date.now()<waitUntil)throw Error('Attesa prudenziale GitHub');
  let r;
  try{r=await fetcher(base+path,{method:'GET',redirect:'error',cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(15000),headers:{Authorization:'Bearer '+token,Accept:accept,'X-GitHub-Api-Version':'2022-11-28'}})}
  catch(e){throw Error(e?.name==='TimeoutError'||e?.name==='AbortError'?'Timeout GitHub':'Errore trasporto GitHub')}
  const now=Date.now(), retry=r.headers.get('retry-after'), reset=r.headers.get('x-ratelimit-reset');
  const retryAt=retry===null?0:/^\d+$/.test(retry)?now+Number(retry)*1000:Date.parse(retry);
  if(r.headers.get('x-ratelimit-remaining')==='0')waitUntil=Math.max(waitUntil,now+60000,Number(reset)*1000||0,retryAt||0);
  else if(r.status===429||r.status===403)waitUntil=Math.max(waitUntil,now+300000,retryAt||0);
  if(!r.ok||r.redirected){const status=Number.isInteger(r.status)&&r.status>=100&&r.status<=599?r.status:0;const error=Error('GitHub HTTP '+status);
   error.accessDenied=status===401||status===404||(status===403&&retry===null&&r.headers.get('x-ratelimit-remaining')!=='0');
   throw error}
  try{return accept==='application/vnd.github.raw+json'?await r.text():await r.json()}catch{throw Error('Risposta GitHub non leggibile')}
 }
 async function list(kind){
  const result=[],seen=new Set();
  for(let page=1;page<=100;page++){
   const rows=await get('/'+kind+'?state=open&per_page=100&page='+page,'application/vnd.github+json');
   if(!Array.isArray(rows)||rows.length>100)throw Error('Lista GitHub non valida');
   for(const row of rows){
    if(!Number.isSafeInteger(row?.number)||row.number<1||typeof row.title!=='string'||seen.has(row.number))throw Error('Lista GitHub incoerente');
    seen.add(row.number);
    if(kind==='issues'&&row.pull_request)continue;
    if(kind==='pulls'&&typeof row.draft!=='boolean')throw Error('PR non valida');
    result.push(kind==='pulls'?{number:row.number,title:row.title,draft:row.draft}:{number:row.number,title:row.title});
   }
   if(rows.length<100)return result;
  }
  throw Error('Limite paginazione GitHub raggiunto');
 }
 return Object.freeze({
  issues:()=>list('issues'),
  prs:()=>list('pulls'),
  async head(){const d=await get('/commits/'+encodeURIComponent(branch),'application/vnd.github+json');if(!shaValid(d?.sha))throw Error('SHA non valido');return {sha:d.sha}},
  async document(path,sha){if(!allowed.has(path)||!shaValid(sha))throw Error('Fonte o revisione non autorizzata');return get('/contents/'+path.split('/').map(encodeURIComponent).join('/')+'?ref='+sha,'application/vnd.github.raw+json')}
 });
}
