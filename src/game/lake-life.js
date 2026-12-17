import {path} from '../exam-layout.js';
import {rushLevel} from './street-life.js';

// Local X runs along the pavement. Keep walkers clear of the poles at z=242.
export const lakeDoors={
  mall:{label:'Hồ Sen Plaza',hours:'9–22h'},
  karaoke:{label:'Karaoke Hồ Sen',hours:'14–24h'},
  bar:{label:'Sen Bar',hours:'18–2h'}
};
export const lakeSites=[
  ['promenade',-477,244],['promenade',-456,244],['promenade',-372,244],
  ['promenade',-285,244],['promenade',-252,244],
  ['garden',-480,266],['garden',-480,297],['garden',-480,353],
  ['mall',-367,257],['karaoke',-330,257],['bar',-302,257]
].map(([type,x,z])=>({id:'sen/'+x+'/'+z,type,x,z,angle:0,lake:true,...lakeDoors[type]}));

export function guests(type,hour,wet=false){
  if(type==='garden')return wet||hour<5||hour>=22?0:hour<9||hour>=16?5:2;
  if(type==='promenade')return hour<5||hour>=23?0:wet?1:rushLevel(hour)>.5?4:2;
  if(type==='mall')return hour<9||hour>=22?0:hour>=17||hour>=11&&hour<14?6:3;
  if(type==='karaoke')return hour<14||hour>=24?0:hour>=19?6:2;
  if(type==='bar'){
    if(hour>=2&&hour<18)return 0;
    return hour>=20||hour<1?6:3;
  }
  return 0;
}

export function lakeActivities(site,hour,wet){
  const count=guests(site.type,hour,wet);
  if(!count)return [];
  const garden=site.type==='garden',street=site.type==='promenade';
  const roles=[];
  const add=(role,x,z,angle)=>roles.push({role,x,z,angle});
  if(garden||street){
    add(garden?'jog':'commuter',0,0,0);
    add(garden?'exercise':'waiting',6.5,garden?1.5:0,Math.PI);
    add(garden?'exercise':'waiting',-6.5,garden?1.5:-1,0);
    add('chat',-8,1,Math.PI/2);
    add('chat',-8,2.3,-Math.PI/2);
  }else{
    const z=wet?3.3:1.5;
    add('host',0,3.3,-Math.PI/2);
    add('shopper',-3,z,count===2?Math.atan2(3.3-z,3):0);
    add('chat',-1.6,z,Math.PI);
    add('chat',2,z,0);
    add('chat',3.4,z,Math.PI);
    add('waiting',5,z,-Math.PI/2);
  }
  return roles.slice(0,count);
}

// Clockwise loops join the two southern exits of the roundabout. The outer
// bridge lane leaves the inside lane free for the ambulance.
function loop(vertices){
  return path('traffic',null,vertices,{radius:7});
}
const west=loop([[-480,252],[-435,252],[-429,261],[-424,266],[-417,270],
  [-417,388],[-533,388],[-533,252],[-480,252]]);
function east(z){
  return loop([[-355,252],[-207,252],[-207,z],[-413,z],[-413,270],
    [-405,265],[-400,260],[-395,252],[-355,252]]);
}
export const lakeLanes=[west,east(385),east(388.4)];

export function lakeTrafficCount(hour,quality){
  if(quality==='off')return 0;
  const peak=rushLevel(hour);
  const count=hour<5?3:hour>=22?5:Math.round(7+peak*5);
  return quality==='low'?Math.ceil(count*.6):count;
}
