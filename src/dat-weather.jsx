import {tuning} from './game/scene-tuning.js';
import {west,east,tunnelZ} from './game/hai-van.js';
import {SnowTracks} from './snow-tracks.jsx';
import {snowDepth} from './snow-cover.js';
import {beneathCanopy,sheltered} from './game/climate.js';
import {direction} from './tree-wind.js';
import {airAt} from './game/landscape.js';
import {adaptLight,configureRoadRenderer} from './game/scene-light.js';
import {snowPark} from './game/winter.js';
import CityLights from './city-lights.jsx';
import {regionalLight,visibilityDensity,climateAt} from './game/regional-light.js';
import {StreetLights} from './street-lights.jsx';
import {streetGrid} from './game/street-lights.js';
import {datRoadWidth} from './dat.js';
import {stormAt,rainStrength,sprayPower} from './game/storm.js';
import {breeze,gust} from './dat-art.jsx';
import {filmLevels} from './drive-film.js';
import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { DAT_WEATHER, datHour, streetLightLevel } from './dat-clock.js';
import { datRandom } from './dat-geometry.js';

const coolSky=new THREE.Color('#aebffc'),coolGround=new THREE.Color('#76698f');
const dusk=new THREE.Color('#ffb387');
const LIGHT = [
  [0, '#16204a', '#29375a', '#b2c5fa', .66, .15],
  [5, '#152339', '#1b2a37', '#a0b4ec', .70, .2],
  [6.6, '#f0b7a1', '#c4b9ab', '#ffc18a', 1.38, 1.25],
  [9, '#388ee8', '#cdf1ff', '#fff0d8', 1.98, 1.8],
  [13, '#197dd5', '#bfeafa', '#fff4dc', 2.06, 1.92],
  [16.2, '#669bdf', '#ffdec9', '#fff0cc', 1.85, 1.65],
  [18.1, '#c38ab2', '#c1988b', '#ff9858', 1.24, 1.48],
  [19.6, '#1d304c', '#233249', '#9dbeff', .77, .32],
  [24, '#16204a', '#29375a', '#b2c5fa', .66, .15],
].map(([hour, sky, fog, sun, ambient, intensity]) => ({
  hour, sky: new THREE.Color(sky), fog: new THREE.Color(fog), sun: new THREE.Color(sun), ambient, intensity,
}));
const CLOUD = new THREE.Color('#8d9da9');
const BLIZZARD = new THREE.Color('#c7d4de');
const NIGHT_PRECIPITATION = new THREE.Color('#536478');

// One reusable point cloud for both rear tyres, driven by simulation time.
function TyreSpray({session,route,snow,rain}) {
  const spray = useRef();
  const vertices = useMemo(()=>new Float32Array(96*3),[]);
  const drops = useMemo(()=>{
    const random=datRandom('tyre-spray');
    return Array.from({length:96},()=>({phase:random(), speed:2.4+random(), width:random(), height:random()}));
  },[]);
  useFrame(()=>{
    const car=session.current, mesh=spray.current;
    const bike=car.onFoot?.bike,actor=car.onFoot??car;
    const speed=bike?.speed??car.speed;
    const depth=car.waterDepth??0;
    const intensity=depth?Math.min(1,sprayPower(speed,depth)):Math.min(1,(Math.abs(speed)-2)/14);
    mesh.visible=Math.abs(speed)>1&&intensity>0 && (depth>0||(rain||snow)&& (!!bike || snow || car.roadSurface==='paved'));
    if(!mesh.visible)return;
    mesh.position.set(actor.x,route.heightAt(actor.x,actor.z),actor.z);
    mesh.rotation.y=actor.yaw;
    mesh.material.opacity=intensity*(snow ? .65 : .42);
    for(let i=0;i<96;i++){
      const drop=drops[i];
      const age=(car.datClock*drop.speed+drop.phase)%1;
      vertices[i*3]=(i%2?1:-1)*((bike?.vehicle.body.halfWidth*.18||car.vehicle.tireOffset)+age*drop.width*(.55+depth*4));
      vertices[i*3+1]=depth+.055+age*(1-age)*drop.height*(2.3+depth*5)*intensity;
      vertices[i*3+2]=Math.sign(speed)*((bike?.vehicle.wheelbase*.5||.14)+age*(.5+2.7*intensity));
    }
    mesh.geometry.attributes.position.needsUpdate=true;
  });
  return <points ref={spray} frustumCulled={false}>
    <bufferGeometry><bufferAttribute attach="attributes-position" args={[vertices,3]}/></bufferGeometry>
    <pointsMaterial size={snow ? .084 : .05} color={snow?'#ffffff':'#bedff0'} transparent depthWrite={false}/>
  </points>;
}

