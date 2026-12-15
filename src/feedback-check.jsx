import React,{useEffect,useRef,useState} from 'react';

import {challengeError,isLoopback} from './game/beta.js';

// Vite dev has no Vercel API. Never submit a test token to the real endpoint.
export const localCheck=import.meta.env.DEV&&isLoopback(location.hostname);
const sitekey=localCheck?'1x00000000000000000000AA':import.meta.env.VITE_TURNSTILE_SITE_KEY;
let loading;
function loadWidget(){
  if(window.turnstile)return Promise.resolve(window.turnstile);
  if(!loading)loading=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async=true;
    script.onload=()=>window.turnstile?.render?resolve(window.turnstile):script.onerror();
    script.onerror=()=>{loading=null;script.remove();reject(Error())};
    document.head.appendChild(script);
  });
  return loading;
}

export function FeedbackCheck({setProof}){
  const node=useRef(null);
  const [failed,fail]=useState(false);
  const [attempt,retry]=useState(0);
  useEffect(()=>{
    if(!sitekey)return;
    let active=true,widget;
    const error=code=>{
      if(active){setProof('');fail(challengeError(code,location.hostname))}
    };
    loadWidget().then(api=>{
      if(!active)return;
      widget=api.render(node.current,{
        sitekey,action:'feedback',size:node.current.clientWidth<300?'compact':'flexible',language:'vi',
        callback:token=>{if(active){setProof(token);fail(false)}},
        retry:'never','expired-callback':()=>error('110600'),'error-callback':error,'timeout-callback':()=>error('110620')
      });
    }).catch(()=>error('load'));
    return ()=>{active=false;if(widget!=null)window.turnstile.remove(widget)};
  },[attempt,setProof]);
  if(!sitekey)return <small>Chưa mở gửi trực tiếp. Bạn vẫn có thể sao chép góp ý.</small>;
  return <>
    <div ref={node} className="feedback-check"/>
    {failed&&<><small role="alert">{failed}</small><button type="button" onClick={()=>{fail(false);retry(n=>n+1)}}>Thử lại xác minh</button></>}
  </>;
}
