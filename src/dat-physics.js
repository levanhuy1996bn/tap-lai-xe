import {payloadRatio,specialistFor} from './game/special-career.js';
import {inertiaFactor,rideProfile,nearbyFeature,roadOffset} from './game/ride.js';
const SURFACES = {
  paved: { clear: .96, rain: .66, snow: .34, roughness: .008 },
  trail: { clear: .68, rain: .48, snow: .31, roughness: .032 },
  grass: { clear: .60, rain: .41, snow: .27, roughness: .052 },
};

export function datGrip(surface, weather, vehicle, car, dt = 0) {
  const ground = SURFACES[surface];
  const truck = Boolean(vehicle.commercial || vehicle.serviceBus || vehicle.licence === 'C1');
  // Surface changes take effect immediately. Wetness develops over several seconds.
  let factor = weather === 'fog' ? .88 : (ground[weather] ?? ground.clear) / ground.clear;
  // Tread loses a little extra grip in standing water at highway speed.
  if(weather==='rain'&&car?.roadWet>.7){
    const fast=Math.min(1,Math.max(0,(Math.abs(car.speed)-15)/15));
    factor*=1-.08*fast*car.roadWet;
  }
  // Use the same drying curve as the renderer after a shower.
  if(car?.roadWet>0 && weather!=='rain' && weather!=='snow'){
    factor=Math.min(factor,1-car.roadWet*(1-ground.rain/ground.clear));
  }
  if (car) {
    factor += ((car.weatherGrip ?? factor) - factor) * Math.exp(-dt / 1.6);
    car.weatherGrip = factor;
  }
  return { friction: ground.clear * factor * (truck ? .90 : 1) * (vehicle.gripFactor ?? 1) * (1-(weather==='rain' ? .0018 : .001)*(car?.condition?.tyres??0)),
    roughness: ground.roughness, truck };
}

// Exact critically damped response over one simulation step.
function spring(body, axis, target, rate, dt) {
  const key = axis + 'Velocity';
  const delta = body[axis] - target;
  const velocity = body[key] ?? 0;
  const change = (velocity + rate * delta) * dt;
  const decay = Math.exp(-rate * dt);
  body[axis] = target + (delta + change) * decay;
  body[key] = (velocity - rate * change) * decay;
}

export function updateDatBody(car, grip, previousSpeed, dt) {
  if (!(dt > 0)) return;
  const body = car.datBody ??= { pitch: 0, roll: 0, heave: 0 };
  // A single wheel strike or shift must not instantly pitch the whole chassis.
  const demand=Math.max(-7,Math.min(7,(car.speed-previousSpeed)/dt));
  const longitudinal=body.accel=demand+((body.accel??0)-demand)*Math.exp(-dt*22);
  const lateral = car.lateralAcceleration ?? 0;
  const shake = (car.vehicle.swayFactor ?? 1) * Math.min(1, Math.abs(car.speed) / 5) * grip.roughness;
  const profile=rideProfile(car.vehicle);
  const spec=specialistFor(car.vehicle.id);
  const sway = (car.vehicle.swayFactor ?? 1)*profile.sway*(spec?(.8+.2*spec.cg)*(1+.32*payloadRatio(car)):1);
  const rate = inertiaFactor(car.vehicle)*profile.rate*(car.vehicle.springRate??1)/Math.sqrt(Math.max(.5,car.vehicle.swayFactor??1));
  // Approximate load transfer from centre-of-mass height and axle spacing.
  const height=spec?spec.cg:grip.truck?1.12:car.vehicle.motor==='electric' ? .48 : profile.sway>.95 ? .69:.55;
  const transfer=height/(9.81*car.vehicle.wheelbase);
  body.frontLoad=Math.max(.18,Math.min(.86,.54-longitudinal*transfer));
  const track=2*(car.vehicle.tireOffset||.8);
  body.leftLoad=Math.max(.1,Math.min(.9,.5+lateral*height/(9.81*track)));
  // Each side follows its own strip of rough road. Rear tyres encounter
  // the same disturbance one wheelbase after the fronts.
  const bump = (x,side) => shake * (.7*Math.sin(x*1.7+side*.55)+.3*Math.sin(x*4.4+side*1.1));
  const frontAt=car.travel+car.vehicle.wheelbase;
  let fl=bump(frontAt,-1),fr=bump(frontAt,1);
  let rl=bump(car.travel,-1),rr=bump(car.travel,1);
  const feature=nearbyFeature(car);
  if(feature){
    const c=Math.cos(car.yaw),s=Math.sin(car.yaw),track=car.vehicle.tireOffset||.8;
    const sample=(side,axle)=>roadOffset(feature,car.x+c*side-s*axle,car.z-s*side-c*axle);
    fl+=sample(-track,car.vehicle.wheelbase);
    fr+=sample(track,car.vehicle.wheelbase);
    rl+=sample(-track,0);
    rr+=sample(track,0);
  }
  const rear=(rl+rr)/2,front=(fl+fr)/2;
  const crossSlope=(fr+rr-fl-rl)/(4*(car.vehicle.tireOffset||.8));
  spring(body, 'pitch', sway * (.54-body.frontLoad) * (grip.truck ? .29 : .265)
    + (front - rear) / car.vehicle.wheelbase, rate, dt);
  spring(body, 'roll', sway * (body.leftLoad-.5) * (grip.truck ? .17 : .19)
    + crossSlope, rate, dt);
  // Short compression on the loaded axle, followed by a slower rebound.
  const compression=Math.abs(body.frontLoad-.54)*(grip.truck ? .085:.06);
  const target=(front+rear)/2-compression;
  spring(body,'heave',target,rate*(target<body.heave?1.55:1.16),dt);
}