function softFlakes(shader){
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    diffuseColor.a*=1.-smoothstep(.14,.5,length(gl_PointCoord-.5));
    #include <opaque_fragment>
  `);
}
function DatPrecipitation({ weather, session, route,count,local=false,reduced=false }) {
  const roofs=useMemo(()=>route.places?.filter(p=>p.kind==='energy')??[],[route]);
  const snow = weather === 'snow';
  const drops = useMemo(() => {
    const random = datRandom('dat-air');
    return Array.from({ length: snow ? Math.min(1600,count*2) : count }, () => ({
      x: (random() - .5) * 60, z: (random() - .5) * 60,
      y: random() * 18, speed: snow ? 1.05 + random() * 1.8 : 12 + random() * 11, phase: random() * 6.28,
    }));
  }, [snow,count]);
  const drift=useRef([0,0,0]);
  const buffer = useMemo(() => new Float32Array(drops.length * (snow ? 3 : 6)), [drops, snow]);
  const mesh = useRef(null);
  useFrame(() => {
    if (!mesh.current) return;
    const car = session.current;
    const actor=car.onFoot??car;
    const distance=local?Math.max(Math.abs(actor.x-snowPark.x),Math.abs(actor.z-snowPark.z)-26):0;
    const climate=car.climate;
    const density=(climate?.particles??100)/100;
    mesh.current.visible=density>0&&!sheltered(car,actor)&&distance<64;
    if(!mesh.current.visible)return;
    mesh.current.position.set(actor.x, route.heightAt(actor.x,actor.z)+(actor.ride?.height??0),actor.z);
    const speed=car.onFoot?.bike?.speed??car.speed;
    const t = car.datClock*(snow&&reduced?.38:1);
    const amount=local||!climate?.auto?1:climate.strength;
    if(snow){
      mesh.current.material.opacity=.86*Math.min(1,(64-distance)/16)*amount;
      mesh.current.geometry.setDrawRange(0,Math.round(drops.length*density));
    }
    const wind=airAt(t,actor.x,actor.z,Math.max(car.roadWet??0,climate?.gust??0));
    const delta=Math.min(.1,Math.max(0,t-drift.current[2]))*(snow?.34:1);
    drift.current[0]+=wind.x*delta;drift.current[1]+=wind.z*delta;drift.current[2]=t;
    const shower=snow?0:rainStrength(t);
    if(!snow){
      mesh.current.material.opacity=(.35+.38*shower)*amount;
      mesh.current.geometry.setDrawRange(0,2*Math.round(drops.length*density*(.45+.55*shower)));
    }
    const dx=actor.x-drift.current[0],dz=actor.z-drift.current[1];
    const portal=route.haiVan&&Math.abs(actor.z-tunnelZ)<42&&actor.x>west-32&&actor.x<east+32;
    const roof=roofs.find(p=>Math.abs(p.x-actor.x)<44&&Math.abs(p.z-actor.z)<44);
    const sin=Math.sin(actor.yaw),cos=Math.cos(actor.yaw);
    // The active prefix varies with intensity. Hidden drops have no state to advance.
    const active=Math.min(drops.length,mesh.current.geometry.drawRange.count/(snow?1:2));
    const trailX=sin*speed*.02-wind.x*.023,trailZ=cos*speed*.02-wind.z*.023;
    for(let index=0;index<active;index++){
      const drop=drops[index];
      const i = index * (snow ? 3 : 6);

      const x = (drop.x-Math.floor((drop.x-dx+30)/60)*60-dx) + (snow ? Math.sin(t * .67 + drop.phase) * 1.45 : 0);
      const y = ((drop.y - t * drop.speed) % 18 + 18) % 18;
      const z = drop.z-Math.floor((drop.z-dz+30)/60)*60-dz;
      buffer[i] = x;
      const cabin=!car.onFoot&&Math.abs(x*cos-z*sin)<1.25&&Math.abs(x*sin+z*cos)<2.8&&y<2.2;
      const underTunnel=portal&&actor.x+x>west&&actor.x+x<east&&Math.abs(actor.z+z-tunnelZ)<10;
      const hidden=cabin||underTunnel||(roof&&y<6.8&&beneathCanopy(roof,x+actor.x,z+actor.z));
      buffer[i + 1] = hidden?-50:y;
      buffer[i + 2] = z;
      if (!snow) {
        buffer[i + 3] = x+trailX;
        buffer[i + 4] = hidden?-50:y + (.016+.018*shower)*drop.speed;
        buffer[i + 5] = z+trailZ;
      }
    }
    const positions=mesh.current.geometry.attributes.position;
    positions.clearUpdateRanges();
    if(active)positions.addUpdateRange(0,active*(snow?3:6));
    positions.needsUpdate=active>0;
  });
  const vertices = <bufferGeometry><bufferAttribute attach="attributes-position" args={[buffer, 3]} /></bufferGeometry>;
  return snow
    ? <points name="local-snow" ref={mesh} frustumCulled={false}>{vertices}<pointsMaterial color="#f2f9ff" size={.105} onBeforeCompile={softFlakes} transparent opacity={.83} depthWrite={false} /></points>
    : <lineSegments name="local-rain" ref={mesh} frustumCulled={false}>{vertices}<lineBasicMaterial color="#adcbdd" transparent opacity={.6} depthWrite={false} /></lineSegments>;
}

// Camera-relative sky keeps the horizon fixed in the main view and mirrors.
const skyVertex = `
  varying vec3 ray;
  void main() {
    ray = position;
    gl_Position = (projectionMatrix * vec4(mat3(viewMatrix) * position, 1.)).xyww;
  }
`;
const skyFragment = `
  varying vec3 ray;
  uniform vec3 zenith, horizon;
  uniform float mountains,cloudiness,haze;
  uniform float drift, lightLevel, sunAngle, clarity,film;
  float hash(vec2 p) {
    vec3 a = fract(p.xyx * vec3(.1031,.1030,.0973));
    a += dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }
  float noise2d(vec2 p) {
    vec2 i=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
               mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
  }
  void main() {
    vec3 d=normalize(ray);
    vec3 color=mix(horizon,zenith,smoothstep(0.,.31,d.y));
    float night=1.-smoothstep(-.4,.025,sin(sunAngle));
    float blue=clarity*lightLevel*smoothstep(.01,.32,d.y);
    color=mix(color,vec3(.12,.365,.79),.53*blue);
    vec3 moon=normalize(vec3(-cos(sunAngle),-sin(sunAngle)*.48,.42));
    float moonDot=max(0.,dot(d,moon));
    if(night>.001 && d.y>0.){
      vec2 grid=d.xz/(d.y+1.)*190.;
      float star=step(.994,hash(floor(grid)))*(1.-smoothstep(.025,.19,length(fract(grid)-.5)));
      color+=night*clarity*smoothstep(.01,.17,d.y)*(vec3(.7,.8,1.)*star+
        vec3(.24,.36,.67)*pow(moonDot,95.)+vec3(.95,.97,1.)*smoothstep(.9985,.9988,moonDot));
    }
    float transmission=1.;
    vec3 sunDir = normalize(vec3(cos(sunAngle),sin(sunAngle),-.27));
    float facing = max(0., dot(d,sunDir));
    float air=exp(-max(0.,d.y)*7.)*haze;
    color=mix(color,horizon,air*.64);
    color+=vec3(1.,.78,.52)*air*pow(facing,8.)*clarity*(1.-night)*.37;
    if(d.y>.015) {
      vec2 uv=1.65*d.xz/(d.y+.09)+vec2(drift,0.);
      float n=.65*noise2d(uv)+.25*noise2d(uv*2.7)+.1*noise2d(uv*6.);
      if(film>.5){
        vec2 curl=uv*1.9+vec2(-drift*.6,drift*.35);
        n+=.12*(noise2d(curl)-.5)+.055*(noise2d(uv*10.+drift)-.5);
      }
      n+=.16*(1.-clarity)+cloudiness;
      float cover=smoothstep(.445,.645,n)*smoothstep(.015,.11,d.y);
      transmission=1.-.86*cover;
      float sunset=clarity*(1.-smoothstep(.05,.5,abs(sin(sunAngle))));
      vec3 underside=mix(horizon*vec3(.68,.79,.96),vec3(.58,.32,.46),sunset);
      vec3 sunlight=mix(vec3(1.,.98,.93),mix(vec3(1.,.43,.19),vec3(1.,.71,.52),step(0.,cos(sunAngle))),sunset);
      float bulge=smoothstep(.49,.76,n);
      float litEdge=0.;
      if(film>.5){
        float towardSun=noise2d(uv+sunDir.xz*.17);
        litEdge=clamp((noise2d(uv)-towardSun)*3.8,0.,1.);
        underside*=.83+.17*noise2d(uv*4.2);
      }
      vec3 cloud=mix(underside,sunlight,bulge*.87);
      cloud+=sunlight*litEdge*(.18+.72*pow(facing,5.))*clarity;
      cloud=mix(cloud,horizon*vec3(.46,.54,.66),(1.-clarity)*.81);

      float rim=smoothstep(.515,.545,n)*(1.-smoothstep(.545,.56,n));
      color+=sunlight*rim*.06*lightLevel*smoothstep(.02,.13,d.y);
      color=mix(color,cloud,cover*min(1.,lightLevel+.44*(1.-clarity)*(1.-night)));
    }
    color=mix(color,horizon*vec3(.55,.63,.83),night*(1.-transmission)*.58);
    float dusk = 1.-smoothstep(.05,.55,abs(sunDir.y));
    float glow = transmission * clarity * smoothstep(-.18,.04,sunDir.y);
    float dawn=step(0.,sunDir.x);
    vec3 amber=mix(vec3(1.,.235,.05),vec3(1.,.52,.25),dawn);
    float band=1.-smoothstep(.015,.32,abs(d.y-.055));
    color=mix(color,vec3(.32,.19,.44),dusk*clarity*band*(1.-facing)*.29);
    color+=amber*glow*dusk*(.62*pow(facing,6.)+.28*band*facing);
    color+=vec3(1.,.77,.49)*glow*dusk*pow(facing,195.)*.52;
    color = mix(color, vec3(1.,.86,.54),glow*smoothstep(.9986,.999,facing));
    if(film>.5){
      float veil=noise2d(d.xz/(max(d.y,0.)+.17)*2.6-vec2(drift*.42,0.));
      color=mix(color,horizon*.7,smoothstep(.46,.82,veil)*smoothstep(.02,.24,d.y)*(1.-night)*.24);
      color+=glow*vec3(1.,.67,.32)*(pow(facing,48.)*.48+pow(facing,670.)*3.2);
      color=mix(color,vec3(1.,.36,.145),.32*dusk*glow*exp(-abs(d.y)*6.));
    }
    if(mountains>0. && d.y<.38){
      for(int i=0;i<3;i++){
        float layer=float(i);
        vec2 dir=normalize(d.xz+vec2(.00001))*(7.+layer*3.);
        float ridge=.09-.066*layer+noise2d(dir)*.21+noise2d(dir*3.)*.046;
        float mask=1.-smoothstep(ridge-.004,ridge,d.y);
        color=mix(color,horizon*vec3(.46,.62,.65),mountains*mask*(.22+layer*.12)*smoothstep(-.22,ridge,d.y));
      }
    }
    // Match distant fog below the horizon, including the valley under the pass.
    color=mix(color,horizon,1.-smoothstep(-.17,.012,d.y));
    gl_FragColor=vec4(color,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function DatEnvironment({ reducedMotion,weather, session, route,quality,finish,lights,inputs }) {
  const renderer=useThree(state=>state.gl);
  const adaptation=useRef({});
  useLayoutEffect(()=>configureRoadRenderer(renderer),[renderer]);
  const {rain,shadow}=route.exploration?filmLevels[quality]:{rain:680,shadow:1024};
  const fronts=useMemo(()=>route.objects.filter(o=>o.kind==='building' && o.city),[route]);
  const prefersReduced = useMemo(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches,[]);
  const reduced=reducedMotion||prefersReduced;
  const sky = useRef(null);
  const initialSky = useMemo(() => ({
    zenith: { value: new THREE.Color() }, horizon: { value: new THREE.Color() },
    cloudiness:{value:0},haze:{value:0},mountains:{value:0},film:{value:0},sunAngle:{value:0}, clarity:{value:1}, drift: { value: 0 }, lightLevel: { value: 0 },
  }), []);
  const regionTint=useMemo(()=>new THREE.Color(),[]);
  const regionTarget=useMemo(()=>new THREE.Color(),[]);
  const fog = useRef(null);
  const ambient = useRef(null);
  const sun = useRef(null);
  const [lightAxis,right,up]=useMemo(()=>[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()],[]);
  const sunFocus = useMemo(()=>new THREE.Object3D(),[]);
  const beam = useRef(null);
  const target = useMemo(() => new THREE.Object3D(), []);
  const lampSlots = useRef([]);
  useFrame((_,dt)=>{
    const atmosphere = sky.current.uniforms;
    if(session.current.photo||sky.current.userData.photo){
      atmosphere.clarity.value=1-DAT_WEATHER[weather].mist;
      sky.current.userData.photo=!!session.current.photo;
    }else{
      const c=session.current.climate;
      const mist=c?.auto?Math.max(c.fog*DAT_WEATHER.fog.mist,c.strength*DAT_WEATHER[weather].mist):DAT_WEATHER[weather].mist;
      atmosphere.clarity.value=THREE.MathUtils.damp(atmosphere.clarity.value,1-mist,.7,dt);
    }
  });
  const grid=useMemo(()=>streetGrid(route,datRoadWidth),[route]);
  useFrame((_,dt) => {
    if (!fog.current || !sun.current || !beam.current) return;
    const car = session.current;
    const actor=car.onFoot??car;
    breeze.value=reduced?0:car.datClock*1.46;
    const hour = datHour(car);
    const next = LIGHT.findIndex(light => hour < light.hour);
    const a = LIGHT[next - 1];
    const b = LIGHT[next];
    const t = (hour - a.hour) / (b.hour - a.hour);
    const atmosphere = sky.current.uniforms;
    const climate=car.photo?null:car.climate;
    snowDepth.value=climate?.cover??(weather==='snow'?1:0);
    const shower=weather==='rain'?(climate?.auto?climate.strength:rainStrength(car.datClock)):0;
    const mist = Math.min(.95,1 - atmosphere.clarity.value+Math.max(0,shower-.65)*.38);
    const elevation=route.pass?route.heightAt(actor.x,actor.z):0;
    const region=route.exploration&&route.sectors?climateAt(route,actor):null;
    const air=region?regionalLight(region,hour,actor.x,actor.z,elevation):null;
    const blend=car.photo||!sky.current.userData.ready?1:1-Math.exp(-dt*.85);
    sky.current.userData.ready=true;
    atmosphere.cloudiness.value=THREE.MathUtils.lerp(atmosphere.cloudiness.value,(air?.cloud??0)+.64*(climate?.clouds??0),blend);
    atmosphere.haze.value=THREE.MathUtils.lerp(atmosphere.haze.value,air?.haze??0,blend);
    regionTint.lerp(regionTarget.set(air?.tint??0xffffff),blend);
    const flash=weather==='rain'&&!reduced&&!climate?.noFlash&&climate?.storm!==false?stormAt(car.datClock).flash:0;
    const flow=airAt(car.datClock,actor.x,actor.z,Math.max(car.roadWet??0,climate?.gust??0));
    direction.value[0]=flow.dx;direction.value[1]=flow.dz;
    gust.value=reduced?0:flow.speed*.32;
    const angle = (hour-6)*Math.PI/12;
    const foothills=route.seed==='vdo3'&&finish?
      .68*THREE.MathUtils.smoothstep(-actor.x,215,595)*(1-THREE.MathUtils.smoothstep(Math.abs(actor.z-180),260,610)):0;
    atmosphere.mountains.value=(route.pass?THREE.MathUtils.smoothstep(-actor.z,1250,1650):foothills)*(1-mist);
    atmosphere.film.value=finish?1:0;
    atmosphere.sunAngle.value = angle;
    const darkness=streetLightLevel(hour,mist);
    const night=darkness>.01;
    const shade = weather === 'snow' ? BLIZZARD : CLOUD;
    atmosphere.zenith.value.copy(a.sky).lerp(b.sky,t).lerp(shade,mist*.75).lerp(NIGHT_PRECIPITATION,mist*darkness*.75);
    fog.current.color.copy(a.fog).lerp(b.fog, t).lerp(shade,mist*.72).lerp(NIGHT_PRECIPITATION,mist*darkness*.72);
    const scattering=atmosphere.haze.value*(1-darkness)*(1-mist);
    fog.current.color.lerp(regionTint,scattering*.72);
    atmosphere.zenith.value.lerp(regionTint,scattering*.24);
    const bank=weather==='fog'&&!reduced ? .045*Math.sin(car.datClock*.34+actor.x*.016+actor.z*.011):0;
    if(flash>.001){
      atmosphere.zenith.value.addScalar(flash*.26);
      fog.current.color.addScalar(flash*.19);
    }
    atmosphere.horizon.value.copy(fog.current.color);
    atmosphere.drift.value = reduced?0:car.datClock * .012;
    atmosphere.lightLevel.value = THREE.MathUtils.smoothstep(hour, 5.5, 8) *
      (1 - THREE.MathUtils.smoothstep(hour, 17, 19)) * (1 - mist);
    // Bound variation through fog banks so the nearest lane remains visible.
    const density=visibilityDensity(weather==='snow'?mist*.48:mist,bank,atmosphere.haze.value);
    const flight=car.onFoot?.ride?.id==='cable'?Math.min(1,(car.onFoot.ride.height??0)/30):0;
    fog.current.near = 55 - 65 * density+flight*25;
    fog.current.far = 180 - 132 * density+flight*(30+92*density);
    ambient.current.intensity = THREE.MathUtils.lerp(a.ambient, b.ambient, t) * (1 - mist * .28)+flash*.67+darkness*.38;
    const {tunnel,exposure}=adaptLight(adaptation.current,car.roads?.shade??0,darkness,mist,dt,!!car.photo);
    renderer.toneMappingExposure=exposure*tuning.exposure;
    fog.current.far=Math.max(fog.current.near+10,fog.current.far*tuning.fog);
    sun.current.shadow.intensity=tuning.shadow;
    fog.current.color.lerp(tunnelFog,tunnel*.88);
    ambient.current.intensity=THREE.MathUtils.lerp(ambient.current.intensity,.86,tunnel);
    sun.current.intensity = THREE.MathUtils.lerp(a.intensity, b.intensity, t) * (1 - mist * .77)*(1-.95*tunnel);
    sun.current.intensity*=tuning.sun*(1+.24*(1-darkness)*(1-mist))*(1-.32*scattering)*(1-.28*atmosphere.cloudiness.value)*(climate?.season===1?1.12:1);
    // Keep more contrast between pavement in sunlight and shade.
    ambient.current.intensity*=1-.16*(1-darkness)*(1-mist)*(1-tunnel);
    sun.current.color.copy(a.sun).lerp(b.sun, t);
    if(climate?.season===2)sun.current.color.lerp(dusk,.32);
    if(climate?.season===0)sun.current.color.lerp(dusk,.12);
    // Keep the shadow frustum local even thousands of metres from the origin.
    const fx=actor.x-Math.sin(actor.yaw)*12;
    const fz=actor.z-Math.cos(actor.yaw)*12;
    const fy=route.heightAt(fx,fz);
    sunFocus.position.set(fx,fy,fz);
    lightAxis.set(Math.cos(angle)*65,Math.max(16,65*Math.sin(angle)),-17.55);
    if(tuning.azimuth)lightAxis.applyAxisAngle(THREE.Object3D.DEFAULT_UP,tuning.azimuth*Math.PI/180);
    // Stabilize the shadow map in light space, without metre-wide jumps.
    right.crossVectors(sun.current.up,lightAxis).normalize();
    up.crossVectors(lightAxis,right).normalize();
    const texel=72/shadow;
    const px=sunFocus.position.dot(right),py=sunFocus.position.dot(up);
    sunFocus.position.addScaledVector(right,Math.round(px/texel)*texel-px)
      .addScaledVector(up,Math.round(py/texel)*texel-py);
    sunFocus.updateMatrixWorld();
    sun.current.position.copy(sunFocus.position).add(lightAxis);
    const twilight=1-THREE.MathUtils.smoothstep(Math.abs(Math.sin(angle)),0,.4);
    ambient.current.color.set('#e3f1ff').lerp(coolSky,darkness).lerp(dusk,twilight*(Math.cos(angle)>0?.32:.56)*(1-mist));
    ambient.current.groundColor.set('#947d79').lerp(coolGround,darkness);

    const ground = route.heightAt(car.x, car.z);
    const x = -Math.sin(car.yaw), z = -Math.cos(car.yaw);
    beam.current.intensity = lights && car.engineOn ? 470*(.18+.82*darkness) : 0;
    beam.current.position.set(car.x + x * 3.25, ground + .77, car.z + z * 3.25);
    target.position.set(car.x + x * 24, route.heightAt(car.x + x * 24, car.z + z * 24), car.z + z * 24);
    target.updateMatrixWorld();

    const nearby=night?grid(actor,37):[];
    const cutoff=nearby[2]?.distance2??37**2;
    if(finish){
      const u=finish.u,b=actor.bike,model=b?.vehicle??car.vehicle;
      const half=b?model.wheelbase/2:0;
      u.roadSky.value.copy(atmosphere.horizon.value);
      u.roadClock.value=reduced?0:car.datClock;
      u.roadNight.value=darkness;
      u.roadRain.value=shower;
      u.roadSun.value.copy(lightAxis).normalize();
      u.roadGlow.value.copy(sun.current.color).multiplyScalar(sun.current.intensity*(1-mist)*Math.max(0,Math.min(1,Math.sin(angle)*8)));
      u.roadWet.value=car.roadWet??(weather==='rain'?1:0);
      u.roadHead.value=(b?b.lights:lights)?1:0;
      const pos=b?actor:car;
      u.roadPaint.value.set(model.paint??0x354456);
      u.vehiclePose.value.set(pos.x,pos.z,-Math.sin(pos.yaw),-Math.cos(pos.yaw));
      u.axle.value.set(half||-model.body.front,half||model.body.rear,b?0:model.body.halfWidth*.72,
        (b?b.braking:inputs.current.brake)?1:u.roadHead.value*.34);
      const sources=u.roadLamps.value;
      sources[2].z=sources[3].z=0;
      if(night && u.roadWet.value>.01){
        let a=32**2,best=32**2;
        for(const shop of fronts){
          const dist=(shop.x-actor.x)**2+(shop.z-actor.z)**2;
          if(dist<a){best=a;a=dist;sources[3].copy(sources[2]);sources[2].set(shop.x,shop.z,.78)}
          else if(dist<best){best=dist;sources[3].set(shop.x,shop.z,.65)}
        }
      }
    }
    lampSlots.current.forEach((light, i) => {
      const lamp=nearby[i];
      const fade=lamp?Math.min(1,(cutoff-lamp.distance2)/110):0;
      light.color.set(lamp?.base&&!lamp.warm?'#fff4df':'#ffda9f');
      light.intensity=lamp?145*darkness*fade*(1-lamp.distance2/37**2):0;
      if(finish)finish.u.roadLamps.value[i].set(lamp?.x??0,lamp?.z??0,light.intensity/110);
      if (lamp) light.position.set(lamp.x, route.heightAt(lamp.x, lamp.z) + (lamp.base?5.55:4.3), lamp.z);
    });
  });
  return <>
    <mesh frustumCulled={false} renderOrder={-100}>
      <sphereGeometry args={[1, 32, 16]} />
      <shaderMaterial ref={sky} side={THREE.BackSide} depthWrite={false} uniforms={initialSky}
        vertexShader={skyVertex} fragmentShader={skyFragment} />
    </mesh>
    <fog ref={fog} attach="fog" args={['#c4d3ce', 74, 180]} />
    <hemisphereLight ref={ambient} args={['#f2f5f1', '#81729b', 1.8]} />
    <primitive object={sunFocus}/>
    <directionalLight ref={sun} position={[-42,72,-33]} target={sunFocus} intensity={1.5}
      key={shadow} shadow-radius={weather==='clear'?(quality==='ultra'?2.4:1.6):3} castShadow shadow-mapSize-width={shadow} shadow-mapSize-height={shadow}
      shadow-camera-left={-36} shadow-camera-right={36} shadow-camera-top={36} shadow-camera-bottom={-36}
      shadow-camera-near={1} shadow-camera-far={135} shadow-normalBias={Math.max(.022,43/shadow)} shadow-bias={-.00028}/>
    {route.churches&&<CityLights grid={grid} session={session} route={route} low={quality==='low'} reducedMotion={reducedMotion}/>}
    <SnowTracks session={session} route={route}/>
    <StreetLights grid={grid} session={session} weather={weather} route={route} quality={quality}/>
    <primitive object={target} />
    <spotLight ref={beam} target={target} intensity={0} color="#fff1ca" distance={42} angle={.38} penumbra={.73} />
    {[0, 1].map(i => <pointLight key={i} ref={light => { if (light) lampSlots.current[i] = light; }}
      color="#ffe5b0" intensity={0} distance={21} decay={2} />)}
    {!reduced && <TyreSpray rain={weather==='rain'} session={session} route={route} snow={weather==='snow'}/>}
    {route.district&&weather!=='rain'&&weather!=='snow'&&<DatPrecipitation local reduced={reduced} count={360} weather="snow" session={session} route={route}/>}
    {(weather === 'rain' || weather === 'snow') && <DatPrecipitation reduced={reduced} count={rain} key={weather} weather={weather} session={session} route={route} />}
  </>;
}

const tunnelFog=new THREE.Color('#273845');
