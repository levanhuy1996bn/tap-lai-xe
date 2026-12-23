import {MathUtils,Vector3,Quaternion} from 'three';

const up=new Vector3(0,1,0);
export function cameraDrag(){
  const center=new Vector3(),offset=new Vector3(),right=new Vector3(),rotation=new Quaternion();
  let yaw=0,tilt=0,pendingYaw=0,targetTilt=0,filtered=false;
  return {
    get yaw(){return yaw},
    get tilt(){return tilt},
    reset(){yaw=tilt=pendingYaw=targetTilt=0},
    update(enabled,delta){
      filtered=enabled;
      if(!enabled){
        yaw+=pendingYaw;
        pendingYaw=0;
        tilt=targetTilt;
        return;
      }
      // Share one angular speed budget between both axes, including diagonal swipes.
      const dt=Math.min(delta,.05),pitch=targetTilt-tilt;
      const distance=Math.hypot(pendingYaw,pitch);
      if(!distance)return;
      const fraction=distance<.0001?1:Math.min(-Math.expm1(-13*dt),2.15*dt/distance);
      yaw+=pendingYaw*fraction;
      pendingYaw*=1-fraction;
      tilt+=pitch*fraction;
    },
    move(dx,dy,width,height){
      const turn=-2*Math.PI*dx/Math.max(1,width);
      targetTilt=MathUtils.clamp(targetTilt+Math.PI*dy/Math.max(1,height),-Math.PI/2,Math.PI/2);
      if(filtered){
        pendingYaw=MathUtils.clamp(pendingYaw+turn,-Math.PI,Math.PI);
      }else{
        yaw=(yaw+turn)%(2*Math.PI);
        tilt=targetTilt;
      }
    },
    apply(camera,inside,point,y,heightAt){
      if(!yaw&&!tilt)return;
      if(inside){
        camera.rotateOnWorldAxis(up,yaw);
        camera.rotateX(MathUtils.clamp(-tilt,-1.05,1.05));
        return;
      }
      // Rotate the original composition about the vehicle, retaining its lead room.
      center.set(point.x,y,point.z);
      offset.copy(camera.position).sub(center);
      const elevation=Math.atan2(offset.y,Math.hypot(offset.x,offset.z));
      const angle=MathUtils.clamp(elevation+tilt,-.06,1.555)-elevation;
      right.set(offset.z,0,-offset.x).normalize();
      if(!right.lengthSq())right.set(1,0,0).applyQuaternion(camera.quaternion);
      rotation.setFromAxisAngle(right,-angle);
      offset.applyQuaternion(rotation).applyAxisAngle(up,yaw);
      camera.position.copy(center).add(offset);
      camera.position.y=Math.max(camera.position.y,heightAt(camera.position.x,camera.position.z)+.58);
      camera.quaternion.premultiply(rotation);
      camera.rotateOnWorldAxis(up,yaw);
    }
  };
}

export function bindCameraDrag(canvas,drag){
  let pointer=null,x,y;
  const previous=canvas.style.cursor,previousTouch=canvas.style.touchAction;
  canvas.style.touchAction='none';
  canvas.style.cursor='grab';
  function start(e){
    if(e.button!==0||pointer!==null)return;
    pointer=e.pointerId;x=e.clientX;y=e.clientY;
    canvas.setPointerCapture(pointer);
    canvas.style.cursor='grabbing';
  }
  function move(e){
    if(e.pointerId!==pointer)return;
    drag.move(e.clientX-x,e.clientY-y,canvas.clientWidth,canvas.clientHeight);
    x=e.clientX;y=e.clientY;
  }
  function stop(e){
    if(pointer===null||(e?.pointerId!=null&&e.pointerId!==pointer))return;
    const id=pointer;
    pointer=null;
    if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
    canvas.style.cursor='grab';
  }
  const handlers={pointerdown:start,pointermove:move,pointerup:stop,pointercancel:stop,
    lostpointercapture:stop,dblclick:drag.reset};
  for(const [type,fn] of Object.entries(handlers))canvas.addEventListener(type,fn);
  window.addEventListener('blur',stop);
  return ()=>{
    stop();
    for(const [type,fn] of Object.entries(handlers))canvas.removeEventListener(type,fn);
    window.removeEventListener('blur',stop);
    canvas.style.cursor=previous;
    canvas.style.touchAction=previousTouch;
  };
}
