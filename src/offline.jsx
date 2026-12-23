import React,{useState,useEffect} from 'react';

let promptEvent;
function refresh(){window.dispatchEvent(new Event('vdo-install'))}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;refresh()});
window.addEventListener('appinstalled',()=>{promptEvent=null;refresh()});

export default function Offline(){
  const [canInstall,offer]=useState(!!promptEvent);
  const [status,say]=useState('');
  const [busy,setBusy]=useState(false);
  useEffect(()=>{
    const change=()=>offer(!!promptEvent);
    window.addEventListener('vdo-install',change);
    return ()=>window.removeEventListener('vdo-install',change);
  },[]);
  const available=import.meta.env.PROD&&'serviceWorker' in navigator;
  async function prepare(){
    setBusy(true);say('Đang tải dữ liệu trò chơi…');
    try{
      const reg=await navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'});
      const worker=reg.installing??reg.waiting??reg.active;
      if(!worker)throw Error();
      if(!['installed','activated','activating'].includes(worker.state)){
        await new Promise((resolve,reject)=>{
          const timer=setTimeout(()=>finish(false),60000);
          function finish(ok){
            clearTimeout(timer);worker.removeEventListener('statechange',check);
            if(ok)resolve();else reject();
          }
          function check(){
            if(worker.state==='redundant')finish(false);
            else if(['installed','activating','activated'].includes(worker.state))finish(true);
          }
          worker.addEventListener('statechange',check);check();
        });
      }
      await navigator.serviceWorker.ready;
      say(reg.waiting?'Đã tải bản mới. Đóng các tab game rồi mở lại.':'Đã tải. Bạn có thể mở hành trình khách khi mất mạng.');
    }catch{say('Không tải được. Kiểm tra mạng và dung lượng rồi thử lại.')}
    finally{setBusy(false)}
  }
  return <>
    <h3>Chơi trên thiết bị</h3>
    {canInstall?<button className="panel-row" onClick={async()=>{
      const event=promptEvent;if(!event)return;
      promptEvent=null;refresh();await event.prompt();
    }}>Cài Việt Nam Life</button>:!matchMedia('(display-mode: standalone)').matches&&
      <p>Nếu trình duyệt hỗ trợ, chọn “Thêm vào màn hình chính” trong menu hoặc Chia sẻ.</p>}
    {available&&<button disabled={busy} className="panel-row" onClick={prepare}>Tải bản chơi ngoại tuyến</button>}
    <p>{available?'Có thể mở hành trình khách ngoại tuyến sau khi tải. Một số mô hình và âm thanh cần mạng.':'Tải ngoại tuyến cần bản phát hành và trình duyệt hỗ trợ.'} Giao dịch tài khoản và Đoàn xe cần mạng.</p>
    {status&&<p role="status">{status}</p>}
  </>;
}
