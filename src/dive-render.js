import * as T from 'three';
import {poolShell,seabed} from './dive-scenery.js';
import {islandAt} from './game/islands.js';
import {batch} from './primitive-batch.js';
import {swimmer} from './wildlife-animals.js';
import {aquaX,riverZ} from './game/aqua.js';
import {laneGuest} from './game/swimming.js';
import {person} from './winter-crowd.jsx';

const vertexShader=`
varying vec3 point;
varying vec3 shade;
varying vec3 axis;
void main(){
  point=(modelMatrix*vec4(position,1.)).xyz;
  axis=normal;
  shade=color;
  gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
}`;
const light=`
uniform float time;
uniform float sun;
uniform float sea;
varying vec3 point;
varying vec3 shade;
varying vec3 axis;
float caustic(vec2 uv){
  vec2 p=uv*1.73;
  for(int i=1;i<=3;i++){
    p+=.55*sin(float(i)*p.yx+time*vec2(.81,-.58)+float(i));
  }
  return pow(max(0.,1.-abs(.46*sin(p.x*2.)+.54*cos(p.y*2.))),9.);
}
vec3 mist(vec3 c){
  float dist=length(cameraPosition-point);
  return mix(c,mix(vec3(.008,.125,.21),vec3(.003,.21,.29),sea)*sun,
    1.-exp(-dist*dist*(.0025+.001*sea)));
}`;
const floorFrag=light+`
void main(){
  vec2 uv=abs(axis.y)>.6?point.xz:vec2(point.x+point.z,point.y);
  vec3 base=shade;
  if(sea<.5){
    vec2 line=abs(fract(uv*2.)-.5)/max(fwidth(uv*2.),vec2(.001));
    base*=.76+.24*smoothstep(.15,1.1,min(line.x,line.y));
  }
  float illum=.55+.46*abs(dot(normalize(axis),normalize(vec3(.36,1.,.23))));
  float ripple=caustic(uv)+.38*caustic(uv*.83+3.);
  vec3 col=base*illum*vec3(.74,.96,1.)+vec3(.21,.37,.39)*ripple;
  gl_FragColor=vec4(mist(col*sun),1.);
  #include <colorspace_fragment>
}`;
const ceilingFrag=light+`
void main(){
  vec2 uv=point.xz;
  float glint=caustic(uv*.61);
  float wave=.5+.5*sin(uv.y*4.+time+2.*sin(uv.x*2.+time*.4));
  vec3 c=mix(vec3(.014,.26,.37),vec3(.46,.98,1.),.23*wave+.77*glint);
  gl_FragColor=vec4(mist(c*sun),1.);
  #include <colorspace_fragment>
}`;
const rayFrag=`
uniform float time;
uniform float sun;
uniform float veil;
varying vec2 v;
void main(){
  float u=(v.x+.29*v.y)/(1.65-v.y);
  float bands=.5+.5*sin(36.*u+.56*sin(51.*u+time*.42)+time*.21);
  float fine=.5+.5*cos(123.*u+.72*sin(time*.6+u*21.));
  float rays=(.24*pow(bands,4.)+.066*fine)*v.y*v.y*sun;
  gl_FragColor=vec4(.59,.96,1.,rays+veil*.51);
}`;

function reefLife(api,island,p,t,low){
  // Schools follow fixed circuits around the reef, independent of the camera.
  for(let j=-10;j<=10;j++){
    const angle=j*.166,ring=38+3*Math.sin(j*4);
    const x=island.x+ring*Math.cos(angle),z=island.z+ring*Math.sin(angle);
    if(Math.hypot(p.x-x,p.z-z)>(low?16:22))continue;
    const type=Math.abs(j)%3;
    for(let i=0;i<(low?4:6);i++){
      const a=t*.24+j*2.37+i*.19;
      const r=3.8+1.46*Math.cos(i*4+j);
      const y=-2.56+.86*Math.sin(a*1.31)+.48*Math.sin(i*7);
      api.origin(x+r*Math.cos(a),y,z+r*Math.sin(a),Math.PI-a,.12*Math.cos(a));
      if(!type){swimmer(api,'clown',t+i);continue}
      const body=type===1?'#2489fa':'#ffdc36',tail=type===1?'#ffe74c':'#ef861a';
      api.ball(body,0,0,0,.112,.233,.36);
      for(const s of [-1,1]){
        api.ball('#112c55',s*.095,.05,-.18,.038);
        api.ball(type===1?'#153b76':'#fff8c6',s*.098,.04,.065,.023,.122,.156);
        api.rod(tail,0,0,.25,.082*Math.sin(7*t+i),s*.154,.46,.065);
      }
    }
    if(j%3===0){
      const a=t*.17+j;
      api.origin(x+5*Math.cos(a),-3.34+.23*Math.sin(a*2),z+5*Math.sin(a),Math.PI-a);
      swimmer(api,j%2?'ray':'turtle',t);
    }
  }
}

