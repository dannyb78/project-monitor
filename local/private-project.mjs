import {createPrivateReader} from './github-reader.mjs';
import {createPrivateAcquirer} from './private-snapshot.mjs';
import {createPrivateStore} from './private-store.mjs';
export async function createPrivateProject({publicRoot,privateRoot,identity,sources,token,fetcher}){
 const reader=createPrivateReader({...identity,sources,token,fetcher});
 const acquire=createPrivateAcquirer({...identity,sources,reader});
 const store=await createPrivateStore({publicRoot,privateRoot,identity,sources});
 return Object.freeze({id:identity.projectId,load:store.load,refresh:()=>store.refresh(acquire)});
}
