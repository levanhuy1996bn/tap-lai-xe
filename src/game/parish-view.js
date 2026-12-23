import {Frustum,Matrix4,Sphere} from 'three';

// Use the closest edge of the animated area, not the centre of the building.
export function parishInterval(x,z,compact,house){
  const dx=Math.max(0,Math.abs(x)-(house?12:10));
  const dz=house?Math.max(0,Math.abs(z)-9):Math.max(0,-22-z,z-12);
  const d2=dx*dx+dz*dz;
  if(d2>60*60)return 1/8;
  if(d2>28*28)return 1/15;
  return compact?1/30:0;
}

// Keep a margin around each actor, including raised arms and carried objects.
// Rebuild immediately on fast turns even if the distant animation is throttled.
export function parishView(){
  const frustum=new Frustum(),projection=new Matrix4(),sphere=new Sphere();
  const last=new Matrix4();
  let ox,oy,oz,at=-Infinity;
  function update(camera,origin,t,compact,house){
    const eye=camera.position;
    const interval=parishInterval(eye.x-origin.x,eye.z-origin.z,compact,house);
    camera.updateWorldMatrix(true,false);
    const a=last.elements,b=camera.matrixWorld.elements;
    if(t>=at&&t-at<interval-.001&&
      (a[12]-b[12])**2+(a[13]-b[13])**2+(a[14]-b[14])**2<.25&&
      a[8]*b[8]+a[9]*b[9]+a[10]*b[10]>.9998&&
      projection.equals(camera.projectionMatrix))return false;
    last.copy(camera.matrixWorld);
    projection.copy(camera.projectionMatrix);
    at=t;
    ox=origin.x;oy=origin.y??0;oz=origin.z;
    frustum.setFromProjectionMatrix(projectionView.multiplyMatrices(projection,camera.matrixWorldInverse));
    return true;
  }
  const projectionView=new Matrix4();
  function visible(x,z,base=0,radius=1.85){
    sphere.center.set(ox+x,oy+base+1,oz+z);
    sphere.radius=radius;
    return frustum.intersectsSphere(sphere);
  }
  return {update,visible};
}
