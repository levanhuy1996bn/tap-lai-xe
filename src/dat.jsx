import {later} from './later.js';
import {atLanding} from './game/coast.js';
import {coastSnapshot,restoreCoast} from './game/coastal-save.js';
import {embark,portNear,routes as boatRoutes} from './game/landscapes.js';
import {regionAt,truckCuts} from './game/intercity.js';
import {places as cities} from './game/atlas.js';
import {accessLabel,nextAccess,returnAccess} from './game/service-access.js';
import {cityAt} from './game/world-map.js';
import {groundBoard} from './game/terminal.js';
import {airportJobs} from './game/airport.js';
import {Crossing} from './skiff.jsx';
import {TaxiStatus} from './taxi-pickup.jsx';
import {cancelTaxi,stepTaxi} from './game/taxi-pickup.js';
import {nearStop as nearbyTripStop,stops as tripStops} from './game/city-trips.js';
import {Courtyard} from './parish-courtyard.jsx';
import {ParishActivity} from './parish-activity.jsx';
import {inWildlife,dolphinShow,wildlifeAction,wildlifeTarget} from './game/wildlife.js';
import {nearGardenSeat,toggleGardenSeat} from './game/garden-life.js';
import {canReceive,joinCommunion} from './game/mass.js';
import {shrineAction,togglePrayer} from './game/shrine.js';
import {giftShopAt} from './game/gift-shop.js';
import {serviceAt} from './game/parish.js';
import {nearbyPew,togglePew} from './game/churches.js';
import {haiVanZone,tunnelZ,west,east} from './game/hai-van.js';
import {nearGarage,garageVehicle,lotZ} from './game/garage-lot.js';
import {parkPaths} from './game/park-guide.js';
import WorldMenu from './world-menu.jsx';
import {atCounter,atDealer,mountCycle,parkCycle} from './game/dealer.js';
import {swimAction,swimTarget} from './game/swimming.js';
import {doors} from './game/on-foot.js';
import {atLot,useEntry} from './game/courtyard.js';
import {nearbyBed,atHome,atStair,climbHome} from './game/walk-home.js';
import {climateAt} from './game/regional-light.js';
import {climateAtTime} from './game/climate.js';
import {nearestFuel,emergencyRefill} from './game/fuel-route.js';
import {premiumEngine} from './game/engine-sound.js';
import {supplies as roadSnacks} from './game/supplies.js';
import {atPump,tankLabel,pumpPosition} from './game/fuel.js';
import CarMusic from './car-music.jsx';
import {Music2} from 'lucide-react';
import {padInput} from './device-input.js';
import {stickInput} from './game/touch-stick.js';
import {SprintHud} from './time-trial.jsx';
import {updateRace} from './game/time-trial.js';
import {breakdownStep} from './game/breakdowns.js';
import {FailurePrompt,FailureSettings} from './breakdowns.jsx';
import {hitchAngle} from './game/semi.js';
import {Depot} from './depot.jsx';
import {Coupler} from './semi.jsx';
import {parkingBay,parkingFee} from './game/smart-parking.js';
import {admit} from './game/expressway.js';
import {boardFerry,ferryPrompt} from './game/ferry.js';
import {useGraphics} from './use-graphics.js';
import {seasonAt,seasonBook,collectSeason} from './game/journeys.js';
import {cameraMode,proximity,tripRecorder} from './game/vehicle-tech.js';
import {Remote,Replay} from './vehicle-tech.jsx';
import {shipments,shipmentStop,loadShipment,exchangeShipment} from './game/highland.js';
import ExploreModes from './explore-modes.jsx';
import {trafficWarning} from './game/road-care.js';
import {navigateToPage} from './game/routes.js';
import {shotNotice,cityAction,startActivity,boardPassengers} from './game/city-actions.js';
import {drivingMs} from './game/poll.js';
import {newId} from './uuid.js';
import {useVehicleSounds} from './vehicle-sounds.jsx';
import {lessons,firstStep} from './game/first-drive.js';
import {personal} from './game/cloud.js';
import './trip.css';
import {paradeAt,onAvenue,mascots} from './game/parade.js';
import {photoDefaults} from './game/photo.js';
import {explorationBikes,bikeControl,borrowBike,changeBikeMode,startBike} from './game/bicycle.js';
import {House,CheckCircle2,Smartphone,Bike,CarFront,MapPinned,Compass,CloudSun,Route,Building2,Trees,Wheat,Mountain,Waves,Factory,Sun,Layers,History} from 'lucide-react';
import {useProgress} from './account.jsx';
import {saveLobby} from './game/lobby.js';
import FootControls from './foot-controls.jsx';
import {readLook,readOutfit} from './game/appearance.js';
import {Visit} from './interior.jsx';
import {laneCue,bayCue,walkingRoute} from './game/trip-guidance.js';
import {clearForPlayer,jump,outfits, toggleOnFoot, walkKeys} from './game/on-foot.js';
import {careerPosition,handoffGuide,parkingHint} from './game/career.js';
import {inHomeBay} from './game/homes.js';
import { parkedInLot,streetHours } from './game/street-life.js';
import { readStamps, stampVisit } from './game/discovery.js';
import { useRoadEquipment, Windshield } from './road-equipment.jsx';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, Undo2, CornerUpLeft, CornerUpRight, ArrowLeft, ArrowRight, CircleAlert, Clock3, Flag, Maximize, Minimize, Settings } from 'lucide-react';
import {locationOnPath} from './exam-layout.js';
import {overTruckLimit,restricted} from './game/infrastructure.js';
import {floodDepth} from './game/storm.js';
import {activityAt,incidentAt,regionalEvents,safeEvents} from './game/region-events.js';
import {datPoint} from './dat-geometry.js';
import { datTrunkAt,datRoadWidth,advanceDat, resumeExploration, formatDatDistance as distance, newDatRun, generateDatExploration, prepareDatAhead } from './dat.js';
import { DAT_REGIONS, frontierBiome, frontierName } from './dat-frontier.js';
import {dirtLevel,cleanVehicle,inWashBay} from './game/maintenance.js';
import { nearbyService, serviceVehicle } from './game/living-world.js';
import { guildModel,models as convoyModels } from './game/convoy.js';
import { readWorld, saveWorld } from './game/world-save.js';
import { navigate, roadGraph, snapDestination, nextTurn } from './game/navigation.js';
import { DatMapDialog, DatMiniMap } from './dat-map.jsx';
import { loadDrivingSettings, saveDrivingSettings } from './driving-settings.js';
import {bikeDriver,driveBikeGPS,driveGPS,gpsDriver,updateGPSRoute} from './game/gps-driver.js';
import {resortTarget,visitResort} from './game/resort.js';
import {ticketAction,ticketLabel} from './game/winter-tickets.js';
import {ClimatePanel,useClimate} from './climate.jsx';
import { DAT_WEATHER, setWorldHour, datDayPart, datHour, datTimestamp } from './dat-clock.js';
import { isManual } from './manual-driving.js';
import { acceptsDriveGearKey, cancelDriveShift, continueDriveShift, driveShortcut, requestDriveShift,
  coldStart, toggleDriveEngine, toggleDriveHandbrake } from './drive-controls.js';
import {changeCycleView,nextView} from './game/camera-views.js';
import { CycleView, MobileHome, DriveControls, DriveHud, DriveMirrors, DriveViews, TOUCH_LAYOUT, viewsFor } from './drive-ui.jsx';
import DrivingSettingsPanel from './driving-settings-panel.jsx';
import { Simulator } from './simulator.jsx';
import { EXPLORATION_MODELS } from './vehicles.js';
const PhotoMode=later(()=>import('./photo-mode.jsx'));
const CareerPhone=later(()=>import('./career-phone.jsx'));
const CityMenu=later(()=>import('./city-menu.jsx'));
const GiftCounter=later(()=>import('./gift-counter.jsx'));
const ResortMenu=later(()=>import('./resort-menu.jsx'));

const SIM_DATE = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh',
});
const SIM_TIME = new Intl.DateTimeFormat('vi-VN', {
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Ho_Chi_Minh',
});
const RoadShowroom = React.lazy(()=>import('./fleet-gallery.jsx'));
const DEFAULT_INPUT = { throttle: false, brake: false, left: false, right: false, clutch: 0, slowClutch: false };
const landscapeIcons={city:Building2,plains:Wheat,steppe:Trees,desert:Sun,highlands:Mountain,coast:Waves,industry:Factory};

function GroundStatus({kind,site}){
  const [now,tick]=useState(Date.now);
  useEffect(()=>{
    const timer=setInterval(()=>tick(Date.now()),1000);
    return ()=>clearInterval(timer);
  },[]);
  const job=groundBoard(now).find(j=>j.kind===kind);
  const status=site?.flightAt?(now<site.flightAt?'Hạ cánh sau '+Math.ceil((site.flightAt-now)/1000)+' giây':'Đã hạ cánh'):job.status;
  return <p>{job.service} · {status} · {site?.label??job.route}</p>;
}

