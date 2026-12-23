import {Color,Matrix4,Vector3} from 'three';
import {rectangleFootprint} from './driving.js';
import {crown,noise} from './game/landscape.js';
import {datTimestamp,VIETNAM_OFFSET} from './dat-clock.js';

// Keep tagged foliage separate from buildings even in merged vertex buffers.
const tags=new WeakMap();
const gold=new Color('#e8ac37'),red=new Color('#a33c18'),tint=new Color();
export function monthAt(car){
  const stamp=car?.climate?.ms??(car&&datTimestamp(car));
  const d=new Date((Number.isFinite(stamp)?stamp:Date.now())+VIETNAM_OFFSET);
  return d.getUTCMonth()+1+d.getUTCDate()/32;
}
export function markCrowns(owner,parts){
  if(!parts.length){tags.delete(owner);return}
  tags.set(owner,{parts});
}
export function seasonPart(first,count,x,y,z,seed=x*17+z,evergreen=false){
  return {first,count,x,y,z,seed,evergreen};
}
const matrix=new Matrix4(),point=new Vector3();
export function updateCrowns(node,month,visit){
  const batch=tags.get(node)||tags.get(node.geometry);
  if(!batch)return;
  const inst=node.isInstancedMesh,geo=node.geometry;
  const colors=inst?node.instanceColor:geo.attributes.color;
  const pos=inst?node.instanceMatrix:geo.attributes.position;
  if(batch.month!==month){
    for(const p of batch.parts){
      const {first,count,x,y,z,seed,evergreen}=p;
      const state=crown(month,seed,evergreen);
      const size=.31+.69*Math.sqrt(state.density);
      if(evergreen)continue;
      p.fall=state.fall;
      tint.copy(gold).lerp(red,noise(seed+33));
      if(!p.rgb){
        p.rgb=colors.array.slice(first*3,(first+count)*3);
        p.xyz=pos.array.slice(first*pos.itemSize,(first+count)*pos.itemSize);
      }
      if(inst){
        matrix.fromArray(p.xyz).scale(point.set(size,1,size));
        node.setMatrixAt(first,matrix);
      }
      for(let i=0;i<count;i++){
        const k=i*3;
        if(!inst)pos.setXYZ(first+i,x+(p.xyz[k]-x)*size,y+(p.xyz[k+1]-y)*size,z+(p.xyz[k+2]-z)*size);
        const t=state.tint;
        const light=Math.min(1.1,.48+p.rgb[k+1]);
        colors.setXYZ(first+i,p.rgb[k]*(1-t)+tint.r*t*light,
          p.rgb[k+1]*(1-t)+tint.g*t*light,p.rgb[k+2]*(1-t)+tint.b*t*light);
      }
    }
    colors.needsUpdate=pos.needsUpdate=true;
    batch.month=month;
  }
  if(visit)for(const p of batch.parts)if(p.fall>.05)visit(node,p);
}

// Maximum displacement .28 + .65 m, plus the leaf tip.
export function clearDrop(origin,obstacles){
  return !obstacles.some(f=>{
    const dx=origin.x-f.x,dz=origin.z-f.z;
    return Math.abs(dx*f.cos+dz*f.sin)<=f.halfLength+1.06&&
      Math.abs(dz*f.cos-dx*f.sin)<=f.halfWidth+1.06;
  });
}

// Use solid roof footprints even when the pedestrian doors are open.
export function dropObstacles(route,eye){
  const boxes=[];
  function add(o){
    if(!o||o.low)return;
    const f=o.footprint??o;
    const reach=f.halfLength+f.halfWidth;
    if(reach>1.2&&Math.abs(f.x-eye.x)<38+reach&&Math.abs(f.z-eye.z)<38+reach)boxes.push(f);
  }
  for(const o of route.objects??[])if(o.kind!=='tree')add(o);
  for(const place of route.places??[]){
    for(const o of place.obstacles??place.walkBoxes??[])add(o);
    for(const o of place.residence?.solids??[])add(o);
  }
  for(const o of route.personalGarage?.obstacles??[])add(o);
  for(const o of route.pass?.obstacles??[])add(o);
  for(const site of route.churches??[]){
    if(Math.abs(site.x-eye.x)>145||Math.abs(site.z-eye.z)>145)continue;
    add(rectangleFootprint(site.x,site.z-11,0,2*site.width,22));
    for(const o of site.vehicles??[])add(o);
  }
  return boxes;
}
