import {personal} from './cloud.js';
import {generatorVersion} from './world-save.js';

export const fold=text=>String(text).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d').trim();
const valid=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.z)&&Math.abs(p.x)<1e7&&Math.abs(p.z)<1e7;
const aliases={energy:'tram xang dau tram sac dien',showroom:'showroom phong trung bay',depot:'kho cong nghiep',garage:'gara sua xe rua xe'};
export function findStops(places,query,origin){
  const words=fold(query).split(/\s+/);
  const seen=new Set();
  return places.filter(p=>{
    if(!p?.label||!valid(p.stop))return false;
    const name=fold(p.label),id=[name,p.stop.x,p.stop.z].join('/');
    const terms=name+' '+(aliases[p.kind]??'');
    if(seen.has(id)||!words.every(w=>terms.includes(w)))return false;
    seen.add(id);
    return true;
  }).map(p=>({label:p.kind==='energy'?'Trạm xăng & sạc':p.label,x:p.stop.x,z:p.stop.z,distance:Math.round(Math.hypot(p.stop.x-origin.x,p.stop.z-origin.z))}))
    .sort((a,b)=>a.distance-b.distance).slice(0,8);
}
export function journeyKey(route){
  return personal('vdo:routes:'+JSON.stringify([generatorVersion,route.seed,route.regions,route.id]));
}
export function readJourneys(key){
  try{
    const data=JSON.parse(localStorage.getItem(key));
    return data.filter(t=>typeof t?.name==='string'&&t.name.length<=40&&Array.isArray(t.stops)&&
      t.stops.length>0&&t.stops.length<=5&&t.stops.every(p=>valid(p)&&typeof p.label==='string')).slice(0,6);
  }catch{return []}
}
const seasons=[
    {name:'Hội hoa xuân',colors:['#ff6785','#ffc532','#fff1c8']},
    {name:'Hội biển xanh',colors:['#19d5cb','#ffe370','#56aaff']},
    {name:'Đêm đèn lồng',colors:['#ff6138','#ffb923','#ffe9ad']},
    {name:'Phố ánh sáng',colors:['#7edcff','#fff3db','#ff657d']}
  ];
export function seasonAt(time=Date.now()){
  const m=new Date(time+7*3600000).getUTCMonth();
  return seasons[Math.floor(m/3)];
}
export function seasonBook(){
  try{
    const saved=JSON.parse(localStorage.getItem(personal('vdo:seasons:1')));
    return seasons.filter(s=>Array.isArray(saved)&&saved.includes(s.name)).map(s=>s.name);
  }catch{return []}
}
export function collectSeason(name){
  if(!seasons.some(s=>s.name===name))return false;
  try{
    localStorage.setItem(personal('vdo:seasons:1'),JSON.stringify([...new Set([...seasonBook(),name])]));
    return true;
  }catch{return false}
}
