import {districts} from './lotus-park.js';

const program=[
  ['unicorn','Kỳ lân diệu kỳ',26],['pumpkin','Bí ngô bay',32],
  ['eagle','Đại bàng vượt thác',29],['temple','Tháp đền cổ',24],
  ['dolphin','Cá heo lướt sóng',27],['octopus','Bạch tuộc xoay',25],
  ['lava','Tàu lượn dung nham',23],['thunder','Búa sấm sét',28],
  ['rocket','Tên lửa ngân hà',26],['orbit','Quỹ đạo sao băng',33]
];
export function avenueRides(origin){
  return districts.flatMap((zone,i)=>zone.lots.map((lot,j)=>{
    const [id,name,period]=program[2*i+j];
    return {id,name,period,x:lot.x-origin.x,z:lot.z-origin.z-3,zone};
  }));
}

// The same pose drives the gondola, both guests and the player's camera.
// Radius and height are measured from the pivot six metres behind the gate.
export function avenuePose(r,t){
  const u=t*2*Math.PI,spin=u-Math.sin(u),lift=Math.sin(u/2)**2;
  let a=0,radius=3.5,y=.86,yaw=0;
  switch(r.id){
    case 'unicorn':a=3*spin;y+=lift*(.68+.61*Math.sin(8*u));break;
    case 'pumpkin':radius=0;y+=5.8*(1-Math.cos(2*spin));break;
    case 'eagle':a=4*spin;radius+=1.6*lift;y+=lift*(8+3*Math.sin(5*u));break;
    case 'temple':{
      radius=0;
      const climb=Math.min(1,t/.56);
      y+=18*(1-Math.cos(Math.PI*climb))/2*(1-Math.min(1,Math.max(0,(t-.69)/.22))**2);
      break;
    }
    case 'dolphin':a=3*spin;radius+=.8*Math.sin(3*a);y+=2.6*Math.sin(2*a)**2;break;
    case 'octopus':a=3*spin;y+=lift*(2.1+1.8*Math.cos(5*u));yaw=5*spin;break;
    case 'lava':a=3*spin;radius+=1.25*Math.sin(a)**2;y+=3.7*(1-Math.cos(a))*(1+.58*Math.sin(2*a));break;
    case 'thunder':{
      const swing=1.19*Math.sin(5*u)*lift;
      radius=6.8*Math.sin(swing);y+=6.8*(1-Math.cos(swing));break;
    }
    case 'rocket':radius=0;y+=lift*(14+7*Math.sin(3*u));yaw=spin;break;
    case 'orbit':a=2*spin;radius+=1.8*lift;y+=lift*(9+4*Math.cos(4*u));yaw=-3*spin;break;
  }
  if(['unicorn','eagle','dolphin','lava'].includes(r.id)){
    // Follow the tangent even where the tracks curve in towards the mast.
    const slope=r.id==='dolphin'?2.4*Math.cos(3*a):r.id==='lava'?1.25*Math.sin(2*a):0;
    yaw=-Math.PI/2-a+Math.atan2(slope,radius);
  }
  return {x:r.x+radius*Math.sin(a)+(r.id==='pumpkin'?5.8*Math.sin(2*spin):0),
    z:r.z+6-radius*Math.cos(a),y,yaw};
}
