import {readStatic} from './static.mjs';
import http from 'node:http';
import { realpath, stat } from 'node:fs/promises';
import { relative, isAbsolute, sep } from 'node:path';
export async function createLocalServer({publicRoot,privateRoot,port=8765,projects=[],serveStatic=false,session=null}) {
 const pub=await realpath(publicRoot), priv=await realpath(privateRoot);
 const inside=(a,b)=>{const r=relative(a,b);return r===''||(!isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+sep))};
 if(inside(pub,priv)||inside(priv,pub)||!(await stat(pub)).isDirectory()||!(await stat(priv)).isDirectory())throw Error('Directory non isolate');
 const registry=new Map();
 for(const p of projects){
  if(!/^[a-z0-9][a-z0-9-]*$/.test(p.id)||registry.has(p.id)||typeof p.load!=='function'||typeof p.refresh!=='function')throw Error('Progetto locale non valido');
  registry.set(p.id,{load:p.load,refresh:p.refresh,metadata:p.metadata??{id:p.id}});
 }
 const server=http.createServer(async(req,res)=>{
  const send=(status,body,extra={})=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'",...extra});res.end(JSON.stringify(body))};
  const host=`127.0.0.1:${server.address().port}`, origin=`http://${host}`;
  if(req.headers.host!==host|| (req.headers.origin!==undefined&&req.headers.origin!==origin)||['cross-site','same-site'].includes(req.headers['sec-fetch-site']))return send(403,{error:'Accesso negato'});
  try{
   if(req.method==='GET'&&req.url==='/api/health')return send(200,{status:'ok',privateMode:!!session});
   if(req.url==='/api/session'&&req.method==='POST'){
    if(!session||req.headers.origin!==origin||req.headers['x-pm-local']!=='session'||req.headers['content-type']!=='text/plain'||req.headers['transfer-encoding']||Number(req.headers['content-length'])!==64)return send(403,{error:'Accesso negato'});
    let code='';for await(const chunk of req){code+=chunk.toString('utf8');if(code.length>64)return send(403,{error:'Accesso negato'})}
    const value=session.exchange(code);if(!value)return send(403,{error:'Accesso negato'});
    return send(200,{status:'ok'},{'Set-Cookie':'pm_session='+value+'; HttpOnly; SameSite=Strict; Path=/api'});
   }
   let valid=()=>false;
   if(req.url==='/api/projects'||req.url.startsWith('/api/projects/')){
    const cookies=(req.headers.cookie||'').split(';').map(x=>x.trim()).filter(x=>x.startsWith('pm_session='));
    valid=()=>cookies.length===1&&session?.valid(cookies[0].slice(11));
    if(!valid())return send(403,{error:'Accesso negato'});
   }
   if(req.method==='GET'&&req.url==='/api/projects'&&registry.size)return send(200,{projects:[...registry.values()].map(p=>p.metadata)});
   const match=/^\/api\/projects\/([a-z0-9][a-z0-9-]*)\/(snapshot|refresh)$/.exec(req.url);
   const p=match&&registry.get(match[1]);
   if(p&&match[2]==='snapshot'&&req.method==='GET'){const snapshot=await p.load();
    if(!valid())return send(403,{error:'Accesso negato'});
    return send(snapshot?200:404,{snapshot})}
   if(p&&match[2]==='refresh'&&req.method==='POST'){
    if(req.headers.origin!==origin||req.headers['x-pm-local']!=='refresh')return send(403,{error:'Accesso negato'});
    if(req.headers['transfer-encoding']||Number(req.headers['content-length']||0)!==0)return send(400,{error:'Corpo non consentito'});
    const result=await p.refresh();
    if(result.denied)session?.revoke();
    if(!valid())return send(403,{error:'Accesso negato'});
    return send(result.updated?200:result.deferred?429:503,{snapshot:result.snapshot,updated:result.updated,deferred:!!result.deferred});
   }
   if(serveStatic&&req.method==='GET'){
    const asset=await readStatic(pub,req.url);
    if(session&&asset?.type.startsWith("text/html")){
     asset.body=asset.body.toString().replace('<!-- local-session -->','<script src="core/private-ui.js" defer></script>');
    }
    if(asset){res.writeHead(200,{'Content-Type':asset.type,'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; style-src-attr 'unsafe-inline'; connect-src 'self' https://api.github.com https://raw.githubusercontent.com; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"});return res.end(asset.body)}
   }
   if(req.method!=='GET')return send(405,{error:'Metodo non consentito'});
   return send(404,{error:'Risorsa non disponibile'});
  }catch{return send(503,{error:'Operazione locale non riuscita'})}
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve)});server.once('close',()=>session?.revoke());return server;
}
