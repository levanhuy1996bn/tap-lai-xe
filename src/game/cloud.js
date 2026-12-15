// Guests keep the pre-023 keys. Account data never passes through guest storage.
let account=null;
export function scopeAccount(id){account=id||null}
export function personal(key,id=account){return id?'vdo:user:'+id+':'+key:key}
const regions=['city','plains','coast','industry','desert','highlands','steppe'];
const fields={shirt:'vdo:outfit',look:'vdo:look',souvenirs:'vdo:souvenirs'};
function read(store,key){
  try{return JSON.parse(store.getItem(key))}catch{return null}
}
function keys(id){
  return Object.fromEntries(Object.entries(fields).map(([field,key])=>[field,personal(key,id)]));
}
function snapshot(store,id){
  const values={};
  for(const [name,key] of Object.entries(keys(id))){
    const value=read(store,key);
    if(value!=null)values[name]=value;
  }
  for(const r of regions)if(store.getItem(personal('vdo:discovery:'+r,id))==='1')
    (values.stamps??={})[r]=true;
  return values;
}
const same=(a,b)=>a===b||!!a&&!!b&&typeof a==='object'&&typeof b==='object'&&
  Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>a[k]===b[k]);
function apply(store,id,k,value){
  if(k==='stamps'){
    for(const r of regions)if(value[r])store.setItem(personal('vdo:discovery:'+r,id),'1');
  }else if(Object.hasOwn(keys(id),k))store.setItem(keys(id)[k],JSON.stringify(value));
}
export function importDevice(store,id){
  const local=snapshot(store,id);
  for(const [k,v] of Object.entries(snapshot(store,null))){
    if(k==='souvenirs'||k==='stamps')apply(store,id,k,{...v,...local[k]});
    else if(local[k]==null&&!k.startsWith('care:'))apply(store,id,k,v);
  }
}
// A revision belongs to the last acknowledged value, not to the latest
// download. Keep unsent edits intact if a request fails or a device races us.
export async function syncCloud(client,store,id,resolution={}){
  if(!id)throw Error('Missing owner');
  const key=personal('cloud-base',id);
  const base=read(store,key)??{};
  const before=snapshot(store,id),patch={};
  for(const [k,value] of Object.entries(before)){
    if(resolution[k]?.use==='cloud')continue;
    if(!same(base[k]?.value,value)||resolution[k]?.use==='local')
      patch[k]={value,revision:resolution[k]?.revision??base[k]?.revision??0};
  }
  const {data,error}=await client.rpc('vdo_sync',{p_owner:id,p_patch:patch})
    .abortSignal(AbortSignal.timeout(9000));
  if(error||!data?.fields)throw error??Error('Missing cloud');
  const current=snapshot(store,id),conflicts={};
  const latest=read(store,key)??{};
  let changed=false;
  for(const [k,row] of Object.entries(data.fields)){
    if(k.startsWith('care:'))continue;
    if(latest[k]?.revision>row.revision)continue;
    if(data.conflicts.includes(k)){conflicts[k]={...row,local:current[k]};continue}
    if(same(current[k],before[k])){
      if(!same(row.value,current[k])){apply(store,id,k,row.value);changed=true}
    }else if(!same(before[k],row.value))continue;
    latest[k]=row;
  }
  store.setItem(key,JSON.stringify(latest));
  return {conflicts,changed};
}
