import {savedCycleView} from './camera-views.js';
import {drift} from './storm.js';
import {DAT_BICYCLES,DAT_MOTORCYCLES} from '../dat-vehicle-types.js';
import {rectangleFootprint, worldPoint, moveTowards} from '../driving.js';
import {clearForPlayer,outfits} from './on-foot.js';

export const bicycles = [
  {...DAT_BICYCLES[0],label:'Xe đạp cũ',mass:91,power:185,drag:.36,rolling:.012,gear:2.05},
  {...DAT_BICYCLES[1],label:'Xe đạp thể thao',mass:82,power:245,drag:.225,rolling:.007,gear:2.78},
];

// Gameplay parameters in kg (with rider), W, m/s and metres per charge/tank.
export const poweredBikes=[
  {...DAT_BICYCLES[3],motor:'electric',mass:105,power:850,limit:9,range:12000,drag:.41,rolling:.014},
  {...DAT_MOTORCYCLES[0],motor:'petrol',mass:168,power:5400,limit:23,range:26000,drag:.46,rolling:.016,ratios:[7,12,17,23]},
  {...DAT_MOTORCYCLES[1],motor:'petrol',mass:182,power:6500,limit:24,range:22000,drag:.49,rolling:.016},
];
export const twoWheelers=[...bicycles,...poweredBikes];
export function bikeControl(b,key){
  if(!b?.vehicle.motor)return false;
  if(key==='KeyL')b.lights=!b.lights;
  else if(key==='KeyZ'||key==='KeyX'){
    const side=key==='KeyZ'?-1:1;
    b.signal=b.signal===side?0:side;
  }else if(b.vehicle.ratios && (key==='KeyC'||key==='KeyV')){
    b.gear=Math.max(1,Math.min(4,b.gear+(key==='KeyV'?1:-1)));
  }else return false;
  return true;
}

export function bikeBox(p,model,side) {
  const center=worldPoint(p,side*.28,0);
  return rectangleFootprint(center.x,center.z,-p.yaw-Math.PI/2,
    model.body.rear-model.body.front,model.body.halfWidth*2+(side ? .59 : 0));
}

function fits(route,car,p,box){
  if(!clearForPlayer(route,car,p,false,box))return false;
  for(const z of [-box.halfLength,box.halfLength]){
    const tip=worldPoint(p,0,z);
    const b=route.bounds;
    if(tip.x<b.left||tip.x>b.right||tip.z<b.top||tip.z>b.bottom||
      (route.inBay?.(tip)&&!route.pavement(tip)))return false;
  }
  return true;
}

export function borrowBike(route,car,model) {
  const p=car.onFoot;
  if(!p||p.bike||!model)return false;
  const box=bikeBox(p,model,0);
  if(!fits(route,car,p,box)){
    car.notice='Hãy đi ra chỗ rộng hơn để lấy xe đạp.';
    return false;
  }
  p.bike={view:savedCycleView(model),pitch:0,vehicle:model,outfit:p.outfit,shirt:outfits[p.outfit][1],speed:0,steer:0,lean:0,travel:0,frontTravel:0,push:0,pushPhase:0,metres:0,crank:0,side:0,
    energy:car.careerCycle?car.energy:100,gear:1,lights:false,signal:0,load:0,braking:false,
    stamina:car.cyclingStamina??100,cruising:5,grade:0,held:true,look:0};
  p.footprint=box;
  p.moving=false;
  car.notice='';
  return true;
}

export function changeBikeMode(route,car,release=false) {
  const p=car.onFoot,b=p?.bike;
  if(!b)return false;
  if(Math.abs(b.speed)>.08){
    car.notice='Dừng hẳn xe đạp trước khi chuyển chế độ.';
    return false;
  }
  if(b.passenger){car.notice='Trả khách trước khi dắt xe.';return false;}
  if(release){
    car.cyclingStamina=b.stamina;
    p.bike=null;
    p.footprint=rectangleFootprint(p.x,p.z,0,.56,.56);
  }else{
    const side=(b.side?[0]:[-1,1]).find(s=>fits(route,car,p,bikeBox(p,b.vehicle,s)));
    if(side===undefined){car.notice='Giữ ↓ để lùi bằng chân rồi thử dắt xe.';return false;}
    Object.assign(b,{side,push:0,speed:0,steer:0,lean:0,held:true,look:0,pitch:0,dragging:false});
    p.footprint=bikeBox(p,b.vehicle,side);
  }
  p.facing=p.yaw;
  p.moving=false;
  car.notice='';
  return true;
}

