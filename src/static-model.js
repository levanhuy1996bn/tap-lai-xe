import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// One vertex-coloured geometry per static design, shared by all its placements.
export function staticModel(wind=false){
  const parts=[];
  function add(shape,color,x,y,z,w,h,d,rx=0,rz=0){
    const g=shape.index?shape.toNonIndexed():shape;
    g.scale(w,h,d).rotateX(rx).rotateZ(rz).translate(x,y,z);
    g.deleteAttribute('uv');
    const c=new T.Color(color),colors=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3);
    for(let i=0;i<colors.count;i++)colors.setXYZ(i,c.r,c.g,c.b);
    g.setAttribute('color',colors);
    if(wind){
      const weight=new Float32Array(colors.count);
      if(shape.type==='DodecahedronGeometry'){
        for(let i=0;i<weight.length;i++){
          const height=g.attributes.position.getY(i);
          weight[i]=Math.min(1,Math.max(0,height/(y<.6?3:6)));
        }
      }
      g.setAttribute('canopy',new T.BufferAttribute(weight,1));
    }
    parts.push(g);
  }
  const box=(...args)=>add(new T.BoxGeometry(),...args);
  const disk=(color,x,y,z,r,h,rx=0,rz=0)=>add(new T.CylinderGeometry(1,1,1,24),color,x,y,z,r,h,r,rx,rz);
  const bush=(color,x,y,z,r,h=r)=>add(new T.DodecahedronGeometry(),color,x,y,z,r,h,r);
  function finish(){
    const geometry=mergeGeometries(parts);
    geometry.computeBoundingSphere();
    return geometry;
  }
  return {box,disk,bush,add,finish};
}
