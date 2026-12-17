import React from 'react';
import {Box,Sign} from './yard.jsx';

export function DepotDoor({point,route,target}){
  return <group position={[point.x,route.heightAt(point.x,point.z)+.09,point.z]}
    rotation-y={-target.angle+(target.side===1?Math.PI:0)}>
    <mesh rotation-x={-Math.PI/2}><ringGeometry args={[1.22,1.38,40]}/><meshBasicMaterial color="#ffc245"/></mesh>
    {[-1,1].map(s=><Box key={s} position={[s*1.6,1.5,-.9]} size={[.14,3,.14]} color="#28504a"/>)}
    <Box position={[0,3.2,-.8]} size={[3.6,.17,1.6]} color="#355c58"/>
    <Sign text="KHO VẬT LIỆU" post={false} position={[0,2.81,0]} width={3.4} height={.68} color="#ffcb65"/>
  </group>;
}
