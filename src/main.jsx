import React,{lazy,Suspense,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {PlateRegistry} from './plate-editor.jsx';
import {BetaBoundary} from './beta.jsx';
import {recordError} from './game/beta.js';
import {CloudStatus} from './cloud-status.jsx';
import {scopeAccount} from './game/cloud.js';
import {AccountProvider,useProgress} from './account.jsx';
import {pages,retiredRoute} from './game/routes.js';
import './styles.css';
import './lobby.css';

import {roomInvite} from './game/room-invite.js';
const Convoy=lazy(()=>import('./convoy.jsx'));
function convoyRoute(){
  if(/^\/doan-xe\/the-gioi\/[a-z]+$/.test(location.pathname))return location.pathname.slice(1);
  if(location.pathname!=='/doan-xe')return null;
  const invite=roomInvite(location.hash);
  return invite?['doan-xe',invite.room,invite.invite].filter(Boolean).join('/'):'doan-xe';
}
const Career=lazy(()=>import('./career.jsx'));

// Preserve auth callback parameters. Old game URLs must never mount another screen.
function normalizeLocation(){
  if(convoyRoute())return;
  const hash=location.hash;
  const legacy=retiredRoute(hash)||hash==='#sanh'||Object.hasOwn(pages,hash.slice(1).split('/')[0]);
  if(location.pathname!=='/'||legacy&&hash)
    history.replaceState(history.state,'','/'+location.search+(legacy?'':hash));
}
normalizeLocation();
function App(){
  const {user,authReady}=useProgress();
  scopeAccount(user?.id);
  const id=user?.id??'guest';
  useEffect(()=>{
    document.title='Hành trình của tôi · Việt Nam Life';
    const events=['popstate','hashchange','vdo-navigation'];
    events.forEach(type=>window.addEventListener(type,normalizeLocation));
    return ()=>events.forEach(type=>window.removeEventListener(type,normalizeLocation));
  },[]);
  const loading=<p className="shell loading-state" role="status">Đang vào hành trình…</p>;
  return <>
    {user&&<CloudStatus key={id} id={user.id} page="nghe-nghiep"/>}
    <PlateRegistry key={'plates:'+id} owner={user?.id}>
      <BetaBoundary key={'screen:'+id}>
        <Suspense fallback={loading}>{authReady?convoyRoute()?<Convoy route={convoyRoute()}/>:<Career user={user} resume/>:loading}</Suspense>
      </BetaBoundary>
    </PlateRegistry>
  </>;
}
window.addEventListener('error',event=>recordError(event.error,event.lineno));
window.addEventListener('unhandledrejection',event=>recordError(event.reason,null,'Promise'));
createRoot(document.getElementById('root')).render(<AccountProvider><App/></AccountProvider>);
