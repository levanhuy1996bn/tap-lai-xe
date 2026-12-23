import {RoadGuide} from './road-guide.jsx';
import {MapLeaves} from './map-leaves.jsx';
import {BoardingDoor} from './cabin-motion.jsx';
import {LifeVest} from './skiff-model.jsx';
import {wornColor} from './game/mall-retail.js';
import {MainlandStation} from './coach.jsx';
import {PickupVehicle} from './taxi-pickup.jsx';
import TripKiosks from './trip-kiosks.jsx';
import {diveView} from './game/dive-view.js';
import {createDiveRenderer} from './dive-render.js';
import {waterRig,transitionRig} from './game/swimming.js';
import {inWildlife} from './game/wildlife.js';
import {enclosedNave} from './game/church-view.js';
import {giftShopAt} from './game/gift-shop.js';
import {schoolAt} from './game/preschool.js';
import {nearbyHouse,houseHeight,storey,flight,stairWidth} from './game/parish-houses.js';
import {snowPark} from './game/winter.js';
import {ChristmasEnabled,LightBudget} from './season.js';
import {west,east,tunnelZ,refugeX} from './game/hai-van.js';
import KeyDelivery from './key-delivery.jsx';
import GarageLot from './garage-lot.jsx';
import {dealerPoint,showroomPosition} from './game/dealer.js';
import {atLot} from './game/courtyard.js';
import {atHome,homeLift} from './game/walk-home.js';
import {cameraDrag,bindCameraDrag} from './game/camera-drag.js';
import {reflectionProbe} from './strada/reflection.js';
import {TyreTracks} from './tyre-tracks.jsx';
import {prepareTraffic} from './game/traffic-index.js';
import {frameHistory} from './game/frame-history.js';
import {padInput} from './device-input.js';
import {SprintTrack} from './time-trial.jsx';
import {RepairScene} from './breakdowns.jsx';
import {AirportStop} from './airport.jsx';
import {airportJobs} from './game/airport.js';
import {crops} from './game/agriculture.js';
import {Farms} from './agriculture.jsx';
import RescueScene from './rescue-scene.jsx';
import {workPose} from './game/site-operations.js';
import {construction} from './game/construction.js';
import {ConstructionStop,BuildingSite} from './construction.jsx';
import {WorkZone} from './municipal.jsx';
import {municipal} from './game/municipal.js';
import {DepotDoor} from './depot-door.jsx';
import {Semi} from './semi.jsx';
import {ReverseAssist} from './reverse-assist.jsx';
import {soleGround} from './game/sole-ground.js';
import {captureTrafficFrame} from './game/traffic-records.js';
import {tyreCompression} from './game/instruments.js';
import {chasePose} from './game/ride.js';
import {photoCrop,photoPose,photoSession} from './game/photo.js';
import {photoFilm} from './photo-film.js';
import {SeatedDriver,TyreWake,TailGlow} from './vehicle-detail.jsx';
import {axleAngle,rollingDistance} from './game/ride.js';
import {recordFps} from './game/beta.js';
import {frameBudget,frameDue,detailBudget} from './game/frame-budget.js';
import {wheelTravel,datGrip} from './dat-physics.js';
import StreetEvents from './street-events.jsx';
import {createDriveFilm,cameraResponse,vehicleFinish} from './drive-film.js';
import {festival,venues} from './game/festival.js';
import {datHour} from './dat-clock.js';
import {TwoWheelerBody} from './dat-vehicles.jsx';
import { footCamera, outfits } from './game/on-foot.js';
import { WalkerModel } from './dat-people.jsx';
import { VehicleLights } from './road-equipment.jsx';
import React, { memo, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { roadHeight } from './courses.js';
import { advance, BOUNDS, lessonStep, score, worldPoint } from './driving.js';
import { Yard } from './yard.jsx';
import {RoadTrafficBody} from './dat-vehicles.jsx';
import { Cockpit, Exterior } from './vehicle-model.jsx';
import { examProfile, examRoadHeight } from './exam-layout.js';
import { botVehicles } from './exam-traffic.js';
import { RoadWorld } from './road-world.jsx';
import {usePlate} from './plate-editor.jsx';
import {doorPose} from './game/on-foot.js';
import {handoffPose} from './game/career.js';
import {JobScene,Parcel,DeliveryScene} from './job-scene.jsx';
import {ConvoyCar,CompanySite} from './convoy-cars.jsx';
import { DatWorld } from './dat-world.jsx';
import { QUALITY, steeringWheelRange } from './driving-settings.js';
import { advanceFreeDrive } from './yard-obstacles.js';

function mirrorView(vehicle, index) {
  const { body, mirror } = vehicle;
  if (index === 1) return { x: 0, y: mirror.rearHeight, z: mirror.rearZ, targetX: 0, targetY: .44, targetZ: 10 };
  const side = index === 0 ? -1 : 1;
  const truck = vehicle.commercial || vehicle.licence === 'C1';
  const x = side * (body.halfWidth + (truck ? .32 : .15));
  return { x, y: mirror.height, z: mirror.z, targetX: x + side * (truck ? .85 : 1.12), targetY: truck ? -.1 : -.38, targetZ: 5 };
}

function mirrorRenderer(low) {
  const plane = new THREE.PlaneGeometry(2, 2);
  const material = new THREE.MeshBasicMaterial({ depthTest: false, depthWrite: false });
  const quad = new THREE.Scene();
  quad.add(new THREE.Mesh(plane, material));
  const screenCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  screenCamera.position.z = 1;
  const targets = [];
  function targetAt(index){
    if(targets[index])return targets[index];
    const target = new THREE.WebGLRenderTarget(low?200:320, low?85:136, { depthBuffer: true });
    if (index < 3) {
      target.texture.repeat.x = -1;
      target.texture.offset.x = 1;
    }
    targets[index]=target;
    return target;
  }
  const cameras = Array.from({ length: 6 }, (_, index) =>
    new THREE.PerspectiveCamera(index === 1 ? 31 : index < 3 ? 39 : 52, 2.4, 0.09, 110));
  return { plane, material, quad, screenCamera, cameras, targets, targetAt };
}

const TrafficCar = memo(function TrafficCar({ vehicle, index, traffic }) {
  const body = useRef(null);
  const frontWheels = useRef([]);
  const spinningWheels = useRef([]);
  const signals = useRef({});
  useFrame(({ clock }) => {
    const bot = traffic.current[index];
    body.current.visible = Boolean(bot?.visible);
    if (!bot?.visible) return;
    const car = bot.exam.car;
    const axle = worldPoint(car, 0, -vehicle.wheelbase);
    const { scale } = bot.exam.profile;
    const ground = examRoadHeight(car.x, car.z, scale);
    const pitch = Math.atan2(examRoadHeight(axle.x, axle.z, scale) - ground, vehicle.wheelbase);
    body.current.position.set(car.x, ground, car.z);
    body.current.rotation.set(pitch, car.yaw, 0, 'YXZ');
    frontWheels.current.forEach((wheel,i)=>{if(wheel)wheel.rotation.y=-axleAngle(car.steer,vehicle.wheelbase,vehicle.tires[i].x)});
    for (const wheel of spinningWheels.current) if (wheel) wheel.rotation.x = -car.travel / vehicle.wheelRadius;
    const blink = clock.elapsedTime % 0.76 < 0.38;
    signals.current.left.visible = blink && bot.signal === 'left';
    signals.current.right.visible = blink && bot.signal === 'right';
  });
  return <group ref={body} visible={false}>
    <Exterior frontWheels={frontWheels} spinningWheels={spinningWheels} signals={signals} vehicle={vehicle} />
  </group>;
});

function TireGuide({ session, fullYard }) {
  const geometry = useMemo(() => {
    const value = new THREE.BufferGeometry();
    value.setAttribute('position', new THREE.BufferAttribute(new Float32Array(22 * 2 * 3), 3));
    return value;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame(() => {
    const car = session.current;
    const { wheelbase, tireOffset } = car.vehicle;
    const reverse = car.gear === 'R';
    const positions = geometry.attributes.position;
    const pose = { x: car.x, z: car.z, yaw: car.yaw };
    const step = reverse ? -.31 : .31;
    const arc = -step * Math.tan(car.steer) / wheelbase;
    for (let i = 0; i < 12; i++) {
      for (const [side, offset] of [[-1, 0], [1, 66]]) {
        const wheel = worldPoint(pose, side * tireOffset, reverse ? 0 : -wheelbase);
        const height = fullYard ? examRoadHeight(wheel.x, wheel.z) : roadHeight(car.course, wheel.x, wheel.z);
        if (i > 0) positions.setXYZ(offset / 3 + (i - 1) * 2 + 1, wheel.x, height + .043, wheel.z);
        if (i < 11) positions.setXYZ(offset / 3 + i * 2, wheel.x, height + .043, wheel.z);
      }
      pose.x -= Math.sin(pose.yaw + arc / 2) * step;
      pose.z -= Math.cos(pose.yaw + arc / 2) * step;
      pose.yaw += arc;
    }
    positions.needsUpdate = true;
  });
  return <lineSegments geometry={geometry} frustumCulled={false}><lineBasicMaterial color="#f6c860" /></lineSegments>;
}

const PATH_GUIDE_STEPS = 24;

function PathGuide({ session, view }) {
  const mesh = useRef(null);
  const geometry = useMemo(() => {
    const shape = new THREE.PlaneGeometry(1, 1, 1, PATH_GUIDE_STEPS);
    shape.setAttribute('position', new THREE.BufferAttribute(new Float32Array((PATH_GUIDE_STEPS + 1) * 6), 3)
      .setUsage(THREE.DynamicDrawUsage));
    return shape;
  }, []);
  const uniforms = useMemo(() => ({ reversing: { value: 0 }, windshield: { value: 0 } }), []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame(() => {
    const car = session.current;
    const forward = car.gear === 'D' || Number(car.gear) > 0;
    const reverse = car.gear === 'R';
    const driver = view === 'driver';
    mesh.current.visible = view !== 'cabin' && !car.done && (forward || reverse || (driver && car.engineOn && car.gear === 'N'));
    if (!mesh.current.visible) return;

    mesh.current.material.uniforms.reversing.value = Number(reverse);
    mesh.current.material.uniforms.windshield.value = Number(driver);
    const { wheelbase, body } = car.vehicle;
    const pose = { x: car.x, z: car.z, yaw: car.yaw };
    const length = driver && !reverse ? 17 - 8 * Math.abs(car.steer) / car.vehicle.steerLimit : 7.2;
    const distance = (reverse ? -1 : 1) * length / PATH_GUIDE_STEPS;
    const turn = -distance * Math.tan(car.steer) / wheelbase;
    const scale = examProfile(car.vehicle).scale;
    const positions = geometry.attributes.position;
    for (let i = 0; i <= PATH_GUIDE_STEPS; i++) {
      for (let side = 0; side < 2; side++) {
        const edge = worldPoint(pose, (side * 2 - 1) * body.halfWidth, reverse ? body.rear : body.front);
        positions.setXYZ(i * 2 + side, edge.x, examRoadHeight(edge.x, edge.z, scale) + .067, edge.z);
      }
      pose.x -= Math.sin(pose.yaw + turn / 2) * distance;
      pose.z -= Math.cos(pose.yaw + turn / 2) * distance;
      pose.yaw += turn;
    }
    positions.needsUpdate = true;
  });
  return <mesh ref={mesh} geometry={geometry} frustumCulled={false} renderOrder={2}>
    <shaderMaterial transparent depthWrite={false} side={THREE.DoubleSide} uniforms={uniforms}
      vertexShader={`
        varying vec2 guideUv;
        void main() {
          guideUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `}
      fragmentShader={`
        uniform float reversing;
        uniform float windshield;
        varying vec2 guideUv;
        void main() {
          float lateral = abs(guideUv.x - .5);
          float edge = smoothstep(.419, .484, lateral);
          float fade = smoothstep(.01, .50, guideUv.y);
          vec3 fill = mix(vec3(.12, .72, 1.), vec3(1., .57, .22), reversing);
          vec3 rim = mix(vec3(.68, .95, 1.), vec3(1., .85, .53), reversing);
          gl_FragColor = vec4(mix(fill, rim, edge), mix(.23 + windshield * .30, .96, edge) * fade);
        }
      `} />
  </mesh>;
}

function PlayerBicycle({session,route,bike,playerLook,outfit,handoff,parked,shirt}) {
  const body=useRef(),rider=useRef(),wheels=useRef([]),guide=useRef();
  useFrame(()=>{
    const p=parked??session.current.onFoot;
    if(!p || p.bike!==bike)return;
    const rear=worldPoint(p,0,bike.vehicle.wheelbase/2);
    body.current.position.set(rear.x,route.heightAt(rear.x,rear.z)+.026,rear.z);
    body.current.rotation.set(bike.grade,p.yaw,bike.lean,'YXZ');
    if(parked)return;
    rider.current.visible=!handoff&&!bike.side&&bike.view!=='driver'&&bike.view!=='rear';
    rider.current.position.copy(body.current.position);
    rider.current.rotation.copy(body.current.rotation);
    guide.current.visible=!handoff&&!!bike.side;
    if(bike.side){
      const w=worldPoint(p,bike.side*.56,.06);
      guide.current.position.set(w.x,route.heightAt(w.x,w.z)+.026,w.z);
      guide.current.rotation.y=p.yaw;
    }
    wheels.current.forEach((wheel,i)=>{
      if(wheel){
        const frontBike=i===1&&bike.vehicle.kind==='bicycle';
        const travel=frontBike?bike.frontTravel:bike.travel;
        wheel.rotation.set(-travel/bike.vehicle.wheelRadius,i===1&&!frontBike?bike.steer:0,0,'YXZ');
      }
    });
  });
  return <>
    <TwoWheelerBody appearance={playerLook} parked={!!parked} shirt={shirt??outfits[outfit]?.[1]} bot={bike} bodyRef={body} riderRef={rider} wheelRefs={wheels}/>
    <group ref={guide}><WalkerModel color={shirt??outfits[outfit][1]} index={outfit} look={session.current.onFoot?.look} state={()=>session.current.onFoot}/></group>
  </>;
}

const senMode=import.meta.env.DEV && typeof window!=='undefined' && new URLSearchParams(window.location.search).get('sen95');
const SenTrial=import.meta.env.DEV && senMode && ['both','model','light','lan'].includes(senMode)
  ? React.lazy(()=>import('./sen95/preview.jsx')) : null;

function PlayerOnFoot({groupPhoto,session, route, root, outfit, mission,boarding,usingPhone,reducedMotion}) {
  const visual=useRef({});
  const ground=useMemo(()=>soleGround(route),[route]);
  const cargo=useRef();
  const carrying=(session.current.onFoot??boarding)?.carrying;
  useFrame(() => {
    const car=session.current,p=car.onFoot??boarding;
    const step=car.doorStep;
    const now=performance.now();
    const pose=p&&step&&!reducedMotion&&!p.moving&&now-step.at<520?doorPose(step,p,now):null;
    root.current.visible = (!!car.onFoot||!!(pose&&step.entering));
    if(p?.ride?.inside||car.skiff?.deck)root.current.visible=false;
    visual.current.person=p;
    const taxi=car.taxiPickup;
    const entering=taxi?.status==='opening'?Math.max(0,(taxi.clock-1.06)/.44):0;
    visual.current.bend=pose?.bend??(entering*(taxi?.seat==='bike'?.08:.27));
    visual.current.nod=pose||entering?-visual.current.bend*1.35:undefined;
    visual.current.step=pose?.stride??Math.sin(entering*Math.PI);
    visual.current.reach=p?.givingAt==null||!mission?.recipient?0:handoffPose(p,mission.recipient,now).reach;
    if (!p) return;
    const base=ground(p.x,p.z,p);
    visual.current.base=base;
    visual.current.ground=p.resting||entering||pose||groupPhoto||car.skiff?null:ground;
    visual.current.reduced=reducedMotion;
    root.current.position.set(p.x,base,p.z);
    if(p.ride?.height!=null)root.current.position.y=p.ride.height;
    if(car.skiff)root.current.position.y=-.38;
    if(['serve','eat'].includes(p.order?.phase)){
      root.current.position.set(p.order.site.x,.13,p.order.site.z);
    }
    if(p.slide)root.current.position.y=p.slide.height-(p.slide.seated?.45:0);
    root.current.rotation.order="YXZ";
    root.current.rotation.x=0;
    if(p.bank||p.water){
      const {y,offset,lean}=p.bank?transitionRig(p):waterRig(p);
      root.current.rotation.x=-lean;
      root.current.position.set(p.x+Math.sin(p.facing)*offset,y,p.z+Math.cos(p.facing)*offset);
    }
    if(pose){root.current.position.x=pose.x;root.current.position.z=pose.z}
    const devotion=p.activity?.prayer;
    if(devotion)root.current.position.y+=.065+.076*(devotion.kneel??0);
    const seat=p.activity?.seat;
    if(seat){
      const rite=p.activity.rite;
      const shift=rite&&!p.activity.procession ? .82*(1-rite.sit) : 0;
      root.current.position.set(seat.x,route.heightAt(seat.x,seat.z)+(seat.lift??.05),seat.z-shift);
    }
    root.current.rotation.y = groupPhoto?0:seat?.facing??p.facing;
    if(p.resting){
      const bed=p.resting;
      root.current.position.set(bed.x,base+.79,bed.z+.86*bed.sign);
      root.current.rotation.set(Math.PI/2,bed.sign===1?Math.PI:0,0,'YXZ');
    }
    if(cargo.current){
      const reach=visual.current.reach;
      cargo.current.position.set(0,1.08+.06*Math.sin(reach*Math.PI),-.43-.12*reach);
    }
  });
  const walker=<WalkerModel color={wornColor(mission?.phone?.profile)??outfits[outfit][1]} index={outfit} look={(session.current.onFoot??boarding)?.look}
      exchange={mission?.world?.delivery?.buyer} visual={visual} usingPhone={usingPhone} state={()=>visual.current.person}/>;
  return <group ref={root}>
    {SenTrial?<React.Suspense fallback={walker}>
      <SenTrial visual={visual} mode={senMode} session={session} blocked={usingPhone||groupPhoto||boarding} reduced={reducedMotion}>{walker}</SenTrial>
    </React.Suspense>:walker}
    {(mission?.phone?.profile.driver_life?.skiff?.vest||mission?.phone?.profile.driver_life?.river&&!mission.phone.profile.driver_life.river.bus||mission?.phone?.profile.driver_life?.skipper)&&<LifeVest session={session}/>}
    {carrying&&<group ref={cargo}><Parcel kind={carrying}/></group>}
    <mesh rotation-x={-Math.PI/2} position={[0,.016,0]} scale={[.33,.23,1]}>
      <circleGeometry args={[1,24]}/><meshBasicMaterial color="#192820" transparent opacity={.26} depthWrite={false}/>
    </mesh>
  </group>;
}

import {RoadGrime} from './wash.jsx';
import {RoadEffects} from './road-effects.jsx';
function DriveScene({ history, recorder,photo,photoCanvas,boarding,usingPhone,gps,turn,reducedDetail,hidden,onReady,events,capture, bike, playerLook, avatar, lit, reverse, damage, mission, convoy, course, session, inputs, view, signal, hazards, vehicle, guides, onFrame, mirrorRefs,
  settings, handbrake, belt, exam, tour, road, datRoute, result, traffic, showBots, stepExam, tickExam }) {
  const body = useRef(null);
  const localPlate=usePlate(vehicle.id);
  const cockpit = useRef(null);
  const steeringWheel = useRef(null);
  const speedNeedle = useRef(null);
  const frontWheels = useRef([]);
  const spinningWheels = useRef([]);
  const lastTravel=useRef(0),groundLevel=useRef(0);
  const exterior = useRef(null);
  const signals = useRef({});
  const remaining = useRef(0);
  const lastReport = useRef(0);
  const cinematic=!!datRoute?.exploration;
  const quality=cinematic?settings.quality:'low';
  const probe=useRef(null);
  const roadReflection=useMemo(()=>settings.reflection!==false&&!settings.batterySaver&&(quality==='high'||quality==='ultra')
    ? {roadCube:{value:null},roadBlend:{value:0}} : null,[quality,settings.batterySaver,settings.reflection]);
  useLayoutEffect(()=>{
    if(settings.reflection!==false&&!settings.batterySaver&&vehicle.licence!=='C1'&&vehicle.kind!=='motorcycle'&&vehicle.kind!=='bicycle')
      probe.current=reflectionProbe(quality,roadReflection);
    return ()=>{probe.current?.dispose();probe.current=null};
  },[quality,settings.batterySaver,vehicle,roadReflection,settings.reflection]);
  useEffect(()=>{
    if(!import.meta.env.DEV||!new URLSearchParams(location.search).has('tune'))return;
    let alive=true,close;
    import('./scene-tuner.js').then(({panel})=>{if(alive)close=panel()});
    return ()=>{alive=false;close?.()};
  },[]);
  const film=useRef(),finish=useRef(),motion=useRef({zoom:0,pull:0,roll:0});
  useLayoutEffect(()=>{
    if(settings.quality!=='low'&&!settings.batterySaver)finish.current=vehicleFinish(exterior.current,!!datRoute?.pass);
    return ()=>{finish.current?.dispose();finish.current=null};
  },[settings.quality,settings.batterySaver,vehicle,datRoute?.pass]);
  // A missing HDR extension is cached as false. Never call dispose on that sentinel.
  useLayoutEffect(()=>()=>{
    if(film.current)film.current.dispose();
    film.current=null;
  },[quality,settings.batterySaver]);
  const swimmerRoot=useRef(),diveRenderer=useRef();
  const riverEye=useMemo(()=>({dive:null,y:0,rotation:new THREE.Quaternion()}),[]);
  const surfaceRotation=useMemo(()=>new THREE.Quaternion(),[]);
  useLayoutEffect(()=>()=>{diveRenderer.current?.dispose();diveRenderer.current=null},[quality,settings.batterySaver,settings.reflection]);
  const chaseRig=useRef({}),walkRig=useRef({});
  const pewRig=useMemo(()=>({eye:new THREE.Vector3(),aim:new THREE.Vector3(),target:new THREE.Vector3()}),[]);
  const cameraImpact = useRef({ car: null, event: null, time: 1 });
  // Third-person mobile starts without mounting a hidden dashboard.
  // Keep it after first use so camera changes don't recompile materials.
  const worldSession=useMemo(()=>photo?photoSession(session.current,photo):session,
    [session,photo?.hour,photo?.weather]);
  const invalidatePhoto=useThree(s=>s.invalidate);
  const canvas=useThree(s=>s.gl.domElement);
  const drag=useMemo(cameraDrag,[]),seatView=useRef(false);
  const canDrag=!hidden&&!photo&&!mission?.exchange&&(!!session.current.onFoot||view!=='rear'&&view!=='surround');
  useEffect(()=>{
    if(canDrag)return bindCameraDrag(canvas,drag);
  },[canvas,drag,canDrag,view]);
  const showFrame=useRef(0),wildlifeFrame=useRef(0);
  const zoom=useRef({target:1,current:1});
  useLayoutEffect(()=>{
    drag.reset();
    zoom.current={target:1,current:1};
  },[drag,view,vehicle.id,session.current.centerRequest]);
  useEffect(()=>{
    if(hidden||photo)return;
    const viewport=canvas.closest('.viewport')??canvas;
    function wheelZoom(e){
      if(e.defaultPrevented||e.ctrlKey||e.metaKey||!e.deltaY||
        e.target.closest('dialog,.dat-map-stage,input,select,textarea,[role="dialog"]'))return;
      e.preventDefault();
      const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?400:1);
      const state=zoom.current;
      state.target=THREE.MathUtils.clamp(state.target*Math.exp(-THREE.MathUtils.clamp(pixels,-150,150)*.0018),.65,2.5);
      if(Math.abs(state.target-1)<.0001)state.target=1;
    }
    viewport.addEventListener('wheel',wheelZoom,{passive:false});
    return ()=>viewport.removeEventListener('wheel',wheelZoom);
  },[canvas,hidden,photo]);
  useLayoutEffect(()=>{
    if(photo&&!hidden)invalidatePhoto(3);
  },[photo,hidden,invalidatePhoto]);
  const lens=useMemo(()=>photo?photoFilm():null,[!!photo]);
  useEffect(()=>()=>lens?.dispose(),[lens]);
  const interiorView=view==='driver'||view==='cabin';
  const [visitedCabin,setVisitedCabin]=React.useState(interiorView);
  const showCockpit=interiorView||visitedCabin;
  useLayoutEffect(()=>{if(interiorView)setVisitedCabin(true)},[interiorView]);
  const low=settings.quality==='low'||settings.batterySaver;
  const glazed=!low&&!vehicle.commercial&&!vehicle.serviceBus&&!vehicle.transitId&&vehicle.licence!=='C1';
  const mirror = useMemo(()=>mirrorRenderer(low), [low]);
  const cabinFeeds=view==='cabin'&&settings.mirrors&&!hidden&&!photo&&
    (vehicle.sports!=null||vehicle.id==='bmw-330i'||vehicle.id==='mercedes-glc');
  const mirrorIdle=useRef(null);
  const systemMotion = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  const reducedMotion=settings.reduceMotion||systemMotion;

  useLayoutEffect(() => {
    cockpit.current.traverse(object => {
      object.castShadow = false;
      object.receiveShadow = false;
    });
  }, [showCockpit,vehicle.id]);

  useEffect(() => () => {
    mirror.targets.forEach(target => target.dispose());
    mirror.plane.dispose();
    mirror.material.dispose();
  }, [mirror]);

  useFrame(({ gl, scene, camera, size }, delta) => {
    if(hidden||document.hidden||gl.getContext().isContextLost())return;
    const tickStart=performance.now();
    const car = session.current;
    // The cabin meshes have already sampled this clock in their frame callbacks.
    const passenger=car.onFoot;
    const firstPersonRide=!!passenger?.ride?.inside;
    const rideId=passenger?.ride?.id,seatPitch=passenger?.ride?.pitch??0;
    const seatX=passenger?.x,seatZ=passenger?.z,seatY=passenger?.ride?.height,seatYaw=passenger?.yaw;
    if(firstPersonRide!==seatView.current){
      seatView.current=firstPersonRide;
      drag.reset();
    }
    const dt = 1 / 120;
    if (exam) tickExam();
    remaining.current += Math.min(delta, 0.08);
    const control = { ...(car.onFoot?inputs.current:padInput(inputs.current)), steeringReturn: settings.steeringReturn, progressiveSteering: true };
    // The yard keeps its own speed, scoring and collision rules.
    if(!datRoute)control.yardGrip=datGrip('paved','clear',car.vehicle);
    while (remaining.current >= dt) {
      if (exam || road || datRoute) stepExam(control, dt);
      else if (tour) advanceFreeDrive(car, { ...control, handbrake }, dt);
      else advance(car, { ...control, handbrake }, dt);
      remaining.current -= dt;
    }

    drag.update(canDrag&&car.onFoot?.water?.id==='river'&&!reducedMotion,delta);
    const tickEnd=performance.now();
    if(view!=='chase'||car.onFoot||mission?.exchange||car.towing||reducedMotion)chaseRig.current.car=null;
    const fullYard = exam || tour;
    const profile = examProfile(vehicle);
    const heightAt = datRoute?.heightAt ?? (fullYard
      ? (x, z) => examRoadHeight(x, z, profile.scale)
      : (x, z) => roadHeight(car.course, x, z));
    const ground = heightAt(car.x, car.z);
    groundLevel.current=ground;
    const axle = worldPoint(car, 0, -vehicle.wheelbase);
    const pitch = Math.atan2(heightAt(axle.x, axle.z) - ground, vehicle.wheelbase);
    body.current.visible = !car.careerCycle && !(exam && profile.id === 'C1' && showBots && result?.status === 'passed');
    const suspension = !reducedMotion ? car.datBody : null;
    body.current.position.set(car.x, ground + (suspension?.heave ?? 0), car.z);
    body.current.rotation.set(pitch + (suspension?.pitch ?? 0), car.yaw, suspension?.roll ?? 0, 'YXZ');
    if(steeringWheel.current)steeringWheel.current.rotation.z = -car.steer / vehicle.steerLimit * THREE.MathUtils.degToRad(steeringWheelRange(vehicle, settings) / 2);
    if (speedNeedle.current) speedNeedle.current.rotation.z = -THREE.MathUtils.degToRad(150 + Math.min(180, Math.abs(car.speed * 3.6)) * (240/180));
    const travelled=car.travel-lastTravel.current;
    lastTravel.current=car.travel;
    const curvature=Math.tan(car.steer)/vehicle.wheelbase;
    frontWheels.current.forEach((wheel,i)=>{
      if(wheel)wheel.rotation.y=-axleAngle(car.steer,vehicle.wheelbase,vehicle.tires?.[i]?.x??0);
    });
    spinningWheels.current.forEach((wheel,i)=>{
      if(!wheel)return;
      const tire=vehicle.tires?.[i];
      const metres=tire?rollingDistance(travelled,curvature,tire,car.brakingSlip??0,car.handbrake??handbrake):travelled;
      wheel.rotation.x=(wheel.rotation.x-metres/vehicle.wheelRadius)%(Math.PI*2);
      if(!exterior.current.visible||vehicle.serviceBus||!tire)return;
      const punctured=car.failure?.kind==='puncture'&&tire.front&&tire.x>0;
      const flat=punctured?.32:tyreCompression(car.damage,car.hitSide,tire);
      // Compress the stationary axle so the tyre stays flat against the road as it spins.
      if(punctured||wheel.userData.punctured||(!vehicle.transitId&&!vehicle.commercial&&vehicle.licence!=='C1')){
        wheel.userData.punctured=punctured;
        wheel.parent.scale.set(1+flat*.24,1-flat,1);
        wheel.parent.position.y=vehicle.wheelRadius*(1-flat)-(vehicle.rideHeight??0);
      }
      wheel.position.y=suspension?wheelTravel(wheel.userData,tire,car,heightAt,ground,pitch,delta):0;
    });
    const finding=car.datClock<car.flashUntil;
    const period = finding?0:hazards ?? signal?.since;
    const lit = period != null && (performance.now() - period) % 760 < 380;
    if(signals.current.left)signals.current.left.visible = lit && (finding || hazards != null || signal?.direction === 'left');
    if(signals.current.right)signals.current.right.visible = lit && (finding || hazards != null || signal?.direction === 'right');
    if (signals.current.brake) signals.current.brake.visible = !car.onFoot && Boolean(control.brake) && !car.done;
    const driver = view === 'driver';
    camera.near = driver || view === 'cabin' ? .045 : .38;
    const cabinView = vehicle.cabinView;
    const cabin = view === 'cabin' && (vehicle.id === 'xforce' || cabinView);
    const wing=datRoute&&nearbyHouse(datRoute,car.onFoot);
    const floorLift=car.onFoot?.slide?.height??(car.onFoot?.water?-.57*car.onFoot.water.depth:undefined)??car.onFoot?.ride?.height??(wing?houseHeight(wing,car.onFoot):0);
    if (datRoute && car.onFoot) {
      const p = car.onFoot;
      const cycle=p.bike&&!p.bike.side?p.bike:null;
      const angle=cycle?.view;
      if(cycle&&settings.cycleCenter&&angle!=='free'&&!cycle.dragging&&!cycle.turning&&cycle.speed>1){
        cycle.look*=Math.exp(-3*delta);
        cycle.pitch*=Math.exp(-3*delta);
      }
      const eye = footCamera(datRoute,car,walkRig.current,reducedMotion?0:delta,angle==='front'?Math.PI:cycle?0:canDrag?drag.yaw:0);
      const groundY = heightAt(p.x,p.z)+floorLift;
      camera.near = .06;
      const phoneView=settings.device?.touch&&mission?.free;
      const portraitMix=THREE.MathUtils.smoothstep(1.35-camera.aspect,0,.89);
      camera.fov = wing||schoolAt(p,datRoute)||giftShopAt(p,datRoute)?71:
        phoneView?61+13*portraitMix:57;
      camera.up.set(0,1,0);
      camera.position.set(eye.x,Math.max(groundY,heightAt(eye.x,eye.z))+2.48,eye.z);
      if(cycle){
        const lift=Math.hypot(eye.x-p.x,eye.z-p.z)*(cycle.pitch??0);
        camera.position.y+=car.roads?.shade>0?Math.min(.32,lift):lift;
      }
      const parish=datRoute.churches?.find(q=>Math.abs(p.x-q.x)<19&&p.z>q.z&&p.z<q.z+(q.id==='nam-dinh'?76:36));
      if(parish&&!p.bike){
        const distance=p.z-parish.z;
        const facing=Math.max(0,Math.cos(p.yaw));
        const extent=parish.id==='nam-dinh'?76:36;
        const framing=Math.min(1,distance/19,(extent-distance)/6)*facing**4;
        camera.fov+=framing*21;
        camera.lookAt(p.x,groundY+1.12+framing*1.52,p.z);
      }
      const shot=car.shot;
      if(shot&&car.datClock-shot.start<2&&!p.moving){
        camera.lookAt((p.x+shot.target.x)/2,groundY+(shot.kind==='football' ? .85:2.02),(p.z+shot.target.z)/2);
      }else if(!parish||p.bike)camera.lookAt(p.x,groundY+1.12,p.z);
      if(angle==='driver'||angle==='rear'){
        const yaw=p.yaw+cycle.look+(angle==='rear'?Math.PI:0);
        const h=groundY+(cycle.vehicle.motor?1.57:1.51);
        camera.fov=76;
        camera.position.set(p.x,h,p.z);
        camera.lookAt(p.x-Math.sin(yaw),h-(angle==='rear'?.12:.38)-(cycle.pitch??0)+(cycle.grade||0),p.z-Math.cos(yaw));
      }
    } else if (driver || cabin) {
      const [driverX,eyeY,eyeZ]=vehicle.eye;
      const passenger=!!convoy?.net.riding;
      const eyeX=passenger?-driverX:driverX;
      const xforce = vehicle.id === 'xforce';
      const narrowXforceCabin = xforce && size.width < size.height;
      const cabinEye = narrowXforceCabin ? [-.04, 1.61, -.55] : cabinView?.eye ?? [eyeX + .23, 1.61, -.72];
      const cabinTarget = narrowXforceCabin ? [.09, 1.01, -1.77] : cabinView?.target ?? [-.06, 1.058, -1.77];
      const datSeatLift = driver && datRoute ? (xforce ? .12 : .10) : 0;
      const eye = worldPoint(car, cabin&&!passenger ? cabinEye[0] : eyeX,
        (cabin ? cabinEye[2] : eyeZ + (xforce ? .12 : 0) - datSeatLift) - settings.seatDepth / 100);
      const focus = cabin ? worldPoint(car, passenger ? .14 : cabinTarget[0], cabinTarget[2])
        : worldPoint(car, eyeX + (xforce ? .20 : .09), -12);
      camera.fov = cabin ? 63 : size.width / size.height < 1.25 ? 70 : xforce ? 64 : 59;
      camera.up.set(0, 1, 0);
      const eyeHeight = heightAt(eye.x, eye.z);
      camera.position.set(eye.x, (cabin ? cabinEye[1] : eyeY) + eyeHeight + datSeatLift + settings.seatHeight / 100, eye.z);
      camera.lookAt(focus.x, eyeHeight + (cabin ? cabinTarget[1] : (xforce ? -.36 : .43) + datSeatLift * 1.4 + 6 * Math.sin(pitch)), focus.z);
      // The short dash sits below the driver's sightline in compact EVs.
      if(driver&&vehicle.design==='vf3'&&datRoute)camera.rotateX(-.135);
    } else if(car.semi&&(view==='rear'||view==='surround')){
      const at=worldPoint(car,0,1.5);
      camera.up.set(-Math.sin(car.yaw),0,-Math.cos(car.yaw));
      camera.fov=50;
      camera.position.set(at.x,ground+Math.max(18,13*size.height/size.width),at.z);
      camera.lookAt(at.x,ground,at.z);
    } else if(view==='rear'){
      const eye=worldPoint(car,0,vehicle.body.rear+.09);
      const target=worldPoint(car,0,vehicle.body.rear+3.2);
      camera.up.set(0,1,0);
      camera.fov=size.width<size.height?102:76;
      camera.near=.06;
      camera.position.set(eye.x,heightAt(eye.x,eye.z)+1.24,eye.z);
      camera.lookAt(target.x,heightAt(target.x,target.z)+.12,target.z);
    } else if(view==='surround'){
      const {front,rear,halfWidth}=vehicle.body;
      const at=worldPoint(car,0,(front+rear)/2);
      camera.fov=48;
      camera.up.set(-Math.sin(car.yaw),0,-Math.cos(car.yaw));
      const height=Math.max(rear-front+5,(halfWidth*2+4)*size.height/size.width);
      camera.position.set(at.x,ground+height*1.16,at.z);
      camera.lookAt(at.x,ground,at.z);
    } else if (view === 'front') {
      const eye = worldPoint(car, .66, vehicle.body.front - 5.6);
      const target = worldPoint(car, 0, (vehicle.body.front + vehicle.body.rear) / 2);
      camera.fov = size.width / size.height < 1.25 ? 56 : 42;
      camera.up.set(0, 1, 0);
      camera.position.set(eye.x, ground + 2.35, eye.z);
      camera.lookAt(target.x, ground + .78, target.z);
    } else if (view === 'chase' || view === 'side') {
      const closeYardView = fullYard && view === 'chase';
      const longBody = car.semi ? 8 : datRoute ? Math.max(0, vehicle.body.rear - 2)
        : closeYardView ? Math.max(0, vehicle.body.rear - 2.5) * .65 : 0;
      const framing=datRoute?.exploration&&view==='chase'&&!car.onFoot&&!car.towing;
      const portraitPull=framing?THREE.MathUtils.clamp(1.32-size.width/size.height,0,.8)*1.85:0;
      const chaseDistance = (closeYardView ? 5.55 : (vehicle.transitId||vehicle.special&&vehicle.commercial) ? 8.4 : 6.8)+portraitPull;
      const rig=view==='chase'&&!car.onFoot&&!mission?.exchange&&!car.towing&&!reducedMotion
        ? chasePose(chaseRig.current,car,ground,delta):null;
      const eye = view === 'side' ? worldPoint(car, 6.3 + longBody, 3.6 + longBody * .6) : worldPoint(rig??car, 0, chaseDistance + longBody);
      const focus = worldPoint(car, 0, -3.6 + longBody * .42);
      if (!fullYard && !road && !datRoute) {
        eye.x = THREE.MathUtils.clamp(eye.x, BOUNDS.left + 0.25, BOUNDS.right - 0.25);
        eye.z = THREE.MathUtils.clamp(eye.z, BOUNDS.top + 0.25, BOUNDS.bottom - 0.25);
      }
      const close = 1 - Math.min(1, Math.hypot(eye.x - car.x, eye.z - car.z) / chaseDistance);
      const portrait = size.width / size.height < 1.25;
      camera.fov = (portrait ? 65 : 54) - (closeYardView ? 6 : 0) + close * 9;
      camera.up.set(0, 1, 0);
      const eyeGround=heightAt(eye.x,eye.z);
      camera.position.set(eye.x, Math.max(rig?.ground??ground,eyeGround) + (closeYardView ? 3.95 : (vehicle.transitId||vehicle.special&&vehicle.commercial) ? 5.15 : 3.35) + close * 1.7 + longBody * .48, eye.z);
      camera.lookAt(focus.x, (rig?.ground??ground) + (framing ? .79 : .35), focus.z);
    } else {
      const portrait = size.width / size.height < 1.25;
      const focus = worldPoint(car, 0, fullYard ? -6.1 : -6.5);
      const eye = worldPoint(car, 0, fullYard ? 5.9 : -.7);
      const cameraGround = datRoute || fullYard ? ground : 0;
      camera.fov = fullYard ? (portrait ? 52 : 46) : (portrait ? 51 : 45);
      camera.up.set(-Math.sin(car.yaw), 0, -Math.cos(car.yaw));
      camera.position.set(eye.x, cameraGround + (fullYard ? 21 : road || datRoute ? 27.5 : car.course.finish ? 22 : 18), eye.z);
      camera.lookAt(focus.x, cameraGround, focus.z);
    }
    if(performance.now()-car.washStart<2400){
      const eye=worldPoint(car,-(size.width<size.height?4.8:6.6),vehicle.body.rear+4.7);
      const center=worldPoint(car,0,(vehicle.body.front+vehicle.body.rear)/2);
      camera.position.set(eye.x,ground+3.8,eye.z);
      camera.up.set(0,1,0);
      camera.fov=size.width<size.height?78:48;
      camera.lookAt(center.x,ground+1,center.z);
    }else if(car.towing){
      const eye=worldPoint(car,-(size.width<size.height?4:8),6);
      const hitch=worldPoint(car,0,vehicle.body.front);
      camera.position.set(eye.x,ground+6,eye.z);
      camera.up.set(0,1,0);
      camera.fov=size.width<size.height?66:52;
      camera.lookAt(hitch.x,ground+.85,hitch.z);
    }else if(mission?.exchange&&mission.kind==='ambulance'){
      const rear=car.vehicle.body.rear;
      const eye=worldPoint(car,4.25,rear+5.4),focus=worldPoint(car,0,rear+.94);
      camera.position.set(eye.x,ground+2.65,eye.z);
      camera.up.set(0,1,0);
      camera.fov=size.width<size.height?76:52;
      camera.lookAt(focus.x,ground+1,focus.z);
    }else if(mission?.exchange?.incident){
      const {x,z,eyeX,eyeZ}=mission.exchange.incident;
      const y=datRoute.heightAt(x,z);
      const fire=mission.kind==='fire';
      const {angle,side}=mission.target;
      const c=Math.cos(angle),s=Math.sin(angle);
      camera.up.set(0,1,0);
      if(fire){
        // Frame the midpoint of the nozzle and fire clear of the mobile pedals.
        const portrait=size.width<size.height;
        const distance=portrait?5.2:4.2;
        camera.position.set(x-6*c+distance*side*s,y+6.4,z-6*s-distance*side*c);
        camera.fov=portrait?82:49;
        camera.lookAt(x-1.75*c+.65*side*s,y+1,z-1.75*s-.65*side*c);
      }else{
        camera.position.set(eyeX,y+2.65,eyeZ);
        camera.fov=size.width<size.height?78:48;
        camera.lookAt(x,y+.94,z);
      }
    }else if(mission?.exchange&&!mission.exchange.handoff){
      const e=mission.exchange;
      const eye=mission.bulk?worldPoint(car,5.4,4.5):mission.taxi?worldPoint(car,e.sign*5.8,e.doorZ+4.6):worldPoint(car,-e.sign*2.7,e.doorZ+3.35);
      camera.position.set(eye.x,ground+(mission.bulk?5.6:mission.taxi?3.15:2.05),eye.z);
      camera.up.set(0,1,0);
      camera.fov=50;
      camera.lookAt(e.end.x,ground+(mission.bulk?1.75:1.05),e.end.z);
    }
    if(car.ferry?.phase==='sailing'&&view==='chase'&&!reducedMotion){
      const {elapsed,x,side}=car.ferry;
      const pan=Math.sin(Math.PI*elapsed/14);
      camera.position.lerp(new THREE.Vector3(x+side*14,9,500),pan);
      camera.lookAt(x,1.1,480);
    }
    if(mission?.exchange?.handoff){
      const e=mission.exchange;
      const distance=Math.max(2.75,1.9*size.height/size.width);
      const eye=worldPoint(e,(e.cameraSide??1)*distance,-.28);
      const center=worldPoint(e,0,-.46);
      const y=datRoute.heightAt(e.x,e.z);
      camera.up.set(0,1,0);
      camera.position.set(eye.x,y+1.54,eye.z);
      // Clip foreground scenery that could hide the two hands.
      camera.near=distance-.75;
      camera.fov=49;
      camera.lookAt(center.x,y+.98,center.z);
    }
    const night=cinematic?1-THREE.MathUtils.smoothstep(Math.sin((datHour(worldSession.current)-6)*Math.PI/12),-.26,.26):0;
    finish.current?.update(night,car.condition?.dirt??car.dust??0,car.roadWet??0);
    if(cinematic&&!reducedMotion&&!mission?.exchange&&(view==='chase'||bike)){
      const effect=cameraResponse(bike?.speed??car.speed,bike?.steer??car.steer);
      for(const key of ['zoom','pull','roll']){
        motion.current[key]=THREE.MathUtils.damp(motion.current[key],effect[key],5,delta);
      }
      camera.fov+=motion.current.zoom;
      camera.translateZ(motion.current.pull);
      camera.rotateZ(motion.current.roll);
    }
    if(!reducedMotion&&suspension&&!car.onFoot&&!bike&&!mission?.exchange&&view==='chase'){
      camera.translateY(suspension.heave*.24);
      camera.rotateX(THREE.MathUtils.clamp(suspension.pitch*.14,-.016,.016));
      camera.rotateZ(THREE.MathUtils.clamp(suspension.roll*.12,-.012,.012));
    }
    const shake = cameraImpact.current;
    if (shake.car !== car) Object.assign(shake, { car, event: null, time: 1 });
    if (car.impact && shake.event !== car.impact) Object.assign(shake, { event: car.impact, time: 0 });
    if (!reducedMotion && view !== 'overhead' && shake.time < 0.48) {
      const hardHit = shake.event.kind === 'collision';
      const strength = (shake.event.strength ?? (hardHit ? 1 : 0.52)) * Math.pow(1 - shake.time / 0.48, 2);
      const wave = shake.time * 51;
      camera.translateY(Math.sin(wave) * 0.16 * strength);
      camera.translateX(Math.cos(wave * 0.72) * 0.10 * strength);
      camera.rotateZ(Math.sin(wave * 0.85) * 0.038 * strength);
    }
    if(!reducedMotion && car.rail?.passing && !photo && !mission?.exchange){
      const pulse=Math.max(0,1-car.rail.distance/32);
      camera.translateY(.013*pulse*Math.sin(car.rail.phase*45));
      camera.rotateZ(.002*pulse*Math.sin(car.rail.phase*26));
    }
    shake.time += delta;
    const station=mission?.operation&&mission.ready(car)&&!photo;
    const working=station&&(car.workingAt!=null||mission.operation.index>0);
    const replacePlant=working&&(
      mission.kind==='tipper'&&['roller','digger'].includes(vehicle.special)||
      mission.kind==='rice'&&['tractor','harvest'].includes(vehicle.special)
    );
    if(working){
      const portrait=size.width<size.height;
      camera.up.set(0,1,0);
      camera.near=.08;
      camera.fov=portrait?77:48;
      if(mission.operation.group){
        const group=mission.operation.group;
        const ladder=group==='ladder',tow=group==='tow'||group==='flatbed';
        const eye=worldPoint(car,ladder?-13:tow?-9:6,ladder?1:tow?7:5);
        const center=worldPoint(car,0,ladder?-3.9:tow?2.72:group==='sweep'?0:1.25);
        camera.position.set(eye.x,ground+(ladder?6.6:tow?5.3:3.6),eye.z);
        camera.lookAt(center.x,ground+(ladder?3.7:1.14),center.z);
      }else if(mission.kind==='rice'){
        const {x,z}=mission.site;
        const y=datRoute.heightAt(x,z);
        camera.position.set(x+(portrait?11:5),y+9,z+6);
        camera.lookAt(x-9,y+1,z-4);
      }else{
        const loading=mission.phone.profile.active.completed===0;
        const pose=workPose(mission.site,loading);
        const y=heightAt(pose.x,pose.z)+.05;
        body.current.position.set(pose.x,y,pose.z);
        body.current.rotation.set(0,pose.yaw,0,'YXZ');
        const eye=worldPoint(pose,loading?-6:-8,loading?9:10);
        const center=worldPoint(pose,loading?2.6:0,loading?-.45:2.25);
        camera.position.set(eye.x,y+(loading?5.8:7.4),eye.z);
        camera.lookAt(center.x,y+(loading?1.45:1.01),center.z);
      }
    }
    const indoor=datRoute&&atHome(datRoute,car.onFoot,.16);
    const room=datRoute&&atLot(datRoute,car.onFoot);
    if(room&&room.z<1.45&&!photo){
      const p=car.onFoot,{lot,x,z}=room,dx=Math.sin(p.yaw),dz=Math.cos(p.yaw);
      const limit=(v,d,min,max)=>Math.abs(d)<1e-6?Infinity:((d>0?max:min)-v)/d;
      const boom=Math.max(.06,Math.min(1.85,limit(x,(dx*lot.c+dz*lot.s)/lot.scale[0],-3.62,3.62),
        limit(z,(-dx*lot.s+dz*lot.c)/lot.scale[2],-3.29,p.lotUpper?.06:.87)));
      const y=heightAt(lot.x,lot.z)+(p.lotLift||0);
      camera.position.set(p.x+dx*boom,y+2.12,p.z+dz*boom);
      camera.lookAt(p.x-dx*.48,y+1.26,p.z-dz*.48);
      if(p.lotClimb){
        camera.position.set(p.x-lot.s*.45,y+2.39,p.z+lot.c*.45);
        camera.lookAt(p.x+lot.s*.25,y+1,p.z-lot.c*.25);
      }
      camera.near=.04;camera.fov=78;camera.updateProjectionMatrix();
    }
    if(indoor&&!photo){
      const p=car.onFoot, y=heightAt(p.x,p.z)+homeLift(p);
      const dx=Math.sin(p.yaw),dz=Math.cos(p.yaw);
      // Shorten the boom at each wall and raise it when backing into a corner.
      const limit=(v,d,max)=>Math.abs(d)<1e-6?Infinity:(Math.sign(d)*max-v)/d;
      const distance=Math.max(.08,Math.min(2.1,limit(p.x-indoor.x,dx,1.69),limit(p.z-indoor.z,dz,2.59)));
      // Pull the camera into the hatch before crossing the slab, then ease back out.
      const t=p.climbHome?.t??0;
      const ramp=Math.min(1,t*8,(1-t)*8);
      const boom=distance+(.13-distance)*ramp*ramp*(3-2*ramp);
      camera.position.set(p.x+dx*boom,y+2.26,p.z+dz*boom);
      camera.up.set(0,1,0);
      camera.lookAt(p.x-dx*.38,y+1.13,p.z-dz*.38);
      camera.fov=79;
      if(p.resting){
        const {x,z,sign}=p.resting;
        camera.position.set(x+1.27*sign,y+2.52,z+1.48*sign);
        camera.lookAt(x,y+.76,z);
        camera.fov=camera.aspect<1?78:54;
      }
      camera.near=.04;
    }
    const shop=datRoute?.showroom;
    const local=shop&&car.onFoot&&!bike&&!photo&&showroomPosition(shop,car.onFoot);
    const shopView=local&&Math.abs(local.x+2.2)<2.5&&local.z<3.5&&local.z> -3;
    const leaving=local&&car.freshKeys&&local.z>-.55&&local.z<5&&local.x>-4&&local.x<6;
    if(leaving){
      // Track the walk along the pavement, clear of the glass and the parked car.
      const u=THREE.MathUtils.smoothstep(local.z,-.55,1.6);
      const mix=(1-THREE.MathUtils.smoothstep(local.z,3,5))*(1-THREE.MathUtils.smoothstep(local.x,4,6))*THREE.MathUtils.smoothstep(local.x,-4,-3.45);
      const eye=dealerPoint(shop,THREE.MathUtils.lerp(-2.48,local.x-3.25,u),1.14+.07*u);
      const aim=dealerPoint(shop,THREE.MathUtils.lerp(-2.51,local.x+.7,u),THREE.MathUtils.lerp(-1.51,local.z+.5,u));
      const floor=heightAt(shop.x,shop.z);
      camera.position.lerp({x:eye.x,y:floor+1.83+.31*u,z:eye.z},mix);
      camera.lookAt(THREE.MathUtils.lerp(car.onFoot.x,aim.x,mix),floor+1.1,THREE.MathUtils.lerp(car.onFoot.z,aim.z,mix));
      camera.fov=57+mix*(size.width<size.height?16:0);
    }else if(shopView){
      const p=car.onFoot,t=mission?.world?.delivery?.time??0;
      const zoom=THREE.MathUtils.smoothstep(t,0,1.45)-THREE.MathUtils.smoothstep(t,2.6,4);
      const mix=1-THREE.MathUtils.smoothstep(local.z,.6,3.5);
      const eye=dealerPoint(shop,-2.48,1.14-zoom*(size.width>size.height?1.17:.4));
      const aim=dealerPoint(shop,-2.51,-1.51);
      const floor=heightAt(shop.x,shop.z);
      camera.position.lerp({x:eye.x,y:floor+1.83-.38*zoom,z:eye.z},mix);
      camera.lookAt(p.x+(aim.x-p.x)*mix,floor+1.1+.28*zoom,p.z+(aim.z-p.z)*mix);
      camera.fov=57+mix*(size.width<size.height?16:0)-zoom*9;
    }
    // Give a stopped driver a view beyond the overlook railing.
    if(datRoute?.haiVan&&!car.onFoot&&view==='chase'&&!photo&&car.z<-1158&&Math.abs(car.x-480)<28){
      const u=THREE.MathUtils.smoothstep(-car.z,1158,1166)*(1-THREE.MathUtils.smoothstep(Math.abs(car.x-480),20,28))
        *THREE.MathUtils.smoothstep(Math.cos(car.yaw),.38,.92);
      if(u>0){
        camera.position.y+=6*u;
        const target=worldPoint(car,0,-6);
        camera.lookAt(target.x,ground+.5,target.z);
        camera.fov+=12*u;
      }
    }
    const pew=car.onFoot?.activity?.seat;
    const seated=pew?.church&&!photo;
    const prayer=car.onFoot?.activity?.prayer;
    if(!seated)pewRig.seat=null;
    if(pew?.arena&&!photo){
      camera.position.set(pew.x+(pew.x+601)*.14,pew.lift+2.45,pew.z-2.6);
      camera.lookAt(-601,2.65,821);
      camera.fov=57;
    }else if(pew?.garden&&!photo){
      camera.lookAt(pew.x,heightAt(pew.x,pew.z)+.97,pew.z);
    }else if(prayer&&!photo){
      const p=car.onFoot,floor=heightAt(p.x,p.z);
      const lighting=prayer.kind==='light';
      camera.position.set(p.x+(lighting?prayer.side*1.22:1.2),floor+(lighting?2.03:1.7),p.z+(lighting?1.08:3.17));
      camera.lookAt(p.x+(lighting ? prayer.side*.12 : 0),floor+(lighting?1.13:1.72),p.z-(lighting ? .41 : 3.5));
      camera.fov=lighting?62:65;
    }else if(seated){
      const floor=heightAt(pew.x,pew.z);
      const aisle=car.onFoot.activity.procession;
      camera.position.set(pew.x+(aisle?1.05:0),floor+2.04,pew.z+2.58);
      pewRig.target.set(pew.x*.68+pew.center*.32,floor+1.67,pew.z-3.8);
      camera.fov=69;
      if(aisle){
        const blend=THREE.MathUtils.smoothstep(car.parish.z-pew.z,14.6,16.15);
        camera.position.set(pew.x+1.05+1.06*blend,floor+2.04-.32*blend,pew.z+2.58-1.87*blend);
        pewRig.target.set(pew.center,floor+1.64-.45*blend,pew.z-3.8+3.42*blend);
      }
      const reset=pewRig.seat!==pew||reducedMotion||pewRig.eye.distanceToSquared(camera.position)>16;
      const follow=reset?1:1-Math.exp(-delta*8);
      pewRig.seat=pew;
      pewRig.eye.lerp(camera.position,follow);
      pewRig.aim.lerp(pewRig.target,follow);
      camera.position.copy(pewRig.eye);
      camera.lookAt(pewRig.aim);
    }else if(car.onFoot&&!photo&&datRoute?.churches?.some(c=>Math.abs(c.x-car.onFoot.x)<c.width&&car.onFoot.z<c.z&&car.onFoot.z>c.z-22)){
      const p=car.onFoot;
      const length=Math.hypot(camera.position.x-p.x,camera.position.z-p.z);
      const depth=Math.max(0,car.parish?.z-p.z||0);
      const blend=THREE.MathUtils.smoothstep(depth,0,2.4);
      camera.lookAt(p.x,heightAt(p.x,p.z)+1.12+blend*Math.min(1,length/4)*1.18,p.z);
      camera.fov=57+13*blend;
    }
    if(canDrag&&!car.onFoot?.bike&&!working&&!indoor&&!(room?.z<1.45)&&!shopView&&!leaving){
      const pivot=seated||pew?.garden||pew?.arena?pew:car.onFoot??worldPoint(car,0,(vehicle.body.front+vehicle.body.rear)/2);
      drag.apply(camera,indoor||(!car.onFoot&&(driver||cabin)),pivot,(car.onFoot?heightAt(pivot.x,pivot.z)+floorLift:ground)+(car.onFoot?1.12:.85),heightAt);
    }
    if(datRoute&&car.onFoot&&!photo&&(schoolAt(car.onFoot,datRoute)||giftShopAt(car.onFoot,datRoute))){
      const p=car.onFoot,y=heightAt(p.x,p.z);
      camera.position.y=Math.min(camera.position.y,y+2.6);
      camera.lookAt(p.x,y+1.18,p.z);
    }
    const visitor=car.onFoot;
    const order=visitor?.order;
    if(order?.site&&!photo){
      const {x,z,items}=order.site;
      const desk=!order.site.market&&items.length===3;
      camera.position.set(x+(desk?-3.6:3.2),desk?2.32:2.22,z+(desk?-2.2:1.85));
      camera.lookAt(x,1.1,z+(desk?1:-1.25));
      camera.fov=60;
    }
    if(!photo&&['counter','pending','exchange','scan'].includes(visitor?.admission?.stage)){
      const {x,z,yaw}=visitor;
      const c=Math.cos(yaw),s=Math.sin(yaw);
      camera.position.set(x+2.2*c+.97*s,1.97,z-2.2*s+.97*c);
      camera.lookAt(x-.52*s,1.19,z-.52*c);
      camera.fov=48;
    }
    if(car.onFoot?.ride?.height!=null&&!photo){
      const p=car.onFoot,h=p.ride.height;
      const {id}=p.ride;
      if(id==='cable'){
        camera.position.set(p.x-3,2.1,p.z+2.65);
        camera.fov=72;
      }else if(id==='wheel'){
        camera.position.set(p.x+5,h+3,p.z-8);
      }else if(id==='train'){
        const side=Math.atan2((p.x-snowPark.x)/31,(p.z-snowPark.z)/56);
        camera.position.set(p.x+8*Math.sin(side),h+4.7,p.z+8*Math.cos(side));
      }else if(id==='tower'){
        camera.position.set(p.x+5,h+3.2,p.z-6);
      }else{
        const side=id==='coaster'?2.8:0;
        camera.position.set(p.x+Math.sin(p.yaw)*5+Math.cos(p.yaw)*side,h+3.1,p.z+Math.cos(p.yaw)*5-Math.sin(p.yaw)*side);
      }
      if(id==='cable')camera.lookAt(p.x,1.77,p.z);
      else camera.lookAt(p.x,h+1,p.z);
    }
    if(firstPersonRide&&!photo){
      camera.near=.04;
      camera.fov=80;
      const eye=rideId==='ski'?1.52:1.28;
      const forward=rideId==='cable'?.22:.12;
      camera.position.set(seatX-forward*Math.sin(seatYaw),seatY+eye,seatZ-forward*Math.cos(seatYaw));
      const pitch=rideId==='cable'?-.28:rideId==='ski'?-.26:-.16;
      camera.rotation.set(pitch+(reducedMotion?0:seatPitch),seatYaw,0,'YXZ');
      if(canDrag)drag.apply(camera,true);
    }
    if(wing&&!photo){
      const p=car.onFoot,base=heightAt(p.x,p.z);
      const stair=Math.abs(p.x-wing.x)<stairWidth&&Math.abs(p.z-wing.z)<=flight;
      const ceiling=stair?2*storey:floorLift+storey;
      camera.position.y=Math.min(camera.position.y,base+ceiling-.35);
      camera.lookAt(p.x,base+floorLift+(stair?1.57:1.25),p.z);
    }
    // Pull the orbit inside the lining. Overhead uses the cutaway roof.
    const subject=car.onFoot??car;
    if(datRoute?.haiVan&&subject.x>west-10&&subject.x<east+10&&Math.abs(subject.z-tunnelZ)<10&&
      !photo&&view!=='overhead'&&view!=='surround'&&camera.position.x>west&&camera.position.x<east){
      const eye=camera.position;
      const bay=refugeX.some(x=>Math.max(Math.abs(subject.x-x),Math.abs(eye.x-x))<14);
      const limit=bay?8.85:4.88;
      const z=THREE.MathUtils.clamp(eye.z,tunnelZ-limit,tunnelZ+limit);
      const y=Math.min(eye.y,4.21);
      if(y!==eye.y||z!==eye.z){
        eye.set(eye.x,y,z);
        camera.lookAt(subject.x,car.onFoot?1.12:.95,subject.z);
      }
    }
    let shot;
    if(photo){
      shot=photoPose(car,photo,heightAt);
      camera.up.set(0,1,0);
      camera.position.set(...shot.eye);
      camera.lookAt(...shot.target);
      camera.rotateZ(photo.roll*Math.PI/180);
      camera.fov=photo.fov;
      camera.near=.08;
    }else if(datRoute){
      const {x,y,z,w}=camera.quaternion;
      car.soundYaw=Math.atan2(2*(x*z+w*y),1-2*(x*x+y*y));
    }
    // Open the skyline for spectators without changing the player's chosen yaw.
    const viewer=car.onFoot;
    const watching=viewer&&datRoute?.district&&!photo&&!viewer.activity&&!viewer.water&&
      festival(datHour(car)).active&&(firstPersonRide?['yacht','cable'].includes(rideId):
        !viewer.ride&&!viewer.moving&&venues.some(v=>Math.hypot(viewer.x-v.x,viewer.z-v.z)<36));
    showFrame.current=THREE.MathUtils.damp(showFrame.current,watching?1:0,4,delta);
    if(viewer&&!photo&&!reducedMotion&&showFrame.current>.001){
      camera.rotateX((firstPersonRide?.27:.425)*showFrame.current);
      if(!firstPersonRide)camera.fov+=21*showFrame.current;
    }
    const visiting=viewer&&datRoute?.district&&!photo&&!viewer.ride&&!pew?.arena&&viewer.z>657&&inWildlife(viewer.x,viewer.z);
    wildlifeFrame.current=reducedMotion?Number(!!visiting):THREE.MathUtils.damp(wildlifeFrame.current,visiting?1:0,5,delta);
    if(viewer&&!photo&&wildlifeFrame.current>.001){
      camera.rotateX(.205*wildlifeFrame.current);
      camera.fov+=14*wildlifeFrame.current;
    }
    const framing=zoom.current;
    framing.current=settings.reduceMotion?framing.target:THREE.MathUtils.damp(framing.current,framing.target,18,delta);
    if(Math.abs(framing.current-framing.target)<.001)framing.current=framing.target;
    camera.zoom=photo?1:framing.current;
    const underwater=!photo&&swimmerRoot.current&&diveView(viewer,canDrag?drag.yaw:0,canDrag?drag.tilt:0,car.datClock);
    if(underwater){
      const v=underwater;
      const blend=v.entry;
      // Lift clear of the bank before easing back to the dragged surface pose.
      const rimLift=Math.max(0,2.2-camera.position.y)*v.liftMix*(1-v.settle);
      let eyeY=THREE.MathUtils.lerp(camera.position.y+rimLift,v.y,blend*(1-v.liftMix));
      const river=viewer.water.id==='river'&&!reducedMotion;
      const continuing=river&&riverEye.dive===viewer.dive;
      if(river){
        // Limit combined vertical drag and dive speed, then hand back to the surface pose.
        const rig=riverEye;
        if(continuing){
          const limit=7.5*Math.min(delta,1/40);
          const bounded=THREE.MathUtils.clamp(eyeY,rig.y-limit,rig.y+limit);
          eyeY=THREE.MathUtils.lerp(bounded,eyeY,v.settle);
        }
        rig.dive=viewer.dive;
        rig.y=eyeY;
      }
      const surface=viewer.water.surface;
      const armBlend=v.retract*(1-v.pullMix);
      camera.position.x+=(v.x-camera.position.x)*armBlend;
      camera.position.y=eyeY;
      // Use the rendered eye and a narrow dead band at the waterline.
      const submerged=river&&continuing&&riverEye.under;
      v.under=river?eyeY<surface+(submerged?.018:-.018):v.under&&eyeY<surface;
      riverEye.under=v.under;
      camera.position.z+=(v.z-camera.position.z)*armBlend;
      if(v.settle>0)surfaceRotation.copy(camera.quaternion);
      camera.lookAt(viewer.x,THREE.MathUtils.lerp(1.12+floorLift,v.target,blend*(1-v.liftMix)),viewer.z);
      if(v.settle>0)camera.quaternion.slerp(surfaceRotation,v.settle);
      if(river){
        // Smooth changes in pitch caused by the bank shortening the camera arm.
        if(continuing)camera.quaternion.slerp(riverEye.rotation,Math.exp(-17*delta)*(1-v.settle));
        riverEye.rotation.copy(camera.quaternion);
      }
      camera.fov=THREE.MathUtils.lerp(camera.fov,camera.aspect<1?78:68,armBlend);
    }
    const cab=car.taxiPickup;
    if(cab?.status==='opening'&&cab.pose){
      const {x,z,yaw}=cab.pose;
      const y=heightAt(x,z);
      camera.position.set(x-4*Math.cos(yaw)-2*Math.sin(yaw),y+2.3,z+4*Math.sin(yaw)-2*Math.cos(yaw));
      camera.lookAt(x,y+1,z);
    }else if(cab?.preview&&cab.pose&&!photo&&car.onFoot){
      const {x,z,angle}=cab.pose;
      const side=cab.plan.side;
      if(car.onFoot.moving||Math.hypot(x-car.onFoot.x,z-car.onFoot.z)>80)cab.preview=false;
      else{
        const distance=camera.aspect<1?10:6;
        const a=angle-.95;
        const y=heightAt(x,z);
        camera.position.set(x+side*distance*Math.cos(a),y+2.75,z+side*distance*Math.sin(a));
        camera.lookAt(x,y+1,z);
        camera.fov=52;
      }
    }
    if(cab?.trip&&firstPersonRide&&rideId==='taxi'){
      const person=car.onFoot;
      camera.position.set(person.x,person.ride.height+(cab.seat==='bike'?1.65:1.35),person.z);
      camera.rotation.set(-.06+(cab.pitch??0),person.yaw+(cab.seat==='bike'?0:.39)+(cab.look??0),0,'YXZ');
      drag.apply(camera,true);
      camera.fov=85;
    }
    // A client's picture should face the scenery, even when the chase camera
    // has been pushed down toward the rider by a nearby wall.
    if(capture?.current?.assignment&&viewer&&!viewer.ride&&!viewer.water&&!viewer.slide){
      const forward=camera.getWorldDirection(new THREE.Vector3());
      const yaw=Math.hypot(forward.x,forward.z)>.1?Math.atan2(-forward.x,-forward.z):viewer.yaw;
      const eye=heightAt(viewer.x,viewer.z)+floorLift+(viewer.bike?1.92:1.68);
      camera.position.set(viewer.x,eye,viewer.z);
      camera.rotation.set(-.045,yaw,0,'YXZ');
      camera.near=.48;
      camera.zoom=1;
      camera.fov=camera.aspect<1?88:64;
    }
    if(car.skiff){
      const {x,z,side,view:angle}=car.skiff;
      const zoom=camera.aspect<1?1.45:1;
      if(car.skiff.deck){
        const b=car.skiff,dir=b.yaw+(angle===1?Math.PI/2:0);
        const back=angle===2?5:19*zoom;
        camera.position.set(x+back*Math.sin(dir),angle===2?4.6:13*zoom,z+back*Math.cos(dir));
        camera.lookAt(x-4*Math.sin(b.yaw),.7,z-4*Math.cos(b.yaw));
      }else if(car.skiff.river){
        const yaw=car.skiff.yaw??0,dir=yaw+(angle===1?Math.PI/2:0);
        const back=angle===2?-2.25:8*zoom;
        camera.position.set(x+back*Math.sin(dir),angle===2?1.15:4.7*zoom,z+back*Math.cos(dir));
        const ahead=angle===2?14:3;
        camera.lookAt(x-ahead*Math.sin(yaw),angle===2?.75:.3,z-ahead*Math.cos(yaw));
      }else{
        if(car.skiff.pilot&&angle===0){
          camera.position.set(x+side*7.2*zoom,4.4*zoom,z);
        }else if(angle===1){
          camera.position.set(x+side*1.2,1.8,z-8*zoom);
        }else if(angle===2){
          camera.position.set(x-side*2.4,1.48,z);
        }else camera.position.set(x+side*6*zoom,3.9,z+5*zoom);
        if(car.skiff.pilot&&angle===2){
          camera.position.set(viewer.x-.46*Math.sin(car.skiff.yaw),1.38,viewer.z-.46*Math.cos(car.skiff.yaw));
          camera.lookAt(x-15*Math.sin(car.skiff.yaw),.25,z-15*Math.cos(car.skiff.yaw));
        }else if(car.skiff.pilot&&angle===0&&camera.aspect<1){
          // Keep the helm above the touch controls in portrait.
          camera.lookAt(x+side*2.5,.1,z);
        }else camera.lookAt(x-side*(angle===2?15:car.skiff.pilot&&angle===0?2.2:.6),.35,z);
      }
      camera.fov=58;
      camera.zoom=1;
      camera.near=.08;
    }
    const inNave=!photo&&enclosedNave(car,camera.position);
    camera.far=inNave?36:car.onFoot?.ride?.id==='cable'?220:190;
    if(inNave)body.current.visible=false;
    camera.updateProjectionMatrix();

    const mirrorRects = photo||working?[]:mirrorRefs.current.map(el => el?.getBoundingClientRect());
    const feeds=mirrorRects.slice();
    if(cabinFeeds&&!working&&!mission?.exchange){
      for(let i=0;i<3;i++)feeds[i]={width:i===1?3.4:1.8,height:1};
    }
    const mirrorsVisible=feeds.some(rect=>rect?.width&&rect.height);
    const now=performance.now();
    if(!mirrorsVisible&&mirror.targets.length){
      mirrorIdle.current??=now;
      if(now-mirrorIdle.current>=5000){
        mirror.material.map=null;
        mirror.targets.forEach(target=>target.dispose());
        mirror.targets.length=0;
      }
    }
    if (mirrorsVisible) {
      mirrorIdle.current=null;
      cockpit.current.visible = false;
      exterior.current.visible = true;
      const autoShadows = gl.shadowMap.autoUpdate;
      gl.shadowMap.autoUpdate = false;
      let drawnMirror=false;
      for (const [i, rect] of feeds.entries()) {
        if (!rect?.width || !rect.height) continue;
        const mirrorCamera = mirror.cameras[i];
        if(low||reducedDetail){
          // Stagger secondary views rather than drawing all mirrors on one frame.
          const interval=reducedDetail?100:66;
          if(mirror.targets[i]&&now-mirrorCamera.userData.lastDraw<interval)continue;
          if(mirror.targets[i]&&drawnMirror&&now-mirrorCamera.userData.lastDraw<interval*2)continue;
          drawnMirror=true;
          mirrorCamera.userData.lastDraw=now;
        }
        mirrorCamera.aspect = rect.width / rect.height;
        mirrorCamera.updateProjectionMatrix();
        if (i < 3) {
          const spec = mirrorView(vehicle, i);
          const point = worldPoint(car, spec.x, spec.z);
          const degrees = i === 0 ? settings.mirrorLeft : i === 2 ? settings.mirrorRight : 0;
          const target = worldPoint({ ...car, yaw: car.yaw + THREE.MathUtils.degToRad(degrees) }, spec.targetX, spec.targetZ);
          mirrorCamera.position.set(point.x, spec.y + heightAt(point.x, point.z), point.z);
          mirrorCamera.lookAt(target.x, spec.targetY + heightAt(target.x, target.z), target.z);
        } else if (i < 5) {
          const side = i === 3 ? -1 : 1;
          const point = worldPoint(car, side * (vehicle.body.halfWidth + .7), .8);
          const target = worldPoint(car, side * .7, -4.5);
          mirrorCamera.position.set(point.x, ground + 2.3, point.z);
          mirrorCamera.lookAt(target.x, ground + .1, target.z);
        } else {
          mirrorCamera.up.set(0, 0, -1);
          mirrorCamera.position.set(car.x, ground + 22, car.z);
          mirrorCamera.lookAt(car.x, ground, car.z);
        }
        // The middle feed looks past the rear window, never into the headrest.
        exterior.current.visible=i!==1||!cabinFeeds;
        gl.setRenderTarget(mirror.targetAt(i));
        gl.render(scene, mirrorCamera);
      }
      gl.shadowMap.autoUpdate = autoShadows;
    }

    cockpit.current.visible = !working&&!photo&&!mission?.exchange && (driver || cabin);
    exterior.current.visible = !replacePlant&&!mission?.exchange?.handoff && (working||!!photo||!!mission?.exchange || (!driver && !cabin && (view!=='rear'||!!car.semi)));
    gl.setRenderTarget(null);
    gl.setViewport(0, 0, size.width, size.height);
    probe.current?.update(gl,scene,body.current,exterior.current,delta,!reducedDetail&&!interiorView);
    if(scene.environment?.name==='Sen95 Park'){
      const shelter=interiorView||inNave?1:Math.min(1,car.roads?.shade??0);
      const gain=.55*(1-.84*night)*(1-.82*shelter)*(1-.26*(car.roadWet??0));
      scene.environmentIntensity=THREE.MathUtils.damp(scene.environmentIntensity,gain,4,Math.min(.1,delta));
    }
    if(!reducedDetail && quality!=='low' && film.current==null)film.current=createDriveFilm(gl,quality)??false;
    if(reducedDetail&&film.current){
      film.current.dispose();
      film.current=null;
    }
    if(photo){
      if(photo.blur)lens.draw(gl,scene,camera,shot.focus,photo.blur);
      else gl.render(scene,camera);
      const preview=photoCanvas.current;
      if(preview){
        const source=gl.domElement;
        const [x,y,w,h]=photoCrop(source.width,source.height,photo.ratio);
        if(preview.width!==w||preview.height!==h){
          preview.width=w;
          preview.height=h;
        }
        preview.getContext('2d').drawImage(source,x,y,w,h,0,0,w,h);
      }
    }else if(underwater?.under){
      diveRenderer.current??=createDiveRenderer(reducedDetail||quality==='low');
      diveRenderer.current.draw(gl,camera,swimmerRoot.current,car,underwater,night,reducedMotion);
    }else if(film.current)film.current.draw(scene,camera,night);
    else gl.render(scene,camera);

    if (mirrorRects.some(rect=>rect?.width&&rect.height)) {
      const canvas=gl.domElement.getBoundingClientRect();
      const formerAutoClear = gl.autoClear;
      gl.autoClear = false;
      gl.setScissorTest(true);
      for (const [i, rect] of mirrorRects.entries()) {
        if (!rect?.width || !rect.height) continue;
        const viewport = [rect.left - canvas.left, canvas.bottom - rect.bottom, rect.width, rect.height];
        gl.setViewport(...viewport);
        gl.setScissor(...viewport);
        mirror.material.map = mirror.targetAt(i).texture;
        gl.render(mirror.quad, mirror.screenCamera);
      }
      gl.setScissorTest(false);
      gl.setViewport(0, 0, size.width, size.height);
      gl.autoClear = formerAutoClear;
    }

    if(car.pendingFrames)captureTrafficFrame(car,gl.domElement);
    if(recorder&&!photo&&!car.onFoot&&!usingPhone)recorder.sample(gl.domElement,now,car.impact,view==='rear');
    history.record(delta,tickEnd-tickStart,performance.now()-tickEnd);
    onReady();
    if(capture?.current){
      const take=capture.current;
      capture.current=null;
      take(gl.domElement);
    }
    if(photo)return;
    lastReport.current += delta;
    if (lastReport.current >= 0.08) {
      lastReport.current = 0;
      onFrame({ ...car, score: score(car), step: lessonStep(car), faults: car.faults.slice(),
        pedalInputs: { throttle: Boolean(control.throttle), brake: Boolean(control.brake) } });
    }
  }, 1);

  return <>
    {datRoute?.exploration&&gps?.points?.length>1&&avatar==null&&!photo&&!settings.hideArrows&&
      <RoadGuide route={datRoute} points={gps.points} dim={settings.dimArrows}/>}
    {mission?.free&&<MainlandStation session={session}/>}
    {mission?.free&&<PickupVehicle session={session} route={datRoute}/>}
    {datRoute?.personalGarage&&datRoute.seed==='vdo3'&&<TripKiosks route={datRoute} session={session}/>}
    {datRoute?.personalGarage&&<GarageLot lot={datRoute.personalGarage} session={session}/>}
    {mission?.world?.delivery&&<KeyDelivery delivery={mission.world.delivery} person={session.current.onFoot} site={datRoute.showroom} finish={mission.world.finishDelivery}/>}
    {session.current.parkedCycle&&<PlayerBicycle session={session} parked={session.current.parkedCycle} bike={session.current.parkedCycle.bike} outfit={avatar??0} route={datRoute} handoff/>}
    {bike && <PlayerBicycle playerLook={playerLook} shirt={wornColor(mission?.phone?.profile)} handoff={mission?.exchange?.handoff} session={session} route={datRoute} bike={bike} outfit={avatar}/>}
    {datRoute && !bike && !mission?.exchange?.handoff && (avatar != null||boarding) && <PlayerOnFoot groupPhoto={photo?.group} root={swimmerRoot} mission={mission} session={session} route={datRoute}
      boarding={boarding} usingPhone={usingPhone} reducedMotion={reducedMotion} outfit={avatar??boarding.outfit}/>}
    {events?.length>0 && <StreetEvents events={events} route={datRoute} session={session}/>}
    {datRoute?.farms&&mission?.phone?.profile&&<Farms mission={mission} session={session} route={datRoute}/>}
    {datRoute&&mission?.phone?.profile&&<BuildingSite route={datRoute}
      working={!!(construction[mission.kind]&&mission.operation&&mission.phone.profile.active.completed===1&&mission.ready(session.current)&&(session.current.workingAt!=null||mission.operation.index>0))}
      stage={Math.min(4,(mission.phone.profile.construction??0)+(construction[mission.kind]&&mission.phone.profile.active?.completed===2?1:0))}
      preview={!!construction[mission.kind]&&mission.phone.profile.active?.completed===2}/>}
    {mission?.haul||mission?.operation?.action==='deliver'&&mission.ready(session.current)&&(session.current.workingAt!=null||mission.operation.index>0)?
      <RescueScene mission={mission} route={datRoute} car={session.current}/>:
      mission?.exchange?.handoff ? <DeliveryScene mission={mission} person={session.current.onFoot} outfit={avatar??0} route={datRoute}/> :
      crops[mission?.kind]?null:construction[mission?.kind]?<ConstructionStop mission={mission} route={datRoute} car={session.current}/>:airportJobs[mission?.kind]?<AirportStop mission={mission} route={datRoute} car={session.current}/>:municipal[mission?.kind] ? <WorkZone mission={mission} route={datRoute} car={session.current}/>:
      !photo&&mission?.depot?<DepotDoor point={mission.depot} route={datRoute} target={mission.target}/>:
      !photo&&!session.current.semi&&mission?.target && <JobScene mission={mission} route={datRoute} car={session.current}/>}
    {convoy?.net.team.trip?.contract&&convoy.net.team.trip.stage==='driving'&&
      <CompanySite route={datRoute} goal={convoy.net.team.goal} trip={convoy.net.team.trip}/>}
    {convoy?.net.team.members.map(member=>member.riding||member.id===convoy.net.room.sessionId||member.id===convoy.net.riding?null:
      <ConvoyCar key={member.id} member={member} net={convoy.net} route={datRoute}/>)}
    <MapLeaves route={datRoute} session={session} reduced={reducedMotion}/>
    {datRoute ? <DatWorld reducedMotion={reducedMotion} roadReflection={roadReflection} reducedDetail={reducedDetail} quality={quality} lights={lit} inputs={inputs} route={datRoute} weather={photo?.weather??settings.weather} session={worldSession} />
      : road ? <RoadWorld weather={settings.weather} scenery={settings.scenery} layout={result?.roadLayout} />
      : <Yard course={course} guides={guides} fullYard={exam || tour} lights={result?.intersectionLights}
        weather={settings.weather} scenery={settings.scenery} profile={examProfile(vehicle)} />}
    {(exam || tour) && settings.pathGuide && <PathGuide session={session} view={view} />}
    {!exam && !road && !datRoute && settings.tireGuide && <TireGuide session={session} fullYard={tour} />}
    {exam && showBots && botVehicles(examProfile(vehicle)).map((model, index) =>
      <TrafficCar key={model.id} index={index} vehicle={model} traffic={traffic} />)}
    {datRoute&&!reducedDetail&&<TyreTracks session={session} route={datRoute} vehicle={vehicle}/>}
    {!low&&!reducedDetail&&!reducedMotion&&!interiorView&&<TyreWake session={session} vehicle={vehicle} weather={settings.weather} ground={groundLevel}/>}
    {datRoute&&session.current.failure&&<RepairScene session={session} route={datRoute}/>}
    {mission?.race&&<SprintTrack race={mission.race} route={datRoute} vehicle={vehicle}/>}
    {session.current.semi&&<Semi session={session} route={datRoute} pickup={mission?.pickup}/>}
    <group ref={body}>
      <group ref={cockpit}>{showCockpit&&<Cockpit feeds={cabinFeeds?mirror:null} gps={gps} turn={turn} wheel={steeringWheel} needle={speedNeedle} vehicle={vehicle} session={session}
        inputs={inputs} rpm={result?.rpm} autoGear={result?.autoGear} signal={signal} hazards={hazards}
        handbrake={handbrake} belt={belt} exam={exam} danger={result?.danger} />}</group>
      <group ref={exterior}>
        {datRoute?.exploration&&!session.current.careerCycle&&<RoadGrime session={session} vehicle={vehicle}/>}
        {datRoute?.exploration&&(damage>=8||session.current.towing)&&<RoadEffects car={session.current} damage={damage}/>}
        {glazed&&<SeatedDriver session={session} vehicle={vehicle} signals={signals}/>}
        {datRoute?.exploration&&!reducedMotion&&!vehicle.serviceBus&&<BoardingDoor session={session} vehicle={vehicle}/>}
        {!low&&!reducedDetail&&<TailGlow vehicle={vehicle} signals={signals} lit={lit}/>}
        {vehicle.serviceBus?<RoadTrafficBody vehicle={{...vehicle,id:"dat-bus"}} signals={signals} frontWheels={frontWheels} wheelRefs={spinningWheels}/>:<Exterior boarding={datRoute?.exploration&&!reducedMotion} headlights={lit} lite={low||reducedDetail||settings.reflection===false} wet={(photo?.weather??settings.weather)==='rain'} session={session} service={mission?.kind} exchange={mission?.exchange} pickup={mission?.pickup} completed={mission?.phone?.profile.active?.completed} glazed={glazed} bulk={mission?.bulk?mission:null} plate={convoy ? convoy.net.team.members.find(m=>m.id===(convoy.net.riding??convoy.net.room.sessionId))?.plate||'VNL' : vehicle.registeredPlate??localPlate} frontWheels={frontWheels} spinningWheels={spinningWheels} signals={signals} vehicle={vehicle} decal={null} />}</group>
      {/* Apply damage only after the exterior ref has mounted. */}
      {datRoute && <VehicleLights dents={session.current.dents} hit={session.current.hitSide} vehicle={vehicle} lit={lit} reverse={reverse} damage={damage} exterior={exterior}/>}
    </group>
  </>;
}

function BatteryLoop({fps}){
  const invalidate=useThree(state=>state.invalidate);
  useEffect(()=>{
    let request,next=0;
    function tick(now){
      const target=frameDue(next,now,fps);
      if(target!==next){next=target;invalidate()}
      request=requestAnimationFrame(tick);
    }
    request=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(request);
  },[invalidate,fps]);
  return null;
}

function FrameMonitor({history,telemetry,sample,output,onResolution,detail,onDetail}){
  useFrame(({viewport,gl},delta)=>{
    const stats=sample(delta);
    if(!stats)return;
    recordFps(stats.fps);
    onDetail(detail(stats.fps));
    if(viewport.dpr!==stats.dpr)onResolution(stats.dpr);
    const {textures,geometries}=gl.info.memory;
    const timing=history.report();
    if(telemetry)telemetry.current={...timing,fps:stats.fps,dpr:viewport.dpr,textures,geometries,
      pixels:gl.domElement.width*gl.domElement.height};
    if(output.current){
      Object.assign(output.current.dataset,{textures,geometries,pixels:gl.domElement.width*gl.domElement.height});
      output.current.textContent=stats.fps+' FPS · '+stats.dpr.toFixed(2)+'×';
      Object.assign(output.current.dataset,timing);
    }
  });
  return null;
}

export const Simulator = memo(function Simulator(props) {
  const quality = QUALITY[props.settings.quality];
  const output=useRef();
  const history=useMemo(frameHistory,[]);
  const [lost,setLost]=React.useState(false);
  const [generation,rebuild]=React.useReducer(n=>n+1,0);
  useEffect(()=>prepareTraffic(props.datRoute?.junctions),[props.datRoute?.junctions]);
  const cleanup=useRef(null);
  useEffect(()=>()=>cleanup.current?.(),[]);
  function monitor(gl){
    cleanup.current?.();
    const canvas=gl.domElement;
    let timer;
    function loss(event){
      event.preventDefault();
      setLost(true);
      clearTimeout(timer);
      timer=setTimeout(()=>{ready.current=false;setStage(0);rebuild();setLost(false)},8000);
    }
    function restored(){
      clearTimeout(timer);
      setLost(false);
      ready.current=false;
      setStage(1);
    }
    canvas.addEventListener('webglcontextlost',loss);
    canvas.addEventListener('webglcontextrestored',restored);
    cleanup.current=()=>{
      clearTimeout(timer);
      canvas.removeEventListener('webglcontextlost',loss);
      canvas.removeEventListener('webglcontextrestored',restored);
    };
  }
  const saver=props.settings.batterySaver===true;
  const fps=saver&&props.settings.saverFps===24?24:30;
  // Cap the auto preset by physical pixels as well as DPR on large touch screens.
  const mobileAuto=props.settings.autoGraphics&&props.settings.device?.touch;
  const [pixels,setPixels]=React.useState(()=>window.innerWidth*window.innerHeight);
  useEffect(()=>{
    if(!mobileAuto)return;
    const resize=()=>setPixels(window.innerWidth*window.innerHeight);
    resize();window.addEventListener('resize',resize);
    return ()=>window.removeEventListener('resize',resize);
  },[mobileAuto]);
  const pixelLimit=mobileAuto?Math.max(.7,Math.sqrt(1150000/Math.max(1,pixels))):Infinity;
  const limit=Math.min(pixelLimit,saver?(fps===24?.85:1):Infinity,window.devicePixelRatio||1,quality.dpr[1]??quality.dpr);
  // Keep the canvas prop in sync, otherwise HUD renders restore the original DPR.
  const adaptive=props.settings.adaptive;
  const sample=useMemo(()=>frameBudget(limit,adaptive,saver,fps),[limit,adaptive,saver,fps]);
  const [hidden,setHidden]=React.useState(()=>document.hidden);
  useEffect(()=>{
    const change=()=>setHidden(document.hidden);
    document.addEventListener('visibilitychange',change);
    change();
    return ()=>document.removeEventListener('visibilitychange',change);
  },[]);
  const detail=useMemo(()=>detailBudget(saver,fps),[saver,adaptive,limit,fps]);
  const [reduced,setReduced]=React.useState(false);
  const [stage,setStage]=React.useState(0);
  const suspended=lost||hidden||(stage===2&&props.paused);
  const ready=useRef(false);
  const [started]=React.useState(()=>performance.now());
  function onReady(){
    if(ready.current)return;
    ready.current=true;
    if(output.current)output.current.dataset.sceneMs=Math.round(performance.now()-started);
    setStage(2);
  }
  const [dpr,setDpr]=React.useState(limit);
  useLayoutEffect(()=>{setDpr(limit);setReduced(false)},[sample,limit]);
  return <><Canvas key={generation} style={props.view==='rear'&&!props.photo?{transform:'scaleX(-1)'}:{transform:'none'}} onCreated={({gl})=>{monitor(gl);props.settings.onGpu?.(gl.capabilities.maxTextureSize);if(!ready.current)setStage(1)}} frameloop={suspended?'never':saver||props.photo?'demand':'always'} dpr={Math.min(limit,dpr)} shadows={quality.shadows?'percentage':false} camera={{ near: 0.045, far: 190 }}
    gl={{ antialias: props.settings.quality!=='low'||(!saver&&!props.settings.device?.touch), powerPreference: saver?'low-power':'high-performance' }}
    fallback={<p className="render-fallback">Trình duyệt cần bật WebGL 2 để hiển thị sân tập 3D.</p>}>
    {saver&&!suspended&&!props.photo&&<BatteryLoop fps={fps}/>}
    {!props.photo&&<FrameMonitor history={history} telemetry={props.settings.telemetry} detail={detail} onDetail={setReduced} sample={sample} onResolution={setDpr} output={output}/>}
    <ChristmasEnabled.Provider value={!!props.datRoute?.churches&&props.settings.christmas!==false}>
    <LightBudget.Provider value={saver||adaptive&&reduced?'economy':props.settings.quality==='low'?'low':'normal'}>
    <DriveScene history={history} {...props} reducedDetail={saver||(adaptive&&reduced)} hidden={suspended} onReady={onReady} />
    </LightBudget.Provider>
    </ChristmasEnabled.Provider>
  </Canvas>
    {props.view==='rear'&&!props.session.current.semi&&props.session.current.gear==='R'&&!props.photo&&!props.mission?.exchange&&
      <ReverseAssist session={props.session} route={props.datRoute} saver={saver}/>}
    {(lost||stage<2)&&<div className="drive-loading" role="status">
      <img src="/favicon.svg" width="52" height="52" alt=""/>
      <strong>{props.vehicle.label}</strong>
      {lost?'Đang khôi phục đồ họa…':stage?'Đang dựng khung hình đầu tiên':'Đang khởi tạo đồ họa'}
      <progress aria-label="Chuẩn bị cảnh lái xe"/>
    </div>}
    {props.settings.showFps&&<span ref={output} className="frame-stats">FPS…</span>}</>;
});
