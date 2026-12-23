import {haiMinh} from './airfields.js';

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const pi=Math.PI;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const smooth=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const turn=(x,sign)=>Array.from({length:8},(_,i)=>{
  const a=(i+1)*pi/8;
  return [x+sign*240*Math.sin(a),-240+sign*240*Math.cos(a)];
});
// Coordinates relative to the selected departure direction.
export const circuit=[[310,0],...turn(310,1),[-740,-480],...turn(-740,-1),[-440,0]];
export function trainer(lesson='circuit',dir=1,wind=0,assist=true){
  const final=lesson==='landing';
  return {lesson,dir,wind,assist,x:final?-710:-220,z:0,y:final?51:0,
    speed:final?27:0,vertical:final?-2.4:0,roll:0,pitch:0,yaw:0,
    throttle:final?.23:0,elapsed:0,airborne:final,touched:false,paused:false,
    index:final?circuit.length:0,windNow:0,lift:0,drag:0,result:'',reason:''};
}
export function target(b){
  const gate=(b.turn??circuit)[b.index];
  if(b.lesson==='pilot'&&b.step<6)return [b.x+130,0];
  if(gate)return gate;
  return [Math.max(-150,b.x+100),0];
}
export function instruction(b){
  if(b.result)return b.reason;
  if(b.paused)return 'Đã tạm dừng';
  if(b.touched)return 'Giảm ga và phanh đến khi dừng';
  if(!b.airborne)return b.speed<21?'Tăng ga · Giữ tim đường băng':'Nâng mũi nhẹ';
  if(b.speed<19)return 'Tốc độ thấp · Hạ mũi và tăng ga';
  if(b.index>=circuit.length-1)return b.y<6?'Giảm tốc độ hạ · Giữ cánh bằng':'Căn tim đường băng · Giảm độ cao';
  return 'Qua vòng '+(b.index+1)+'/'+circuit.length+' · Giữ cao độ 65 m';
}
function end(b,result,reason){b.result=result;b.reason=reason}
function integrate(b,u,dt){
  b.elapsed+=dt;
  const ground=!b.airborne;
  const gate=(b.turn??circuit)[b.index];
  if(gate&&b.airborne&&Math.hypot(b.x-gate[0],b.z-gate[1])<75)b.index++;
  if(b.turn&&b.index===b.turn.length){delete b.turn;b.index=circuit.length}
  const final=b.index>=circuit.length-1;
  const [gx,gz]=target(b);
  const crosswind=b.wind*(1+.18*Math.sin(b.elapsed*.65));
  b.windNow=crosswind;
  const course=Math.atan2(b.z-gz,gx-b.x);
  const correction=Math.asin(clamp(crosswind/Math.max(18,b.speed),-.4,.4));
  const delta=wrap(course+correction-b.yaw);
  const bank=clamp(delta*2.1,-.55,.55);
  const height=b.lesson==='pilot'&&b.step<6?75:final?clamp((-b.x-133)*.09,0,65):65;
  const sink=final&&b.y<5?-1.05:clamp((height-b.y)*.55-(final?2.25:0),-4.5,5);
  const speed=final?26:33;
  const brake=u.brake||(b.assist&&b.touched);
  const autoPower=b.touched?0:ground?1:clamp((.00115*speed**2+.12+sink*.09)/3.8+(speed-b.speed)*.14,0,1);
  if(u.power)b.throttle=clamp(b.throttle+u.power*dt*.65,0,1);
  else if(b.assist)b.throttle=smooth(b.throttle,autoPower,4,dt);
  if(brake&&ground)b.throttle=0;
  b.roll=smooth(b.roll,ground?0:clamp((u.bank||0)*.78+(b.assist?bank:0),-.88,.88),3.6,dt);
  const autoPitch=ground?(b.speed>21&&!b.touched?.21:0):
    clamp((sink-b.vertical)*.035+sink/Math.max(22,b.speed)+
      (9.81/(Math.max(18,b.speed)**2*Math.cos(b.roll))-.009)/.072,-.26,.36);
  b.pitch=smooth(b.pitch,clamp((b.assist?autoPitch:0)+(u.pitch||0)*.32,-.38,.42),4,dt);
  const rudder=(u.yaw||0)+(ground?(u.bank||0):0);
  b.yaw=wrap(b.yaw+dt*(ground?clamp(rudder-(b.assist?b.yaw*3+b.z*-.1:0),-1,1)*Math.min(.65,b.speed*.1):
    9.81*Math.tan(b.roll)/Math.max(12,b.speed)+rudder*.32));
  const alpha=b.pitch-Math.atan2(b.vertical,Math.max(b.speed,5));
  const stall=clamp(1-(Math.abs(alpha)-.32)*2,.25,1);
  b.lift=b.speed**2*(.009+.072*clamp(alpha,-.22,.32))*stall;
  b.drag=b.speed**2*(.00115+.003*alpha**2)+.12;
  b.speed=clamp(b.speed+dt*(3.8*b.throttle-b.drag-(ground?(brake?(b.rain?3.4:5):.23):b.vertical*.09)),0,63);
  if(ground&&!b.touched&&b.lift>9.81&&b.speed>18)b.airborne=true;
  if(b.airborne){
    b.vertical+=dt*(b.lift*Math.cos(b.roll)-9.81);
    b.y+=dt*b.vertical;
  }
  b.x+=dt*b.speed*Math.cos(b.yaw);
  b.z+=dt*((b.airborne?crosswind:0)-b.speed*Math.sin(b.yaw));
  const runway=Math.abs(b.x)<=haiMinh.length/2-4&&Math.abs(b.z)<=haiMinh.width/2-5;
  if(b.airborne&&b.y<=0){
    b.y=0;
    if(!runway)return end(b,'fail','Chạm đất ngoài đường băng');
    if(b.vertical< -3||Math.abs(b.roll)>.18||Math.abs(b.yaw)>.32)return end(b,'fail','Tiếp đất quá mạnh hoặc lệch hướng');
    b.airborne=false;b.touched=true;b.vertical=0;
  }
  if(!b.airborne&&!runway)return end(b,'fail','Ra ngoài đường băng');
  if(b.touched&&b.speed<.4){
    if(b.index<circuit.length)return end(b,'fail','Chưa hoàn thành vòng bay');
    return end(b,'pass','Đã hạ cánh và dừng an toàn');
  }
  if(b.lesson==='takeoff'&&b.airborne&&b.y>=30)return end(b,'pass','Đã cất cánh và đạt 30 m');
  if(b.y>350||Math.hypot(b.x,b.z)>2000)return end(b,'fail','Ra ngoài vùng tập bay');
  if(b.dir*b.z>55&&b.dir*b.z<150&&Math.abs(b.x)<160&&b.y<42)
    end(b,'fail','Đi vào khu vực nhà ga quá thấp');
}
export function flyStep(b,u={},dt=0){
  if(b.paused||b.result||!Number.isFinite(dt)||dt<=0)return;
  const count=Math.ceil(dt*90);
  for(let i=0;i<count&&!b.result;i++)integrate(b,u,dt/count);
}

export function flightInput(keys,pad){
  const axis=n=>{
    const x=pad?.axes?.[n]??0;
    return Math.abs(x)<.13?0:x;
  };
  const held=k=>Number(keys.has(k));
  const button=i=>pad?.buttons?.[i]?.value??0;
  return {
    power:clamp(held('KeyW')-held('KeyS')+button(7)-button(6),-1,1),
    bank:clamp(held('ArrowLeft')-held('ArrowRight')-axis(0),-1,1),
    pitch:clamp(held('ArrowDown')-held('ArrowUp')+axis(1),-1,1),
    yaw:clamp(held('KeyA')-held('KeyD')-axis(2),-1,1),
    brake:!!(held('Space')||button(0)>.5)
  };
}