// SI units. Sample the axle heights and integrate longitudinal forces at the
// same fixed timestep as the driving simulation. The freewheel decouples cadence.
export function cycle(route,car,input,dt) {
  const p=car.onFoot,b=p.bike,v=b.vehicle;
  const front=worldPoint(p,0,-v.wheelbase/2), rear=worldPoint(p,0,v.wheelbase/2);
  const slope=(route.heightAt(front.x,front.z)-route.heightAt(rear.x,rear.z))/v.wheelbase;
  b.grade=Math.atan(slope);
  const turn=Number(input.left||0)-Number(input.right||0);
  const back=!!input.brake, both=!!input.bothBrakes, fore=!!input.frontBrake;
  const bicycle=v.kind==='bicycle';
  const down=!b.side&&input.pushBack;
  const push=down&&!input.throttle&&!back&&!fore&&!both&&b.speed<=.08;
  b.push=moveTowards(b.push,push?1:0,dt*5);
  b.braking=both||fore||back||!!(down&&!push);
  const pedal=(!v.motor||b.energy>0)&&!!input.throttle&&!b.braking&&b.speed>=0;
  const boost=!v.motor&&pedal&&input.sprint&&b.stamina>8;
  const wet=['rain','snow'].includes(input.weather);
  let yaw=p.yaw;
  if(b.side){
    b.speed=both||fore?0:back?-.78:input.throttle?1.28:0;
    yaw+=turn*1.7*dt;
    b.stamina=Math.min(100,b.stamina+dt*3);
  }else{
    const speed=b.speed;
    const grip=wet ? .68 : 1;
    if(push||b.speed<0){
      b.held=true;
      const pace=(bicycle ? .85:.62)*v.mass/(v.mass+b.load);
      b.speed=moveTowards(Math.min(0,b.speed),push&&b.push>=.99?-pace:0,dt*(push?2.2:5));
    }else{
      const mass=v.mass+b.load;
      const braking=v.mass/mass*((fore||both||down?3.7:0)+(back||both||down?2.1:0))*grip;
      const limitSpeed=v.ratios?.[b.gear-1]??v.limit;
      const torque=v.ratios?1/(1+.47*(b.gear-1)):1;
      const power=v.motor?v.power*Math.max(0,Math.min(1,(limitSpeed-speed)/1.5)):
        v.power*(boost?1.68:1)*(.42+.58*Math.min(1,b.stamina/35));
      const drive=pedal?power*Math.min(1,Number(input.throttle)):0;
      const resistance=v.drag*speed*speed + mass*9.81*(v.rolling*Math.cos(b.grade)+Math.sin(b.grade));
      const accel=Math.min((v.motor?3.9*torque*grip:boost?3:2)*v.mass/mass,drive/mass/Math.max(1.1,speed))-resistance/mass-braking;
      if(pedal)b.held=false;
      b.speed=b.held?0:Math.min(v.motor?v.limit+3:18,Math.max(0,speed+accel*dt));
      if(braking && b.speed<.08){b.held=true;b.speed=0;}
      const effort=(boost?6.5:1.05)+Math.max(0,slope)*35;
      if(!v.motor)b.stamina=Math.max(0,Math.min(100,b.stamina+dt*(pedal?-effort:3.6)));
    }
    const limit=Math.atan(v.wheelbase*4.7*grip/Math.max(8,b.speed**2));
    const quick=b.speed>7;
    const opposite=(quick||bicycle)&&b.steer*turn<0;
    const response=quick?Math.min(2.25,limit*(!turn||opposite?9:3.8)):2.25;
    const previous=b.steer;
    const rate=bicycle&&turn&&!opposite?Math.min(response,limit*2.8):response;
    b.steer=moveTowards(previous,opposite?0:turn*limit,dt*rate);
    const omega=b.speed*Math.tan(bicycle?(previous+b.steer)/2:b.steer)/v.wheelbase;
    yaw+=omega*dt;
    b.lean=moveTowards(b.lean,b.speed<0?0:Math.atan(b.speed*omega/9.81),dt*(bicycle?1.25:1.9));
  }
  b.look+=dt*2*(Number(!!input.lookLeft)-Number(!!input.lookRight));
  b.look=Math.atan2(Math.sin(b.look),Math.cos(b.look));
  b.turning=!!(input.lookLeft||input.lookRight);
  let step=b.speed*dt;
  if(!step && yaw===p.yaw){p.moving=false;return;}
  // Roll the rear contact patch along the frame, then recover the centre.
  const axle=bicycle&&!b.side?rear:p;
  const rolled=worldPoint({...axle,yaw:(p.yaw+yaw)/2},0,-step);
  let next={...(axle===rear?worldPoint({...rolled,yaw},0,-v.wheelbase/2):rolled),yaw};
  drift(next,car.crosswind,dt);
  let box=bikeBox(next,v,b.side);
  let clear=fits(route,car,next,box);
  // A glancing contact should not pin a bicycle to the end of a fence.
  // Keep the old heading and allow only a small lateral deflection away
  // from the requested turn. A head-on obstruction still blocks both paths.
  let gliding=false;
  if(!clear&&bicycle&&!b.side&&step>0&&turn&&yaw!==p.yaw){
    const crawl=Math.min(step,1.6*dt);
    for(const offset of [0,Math.sign(turn)*.09]){
      const candidate={...worldPoint(p,crawl*offset,-crawl),yaw:p.yaw};
      const footprint=bikeBox(candidate,v,0);
      if(!fits(route,car,candidate,footprint))continue;
      next=candidate;
      box=footprint;
      step=crawl;
      b.speed=step/dt;
      b.lean=moveTowards(b.lean,0,dt*2);
      clear=true;
      gliding=true;
      break;
    }
  }
  // A turned front end can swing into a rail even with room directly behind.
  if(!clear && step<0 && yaw!==p.yaw){
    next={...worldPoint(p,0,-step),yaw:p.yaw};
    box=bikeBox(next,v,b.side);
    clear=fits(route,car,next,box);
    if(clear)b.steer=moveTowards(b.steer,0,dt*4);
  }
  if(!clear){
    b.speed=0;b.held=true;b.lean=0;p.moving=false;
    car.notice=step<0?'Phía sau bị chắn.':b.side?'Lối đi bị chắn. Giữ ↓ để dắt lùi.':'Giữ ↓ để lùi bằng chân.';
    return;
  }
  Object.assign(p,next,{footprint:box,facing:yaw,moving:!!step,running:false});
  p.stride=(p.stride??0)+step*5.3;
  b.frontTravel+=step/Math.cos(b.steer);
  if(step<0&&!b.side)b.pushPhase-=step*8;
  b.travel+=step;
  b.metres+=Math.abs(step);
  if(v.motor && !b.side && step>0){
    const consumption=Math.abs(step)*100/v.range*(1+b.load/v.mass+Math.max(0,slope)*5)*(pedal?1:.08);
    b.energy=Math.max(0,b.energy-consumption);
    if(car.careerCycle)car.energy=b.energy;
  }
  if(!v.motor&&pedal&&!b.side)b.crank+=Math.min(11,Math.abs(b.speed)/(v.wheelRadius*v.gear))*dt;
  car.notice=gliding?(turn<0?'Vướng bên phải · Đang đi chậm':'Vướng bên trái · Đang đi chậm'):'';
}

