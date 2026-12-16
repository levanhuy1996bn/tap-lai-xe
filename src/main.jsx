import {currentRoute,metadata,follow} from './game/routes.js';
import {PlateRegistry} from './plate-editor.jsx';
import {BetaBoundary} from './beta.jsx';
import {recordError} from './game/beta.js';
import React, { lazy, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Users, BriefcaseBusiness, GraduationCap, CarFront, MapPinned, MessagesSquare, BookOpen, ArrowUpRight } from 'lucide-react';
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
  ['doan-xe','Đoàn xe',Users],['truong-lai','Trường lái',GraduationCap],
  ['gara','Gara',CarFront],['cong-dong','Cộng đồng',MessagesSquare],
];
function School(){
  return <main className="shell school">
    <h1>Trường lái</h1>
    <div>{[['ly-thuyet',BookOpen,'Ôn lý thuyết','Ôn câu hỏi và làm đề thi thử hạng B.'],
      ['lai-tu-do',CarFront,'Sân tập sa hình','Chọn xe và lái tự do trên sân B và C1.'],
      ['kham-pha/ky-nang',MapPinned,'Bài tập kỹ năng','Chọn tuyến khám phá và luyện theo hướng dẫn trong xe.']].map(([url,Icon,label,detail])=>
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
function App(){
  const { user,authReady }=useProgress();
  scopeAccount(user?.id);
  const [route,setRoute]=useState(currentRoute);
  const [page,arg]=route.split('/');
  const active=['ly-thuyet','lai-tu-do'].includes(page)?'truong-lai':page==='xem-xe'?'gara':page;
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
    const {title,description,url}=metadata(page);
    document.title=title;
    document.querySelector('link[rel="canonical"]').href=url;
    document.querySelector('meta[name="description"]').content=description;
    for(const [key,value] of Object.entries({title,description,url}))
      document.querySelector('meta[property="og:'+key+'"]').content=value;
  },[page]);
  function screen(){
    if (!page) return <Lobby links={links} user={user} ready={authReady} key={user?.id??'guest'}/>;
    if (page==='huong-dan') return <Guide links={links}/>;
    if (page==='truong-lai') return <School/>;
    if (page==='ly-thuyet') return <Theory key={user?.id??'guest'}/>;
    if (page==='lai-tu-do') return <Practice tour trial={arg}/>;
    if (page==='xem-xe') return <FleetGallery model={arg}/>;
    if (page==='kham-pha') return <Explore model={arg} resume={arg==='tiep-tuc'} skills={arg==='ky-nang'}/>;
    if (page==='cong-dong') return <Community/>;
    if (!authReady) return <p className="shell">Đang tải tài khoản…</p>;
    if (page==='doan-xe') return <Convoy route={route} key={route+(user?.id??'guest')}/>;
    return <Career key={user?.id??'guest'} user={user} garage={page==='gara'} resume={arg==='tiep-tuc'}/>;
  }
  return <>
    {page && <header className="site-header">
      <div className="header-inner">
        <a className="brand" href="/" aria-label="Vietnam Driving Online · Sảnh chính">
          <span className="brand-mark"><CarFront size={22}/></span><span>Vietnam Driving Online</span>
        </a>
        <nav className="site-nav" aria-label="Khu vực trò chơi">
          {links.map(([id,name,Icon])=><a key={id} href={'/'+id} aria-current={active===id?'page':undefined}><Icon size={16}/>{name}</a>)}
          <a href="/huong-dan" aria-current={page==='huong-dan'?'page':undefined}><BookOpen size={16}/>Hướng dẫn</a>
          <AccountButton/>
        </nav>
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
