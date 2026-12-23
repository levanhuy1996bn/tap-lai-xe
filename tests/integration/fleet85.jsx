import React,{useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas,useFrame} from '@react-three/fiber';
import {Box3} from 'three';
import {Parked} from '../../src/walk-garage.jsx';
import {EXPLORATION_MODELS} from '../../src/vehicles.js';
import {DAT_MOTORCYCLES,DAT_BICYCLES} from '../../src/dat-vehicle-types.js';

const models=[...EXPLORATION_MODELS,...DAT_MOTORCYCLES,...DAT_BICYCLES];
const columns=6,rows=Math.ceil(models.length/columns);
function Gallery(){
  const group=useRef(),ticks=useRef(0);
  useFrame(()=>{
    if(++ticks.current!==10)return;
    window.fleet=group.current.children.map((item,i)=>{
      const box=new Box3().setFromObject(item);
      return {id:models[i].id,width:box.max.x-box.min.x,height:box.max.y-box.min.y};
    });
  });
  return <group ref={group}>{models.map((vehicle,i)=>
    <group key={i} position={[(i%columns-2.5)*250,(rows/2-.5-Math.floor(i/columns))*155-35,0]}
      rotation={[.27,.96,0]} scale={192/(vehicle.body.rear-vehicle.body.front)}>
      <Parked vehicle={vehicle} plate=""/>
    </group>)}</group>;
}
createRoot(document.getElementById('root')).render(<div style={{width:columns*250,height:rows*155}}>
  <Canvas orthographic camera={{position:[0,0,500],near:1,far:1100,zoom:1}}>
    <color attach="background" args={['#d2e3ef']}/>
    <hemisphereLight intensity={1.9}/><directionalLight position={[3,5,7]} intensity={2.4}/>
    <Gallery/>
  </Canvas>
</div>);