export function createDiveRenderer(low){
  const scene=new T.Scene(),actors=batch(true,[60,560,330],true);
  const uniform={time:{value:0},sun:{value:1},sea:{value:0},veil:{value:0}};
  const material=fragmentShader=>new T.ShaderMaterial({uniforms:uniform,vertexColors:true,vertexShader,fragmentShader,side:T.DoubleSide});
  const floor=new T.Mesh(new T.BufferGeometry(),material(floorFrag));
  const surface=new T.Mesh(new T.PlaneGeometry(170,170).rotateX(Math.PI/2),material(ceilingFrag));
  const shafts=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:uniform,transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:false,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:rayFrag
  }));
  shafts.frustumCulled=false;
  shafts.renderOrder=500;
  const sky=new T.HemisphereLight(0xbfffff,0x3980ab,2);
  const sun=new T.DirectionalLight(0xfff0ce,2);
  sun.position.set(4,8,3);
  scene.add(floor,surface,shafts,sky,sun,...actors.meshes);
  scene.background=new T.Color('#0a718c');
  scene.fog=new T.FogExp2(0x086785,.065);
  let last;
  return {
    draw(gl,camera,avatar,car,view,night,reduced){
      const p=car.onFoot,id=p.water.id,t=car.datClock;
      const island=view.sea&&islandAt(p.x,p.z);
      const key=island||id;
      if(key!==last){
        floor.geometry.dispose();
        floor.geometry=island?seabed(island,low):poolShell(id);
        last=key;
      }
      const brightness=1-.68*Number(night);
      uniform.sun.value=brightness;
      uniform.time.value=reduced?0:t;
      uniform.sea.value=island?1:0;
      uniform.veil.value=Math.max(0,1-view.submerge*2);
      sun.intensity=brightness*2.15;
      sky.intensity=1+brightness*1.23;
      scene.background.setRGB(.004,.19*brightness,.273*brightness);
      scene.fog.color.copy(scene.background);
      surface.position.set(p.x,p.water.surface,p.z);
      actors.update(api=>{
        if(island){
          reefLife(api,island,p,t,low);
        }else if(id==='wave'||id==='river'){
          const river=id==='river';
          for(let i=0;i<(river?16:15);i++){
            const a=river?t*.06+i*Math.PI/8:t*.35+i;
            const r=1+.086*Math.sin(i*7);
            const x=aquaX+(river?17*r*Math.cos(a):(i%5-2)*6+1.8*Math.cos(a));
            const z=river?riverZ+25*r*Math.sin(a):681+Math.floor(i/5)*8+2.6*Math.sin(a);
            if(Math.hypot(p.x-x,p.z-z)>16)continue;
            const yaw=river?Math.atan2(17*Math.sin(a),-25*Math.cos(a)):-a;
            person(api,{x,z,y:-1.06+.065*Math.sin(t*3+i),yaw,swim:true,walking:true},i,t,true);
          }
        }else if(id==='lap'){
          for(let i=0;i<4;i++){
            const g=laneGuest(i,t);
            if(g.dive!=null)person(api,{...g,y:-1.04-g.dive,swim:true,walking:true},i,t,true);
          }
        }
        api.origin(p.x,0,p.z,p.facing);
        for(let i=0;i<21;i++){
          const u=(i*.19+t*.59)%1;
          api.ball('#b0f6ff',.17*Math.sin(i*4+u*3),-2.12+u*2,-.22+u*.8,.012+.019*u);
        }
      });
      // Reuse the live rig, including the selected outfit and current limb pose.
      const parent=avatar.parent;
      scene.add(avatar);
      try{gl.render(scene,camera)}finally{parent.add(avatar)}
    },
    dispose(){
      actors.dispose();
      for(const o of [surface,shafts,floor]){o.geometry.dispose();o.material.dispose()}
    }
  };
}
