import {passagePin,islandOutline} from './game/coast.js';
import {regions as scenicSites,dockPoint} from './game/landscapes.js';
import {navigate as previewTrip} from './game/navigation.js';
import {destinations,regionAt,junctions as restStops} from './game/intercity.js';
import {places as cities} from './game/atlas.js';
import {activities} from './game/neighbors.js';
import {weekend as serviceWeekend} from './game/neighborhood.js';
import {serviceAccess,accessLabel} from './game/service-access.js';
import {farmMarkers} from './game/village.js';
import {quays} from './game/river-bus.js';
import ParkMap from './park-map.jsx';
import {resortStop} from './game/resort.js';
import {districts,avenueX} from './game/lotus-park.js';
import {garageStop} from './game/garage-lot.js';
const garageMarkers=route=>route.personalGarage?[{...garageStop,id:'player-garage',stop:garageStop,icon:'P',color:'#186db5'}]:[];
import JourneyBook from './journey-book.jsx';
import {journeyKey} from './game/journeys.js';
import {datPoint} from './dat-geometry.js';
import {personal} from './game/cloud.js';
import {mapView} from './game/minimap.js';
import {hours,cityOpen,schedule} from './game/city-lots.js';
import {serviceDesk} from './game/service-desks.js';
import {nearestCourts} from './game/city-actions.js';
import { streetHours } from './game/street-life.js';
import {marketFair} from './game/neighborhood.js';
import { datHour } from './dat-clock.js';
import { DAT_REGIONS, frontierName } from './dat-frontier.js';
import { sights } from './game/discovery.js';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LocateFixed, Maximize, Minus, Plus, X } from 'lucide-react';
import { DELIVERY_BAY } from './dat-delivery.js';

import Atlas,{CountryLayer} from './atlas.jsx';
import {countryZoom,mapTransform,cityAt,cityStops,worldView,positionLabel,worldPoint} from './game/world-map.js';
import {stops as tripStops} from './game/trip-stops.js';
const MAP_SCALE = 1.65;
const MAP_WIDTH = 264;
const MAP_HEIGHT = 264;

