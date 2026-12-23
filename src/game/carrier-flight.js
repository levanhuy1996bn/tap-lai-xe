import {Matrix4,Quaternion,Vector3} from 'three';
import {deckLab,stepDeck,shipMatrix} from './deck-lab.js';

export const runwayX=1150;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const tilt=new Quaternion(),up=new Vector3(0,1,0),axis=new Vector3(),tmp=new Vector3(),rot=new Quaternion();
export function flight(){
  const ship=deckLab();
  ship.turn=0;
  const frame=shipMatrix(ship),local=new Vector3(-380,26,-1);
  const pos=local.clone().applyMatrix4(frame);
  return {ship,frame,inv:new Matrix4(),local,pos,velocity:new Vector3(26,-1.7,0),
    relative:new Vector3(),attitude:new Quaternion(),eye:pos.clone().add(new Vector3(-25,9,0)),
    aim:pos.clone().add(new Vector3(12,2,0)),phase:'ready',assist:true,brake:false,
    turn:1,speed:21,bank:0,reason:'',deckError:0,touch:null,paused:false};
}
export function command(f,key){
  if(f.paused)return;
  if(key==='start'&&f.phase==='ready')f.phase='approach';
  if(key==='launch'&&f.phase==='parked'){
    f.phase='launch';f.brake=false;
  }
  if(key==='rotate'&&f.phase==='launch'&&f.speed>=22){
    f.phase='home';
    f.velocity.y+=4;
  }
}
function fail(f,reason){f.phase='failed';f.reason=reason}
function integrate(f,u,dt){
  const {ship,local,pos,frame,inv,velocity:v}=f;
  // Transport the previous body point with the moving deck, including angular velocity.
  const turn=Math.abs(ship.heading)>.32&&ship.heading*f.turn>0?0:f.turn;
  ship.turn+=(turn*.55-ship.turn)*(1-Math.exp(-dt*1.6));
  // Hold station during an extended pause between landing and launch.
  ship.speed=f.phase==='parked'&&ship.x>240?0:5;
  stepDeck(ship,0,0,dt);
  shipMatrix(ship,frame);
  inv.copy(frame).invert();
  const carried=tmp.copy(local).applyMatrix4(frame);
  const onDeck=['roll','parked','launch'].includes(f.phase);
  const approach=f.phase==='approach';
  const side=+u.has('right')-u.has('left'),lift=+u.has('up')-u.has('down');
  if(onDeck){
    if(f.phase==='launch')f.speed=Math.min(30,f.speed+5*dt);
    if(f.phase==='roll')f.speed=Math.max(0,f.speed-(f.brake?6:.35)*dt);
    local.x+=f.speed*dt;
    local.z+=side*Math.min(3,f.speed*.15)*dt;
    local.y=0;
    const prev=axis.copy(pos);
    pos.copy(local).applyMatrix4(frame);
    v.subVectors(pos,prev).divideScalar(dt);
    f.relative.set(f.speed,0,side*Math.min(3,f.speed*.15));
    f.deckError=Math.max(f.deckError,tmp.copy(pos).applyMatrix4(inv).distanceTo(local));
    if(local.x>91||Math.abs(local.z+1)>4)fail(f,'Ra ngoài hành lang boong');
    else if(f.phase==='roll'&&!f.speed){
      if(local.x>30)fail(f,'Phanh muộn, thiếu đà cất cánh');
      else f.phase='parked';
    }
  }else if(f.phase==='runway'){
    f.speed=Math.max(0,f.speed-(f.brake?4:.25)*dt);
    v.set(f.speed,0,0);
    pos.x+=f.speed*dt;
    if(pos.x>runwayX+232)fail(f,'Vượt cuối đường băng');
    else if(!f.speed)f.phase='done';
  }else{
    const follow=1-Math.exp(-dt*3.6);
    if(approach){
      const glide=Math.max(0,(-local.x-58)*.08);
      const sink=f.assist?clamp((glide-local.y)*.85-1.68,-4,3):-1.68;
      const lateral=f.assist?clamp((-1-local.z)*.9,-5,5):0;
      const desired=axis.set(21,sink+lift*3,lateral+side*6);
      desired.applyQuaternion(rot.setFromRotationMatrix(frame));
      desired.add(carried.sub(pos).divideScalar(dt));
      v.lerp(desired,follow);
    }else{
      const dx=runwayX-140-pos.x;
      const height=clamp(dx*.09,0,42);
      const climb=clamp((height-pos.y)*.65-(height<42?2.34:0),-5,5);
      v.lerp(axis.set(26,(f.assist?climb:0)+lift*4,(f.assist?clamp(-pos.z*.45,-8,8):0)+side*7),follow);
    }
    pos.addScaledVector(v,dt);
    axis.copy(local);
    local.copy(pos).applyMatrix4(inv);
    f.relative.subVectors(local,axis).divideScalar(dt);
    f.speed=approach?f.relative.x:v.x;
    if(approach){
      if(local.y<=0){
        f.touch={x:local.x,z:local.z,sink:f.relative.y};
        if(local.x< -90||local.x> -20)fail(f,'Chạm ngoài vùng đáp vàng');
        else if(Math.abs(local.z+1)>4||Math.abs(f.relative.z)>3)fail(f,'Lệch tim boong');
        else if(f.relative.y< -3.3||Math.abs(f.bank)>.23)fail(f,'Tiếp đất quá mạnh hoặc cánh chưa cân bằng');
        else {f.phase='roll';local.y=0;pos.copy(local).applyMatrix4(frame)}
      }else if(local.x> -20)fail(f,'Bay quá vùng đáp');
    }else if(pos.y<=.11){
      if(Math.abs(pos.x-runwayX)>232||Math.abs(pos.z)>10)fail(f,'Chạm ngoài đường băng Hải Minh');
      else if(v.y< -3.5||Math.abs(v.z)>3||Math.abs(f.bank)>.23)fail(f,'Chạm đường băng quá mạnh hoặc lệch hướng');
      else {pos.y=.11;f.phase='runway'}
    }else if(pos.x>runwayX+232)fail(f,'Bay quá sân bay Hải Minh');
  }

  f.bank+=((onDeck?0:side*.35)-f.bank)*(1-Math.exp(-dt*4));
  const attached=onDeck||approach;
  if(attached)rot.setFromRotationMatrix(frame);
  else rot.setFromAxisAngle(up,f.phase==='home'?Math.atan2(-v.z,v.x):0);
  if(!onDeck&&['approach','home'].includes(f.phase)){
    rot.multiply(tilt.setFromAxisAngle(axis.set(0,0,1),clamp(v.y/26,-.1,.2)));
    rot.multiply(tilt.setFromAxisAngle(axis.set(1,0,0),f.bank));
  }
  if(onDeck)f.attitude.copy(rot);
  else f.attitude.slerp(rot,1-Math.exp(-dt*10));
  // Follow heading without inheriting deck roll. Damping is independent of render rate.
  const yaw=attached?ship.heading:f.phase==='home'?Math.atan2(-v.z,v.x):0;
  f.eye.lerp(tmp.set(-25,9,0).applyAxisAngle(up,yaw).add(pos),1-Math.exp(-dt*6));
  f.aim.lerp(tmp.set(12,2,0).applyAxisAngle(up,yaw).add(pos),1-Math.exp(-dt*6));
}
export function stepFlight(f,keys,dt){
  if(f.paused||!Number.isFinite(dt)||dt<=0)return;
  const count=Math.ceil(dt*120);
  for(let i=0;i<count;i++){
    if(['ready','failed','done'].includes(f.phase))return;
    integrate(f,keys,dt/count);
  }
}
