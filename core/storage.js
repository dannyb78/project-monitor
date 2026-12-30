const storage = {
 read(key, fallback=null){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}},
 write(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}},
 key(p){return 'project-monitor:v1:'+p.id+':'+p.repository+':'+p.branch+':'+p.adapter+
   (p.pmds02?':D39-candidate-2:'+JSON.stringify([p.sources,p.pmds02]):'')},
 quotaKey:'project-monitor:v1:github-retry-at'
};

// One acquisition at a time per origin, including different projects (shared REST quota).
// localStorage cannot supply an atomic lock: the fallback lease is deliberately best effort.
const syncLockKey='project-monitor:v1:sync-lock';
async function withSyncLock(work,onMode=()=>{}){
 const locks=globalThis.navigator?.locks;
 if(typeof locks?.request==='function'){
  let entered=false;
  onMode('Web Locks');
  try{return await locks.request(syncLockKey,{mode:'exclusive',ifAvailable:true},async lock=>{
   entered=true;
   return lock?await work(()=>true):'busy';
  })}catch(e){if(entered)throw e}
 }
 onMode('lease locale prudenziale');
 const active=storage.read(syncLockKey),now=Date.now();
 if(active&&Number.isFinite(active.until)&&active.until>now)return 'busy';
 const token=now+':'+Math.random().toString(36).slice(2);
 const lease={token,until:now+600000};
 if(!storage.write(syncLockKey,lease))return 'unavailable';
 const owns=()=>{const v=storage.read(syncLockKey);return v?.token===token&&v.until>Date.now()};
 // Give competing writers time to become visible before sending requests.
 await new Promise(resolve=>setTimeout(resolve,100));
 if(!owns())return 'busy';
 try{return await work(owns)}
 finally{if(storage.read(syncLockKey)?.token===token)storage.write(syncLockKey,null)}
}
