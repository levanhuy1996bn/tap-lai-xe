import React, { useLayoutEffect, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { CarFront, Truck } from 'lucide-react';
import { PMREMGenerator } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Cockpit, Exterior } from './vehicle-model.jsx';
import { FLEET_GALLERY } from './vehicles.js';
import './fleet-gallery.css';

const NOTES = {
  xforce: 'SUV · Đèn LED chữ T, hai màn hình ngang và cần số trượt P–R–N–D.',
  bmw: 'Sedan · Lưới tản nhiệt quả thận kép và hai màn hình nằm ngang.',
  glc: 'SUV · Lưới tản nhiệt một nan, màn hình dọc và cửa gió tròn.',
  vf3: 'Xe điện mini hai cửa · Thân vuông, một màn hình trung tâm và cần số sau vô lăng.',
  vf5: 'Xe điện đô thị · Phối màu Xanh SM, táp-lô gọn và núm xoay R–N–D.',
  isuzu: 'Xe tải thùng kín · Kính cabin rộng, đồng hồ kim và cần số sàn.',
  volvo: 'Đầu kéo · Cabin cao, mặt ca-lăng có thanh chéo và sơ-mi rơ-moóc chở container 40 ft.',
};
const VIEWS = [
  ['front', 'Chéo trước'], ['side', 'Ngang hông'], ['rear', 'Chéo sau'], ['cabin', 'Khoang lái'],
];

function GalleryScene({ vehicle, view, previewGear }) {
  const frontWheels = useRef([]);
  const spinningWheels = useRef([]);
  const signals = useRef({});
  const wheel = useRef(null);
  const needle = useRef(null);
  const previewSession = useRef({ gear: previewGear, engineOn: true, speed: 0, yaw: 0, travel: 0 });
  const previewInputs = useRef({ throttle: false, brake: false });
  useLayoutEffect(() => { previewSession.current.gear = previewGear; }, [previewGear]);
  const camera = useThree(state => state.camera);
  const size = useThree(state => state.size);
  const gl = useThree(state => state.gl);
  const scene = useThree(state => state.scene);
  const invalidate = useThree(state => state.invalidate);
  const cabin = view === 'cabin';
  const front = view === 'front';
  const side = view === 'side';
  useLayoutEffect(() => {
    const generator = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const map = generator.fromScene(room, .045);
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
      camera.position.set(...cabinView.eye);
      camera.lookAt(...cabinView.target);
    } else {
      const vertical = commercial ? (vehicle.design === 'volvo' ? 1.6 : 1.3) : .68;
      const distance = Math.max(5.0, length * .84) * Math.max(1, (1.55 * size.height) / size.width);
      camera.fov = 43;
      if (side) camera.position.set(distance * 1.12, vertical + .26, centre);
      else camera.position.set(distance * (front && !commercial ? .60 : .77),
        vertical + distance * .35, centre + (front ? -.85 : .70) * distance);
      camera.lookAt(0, vertical, centre);
    }
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, cabin, front, invalidate, side, size, vehicle]);

  return <>
    <color attach="background" args={[cabin ? '#778c99' : '#485860']} />
    <hemisphereLight args={['#e4f4ff', '#433a33', cabin ? 1.45 : .87]} />
    <directionalLight position={[-3, 5, -4]} intensity={2.25} />
    <directionalLight position={[6, 4, 5]} intensity={1.5} />
    {cabin ? <Cockpit key={vehicle.id} vehicle={vehicle} wheel={wheel} needle={needle}
      session={previewSession} inputs={previewInputs} /> : <>
      <mesh rotation-x={-Math.PI / 2} position-y={-.015}>
        <planeGeometry args={[240, 240]} />
        <meshBasicMaterial color="#485860" />
      </mesh>
      <Exterior key={vehicle.id} vehicle={vehicle} frontWheels={frontWheels}
        spinningWheels={spinningWheels} signals={signals} decal="" />
    </>}
  </>;
}

export default function FleetGallery() {
  const [vehicle, setVehicle] = useState(FLEET_GALLERY[0]);
  const [view, setView] = useState('front');
  const [previewGear, setPreviewGear] = useState('P');
  const gears = vehicle.design === 'isuzu' ? ['1', '2', '3', '4', '5', 'N', 'R']
    : vehicle.design === 'volvo' ? ['R', 'N', 'D', 'M'] : ['P', 'R', 'N', 'D'];
  const labels = VIEWS.find(([id]) => id === view)?.[1];
  return <main className="shell fleet-shell">
    <header className="fleet-heading">
      <h1>Xem xe 3D<span>.</span></h1>
      <p>Chọn xe để xem ngoại thất và khoang lái.</p>
    </header>
    <div className="fleet-layout">
      <div className="fleet-list" role="group" aria-label="Chọn mẫu xe">
        {FLEET_GALLERY.map(model => {
          const Icon = model.commercial ? Truck : CarFront;
          return <button key={model.id} type="button" aria-pressed={vehicle.id === model.id} data-model={model.id}
            onClick={() => { setVehicle(model); setPreviewGear(model.commercial ? 'N' : 'P'); }}><Icon size={21} aria-hidden="true" /><span>{model.label}</span></button>;
        })}
      </div>
      <section className="fleet-stage" aria-label={vehicle.label}>
        <div className="fleet-stage-header">
          <div><h2>{vehicle.label}</h2><p>{NOTES[vehicle.design ?? vehicle.id]}</p></div>
          <div className="fleet-views" role="group" aria-label="Góc xem">
            {VIEWS.map(([id, label]) => <button key={id} type="button" data-view={id} aria-pressed={view === id}
              onClick={() => setView(id)}>{label}</button>)}
          </div>
        </div>
        <div className="fleet-canvas" role="img" aria-label={`${vehicle.label} · ${labels}`}>
          <Canvas dpr={[1, 1.5]} frameloop={view === 'cabin' ? 'always' : 'demand'} camera={{ near: .035, far: 255 }}
            fallback={<p className="render-fallback">Cần WebGL 2 để xem mô hình xe.</p>}>
            <GalleryScene vehicle={vehicle} view={view} previewGear={previewGear} />
          </Canvas>
        </div>
        {view === 'cabin' && <div className="fleet-views fleet-preview-gears" role="group" aria-label="Thử chuyển số">
          <span>Thử chuyển số</span>
          {gears.map(gear => <button key={gear} type="button" aria-pressed={previewGear === gear}
            onClick={() => setPreviewGear(gear)}>{gear}</button>)}
        </div>}
      </section>
    </div>
  </main>;
}