export function datGlancingMotion(previous, car, normal) {
  const dx = car.x - previous.x, dz = car.z - previous.z;
  const movement = Math.hypot(dx, dz);
  const into = dx * normal.x + dz * normal.z;
  if (!movement || into <= 0 || into > movement * .58) return null;
  const retention=.96-.46*into/movement;
  const slideX = (dx - into * normal.x) * retention, slideZ = (dz - into * normal.z) * retention;
  const distance = Math.hypot(slideX, slideZ);
  return { x: previous.x + slideX - normal.x * .002, z: previous.z + slideZ - normal.z * .002,
    yaw: previous.yaw, speed: car.speed * distance / movement,
    travel: previous.travel + Math.sign(car.speed) * distance };
}

// Keep low-speed manoeuvres direct. Relax lateral force over time at road speed.
// Limit curvature by available lateral grip. Ramp the steering rate as well as
// the final angle, so a short key press doesn't ask for full cornering force.
export function roadSteering(car,grip,input){
  const v=Math.abs(car.speed);
  const {steerLimit,wheelbase}=car.vehicle;
  const u=Math.min(1,Math.max(0,(v-4)/6));
  const blend=u*u*(3-2*u);
  const maxAngle=Math.atan(wheelbase*grip.friction*8.6/Math.max(1,v*v));
  const angle=1-blend*(1-Math.min(1,maxAngle/steerLimit));
  const axis=Number(input.right||0)-Number(input.left||0);
  const reversing=car.steer*axis<0;
  const centering=!axis || reversing || Math.abs(car.steer)>steerLimit*angle;
  const rate=centering ? 1 : Math.min(1,Math.pow(9/Math.max(v,1),1.45));
  // Ease the first part of a correction, preserving full lock at parking speeds.
  const ease=input.analogSteering||input.touchSteering||centering?1:
    1-.32*blend*Math.max(0,1-Math.abs(car.steer)/(steerLimit*angle*.45));
  const precision=input.analogSteering||input.touchSteering ? 1-.52*blend*(1-axis*axis):1;
  // Caster brings the wheel back faster at cruise, with weaker alignment on snow.
  const alignment=Math.min(1,v/20)*Math.sqrt(Math.min(1,grip.friction));
  const weight=centering?1+.32*alignment:1+blend*(rideProfile(car.vehicle).steering-1);
  // Slow turn-in without delaying release or carrying momentum through centre.
  // Keep sustained parking inputs responsive once past the first quarter turn.
  const lock=Math.min(1,Math.abs(car.steer)/(steerLimit*.25));
  const turnIn=centering?1:.8+.12*lock*(1-blend);
  return {steeringResponse:.72*rate*ease*weight*turnIn,steeringAngleScale:reversing?0:angle*precision};
}

export function cornerForce(previous, demand, limit, speed, grip, dt) {
  const blend = Math.max(0, Math.min(1, (Math.abs(speed) - 3) / 8));
  const tau = blend * (grip.truck ? .115 : .075) / Math.sqrt(grip.friction);
  const target = Math.max(-limit, Math.min(limit, demand));
  const force = tau ? target + (previous - target) * Math.exp(-dt / tau) : target;
  return Math.max(-limit, Math.min(limit, force));
}

export function roadDrag(speed, grip) {
  const rolling = Math.max(0, grip.roughness - .008) * 6;
  return rolling * Math.min(1, Math.abs(speed) / 5) + speed ** 2 * (grip.truck ? .00075 : .00048);
}

export function suspensionImpulse(car, strength, normal) {
  const body = car.datBody;
  if (!body) return;
  const side = normal ? normal.x * Math.cos(car.yaw) - normal.z * Math.sin(car.yaw) : 0;
  const impulse=strength*((car.vehicle.commercial||car.vehicle.licence==='C1') ? .72 : 1);
  body.heaveVelocity = impulse * .58;
  body.rollVelocity = side * impulse * .82;
  const forward=normal?-normal.x*Math.sin(car.yaw)-normal.z*Math.cos(car.yaw):Math.sign(car.speed);
  body.pitchVelocity=-forward*impulse*.74;
}

export function automaticSoundRpm(speed, gear, throttle, electric) {
  const velocity = gear === 'N' || gear === 'P' ? 0 : Math.abs(speed);
  if (electric) return velocity * 250;
  const ratio = velocity < 6 ? 335 : velocity < 11 ? 210 : velocity < 16 ? 151 : 114;
  return 800 + velocity * ratio + throttle * (velocity ? 680 : 2100);
}

// Track wheel centres relative to the sprung body. Sample terrain at render
// frequency, independent of the number of fixed physics ticks per frame.
export function wheelTravel(wheel,tire,car,heightAt,ground,pitch,dt){
  const c=Math.cos(car.yaw),s=Math.sin(car.yaw);
  const x=car.x+c*tire.x+s*tire.z,z=car.z-s*tire.x+c*tire.z;
  if(x!==wheel.sampleX||z!==wheel.sampleZ||wheel.terrain!==heightAt){
    wheel.sampleX=x;
    wheel.sampleZ=z;
    wheel.terrain=heightAt;
    wheel.height=heightAt(x,z);
  }
  const feature=nearbyFeature(car);
  const h=wheel.height+(feature?roadOffset(feature,x,z):0);
  const {heave,pitch:dive,roll}=car.datBody;
  const offset=h-ground-heave+tire.z*Math.sin(pitch+dive)-tire.x*Math.sin(roll);
  const target=Math.max(-.13,Math.min(.13,offset));
  wheel.offset??=target;
  spring(wheel,'offset',target,54,dt);
  return wheel.offset;
}
