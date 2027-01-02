(async()=>{
// D58: external unauthenticated probes against a synthetic-only protected preview.
const base=process.env.PM_D58_PREVIEW;
if(!base||!/^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(base))throw Error('Explicit Vercel preview required');
const probes=[
 ['GET','/'],
 ['GET','/remote.html'],
 ['GET','/core/remote-ui.js'],
 ['GET','/projects/project-monitor.snapshot.json'],
 ['GET','/api/remote?op=projects'],
 ['POST','/api/remote?op=refresh&id=home-assistant']
];
for(const [method,path] of probes){
 let r;
 try{
  r=await fetch(base+path,{method,redirect:'manual',cache:'no-store',signal:AbortSignal.timeout(12000),headers:method==='POST'?{'Origin':base,'X-PM-Remote':'refresh'}:{}});
 }catch{throw Error('D58 anonymous probe unavailable: '+method+' '+path)}
 const target=r.headers.get('location')||'';
 const redirected=[301,302,303,307,308].includes(r.status)&&(/vercel\.com|\/_vercel\/|\/sso|\/login/i.test(target));
 const denied=[401,403].includes(r.status)||redirected;
 if(!denied)throw Error('D58 anonymous protection NOT VERIFIED: '+method+' '+path+' returned HTTP '+r.status);
 console.log('PASS D58 anonymous gate: '+method+' '+path+' HTTP '+r.status);
}
console.log('PASS D58 anonymous protection: all synthetic-preview surfaces denied');

})().catch(error=>{console.error(error);process.exitCode=1;});
