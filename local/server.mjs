import http from 'node:http';
import { realpath, stat } from 'node:fs/promises';
import { relative, isAbsolute, sep } from 'node:path';
export async function createLocalServer({publicRoot,privateRoot,port=8765}) {
 const pub=await realpath(publicRoot), priv=await realpath(privateRoot);
 const inside=(a,b)=>{const r=relative(a,b);return r===''||(!isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+sep))};
 if(inside(pub,priv)||inside(priv,pub)||!(await stat(pub)).isDirectory()||!(await stat(priv)).isDirectory())throw Error('Directory non isolate');
 const server=http.createServer((req,res)=>{
  const send=(status,body)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'"});res.end(JSON.stringify(body))};
  const host=`127.0.0.1:${server.address().port}`, origin=`http://${host}`;
  if(req.headers.host!==host|| (req.headers.origin!==undefined&&req.headers.origin!==origin)||['cross-site','same-site'].includes(req.headers['sec-fetch-site']))return send(403,{error:'Accesso negato'});
  if(req.method!=='GET')return send(405,{error:'Metodo non consentito'});
  if(req.url!=='/api/health')return send(404,{error:'Risorsa non disponibile'});
  return send(200,{status:'ok'});
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve)});return server;
}
