// For passive reads only. Keep driving checkpoints and room leases independent.
export const drivingMs={pose:200,heartbeat:3000,checkpoint:3000};
export const pollMs={board:60000,directory:30000,contacts:30000,chat:8000};
export function pollVisible(load,period,{doc=document,host=window,immediate=true}={}){
  let timer,closed=false,pending=false,failures=0;
  const visible=()=>!doc.hidden&&host.navigator.onLine!==false;
  async function refresh(){
    host.clearTimeout(timer);
    if(closed||pending||!visible())return;
    pending=true;
    try{
      failures=await load()===false?failures+1:0;
    }catch{failures++}
    finally{
      pending=false;
      if(!closed&&visible()){
        timer=host.setTimeout(refresh,Math.min(120000,period*2**Math.min(failures,4)));
      }
    }
  }
  doc.addEventListener('visibilitychange',refresh);
  host.addEventListener('online',refresh);
  host.addEventListener('offline',refresh);
  if(immediate)refresh();
  else if(visible())timer=host.setTimeout(refresh,period);
  return ()=>{
    closed=true;
    host.clearTimeout(timer);
    doc.removeEventListener('visibilitychange',refresh);
    host.removeEventListener('online',refresh);
    host.removeEventListener('offline',refresh);
  };
}
