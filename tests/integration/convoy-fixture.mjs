export async function mockConvoy(p){
 await p.route('**/src/account.jsx*',async r=>r.fulfill({contentType:'application/javascript',body:`
 export const useProgress=()=>({user:{id:"test"},authReady:true});export const socialRpc=()=>null;export const AccountButton=()=>null;export const AccountProvider=({children})=>children;export const careerRpc=()=>null;export const yardAttempts=()=>null;export const deliveryRpc=()=>null;export const datRpc=()=>null;export const manualProfile=()=>null;
 export const supabase={rpc:(name,data)=>name==='vdo_worlds'?window.directory():name==='vdo_sync'?{abortSignal:async()=>({data:{fields:{},conflicts:[]}})}:({abortSignal:()=>window.localRoom(data)}),channel(topic){
 const ch=new BroadcastChannel(topic),handlers={};
 ch.onmessage=e=>handlers[e.data.event]?.(e.data);
 return {on(type,{event},cb){handlers[event]=cb;return this},subscribe(cb){cb("SUBSCRIBED")},track(){},send(m){ch.postMessage(m)},close(){ch.close()},presenceState(){return {}}}
 },removeChannel(c){c.close()}};
 `}))
 await p.route('**/src/game/realtime-convoy.js*',async r=>{
 const response=await r.fetch();
 await r.fulfill({response,body:(await response.text()).replace('return net;','window.net=net;return net;')})})
}
