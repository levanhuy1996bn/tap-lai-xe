import Listen from './strada/listen.jsx';
import {premiumEngine} from './game/engine-sound.js';
import {specialistFor} from './game/special-career.js';
import {courierBike} from './game/bicycle.js';
import {TwoWheelerBody} from './dat-vehicles.jsx';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {Box} from './yard.jsx';
import {market,initialProfile,money} from './game/career.js';
import PlateEditor,{usePlate} from './plate-editor.jsx';
import React, { useLayoutEffect, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { CarFront, Truck } from 'lucide-react';
import { PMREMGenerator } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Cockpit, Exterior } from './vehicle-model.jsx';
import { SPORTS_CARS, SPECIAL_VEHICLES, FLEET_GALLERY, SELECTABLE_VEHICLES } from './vehicles.js';
import './fleet-gallery.css';
import './home-interior.css';
import WalkGarage from './walk-garage.jsx';

const displayProfile={displayOnly:true};
const catalog=SELECTABLE_VEHICLES.filter(v=>!v.commercial);

const {prices}=market(initialProfile());
const models=[...FLEET_GALLERY,...SPORTS_CARS,...SELECTABLE_VEHICLES.filter(v=>!FLEET_GALLERY.some(m=>m.id===v.id))];
const specialists=[...SPECIAL_VEHICLES,courierBike];
const NOTES = {
  manual:'Sedan số sàn · Dùng chân côn khi chuyển số.',
  'truck-c1':'Xe tải số sàn · Sân tập hạng C1.',
  xforce: 'SUV · Đèn LED chữ T, hai màn hình ngang và cần số trượt P–R–N–D.',
  bmw: 'Sedan · Lưới tản nhiệt quả thận kép và hai màn hình nằm ngang.',
  glc: 'SUV · Lưới tản nhiệt một nan, màn hình dọc và cửa gió tròn.',
  vf3: 'Xe điện mini hai cửa · Thân vuông, một màn hình trung tâm và cần số sau vô lăng.',
  vf5: 'Xe điện đô thị · Phối màu Xanh SM, táp-lô gọn và núm xoay R–N–D.',
  isuzu: 'Xe tải thùng kín · Kính cabin rộng, đồng hồ kim và cần số sàn.',
  volvo: 'Đầu kéo · Cabin cao, mặt ca-lăng có thanh chéo và sơ-mi rơ-moóc chở container 40 ft.',
};
const VIEWS = [
  ['front', 'Chéo trước'], ['side', 'Ngang hông'], ['rear', 'Chéo sau'], ['plate','Cận biển số'], ['cabin', 'Khoang lái'],
];