export function DatDrive({ convoy, mission, run, onExit, rescue, weather: mode, setWeather }) {
  const { car, route } = run;
  const delivery=route.pass&&car.shipment;
  const stop=delivery&&shipmentStop(route.pass,car);
  const gapToStop=stop?Math.hypot(car.x-stop.x,car.z-stop.z):Infinity;
  const [stamps,setStamps] = useState(() => readStamps());
  const [stampError,setStampError] = useState(false);
  const [journey,setJourney]=useState(null);
  const [fuelDetour,setFuelDetour]=useState(null);
  const setWaypoint=useCallback(point=>{setFuelDetour(null);setJourney(null);setDestination(point)},[]);
  const [selectedWaypoint, setDestination] = useState(() => mission?.free ? run.homeDestination ?? null : stop?.stop??null);
  useEffect(()=>{
    if(mission?.free&&run.homeDestination&&!mission.world?.panel){
      setWaypoint(run.homeDestination);
      delete run.homeDestination;
    }
  },[mission?.free,mission?.world?.panel,run,setWaypoint]);
  useEffect(()=>{
    if(mission?.free)run.worldDestination=selectedWaypoint?.cityId??null;
  },[run,mission?.free,selectedWaypoint]);
  const [saveFailed, setSaveFailed] = useState(false);
  const [parkOpen,setParkOpen]=useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const net=convoy?.net;
  const riding=net?.riding&&net.team.members.find(m=>m.id===net.riding);
  const visibleModel=React.useMemo(()=>{
    const v=riding?convoyModels.find(v=>v.id===riding.vehicle)??car.vehicle:car.vehicle;
    return riding?.guildCar?guildModel(v):v;
  },[car.vehicle,riding?.vehicle,riding?.guildCar]);
  const walking = !!car.onFoot;
  const tripStop=mission?.free?nearbyTripStop(car.onFoot??car):-1;
  const tripParking=mission?.phone?.profile.driver_life?.parking;
  const focus = car.onFoot ?? car;
  const crossing=car.coastalTrip;
  const portSite=route.national&&!net&&(crossing?.r??portNear(car));
  const courtyard=car.courtyard;
  const greeting=car.parish?.life?.speech;
  const sermon=greeting?greeting.actor.name+' · '+greeting.line:car.onFoot?.activity?.seat?.church&&car.parish&&!car.parish.silent&&(car.parish.mass?.cue?.line??(car.parish.mass?.audio!==null&&serviceAt(car.parish.mass?.audio??car.parish.time,car.parish.readings?.voice??car.parish.id).line));
  const attending=car.onFoot?.activity?.seat?.church&&car.parish?.mass;
  const invited=canReceive(car.parish,car.onFoot);
  const proceeding=!!car.onFoot?.activity?.procession;
  const giftButton=useRef(null);
  const parishShop=mission?.phone&&giftShopAt(car.onFoot,route);
  const prayer=shrineAction(route,car.onFoot);
  const pewAction=car.onFoot?.activity?.seat?.garden?'Đứng dậy':nearGardenSeat(route,car.onFoot)?'Ngồi ghế đá':car.onFoot?.activity?.seat?.church?attending?'Rời ghế':'Đứng dậy':nearbyPew(route,car.onFoot)?car.parish?.mass?.passion?'Tham dự nghi thức':car.parish?.mass?'Tham dự lễ':'Ngồi xuống':null;
  const [outfit,setOutfit]=useState(readOutfit);
  const [look,setLook]=useState(readLook);
  useEffect(()=>{
    const update=()=>{
      const shirt=readOutfit();
      setOutfit(shirt);setLook(readLook());setStamps(readStamps());
      if(car.onFoot)car.onFoot.outfit=shirt;
    };
    window.addEventListener('vdo-cloud',update);
    return ()=>window.removeEventListener('vdo-cloud',update);
  },[car]);
  const visit=useRef(null),cityButton=useRef(null);
  const [inside,setInside]=useState(null);
  useLayoutEffect(()=>{if(car.onFoot)car.onFoot.look=look;if(car.onFoot?.bike)car.onFoot.bike.appearance=look},[car,car.onFoot,car.onFoot?.bike,look]);
  const bike=car.onFoot?.bike;
  const phoneDialog=useRef(),capture=useRef();
  const [boarding,setBoarding]=useState(null);
  const [raising,setRaising]=useState(false);
  useEffect(()=>{
    if(!boarding)return;
    const id=setTimeout(()=>setBoarding(null),550);
    return ()=>clearTimeout(id);
  },[boarding]);
  useEffect(()=>{
    if(!raising)return;
    const id=setTimeout(()=>setRaising(false),360);
    return ()=>clearTimeout(id);
  },[raising]);
  const [photoMode,setPhotoMode]=useState(null);
  const photoCanvas=useRef();
  function toggleTool(){
    if(frozen||car.onFoot||!car.vehicle.action)return;
    if(!car.toolActive&&Math.abs(car.speed)>.1&&!car.vehicle.mobileTool){
      car.notice='Dừng xe để dùng thiết bị.';
    }else{
      car.toolActive=!car.toolActive;
      car.notice=car.vehicle.action+(car.toolActive?' · Đã bật':' · Đã tắt');
    }
    render(n=>n+1);
  }
  function startPhoto(){
    clear();
    setPhotoMode(photoDefaults(car,weather));
  }
  const [takingPhoto,setTakingPhoto]=useState(false);
  const [phonePage,setPhonePage]=useState(null);
  const [seenCaller,markSeen]=useState(null);
  useEffect(()=>{
    if(car.towing&&phonePage){setView('chase');phoneDialog.current?.close();setPhonePage(null)}
  },[car.towing,phonePage]);
  const [washing,setWashing]=useState(false);
  useEffect(()=>{
    if(!washing)return;
    const timer=setTimeout(()=>{setWashing(false);setView(washing.view)},2400);
    return ()=>clearTimeout(timer);
  },[washing]);
  const [menuOpen,setMenuOpen]=useState(false);
  const frozen=!!(mission?.world?.delivery||mission?.world?.panel||menuOpen||washing||mission?.busy||mission?.complete);
  const shared=net?.team.goal?.route;
  const target = mission?.target ?? convoy?.goal;
  useEffect(() => { if (target || mission?.complete || convoy) setWaypoint(target??null); }, [target?.x,target?.z,!!mission?.complete,net?.team.goal?.token]);
  const customer=walking&&!bike&&mission?.recipient;
  useEffect(()=>{if(customer)setWaypoint(target)},[!!customer,target]);
  const guide=customer&&handoffGuide(focus,customer);
  const waypoint=fuelDetour??(customer&&selectedWaypoint===target?customer:selectedWaypoint);
  const atGarage=mission?.free&&route.personalGarage&&nearGarage(focus);
  const released=route.personalGarage?.departing&&Math.abs((car.careerCycle?car.parkedCycle??car.onFoot:car).z-lotZ)>18;
  useEffect(()=>{if(released)mission?.world?.restock()},[released]);
  useEffect(()=>{if(atGarage&&waypoint?.garage)setWaypoint(null)},[atGarage,waypoint,setWaypoint]);
  const parkedModel=atGarage&&garageVehicle(route,car.onFoot);
  const findingCar=walking&&(waypoint?.parked||(!bike&&waypoint?.garage));
  const park=waypoint?.park;
  const parkGuide=useMemo(()=>park&&walking?parkPaths(route,park):null,[route,park,walking]);
  const walkPark=useMemo(()=>parkGuide&&!car.voyage&&!focus.ride&&!focus.slide?parkGuide(focus):null,
    [parkGuide,car.voyage,focus.ride,focus.slide,Math.round(focus.x*3),Math.round(focus.z*3)]);
  useEffect(()=>{
    if(park&&focus.admission?.id===park.id)setWaypoint(null);
  },[park,focus.admission?.id,setWaypoint]);
  const entryGuide=walking&&!bike&&waypoint?.access;
  const retrace=findingCar&&waypoint.returnAccess;
  const footGoal=walkPark?park:retrace?nextAccess(retrace,focus):findingCar?waypoint:entryGuide?nextAccess(entryGuide,focus):customer;
  const entryGuideGap=entryGuide&&Math.hypot(focus.x-footGoal.x,focus.z-footGoal.z);
  const walkingToCustomer=!!walkPark||findingCar||!!entryGuide||(customer&&waypoint===customer);
  useEffect(()=>{
    if(!walking&&selectedWaypoint?.parked)setWaypoint(target??null);
  },[walking,selectedWaypoint,target,setWaypoint]);
  const career = Boolean(mission);
  const footAt=useMemo(()=>walking&&route.exploration?locationOnPath(route.main,focus).at:null,
    [walking,route,Math.floor(focus.x/12),Math.floor(focus.z/12)]);
  const sector = route.sectorAt?.(footAt??run.progress);
  const landscape = route.frontier && frontierBiome(route.seed, focus.x, focus.z, route.regions);
  const biome = landscape ?? sector?.route.biome ?? 'plains';
  const climate=route.exploration&&route.sectors?climateAt(route,focus):biome;
  const [stored, setPreferences] = useState(loadDrivingSettings);
  const climateModel=useClimate(car,climate,mode,setWeather,{net,career,locked:!!(run.race||run.tutorial||!route.exploration&&!net)});
  const weather=climateModel.weather;
  const hour=datHour(car);
  const dolphin=walking&&focus.z>657&&focus.z<837&&inWildlife(focus.x,focus.z)&&dolphinShow(hour);
  const [season]=useState(()=>seasonAt());
  const [collected,markSeason]=useState(()=>seasonBook().includes(season.name));
  // Use the same RPC snapshot on both ends, including the host. Local camera
  // position must not pick a different blocked road on either side of a junction.
  const host=net?.team?.members.find(m=>m.id===net.team.host);
  const anchorPoint=host??focus;
  const gridX=Math.round(anchorPoint.x/640),gridZ=Math.round(anchorPoint.z/640);
  const sharedCell=useMemo(()=>({x:gridX*640,z:gridZ*640}),[gridX,gridZ]);
  const zone=net?climateAt(route,sharedCell):route.pass?climate:biome;
  const roadWeather=net&&climateModel.auto?climateAtTime(climateModel.ms,zone,false).weather:weather;
  const activity=net?null:activityAt(hour),incident=incidentAt(zone,hour,roadWeather);
  const localEvents=route.exploration&&!!sector&&(!net||!!host);
  const planned=useMemo(()=>{
    if(!localEvents)return [];
    const center=datPoint(route.main,sector.at+85);
    const cell=sharedCell;
    const useCell=net||(route.pass&&zone==='highlands')||Math.hypot(cell.x-center.x,cell.z-center.z)>570;
    const anchor=useCell?cell:center;
    return regionalEvents(route,anchor,zone,activity,incident,datRoadWidth)
      .map(e=>e.kind==='festival'?{...e,name:season.name,colors:season.colors}:e);
  },[route,localEvents,sector?.at,sharedCell,zone,activity,incident,net]);
  const [events,showEvents]=useState([]);
  useLayoutEffect(()=>{
    const next=localEvents?safeEvents(car.streetEvents,planned,car):[];
    car.streetEvents=next;
    showEvents(old=>old.length===next.length&&old.every((e,i)=>e===next[i])?old:next);
  },[car,planned,net?.team,Math.floor(focus.x/24),Math.floor(focus.z/24)]);
  const depthCm=Math.round(floodDepth(car.rainLevel??0)*100);
  const hazard=events.find(e=>e.hazard);
  const nearbyEvent=events.find(e=>Math.hypot(e.x-focus.x,e.z-focus.z)<120);
  const festival=events.find(e=>e.kind==='festival'&&Math.hypot(e.stop.x-focus.x,e.stop.z-focus.z)<=12);
  const atFestival=!!festival&&!walking&&Math.abs(car.speed)<.1&&activity==='festival';
  useEffect(()=>{
    if(atFestival&&!collected)markSeason(collectSeason(season.name));
  },[atFestival,collected,season]);
  const needGraph = mapOpen || Boolean(waypoint);
  const useBypass=route.pass&&!walking&&!bike&&(car.vehicle.commercial||car.vehicle.licence==='C1');
  const graph = useMemo(() => {
    if(!needGraph)return null;
    return roadGraph(useBypass?{...route,sideRoads:route.sideRoads.filter(r=>r!==route.pass.summit)}:route);
  }, [route, needGraph,useBypass]);
  const journeyProgress=journey?(journey.index+1)+'/'+journey.stops.length:null;
  function visitStop(stops,index){
    const point=stops[index];
    setFuelDetour(null);
    setJourney({stops,index});
    setDestination(snapDestination(graph,point)??point);
  }
  // Re-route only after moving into a different four-metre cell.
  const heavyBan=!walking&&!run.race&&!run.tutorial&&restricted(hour,car.vehicle,car.freight);
  const truck=overTruckLimit(car.vehicle,car.freight);
  const limits=useMemo(()=>[...(heavyBan?route.infrastructure?.filter(s=>s.kind==='limit')??[]:[]),
    ...(route.national&&truck&&!walking?truckCuts:[])],[route,truck,walking,heavyBan]);
  const canPlanFuel=route.exploration&&(!career||mission?.free)&&!net&&!walking&&!run.race&&!run.tutorial;
  const fuelPlan=useMemo(()=>mapOpen&&canPlanFuel?nearestFuel(route,graph,car,hazard,
    limits):null,
    [mapOpen,canPlanFuel,route,graph,car,hazard,limits]);
  const roadPlan = useMemo(() => waypoint && !walkingToCustomer ? navigate(graph, focus, waypoint,hazard,
    limits) : null,
    [graph, waypoint,walkingToCustomer,hazard,limits, Math.floor(focus.x/4), Math.floor(focus.z/4)]);
  const roadGps=roadPlan?.blocked?null:roadPlan;
  const canPilot=!net&&!run.race&&!run.tutorial&&!mission?.trial&&!car.ferry&&!car.skiff&&!mission?.exchange&&
    (!walking||!!bike&&!bike.side);
  const startPilot=()=>{
    if(!roadGps||!canPilot)return;
    clear();
    if(bike)pilot.current=bikeDriver({...roadGps,origin:{x:car.onFoot.x,z:car.onFoot.z}},waypoint,car.onFoot);
    else{
      enableSignal();setSignal(null);
      pilot.current={...gpsDriver({...roadGps,origin:{x:car.x,z:car.z}},waypoint),car};
    }
    render(n=>n+1);
    focusDriving();
  };
  const togglePilot=()=>{
    if(!pilot.current)return startPilot();
    clear();
    pilot.current=null;
    render(n=>n+1);
    focusDriving();
  };
  // "Tự lái" in the map starts once the dialog has closed and a route exists.
  const autoStart=useRef(null);
  useEffect(()=>{
    if(!autoStart.current||mapOpen||!roadGps)return;
    if(performance.now()-autoStart.current<8000)startPilot();
    autoStart.current=null;
  },[mapOpen,roadGps]);
  useEffect(() => {
    if (career || net || run.tutorial) return;
    const write = () => setSaveFailed(!saveWorld(run, mode));
    write();
    const timer = setInterval(write, 5000);
    // A mobile browser may discard a background tab before pagehide fires.
    const checkpoint=()=>{if(document.hidden)write()};
    document.addEventListener('visibilitychange',checkpoint);
    window.addEventListener('pagehide', write);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange',checkpoint);
      window.removeEventListener('pagehide', write);
      saveWorld(run, mode);
    };
  }, [run, mode, career, net]);
  const manual = isManual(car.vehicle);
  const [view, setView] = useState(()=>{
    try{
      const saved=localStorage.getItem('vdo:drive-view:'+car.vehicle.id);
      if(viewsFor(car.vehicle).some(v=>v.id===saved))return saved;
    }catch{}
    return 'chase';
  });
  useEffect(()=>{
    if(!walking&&!riding&&!washing&&viewsFor(car.vehicle).some(v=>v.id===view)){
      try{localStorage.setItem('vdo:drive-view:'+car.vehicle.id,view)}catch{}
    }
  },[car.vehicle.id,view,walking,riding,washing]);
  const passengerView=useRef();
  useEffect(()=>{
    if(riding&&passengerView.current==null){passengerView.current=view;setView('driver')}
    else if(!riding&&passengerView.current!=null){setView(passengerView.current);passengerView.current=null}
  },[riding?.id]);

  const premium=premiumEngine(car.vehicle);
  const preferences=useMemo(()=>premium?{...stored,engineSound:stored.premiumSound??true}:stored,[stored,premium]);
  const [manualSignal, setSignal] = useState(null);
  const [hazards, setHazards] = useState(null);
  useEffect(()=>{
    if(car.flashCrash){car.flashCrash=false;setHazards(performance.now())}
  });
  const warning=trafficWarning(car);
  const [belt, setBelt] = useState(false);
  const [expanded, setExpanded] = useState(() => !!mission?.world || window.matchMedia(TOUCH_LAYOUT).matches);
  const [touchLayout, setTouchLayout] = useState(() => window.matchMedia(TOUCH_LAYOUT).matches);
  useEffect(() => {
    const query = window.matchMedia(TOUCH_LAYOUT);
    const update = () => setTouchLayout(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const [clutchPosition, setClutchPosition] = useState(0);
  const settingsDialog = useRef(null);
  const drivingViewport = useRef(null);
  const mapDialog = useRef(null);
  const showroom = useRef(null);
  const [visiting,setVisiting]=useState(false);
  const trail = useRef([{ x: car.x, z: car.z }]);
  const trailSpacing = useRef(3);
  const clutchPositionRef = useRef(0);
  const wheel = useRef(null);
  const pilot=useRef(null);
  const signal=pilot.current?.blink??manualSignal;
  const pendingGear = useRef(null);
  useEffect(() => saveDrivingSettings(stored), [stored]);
  const graphics=useGraphics(preferences);
  const player=useRef(null);
  const [musicOpen,setMusicOpen]=useState(false);
  const musicState=useRef({duck:false});
  const settings=useMemo(()=>({...graphics,weather,musicState,reflection:climateModel.options.reflection}),[graphics,weather,climateModel.options.reflection]);
  const [, render] = useState(0);
  const ferryKey=personal('vdo:ferry:1:'+car.vehicle.id);
  const ferryEnabled=route.national&&!net&&(!mission||mission.free);
  useEffect(()=>{
    if(!ferryEnabled)return;
    let last=null;
    try{
      last=localStorage.getItem(ferryKey);
      if(restoreCoast(car,last,outfit))render(n=>n+1);
    }catch{car.notice='Không đọc được vé tàu trên máy này'}
    function save(){
      const next=coastSnapshot(car);
      if(next===last)return;
      try{
        if(next)localStorage.setItem(ferryKey,next);
        else localStorage.removeItem(ferryKey);
        last=next;
      }catch{car.notice='Không lưu được vé tàu trên máy này'}
    }
    const timer=setInterval(save,500);
    window.addEventListener('pagehide',save);
    window.addEventListener('offline',save);
    return ()=>{clearInterval(timer);window.removeEventListener('pagehide',save);window.removeEventListener('offline',save);save()};
  },[car,ferryKey,ferryEnabled]);

  const session = useRef(car);
  const residentProfile=mission?.phone?.profile;
  useEffect(()=>{
    if(!residentProfile)return;
    car.residentContext={home:residentProfile.home,driver_life:{household:residentProfile.driver_life?.household},passenger:residentProfile.active?.npc};
    car.nextNeighbors=0;
    return ()=>{delete car.residentContext};
  },[car,residentProfile]);
  session.current=car;
  const inputs = useRef({ ...DEFAULT_INPUT });
  const {honk,hornButton,enableSignal}=useVehicleSounds(car.vehicle,settings,hazards??signal?.since,frozen||walking||!!net?.riding||car.done);
  const camera=riding?view:cameraMode(view,car,settings);
  const recording=useMemo(()=>settings.recordDrive?tripRecorder():null,[settings.recordDrive,run]);
  const supportsFailures=route.exploration&&!net&&!car.careerCycle&&!mission?.trial&&!run.tutorial&&!car.vehicle.serviceBus;
  const failuresOn=!!(supportsFailures&&preferences.breakdowns);
  const updateTech=(key,value)=>setPreferences(old=>({...old,[key]:value}));
  const remote=!net&&<Remote car={car} settings={settings} update={updateTech}/>;
  const equipment = useRoadEquipment(car, weather, frozen, inputs, biome, camera, settings.roadVolume,hornButton,belt,settings,route,!!warning||!!run.tutorial,net);
  const mirrorRefs = useRef([]);
  const held = useRef(new Map());
  const compact = touchLayout && expanded;
  const [portrait, setPortrait] = useState(() => window.matchMedia('(orientation: portrait)').matches);
  const stick = useRef(null),shiftAt=useRef(0);
  const syncInputs = useCallback(() => {
    const active = new Set(held.current.values());
    // A rider may press the new direction before releasing the old one.
    // Resolve by press order across both arrow keys, WASD and touch pointers.
    if(car.onFoot?.bike&&active.has('left')&&active.has('right')){
      let latest;
      for(const action of held.current.values()){
        if(action==='left'||action==='right')latest=action;
      }
      active.delete(latest==='right'?'left':'right');
    }
    const steering=car.onFoot?null:wheel.current;
    inputs.current = {
      pushBack:active.has('pushBack'),frontBrake:active.has('frontBrake'),bothBrakes:active.has('bothBrakes'),
      sprint: active.has('sprint'), lookLeft:active.has('lookLeft'), lookRight:active.has('lookRight'),
      throttle: active.has('throttle'), brake: active.has('brake'),
      left: steering !== null ? Math.max(0, -steering) : active.has('left'),
      right: steering !== null ? Math.max(0, steering) : active.has('right'),
      clutch: active.has('clutch') ? 1 : clutchPositionRef.current,
      slowClutch: active.has('slowClutch'), touchSteering: steering !== null, mobileControls: touchLayout,
    };
    if(car.onFoot&&stick.current)Object.assign(inputs.current,stickInput(stick.current,car.onFoot.bike));
  }, [car,touchLayout]);
  const updateControl = useCallback((source, action, down) => {
    if(down&&settings.touchPulse&&(String(source).startsWith('foot')||source===action)&&!held.current.has(source))navigator.vibrate?.(9);
    if (down) held.current.set(source, action);
    else held.current.delete(source);
    syncInputs();
  }, [syncInputs,settings.touchPulse]);
  const moveStick=useCallback(vector=>{stick.current=vector;syncInputs()},[syncInputs]);
  const clear = useCallback(() => {
    held.current.clear();
    stick.current=null;
    inputs.current = { ...DEFAULT_INPUT };
    wheel.current = null;
    clutchPositionRef.current = 0;
    setClutchPosition(0);
    pendingGear.current = null;
    cancelDriveShift(car);
  }, [car]);
  useEffect(() => {
    if(frozen||mapOpen||phonePage||musicOpen)clear();
  },[clear,frozen,mapOpen,phonePage,musicOpen]);
  useEffect(()=>{
    document.addEventListener('visibilitychange',clear);
    return ()=>document.removeEventListener('visibilitychange',clear);
  },[clear]);
  useEffect(() => {
    const orientation = window.matchMedia('(orientation: portrait)');
    const update = () => {
      clear();
      setPortrait(orientation.matches);
    };
    orientation.addEventListener('change', update);
    return () => orientation.removeEventListener('change', update);
  }, [clear]);
  const changeGear = useCallback(gear => {
    pilot.current=null;
    pendingGear.current = requestDriveShift(car, gear, padInput(inputs.current));
    render(value => value + 1);
  }, [car]);
  const changeEngine = useCallback(() => {
    pilot.current=null;
    toggleDriveEngine(car, padInput(inputs.current));
    render(value => value + 1);
  }, [car]);
  const changeHandbrake = useCallback(() => {
    pilot.current=null;
    toggleDriveHandbrake(car, padInput(inputs.current));
    render(value => value + 1);
  }, [car]);
  const toggleSignal = useCallback(direction => {
    enableSignal();
    const since = performance.now();
    setSignal(current => current?.direction === direction ? null : { direction, since });
  }, [enableSignal]);
  const toggleHazards = useCallback(() => {
    enableSignal();
    const since = performance.now();
    setHazards(current => current === null ? since : null);
  }, [enableSignal]);
  const toggleBelt = useCallback(() => setBelt(current => !current), []);
  const focusDriving = useCallback(() => drivingViewport.current?.focus({ preventScroll: true }), []);

  const taxiBusy=car.taxiPickup?.trip||car.taxiPickup?.status==='payment';
  const canChangeSeat = !taxiBusy&&!car.skiff&&!car.ferry && !mission?.trial && !(car.boardUntil>car.datClock) && !run.tutorial && (!net||(!net.riding&&!net.team.members.some(m=>m.riding===net.room.sessionId))) && !mission?.exchange && !run.completed && (route.exploration || career);
  const canWalk=canChangeSeat&&!frozen;
  const parade=canWalk&&walking&&route.district&&!car.onFoot.ride&&!car.onFoot.admission&&!phonePage&&!photoMode&&onAvenue(car.onFoot)?paradeAt(car.datClock):null;
  const beside=parade&&Math.hypot(car.onFoot.x-parade.x,car.onFoot.z-parade.z)<6;
  const resort=route.district&&!net&&mission?.phone&&resortTarget(car);
  const swimControl=route.district&&!net&&swimTarget(car.onFoot);
  const lotEntryPrompt=atLot(route,car.onFoot);
  const rideAction=swimControl?.label||(route.district&&wildlifeTarget(car.onFoot)?.label)||resort?.label||ticketLabel(car.onFoot,car.parkPass,car);
  const ticket=mission?.phone?.profile.road?.parking;
  const changeSeat = useCallback((fromMenu=false) => {
    if(car.onFoot?.ride?.park||run.route.showroom?.exchange)return;
    if (!(fromMenu===true?canChangeSeat:canWalk) || atHome(route,car.onFoot)) return;
    const entry=atLot(route,car.onFoot);
    if(entry&&!entry.label&&entry.z<3.46)return;
    if(entry?.label){
      useEntry(entry,car.onFoot);
      clear();render(v=>v+1);focusDriving();return;
    }
    if(route.district&&!net&&mission?.phone&&visitResort(car)){clear();render(v=>v+1);focusDriving();return}
    if(route.district&&!net&&swimAction(car,q=>clearForPlayer(route,car,q))){clear();render(v=>v+1);focusDriving();return}
    if(route.district&&!net&&wildlifeAction(car)){clear();render(v=>v+1);focusDriving();return}
    if(route.district&&!net&&ticketAction(car,mission?.phone)){clear();render(v=>v+1);focusDriving();return}
    if(parishShop){
      clear();
      giftButton.current?.click();
      focusDriving();
      return;
    }
    if(car.onFoot?.activity?.procession)return;
    if((fromMenu!==true&&joinCommunion(car.parish,car.onFoot))||togglePrayer(route,car.onFoot)||togglePew(route,car.onFoot)||toggleGardenSeat(route,car.onFoot)){
      clear();
      car.notice='';
      render(v=>v+1);
      focusDriving();
      return;
    }
    if(mission?.free&&mission.world&&garageVehicle(route,car.onFoot)){
      clear();
      mission.world.collectCar();
      return;
    }
    if(!car.onFoot&&!car.failure&&mission?.free&&route.district){
      const spot=parkingBay(car);
      if(spot&&ticket?.id!==spot.id){
        car.notice=ticket?'Trả vé cũ trước khi lấy vé mới.':'Lấy vé trước khi xuống xe trong ô đỗ.';
        render(v=>v+1);
        return;
      }
    }
    if(!car.onFoot&&!car.failure&&mission?.recipient){
      const reason=parkingHint(car,target);
      if(reason){car.notice=reason;render(v=>v+1);return}
    }
    if(car.pedestrian)return;
    if(mission?.phone?.profile.driver_life?.parking){
      car.notice='Mở Chuyến đi để nhận lại xe gửi.';
      render(n=>n+1);
      return;
    }
    if(car.parkedCycle){
      if(mountCycle(car)){
        delete car.freshKeys;
        car.justCollected=true;
        clear();
      }else car.notice='Đến cạnh xe để lên xe.';
    }else if (car.onFoot?.bike) {
      if(changeBikeMode(run.route,car)) clear();
    } else if (toggleOnFoot(run,outfit,mission?.recipient&&!car.failure?mission.kind:null)) {
      if(car.freshKeys&&!car.onFoot){
        delete car.freshKeys;
        car.justCollected=true;
        car.engineOn=true;
        car.notice='Đã nổ máy · Giữ phanh chân, vào số và nhả phanh tay để lái về nhà.';
      }
      clear();
      setBelt(false);
      setBoarding(car.doorStep.person);
      car.parkedAt=car.onFoot?{x:car.onFoot.x,z:car.onFoot.z,parked:true,label:parkingBay(car)?.id??'Vị trí xuống xe'}:null;
      if(car.parkedAt)car.parkedAt.returnAccess=returnAccess(waypoint?.access,car.parkedAt);
      if (car.onFoot) honk(false);
    }
    render(v=>v+1);
    focusDriving();
  },[waypoint,mission?.phone,parishShop,mission?.world?.collectCar,mission?.free,ticket,route,canChangeSeat,canWalk,run,outfit,clear,car,honk,focusDriving,target,mission?.kind,!!mission?.recipient]);

  const phoneEnabled=!taxiBusy&&!car.skiff&&!car.ferry&&!!mission?.phone && !frozen && !mission.exchange;
  const openPhone=useCallback((page='home')=>{
    if(!phoneEnabled || mapDialog.current?.open || settingsDialog.current?.open || showroom.current?.open)return;
    clear();
    honk(false);
    markSeen(mission?.caller?.id);
    setRaising(!!car.onFoot&&!car.onFoot.bike&&!car.onFoot.carrying);
    setPhonePage(page);
  },[phoneEnabled,clear,honk,car,mission?.caller?.id]);
  const closePhone=useCallback(()=>{
    phoneDialog.current?.close();
    setTakingPhoto(false);
    setRaising(false);
    setPhonePage(null);
    focusDriving();
  },[focusDriving]);

  const toggleMusic=useCallback(()=>{
    if(!player.current.open){clear();honk(false);setMusicOpen(true)}
    player.current.toggle();
  },[clear,honk]);
  const openMap = useCallback(() => {
    if (run.completed || settingsDialog.current?.open || mapDialog.current?.open) return;
    clear();
    mapDialog.current.showModal();
    setMapOpen(true);
  }, [run, clear]);

  useLayoutEffect(() => {
    function keydown(event) {
      if(car.skiff)return;
      if(photoCanvas.current||document.querySelector(".world-panel,[data-handing-keys]"))return;
      if (document.querySelector(".world-menu[open],.trade-dialog[open]") || event.ctrlKey || event.metaKey || event.altKey || car.done || visit.current?.open || showroom.current?.open || settingsDialog.current?.open) return;
      if(!mapDialog.current?.open&&!phoneDialog.current?.open&&!event.repeat){
        if(event.code==='KeyP'){event.preventDefault();toggleMusic();return}
        if(['BracketLeft','BracketRight'].includes(event.code)){
          event.preventDefault();player.current.step(event.code==='BracketLeft'?-1:1);return;
        }
      }
      if(player.current?.open)return;
      if((mapDialog.current?.open||phoneDialog.current?.open)&&event.target.closest?.('input,textarea,select,[contenteditable]'))return;
      if(event.code==='KeyT' && phoneEnabled && !event.repeat){
        event.preventDefault();
        if(phoneDialog.current?.open)closePhone();
        else openPhone();
        return;
      }
      if(phoneDialog.current?.open)return;
      if (mapDialog.current?.open) {
        if (event.code === 'KeyM' && !event.repeat) {
          event.preventDefault();
          mapDialog.current.close();
        }
        return;
      }
      if (event.target.closest?.('select, input, textarea')
        && (event.target.type !== 'range' || event.code.startsWith('Arrow'))) return;
      if(net?.riding&&event.code!=='KeyM')return;
      if(cityButton.current&&event.code===(car.onFoot&&!car.onFoot.bike?'KeyF':'KeyG')){
        event.preventDefault();
        if(!event.repeat)cityButton.current.click();
        return;
      }
      if ((event.code==='Enter'||event.code==='NumpadEnter') && canWalk) {
        if(event.target.closest?.('button,a,[contenteditable],summary')&&!event.target.closest('.seat-button'))return;
        event.preventDefault();
        if (!event.repeat) changeSeat();
        return;
      }
      if (car.onFoot && event.code !== 'KeyM') {
        const mount=car.onFoot.bike;
        if(!frozen&&mount&&!mount.side&&event.code==='KeyX'&&(!mount.vehicle.motor||event.shiftKey)){
          event.preventDefault();
          if(!event.repeat){changeCycleView(mount);render(n=>n+1)}
          return;
        }
        if(!event.repeat && !frozen && bikeControl(car.onFoot.bike,event.code)){
          event.preventDefault();
          render(n=>n+1);
          return;
        }
        const bike=car.onFoot.bike;
        if(event.code==='Space'&&!bike){
          // A button reached with Tab keeps its own Space key.
          if(event.target.closest?.('button,a,summary')?.matches(':focus-visible'))return;
          event.preventDefault();
          if(!event.repeat&&!frozen)jump(car);
          return;
        }
        const action = (bike&&!bike.side&&event.code==='ArrowDown'?'pushBack':null) || (bike && ({Space:'bothBrakes',KeyF:'frontBrake'})[event.code]) || walkKeys[event.code];
        if (action) {
          event.preventDefault();
          if(action==='sprint'&&!event.repeat)shiftAt.current=event.timeStamp;
          if (!event.repeat || !held.current.has(event.code)) {
            // A fresh keydown supersedes a stale press if the OS missed keyup.
            held.current.delete(event.code);
            updateControl(event.code,action,true);
          }
        }
        return;
      }
      if(event.code==='KeyU'&&car.vehicle.action){
        if(!event.repeat)toggleTool();
        return;
      }
      if (['KeyL', 'KeyJ', 'KeyK'].includes(event.code)) {
        event.preventDefault();
        if (event.repeat) return;
        if (event.code === 'KeyL') equipment.toggleLights();
        if (event.code === 'KeyJ') equipment.toggleWipe();
        if (event.code === 'KeyK') honk(true);
        return;
      }
      if (event.code === 'KeyM') {
        event.preventDefault();
        if (!event.repeat) openMap();
        return;
      }
      const { pedal, gear, signal, action } = driveShortcut(event, manual);
      if (!pedal && !gear && !signal && !action) return;
      event.preventDefault();
      if (pedal) {
        updateControl(event.code, pedal, true);
      } else if (gear) {
        syncInputs();
        if (acceptsDriveGearKey(event, gear, pendingGear.current)) changeGear(gear);
      } else if (!event.repeat) {
        syncInputs();
        if (signal) toggleSignal(signal);
        if (action === 'engine') changeEngine();
        if (action === 'parking') changeHandbrake();
        if (action === 'belt') toggleBelt();
        if (action === 'hazards') toggleHazards();
        if (action === 'view') setView(current => nextView(session.current.vehicle,current));
      }
    }
    function keyup(event) {
      if (event.code === 'KeyK') honk(false);
      if (!held.current.has(event.code)) return;
      if (event.code === 'Space') event.preventDefault();
      updateControl(event.code, null, false);
      // Holding Shift runs. A quick tap keeps running until the next tap.
      if(event.code.startsWith('Shift')&&car.onFoot&&!car.onFoot.bike)
        updateControl('run-lock','sprint',!held.current.has('run-lock')&&event.timeStamp-shiftAt.current<250);
    }
    window.addEventListener('keydown', keydown, true);
    window.addEventListener('keyup', keyup, true);
    window.addEventListener('blur', clear);
    return () => {
      window.removeEventListener('keydown', keydown, true);
      window.removeEventListener('keyup', keyup, true);
      window.removeEventListener('blur', clear);
    };
  }, [toggleMusic,phoneEnabled,openPhone,closePhone,changeSeat, canWalk, equipment, honk, car, changeEngine, changeGear, changeHandbrake, clear, manual, openMap, syncInputs, toggleBelt, toggleHazards, toggleSignal, updateControl]);
  const toggleExpanded = useCallback(() => {
    clear();
    setExpanded(current => !current);
  }, [clear]);
  useEffect(() => {
    if (!expanded) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function close(event) {
      if (!mission?.world && event.code === 'Escape' && !player.current?.open && !phoneDialog.current?.open && !showroom.current?.open && !settingsDialog.current?.open && !mapDialog.current?.open) toggleExpanded();
    }
    window.addEventListener('keydown', close);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', close);
    };
  }, [expanded, toggleExpanded,!!mission?.world]);

  useEffect(() => {
    let idle, retry;
    const schedule = () => {
      if (idle !== undefined || document.hidden) return;
      if (window.requestIdleCallback) idle = window.requestIdleCallback(tick, { timeout: 100 });
      else tick();
    };
    const tick = () => {
      idle = retry = undefined;
      if (!mapDialog.current?.open && prepareDatAhead(run)) {
        retry = window.setTimeout(() => { retry = undefined; schedule(); }, 16);
      }
    };
    const timer = window.setInterval(() => {
      if (retry === undefined) schedule();
    }, 300);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(retry);
      if (idle !== undefined) window.cancelIdleCallback(idle);
    };
  }, [run]);

  const [traffic,setTraffic] = useState(true);
  useEffect(()=>{
    if(!net)return;
    const timer=setInterval(()=>{
      if(!net.connected||net.riding)return;
      net.pose(hazards!=null?'both':signal?.direction??null);
    },drivingMs.pose);
    return ()=>clearInterval(timer);
  },[net,car,hazards,signal]);
  const driveRoute=useRef(null);
  driveRoute.current={waypoint,roadGps};
  const step = useCallback((input, dt) => {
    if (player.current?.open||run.race?.finished||photoCanvas.current||visit.current?.open || frozen || phoneDialog.current?.open || showroom.current?.open || mapDialog.current?.open || settingsDialog.current?.open) return;
    if(net){
      if(!net.connected||net.riding)return;
      net.input=input;
    }
    run.car.trafficQuality = traffic ? settings.quality : 'off';
    run.car.drivingWeather = weather;
    const boarding=run.car.boardUntil>run.car.datClock;
    const controls = boarding?{...input,throttle:false,brake:true,brakeLevel:1,weather}:{ ...input, weather };
    const driver=pilot.current;
    if(driver){
      const current=driveRoute.current;
      if(driver.bike?car.onFoot!==driver.bike||!car.onFoot.bike||net||run.race:car.onFoot||net||run.race||driver.car!==car)pilot.current=null;
      else if(driver.bike){
        updateGPSRoute(driver,current);
        driveBikeGPS(driver,run,controls,dt);
        if(driver.done){pilot.current=null;render(n=>n+1)}
      }
      else if(!boarding){
        updateGPSRoute(driver,current);
        driveGPS(driver,run,controls,dt);
        if(driver.done){pilot.current=null;render(n=>n+1)}
        else if((driver.blink?.direction??null)!==driver.indicator){
          driver.blink=driver.indicator?{direction:driver.indicator,since:performance.now()}:null;
          render(n=>n+1);
        }
      }
    }
    if(settings.freeSpeedAssist&&mission?.free&&!mission.trial&&!run.tutorial&&!run.race&&!net&&!driver&&
      !car.onFoot&&!car.skiff&&!car.ferry&&car.speed>0&&car.roadLimit>0&&car.speed*3.6>=car.roadLimit){
      controls.throttle=false;
    }
    const distance=run.distanceDriven;
    if(failuresOn&&car.failure){
      const limit=car.failure.kind==='puncture'?4:2;
      if(Math.abs(car.speed)>=limit)controls.throttle=false;
      if(Math.abs(car.speed)>limit+1){controls.brake=true;controls.brakeLevel=1;}
    }
    if(car.taxiPickup)stepTaxi(run,dt);
    advanceDat(run, controls, dt);
    if(run.race)updateRace(run,dt);
    if(failuresOn||car.failure||car.serviceDistance)breakdownStep(car,failuresOn,run.distanceDriven-distance,dt);
    if(car.shot&&car.datClock>=car.shot.start+1&&!car.shot.reported){
      car.shot.reported=true;
      car.notice=shotNotice(car);
    }
    if (run.car.onFoot) return;
    pendingGear.current = continueDriveShift(run.car, pendingGear.current, input);
  }, [run, weather, traffic, settings.quality, settings.freeSpeedAssist, mission?.free, mission?.trial, net, frozen, failuresOn]);

  const [moved,setMoved]=useState(false);
  const [finished,setFinished]=useState(false);
  const stage=run.tutorial?firstStep(car,belt,moved,inputs.current.brake):0;
  useEffect(()=>{if(stage===6)setFinished(true)},[stage]);
  const report = useCallback(() => {
    if(run.tutorial&&car.speed>1&&inputs.current.throttle)setMoved(true);
    const points = trail.current;
    const last = points.at(-1);
    const actor=car.onFoot??car;
    if (Math.hypot(actor.x - last.x, actor.z - last.z) >= trailSpacing.current) {
      points.push({ x: actor.x, z: actor.z });
      if (points.length >= 6000) {
        trail.current = points.filter((_, i) => i % 2 === 0 || i === points.length - 1);
        trailSpacing.current *= 2;
      }
    }
    render(value => value + 1);
  }, [car]);

  const metres = Math.floor(bike ? bike.metres : run.distanceDriven);
  const inHaiVan = route.haiVan && haiVanZone(focus) && focus.z < tunnelZ+55;
  const region = crossing&&!crossing.river?(crossing.phase==='island'?boatRoutes[crossing.r.id][1]:crossing.r.name+' ↔ '+boatRoutes[crossing.r.id][1]):route.frontier?.national?cities[regionAt(focus)].name:route.seed==='vdo3'&&cityAt(focus)==='hn'?'Hà Nội':inHaiVan ? (focus.z < tunnelZ-10 ? 'Đèo Hải Vân'
    : focus.x>=west && focus.x<=east && Math.abs(focus.z-tunnelZ)<10 ? 'Hầm Hải Vân' : 'Chân đèo Hải Vân')
    : route.pass && focus.z < -900 ? (route.pass.near(focus.x,focus.z)?'Đèo Mây':'Ngoại thành') : landscape ? frontierName(landscape) : route.regions ? sector?.route.title : sector && run.progress - sector.at >= (sector.route.destinationAt ?? Infinity)
    ? 'Phố ven sông' : sector?.route.title;
  // Refresh for moving obstacles even when the player is standing still.
  const footRoute=useMemo(()=>walkPark|| (walkingToCustomer?walkingRoute(focus,footGoal,
    point=>clearForPlayer(route,car,point)):null),
    [walkPark,walkingToCustomer,route,car,footGoal?.x,footGoal?.z,Math.floor(focus.x*5),Math.floor(focus.z*5),
      guide?.metres<=3,Math.floor(car.datClock*2)]);
  const gps=walkingToCustomer?footRoute:roadGps;
  const footArrow=footRoute?.points[1]&&handoffGuide(focus,footRoute.points[1]).arrow;
  const walkLabel=guide&&(footRoute?.arrived?'Đã đến người nhận':
    footArrow?footArrow+' '+(footRoute.points.length>2?'Đi vòng':'Người nhận')+' · '+Math.ceil(footRoute.metres)+' m':
    walkingToCustomer&&guide.metres<=24?'Chờ lối đi trống':guide.arrow+' Người nhận · '+Math.ceil(guide.metres)+' m');
  useEffect(()=>{
    if(journey&&!fuelDetour&&!mapOpen&&roadGps?.metres<10&&Math.hypot(focus.x-waypoint.x,focus.z-waypoint.z)<12){
      if(journey.index+1<journey.stops.length)visitStop(journey.stops,journey.index+1);
      else setJourney(null);
    }
  },[journey,fuelDetour,mapOpen,roadGps,waypoint,Math.round(focus.x),Math.round(focus.z)]);
  const turn = roadGps && nextTurn(roadGps.points);
  const position=careerPosition(car);
  const house=mission?.free && route.places?.find(p=>p.home && Math.hypot(p.x-position.x,p.z-position.z)<17);
  useEffect(()=>{if(car.justCollected&&!atDealer(run))delete car.justCollected},[run,car,Math.round(focus.x),Math.round(focus.z)]);
  const keyDistance=car.freshKeys&&walking?Math.min(...(car.parkedCycle?[car.parkedCycle]:doors(car).map(d=>d.outside)).map(d=>Math.hypot(focus.x-d.x,focus.z-d.z))):Infinity;
  const nearKeys=keyDistance<1.55;
  const residence=mission?.free&&atHome(route,car.onFoot);
  const bed=nearbyBed(residence,car.onFoot);
  const toggleRest=()=>{
    clear();
    if(car.onFoot.resting)delete car.onFoot.resting;
    else if(bed){car.onFoot.resting=bed;car.onFoot.moving=car.onFoot.running=false}
    render(v=>v+1);focusDriving();
  };
  const land=house&&mission.lots[house.home].land;
  const purchase=house&&(land??mission.lots[house.home].price);
  const shop=!mission?.trial&&walking&&(!bike||!!bike.side&&Math.abs(bike.speed)<.08)&&!net&&route.places?.find(p=>(p.regional||['shop','market'].includes(p.kind))&&
    Math.hypot(p.x-focus.x,p.z-focus.z)<7 && (p.regional||streetHours(p.kind,datHour(car)).open));
  const place = house || (!car.careerCycle && nearbyService(car,route.places ?? []));
  const restArea=walking&&!bike&&!net&&!mission?.trial&&route.places?.find(site=>{
    if(!site.layBy||Math.abs(site.x-focus.x)>15)return false;
    const counter=pumpPosition(site,0,6);
    return Math.hypot(counter.x-focus.x,counter.z-focus.z)<7;
  });
  const hours = place && ['shop','market'].includes(place.kind) && streetHours(place.kind,datHour(car));
  const electric = car.vehicle.motor === 'electric';
  const disabled = car.energy <= 0 || car.damage >= 100;
  const repairCost = place?.kind==='garage' && mission?.repairCost ? mission.repairCost(car) : null;
  const service = place?.kind === 'energy' ? electric ? 'Sạc đầy' : 'Đổ đầy' : place?.kind === 'garage' ? 'Sửa xe' : null;
  const washSite=!mission?.trial&&place?.kind==='garage'&&!walking&&!net&&!run.tutorial&&!car.vehicle.serviceBus;
  const dirty=washSite&&dirtLevel(car)>0;
  const aligned=washSite&&inWashBay(car,place);
  const washButton=washSite&&<button disabled={!dirty||!aligned||Math.abs(car.speed)>.1||mission?.busy} onClick={async()=>{
    if(!dirty||!inWashBay(car,place)||Math.abs(car.speed)>.1)return;
    clear();
    const from=dirtLevel(car);
    if(mission?.phone?.online&&!(await mission.phone.act('wash','wash')))return;
    car.washFrom=from;car.washStart=performance.now();
    cleanVehicle(car);
    setWashing({view});setView('chase');
    if(!career)saveWorld(run,mode);
    focusDriving();
  }}>{!dirty?'Xe sạch':!aligned?'Tấp sát lề phía biển G':Math.abs(car.speed)>.1?'Dừng để rửa':'Rửa xe · '+Math.ceil(dirtLevel(car))+'% bẩn'}</button>;
  const fuelStop=place?.kind==='energy'&&car.damage<100&&(!disabled||atPump(place,car))&&!walking&&!mission?.trial&&!net&&!frozen&&!mission?.exchange&&!mission?.complete;
  const needsService = place?.kind==='garage'&&(car.damage>0||dirty);
  const smartBay=route.district&&!walking&&!net&&!mission?.trial&&parkingBay(car);
  const fee=ticket&&parkingFee(ticket);
  const toll=!walking&&!car.tollPass&&car.tollApproach;
  const paying=useRef(false);
  async function settle(pass){
    if(!pass||paying.current||car.tollPass||car.tollApproach?.key!==pass.key||
      (pass.manual&&Math.abs(car.speed)>=.1))return;
    paying.current=true;
    try{
      if(pass.amount&&career&&!await mission.phone.act('toll',pass.key)){
        car.tollRetry=pass.key;
        return;
      }
      admit(car,pass);
      car.tollRetry=null;
      focusDriving();
    }finally{paying.current=false}
  }
  const queued=car.tollQueued;
  useEffect(()=>{
    if(queued&&!frozen&&!car.tollRetry&&toll?.key===queued.key&&mission?.balance>=queued.amount)void settle(queued);
  },[queued,frozen,toll?.key,mission?.balance]);
  const tollText=toll&&(toll.entering?'Vào trạm '+toll.gate.label+(career?' · 10 ₫/m':''):
    'Ra trạm '+toll.gate.label+' · '+toll.metres+' m · '+(career?toll.amount.toLocaleString('vi-VN')+' ₫':'Miễn phí'));
  const ferry=route.ports&&!net&&!run.tutorial&&!mission?.trial&&!frozen&&(!walking||bike)&&
    ferryPrompt(car,career,mission?.balance);
  async function getTicket(){
    if(!ferry?.port||car.ferry)return;
    clear();
    if(career&&!await mission.phone.act('ferry',ferry.port.id))return;
    boardFerry(car,ferry.port);
    focusDriving();
  }
  const action=!car.skiff&&!ferry&&!mission?.trial&&route.exploration&&!net&&!run.tutorial&&!frozen&&!mission?.exchange&&
    (walking||!career||mission.free)&&cityAction(route,car);
  function interact(){
    const current=cityAction(route,car);
    if(!current||current.kind!==action.kind||current.site!==action.site)return;
    clear();
    if(current.kind==='bank80'&&mission?.phone){openPhone('wallet');return}
    if(current.kind==='resident'){car.greeting=current.site.id;openPhone('household');return}
    if(current.kind==='rail-hall'){openPhone('rail');return}
    if(current.kind==='showroom'){
      if(mission?.world)return;
      setVisiting(true);showroom.current.showModal();return;
    }
    if(current.kind==='bus')boardPassengers(car,current.site);
    else{
      startActivity(car,current);
      if(!['rest','stop','exercise'].includes(current.kind)){
        setInside({...current,cityAction:true,label:current.site.label});
        visit.current.showModal();
        return;
      }
    }
    render(v=>v+1);
    focusDriving();
  }
  const trigger=action&&(action.kind!=='rail-hall'||phoneEnabled)&&!(mission?.world&&action.kind==='showroom')&&<button className="city-action" ref={cityButton} onClick={interact}>
    {walking&&!bike?'F':'G'} · {action.label}</button>;
  const showPlace=!restArea&&!(mission?.world&&place?.kind==='showroom')&&!fuelStop&&!toll&&!ferry&&!car.highway?.plaza&&!(walking&&trigger)&&(!career||mission?.free&&!service)&&place&&!frozen&&
    !(walking&&place.kind==='energy')&&!(place.kind==='station'&&(trigger||car.boardUntil>car.datClock));
  const stopDistance=mission?.target&&Math.hypot(position.x-target.x,position.z-target.z);
  const recipientSide=!walking&&mission?.recipient&&stopDistance<=25
    ? handoffGuide(car,mission.recipient).side : null;
  const nearStop=mission?.target&&waypoint===target&&stopDistance<=30;
  const assist=!walking&&!riding&&settings.parkingAssist&&!mission?.exchange?proximity(car,route):null;
  const gap=assist?.distance;
  const sensorText=Number.isFinite(gap)?(car.gear==='R'?'Sau':'Trước')+' · '+(gap<.35?'DỪNG':gap.toFixed(1)+' m'):null;
  const showGps=(waypoint&&!walkingToCustomer)||sensorText;
  const maneuver=showGps&&!nearStop&&gps?.metres>=10&&turn;
  const duckMusic=!!((maneuver&&turn.metres<=35)||(mission?.caller&&seenCaller!==mission.caller.id));
  musicState.current.duck=duckMusic;
  const bay=(!walking&&mission?.recipient||mission?.boarding)&&waypoint===target;
  const approach=bay&&(nearStop||!turn||turn.metres>stopDistance+5)
    ? bayCue(position,target,stopDistance):null;
  const lane=maneuver&&!walking&&!riding&&!approach&&datTrunkAt(route,run.progress)
    ? laneCue(car,datPoint(route.main,run.progress),gps.points,turn):null;
  const ahead=waypoint?.cityId&&gps?.points.find(p=>Math.hypot(p.x-focus.x,p.z-focus.z)>8);
  const reverseCourse=ahead&&((ahead.x-focus.x)*Math.sin(focus.yaw)+(ahead.z-focus.z)*Math.cos(focus.yaw)>4);
  const Direction=reverseCourse?Undo2:!maneuver?ArrowUp:maneuver.side==='trái'?CornerUpLeft:CornerUpRight;
  const clock = new Date(datTimestamp(car));
  const switchTrip = <button type="button" className="button button-light" onClick={onExit}>
    <ArrowLeft size={16} /> {run.tutorial ? "Thoát chuyến tập" : net ? "Rời phòng" : run.race ? "Rời giải" : mission?.trial ? "Về gara" : career ? "Về bảng việc" : "Thoát khám phá"}
  </button>;

  return <main className="shell dat-shell trip-live">
    <header className="intro">
      <div><h1>{bike?bike.vehicle.label:net?'Đoàn xe':mission?.title ?? route.title}<span>.</span></h1><p>{car.careerCycle?mission.detail:bike?'Xe mượn · Ô tô vẫn ở điểm đỗ trên bản đồ.':net?'Mở M để xem bản đồ. Trưởng đoàn chọn điểm hẹn chung.':mission?.detail ?? route.detail}</p>{airportJobs[mission?.kind]&&<GroundStatus kind={mission.kind} site={mission.site}/>}</div>
      <div className="dat-run-actions">
        {switchTrip}
      </div>
    </header>
    <section style={{'--pad-size':settings.padSize+'px','--pad-lift':settings.padLift+'px','--pad-alpha':settings.padOpacity/100}} data-contrast={settings.highContrast} data-walk-right={settings.walkRight} className={'sim dat-sim hud-' + settings.hud + (car.careerCycle ? ' career-cycle' : '') + ' steer-' + settings.steerMode + (expanded ? ' sim-expanded' : '') + (compact ? ' compact-sim' : '')}
      aria-label="Lái xe khám phá">
      {compact&&<MobileHome world={!!mission?.world} view={view}
        cycle={!walking&&!riding?()=>setView(current=>nextView(car.vehicle,current)):undefined} disabled={!!(mission?.busy||mission?.exchange)} onLeave={async()=>{
        clear();
        if(net&&!window.confirm('Rời đoàn xe và về sảnh?'))return false;
        if(career){
          const saved=await onExit();
          if(!saved)window.alert('Chưa lưu được chuyến. Hãy thử lại khi có kết nối.');
          return !!saved;
        }
        if(net)onExit();
        else if(!run.tutorial&&!saveWorld(run,mode))
          return window.confirm('Không lưu được vị trí xe. Vẫn về sảnh?');
        return true;
      }}/>}
      {parade&&<button className="parade-tip" onClick={()=>{
        clear();
        const p=car.onFoot,a=paradeAt(car.datClock);
        const shot=photoDefaults(car,weather);
        if(beside)Object.assign(shot,{group:{x:(a.x+p.x)/2,z:(a.z+p.z)/2,yaw:0},orbit:180,height:2.05,distance:8.6,lift:.45,blur:0,fov:54});
        setPhotoMode(shot);
      }}>
        {beside?parade.show+' · '+mascots.join(' · '):parade.show+' · '+parade.place}
        <span>{beside?'Chụp ảnh nhóm':'Cách đoàn '+Math.round(Math.hypot(car.onFoot.x-parade.x,car.onFoot.z-parade.z))+' m · Chụp ảnh'} · {parade.seconds}s</span>
      </button>}
      <div className="sim-bar">
        <div className="view-label"><Flag size={17} aria-hidden="true" /> {distance(metres)}{!route.exploration && !route.continuous && ' / ' + distance(route.metres)}
          {region && <span> · {region}</span>}
        </div>
        {car.roomActivity&&canWalk&&<ParishActivity car={car} refresh={()=>render(v=>v+1)}/>}
        {walking&&canWalk&&car.parish&&car.liturgy&&!attending&&!prayer&&!parishShop&&
          (courtyard?.actor||courtyard?.joined||courtyard?.event&&!courtyard.event.done&&focus.z>car.parish.z+8?
          <Courtyard car={car} refresh={()=>render(n=>n+1)}/>:!greeting&&
          Math.abs(focus.x-car.parish.x)<5&&Math.abs(focus.z-car.parish.z)<8&&
          <div className="mass-cue room-cue"><span>{car.liturgy.stamp} · {car.liturgy.today.title} · Năm {car.liturgy.today.cycle}<br/>
            {car.liturgy.events.map(e=>e.label+(e.choirOnly?' ca đoàn':'')).join('  ·  ')}<br/>
            {!car.parish.silent?'Đang diễn ra · '+car.liturgy.title:(car.liturgy.next.day>car.liturgy.today.day?'Ngày mai · ':'Tiếp theo · ')+car.liturgy.next.label+' · '+car.liturgy.next.title}
            {courtyard&&<><br/>{courtyard.schedule.map(e=>e.hours+' '+e.title).join(' · ')}</>}
          </span></div>)}
        {attending&&canWalk&&<div className="mass-cue room-cue">
          <span>{car.liturgy?.title}</span>
          <span>{attending.gesture?.label??attending.title} · {proceeding?'Đang rước lễ':({kneel:'Quỳ',sit:'Ngồi',stand:'Đứng'})[attending.pose]}</span>
          {invited&&<button type="button" onClick={changeSeat}>Lên rước lễ <kbd>Enter</kbd></button>}
        </div>}
        {prayer&&canWalk&&<button type="button" className="dealer-talk shrine-action" disabled={!!prayer.busy} onClick={changeSeat}>
          {prayer.label}{!prayer.busy&&<kbd>Enter</kbd>}
        </button>}
        {car.onFoot?.order&&!frozen&&<ResortMenu car={car} phone={mission?.phone} close={changeSeat}/>}
        {parishShop&&<div hidden={frozen}><GiftCounter key={parishShop.id} site={parishShop} person={car.onFoot} button={giftButton} phone={mission.phone}/></div>}
        <div className="dat-view-tools">
          <div className="sim-actions">
            {mission?.world&&!mission.world.panel&&<WorldMenu openPark={()=>{setParkOpen(true);openMap()}} {...mission.world} route={route} car={car} clear={clear} setMenuOpen={setMenuOpen}
              seat={compact&&!walking&&canChangeSeat?()=>changeSeat(true):null}
              rearCamera={!walking&&!riding?()=>setView(current=>current==='rear'?'chase':'rear'):null}
              centerCamera={!walking&&!riding?()=>{car.centerRequest=(car.centerRequest??0)+1;setView('chase')}:null}
              cycleCamera={compact&&!walking&&!riding?()=>setView(current=>nextView(car.vehicle,current)):null}
              free={mission.free} disabled={!!mission.world.delivery||mission.busy||!!mission.exchange||!!photoMode} navigate={setWaypoint}
              settings={()=>{clear();settingsDialog.current.showModal();render(n=>n+1)}}/>}
            {!walking&&canPilot&&(pilot.current||roadGps)&&<button type="button" className="world-open gps-pilot" aria-pressed={!!pilot.current}
              onClick={togglePilot}>{pilot.current?'Tiếp quản xe':'Tự lái GPS'}</button>}
            {compact&&!mission&&!walking&&!riding&&<CycleView vehicle={car.vehicle} view={view} setView={setView}/>}
            {!mission?.world && !compact && !walking && <DriveViews views={viewsFor(car.vehicle)} view={view} setView={setView} />}
            {!(lotEntryPrompt?.z<3.46&&!lotEntryPrompt.label)&&!car.onFoot?.ride?.park&&(!mission?.world||walking)&&(!(car.voyage||car.onFoot?.ride?.id==='cable')||rideAction)&&!car.onFoot?.order&&(!car.onFoot?.water||swimControl)&&!car.onFoot?.bank&&!proceeding&&!prayer&&!parishShop&&!residence && canWalk && <button type="button" className="seat-button" title={lotEntryPrompt?.label||!net&&rideAction|| (pewAction??(bike?'Dắt hoặc đạp xe (Enter)':'Lên hoặc xuống xe (Enter)'))} onClick={invited?()=>changeSeat(true):changeSeat}>
              {lotEntryPrompt?.label||!net&&rideAction|| (pewAction??(bike ? bike.side?'Đạp xe':'Dắt xe' : walking ? 'Lên xe' : 'Xuống xe'))} {!invited&&<kbd>Enter</kbd>}
            </button>}
            {!net&&car.onFoot?.admission?.stage==='counter'&&!car.onFoot.admission.id.startsWith('yacht')&&!['entrance','cable'].includes(car.onFoot.admission.id)&&<button type="button" className="seat-button"
              onClick={()=>{ticketAction(car,mission.phone,true);clear();render(v=>v+1);focusDriving()}}>
              Trọn gói 300.000 ₫ · 24 trò và vườn thú, trừ cáp treo
            </button>}
            <button type="button" aria-label="Nhạc trên xe" title="Nhạc trên xe (P) · Bài trước [ · Bài tiếp ]" onClick={toggleMusic}><Music2 size={17}/><kbd>P</kbd></button>
            {mission?.phone && <button type="button" disabled={!phoneEnabled} aria-label="Điện thoại" title={mission.caller?mission.caller.name+' gọi đặt xe (T)':'Điện thoại (T)'} onClick={()=>openPhone()}><span className="regular-phone" data-ring={!!mission.caller&&seenCaller!==mission.caller.id&&!phonePage}><Smartphone size={17}/></span><kbd>T</kbd></button>}
            <button type="button" aria-label="Cài đặt mô phỏng"  title="Cài đặt mô phỏng"
              onClick={() => { clear(); settingsDialog.current.showModal();render(n=>n+1); }}><Settings size={17} /></button>
            {car.vehicle.action&&!walking&&<button type="button" onClick={toggleTool} aria-pressed={!!car.toolActive} title={car.vehicle.action+' (U)'}>{compact?'U':car.vehicle.action}{car.vehicle.special&&car.freight&&' · '+car.freight.kg+' kg'}<kbd>{compact?(car.toolActive?'✓':''):'U'}</kbd></button>}
            {compact&&!walking&&hornButton}
            {!compact&&!mission?.world&&<button type="button" aria-label={expanded ? 'Thu nhỏ khung lái' : 'Mở rộng khung lái'} onClick={toggleExpanded}>
              {expanded ? <Minimize size={16} /> : <Maximize size={16} />}
            </button>}
          </div>
          {!walking && !compact && !mission?.world && equipment.buttons}
          <select disabled={!!run.race||net&&!convoy.host} className="dat-weather-select" aria-label="Thời tiết" value={mode}
            onChange={event => climateModel.select(event.target.value)}>
            {(career||net)&&<option value="season">Theo mùa · {climateModel.active.kind==='cloud'?'Nhiều mây':DAT_WEATHER[weather].label}</option>}
            {!net && !career && <option value="auto">Tự động · {DAT_WEATHER[weather].label}</option>}
            {Object.entries(DAT_WEATHER).map(([id, option]) => <option key={id} value={id}>{option.label}</option>)}
          </select>
          <time className="dat-clock" dateTime={clock.toISOString()} aria-label="Ngày giờ mô phỏng">
            <Clock3 size={17} aria-hidden="true" />
            <strong>{SIM_TIME.format(clock)} <small>{SIM_DATE.format(clock)}</small></strong>
            <span>{datDayPart(datHour(car))}</span>
          </time>
        </div>
      </div>
      <div data-handing-keys={mission?.world?.delivery?true:undefined} data-inside-home={residence?.key} ref={drivingViewport} tabIndex={-1} className="viewport dat-viewport" data-road-hud={!!(route.exploration&&!walking&&!mission?.exchange&&!run.race)} data-handoff={mission?.exchange?.handoff}>
        <Simulator recorder={!riding&&!settingsDialog.current?.open?recording:null} photo={photoMode} photoCanvas={photoCanvas} boarding={boarding} usingPhone={!!phonePage&&!photoMode} paused={!photoMode&&!net&&!!(mission?.world?.panel||menuOpen||musicOpen||mapOpen||visiting||inside||(phonePage&&!takingPhoto&&!raising))} gps={roadGps} turn={turn} events={events} capture={capture} course={car.course} session={session} inputs={inputs} view={camera} bike={bike} playerLook={look} avatar={walking ? outfit : null} signal={signal} hazards={hazards} belt={belt}
          vehicle={visibleModel} onFrame={report} mirrorRefs={mirrorRefs} settings={settings} handbrake={car.handbrake}
          lit={equipment.lit} reverse={car.gear === 'R' && car.engineOn} damage={car.damage ?? 0}
          mission={car.towing?null:mission} convoy={convoy} datRoute={route} stepWorld={step} />
        {washing||car.towing?<div role="status" className="tow-status">{washing?'Đang rửa xe…':'Xe cứu hộ đang tới · Về gara'}</div>:<>
        {!walking && !mission?.exchange && ['driver','cabin'].includes(camera) &&
          <Windshield speed={Math.abs(car.speed)} film={route.exploration && settings.quality!=='low'} cabin={view === 'cabin'} wet={weather === 'rain'} wiping={equipment.wiping} damage={car.damage ?? 0}/>}
        {!walking && !mission?.exchange && <DriveMirrors view={camera} settings={settings} xforce={car.vehicle.id === 'xforce'}
          truck={car.vehicle.commercial || car.vehicle.licence === 'C1'} mirrorRefs={mirrorRefs} />}
        {run.tutorial&&!walking&&<aside className="first-drive" role="status">
          {finished||stage===6?<><strong>Đã hoàn thành chuyến tập!</strong><a href="/kham-pha">Khám phá →</a></>:<>
            <strong>{stage+1}/6 · {lessons[stage][0]}</strong>
            <span>{lessons[stage][touchLayout?2:1]}</span></>}
          <a href="/huong-dan" aria-label="Thoát chuyến tập">×</a>
        </aside>}
        {!walking && <DriveHud assist={assist} car={car} autoGear={car.engineOn?car.driveGear:0} signal={signal} hazards={hazards} onSignal={toggleSignal} onHazards={toggleHazards} />}
        {!residence&&!run.completed && (settings.smallMap?<button className="dat-map map-toggle" onClick={openMap} aria-label="Mở bản đồ khám phá">Bản đồ<time>{SIM_TIME.format(clock)}</time></button>:<DatMiniMap time={SIM_TIME.format(clock)} events={events} route={route} x={focus.x} z={focus.z} yaw={focus.yaw} parked={walking && !car.careerCycle ? car : null} customer={customer} stop={mission?.target} gps={walking && !bike && !walkingToCustomer ? null : gps} onOpen={openMap} />)}
        {failuresOn&&car.failure&&!frozen&&!car.ferry&&<FailurePrompt car={car} refresh={()=>render(v=>v+1)}/> }
        {dolphin&&!frozen&&!walkPark&&!findingCar&&!focus.admission&&<div className="world-service">
          Cá heo · {dolphin.active?'Đang biểu diễn':(dolphin.next<hour?'Ngày mai ':'Suất ')+dolphin.next+'h'}
          {focus.z<800&&' · Còn '+Math.ceil(805-focus.z)+' m'}
        </div>}
        {walkPark&&!frozen&&!focus.admission&&<div className="world-service">
          <span>{walkPark.arrived?'Đã tới quầy':footArrow} {park.number} · {park.name} {!walkPark.arrived&&' · '+Math.ceil(walkPark.metres)+' m'}</span>
          <button onClick={()=>setWaypoint(null)}>Dừng GPS</button>
        </div>}
        {restArea&&!trigger&&!frozen&&!inside&&<div className="world-service">
          {mission?.phone&&['bread','water'].map(key=>{
            const item=roadSnacks[key],owned=mission.phone.profile.supplies?.[key]>0;
            return <button key={key} disabled={mission.busy||(!owned&&mission.balance<item.price)}
              onClick={()=>mission.phone.act(owned?'consume':'supply',key)}>
              {owned?'Dùng ':''}{item.label}{owned?'':' · '+item.price.toLocaleString('vi-VN')+' ₫'}
            </button>;
          })}
          <button onClick={()=>{clear();car.sprintReserve=100;car.notice='Đã nghỉ chân · Hồi đầy sức chạy';render(n=>n+1)}}>Nghỉ chân</button>
          <button onClick={()=>{clear();car.notice='Đã dùng nhà vệ sinh và rửa tay';render(n=>n+1)}}>WC</button>
        </div>}
        {portSite&&!frozen&&!inside&&<div className="world-service">
          {portSite.id==='nb'?<>
            <span>Thuyền Tràng An · Tam Cốc {crossing&&Math.ceil(48-crossing.elapsed)+' s'}</span>
            {!crossing&&<button onClick={()=>{embark(car);if(car.coastalTrip)car.coastalTrip.phase='out';render(n=>n+1)}}>Xuống thuyền</button>}
          </>:<><span>{portSite.name} ↔ {boatRoutes[portSite.id][1]} · {crossing?crossing.bags+' kiện':'Tàu tham quan miễn phí'}</span>
          {!crossing?<button onClick={()=>{embark(car);render(n=>n+1)}}>Nhận vé</button>:crossing.phase==='check'?<>
            <button onClick={()=>{crossing.bags=(crossing.bags+1)%3;render(n=>n+1)}}>Đổi số kiện</button>
            <button onClick={()=>{crossing.phase='out';render(n=>n+1)}}>Lên tàu</button>
            <button onClick={()=>{delete car.coastalTrip;render(n=>n+1)}}>Hủy</button>
          </>:crossing.phase==='island'?!atLanding(crossing,car.onFoot)?<span>Đi bộ về cầu tàu · {Math.ceil(Math.hypot(car.onFoot.x-portSite.point(162,6).x,car.onFoot.z-portSite.point(162,6).z))} m</span>:<button onClick={()=>{crossing.elapsed=0;crossing.phase='return';render(n=>n+1)}}>Về bến gốc</button>:
            <span>{crossing.phase==='out'?'Ra đảo':'Về bến'} · {Math.ceil(22-crossing.elapsed)} s</span>}</>}
        </div>}
        {!portSite&&entryGuide&&!frozen&&!residence&&<div className="world-service">
          <span>{footGoal===entryGuide.steps.at(-1)&&entryGuideGap<2?'Đã tới':(footArrow||handoffGuide(focus,footGoal).arrow)+' '+Math.ceil(footRoute?.metres??entryGuideGap)+' m ·'} {accessLabel(entryGuide,datHour(car))}</span>
          {car.parkedAt&&!car.careerCycle&&<button onClick={()=>setWaypoint(car.parkedAt)}>Về xe</button>}
          <button onClick={()=>setWaypoint(target??null)}>Dừng GPS</button>
        </div>}
        {findingCar&&!frozen&&<div className="world-service">
          {footRoute?.arrived&&(!retrace||footGoal===retrace.steps.at(-1))?(footGoal.garage?'Đã tới gara':'Đã tới xe'):(footArrow||handoffGuide(focus,footGoal).arrow)+(footGoal.garage?' Gara · ':' Xe · ')+Math.ceil(footRoute?.metres??Math.hypot(focus.x-footGoal.x,focus.z-footGoal.z))+' m'}
          <button onClick={()=>setWaypoint(target??null)}>Dừng tìm</button>
        </div>}
        {smartBay&&!frozen&&!car.onFoot&&!mission?.exchange&&<div className="world-service">
          <b>{smartBay.id}</b>
          {!mission?.phone?'Miễn phí':ticket?
            <button disabled={mission.busy||mission.balance<fee} onClick={()=>mission.phone.act('parking_pay',ticket.id)}>Trả vé {ticket.id} · {fee.toLocaleString('vi-VN')} ₫</button>:
            <><span>1.000 ₫ phút đầu · +500 ₫/phút · tối đa 5.000 ₫</span>
            <button disabled={mission.busy||mission.balance<1000} onClick={()=>mission.phone.act('parking_start',smartBay.id)}>{mission.balance<1000?'Cần 1.000 ₫':'Lấy vé'}</button></>}
        </div>}
        {!walking&&!frozen&&route.expressway&&(
          toll?<div className="world-service toll-service">
            <span>{toll.manual?'Thủ công':'ETC'} · {tollText}</span>
            {career&&toll.amount>mission.balance?<strong>Thiếu tiền · Quay lại trạm vào</strong>:
              (toll.manual||car.tollRetry)&&<button disabled={Math.abs(car.speed)>=.1} onClick={()=>settle(toll)}>
                {Math.abs(car.speed)>=.1?'Dừng để xác nhận':toll.entering?'Nhận thẻ':car.tollRetry?'Thử lại':'Xác nhận ra'}
              </button>}
          </div>:car.tollMessage?.until>car.datClock?<div className="world-service">{car.tollMessage.text}</div>:
            car.highway?.shoulder?<div className="world-service">Làn khẩn cấp · Chỉ dừng khi cần</div>:null)}
        {ferry&&<div className="world-service ferry-service">
          {ferry.port?<button onClick={getTicket}>{ferry.text}</button>:<strong role="status">{ferry.text}</strong>}
        </div>}
        {car.skiff?<Crossing car={car} mission={mission} refresh={()=>{clear();focusDriving();render(v=>v+1)}}/>:walking ? car.onFoot.resting||taxiBusy?null:<FootControls entry={lotEntryPrompt} compact={compact} input={inputs.current} trigger={residence?null:trigger} focusDriving={focusDriving} car={car} shop={shop} openRoom={site=>{
            clear();setInside(site??'wardrobe');visit.current.showModal();
          }} update={updateControl} onStick={moveStick} onJump={()=>{if(!frozen&&jump(car)&&settings.touchPulse)navigator.vibrate?.(9)}} arrowPad={settings.arrowPad} canBorrow={!car.parkedCycle&&!net && canWalk && (!mission || mission.free)}
          borrow={model=>{
            if(model ? borrowBike(run.route,car,model) : changeBikeMode(run.route,car,true))clear();
            render(v=>v+1);focusDriving();
          }} choose={index=>{
          car.onFoot.outfit=index;
          setOutfit(index);
          try { localStorage.setItem(personal('vdo:outfit'),String(index)); } catch { /* available for this trip */ }
          focusDriving();
        }}/> : <>
        {(trigger||car.boardUntil>car.datClock)&&<div className="world-service">
          {car.boardUntil>car.datClock?<span>Đợi khách · {Math.ceil(car.boardUntil-car.datClock)} s</span>:trigger}
        </div>}
        <div className="world-status">
          <b className={Math.abs(car.speed)*3.6>(car.roadLimit??50)+.5?'over-limit':''} title="Giới hạn tốc độ trên đường">{car.roadLimit ?? 50}</b>
          {(!settings.quietHud||car.energy<15)&&<span className={car.energy<15 ? 'critical' : ''}>{electric ? 'Pin' : 'Xăng'} {electric?Math.ceil(car.energy)+'%':tankLabel(car.vehicle.id,car.energy)}</span>}
          {canPlanFuel&&car.energy<15?<button className="fuel-alert" onClick={openMap}>M · Tìm trạm</button>:(!settings.quietHud||car.damage>65)&&<span className={car.damage>65 ? 'critical' : ''}>Độ bền {Math.floor(100-car.damage)}%</span>}
        </div>
        </>}
        {atGarage&&!frozen&&<div className="lot-actions">
          {mission.error&&<span role="alert">{mission.error}</span>}
          {bike&&car.careerCycle?<button onClick={()=>{clear();parkCycle(car,point=>clearForPlayer(route,car,point));render(n=>n+1)}}>Dựng xe</button>:
            parkedModel?<span><b>{parkedModel.vehicle.label}</b> · Enter lên xe</span>:
            <span>{walking?(route.personalGarage.cars.some(Boolean)?'Đến cạnh xe · Enter lên xe':'Xe đang dùng là xe duy nhất tại gara'):'Đỗ ở làn giữa · Enter xuống xe'}</span>}
          <button onClick={()=>{clear();mission.world.openPanel('garage')}}>Quản lý xe</button>
        </div>}
        {mission?.world?.delivery&&<div className="key-caption" role="status">Minh · Chìa khóa của bạn đây!</div>}
        {car.freshKeys&&walking&&!frozen&&<div className="dealer-hint">{nearKeys
          ?<button className="dealer-talk" onClick={changeSeat}>Lên xe lái về · Enter</button>
          :<span>Đi ra xe · {Math.ceil(keyDistance)} m</span>}</div>}
        {!car.justCollected&&!car.freshKeys&&mission?.world&&mission.free&&!frozen&&atDealer(run)&&(
          atCounter(run)?<button className="dealer-talk" onClick={()=>{clear();mission.world.openPanel('dealer')}}>Gặp nhân viên bán xe</button>:
          bike&&car.careerCycle?<button className="dealer-talk" onClick={()=>{clear();parkCycle(car,point=>clearForPlayer(route,car,point));render(n=>n+1)}}>Dựng xe để vào showroom</button>:
          <div className="dealer-hint"><span>{walking?'Đi qua cửa bên trái, đến gặp Minh':'Xuống xe · Đi bộ vào showroom'}</span></div>)}
        {(!walking || car.careerCycle || mission?.target || mission?.complete || house) && <>
        {delivery&&<div className="job-hud">
          <strong>{shipments[delivery.id].label} · {shipments[delivery.id].kg} kg</strong>
          {stop?<button onClick={()=>{
            if(exchangeShipment(route.pass,car)){
              setWaypoint(shipmentStop(route.pass,car)?.stop??null);
              saveWorld(run,mode);
              render(n=>n+1);
            }else setWaypoint(stop.stop);
            focusDriving();
          }}>{gapToStop>10?'◎ '+stop.label+' · '+distance(gapToStop):Math.abs(car.speed)>=.1?'Dừng xe':delivery.stage?'Giao hàng':'Nhận hàng'}</button>:
          <span>Đã giao · {'★'.repeat(delivery.stars)}</span>}
          <button onClick={()=>{delete car.shipment;car.freight=null;setWaypoint(null);saveWorld(run,mode);render(n=>n+1);focusDriving()}}>{stop?'Hủy chuyến':'Tiếp tục'}</button>
        </div>}
        {convoy?.panel}
        {mission?.complete}
        {run.race?<SprintHud race={run.race} exit={onExit} retry={mission.retry}/>:mission?.trial && <div className="job-hud"><button onClick={onExit}>Lái thử · Về gara</button></div>}
        {car.onFoot?.ride?.id==='taxi'&&<div className="cab-pan" aria-label="Kéo xoay góc nhìn hành khách"
          onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);car.taxiPickup.pan=[e.clientX,e.clientY]}}
          onPointerMove={e=>{
            const t=car.taxiPickup;
            if(!t?.pan||!e.currentTarget.hasPointerCapture(e.pointerId))return;
            t.look=(t.look??0)-(e.clientX-t.pan[0])*Math.PI*2/e.currentTarget.clientWidth;
            t.pitch=Math.min(.85,Math.max(-.85,(t.pitch??0)-(e.clientY-t.pan[1])*Math.PI/e.currentTarget.clientHeight));
            t.pan=[e.clientX,e.clientY];
          }} onDoubleClick={()=>{car.taxiPickup.look=car.taxiPickup.pitch=0}}/>}
        {!car.skiff&&mission?.free && !mission.complete && <div className="job-hud free-hud">
          {bike&&canPilot&&(pilot.current||roadGps)&&<button className="hud-pilot" aria-pressed={!!pilot.current} onClick={togglePilot}>{pilot.current?'Tự lái · Chạm để dừng':'Tự lái GPS'}</button>}
          {car.taxiPickup?<TaxiStatus run={run} phone={mission.phone} busy={mission.busy} car={car} navigate={setWaypoint} cancel={()=>{
            if(waypoint===car.taxiPickup.plan.curb)setWaypoint(null);
            cancelTaxi(car);render(n=>n+1);focusDriving();
          }}/>:walking&&!residence&&!bike&&!mission.phone?.profile.driver_life?.ticket&&<button disabled={!phoneEnabled} onClick={()=>openPhone('hail')}>Vẫy taxi</button>}
          {!taxiBusy&&tripStop>=0&&<button disabled={!phoneEnabled} onClick={()=>openPhone('counter')}>Quầy vé · {tripStops[tripStop].name}</button>}
          {bike&&car.careerCycle&&<button disabled={frozen} onClick={()=>{
            clear();parkCycle(car,point=>clearForPlayer(route,car,point));render(n=>n+1);
          }}>{tripStop>=0?'Dựng xe tại bến':'Dựng xe'}</button>}
          {tripStop<0&&(tripParking||mission.phone?.profile.driver_life?.ticket)&&<button disabled={!phoneEnabled} onClick={()=>openPhone('trips')}>Chuyến đi</button>}
          {!taxiBusy&&<button onClick={()=>openPhone('work')} disabled={mission.busy}>Bảng việc</button>}
          {(warning||mission.error) && <span role="alert">{warning||mission.error}</span>}
        </div>}
        {mission?.exchange?.handoff ? <div className="handoff-caption" role="status">{mission.exchange.confirming?"Đang xác nhận giao hàng…":"Đang bàn giao…" }</div> : mission?.target && <div className="job-hud">
          {bike&&canPilot&&(pilot.current||roadGps)&&<button className="hud-pilot" aria-pressed={!!pilot.current} onClick={togglePilot}>{pilot.current?'Tự lái · Chạm để dừng':'Tự lái GPS'}</button>}
          {mission.level}
          {mission.operation&&mission.ready(car)&&<span>Bước {mission.operation.index+1}/{mission.operation.count} · {mission.operation.label}</span>}
          {Number.isFinite(mission.deadline)&&<span>{mission.deadline>Date.now()
            ? 'Còn '+Math.ceil((mission.deadline-Date.now())/1000)+' giây'
            : 'Đã trễ · Vẫn hoàn thành được'}</span>}
          <strong>{mission.dialogue}</strong>
          {car.semi&&<Coupler car={car} pickup={mission.pickup} busy={mission.busy} refresh={()=>{setWaypoint(target);render(v=>v+1)}}/>}
          {recipientSide&&<span>Người nhận {recipientSide}</span>}
          {car.semi&&!mission.pickup&&!car.semi.attached?
            <button onClick={()=>{setWaypoint({x:car.semi.x,z:car.semi.z});focusDriving()}}>Moóc · {Math.ceil(Math.hypot(focus.x-car.semi.x,focus.z-car.semi.z))} m</button>:
          <button onClick={()=>{setWaypoint(target); focusDriving();}}>{guide&&!findingCar ? walkLabel : '◎ '+mission.label+' · '+Math.ceil(Math.hypot(focus.x-target.x,focus.z-target.z))+' m'}</button>}
          <button className={mission.operation&&car.workingAt!=null?'machine-running':undefined}
            style={mission.operation?{'--operation-ms':mission.operation.duration+'ms'}:undefined}
            disabled={!mission.ready(car) || mission.busy} onClick={()=>{
            if(mission.depot&&walking){
              clear();
              setInside({kind:'warehouse',label:'Kho vật liệu'});
              visit.current.showModal();
            }else if(mission.counter){
              clear();
              setInside(mission.counter);
              visit.current.showModal();
            }else{mission.stop();focusDriving()}
          }}>
            {mission.exchange ? (mission.kind==='ambulance'?(mission.pickup?'Đang đưa cáng lên xe…':'Đang bàn giao bệnh nhân…'):mission.exchange.incident?(mission.kind==='fire'?'Đang dập lửa…':'Đang thay lốp…'):mission.taxi?(mission.pickup?'Khách đang lên xe…':'Khách đang xuống xe…'):'Đang bàn giao…') : mission.busy ? mission.operation?mission.operation.label+'…':mission.site?'Đang vận hành…':'Đang lưu…' : mission.ready(car) ? (mission.depot&&walking?'Vào kho':mission.counter?'Vào quầy nhận hàng':mission.action) : mission.hint?mission.hint(car):bike?.side?'Lên xe để bàn giao':'Dừng trong phạm vi 10 m'}
          </button>
          {(warning||mission.error) && <span role="alert">{warning||mission.error}</span>}
        </div>}
        {fuelStop&&<div className="world-service">
          <button disabled={!atPump(place,car)||Math.abs(car.speed)>.1||mission?.busy} onClick={()=>{
            if(!atPump(place,car)||Math.abs(car.speed)>.1)return;
            clear();setInside({kind:'energy',site:place,cityAction:true,label:electric?"Sạc pin":"Bơm xăng"});visit.current.showModal();
          }}>{!atPump(place,car)?'Lái vào cạnh trụ':Math.abs(car.speed)>.1?'Dừng bên trụ':electric?'Sạc pin':'Bơm xăng · 18.000 ₫/L'}</button>
          {disabled&&<button onClick={rescue}>{career?'Về gara':'Cứu hộ về điểm đầu'}</button>}
        </div>}
        {!walking && career && !mission.trial && service && needsService && !disabled && !frozen && !mission.exchange && !mission.complete && <div className="world-service">
          {washButton}
          {repairCost===0&&washSite?null:repairCost!=null ? <button disabled={Math.abs(car.speed)>.1 || !repairCost || repairCost>mission.balance}
            onClick={()=>{mission.repair(); focusDriving();}}>
            {Math.abs(car.speed)>.1?'Dừng xe để sửa':!repairCost?'Xe đã đủ độ bền':
              (repairCost>mission.balance?'Không đủ tiền':'Sửa xe')+' · '+repairCost.toLocaleString('vi-VN')+' ₫'}
          </button> : <button disabled={mission.busy || Math.abs(car.speed)>.1} onClick={rescue}>
            {Math.abs(car.speed)>.1?'Dừng xe để bảo dưỡng':'Về gara · '+service}
          </button>}
        </div>}
        {bed&&!frozen&&<div className="bed-actions">
          <button ref={cityButton} onClick={toggleRest}>{touchLayout?'':'F · '}{car.onFoot.resting?'Đứng dậy':'Nằm lên giường'}</button>
          {car.onFoot.resting&&mission.phone?.profile.homes?.includes(bed.key)&&<button onClick={async()=>{
            const p=car.onFoot;
            if(await mission.phone.act('sleep',bed.key+':6')&&car.onFoot===p&&p.resting)toggleRest();
          }}>Ngủ tới 6h</button>}
        </div>}
        {residence&&!frozen&&atStair(residence,car.onFoot)&&<button className="home-stair-action" ref={cityButton}
          onClick={()=>{climbHome(residence,car.onFoot);focusDriving()}}>F · {car.onFoot.homeFloor?'Xuống tầng trệt':'Lên tầng 2'}</button>}
        {residence&&!frozen&&<div className="in-house-menu">{mission.homeSettings(residence.key)}</div>}
        {!residence&&!(walking&&house?.residence)&&(showPlace||disabled&&!frozen&&!fuelStop) && <div className="world-service" data-home={!!house&&!disabled}>
          {disabled ? car.energy <= 0 ? 'Hết năng lượng' : 'Xe hỏng' : house ?
            <span className="home-caption"><House size={18} aria-hidden="true"/>{place.label}
              {mission.home===house.home&&<small><CheckCircle2 size={13} aria-hidden="true"/>Điểm xuất phát</small>}
            </span> : place.label}
          {house&&mission.plots?.[house.home]==='land'?<button onClick={onExit}>Về bảng việc xây nhà</button>:
          house && !disabled && !mission.leases?.[house.home] && (mission.homes.includes(house.home) ?
            mission.home!==house.home && <button disabled={mission.busy || !inHomeBay(position,house.home)}
              onClick={()=>mission.parkHome(house.home)}>
              {inHomeBay(position,house.home)?'Lưu điểm đỗ tại nhà':'Đỗ gọn trong ô trắng để lưu'}
            </button> :
            <button disabled={mission.busy || Math.abs(position.speed)>=.1 || mission.balance<purchase}
              onClick={()=>mission.buyHome(house.home)}>
              {Math.abs(position.speed)>=.1?'Dừng để mua':mission.balance<purchase?'Chưa đủ tiền':land?'Mua đất':'Mua nhà'} · {purchase.toLocaleString('vi-VN')} ₫
            </button>)}
          {!mission?.world&&!net && place?.kind==='showroom' && <button disabled={Math.abs(car.speed)>.1}
            onClick={()=>{clear();setVisiting(true);showroom.current.showModal()}}>
            {Math.abs(car.speed)>.1?'Dừng xe để tham quan':'Vào Showroom'}
          </button>}
          {hours && !disabled && <span>{hours.open?'Đang mở':'Đã đóng'} · {hours.hours}</span>}
          {place?.kind==='lot' && !disabled && <span>{parkedInLot(car,place)?'✓ Đã đỗ gọn trong ô giữa':'Ô giữa còn trống'}</span>}
          {place?.region && !disabled && (stamps.includes(place.region)
            ? <span role="status">✓ Đã nhận dấu · {stamps.length}/7</span>
            : <button disabled={Math.abs(car.speed) > .1} onClick={() => {
              const ok = stampVisit(car,place);
              setStampError(!ok);
              if (ok) setStamps(readStamps());
              focusDriving();
            }}>{Math.abs(car.speed) > .1 ? 'Dừng xe để nhận dấu' : stampError ? 'Chưa lưu được · Thử lại' : 'Nhận dấu khám phá'}</button>)}
          {!career&&!disabled&&washButton}
          {!career && service && <button onClick={() => {
            if (serviceVehicle(car,place) && !career && !net && !run.tutorial) saveWorld(run,mode);
            focusDriving();
          }} disabled={Math.abs(car.speed) > .1}>{Math.abs(car.speed) > .1 ? 'Dừng xe để sử dụng' : service + ' miễn phí'}</button>}
          {canPlanFuel&&car.energy<=0&&car.damage<100&&<button disabled={Math.abs(car.speed)>.1} onClick={()=>{
            if(!emergencyRefill(car))return;
            saveWorld(run,mode);
            render(v=>v+1);
            focusDriving();
          }}>{electric?'Sạc':'Tiếp xăng'} tại chỗ · 15%</button>}
          {disabled && <button onClick={rescue}>{career ? 'Về gara' : 'Cứu hộ về điểm đầu'}</button>}
        </div>}
        {car.roads?.alert&&(!compact||!showGps)&&<div className="region-alert">⚠ {car.roads.alert}</div>}
        {!car.roads?.alert&&nearbyEvent&&(!settings.quietHud||nearbyEvent.hazard)&&!mission?.complete&&(!compact||!showGps)&&<div className="region-alert">{nearbyEvent.hazard?'⚠ ':''}{nearbyEvent.name} · {Math.round(Math.hypot(nearbyEvent.x-focus.x,nearbyEvent.z-focus.z))} m{nearbyEvent.kind==='flood'?' · '+depthCm+' cm':nearbyEvent.closed?' · Đi vòng':nearbyEvent.hazard?' · Giảm tốc':nearbyEvent.kind==='festival'&&activity==='festival'?
            collected?' · Đã nhận dấu':atFestival?' · Chưa lưu được':' · Dừng xe nhận dấu':''}</div>}
        {showGps && !taxiBusy && <div className="gps-distance" data-city={!!waypoint?.cityId} data-stop-now={gap<.35} data-urgent={!!(sensorText||(maneuver&&turn.metres<=35))} data-stop={!!nearStop}>
          {(maneuver||ahead)&&gps.metres>=10&&!approach&&!sensorText&&<Direction className="gps-direction" aria-hidden="true" size={18}/>}
          <span>
          {waypoint?.placeLabel&&!sensorText&&<b className="nav-place">{waypoint.placeLabel}</b>}
          {park&&!sensorText&&park.name+' · '}{waypoint?.garage&&!sensorText&&'Gara của tôi · '}{journeyProgress&&!sensorText&&journeyProgress+' · '}
          {compact&&!car.roads?.alert&&nearbyEvent?.hazard&&<b className="gps-hazard">⚠ {nearbyEvent.closed?'Đi vòng':nearbyEvent.kind==='flood'?depthCm+' cm':'Giảm tốc'} </b>}
          {sensorText || (compact&&car.roads?.alert) || (car.semi&&car.gear==='R'?('Góc moóc · '+Math.round(hitchAngle(car,car.semi)*180/Math.PI)+'°'):null) || (mission?.depot&&walking?'Cửa kho · '+Math.ceil(Math.hypot(focus.x-mission.depot.x,focus.z-mission.depot.z))+' m':null) || (bay&&stopDistance<=3 ? (parkingHint(position,target)||'Đã đỗ đúng bên phải') :
            approach || (nearStop ? (stopDistance<=3?(Math.abs(position.speed)<.1?'Đã dừng đúng vị trí':'Trong vòng · Dừng xe'):'Vòng dừng · '+Math.ceil(stopDistance)+' m') :
            roadPlan?.blocked?'Đóng đường · Chưa có lối vòng':!gps?'Ngoài vùng định tuyến':<>
              {gps.detour?'Đi vòng · ':gps.caution?'Chú ý · ':''}
              {gps.metres<10 ? waypoint?.access?'Dừng xe và đi bộ':park?(walking?'Đi tới cổng công viên':'Dừng xe và đi bộ'): (mission?.target&&waypoint===target?'Tìm vòng dừng':'Đã tới đích') :
                reverseCourse?'Quay đầu khi an toàn':lane ? lane+' · '+turn.metres+' m' : turn ? `Rẽ ${turn.side} · ${turn.metres} m` : distance(Math.round(gps.metres))}
            </>))}
          </span>
        </div>}
        </>}
        {preferences.sermonCaptions&&sermon&&!warning&&!car.notice&&!frozen&&<div className="sermon-caption" role="status">{sermon}</div>}
        {!run.completed && (warning||car.notice) && !(career&&warning) &&
          <div className="notice" role="status"><CircleAlert size={16} />{warning||car.notice}</div>}
        </>}
      </div>
      {!washing && !car.towing && !walking && !riding && <DriveControls key={(portrait ? 'portrait' : 'landscape') + (compact ? '-compact' : '')} car={car} settings={settings} touchLayout={touchLayout} compact={compact} showMobileBelt={!!run.tutorial} onInput={(action, down) => updateControl(action, action, down)}
        onSteer={value => { wheel.current = value; syncInputs(); }} clutchPosition={clutchPosition} clutchHeld={inputs.current.clutch === 1}
        onClutchPosition={position => {
          setClutchPosition(position);
          clutchPositionRef.current = position / 100;
          syncInputs();
        }}
        onGear={changeGear} onEngine={changeEngine} onHandbrake={changeHandbrake} pedalPressure={run.pedalPressure}
        signal={signal} onSignal={toggleSignal} belt={belt} onBelt={toggleBelt} hazards={hazards} onHazards={toggleHazards} />}
    </section>
    {walking ? <section className="trip-guide">{lotEntryPrompt ? (lotEntryPrompt.label?'Enter · '+lotEntryPrompt.label:'WASD di chuyển · Q/R xoay camera') : residence?.stair ? (car.onFoot.climbHome?"Đang đi cầu thang…":car.onFoot.homeFloor?"Tầng 2 · Đến ô sàn gỗ có viền vàng để xuống":"Tầng trệt · Đến chân thang để lên tầng 2") : residence ? "WASD di chuyển · Kéo chuột để nhìn quanh · Đi qua cửa để ra sân" : bike ?
      <><Bike/> {bike.side?'W/S tiến lùi · A/D xoay · Enter lên xe':bike.vehicle.motor?'W ga · S/F phanh sau/trước · Space phanh cả hai · Enter dắt · L đèn · Z/X xi nhan'+(bike.vehicle.ratios?' · C/V giảm/tăng số':''):'W đạp · Shift tăng sức · A/D rẽ · S phanh sau · F phanh trước · Space phanh cả hai · Enter dắt xe'}{!bike.side?' · Giữ ↓ phanh rồi lùi bằng chân':''} · {bike.vehicle.motor?'Shift+X':'X'} đổi góc · Q/R xoay camera · M bản đồ</>
      : <>WASD di chuyển · Giữ hoặc bấm Shift để chạy · Dấu cách nhảy · Q/R xoay camera · Enter lên xe, ngồi ghế hoặc đứng dậy · M bản đồ</>}</section> :
    <section className="card dat-drive-notes" aria-labelledby="dat-drive-help">
      <div className="trip-meter"><Route/><span>Quãng đường</span><strong>{distance(metres)}</strong></div>
      <div>
        <h2 id="dat-drive-help">Điều khiển xe</h2>
        <p>Giữ phanh chân <kbd>Space</kbd>{manual && ' và đạp hết côn (C)'}, bấm <kbd>I</kbd> để nổ máy, {manual ? 'vào số 1 (Shift+1)' : 'chọn D hoặc R'} rồi bấm <kbd>F</kbd> để hạ phanh tay.</p>
        <p>Nhấn <kbd>M</kbd> để đặt đích GPS hoặc đưa xe về điểm xuất phát.</p>
        {saveFailed && <p role="alert">Trình duyệt không lưu được vị trí xe.</p>}
        {canWalk && <p><kbd>Enter</kbd> Xuống khi đã dừng, lên khi ở cạnh cửa xe. WASD di chuyển, giữ hoặc bấm Shift để chạy, dấu cách để nhảy, Q/R hoặc kéo màn hình để xoay. Khi lên xe, nhớ nhả phanh tay.</p>}
        <p>{manual ? <>Giữ <kbd>C</kbd> để đạp côn trước khi chuyển số. <kbd>Shift+1</kbd> · <kbd>Shift+2</kbd> · <kbd>3–5</kbd> Số tiến · <kbd>R</kbd> Lùi · <kbd>N</kbd> Số mo · <kbd>I</kbd> Nổ máy</>
          : <><kbd>D</kbd> Tiến · <kbd>R</kbd> Lùi · <kbd>N</kbd> Số mo · <kbd>P</kbd> Đỗ</>}</p>
      </div>
    </section>}
    <dialog className="road-showroom" ref={showroom} aria-label="Showroom" onClose={()=>{setVisiting(false);focusDriving()}}>

      <button className="button exam-primary" onClick={()=>showroom.current.close()}>Trở về xe</button>
      {visiting && <React.Suspense fallback={<p>Đang mở Showroom…</p>}>
        <RoadShowroom embedded model={car.vehicle.id==='electric'?'vf5':car.vehicle.id}/>
      </React.Suspense>}
    </dialog>
    <CarMusic ref={player} car={car} settings={settings} update={updateTech} duck={duckMusic}
      onClose={()=>{setMusicOpen(false);focusDriving()}}/>
    {phonePage && mission?.phone && <CareerPhone climateModel={climateModel} openMusic={()=>{closePhone();toggleMusic()}} remote={remote} startPhoto={startPhoto} dialog={phoneDialog} initial={phonePage} setTakingPhoto={setTakingPhoto} weather={weather} rescue={rescue} mission={mission} run={run}
      close={closePhone} openMap={openMap} navigate={setWaypoint} capture={capture} area={region}/>}
    <dialog ref={visit} aria-label={inside?.label??"Tủ đồ"} className="visit-room" onClose={()=>{setInside(null);focusDriving()}}>
      {inside?.kind==='warehouse'?<Depot car={car} close={()=>visit.current.close()}/>:inside?.cityAction?<CityMenu action={inside} car={car} mission={mission}
        home={route.places?.find(o=>o.home&&o.home===(mission?.phone?.profile?.home==='room'?'tile':mission?.phone?.profile?.home))?.stop}
        navigate={point=>{visit.current.close();setWaypoint(point)}}
        taxi={page=>{visit.current.close();setPhonePage(page==='cab'?'cab':'northcab')}} close={()=>visit.current.close()}
        refuel={after=>{
          if(serviceVehicle(car,inside.site)){
            setFuelDetour(null);
            if(typeof after==='number')car.energy=after;
            if(!net&&!run.tutorial)saveWorld(run,mode);
          }
          visit.current.close();
        }}/>:inside&&<Visit site={inside}
        collectOrder={inside.kind==='counter'&&mission?.counter&&mission.ready(car)&&!mission.busy?()=>{
          visit.current.close();
          mission.stop();
        }:null} look={look} outfit={outfit} close={()=>visit.current.close()}
        apply={(next,shirt)=>{
          setLook(next);setOutfit(shirt);
          if(car.onFoot){
            car.onFoot.look=next;car.onFoot.outfit=shirt;
            if(bike)Object.assign(bike,{shirt:outfits[shirt][1],outfit:shirt,appearance:next});
          }
          try{localStorage.setItem(personal('vdo:look'),JSON.stringify(next));localStorage.setItem(personal('vdo:outfit'),String(shirt))}catch{car.notice='Chỉ đổi trang phục cho phiên này.'}
        }}/>}
    </dialog>
    <DatMapDialog graph={graph} limits={limits} hazard={hazard} albumOwner={mission?.phone?.albumOwner} parkOpen={parkOpen} setParkOpen={setParkOpen} canPark={!!route.district&&!net&&(!mission||mission.free)} christmas={settings.christmas} fuelPlan={fuelPlan} toPump={()=>{setFuelDetour(fuelPlan.site.stop);mapDialog.current.close()}}
      progress={shared?(net.team.goal.stage+1)+'/'+shared.length:journeyProgress}
      shareJourney={convoy?.host&&!net.team.trip&&!shared&&net.connected?stops=>{
        const points=stops.map(p=>{
          const {x,z}=snapDestination(graph,p)??p;
          return {x,z,label:p.label.slice(0,48)};
        });
        convoy.send('shareRoute',{stops:points});
        mapDialog.current.close();
      }:null}
      startJourney={!net&&(!mission||mission.free)?stops=>{visitStop(stops,0);mapDialog.current.close()}:null}
      profile={mission?.phone?.profile} net={net} events={events} parked={walking && !car.careerCycle ? car : null} career={career} stamps={(!career || mission?.free) && !net ? stamps : null} dialog={mapDialog} open={mapOpen} onClose={() => { setParkOpen(false);setMapOpen(false); focusDriving(); }}
      gps={gps} waypoint={waypoint} rescue={rescue}
      canPilot={canPilot} selectPoint={(point,placeLabel,auto) => {
        autoStart.current=auto&&canPilot?performance.now():null;
        if(point?.park||point?.parked){setWaypoint(point);return}
        if(point?.garage&&mission?.free){setWaypoint(point);return}
        if(shared&&point===net.team.goal){setWaypoint(point);return}
        const dest=point?.cityId?point:point ? snapDestination(graph,point.street??point)??point.approach??point : null;
        if(dest && convoy?.host && !net.team.trip&&!shared)convoy.send('goal',{x:dest.x,z:dest.z});
        else if(point?.access&&dest)setWaypoint({...dest,access:point.access,placeLabel:placeLabel??point.access.name});
        else setWaypoint(placeLabel&&dest?{...dest,placeLabel}:dest);
      }}
      route={route} car={walking ? {...car,x:focus.x,z:focus.z,yaw:focus.yaw} : car} trail={trail.current} region={region} />
    {photoMode&&<PhotoMode owner={mission?.phone?.albumOwner} car={car} photo={photoMode} setPhoto={setPhotoMode} preview={photoCanvas}
      reset={startPhoto} close={()=>setPhotoMode(null)}/>}
    <DrivingSettingsPanel graphics={graphics} tech={<>{supportsFailures&&<FailureSettings car={car} enabled={failuresOn} update={updateTech} close={()=>settingsDialog.current.close()}/>}{recording&&<Replay recorder={recording}/>}{remote}</>} startPhoto={route.exploration&&!frozen?startPhoto:null} online={!!net} dialog={settingsDialog} onClose={()=>{focusDriving();render(n=>n+1)}} settings={preferences} vehicle={car.vehicle}
      update={(key, value) => setPreferences(current => ({ ...current, [premium&&key==='engineSound'?'premiumSound':key]: value }))}
      dataSources={route.ratedOffset ? <p>Tuyến Bùi Xá – Cầu Gáy. <a href="https://www.openstreetmap.org/copyright"
        target="_blank" rel="noreferrer">© OpenStreetMap contributors</a></p> : null}
      views={viewsFor(car.vehicle)} view={view} setView={setView} expanded={expanded} toggleExpanded={mission?.world?null:toggleExpanded} dat tripAction={switchTrip} datWeatherControl={<>{equipment.options}<label>Thời tiết
        <select disabled={!!run.race||net&&!convoy.host} value={mode} onChange={event => climateModel.select(event.target.value)}>
          {(career||net)&&<option value="season">Theo mùa · {climateModel.active.kind==='cloud'?'Nhiều mây':DAT_WEATHER[weather].label}</option>}
            {!net && !career && <option value="auto">Tự động · {DAT_WEATHER[weather].label}</option>}
            {Object.entries(DAT_WEATHER).map(([id, option]) => <option key={id} value={id}>{option.label}</option>)}
        </select>
      </label>
      <ClimatePanel model={climateModel}/>
      {!net&&!run.race && <><label>Giờ trong game
        <select value={Math.floor(datHour(car))} onChange={e => {setWorldHour(car,Number(e.target.value)); render(n=>n+1);}}>
          {Array.from({length:24},(_,h)=><option key={h} value={h}>{String(h).padStart(2,'0')}:00</option>)}
        </select>
      </label>
      <label className="setting-check"><input type="checkbox" checked={traffic} onChange={e=>setTraffic(e.target.checked)} /> Xe lưu thông</label></>}
      </>} />
  </main>;
}

