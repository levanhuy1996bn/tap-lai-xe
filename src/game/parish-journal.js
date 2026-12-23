import {personal} from './cloud.js';
import {datTimestamp} from '../dat-clock.js';

const key=id=>personal('vdo:parish-journal:1:'+id);
export function journal(id){
  try{
    const rows=JSON.parse(localStorage.getItem(key(id)));
    if(Array.isArray(rows))return rows.filter(r=>Number.isFinite(r?.at)&&['mass','passion','light','event'].includes(r.kind)).slice(0,200);
  }catch{}
  return [];
}
export function remember(car,site,kind,event){
  const at=datTimestamp(car);
  if(!Number.isFinite(at))return;
  const rows=journal(site.id);
  const entry={at,kind};
  if(kind==='event'){
    if(!event||rows.some(r=>r.kind==='event'&&r.event===event.key))return;
    entry.event=event.key;
    entry.title=event.title;
  }else if(kind!=='light'){
    entry.service=site.service;
    if(rows.some(r=>r.service===site.service))return;
    entry.title=site.celebration?.title;
  }
  try{localStorage.setItem(key(site.id),JSON.stringify([entry,...rows.slice(0,199)]))}
  catch{car.notice='Không lưu được nhật ký giáo xứ trên máy này.'}
}
