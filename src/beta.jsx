import {FeedbackCheck,localCheck} from './feedback-check.jsx';
import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {MessageSquarePlus,X} from 'lucide-react';
import {supabase,useProgress} from './account.jsx';
import {newId} from './uuid.js';
import {diagnostics,newerBuild,recordError} from './game/beta.js';
import './beta.css';

const build=__GAME_BUILD__;
const notices={
  paused:'Tạm ngừng nhận góp ý. Bạn vẫn có thể sao chép nội dung.',
  cooldown:'Vui lòng chờ đủ 60 giây giữa hai lần gửi.',
  hourly:'Bạn đã gửi 3 lần trong một giờ. Hãy thử lại sau.',
  daily:'Bạn đã gửi 10 lần hôm nay. Hãy quay lại ngày mai.',
  full:'Hôm nay đã nhận đủ góp ý. Hãy quay lại ngày mai.',
  challenge:'Chưa xác minh được. Vui lòng thử lại.',
  login:'Vui lòng đăng nhập lại để gửi góp ý.',
  busy:'Chưa xác nhận được. Hãy thử lại sau hoặc sao chép nội dung.'
};
let checked=0,available=false;
export function BetaButton({lobby=false}){
  const {user}=useProgress();
  const [update,setUpdate]=useState(available);
  const [info,setInfo]=useState(''),[body,write]=useState(''),[category,choose]=useState('bug');
  const [attach,toggle]=useState(true),[status,show]=useState(''),[busy,lock]=useState(false);
  const [opened,setOpened]=useState(false),[proof,setProof]=useState('');
  const [round,reset]=useState(0),[until,setUntil]=useState(0);
  const [now,setNow]=useState(Date.now);
  const seconds=Math.max(0,Math.ceil((until-now)/1000));
  useEffect(()=>{
    if(!opened||!until)return;
    const timer=setInterval(()=>{
      const time=Date.now();
      setNow(time);
      if(time>=until)setUntil(0);
    },1000);
    return ()=>clearInterval(timer);
  },[opened,until]);
  const dialog=useRef(),request=useRef({});
  useEffect(()=>{
    if(!lobby||!import.meta.env.PROD)return;
    let live=true;
    async function check(){
      if(document.hidden||!navigator.onLine||available||Date.now()-checked<600000)return;
      checked=Date.now();
      try{
        const res=await fetch(import.meta.env.BASE_URL+'version.json',{cache:'no-store'});
        if(!res.ok){checked=0;return}
        if(newerBuild(build,(await res.json()).build)){
          available=true;
          if(live)setUpdate(true);
        }
      }catch{checked=0}
    }
    check();
    const timer=setInterval(check,600000);
    window.addEventListener('online',check);
    document.addEventListener('visibilitychange',check);
    return ()=>{live=false;clearInterval(timer);window.removeEventListener('online',check);document.removeEventListener('visibilitychange',check)};
  },[lobby]);
  function open(){
    setUpdate(available);
    setInfo(diagnostics(location.pathname,innerWidth,innerHeight,navigator.maxTouchPoints>0));
    show('');
    setOpened(true);setNow(Date.now());
    dialog.current.showModal();
  }
  const message=body.trim();
  async function submit(e){
    e.preventDefault();
    if(!user||!supabase||!proof||seconds||message.length<5||request.current.busy)return;
    if(localCheck){
      setProof('');reset(n=>n+1);
      show('Đã kiểm tra biểu mẫu trên máy. Chưa gửi dữ liệu lên máy chủ.');
      return;
    }
    const token=JSON.stringify([user.id,category,message,attach]);
    if(request.current.token!==token)request.current={id:newId(),token};
    request.current.busy=true;lock(true);show('');
    try{
      const {data:{session}}=await supabase.auth.getSession();
      if(!session||session.user.id!==user.id){show(notices.login);return}
      const ticket=request.current.id;
      const response=await fetch('/api/feedback',{
        method:'POST',signal:AbortSignal.timeout(14000),
        headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.access_token},
        body:JSON.stringify({ticket,category,body:message,build,diagnostics:attach?info:null,proof})
      });
      const data=await response.json();
      if(!response.ok||ticket!==data.ticket){
        show(Object.hasOwn(notices,data.code)?notices[data.code]:notices.busy);
        return;
      }
      const time=Date.now();setNow(time);setUntil(time+60000);
      show('Đã gửi · Mã '+ticket.slice(0,8));write('');request.current={};
    }catch{show(notices.busy)}
    finally{request.current.busy=false;lock(false);setProof('');reset(n=>n+1)}
  }
  async function copy(){
    try{
      await navigator.clipboard.writeText([build,category,message,attach?info:''].filter(Boolean).join('\n'));
      show('Đã sao chép. Nội dung chưa được gửi.');
    }catch{show('Hãy chọn nội dung trong ô và sao chép thủ công.')}
  }
  return <>
    <button type="button" className="beta-open" onClick={open}>
      <MessageSquarePlus size={16}/>Góp ý{lobby&&update&&<small> · Có bản mới</small>}
    </button>
    {createPortal(<dialog className="beta-form" ref={dialog} aria-label="Góp ý" onClose={()=>{setOpened(false);setProof('')}}>
      <form onSubmit={submit}>
        <header><strong>Góp ý · {build}</strong><button type="button" aria-label="Đóng phản hồi" onClick={()=>dialog.current.close()}><X/></button></header>
        {update&&lobby&&<button type="button" disabled={busy||!!body} onClick={()=>location.reload()}>Tải lại để cập nhật</button>}
        <div className="beta-row">{[['bug','Báo lỗi'],['idea','Góp ý']].map(([id,label])=>
          <button key={id} type="button" disabled={busy} aria-pressed={category===id} onClick={()=>{choose(id);show('')}}>{label}</button>)}</div>
        <label>{category==='bug'?'Bạn đã làm gì và gặp lỗi ở bước nào?':'Bạn muốn cải thiện điều gì?'}
          <textarea required maxLength={1000} rows={5} disabled={busy} value={body} onChange={e=>{write(e.target.value);show('')}} placeholder="Ít nhất 5 ký tự. Đừng ghi mật khẩu hay thông tin riêng tư."/>
        </label>
        <small>{body.length}/1.000 ký tự</small>
        <label><input type="checkbox" disabled={busy} checked={attach} onChange={e=>toggle(e.target.checked)}/> Kèm thông tin kỹ thuật</label>
        {attach&&<small>{info}</small>}
        <small>{user?'Quản trị viên nhận nội dung, mã tài khoản và phiên bản game.':'Khách có thể sao chép phản hồi. Đăng nhập để gửi trực tiếp.'}</small>
        {user&&<small>Mỗi lần gửi cách nhau 60 giây, tối đa 3 lần/giờ và 10 lần/ngày. Xác minh bằng Cloudflare Turnstile.</small>}
        {user&&localCheck&&<small>Chế độ thử trên máy · Dùng khóa thử Cloudflare. Mở trang Vercel để gửi góp ý thật.</small>}
        {opened&&user&&!seconds&&<FeedbackCheck key={round} setProof={setProof}/>}
        <div className="beta-row">
          <button type="button" disabled={busy||!message} onClick={copy}>Sao chép</button>
          <button disabled={!user||busy||!proof||seconds>0||message.length<5} type="submit">{busy?'Đang gửi…':seconds?'Chờ '+seconds+' giây':localCheck?'Thử biểu mẫu':'Gửi phản hồi'}</button>
        </div>
        {status&&<output>{status}</output>}
      </form>
    </dialog>,document.fullscreenElement||document.body)}
  </>;
}

export class BetaBoundary extends React.Component{
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true}}
  componentDidCatch(error){recordError(error,null,'React')}
  render(){
    if(!this.state.failed)return this.props.children;
    return <main className="shell"><h2>Không mở được màn hình này</h2>
      <BetaButton/> <button className="button" onClick={()=>location.reload()}>Tải lại</button></main>;
  }
}
