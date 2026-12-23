// The car faces local -Z. Canvas Y increases downwards, so rotate world offsets by +yaw.
export function mapView(x,z,yaw,scale,width,height){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const anchorX=width/2,anchorY=height*.63;
  function project(point){
    const dx=(point.x-x)*scale,dz=(point.z-z)*scale;
    return [c*dx-s*dz,s*dx+c*dz];
  }
  function pin(point,pad){
    const [px,py]=project(point);
    if(width===height){
      const r=width/2-pad,offset=anchorY-height/2;
      const len=Math.hypot(px,py);
      if(!len)return [0,0];
      const dy=py/len;
      const reach=Math.sqrt(r*r-offset*offset*(1-dy*dy))-offset*dy;
      const ratio=Math.min(1,reach/len);
      return [px*ratio,py*ratio];
    }
    const divisor=Math.max(1,Math.abs(px)/(anchorX-pad),Math.abs(py)/((py<0?anchorY:height-anchorY)-pad));
    return [px/divisor,py/divisor];
  }
  return {anchorX,anchorY,project,pin,north:[s,-c]};
}
