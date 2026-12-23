import React,{useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {Matrix4,Vector3,PlaneGeometry} from 'three';
import {queue,containers} from './game/mill-map.js';
import {crowdLimit} from './game/neighbors.js';

// One draw for nearby feet, trunks and traffic. The player vehicle has its
// own contact shadow in Exterior. Blend out before reaching the fog.
function soften(shader){
  shader.vertexShader='varying vec2 contactUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n contactUV=uv*2.-1.;');
  shader.fragmentShader='varying vec2 contactUV;\n'+shader.fragmentShader.replace('#include <color_fragment>',
    '#include <color_fragment>\n diffuseColor.a*=1.-smoothstep(.015,1.,dot(contactUV,contactUV));');
}

export function Contacts({session,route,low}){
  const mesh=useRef();
  const [matrix,scale]=useMemo(()=>[new Matrix4(),new Vector3()],[]);
  const capacity=low?48:112;
  useFrame(({camera})=>{
    const car=session.current,focus=car.onFoot??car;
    const {x,z}=camera.position;
    const range=low?34:62;
    let count=0;
    function put(cx,cy,cz,w,d,yaw=0,pitch=0){
      const r=Math.hypot(cx-x,cz-z);
      if(count>=capacity||r>=range)return;
      const fade=Math.min(1,(range-r)/12);
      matrix.makeRotationY(yaw).multiply(tilt.makeRotationX(pitch)).scale(scale.set(w*fade,1,d*fade)).setPosition(cx,cy,cz);
      mesh.current.setMatrixAt(count++,matrix);
    }
    if(route.mill&&z>470&&z<680){
      for(const cx of queue)put(cx,.082,549,3.2,5.7);
      for(const [cx,cz,w,d] of containers)put(cx,.024,cz,w+4,d+3);
      if(car.parkedCycle&&Math.abs(car.parkedCycle.x-1630)<30&&Math.abs(car.parkedCycle.z-540)<12){
        const bike=car.parkedCycle;
        put(bike.x,.082,bike.z,.68,2.14,bike.yaw??0);
      }
    }
    const people=car.neighbors??[];
    for(let i=0;i<Math.min(people.length,low?crowdLimit.low:crowdLimit.ultra);i++){
      const n=people[i];
      put(n.pose.x,n.ground+.009,n.pose.z,.69,.89,-n.pose.angle);
    }
    for(const fleet of [car.datTraffic,car.blockCars]){
      if(!fleet)continue;
      for(const bot of fleet){
        if(!bot.visible||bot.crash||bot.vehicle.existing||Math.hypot(bot.x-x,bot.z-z)>range)continue;
        const body=bot.vehicle.body;
        const offset=(body.front+body.rear)/2,s=Math.sin(bot.yaw),c=Math.cos(bot.yaw);
        const h=route.heightAt(bot.x,bot.z),base=bot.vehicle.wheelbase;
        const pitch=Math.atan2(route.heightAt(bot.x-s*base,bot.z-c*base)-h,base);
        put(bot.x+offset*s,h+.043-offset*Math.sin(pitch),bot.z+offset*c,
          body.halfWidth*2+.72,body.rear-body.front+1,bot.yaw,pitch);
      }
    }
    if(route.district&&Math.abs(focus.x+480)<150&&Math.abs(focus.z-304)<145){
      for(const side of [-1,1])for(let i=0;i<10;i++)put(-480+side*36,.069,276+i*10,2.7,2.4);
      for(const cx of [-477,-448])put(cx,.149,241,2.15,1.75);
      put(-468,.149,241.15,2.4,1.15);
    }
    mesh.current.count=count;
    if(count)mesh.current.instanceMatrix.needsUpdate=true;
  });
  const tilt=useMemo(()=>new Matrix4(),[]);
  const plane=useMemo(()=>new PlaneGeometry(1,1).rotateX(-Math.PI/2),[]);
  React.useEffect(()=>()=>plane.dispose(),[plane]);
  return <instancedMesh ref={mesh} args={[plane,null,capacity]} frustumCulled={false}>
    <meshBasicMaterial color="#181916" transparent opacity={.46} depthWrite={false} onBeforeCompile={soften}/>
  </instancedMesh>;
}
