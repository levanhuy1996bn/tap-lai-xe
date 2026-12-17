import {DAT_TRUNK_LANES} from '../dat-geometry.js';

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

// Called on divided roads only. Reject side streets, the bike lane and
// routes that begin in the opposite direction from the vehicle.
export function laneCue(car,centre,points,turn){
  if(!turn||turn.metres<30||turn.metres>110||car.gear==='R'||car.speed<0)return null;
  const alignment=-Math.sin(car.yaw+centre.angle);
  const offset=(car.z-centre.z)*Math.cos(centre.angle)-(car.x-centre.x)*Math.sin(centre.angle);
  const lateral=offset*Math.sign(alignment);
  if(Math.abs(alignment)<.9||lateral<=0||lateral>=DAT_TRUNK_LANES.motorcycleDivider)return null;
  const next=points.find(p=>distance(p,points[0])>3);
  if(!next)return null;
  const ahead=-(next.x-points[0].x)*Math.sin(car.yaw)-(next.z-points[0].z)*Math.cos(car.yaw);
  if(ahead<.8*distance(next,points[0]))return null;
  const correct=(lateral>=DAT_TRUNK_LANES.carDivider)===(turn.side==='phải');
  return (correct?'Giữ làn ':'Làn ')+turn.side;
}

export function bayCue(car,bay,metres){
  if(!bay?.stop||!Number.isFinite(bay.yaw)||metres>65)return null;
  const facing=Math.cos(car.yaw-bay.yaw);
  if(facing<-.5)return 'Ngược chiều · Tìm chỗ quay đầu';
  if(facing<.7)return 'Theo mũi tên ô đỗ';
  const ahead=-(bay.x-car.x)*Math.sin(car.yaw)-(bay.z-car.z)*Math.cos(car.yaw);
  if(ahead< -3)return 'Đã qua ô đỗ';
  return 'Đỗ bên phải · '+Math.ceil(metres)+' m';
}

// Local walking only. Use the same clearance as manual movement. A short
// bounded search keeps an unreachable destination from stalling the HUD.
export function walkingRoute(start,end,clear){
  const origin={x:start.x,z:start.z};
  const direct=distance(origin,end);
  const visible=(a,b)=>{
    const n=Math.ceil(distance(a,b)/.2);
    for(let i=1;i<=n;i++){
      if(!clear({x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n}))return false;
    }
    return true;
  };
  if(direct<=3)return {points:[origin],metres:direct,arrived:true};
  if(direct>24)return null;
  if(visible(origin,end))return {points:[origin,end],metres:direct};

  const queue=[{...origin,i:0,j:0,cost:0,score:direct}];
  const costs=new Map([[0,0]]);
  const grid=.5;
  for(let count=0;queue.length&&count<240;count++){
    let best=0;
    for(let i=1;i<queue.length;i++)if(queue[i].score<queue[best].score)best=i;
    const [p]=queue.splice(best,1);
    const remaining=distance(p,end);
    if(remaining<=2.6||remaining<8&&visible(p,end)){
      const points=[];
      for(let q=p;q;q=q.prev)points.push({x:q.x,z:q.z});
      points.reverse();
      if(remaining>2.6)points.push(end);
      // Aim at the farthest unobstructed point, not every grid step.
      for(let i=points.length-1;i>1;i--){
        if(visible(origin,points[i])){points.splice(1,i-1);break;}
      }
      const metres=points.slice(1).reduce((d,q,i)=>d+distance(points[i],q),0);
      return {points,metres:metres+distance(points.at(-1),end)};
    }
    for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
      if(!u&&!v)continue;
      const i=p.i+u,j=p.j+v,key=i*1024+j;
      const cost=p.cost+grid*Math.hypot(u,v);
      if(cost>direct+10||cost>=(costs.get(key)??Infinity))continue;
      const q={i,j,x:origin.x+i*grid,z:origin.z+j*grid,cost,prev:p};
      if(!visible(p,q))continue;
      costs.set(key,cost);
      q.score=cost+distance(q,end);
      queue.push(q);
    }
  }
  return null;
}
