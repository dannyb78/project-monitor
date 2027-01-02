(async()=>{
// D58: external unauthenticated probes against a synthetic-only protected preview.
const base=process.env.PM_D58_PREVIEW;
if(!base||!/^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(base))throw Error('Explicit Vercel preview required');
const hosts=[base, 'https://project-monitor-git-pm0209-d58-online-private-dannyb78.vercel.app', 'https://project-monitor-ivmjg7cdq-dannyb78.vercel.app', 'https://project-monitor-bpd8ehiif-dannyb78.vercel.app'];
const probes=[
 ['GET','/'],
 ['GET','/remote.html'],
 ['GET','/core/remote-ui.js'],
 ['GET','/projects/project-monitor.snapshot.json'],
 ['GET','/api/remote?op=projects'],
 ['POST','/api/remote?op=refresh&id=home-assistant']
];
for(const origin of hosts){
for(const [method,path] of probes){
 let r;
 try{
  r=await fetch(origin+path,{method,redirect:'manual',cache:'no-store',signal:AbortSignal.timeout(12000),headers:method==='POST'?{'Origin':origin,'X-PM-Remote':'refresh'}:{}});
 }catch{throw Error('D58 anonymous probe unavailable: '+method+' '+path)}
 const target=r.headers.get('location')||'';
 const redirected=[301,302,303,307,308].includes(r.status)&&(/vercel\.com|\/_vercel\/|\/sso|\/login/i.test(target));
 const denied=[401,403].includes(r.status)||redirected;
 if(!denied)throw Error('D58 anonymous protection NOT VERIFIED: '+method+' '+path+' returned HTTP '+r.status);
 console.log('PASS D58 anonymous gate: '+new URL(origin).hostname+' '+method+' '+path+' HTTP '+r.status);
}
}
console.log('PASS D58 anonymous protection: all candidate, alias, previous and synthetic-preview surfaces denied');

})().catch(error=>{console.error(error);process.exitCode=1;});
