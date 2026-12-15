import React from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas} from '@react-three/fiber';
import {RoadTrafficBody} from '../../src/dat-vehicles.jsx';
import {DAT_CARS} from '../../src/dat-vehicle-types.js';
import {transitStyles} from '../../src/transit-body.js';

function Preview({vehicle,index}){
  const {front,rear}=vehicle.body;
  const wheels=React.useRef([]);
  const turn=Number(new URLSearchParams(location.search).get('turn')??-.69);
  return <section>
    <h2><small>VIETNAM DRIVING ONLINE　/　0{index+1}</small>{vehicle.label}</h2>
    <Canvas shadows dpr={1} camera={{position:[13.7,5.7,0],fov:32}} gl={{preserveDrawingBuffer:true}}
      onCreated={({camera})=>camera.lookAt(0,1.86,0)}>
      <hemisphereLight intensity={2.1} groundColor="#bcc4cc"/>
      <directionalLight position={[6,10,-7]} intensity={2.8} castShadow shadow-mapSize={[1024,1024]}
        shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7}/>
      <group rotation-y={turn}>
        <group position-z={-(front+rear)/2}><RoadTrafficBody vehicle={vehicle} wheelRefs={wheels}/></group>
      </group>
      <mesh rotation-x={-Math.PI/2} receiveShadow><planeGeometry args={[50,50]}/><shadowMaterial opacity={.23}/></mesh>
    </Canvas>
  </section>;
}
createRoot(document.getElementById('root')).render(DAT_CARS.filter(v=>transitStyles[v.id]).map((vehicle,index)=>
  <Preview key={vehicle.id} vehicle={vehicle} index={index}/>));