export function GalleryScene({ toolPreview=false,capture, vehicle, view, previewGear, garage=false, door=false }) {
  const registered=usePlate(vehicle.id,!garage);
  const plate=garage?vehicle.registeredPlate??registered:registered;
  const frontWheels = useRef([]);
  const spinningWheels = useRef([]);
  const signals = useRef({});
  const wheel = useRef(null);
  const needle = useRef(null);
  const previewSession = useRef({ vehicle, gear: previewGear, engineOn: true, speed: 0, yaw: 0, travel: 0 });
  const previewInputs = useRef({ throttle: false, brake: false });
  useLayoutEffect(() => { Object.assign(previewSession.current,{vehicle,gear:previewGear}); }, [vehicle,previewGear]);
  const tall=vehicle.special==='stairs'||vehicle.special==='ladder'||vehicle.special==='digger';
  const raised=vehicle.special==='ladder'&&toolPreview;
  const targetHeight=raised?3.79:tall?1.89:vehicle.commercial?1.35:.68;
  const camera = useThree(state => state.camera);
  const size = useThree(state => state.size);
  const gl = useThree(state => state.gl);
  const scene = useThree(state => state.scene);
  useLayoutEffect(()=>{
    capture.current=()=>{
      gl.render(scene,camera);
      gl.domElement.toBlob(blob=>{
        if(!blob)return;
        const link=document.createElement('a');
        link.href=URL.createObjectURL(blob);
        link.download='xe-'+vehicle.id+'.png';
        link.click();
        setTimeout(()=>URL.revokeObjectURL(link.href),5000);
      });
    };
    return ()=>{capture.current=null};
  },[gl,scene,camera,vehicle,capture]);
  const invalidate = useThree(state => state.invalidate);
  const cabin = view === 'cabin';
  const front = view === 'front';
  const side = view === 'side';
  useLayoutEffect(() => {
    const generator = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const map = generator.fromScene(room, .022);
    scene.environment = map.texture;
    scene.environmentIntensity = .74;
    return () => {
      scene.environment = null;
      room.dispose();
      map.dispose();
      generator.dispose();
    };
  }, [gl, scene]);

  useLayoutEffect(() => {
    const { body, cabinView, commercial } = vehicle;
    const length = body.rear - body.front;
    const centre = (body.front + body.rear) / 2;
    if (cabin) {
      camera.fov = size.width < size.height ? 72 : 64;
      const [x,y,z]=vehicle.eye;
      camera.position.set(...(cabinView?.eye??[x+.23,y+.12,z+.66]));
      camera.lookAt(...(cabinView?.target??[x+.25,y-.42,z-.58]));
    } else if(view==='plate'){
      const y=(vehicle.rideHeight??0)+(vehicle.transitId ? .5:vehicle.id==='xforce' ? .508:commercial||vehicle.licence==='C1' ? .82:.44);
      camera.fov=35;
      camera.position.set(0,y+.16,body.rear+Math.max(1.05,1.54*size.height/size.width));
      camera.lookAt(0,y+.06,body.rear);
    } else {
      const truckPreview = garage && vehicle.licence==='C1';
      const vertical = truckPreview ? 1.34 : vehicle.design==='volvo'?1.6:targetHeight;
      const distance = Math.max(raised?11.7:tall?7.85:vehicle.kind==='motorcycle'?2.7:vehicle.special&&commercial?6.1:truckPreview ? 6.8 : 5.0, length * (vehicle.special?1.04:.84)) * Math.max(1, (1.55 * size.height) / size.width);
      camera.fov = 43;
      if (side) camera.position.set(distance * 1.12, vertical + .26, centre);
      else camera.position.set(distance * (front && !commercial ? .60 : .77),
        vertical + distance * .35, centre + (front ? -.85 : .70) * distance);
      camera.lookAt(0, vertical, centre);
    }
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, cabin, front, invalidate, side, size, vehicle, view, garage,targetHeight]);
  useLayoutEffect(()=>{invalidate()},[invalidate,toolPreview]);

  useLayoutEffect(()=>{
    if (garage || cabin || view==='plate') return;
    const orbit=new OrbitControls(camera,gl.domElement);
    orbit.target.set(0,targetHeight,(vehicle.body.front+vehicle.body.rear)/2);
    orbit.enablePan=false;
    orbit.minDistance=2.5;
    orbit.maxDistance=35;
    orbit.maxPolarAngle=Math.PI*.495;
    orbit.addEventListener('change',invalidate);
    orbit.update();
    return ()=>{orbit.removeEventListener('change',invalidate);orbit.dispose()};
  },[camera,gl,vehicle,view,cabin,garage,invalidate,size,targetHeight]);
  return <>
    <color attach="background" args={[cabin ? '#778c99' : '#485860']} />
    <hemisphereLight args={['#e4f4ff', '#433a33', cabin ? 1.45 : .87]} />
    <directionalLight position={[-3, 5, -4]} intensity={2.25} />
    <directionalLight position={[6, 4, 5]} intensity={1.5} />
    {cabin ? <Cockpit key={vehicle.id} vehicle={vehicle} wheel={wheel} needle={needle}
      session={previewSession} inputs={previewInputs} /> : <>
      <pointLight position={[0,5,0]} intensity={70} distance={16} color="#eef6ff"/>
      <mesh rotation-x={-Math.PI / 2} position-y={-.015}>
        <planeGeometry args={[240, 240]} />
        <meshLambertMaterial color="#697983" />
      </mesh>
      {door && <group position={[vehicle.body.halfWidth,.695,-vehicle.wheelbase+.35]} rotation-y={1.08}>
        <Box position={[0,0,.52]} size={[.085,.67,1.04]} color={vehicle.paint}/>
        <Box position={[0,.55,.52]} size={[.048,.46,1.02]} color="#304555"/>
        <Box position={[0,.79,.52]} size={[.065,.045,1.04]} color={vehicle.paint}/>
        <Box position={[0,.55,1.02]} size={[.07,.46,.055]} color={vehicle.paint}/>
        <Box position={[.055,.22,.85]} size={[.045,.055,.2]} color="#ccc"/>
      </group>}
      {vehicle.kind==='motorcycle'?<TwoWheelerBody bot={{vehicle}} parked wheelRefs={spinningWheels}/>:<Exterior toolPreview={toolPreview} key={vehicle.id} vehicle={vehicle} frontWheels={frontWheels}
        spinningWheels={spinningWheels} signals={signals} plate={plate} decal="" />}
    </>}
  </>;
}

