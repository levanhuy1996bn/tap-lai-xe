import {currentRoute,metadata,follow,isListed,name as gameName} from './game/routes.js';
import {PlateRegistry} from './plate-editor.jsx';
import {BetaBoundary} from './beta.jsx';
import {recordError} from './game/beta.js';
import React, { lazy, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Menu, X, House, BriefcaseBusiness, GraduationCap, CarFront, MapPinned, MessagesSquare, BookOpen, ArrowUpRight } from 'lucide-react';
import {CloudStatus} from './cloud-status.jsx';
import {scopeAccount} from './game/cloud.js';
import { AccountButton, AccountProvider, useProgress } from './account.jsx';
import './styles.css';
import './lobby.css';

const Guide=lazy(()=>import('./guide.jsx'));
const Lobby = lazy(()=>import('./lobby.jsx'));
const loadPractice=()=>import('./practice.jsx');
const Practice=lazy(loadPractice);
const Theory = lazy(() => import('./theory/theory.jsx'));
const Community = lazy(() => import('./community.jsx'));
const Convoy = lazy(() => import('./convoy.jsx'));
const loadCareer=()=>import('./career.jsx');
const Career=lazy(loadCareer);
const loadExplore=()=>import('./dat.jsx');
const Explore=lazy(loadExplore);
const loadFleetGallery=()=>import('./fleet-gallery.jsx');
const FleetGallery=lazy(loadFleetGallery);

const links = [
  ['nghe-nghiep','Nghề nghiệp',BriefcaseBusiness],['kham-pha','Khám phá',MapPinned],
  ['truong-lai','Trường lái',GraduationCap],
  ['gara','Gara',CarFront],['cong-dong','Cộng đồng',MessagesSquare],
].filter(([id])=>isListed(id));
function School(){
  return <main className="shell school">
    <h1>Trường lái</h1>
    <div>{[['ly-thuyet',BookOpen,'Ôn lý thuyết','Ôn câu hỏi và làm đề thi thử hạng B.'],
      ['lai-tu-do',CarFront,'Sân tập sa hình','Chọn xe và lái tự do trên sân B và C1.']].map(([url,Icon,label,detail])=>
      <a key={url} href={'/'+url}><Icon size={34}/><h2>{label}</h2><p>{detail}</p><ArrowUpRight/></a>)}</div>
  </main>;
}
const routeModules=new Map([
  ['lai-tu-do',loadPractice],['kham-pha',loadExplore],['nghe-nghiep',loadCareer],
  ['gara',loadCareer],['xem-xe',loadFleetGallery]
]);
function warmRoute(event){
  if(navigator.connection?.saveData)return;
  const path=event.target.closest?.('a[href^="/"]')?.pathname;
  const load=path&&routeModules.get(path.slice(1).split('/')[0]);
  if(load)load().catch(()=>{}); // Navigation retries through React.lazy.
}
function Navigation({active,lobby,children}){
  const drawer=React.useRef(null),start=React.useRef(null);
  const [open,setOpen]=useState(false);
  useEffect(()=>{
    const media=matchMedia('(max-width: 1020px)');
    const close=()=>drawer.current?.close();
    media.addEventListener('change',close);
    return ()=>media.removeEventListener('change',close);
  },[]);
  const items=[...links,['huong-dan','Hướng dẫn',BookOpen]].map(([id,name,Icon])=>
    <a key={id} href={'/'+id} aria-current={active===id?'page':undefined}><Icon size={16}/>{name}</a>);
  return <>
    <button className="mobile-menu" aria-label="Mở menu" aria-expanded={open} aria-controls="game-menu"
      onClick={()=>{drawer.current.showModal();setOpen(true)}}><Menu/></button>
    {!lobby&&<><a className="brand" href="/" aria-label={gameName+' · Sảnh chính'}>
      <img className="brand-mark" src="/favicon.svg" alt=""/><span>{gameName}</span>
    </a>
    <nav className="site-nav" aria-label="Khu vực trò chơi">{items}<AccountButton/></nav></>}
    <dialog id="game-menu" ref={drawer} aria-label="Điều hướng" onClose={()=>setOpen(false)}
      onClick={e=>{if(e.target===drawer.current||e.target.closest('a'))drawer.current.close()}}
      onTouchStart={e=>{start.current=e.touches.length===1?e.touches[0]:null}}
      onTouchEnd={e=>{
        const a=start.current,b=e.changedTouches[0];
        if(a&&a.clientX-b.clientX>70&&Math.abs(a.clientY-b.clientY)<45)drawer.current.close();
      }}>
      <div><header><img src="/favicon.svg" width="32" alt=""/>{gameName}
        <button aria-label="Đóng menu" onClick={()=>drawer.current.close()}><X/></button>
      </header>
      <nav><a href="/"><House size={16}/>Trang chủ</a>{items}</nav>
      {children&&<div className="menu-tools" onClickCapture={()=>drawer.current.close()}>{children}</div>}</div>
    </dialog>
  </>;
}

