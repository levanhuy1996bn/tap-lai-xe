import {CatmullRomCurve3,Vector3} from 'three';

// Pass between the breakwaters at x=100, round the stern and berth starboard.
const route=new CatmullRomCurve3([[9,33],[9,52],[17,77],[88,108],[100,156],[85,213],
  [24,311],[32,383],[76,398],[110,392],[132,392]].map(([x,z])=>new Vector3(x,0,z)));
export const crossing=24;
export const stops=[
  {name:'Khoang chứa',y:-8,z:14,min:-44,max:26,start:-32,detail:'Quan sát càng đáp và cánh máy bay bên dưới boong.'},
  {name:'Boong bay',y:0,z:1,min:-80,max:80,start:-18,detail:'Đi dọc vạch tham quan giữa dãy máy bay và đảo chỉ huy.'},
  {name:'Đài quan sát',y:10,z:8,min:6,max:26,start:15,detail:'Từ ban công cao 22 m, nhìn dọc boong ra mũi hoặc đuôi tàu.'}
];
export function newTour(){
  return {phase:'pier',progress:0,stop:0,x:stops[0].start,distance:0,moving:false,yaw:0,view:0};
}
export function navigateTour(t,action){
  if(action==='depart'&&t.phase==='pier')t.phase='out';
  else if(action==='return'&&t.phase==='visit')t.phase='back';
  else if(t.phase==='visit'&&Number.isInteger(action)&&stops[action]){
    t.stop=action;t.x=stops[action].start;
  }else return false;
  t.moving=false;t.view=0;t.yaw=0;
  return true;
}
export function advanceTour(t,dt,direction=0){
  if(!Number.isFinite(dt)||dt<=0)return;
  if(t.phase==='visit'){
    const {min,max}=stops[t.stop];
    const x=Math.min(max,Math.max(min,t.x+Math.sign(direction)*dt*4));
    t.moving=x!==t.x;
    if(t.moving)t.yaw=Math.sign(direction)*Math.PI/2;
    t.distance+=Math.abs(x-t.x);t.x=x;
  }else if(t.phase==='out'||t.phase==='back'){
    const back=t.phase==='back';
    t.progress=Math.min(1,Math.max(0,t.progress+(back?-1:1)*dt/crossing));
    if(back?t.progress<1e-9:t.progress>1-1e-9){
      t.progress=back?0:1;t.phase=back?'landed':'visit';t.view=0;
    }
  }
}
export function shuttlePose(t,position,heading){
  route.getPointAt(t.progress,position);
  route.getTangentAt(t.progress,heading);
  return Math.atan2(heading.x,heading.z)+(t.phase==='back'||t.phase==='landed'?Math.PI:0);
}
