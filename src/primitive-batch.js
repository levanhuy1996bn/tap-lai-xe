import {Box3,Sphere,DynamicDrawUsage,BoxGeometry,Color,CylinderGeometry,Euler,InstancedMesh,Matrix4,MeshStandardMaterial,Quaternion,SphereGeometry,Vector3} from 'three';
// One batch per primitive. The building is uploaded once, only actors and
// moving equipment are updated at frame rate.
export function batch(dynamic,limits=dynamic?[260,390,340]:[1100,350,250],compact=false){
  const mat=new MeshStandardMaterial({roughness:.8});
  const meshes=[new BoxGeometry(),new SphereGeometry(1,compact?7:10,compact?5:8),new CylinderGeometry(1,1,1,compact?7:12)]
    .map((geo,i)=>new InstancedMesh(geo,mat,limits[i]));
  const m=new Matrix4(),v=new Vector3(),q=new Quaternion(),e=new Euler(),c=new Color(),up=new Vector3(0,1,0);
  const root=new Matrix4();
  // The same actors often retain their palette across thousands of frames.
  const colors=dynamic?meshes.map(()=>[]):null;
  const dirty=[false,false,false];
  // Keep a conservative local bound while writing each moving instance.
  const bounds=dynamic?meshes.map(mesh=>{
    mesh.count=0;
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    mesh.boundingSphere=new Sphere();
    return new Box3();
  }):null;
  function origin(x=0,y=0,z=0,yaw=0,pitch=0){
    root.makeRotationFromEuler(e.set(pitch,yaw,0,'YXZ')).setPosition(x,y,z);
  }
  function part(k,color,x,y,z,w,h,d){
    const mesh=meshes[k],i=mesh.count++;
    m.makeRotationFromQuaternion(q).scale(v.set(w,h,d));
    m.setPosition(x,y,z);
    mesh.setMatrixAt(i,m.premultiply(root));
    if(!dynamic||typeof color==='object'||colors[k][i]!==color){
      mesh.setColorAt(i,c.set(color));
      if(dynamic){colors[k][i]=color;dirty[k]=true}
    }
    if(dynamic){
      const b=bounds[k],a=m.elements;
      const radius=k===1?Math.max(Math.abs(w),Math.abs(h),Math.abs(d)):Math.sqrt((w*w+d*d)*(k===0?.25:1)+h*h*.25);
      v.set(a[12]-radius,a[13]-radius,a[14]-radius);
      b.min.min(v);
      v.set(a[12]+radius,a[13]+radius,a[14]+radius);
      b.max.max(v);
    }
  }
  function box(color,x,y,z,w,h,d,roll=0,pitch=0){
    q.setFromEuler(e.set(pitch,0,roll));
    part(0,color,x,y,z,w,h,d);
  }
  function ball(color,x,y,z,w,h=w,d=w){
    q.identity();part(1,color,x,y,z,w,h,d);
  }
  function rod(color,x,y,z,a,b,d,r){
    v.set(a-x,b-y,d-z);
    const length=v.length();
    q.setFromUnitVectors(up,v.normalize());
    part(2,color,(x+a)/2,(y+b)/2,(z+d)/2,r,length,r);
  }
  const api={box,ball,rod,origin};
  return {meshes,update(fn){
    origin();
    for(const mesh of meshes)mesh.count=0;
    if(dynamic)for(const b of bounds)b.makeEmpty();
    fn(api);
    for(let k=0;k<meshes.length;k++){
      const mesh=meshes[k];
      if(mesh.count>mesh.instanceMatrix.count)throw Error('Primitive batch overflow');
      if(dynamic){
        bounds[k].getBoundingSphere(mesh.boundingSphere);
        mesh.visible=mesh.count>0;
        if(!mesh.visible)continue;
        for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
          if(attr===mesh.instanceColor&&!dirty[k])continue;
          attr.setUsage(DynamicDrawUsage);
          attr.clearUpdateRanges();
          const count=attr===mesh.instanceColor?colors[k].length:mesh.count;
          attr.addUpdateRange(0,count*attr.itemSize);
        }
      }
      mesh.instanceMatrix.needsUpdate=true;
      if(mesh.instanceColor&&(!dynamic||dirty[k])){
        mesh.instanceColor.needsUpdate=true;
        dirty[k]=false;
      }
    }
  },dispose(){
    for(const mesh of meshes){mesh.geometry.dispose();mesh.dispose()}
    mat.dispose();
  }};
}