export function DatMiniMap({ time, events=[],customer,stop,parked, route, x, z, yaw, gps, onOpen }) {
  const ref = useRef(null);
  const roads = useMemo(() => {
    const { left, right, top, bottom } = route.bounds;
    const scale = Math.min(MAP_SCALE, 2048 / Math.max(right - left, bottom - top));
    const layer = document.createElement('canvas');
    layer.width = Math.ceil((right - left) * scale);
    layer.height = Math.ceil((bottom - top) * scale);
    const ctx = layer.getContext('2d');
    ctx.setTransform(scale, 0, 0, scale, -left * scale, -top * scale);
    if(route.ports){
      ctx.fillStyle='#24778b';
      ctx.fillRect(-365,410,80,200);
      ctx.fillStyle='#e3cf9a';
      for(const l of route.landings??[])ctx.fillRect(l.x-(l.side>0?14:10),l.z-2,24,4);
      if(route.landings){
        ctx.save();
        ctx.strokeStyle='#83e8dc';
        ctx.lineWidth=2;
        ctx.setLineDash([4,3]);
        ctx.beginPath();
        for(const q of quays){
          ctx.lineTo(q.x-q.side*7,q.z);
          ctx.fillRect(q.x-4,q.z-4,8,8);
        }
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle='#e9c879';
      for(let x=-385;x<-265;x+=10)ctx.fillRect(x,478,6,4);
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    function trace(road, color, width) {
      ctx.beginPath();
      ctx.moveTo(road.points[0].x, road.points[0].z);
      for (const point of road.points) ctx.lineTo(point.x, point.z);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    for (const branch of route.sideRoads) trace(branch, branch.kind === 'trail' ? '#b59b71' : '#81918a', branch.width * 2);
    trace(route.main, '#cddbd5', 8);
    if (route.delivery) {
      const { left, right, top, bottom } = DELIVERY_BAY;
      ctx.fillStyle = '#e7bc55';
      ctx.fillRect(left, top, right - left, bottom - top);
    }
    const posts=route.exploration?route.junctions.filter((_,i)=>i%2===0)
      .map(j=>datPoint(route.main,j.at-14,j.width+1.2)):[];
    const markers=[...garageMarkers(route),...(route.churches??[]),...(route.haiVan?.sites??[]),...(route.expressway??[]),...(route.ports??[]),...farmMarkers(route),...(route.pass?.sites??[]),...(route.airport??[]),...(route.infrastructure??[]),...(route.railway??[]),...(route.district?[...route.district,resortStop]:[]),...(route.cityLots??[]),...(route.parks??[]),...(route.places??[])];
    return {layer,scale,posts,markers};
  }, [route]);
  useEffect(() => {
    const ctx = ref.current.getContext('2d');
    const { left, top } = route.bounds;
    const scale=customer?Math.min(14,Math.max(4,64/Math.max(1,Math.hypot(customer.x-x,customer.z-z)))):MAP_SCALE;
    const {anchorX,anchorY,project,pin,north}=mapView(x,z,yaw,scale,MAP_WIDTH,MAP_HEIGHT);
    ctx.clearRect(0, 0, MAP_WIDTH, MAP_HEIGHT);
    const factor = scale / roads.scale;
    ctx.save();
    ctx.translate(anchorX,anchorY);
    ctx.save();
    ctx.rotate(yaw);
    ctx.drawImage(roads.layer, (left-x)*scale, (top-z)*scale,
      roads.layer.width * factor, roads.layer.height * factor);
    ctx.restore();
    const trip=parked?.coastalTrip;
    if(trip&&!trip.river){
      ctx.save();
      ctx.beginPath();
      for(const p of islandOutline(trip.r))ctx.lineTo(...project(p));
      ctx.closePath();
      ctx.fillStyle='#679c59';
      ctx.fill();
      ctx.strokeStyle='#ffe5a0';
      ctx.lineWidth=2;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(...project(trip.r.point(156,6)));
      ctx.lineTo(...project(trip.r.point(172,6)));
      ctx.strokeStyle='#e59d51';
      ctx.lineWidth=4;
      ctx.stroke();
      ctx.restore();
    }
    if (gps) {
      ctx.beginPath();
      for (const p of gps.points) ctx.lineTo(...project(p));
      ctx.lineJoin='round';
      ctx.lineCap='round';
      ctx.strokeStyle='#523711';
      ctx.lineWidth=10;
      ctx.stroke();
      ctx.strokeStyle='#ffbf2b';
      ctx.lineWidth=8;
      ctx.stroke();
      ctx.strokeStyle='#ffed98';
      ctx.lineWidth=3;
      ctx.stroke();
    }
    // Cull before projecting. Cover the farthest corner even with a rotated map.
    const range=(Math.hypot(anchorX,Math.max(anchorY,MAP_HEIGHT-anchorY))+18)/scale;
    const inRange=p=>Math.abs(p.x-x)<=range&&Math.abs(p.z-z)<=range;
    for(const e of events){
      if(!inRange(e))continue;
      const [px,py]=project(e);
      ctx.fillStyle=e.hazard?'#c03b21':'#196c57';
      ctx.fillRect(px-7,py-7,14,14);
      ctx.strokeStyle='#fff';
      ctx.lineWidth=1.5;
      ctx.strokeRect(px-7,py-7,14,14);
    }
    for (const p of roads.markers) {
      if(!inRange(p.stop))continue;
      const [px,py]=project(p.stop);
      if (Math.abs(px)>MAP_WIDTH/2+10 || py< -anchorY-11 || py>MAP_HEIGHT-anchorY+11) continue;
      ctx.fillStyle=p.color;
      ctx.beginPath();
      ctx.arc(px,py,11,0,Math.PI*2);
      ctx.fill();
      ctx.fillStyle='white';
      ctx.font='bold 14px system-ui';
      ctx.fillText(p.icon,px-5,py+5);
    }
    for(const post of roads.posts){
      if(!inRange(post))continue;
      const [px,py]=project(post);
      if(Math.abs(px)>anchorX+10||py< -anchorY-10||py>MAP_HEIGHT-anchorY+10)continue;
      ctx.fillStyle='#144eaa';
      ctx.strokeStyle='white';
      ctx.lineWidth=2;
      ctx.beginPath();
      ctx.moveTo(px-11,py-9);ctx.lineTo(px+11,py-9);ctx.lineTo(px+9,py+5);
      ctx.lineTo(px,py+13);ctx.lineTo(px-9,py+5);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle='#ffe579';ctx.font='bold 15px system-ui';ctx.fillText('★',px-7,py+5);
    }
    if (parked) {
      const [px,py]=project(parked);
      ctx.fillStyle='#245fba';
      ctx.fillRect(px-10,py-10,20,20);
      ctx.fillStyle='#fff';
      ctx.font='bold 15px system-ui';
      ctx.fillText('P',px-5,py+5);
    }
    if(stop&&!customer){
      ctx.beginPath();
      const [sx,sy]=project(stop);
      const radius=Math.hypot(sx,sy)<22?24:13;
      ctx.arc(sx,sy,radius,0,Math.PI*2);
      if(stop.stop&&Number.isFinite(stop.yaw)){
        ctx.save();
        ctx.translate(sx,sy);
        ctx.rotate(yaw-stop.yaw);
        ctx.moveTo(-7,-radius-2);
        ctx.lineTo(0,-radius-11);
        ctx.lineTo(7,-radius-2);
        ctx.restore();
      }
      ctx.strokeStyle='#ffca32';
      ctx.lineWidth=3;
      ctx.stroke();
    }
    if(customer){
      const [cx,cy]=project(customer);
      ctx.beginPath();
      ctx.arc(cx,cy,3*scale,0,Math.PI*2);
      ctx.fillStyle='#6be7bd40';
      ctx.fill();
      ctx.strokeStyle='#8affce';
      ctx.lineWidth=2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(...pin(customer,12),9,0,Math.PI*2);
      ctx.fillStyle='#c23651';
      ctx.fill();
      ctx.strokeStyle='white';
      ctx.lineWidth=3;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.moveTo(0,-18);
    ctx.lineTo(13,12);
    ctx.lineTo(0,7);
    ctx.lineTo(-13,12);
    ctx.closePath();
    ctx.lineJoin='round';
    ctx.strokeStyle='#102525';
    ctx.lineWidth=8;
    ctx.stroke();
    ctx.fillStyle='#32e7e4';
    ctx.fill();
    ctx.strokeStyle='#fff';
    ctx.lineWidth=3;
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#e7f2ed';
    ctx.font = 'bold 15px system-ui';
    if (!route.ratedOffset) {
      ctx.save();
      ctx.translate(MAP_WIDTH/2,26);
      ctx.fillStyle='#102d29';
      ctx.beginPath();
      ctx.arc(0,0,20,0,Math.PI*2);
      ctx.fill();
      ctx.fillStyle='#ffde73';
      ctx.beginPath();
      ctx.arc(north[0]*15,north[1]*15,3.5,0,Math.PI*2);
      ctx.fill();
      ctx.fillStyle='#fff';
      ctx.fillText('B',-5,5);
      ctx.restore();
    }
  }, [roads, route, x, z, yaw, gps, parked,events,customer,stop]);
  return <button type="button" className="dat-map" onClick={onOpen} aria-label="Mở bản đồ khám phá"
    aria-keyshortcuts="M" aria-haspopup="dialog" title="Mở bản đồ khám phá (M)">
    <canvas ref={ref} width={MAP_WIDTH} height={MAP_HEIGHT} aria-hidden="true" />
    <kbd aria-hidden="true">M</kbd>
    {time&&<time aria-label="Giờ trong game">{time}</time>}
  </button>;
}

const mapPoints = points => points.map(({ x, z }) => `${x},${z}`).join(' ');

import {stationQuote} from './game/road-care.js';
import {recordWear} from './game/garage.js';

function tariff(p,car,site){
  if(!p||site.pump==null||['dat-road-bike','dat-city-bike'].includes(p.vehicle))return '';
  const q=stationQuote(recordWear(p,car),site.pump);
  return ' · '+q.label+' · Đầy '+q.cost.toLocaleString('vi-VN')+' ₫';
}
export function DatMapDialog({ canPilot, graph,limits,hazard,albumOwner,parkOpen,setParkOpen,canPark,christmas=true,fuelPlan,toPump,shareJourney,startJourney,progress,profile,net, events=[],parked, stamps, dialog, open, career, onClose, route, car, trail, region, gps, waypoint, selectPoint, rescue }) {
  const passage=passagePin(car.coastalTrip);
  const origin=passage?.from??(route.national?regionAt(car):cityAt(car));
  const city=passage?.name??cities[origin].name;
  const [ids,setIds]=useState([origin,origin==='hn'?'bn':'hn']);
  useEffect(()=>{
    if(open)setIds(prev=>passage?[passage.from,passage.to]:[origin,prev.at(-1)===origin?(origin==='bn'?'hn':'bn'):prev.at(-1)]);
  },[open,origin,passage?.to]);
  const [mode,setMode]=useState('auto');
  const [focusPin,setFocusPin]=useState(null);
  const localZoom = region?.includes('Bùi Xá') ? 1.7 : 1;
  const [zoom, setZoom] = useState(localZoom);
  const [overview,setOverview]=useState(false);
  const atlas=(!net||route.national)&&!overview&&zoom<.04;
  const end=destinations[ids.at(-1)];
  const preview=useMemo(()=>open&&atlas&&route.national&&end&&graph&&['auto','road'].includes(mode)
    ?previewTrip(graph,car,end,hazard,limits):null,[open,atlas,route,end,graph,mode,hazard,limits,car.x,car.z]);
  const stageRef=useRef(null);

  const [offset, setOffset] = useState({ x: 0, z: 0 });
  const [dragging, setDragging] = useState(false);
  useEffect(()=>{
    const stage=stageRef.current;
    if(!open||!stage)return;
    function wheel(e){
      if(e.ctrlKey||e.metaKey||!e.deltaY)return;
      e.preventDefault();
      const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?400:1);
      const factor=Math.exp(-Math.max(-120,Math.min(120,pixels))*(zoom<=.5?.005:.002));
      changeZoom(factor);
    }
    stage.addEventListener('wheel',wheel,{passive:false});
    return ()=>stage.removeEventListener('wheel',wheel);
  },[open,overview,parkOpen,atlas,zoom,net]);
  const close = useRef(null);
  const drag = useRef(null);
  useEffect(() => {
    if (open) close.current?.focus();
    else {
      drag.current = null;
      setDragging(false);
      setOffset({ x: 0, z: 0 });
      setOverview(false);
      setFocusPin(null);setZoom(localZoom);
    }
  }, [open, localZoom]);
  const map = useMemo(() => ({
    main: mapPoints(route.main.points),
    branches: route.sideRoads.map(branch => ({
      points: mapPoints(branch.points), trail: branch.kind === 'trail', width: branch.width * 2,
    })),
    buildings: route.objects.filter(object => object.kind === 'building' || object.kind === 'delivery-building'),
    village: route.objects.find(object => object.style === 'place-name' && object.text === 'BÙI XÁ'),
  }), [route]);

  const services=useMemo(()=>route.national?[...serviceAccess(route),...restStops]:serviceAccess(route),[route]);
  const localPlaces=useMemo(()=>[...tripStops,...(route.places??[]),...(route.churches??[]),...(route.parks??[]),...(route.cityLots??[]),...(route.airport??[]),...(route.railway??[])], [route]);
  const location=useMemo(()=>(passage?'Xe tại bến '+cities[passage.from].name:null)??(origin==='hn'?'Cửa ngõ phía Đông · '+Math.round(Math.hypot(car.x-cityStops.hn.x,car.z-cityStops.hn.z))+' m tới mốc Hà Nội':positionLabel(car,region,localPlaces)),[passage?.name,localPlaces,region,Math.round(car.x),Math.round(car.z)]);
  const locator={title:city+' · '+location,'data-world-x':Math.round(car.x),'data-world-z':Math.round(car.z)};
  if (!open) {
    return <dialog {...locator} ref={dialog} className="dat-map-dialog" aria-labelledby="dat-map-title" onClose={onClose} />;
  }

  const { left, right, top, bottom } = route.bounds;
  const marker=atlas&&passage?worldPoint(passage):car;
  const view=worldView(zoom,marker);
  const width=overview?right-left+48:view.w,height=overview?bottom-top+48:view.h;
  const centerX=overview?(left+right)/2:view.x,centerZ=overview?(top+bottom)/2:view.z;

  function home(){
    setFocusPin(null);
    setOverview(false);setOffset({x:0,z:0});setZoom(localZoom);
  }
  function goLocal(site){
    const point=services.find(s=>s.id===site.id)?.stop??site.stop??site;
    selectPoint(point,site.name||site.label);
    setFocusPin(null);
    setOverview(false);
    setOffset({x:point.x-car.x,z:point.z-car.z});
    setZoom(1);
  }
  function locateIsland(pin){
    setFocusPin(pin.name);
    const at=worldPoint(pin);
    setOverview(false);
    setZoom(countryZoom*28);
    setOffset({x:at.x-marker.x,z:at.z-marker.z});
  }
  function country(){
    setFocusPin(null);
    setOverview(false);setOffset({x:0,z:0});setZoom(countryZoom);
  }
  const x0 = centerX + offset.x - width / 2;
  const z0 = centerZ + offset.z - height / 2;
  const markerScale = Math.max(width, height * 1.5) / 720;
  const visibleBuildings = map.buildings.filter(({ x, z }) =>
    x >= x0 - 15 && x <= x0 + width + 15 && z >= z0 - 15 && z <= z0 + height + 15);
  function pan(x, z) {
    if(atlas){
      const nw=worldPoint({x:0,y:0}),se=worldPoint({x:510,y:540});
      setOffset({x:Math.max(nw.x-centerX,Math.min(se.x-centerX,x)),z:Math.max(nw.z-centerZ,Math.min(se.z-centerZ,z))});
      return;
    }
    setOffset({
      x: Math.max(left - centerX, Math.min(right - centerX, x)),
      z: Math.max(top - centerZ, Math.min(bottom - centerZ, z)),
    });
  }
  function startDrag(event) {
    if (!event.isPrimary || event.button !== 0) return;
    const scale = event.currentTarget.getScreenCTM()?.a;
    if (!scale) return;
    drag.current = { place:event.target.closest('[data-place]')?.dataset.place, id: event.pointerId, x: event.clientX, y: event.clientY, offset, scale };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  }
  function moveDrag(event) {
    const start = drag.current;
    if (start?.id !== event.pointerId) return;
    if (!start.moved && Math.hypot(event.clientX-start.x,event.clientY-start.y)<5) return;
    start.moved = true;
    pan(start.offset.x - (event.clientX - start.x) / start.scale,
      start.offset.z - (event.clientY - start.y) / start.scale);
  }
  const courts=open&&!net?nearestCourts(route.parks??[],car):[];
  const nearestSites=new Map();
  for(const lot of route.cityLots??[]){
    const distance=Math.round(Math.hypot(lot.stop.x-car.x,lot.stop.z-car.z));
    if(distance<(nearestSites.get(lot.type)?.distance??Infinity))nearestSites.set(lot.type,{lot,distance});
  }
  const closest=new Map();
  for(const place of services){
    const distance=Math.round(Math.hypot(place.stop.x-car.x,place.stop.z-car.z));
    const key=place.rest?'rest':place.type??place.id;
    if(distance<(closest.get(key)?.distance??Infinity))closest.set(key,{place,distance});
  }
  const shortcuts=['rest','hospital','school','mall','flats','mill/staff','park-ticket','sen-resort','port-yard']
    .map(key=>closest.get(key)).filter(Boolean);
  const eventPlaces=events.map(e=>({
    id:'event/'+e.kind,label:e.name+' · '+e.region,
    stop:e.hazard?{x:e.stop.x-30*Math.cos(e.stop.angle),z:e.stop.z-30*Math.sin(e.stop.angle)}:e.stop
  }));
  function endDrag(event) {
    if (drag.current?.id !== event.pointerId) return;
    if (!drag.current.moved && event.type === 'pointerup') {
      const point = new DOMPoint(event.clientX,event.clientY).matrixTransform(event.currentTarget.getScreenCTM().inverse());
      if(atlas){
        const id=drag.current.place;
        if(id){setFocusPin(null);setIds(old=>[...old.slice(0,-1),id])}
        else if(Math.hypot(point.x-car.x,point.y-car.z)<21*markerScale)home();
        drag.current=null;setDragging(false);return;
      }
      const place = [...garageMarkers(route),...(route.churches??[]),...(route.haiVan?.sites??[]),...(route.expressway??[]),...(route.ports??[]),...farmMarkers(route),...(route.pass?.sites??[]),...(route.airport??[]),...(route.infrastructure??[]),...(route.railway??[]),...(route.district?[...route.district,resortStop]:[]),...(route.places??[]),...(route.parks??[]),...(route.cityLots??[])].find(p=>Math.hypot(p.stop.x-point.x,p.stop.z-point.y)<16*markerScale);
      const index=events.findIndex(e=>Math.hypot(e.x-point.x,e.z-point.y)<16*markerScale);
      selectPoint(eventPlaces[index]?.stop ?? services.find(s=>s.id===place?.id)?.stop ?? place?.stop ?? {x:point.x,z:point.y});
    }
    drag.current = null;
    setDragging(false);
  }
  function changeZoom(delta) {
    const base=overview?Math.min(600/(route.bounds.right-route.bounds.left+48),400/(route.bounds.bottom-route.bounds.top+48)):zoom;
    const next=Math.min(4,Math.max(net&&!route.national ? .5 : countryZoom,base*delta));
    if(overview||next===countryZoom||(zoom<.04)!==(next<.04)){setFocusPin(null);setOffset({x:0,z:0})}
    setOverview(false);setZoom(next);
  }
  if(parkOpen&&canPark)return <dialog ref={dialog} className="dat-map-dialog" aria-labelledby="dat-map-title" onClose={onClose}>
    <ParkMap car={car} waypoint={waypoint} back={()=>setParkOpen(false)} close={()=>dialog.current.close()}
      go={point=>{selectPoint(point);dialog.current.close()}}/>
  </dialog>;
  return <dialog {...locator} ref={dialog} className={'dat-map-dialog'+(atlas?' national-view':'')} aria-labelledby="dat-map-title" onClose={onClose}>
    <header className="dat-map-heading">
     {atlas?<><h2 id="dat-map-title">Bản đồ Việt Nam</h2><button className="button" onClick={home}>◎ Vị trí của tôi</button><button className="button" onClick={()=>dialog.current.close()}>Đóng</button></>:<>
      <div><h2 id="dat-map-title">{city} · {location}</h2>
        <p>{region ? `${region} · ` : ''}{passage?'Tàu khách · '+cities[origin].name+' ↔ '+cities[passage.to].name:waypoint ? gps ? (gps.detour?'Đi vòng tránh '+gps.detour+' · ':gps.caution?'Chú ý '+gps.caution+' · ':'')+Math.round(gps.metres) + ' m tới đích' : 'Chưa tìm được đường trong vùng đã tải' : 'Chạm lên đường để đặt đích'}</p></div>
      {fuelPlan&&<button className="fuel-route" onClick={toPump}>
        {fuelPlan.site.label} · {fuelPlan.metres} m
        <small>{fuelPlan.enough?'Dự kiến cần':'Có thể thiếu · cần khoảng'} {Math.ceil(fuelPlan.required)}%</small>
      </button>}
      {(!net||route.national)&&<button className="button" onClick={country}>Bản đồ Việt Nam</button>}
      {canPark&&<button className="button" onClick={()=>setParkOpen(true)}>Bản đồ công viên</button>}
      <select className="world-places" aria-label="Dẫn đường tới địa điểm" value="" onChange={event=>{
        if(event.target.value==='return-car'){selectPoint(parked.parkedAt);dialog.current.close();return}
        const place = services.find(s=>s.id===event.target.value.replace(/^desk:/,'')) ?? courts.find(c=>'sport:'+c.name===event.target.value)?.site ?? [...eventPlaces,...garageMarkers(route),...(route.churches??[]),...(route.haiVan?.sites??[]),...(route.expressway??[]),...(route.ports??[]),...farmMarkers(route),...(route.pass?.sites??[]),...(route.airport??[]),...(route.infrastructure??[]),...(route.railway??[]),...(route.district?[...route.district,resortStop]:[]),...route.places,...(route.parks??[]),...(route.cityLots??[])].find(p=>p.id===event.target.value.replace(/^desk:/,''));
        if (!place) return;
        selectPoint(place.stop,place.name??place.label);
        setOverview(false);
        setZoom(1);
        setOffset({x:place.stop.x-car.x,z:place.stop.z-car.z});
      }}>
        <option disabled value="">Chọn địa điểm</option>
        {parked?.parkedAt&&<option value="return-car">↩ Quay lại xe đã đỗ</option>}
        {!!closest.size&&<optgroup label="Dịch vụ · Đi xe rồi đi bộ đến cửa">
          {[...closest.values()].sort((a,b)=>a.distance-b.distance).map(({place,distance})=>
            <option key={place.id} value={place.id}>{place.label} · {distance} m{place.stop.access?' · '+accessLabel(place.stop.access,datHour(car)):''}</option>)}
        </optgroup>}
        {route.personalGarage&&<option value="player-garage">Gara của tôi · {Math.round(Math.hypot(garageStop.x-car.x,garageStop.z-car.z))} m</option>}
        {route.churches&&<optgroup label="Nhà thờ · T2–T7 18h · CN 16h, 18h, 20h · Đêm 24/12 21h">
          {route.churches.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}
        </optgroup>}
        {route.haiVan&&<optgroup label="Đèo và hầm Hải Vân">
          {route.haiVan.sites.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}
        </optgroup>}
        {route.expressway&&<optgroup label="Cao tốc Hồ Sen">
          {route.expressway.map(p=><option key={p.id} value={p.id}>{p.label} · {Math.round(Math.hypot(p.x-car.x,p.z-car.z))} m</option>)}
        </optgroup>}
        {route.ports&&<optgroup label="Bến phà Hồ Sen">
          {route.ports.map(p=><option key={p.id} value={p.id}>{p.label} · {Math.round(Math.hypot(p.x-car.x,p.z-car.z))} m</option>)}
        </optgroup>}
        {route.farms&&<optgroup label="Nông trại Đồng Nam">
          {farmMarkers(route).map(p=><option key={p.id} value={p.id}>{p.label} · {Math.round(Math.hypot(p.x-car.x,p.z-car.z))} m</option>)}
        </optgroup>}
        {route.pass&&<optgroup label="Ngoại thành">
          {route.pass.sites.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}
        </optgroup>}
        {route.airport&&<optgroup label="Sân bay Bắc Thành">
          {route.airport.map(p=><option key={p.id} value={p.id}>{p.label} · {Math.round(Math.hypot(p.x-car.x,p.z-car.z))} m</option>)}
        </optgroup>}
        {route.infrastructure?.length>0&&<optgroup label="Công trình giao thông">
          {route.infrastructure.map(p=><option key={p.id} value={p.id}>{p.label} · {Math.round(Math.hypot(p.x-car.x,p.z-car.z))} m</option>)}
        </optgroup>}
        {route.railway?.length>0&&<optgroup label="Đường sắt · Tàu qua vào giờ chẵn">
          {route.railway.map(p=><option key={p.id} value={p.id}>{p.label} · {Math.round(Math.hypot(p.x-car.x,p.z-car.z))} m</option>)}
        </optgroup>}
        {route.district&&<optgroup label="Đô thị Hồ Sen">{[...route.district,resortStop].map(p=><option key={p.id} value={p.id}>{!christmas&&p.id==='sen-0'?'Vòng xuyến Hồ Sen':p.label}</option>)}</optgroup>}
        {eventPlaces.length>0&&<optgroup label="Đang diễn ra">{eventPlaces.map(p=><option key={p.id} value={p.id}>{p.label}{tariff(profile,car,p)} · {Math.round(Math.hypot(p.stop.x-car.x,p.stop.z-car.z))} m</option>)}</optgroup>}
        {!!courts.length&&<optgroup label="Thể thao · Đi bộ vào sân để chơi">
          {courts.map(({kind,name,metres})=><option key={name} value={'sport:'+name}>{car.sportBest?.[kind]>=3?'✓ ':''}{name} · {metres} m</option>)}
        </optgroup>}
        {profile&&!profile.active&&!net&&<optgroup label="Nhận ca dịch vụ · Đi bộ vào quầy">
          {[...nearestSites.values()].map(({lot,distance})=>{
            const desk=serviceDesk(lot.type,profile);
            return desk&&<option key={lot.id} value={'desk:'+lot.id}>
              {desk.title} · {lot.label} · {distance} m{!cityOpen(lot.type,datHour(car))?' (đã đóng)':!desk.contract?' (chưa đủ điều kiện)':''}
            </option>;
          })}
        </optgroup>}
        {nearestSites.size>0&&<optgroup label="Địa điểm đô thị gần nhất">
          {[...nearestSites.values()].sort((a,b)=>a.distance-b.distance).map(({lot,distance})=>
            <option key={lot.id} value={lot.id}>{lot.label}{lot.type==='market'&&(marketFair(car)?' · Chợ cuối tuần đang mở':' · Chợ phiên T7, CN 6–12h')}{hours[lot.type]?' · '+schedule(lot.type)+(cityOpen(lot.type,datHour(car))?'':' (đã đóng)'):''} · {distance} m</option>)}
        </optgroup>}
        {!!route.parks?.length&&<optgroup label="Công viên và sân chơi">
          {[...route.parks].sort((a,b)=>Math.hypot(a.x-car.x,a.z-car.z)-Math.hypot(b.x-car.x,b.z-car.z))
            .slice(0,6).map(p=><option key={p.id} value={p.id}>{p.label}{p.court===false?' · Lật ô tìm cặp':''}{tariff(profile,car,p)} · {Math.round(Math.hypot(p.x-car.x,p.z-car.z))} m</option>)}
        </optgroup>}
        {route.places?.some(p=>p.regional)&&<optgroup label="Điểm đến vùng miền">
          {route.places.filter(p=>p.regional).sort((a,b)=>Math.hypot(a.x-car.x,a.z-car.z)-Math.hypot(b.x-car.x,b.z-car.z))
            .map(p=><option key={p.id} value={p.id}>{p.label}{tariff(profile,car,p)} · {Math.round(Math.hypot(p.stop.x-car.x,p.stop.z-car.z))} m</option>)}
        </optgroup>}
        {(route.places??[]).filter(p=>!p.regional).sort((a,b)=>Number(!!b.home)-Number(!!a.home) || Math.hypot(a.x-car.x,a.z-car.z)-Math.hypot(b.x-car.x,b.z-car.z))
          .map(p=><option key={p.id} value={p.id}>{p.label}{tariff(profile,car,p)}{['shop','market'].includes(p.kind) && !streetHours(p.kind,datHour(car)).open?' (đã đóng)':''} · {Math.round(Math.hypot(p.stop.x-car.x,p.stop.z-car.z))} m</option>)}
      </select>
      {net?.team.goal?.route?<button className="button button-light" onClick={()=>selectPoint(net.team.goal)}>GPS đoàn</button>:
        waypoint && <button className="button button-light" onClick={() => selectPoint(null)}>Xóa đích</button>}
      <button className="button button-light" onClick={rescue}>{career ? 'Về gara' : 'Về điểm xuất phát'}</button>
      <button ref={close} type="button" className="button button-light" aria-label="Đóng bản đồ"
        aria-keyshortcuts="M Escape" onClick={() => dialog.current.close()}><X size={19} /></button>
     </>}
    </header>
    {!atlas&&<>

    {shortcuts.length>0&&<nav className="service-links" aria-label="Điểm dịch vụ">
      {parked?.parkedAt&&<button onClick={()=>{selectPoint(parked.parkedAt);dialog.current.close()}}>↩ Về xe</button>}
      {shortcuts.map(({place,distance})=>{
        const hour=datHour(car),closed=place.type&&!cityOpen(place.type,hour);
        const busy=place.type&&activities(place,hour,car.drivingWeather,serviceWeekend(car)).length>0;
        return <button key={place.id} data-closed={!!closed} onClick={()=>{selectPoint(place.stop,place.label);dialog.current.close()}}>
          <strong>{place.label}</strong>
          <small>{distance} m · {closed?'Đã đóng':busy?'Có lịch hoạt động':place.rest?'Xăng · Sạc · Ăn uống · WC':place.stop.access?.name??'Quầy vé'}</small>
        </button>
      })}
    </nav>}
    <JourneyBook storageKey={journeyKey(route)} origin={car} waypoint={waypoint} progress={progress}
      places={[...eventPlaces,...services,...garageMarkers(route),...(route.churches??[]),...(route.haiVan?.sites??[]),...(route.expressway??[]),...(route.ports??[]),...farmMarkers(route),...(route.pass?.sites??[]),...(route.airport??[]),...(route.infrastructure??[]),...(route.railway??[]),...(route.district?[...route.district,resortStop]:[]),...(route.places??[]),...(route.parks??[]),...(route.cityLots??[])]}
      pilot={canPilot} select={(p,auto)=>{
        const site=services.find(s=>s.stop.x===p.x&&s.stop.z===p.z&&s.label===p.label);
        selectPoint(site?.stop??p,p.label,auto);dialog.current.close();
      }} start={startJourney} share={shareJourney}/>
    {stamps && <section className="discovery-book">
      <div><strong>{stamps.length === DAT_REGIONS.length ? 'Đã khám phá đủ 7 vùng' : 'Dấu khám phá · ' + stamps.length + '/7'}</strong>
        <span>Chọn vùng để dẫn đường. Dừng xe ở điểm ★ và nhận dấu trên thiết bị này.</span></div>
      <div>{DAT_REGIONS.map(id => {
        const nearest = route.places?.filter(p=>p.region===id).sort((a,b)=>
          Math.hypot(a.x-car.x,a.z-car.z)-Math.hypot(b.x-car.x,b.z-car.z))[0];
        const collected = stamps.includes(id);
        return <button type="button" key={id} disabled={!nearest} className={collected?'collected':''}
          title={nearest ? sights[id][0] : 'Chưa có điểm trong vùng đang tải'}
          onClick={()=>{ selectPoint(nearest.stop); setOverview(false); setZoom(1);
            setOffset({x:nearest.stop.x-car.x,z:nearest.stop.z-car.z}); }}>
          {collected?'✓':'★'} {frontierName(id)}
          <small>{nearest ? nearest.label : 'Ngoài bản đồ'}</small>
        </button>;
      })}</div>
    </section>}
    </>}
    <div ref={stageRef} className={'dat-map-stage'+(atlas?' atlas-geo':'')} title="Cuộn để thu phóng · Kéo để di chuyển">
      <svg viewBox={`${x0} ${z0} ${width} ${height}`} role="img" aria-label={location+". Kéo để di chuyển bản đồ."}
        className={dragging ? 'is-dragging' : undefined} onPointerDown={startDrag} onPointerMove={moveDrag}
        onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
        {atlas&&<g transform={mapTransform}>
          <CountryLayer preview={passage?null:preview} focusPin={focusPin} ids={passage?[passage.from,passage.to]:ids} mode={passage?'sea':mode} zoom={zoom/countryZoom}/>
        </g>}
        {!atlas&&<>
        {route.sectors?.filter(s=>s.route.bay).map(s=>{
          const span=s.route.main.points.at(-1).x;
          const shore=Array.from({length:60},(_,i)=>{
            const x=22+(span-44)*i/59;
            return [x,37+8*Math.sin(x/37)+5*Math.sin(x/19)];
          });
          return <polygon key={s.x} transform={`translate(${s.x} ${s.z})`} fill="#24778b"
            points={shore.concat([[span-22,206],[22,206]]).map(p=>p.join(',')).join(' ')} />;
        })}
        {route.district&&<g pointerEvents="none">
          <rect x="-512" y="595" width="69" height="91" rx="5" fill="#23695c"/>
          <text x="-478" y="611" textAnchor="middle" fontSize="6" fill="white">Phố ẩm thực</text>
          <text x="-478" y="651" textAnchor="middle" fontSize="6" fill="white">Sen Retreat</text>
          <rect x="-581" y="640" width="52" height="211" fill="#007791" rx="4"/>
          {['Hồ bơi','Hồ tạo sóng','Sông lười','Trượt nước'].map((name,i)=><text key={name} x="-555" y={[661,690,738,804][i]} fill="white" textAnchor="middle" fontSize="5">{name}</text>)}
          <path d="M -553 350 V 396 H -561 V 636" stroke="#ffdd91" strokeWidth="6" fill="none"/>
          {districts.map(({z,name,color})=><g key={name} transform={`translate(${avenueX} ${z})`}>
            <rect x="-31" y="-23" width="62" height="46" rx="5" fill={color}/>
            <text fill="white" textAnchor="middle" y="2" fontSize="5" textLength="56" lengthAdjust="spacingAndGlyphs">{name}</text>
          </g>)}
        </g>}
        {route.ports&&<g>
          <rect x="-365" y="410" width="80" height="200" fill="#24778b"/>
          <path d="M -385 480 H -265" stroke="#e9c879" strokeWidth="3" strokeDasharray="6 4"/>
        </g>}
        <g className="dat-map-buildings" fill="#ab9776">
          {visibleBuildings.map(building => {
            const { x, z, cos, sin, halfLength, halfWidth } = building.footprint;
            const w = Math.max(halfLength, markerScale * .85);
            const h = Math.max(halfWidth, markerScale * .85);
            return <rect key={`${x}:${z}`} x={-w} y={-h} width={w * 2} height={h * 2}
              transform={`translate(${x} ${z}) rotate(${Math.atan2(sin, cos) * 180 / Math.PI})`} />;
          })}
        </g>
        {route.churches?.map(({id,lot,label})=><rect key={id} x={lot.left} y={lot.top}
          width={lot.right-lot.left} height={lot.bottom-lot.top} rx={5}
          fill="#80374a" fillOpacity=".16" stroke="#a86772" strokeWidth="1.5">
          <title>{label} · 2,21 ha</title>
        </rect>)}
        </>}
        <g className="dat-map-roads" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {map.branches.map((branch, i) => <polyline key={i} points={branch.points}
            stroke={branch.trail ? '#997e5b' : '#859b90'} strokeWidth={atlas?Math.max(branch.width,markerScale*Math.min(.95,zoom*47)):branch.width} />)}
          <polyline points={map.main} stroke="#d4e2d9" strokeWidth={atlas?Math.max(8,markerScale*Math.min(1.6,zoom*90)):8} />
          {route.delivery && <rect x={DELIVERY_BAY.left} y={DELIVERY_BAY.top}
            width={DELIVERY_BAY.right - DELIVERY_BAY.left} height={DELIVERY_BAY.bottom - DELIVERY_BAY.top}
            fill="#ddbf67" />}
          {!passage&&<polyline points={mapPoints([...trail, car])} stroke="#64d6bd" strokeWidth="3" vectorEffect="non-scaling-stroke" />}
          {!passage&&gps && <polyline points={mapPoints(gps.points)} stroke="#ffae42" strokeWidth="5" vectorEffect="non-scaling-stroke" />}
        </g>
        {!atlas&&<>
        {[...garageMarkers(route),...(route.churches??[]),...(route.haiVan?.sites??[]),...(route.expressway??[]),...(route.ports??[]),...farmMarkers(route),...(route.pass?.sites??[]),...(route.airport??[]),...(route.infrastructure??[]),...(route.railway??[]),...(route.district?[...route.district,resortStop]:[]),...(route.cityLots??[]),...(route.parks??[]),...(route.places??[])].sort((a,b)=>Number(!!a.home)-Number(!!b.home)).map(p => <g key={p.id} transform={`translate(${p.stop.x} ${p.stop.z}) scale(${markerScale})`} style={{cursor:'pointer'}}>
          <title>{p.label}</title>
          {p.home && <text y="-19" textAnchor="middle" fontSize="14" fontWeight="700" fill="#ffdc82" stroke="#162f26" strokeWidth="4" paintOrder="stroke">{p.label}</text>}
          <circle r={p.home?14:11} fill={p.color} stroke="#fff" strokeWidth="1.4" />
          <text textAnchor="middle" y="4" fontWeight="bold" fontSize="12" fill="white">{p.region && stamps?.includes(p.region) ? '✓' : p.icon}</text>
        </g>)}
        {events.map(e=><g key={e.kind} transform={`translate(${e.x} ${e.z}) scale(${markerScale})`} style={{cursor:'pointer'}}>
          <circle r={12} fill={e.hazard?'#be4129':'#177762'} stroke="white" strokeWidth={2}/>
          <text fill="white" fontWeight="bold" y={5} textAnchor="middle">{e.hazard?'!':'★'}</text>
          <text y={-18} fontWeight="bold" textAnchor="middle" fill="#fff2cb" stroke="#18352f" strokeWidth="4" paintOrder="stroke">{e.name}</text>
        </g>)}
        </>}

        {net?.team.members.filter(m=>m.id!==net.room.sessionId&&!m.riding&&!m.away&&!net.blocked.includes(m.id)).map(m=>{
          const p=net.peers.get(m.id)??m;
          return <g key={m.id} transform={`translate(${p.x} ${p.z}) scale(${markerScale})`} pointerEvents="none">
            <circle r={9} fill="#236dc7" stroke="#fff" strokeWidth={2}/>
            <text y={-15} textAnchor="middle" fill="white" stroke="#183044" strokeWidth={4} paintOrder="stroke" fontSize={14}>{m.name}</text>
          </g>
        })}
        {!atlas&&passage&&<g pointerEvents="none">
          <polygon points={mapPoints(islandOutline(car.coastalTrip.r))} fill="#70ad6b" stroke="#ffe7a4" strokeWidth="3"/>
          <polyline points={mapPoints(Array.from({length:33},(_,i)=>car.coastalTrip.r.point(21+135*i/32,6+18*Math.sin(Math.PI*i/32))))}
            fill="none" stroke="#f9e49e" strokeDasharray="4 3" strokeWidth="1.4"/>
          <polyline points={mapPoints([car.coastalTrip.r.point(156,6),car.coastalTrip.r.point(172,6)])} stroke="#d49254" strokeWidth="3"/>
          <text x={car.coastalTrip.r.point(190,6).x} y={car.coastalTrip.r.point(190,6).z} textAnchor="middle" fill="white" stroke="#123b32" strokeWidth="2" paintOrder="stroke" fontSize="8">{cities[passage.to].name}</text>
        </g>}
        {!passage&&waypoint && <circle cx={waypoint.x} cy={waypoint.z} r={8*markerScale} fill="#ffae42" stroke="white" strokeWidth={2*markerScale} />}
        {!overview && map.village && <text x={map.village.x + 19 * markerScale} y={map.village.z - 19 * markerScale}
          fill="#f1e9d1" stroke="#172d26" strokeWidth={4 * markerScale} paintOrder="stroke"
          fontSize={17 * markerScale} fontWeight="700">Bùi Xá</text>}
        {!atlas&&parked && <g transform={`translate(${parked.x} ${parked.z}) scale(${markerScale})`}>
          <text y="-18" textAnchor="middle" fontSize="14" fill="white" stroke="#184478" strokeWidth="4" paintOrder="stroke">Xe của bạn</text>
          <circle r="7" fill="#245fba" stroke="white"/>
        </g>}
        <g data-player="true" transform={`translate(${marker.x} ${marker.z}) scale(${markerScale}) rotate(${-car.yaw * 180 / Math.PI})`}>
          <circle r="15" fill="#1d332e" opacity=".88" />
          <path d="M0 -11 7 8 0 4 -7 8Z" fill="#ffd46e" stroke="#17271e" strokeWidth="1.5" />
        </g>
        {atlas&&zoom>.012&&tripStops.map(p=><g key={p.name} transform={`translate(${p.x} ${p.z}) scale(${markerScale})`}>
          <circle r="3" fill="#ffdf89"/>
          {Math.hypot(p.x-car.x,p.z-car.z)>markerScale*22&&<text x="6" y="4" fontSize="12" fill="white" stroke="#0c302d" strokeWidth="3" paintOrder="stroke">{p.name}</text>}
        </g>)}
        {atlas&&<g pointerEvents="none" transform={`translate(${marker.x} ${marker.z}) scale(${markerScale})`}>
          <path d="M10 -10 L31 -41 H143" fill="none" stroke="#65ffe7" strokeWidth="2"/>
          <text x="33" y="-46" fontSize="15" fill="#81fff2" stroke="#052f39" strokeWidth="4" paintOrder="stroke">Bạn · {city}</text>
        </g>}
      </svg>
      <div className="dat-map-tools"  role="group" aria-label="Điều khiển bản đồ">
        <button type="button" className="button button-light" title={parked ? 'Về vị trí nhân vật' : 'Về vị trí xe'} aria-label={parked ? 'Về vị trí nhân vật' : 'Về vị trí xe'}
          onClick={home}><LocateFixed size={18} /></button>
        <button type="button" className="button button-light" title="Toàn cảnh" aria-label="Toàn cảnh"
          aria-pressed={overview} onClick={()=>{if(atlas)country();else{setOffset({x:0,z:0});setOverview(true)}}}><Maximize size={18} /></button>
        <button type="button" className="button button-light" aria-label="Phóng to"
          disabled={!overview && zoom >= 4} onClick={() => changeZoom(1.5)}><Plus size={18} /></button>
        <button type="button" className="button button-light" aria-label="Thu nhỏ"
          disabled={!overview && zoom <= (net&&!route.national ? .5 : countryZoom)} onClick={() => changeZoom(1 / 1.5)}><Minus size={18} /></button>
      </div>
    </div>
    {atlas?<Atlas passage={passage} preview={preview} origin={origin} available={!passage&&route.seed==='vdo3'&&!route.firstSector} startGPS={(id,boat)=>{
      if(boat){
        const r=scenicSites.find(s=>s.id===id);
        selectPoint({...r.point(0,6),access:{name:'Bến '+r.name,steps:[dockPoint(r)]}},'Bến '+r.name);
        dialog.current.close();return;
      }
      selectPoint({...destinations[id],cityId:id},cities[id].name);
      dialog.current.close();
    }} albumOwner={albumOwner} key={personal('vdo:atlas:1:guest')} storageKey={personal('vdo:atlas:1:guest')} {...{home,location,ids,setIds,mode,setMode,locateIsland,country,focusPin,localPlaces,goLocal}}/>:<footer className="dat-map-key">
      <span><i aria-hidden="true" /> {parked ? 'Bạn đang đi bộ' : 'Xe của bạn'}</span>
      <span><i aria-hidden="true" /> Đường đã đi</span>
      <span className="dat-map-building-key"><i aria-hidden="true" /> Nhà và công trình</span>
      <span>⚡ Xăng &amp; sạc · G Gara · P Bãi đỗ · S Showroom · B Bến xe · K Kho · C Cảng · T Trường lái</span>
    </footer>}
  </dialog>;
}
