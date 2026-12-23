import {resortStop} from './game/resort.js';
import {snowStop} from './game/winter.js';
import {garageStop} from './game/garage-lot.js';
import {closestDealer} from './game/dealer.js';
import {createPortal} from 'react-dom';
import React,{useEffect,useRef,useState} from 'react';
import {AccountButton} from './account.jsx';
import {MapPinned,Snowflake,Menu,CarFront,Store,BriefcaseBusiness,Flag,Settings,Users,LayoutGrid,ArrowLeft,ClipboardList,Trophy,ChevronRight,Camera,DoorOpen} from 'lucide-react';
import './world-menu.css';

const Convoy=React.lazy(()=>import('./convoy.jsx'));
const Friends=React.lazy(()=>import('./community.jsx'));
const activities=[
  [Users,'Chơi cùng bạn',Convoy,'Tạo đoàn xe hoặc tham gia cùng bạn bè'],
  [Trophy,'Bảng xếp hạng',Friends,'Xem thứ hạng và thành tích của các tài xế']
];
export default function WorldMenu({openPark,reopenMenu,setMenuOpen,openPanel,route,car,navigate,settings,clear,disabled,free,balance,seat,cycleCamera,rearCamera,centerCamera}){
  const menu=useRef(),trigger=useRef();
  useEffect(()=>{
    if(reopenMenu.current){
      reopenMenu.current=false;
      trigger.current.click();
    }
    function onKey(event){
      if(event.key!=='Escape'||event.repeat||event.defaultPrevented||document.querySelector('dialog[open]'))return;
      if(!trigger.current||trigger.current.disabled)return;
      event.preventDefault();
      trigger.current.click();
    }
    window.addEventListener('keydown',onKey);
    return ()=>window.removeEventListener('keydown',onKey);
  },[reopenMenu]);
  const [screen,setScreen]=useState(null);
  const Activity=screen?.[2];
  const dealer=closestDealer(route,car);
  function choose(fn){
    menu.current.close();
    setMenuOpen(false);
    fn();
  }
  const actions=[
    [CarFront,'GPS đến gara',()=>navigate(garageStop),!free],
    [ClipboardList,'Công việc và nhà',()=>openPanel('jobs')],
    [Store,'GPS đến showroom',()=>navigate(dealer.stop),!free||!dealer],
    [BriefcaseBusiness,'Kinh doanh',()=>openPanel('business'),!free],
    [Flag,'Giải đua cá nhân',()=>openPanel('race'),!free],
    ...(route.district?[[MapPinned,'Bản đồ công viên',openPark,!free],[Snowflake,'GPS sân tuyết Hồ Sen',()=>navigate(snowStop),!free],[Store,'GPS chợ đêm, ẩm thực & nghỉ dưỡng',()=>navigate(resortStop.stop),!free]]:[]),
    [Settings,'Cài đặt',settings],
    [LayoutGrid,'Hoạt động khác',null]
  ];
  return <>
    <button type="button" className="world-open" ref={trigger} title="Menu hành trình (Esc)" disabled={disabled} aria-label="Menu hành trình" onClick={()=>{clear();setMenuOpen(true);menu.current.showModal()}}><Menu size={18}/><span>Menu · Esc</span></button>
    {createPortal(<dialog ref={menu} className="world-menu" data-activity={!!Activity} aria-label="Hành trình của tôi" onClose={()=>{setScreen(null);setMenuOpen(false)}}
      onCancel={e=>{if(screen){e.preventDefault();setScreen(null)}}}>
      <header><strong>{screen?.[1]??'Hành trình của tôi'}</strong><button onClick={()=>screen?setScreen(null):menu.current.close()}><ArrowLeft size={16}/>{screen?'Quay lại':'Tiếp tục'}</button></header>
      {Activity?<div className="world-activity" onClick={e=>{
        const link=e.target.closest('a[href^="/"]');
        if(!link)return;
        e.preventDefault();
        if(link.pathname==='/doan-xe')setScreen(activities[0]);
        else if(link.pathname==='/gara')choose(()=>navigate(garageStop));
        else if(link.pathname.startsWith('/xem-xe')&&dealer&&free)choose(()=>navigate(dealer.stop));
        else menu.current.close();
      }}><React.Suspense fallback={<p>Đang tải…</p>}><Activity route="doan-xe"/></React.Suspense></div>:
      screen?<section className="world-social">{activities.map(item=>{
        const [Icon,title,,detail]=item;
        return <button key={title} onClick={()=>setScreen(item)}><Icon/><span>{title}<small>{detail}</small></span><ChevronRight/></button>;
      })}</section>:<>
        <div className="world-identity"><span>{balance}</span><AccountButton/></div>
        <section>{actions.map(([Icon,title,fn,locked])=><button key={title} disabled={locked} onClick={()=>fn?choose(fn):setScreen([Icon,title])}><Icon/>{title}</button>)}</section>
        {(seat||cycleCamera||rearCamera)&&<footer className="world-controls">
          {cycleCamera&&<button onClick={()=>choose(cycleCamera)}><Camera size={17}/>Đổi góc nhìn</button>}
          {rearCamera&&<button onClick={()=>choose(rearCamera)}>Nhìn sau</button>}
          {centerCamera&&<button onClick={()=>choose(centerCamera)}>Căn lại góc</button>}
          {seat&&<button onClick={()=>choose(seat)}><DoorOpen size={17}/>Xuống xe</button>}
        </footer>}
        <p>{free?'Đổi xe tại gara riêng. Mua xe mới tại showroom.':'Hoàn thành hoặc hủy nhiệm vụ trước khi đổi xe.'}</p>
      </>}
    </dialog>,document.body)}
  </>;
}
