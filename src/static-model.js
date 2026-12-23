import {markCrowns,seasonPart} from './map-season.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// One vertex-coloured geometry per static design, shared by all its placements.
export function staticModel(wind=false){
  const parts=[],crowns=[];
  let offset=0;
  function add(shape,color,x,y,z,w,h,d,rx=0,rz=0){
    const g=shape.index?shape.toNonIndexed():shape;
    g.scale(w,h,d).rotateX(rx).rotateZ(rz).translate(x,y,z);
    g.deleteAttribute('uv');
    const c=new T.Color(color),colors=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3);
    for(let i=0;i<colors.count;i++)colors.setXYZ(i,c.r,c.g,c.b);
    g.setAttribute('color',colors);
    if(wind){
      const weight=new Float32Array(colors.count);
      if(wind===true&&shape.type==='DodecahedronGeometry'){
        for(let i=0;i<weight.length;i++){
          const height=g.attributes.position.getY(i);
          weight[i]=Math.min(1,Math.max(0,height/(y<.6?3:6)));
        }
      }
      g.setAttribute('canopy',new T.BufferAttribute(weight,1));
    }
    parts.push(g);
    offset+=colors.count;
  }
  const box=(...args)=>add(new T.BoxGeometry(),...args);
  const disk=(color,x,y,z,r,h,rx=0,rz=0)=>add(new T.CylinderGeometry(1,1,1,24),color,x,y,z,r,h,r,rx,rz);
  const bush=(color,x,y,z,r,h=r)=>add(new T.DodecahedronGeometry(),color,x,y,z,r,h,r);
  // Explicit tags keep signs, roofs and other rounded props rigid.
  function foliage(...args){
    add(...args);
    const leaf=parts.at(-1);
    const weights=leaf.attributes.canopy;
    if(wind==='tagged'){
      const pos=leaf.attributes.position;
      for(let i=0;i<weights.count;i++)weights.setX(i,Math.min(1,Math.max(0,pos.getY(i)/6)));
    }
  }
  function treeCrown(color,x,y,z,r,h=r,d=r){
    const start=offset;
    foliage(new T.DodecahedronGeometry(),color,x,y,z,r,h,d);
    crowns.push(seasonPart(start,offset-start,x,y,z));
  }
  function finish(){
    const geometry=mergeGeometries(parts);
    markCrowns(geometry,crowns);
    geometry.computeBoundingSphere();
    return geometry;
  }
  return {box,disk,bush,treeCrown,foliage,add,finish};
}