export default function FleetGallery({model,embedded=false}) {
  const capture=useRef(null);
  const [vehicle, setVehicle] = useState(()=>[...models,...specialists].find(v=>v.id===model)??FLEET_GALLERY[0]);
  const [view, setView] = useState('front');
  const [previewGear, setPreviewGear] = useState(vehicle.commercial || vehicle.transmission==='manual' ? 'N' : 'P');
  const gears = vehicle.design === 'isuzu' || vehicle.transmission==='manual' ? ['1', '2', '3', '4', '5', 'N', 'R']
    : vehicle.design === 'volvo' ? ['R', 'N', 'D', 'M'] : ['P', 'R', 'N', 'D'];
  const [tools,setTools]=useState(false);
  const bike=vehicle.kind==='motorcycle';
  const animated=tools&&['roller','mixer','sweeper','harvest'].includes(vehicle.special);
  function previewEquipment(){
    const rear=['ambulance','van','reefer','refuse','spray','tanker'].includes(vehicle.special);
    setView(rear?'rear':'side');
    setTools(!tools);
  }
  const trial=vehicle.id;
  const [walking,walk]=useState(false);
  function inspect(model){
    setTools(false);
    if(model.kind==='motorcycle')setView('front');
    setDoor(false);setPaint('');setVehicle(model);
    setPreviewGear(model.commercial || model.transmission==='manual' ? 'N' : 'P');
    walk(false);
  }
  const [door,setDoor]=useState(false);
  const [paint,setPaint]=useState('');
  const preview=React.useMemo(()=>paint ? {...vehicle,paint} : vehicle,[vehicle,paint]);
  const labels = VIEWS.find(([id]) => id === view)?.[1];
  return <main className="shell fleet-shell">
    <header className="fleet-heading">
      <h1>Showroom<span>.</span></h1>
      <p>{walking?'Chọn phòng, đi đến cạnh xe rồi bấm Lái thử. Chuyến thử trên sân không dùng xe cá nhân.':'Kéo để xoay xe, cuộn để thu phóng. Màu xem thử chỉ áp dụng tại Showroom.'}</p>
    </header>
    {!embedded&&walking?<div className="apt"><WalkGarage catalog={catalog} p={displayProfile} inspect={inspect} close={()=>walk(false)}/></div>:<>
    {!embedded&&<button className="button exam-primary" onClick={()=>walk(true)}>Đi bộ trong showroom</button>}
    <div className="fleet-views fleet-categories">
      <button aria-pressed={!vehicle.special&&vehicle.sports==null} onClick={()=>inspect(models[0])}>Xe phổ thông</button>
      <button aria-pressed={vehicle.sports!=null} onClick={()=>inspect(SPORTS_CARS[0])}>Xe thể thao · 3</button>
      <button aria-pressed={!!vehicle.special} onClick={()=>inspect(specialists[0])}>Xe chuyên dụng · {specialists.length}</button>
    </div>
    <div className="fleet-layout">
      <div className="fleet-list" role="group" aria-label="Chọn mẫu xe">
        {(vehicle.special?specialists:vehicle.sports!=null?SPORTS_CARS:models.filter(m=>m.sports==null)).map(model => {
          const Icon = model.commercial ? Truck : CarFront;
          return <button key={model.id} type="button" aria-pressed={vehicle.id === model.id} data-model={model.id}
            onClick={()=>inspect(model)}><Icon size={21} aria-hidden="true" /><span>{model.label}</span></button>;
        })}
      </div>
      <section className="fleet-stage" aria-label={vehicle.label}>
        <div className="fleet-stage-header">
          <div><h2>{vehicle.label}</h2><p>{vehicle.sports!=null?'Xe thể thao · Lái thử miễn phí trong Khám phá':vehicle.special?(vehicle.action?'Thử thiết bị · '+vehicle.action:'Lái thử miễn phí trong Khám phá'):NOTES[vehicle.design ?? vehicle.id]}</p></div>
          <div className="fleet-views" role="group" aria-label="Góc xem">
            {VIEWS.filter(([id])=>!bike||!['plate','cabin'].includes(id)).map(([id, label]) => <button key={id} type="button" data-view={id} aria-pressed={view === id}
              onClick={() => setView(id)}>{label}</button>)}
            <button type="button" onClick={()=>capture.current?.()}>Tải ảnh PNG</button>
          </div>
        </div>
        <div className="hub-links showroom-links">
          <span>{(vehicle.body.rear-vehicle.body.front).toFixed(2)} m · {(vehicle.body.halfWidth*2).toFixed(2)} m</span>
          {vehicle.sports!=null&&<span>{['Flat-6 Twin Turbo','V10 hút khí tự nhiên','V6 Turbo'][vehicle.sports]} · <a href="/strada/LICENSE.txt">Strada · MIT</a></span>}
          {premiumEngine(vehicle)&&<Listen key={vehicle.id} vehicle={vehicle}/>}
          {Object.hasOwn(prices,trial) && <span>{prices[trial]?money(prices[trial]):'Xe khởi đầu'}</span>}
          {vehicle.action&&<button className="button button-light" aria-pressed={tools} onClick={previewEquipment}>{tools?'Tắt thiết bị':vehicle.action}</button>}
          {vehicle.sports==null&&!vehicle.special&&!vehicle.commercial && vehicle.licence!=='C1' && <button className="button button-light" onClick={()=>{setView('side');setDoor(!door)}}>{door?'Đóng cửa':'Mở cửa'}</button>}
          <label>Thử màu <input type="color" value={paint||vehicle.paint} onChange={e=>setPaint(e.target.value)}/></label>
          {paint && <button className="button button-light" onClick={()=>setPaint('')}>Màu gốc</button>}
          {!embedded && vehicle.design==='volvo' && <a href="/kham-pha/volvo-fh-container">Thử trong Khám phá</a>}
          {!embedded&&(vehicle.special||vehicle.sports!=null)&&<a href={'/kham-pha/'+trial}>Thử trong Khám phá</a>}
          {!embedded && !vehicle.special&&vehicle.sports==null&&!vehicle.commercial && <a href={'/lai-tu-do/'+trial}>Lái thử trên sân</a>}
          {!embedded && <a href={specialistFor(vehicle.id)?'/gara#'+vehicle.id:'/gara'}>Gara và mua xe</a>}
        </div>
        {!bike&&<PlateEditor key={vehicle.id} id={vehicle.id}/>}
        <div className="fleet-canvas" role="img" aria-label={`${vehicle.label} · ${labels}`}>
          <Canvas dpr={view==='cabin'?[1,1.5]:[1,2]} frameloop={view === 'cabin'||animated ? 'always' : 'demand'} camera={{ near: .035, far: 255 }}
            fallback={<p className="render-fallback">Cần WebGL 2 để xem mô hình xe.</p>}>
            <GalleryScene toolPreview={tools} door={door} capture={capture} vehicle={preview} view={view} previewGear={previewGear} />
          </Canvas>
        </div>
        {view === 'cabin' && <div className="fleet-views fleet-preview-gears" role="group" aria-label="Thử chuyển số">
          <span>Thử chuyển số</span>
          {gears.map(gear => <button key={gear} type="button" aria-pressed={previewGear === gear}
            onClick={() => setPreviewGear(gear)}>{gear}</button>)}
        </div>}
      </section>
    </div>
  </>}</main>;
}
