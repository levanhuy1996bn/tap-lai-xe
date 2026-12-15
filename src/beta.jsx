import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {MessageSquarePlus,X} from 'lucide-react';
import {supabase,useProgress} from './account.jsx';
import {newId} from './uuid.js';
import {diagnostics,newerBuild,recordError} from './game/beta.js';
import './beta.css';

const build=import.meta.env.DEV?'9.9.dev':__BETA_BUILD__;
let checked=0,available=false;
export function BetaButton({lobby=false}){
  const {user}=useProgress();
  const [update,setUpdate]=useState(available);
  const [info,setInfo]=useState(''),[body,write]=useState(''),[category,choose]=useState('bug');
  const [attach,toggle]=useState(true),[status,show]=useState(''),[busy,lock]=useState(false);
  const dialog=useRef(),request=useRef({});
  useEffect(()=>{
    if(!lobby||!import.meta.env.PROD)return;
    let live=true;
    async function check(){
      if(document.hidden||available||Date.now()-checked<600000)return;
      checked=Date.now();
      try{
        const res=await fetch(import.meta.env.BASE_URL+'version.json',{cache:'no-store'});
        if(res.ok&&newerBuild(build,(await res.json()).build)){
          available=true;
          if(live)setUpdate(true);
        }
      }catch{/* offline players can keep playing */}
    }
    check();
    const timer=setInterval(check,600000);
    document.addEventListener('visibilitychange',check);
    return ()=>{live=false;clearInterval(timer);document.removeEventListener('visibilitychange',check)};
  },[lobby]);
  function open(){
    setInfo(diagnostics(location.hash,innerWidth,innerHeight,navigator.maxTouchPoints>0));
    show('');
    dialog.current.showModal();
  }
  const message=body.trim();
  async function submit(e){
    e.preventDefault();
    if(!user||!supabase||message.length<5||request.current.busy)return;
    const payload={p_category:category,p_body:message,p_build:build,p_diagnostics:attach?info:null};
    const token=JSON.stringify([user.id,payload]);
    if(request.current.token!==token)request.current={id:newId(),token};
    request.current.busy=true;lock(true);show('');
    try{
      const {data,error}=await supabase.rpc('vdo_feedback',{...payload,p_ticket:request.current.id});
      if(error)throw error;
      if(data!==request.current.id)throw Error();
      show('Đã gửi · Mã '+data.slice(0,8));write('');request.current={};
    }catch(error){
      show(error.message==='Feedback limit'?'Đã gửi 5 phản hồi trong một giờ. Hãy thử lại sau.':'Chưa xác nhận được. Bạn có thể thử lại hoặc sao chép nội dung.');
    }finally{request.current.busy=false;lock(false)}
  }
  async function copy(){
    try{
      await navigator.clipboard.writeText([build,category,message,attach?info:''].filter(Boolean).join('\n'));
      show('Đã sao chép. Nội dung chưa được gửi.');
    }catch{show('Hãy chọn nội dung trong ô và sao chép thủ công.')}
  }
  return <>
    <button type="button" className="beta-open" onClick={open}>
      <MessageSquarePlus size={16}/>{update?'Có bản mới':lobby?'Beta · Góp ý':'Beta · Báo lỗi / Góp ý'}
    </button>
    {createPortal(<dialog className="beta-form" ref={dialog} aria-label="Phản hồi Beta">
      <form onSubmit={submit}>
        <header><strong>Beta · {build}</strong><button type="button" aria-label="Đóng phản hồi" onClick={()=>dialog.current.close()}><X/></button></header>
        {update&&lobby&&<button type="button" disabled={busy||!!body} onClick={()=>location.reload()}>Tải lại để cập nhật</button>}
        <div className="beta-row">{[['bug','Báo lỗi'],['idea','Góp ý']].map(([id,label])=>
          <button key={id} type="button" disabled={busy} aria-pressed={category===id} onClick={()=>{choose(id);show('')}}>{label}</button>)}</div>
        <label>{category==='bug'?'Bạn đã làm gì và gặp lỗi ở bước nào?':'Bạn muốn cải thiện điều gì?'}
          <textarea required maxLength={1500} rows={5} disabled={busy} value={body} onChange={e=>{write(e.target.value);show('')}} placeholder="Ít nhất 5 ký tự. Đừng ghi mật khẩu hay thông tin riêng tư."/>
        </label>
        <label><input type="checkbox" disabled={busy} checked={attach} onChange={e=>toggle(e.target.checked)}/> Kèm thông tin kỹ thuật</label>
        {attach&&<small>{info}</small>}
        <small>{user?'Quản trị viên nhận nội dung, mã tài khoản và phiên bản game.':'Khách có thể sao chép phản hồi. Đăng nhập để gửi trực tiếp.'}</small>
        <div className="beta-row">
          <button type="button" disabled={busy||!message} onClick={copy}>Sao chép</button>
          <button disabled={!user||busy||message.length<5} type="submit">{busy?'Đang gửi…':'Gửi phản hồi'}</button>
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