const Circuit=React.lazy(()=>import('./circuit.jsx'));
export default function Explore({model, resume: autoResume}) {
  const {user}=useProgress();
  const tutorial=model==='huong-dan';
  const launched=useRef(false);
  const [run, setRun] = useState(null);
  const [regions, setRegions] = useState(tutorial?['plains']:[]);
  const [vehicle, setVehicle] = useState(()=>EXPLORATION_MODELS.find(v=>v.id===(tutorial?'xforce':model))??EXPLORATION_MODELS[0]);
  const [weather, setWeather] = useState(tutorial?'clear':'auto');

  const [cycleModel,setCycleModel]=useState(()=>explorationBikes.find(v=>v.id===model)??null);
  const [shipment,setShipment]=useState('');
  useEffect(()=>{
    if(shipments[shipment]?.light&&(vehicle.commercial||vehicle.licence==='C1'))setShipment('');
  },[vehicle,shipment]);
  const [seed,setSeed] = useState('');
  const [saved,setSaved] = useState(() => readWorld());
  const [generation,setGeneration] = useState(0);

  useEffect(()=>{
    if(tutorial&&!launched.current){
      launched.current=true;
      openExploration();
    }
    if (autoResume && saved && !launched.current) {
      launched.current=true;
      openExploration(saved);
    }
  },[autoResume,saved]);

  function openExploration(resume = null, resetSeed = null, district = false, pass = false) {
    const model = resume ? EXPLORATION_MODELS.find(v => v.id === resume.vehicle) : vehicle;
    const selection = pass ? ['plains'] : district ? ["city"] : resetSeed ? (run.route.regions ?? []) : regions.length ? regions : DAT_REGIONS;
    const next = resume ? resumeExploration(resume, model)
      : newDatRun(generateDatExploration(resetSeed || seed.trim() || newId(), selection), model);
    if (resume) {
      setVehicle(model);
      setRegions(resume.regions.length===DAT_REGIONS.length && resume.regions.every((r,i)=>DAT_REGIONS[i]===r) ? [] : resume.regions);
      setWeather(resume.weather);
      if(Number.isFinite(resume.calendarMs)&&Math.abs(resume.calendarMs)<8e15)next.car.datStartedAt=resume.calendarMs-next.car.datClock*90000;
    }
    if(next.route.pass&&!resume){
      setWorldHour(next.car,8);
      if(pass&&!cycleModel&&shipment!==''){
        loadShipment(next.car,Number(shipment));
        const site=shipmentStop(next.route.pass,next.car);
        if(site&&next.car.shipment.id!==0){
          const road=next.route.pass.roads[next.car.shipment.id===1?2:5];
          const p=datPoint(road,site.at-65,1.2);
          Object.assign(next.car,{x:p.x,z:p.z,yaw:-p.angle-Math.PI/2});
        }
      }
    }
    if(tutorial){next.tutorial=true;setWorldHour(next.car,9)}
    else saveLobby(user?.id,'last','explore');
    setGeneration(n => n+1);
    coldStart(next.car);
    if(district && next.route.district){
      Object.assign(next.car,{x:-478,z:252,yaw:-Math.PI/2});
      setRegions(['city']);
    }
    const selected=resume ? explorationBikes.find(v=>v.id===resume.bike?.id) : cycleModel;
    if (selected) startBike(next,selected,readOutfit(),resume?.bike);
    if(resume)setCycleModel(selected??null);
    setRun(next);
    window.scrollTo(0, 0);
  }

  const [racing,setRacing]=useState(false);
  if(racing)return <Circuit exit={()=>setRacing(false)}/>;
  if (run) return <DatDrive key={generation} run={run} rescue={() => openExploration(null, run.route.seed)}
    onExit={() => {
      if(tutorial){navigateToPage('huong-dan');return}
      saveWorld(run, weather);
      setSaved(readWorld());
      setRun(null);
    }} weather={weather} setWeather={setWeather} />;
  if(tutorial)return <p className="shell" role="status">Đang chuẩn bị xe tập…</p>;
  const previous=saved && (explorationBikes.find(v=>v.id===saved.bike?.id) ?? EXPLORATION_MODELS.find(v=>v.id===saved.vehicle));
  return <main className="shell trip-setup">
    <header><div><h1>Khám phá<span>.</span></h1>
      <p>Chọn phương tiện, thời tiết và vùng muốn đi.</p></div>
      <Compass size={42}/>
    </header>
    <ExploreModes mode="solo" region={regions[0]}/>
    <section className="trip-save"><Compass/><div><strong>Đường đua Hải Vân</strong>
      <span>BMW 330i · Thử thách tính giờ trên đường đua riêng</span></div>
      <button onClick={()=>setRacing(true)}>Vào đường đua</button></section>
    {saved && <section className="trip-save">
      <History/><div><strong>{previous?.label} · {saved.regions.length===DAT_REGIONS.length?'Tất cả các vùng':saved.regions.map(frontierName).join(' · ')||'Liên vùng'}</strong>
      <details><summary>Mã thế giới đã lưu</summary><code>{saved.seed}</code></details></div>
      <button onClick={()=>openExploration(saved)}>Lái tiếp <ArrowRight size={16}/></button>
    </section>}
    <section className="trip-grid">
      <div className="trip-pane">
        <h2><Route/> Phương tiện</h2>
        <div className="trip-tabs">
          <button aria-pressed={!cycleModel} onClick={()=>setCycleModel(null)}><CarFront/>Ô tô</button>
          <button aria-pressed={!!cycleModel} onClick={()=>setCycleModel(cycleModel??explorationBikes[0])}><Bike/>Xe hai bánh</button>
        </div>
        {cycleModel ? <>
          <label className="dat-picker">Mẫu xe<select value={cycleModel.id} onChange={e=>setCycleModel(explorationBikes.find(v=>v.id===e.target.value))}>
            {explorationBikes.map(v=><option key={v.id} value={v.id}>{v.label}</option>)}
          </select></label>
          {cycleModel.special&&<a href={'/xem-xe/'+cycleModel.id}>Xem xe 3D</a>}
          <small>{cycleModel.motor?(cycleModel.ratios?'4 số · C giảm số, V tăng số.':cycleModel.motor==='electric'?'Động cơ điện · Ga tự động.':'Hộp số vô cấp · Vặn ga để chạy.'):cycleModel===explorationBikes[0]?'Xe phố, nhịp đạp nhẹ.':'Tư thế thấp, tăng tốc nhanh hơn.'} Mượn miễn phí, ô tô đỗ ở điểm xuất phát.</small>
        </> : <div className="trip-model">
          <label className="dat-picker">Mẫu xe<select value={vehicle.id} onChange={e=>setVehicle(EXPLORATION_MODELS.find(v=>v.id===e.target.value))}>
            {['Ô tô','Xe chuyên dụng','Xe thể thao'].map((group,i)=><optgroup key={group} label={group}>
            {EXPLORATION_MODELS.filter(v=>(v.sports!=null?2:v.special?1:0)===i).map(v=><option key={v.id} value={v.id}>{v.label} · {isManual(v)?'Số sàn':'Tự động'}</option>)}</optgroup>)}
          </select></label>
          <a href={'/xem-xe/'+(vehicle.id==='electric'?'vf5':vehicle.id)}>Xem xe 3D</a>
        </div>}
        <label className="dat-picker">Thời tiết<select value={weather} onChange={e=>setWeather(e.target.value)}>
          <option value="auto">Tự động theo vùng</option>
          {Object.entries(DAT_WEATHER).map(([id,opt])=><option key={id} value={id}>{opt.label}</option>)}
        </select></label>
      </div>
      <div className="trip-pane">
        <h2><MapPinned/> Vùng khám phá</h2>
        <div className="trip-regions" role="group" aria-label="Vùng khám phá">
          {['all',...DAT_REGIONS].map(id=>{
            const Icon=landscapeIcons[id]??Layers;
            return <button key={id} aria-pressed={id==='all'?!regions.length:regions.includes(id)}
              onClick={()=>setRegions(list=>id==='all'?[]:list.includes(id)?list.filter(v=>v!==id):[...list,id])}>
              <Icon/>{id==='all'?'Tất cả':frontierName(id)}
            </button>
          })}
        </div>
        {regions.length>1&&<small>{regions.map(frontierName).join(' → ')}</small>}
        <button type="button" className="button" onClick={()=>openExploration(null,null,true)}>Chuyến mới · Vào phố Hồ Sen</button>
        {!cycleModel&&<label className="dat-picker">Hợp đồng vùng cao
          <select value={shipment} onChange={e=>setShipment(e.target.value)}>
            <option value="">Lái tự do</option>
            {shipments.map((j,i)=><option key={i} value={i} disabled={j.light&&(vehicle.commercial||vehicle.licence==='C1')}>{j.label} · {j.kg} kg{j.light?' · Xe nhỏ':''}</option>)}
          </select>
        </label>}
        <button type="button" className="button" onClick={()=>openExploration(null,'deo-may',false,true)}><Mountain size={18}/> Ngoại thành · Đèo Mây</button>
        <label className="dat-picker">Mã thế giới<input maxLength={64} value={seed} onChange={e=>setSeed(e.target.value)} placeholder="Để trống để tạo ngẫu nhiên"/></label>
      </div>
      <footer><p>{saved?'Chuyến mới sẽ thay vị trí đã lưu trên thiết bị này.':'Tiến độ Khám phá tự lưu trên thiết bị này.'}</p>
        <button className="button exam-primary" onClick={()=>openExploration()}>Bắt đầu khám phá <ArrowRight size={17}/></button>
      </footer>
    </section>
  </main>;
}
