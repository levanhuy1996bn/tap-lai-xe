// Project oriented footprints onto the player's lateral and longitudinal axes.
export function proximity(car,route){
  const {front,rear,halfWidth}=car.vehicle.body;
  const c=Math.cos(car.yaw),s=Math.sin(car.yaw);
  const result={left:false,right:false,distance:Infinity};
  const reverse=car.gear==='R',slow=Math.abs(car.speed)<3;
  function sense(object,moving=false){
    const f=object.footprint;
    if(!f)return;
    const dx=f.x-car.x,dz=f.z-car.z;
    if(Math.abs(dx)>30||Math.abs(dz)>30)return;
    const x=dx*c-dz*s,z=dx*s+dz*c;
    const a=Math.abs(f.cos*c-f.sin*s),b=Math.abs(f.cos*s+f.sin*c);
    const w=a*f.halfLength+b*f.halfWidth,l=b*f.halfLength+a*f.halfWidth;
    const gap=Math.abs(x)-w-halfWidth;
    if(moving&&gap<2.6&&Math.abs(x)>halfWidth&&z+l>front*.4&&z-l<rear+4)
      result[x<0?'left':'right']=true;
    if(!slow||gap>.18)return;
    const d=reverse?z-l-rear:front-z-l;
    if(d<=3&&(reverse?z+l>=rear:z-l<=front))result.distance=Math.min(result.distance,Math.max(0,d));
  }
  for(const bot of car.datTraffic??[])sense(bot,true);
  if(slow){
    for(const list of [route.objects,car.roads?.obstacles,car.streetEvents,car.blockCars])for(const obj of list??[])sense(obj);
    for(const place of route.places??[])for(const obj of place.obstacles??[])sense(obj);
  }
  return result;
}

export function cameraMode(view,car,settings){
  if(car.onFoot)return 'walk';
  if(settings.reverseOptIn&&car.gear==='R'&&view!=='surround')return 'rear';
  return view;
}

// Keep only a short, silent video in memory. Reuse canvases after the first lap.
export function tripRecorder(makeFrame=()=>document.createElement('canvas')){
  const frames=[];
  let next=0,last=-Infinity,impact,held=false;
  return {
    sample(source,now,event,mirror=false){
      if(held)return;
      if(event!==impact){
        impact=event;
        if(event?.kind==='collision'&&frames.length){held=true;return}
      }
      if(now-last<250)return;
      last=now;
      const frame=frames[next]??makeFrame();
      const aspect=source.width/source.height;
      const w=Math.max(1,Math.round(288*Math.min(1,aspect))),h=Math.max(1,Math.round(288/Math.max(1,aspect)));
      if(frame.width!==w||frame.height!==h){frame.width=w;frame.height=h}
      const ctx=frame.getContext('2d');
      ctx.setTransform(mirror?-1:1,0,0,1,mirror?w:0,0);
      ctx.drawImage(source,0,0,w,h);
      frames[next]=frame;next=(next+1)%60;
    },
    read:()=>frames.slice(next).concat(frames.slice(0,next)),
    get held(){return held},
    clear(){frames.length=0;next=0;held=false;last=-Infinity}
  };
}
