// Each slot holds two independent quads. Overwriting an old slot cannot
// connect the ends of the ring, even when the vehicle reverses.
export function trackBuffer(capacity=112){
  const positions=new Float32Array(capacity*24),indices=new Uint16Array(capacity*12);
  const birth=new Float32Array(capacity*8);
  for(let i=0;i<capacity*2;i++){
    const k=i*4;
    indices.set([k,k+1,k+2,k+2,k+1,k+3],i*6);
  }
  let last=null,next=0,size=0,time=-Infinity,owner;
  function sample(car,route,offset){
    const now=car.datClock;
    if(owner!==car||now<time||now-time>24){
      size=next=0;last=null;owner=car;time=now;
    }
    if(car.roadSurface!=='trail'||car.onFoot||car.careerCycle||car.done||car.waterDepth>0){
      last=null;
      return false;
    }
    const {x,z,yaw}=car;
    if(last){
      const dist=Math.hypot(x-last.x,z-last.z);
      if(dist<.38)return false;
      if(dist>2.5||Math.cos(yaw-last.yaw)<.86)last=null;
    }
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const row=new Float32Array(12);
    for(let i=0;i<4;i++){
      const d=(i<2?-offset:offset)+(i%2?.102:-.102);
      const px=x+c*d,pz=z-s*d;
      row.set([px,route.heightAt(px,pz)+(route.pass?.067:.026),pz],i*3);
    }
    const prev=last;
    last={x,z,yaw,row};
    if(!prev)return false;
    for(let side=0;side<2;side++){
      const start=next*24+side*12;
      positions.set(prev.row.subarray(side*6,side*6+6),start);
      positions.set(row.subarray(side*6,side*6+6),start+6);
    }
    birth.fill(now,next*8,next*8+8);
    next=(next+1)%capacity;
    size=Math.min(size+1,capacity);
    time=now;
    return true;
  }
  return {positions,indices,birth,sample,get count(){return size*12}};
}
