// Guest time counts play, not wall time. Reloads resume the highest checkpoint.
const key='vdo:bank:elapsed:1';
const base=typeof window==='undefined'?0:Number(localStorage.getItem(key)||0);
let server;
export function markServer(p){
 if(Number.isFinite(p.bankTime))server={time:p.bankTime,at:performance.now()};
 return p;
}
export function bankNow(p,online=false){
 const previous=p?.driver_life?.bank?.last||0;
 const t=online?(server?server.time+performance.now()-server.at:previous):base+performance.now();
 return Math.max(previous,Math.floor(t));
}
export function checkpointBank(){
 const checkpoint=()=>localStorage.setItem(key,String(Math.max(Number(localStorage.getItem(key)||0),bankNow())));
 const timer=setInterval(checkpoint,2000);
 window.addEventListener('pagehide',checkpoint);
 return ()=>{clearInterval(timer);window.removeEventListener('pagehide',checkpoint);checkpoint()};
}
export const pendingKey=id=>'vdo:bank:request:'+id;
export function reconcile(p,request){
 if(p.driver_life?.bank?.receipts.some(r=>r.id===request.id))return 'Đã ghi nhận giao dịch. Không trừ lại tiền.';
 return p.revision===request.rev?'Chưa ghi nhận. Kiểm tra trước khi gửi lại.':'Hồ sơ đã thay đổi. Kiểm tra biên lai trước khi giao dịch tiếp.';
}