// The loan leaves the player's own vehicle at the beginning of the ride.
export function startBike(run,model,outfit,saved) {
  const {car,route}=run;
  const spots=[];
  if(saved)spots.push({x:saved.x,z:saved.z,yaw:saved.yaw});
  for(const side of [1,-1]){
    for(const z of [-1,1,-3]){
      spots.push({...worldPoint(car,side*(car.vehicle.body.halfWidth+.85),z),yaw:car.yaw});
    }
  }
  for(const spot of spots){
    car.onFoot={...spot,outfit,facing:spot.yaw,moving:false,distance:0};
    if(borrowBike(route,car,model)){
      if(saved){
        if(model.motor && !car.careerCycle && Number.isFinite(saved.energy))car.onFoot.bike.energy=Math.max(0,Math.min(100,saved.energy));
        car.onFoot.bike.stamina=saved.stamina;
        car.onFoot.bike.travel=saved.travel;
        car.onFoot.bike.frontTravel=saved.frontTravel??saved.travel;
        car.onFoot.bike.metres=saved.metres??Math.abs(saved.travel);
        if(saved.pushing)changeBikeMode(route,car);
      }
      return true;
    }
  }
  car.onFoot=null;
  car.notice='Chưa đủ chỗ lấy xe đạp. Xuống xe và chọn chỗ rộng để mượn xe.';
  return false;
}

export const courierBike={...poweredBikes[2],id:'pro-courier',special:'courier',label:'Xe máy giao hàng',
  body:{...poweredBikes[2].body,rear:.57},paint:'#de3f2e',mass:198,limit:22};
export const explorationBikes=[...twoWheelers,courierBike];