function App(){
  const { user,authReady }=useProgress();
  scopeAccount(user?.id);
  const [route,setRoute]=useState(currentRoute);
  const [page,arg]=route.split('/');
  const active=page==='doan-xe'?'kham-pha':['ly-thuyet','lai-tu-do'].includes(page)?'truong-lai':page==='xem-xe'?'gara':page;
  useEffect(()=>{
    function onNavigate(){ setRoute(currentRoute()); window.scrollTo(0,0); }
    for(const type of ['hashchange','popstate','vdo-navigation'])window.addEventListener(type,onNavigate);
    document.addEventListener('click',follow);
    document.addEventListener('pointerdown',warmRoute);
    document.addEventListener('focusin',warmRoute);
    return ()=>{
      for(const type of ['hashchange','popstate','vdo-navigation'])window.removeEventListener(type,onNavigate);
      document.removeEventListener('click',follow);
      document.removeEventListener('pointerdown',warmRoute);
      document.removeEventListener('focusin',warmRoute);
    };
  },[]);
  useEffect(()=>{
    const tags=metadata(page);
    const {title,description,url}=tags;
    document.title=title;
    document.querySelector('link[rel="canonical"]').href=url;
    document.querySelector('meta[name="description"]').content=description;
    for(const [key,value] of Object.entries(tags)){
      document.querySelector('meta[property="og:'+key+'"]').content=value;
      if(key!=='url')document.querySelector('meta[name="twitter:'+key+'"]').content=value;
    }
  },[page]);
  function screen(){
    if (!page) return <Lobby Navigation={Navigation} links={links} user={user} ready={authReady} key={user?.id??'guest'}/>;
    if (page==='huong-dan') return <Guide links={links}/>;
    if (page==='truong-lai') return <School/>;
    if (page==='ly-thuyet') return <Theory key={user?.id??'guest'}/>;
    if (page==='lai-tu-do') return <Practice tour trial={arg}/>;
    if (page==='xem-xe') return <FleetGallery model={arg}/>;
    if (page==='kham-pha') return <Explore model={arg} resume={arg==='tiep-tuc'}/>;
    if (page==='cong-dong') return <Community/>;
    if (!authReady) return <p className="shell">Đang tải tài khoản…</p>;
    if (page==='doan-xe') return <Convoy route={route} key={route+(user?.id??'guest')}/>;
    return <Career key={user?.id??'guest'} user={user} garage={page==='gara'} resume={arg==='tiep-tuc'}/>;
  }
  return <>
    {page && <header className="site-header">
      <div className="header-inner">
        <Navigation active={active}/>
      </div>
    </header>}
    {user&&<CloudStatus key={'cloud:'+user.id} id={user.id} page={page}/>}
    <PlateRegistry key={user?.id??'guest'} owner={user?.id}>
    <BetaBoundary key={'screen:'+route+':'+(user?.id??'guest')}>
      <Suspense fallback={<p className="shell loading-state" role="status">Đang tải giao diện… <progress aria-label="Đang tải giao diện"/></p>}>{screen()}</Suspense>
    </BetaBoundary>
    </PlateRegistry>
  </>;
}
window.addEventListener('error',event=>recordError(event.error,event.lineno));
window.addEventListener('unhandledrejection',event=>recordError(event.reason,null,'Promise'));
createRoot(document.getElementById('root')).render(<AccountProvider><App/></AccountProvider>);
