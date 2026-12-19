// Project the obstacle's facing edge onto the struck panel in car coordinates.
export function panelContact(car,box,hit){
  const {front,rear,halfWidth:w}=car.vehicle.body;
  const side=hit==='left'||hit==='right';
  const dir=hit==='left'||hit==='front'?-1:1;
  const lo=side?front:-w,hi=side?rear:w;
  let at=(lo+hi)/2;
  if(box){
    const c=Math.cos(car.yaw),s=Math.sin(car.yaw);
    const corners=[];
    for(const a of [-box.halfLength,box.halfLength])for(const b of [-box.halfWidth,box.halfWidth]){
      const dx=box.x-car.x+a*box.cos-b*box.sin,dz=box.z-car.z+a*box.sin+b*box.cos;
      const x=dx*c-dz*s,z=dx*s+dz*c;
      corners.push({along:side?z:x,depth:dir*(side?x:z)});
    }
    const min=Math.min(...corners.map(p=>p.depth));
    const edge=corners.filter(p=>p.depth<min+.04).map(p=>p.along);
    at=(Math.max(lo,Math.min(...edge))+Math.min(hi,Math.max(...edge)))/2;
    at=Math.max(lo+.14,Math.min(hi-.14,at));
  }
  return {hit,side,x:side?dir*w:at,z:side?at:dir<0?front:rear};
}

export function recordDent(car,box,before){
  const point=panelContact(car,box,car.hitSide);
  const marks=before?car.dents??[]:[];
  const near=m=>m.hit===point.hit&&Math.hypot(m.x-point.x,m.z-point.z)<.35;
  const severity=Math.min(100,(marks.find(near)?.severity??0)+car.damage-before);
  car.dents=[...marks.filter(m=>!near(m)).slice(-7),{...point,severity}];
}

export function deformPanel(position,{x,z,side,hit,severity}){
  const radius=.48+.055*Math.sqrt(severity);
  const inward=hit==='left'||hit==='front'?1:-1;
  for(let i=0;i<position.count;i++){
    const dx=position.getX(i)-x,dz=position.getZ(i)-z,dy=position.getY(i)-.68;
    const weight=Math.max(0,1-(dx*dx+dy*dy+dz*dz)/(radius*radius));
    if(!weight)continue;
    const depth=inward*Math.min(.29,severity*.005)*weight*weight;
    if(side)position.setX(i,position.getX(i)+depth);
    else position.setZ(i,position.getZ(i)+depth);
  }
}
