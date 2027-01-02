import {remoteRequest} from '../remote/handler.mjs';
export const config={maxDuration:60};
// Requires Vercel Authentication on every deployment and domain.
export default async function handler(req,res){
 const r=await remoteRequest({method:req.method,url:req.url,headers:req.headers,env:process.env});
 res.writeHead(r.status,{'Content-Type':'application/json; charset=utf-8',...r.headers});
 res.end(JSON.stringify(r.body));
}
