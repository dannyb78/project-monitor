import {randomBytes,timingSafeEqual} from 'node:crypto';
const secret=()=>randomBytes(32).toString('hex');
const equal=(a,b)=>typeof a==='string'&&typeof b==='string'&&/^[a-f0-9]{64}$/.test(a)&&timingSafeEqual(Buffer.from(a,'hex'),Buffer.from(b,'hex'));
export function createLocalSession({now=Date.now,codeLifetime=300000,sessionLifetime=28800000}={}){
 let code=secret(),codeUntil=now()+codeLifetime,session=null,sessionUntil=0;
 return {
  get code(){return code},
  exchange(candidate){
   if(now()>=codeUntil){code=null;return null}
   if(!equal(candidate,code))return null;
   code=null;session=secret();sessionUntil=now()+sessionLifetime;return session;
  },
  valid(candidate){return now()<sessionUntil&&equal(candidate,session)},
  revoke(){code=null;session=null;sessionUntil=0}
 };
}
