import {sway as plantWind} from './tree-wind.js';
import React,{useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {BufferGeometry,Float32BufferAttribute,DoubleSide,PlaneGeometry,TorusGeometry,ConeGeometry,TubeGeometry,CatmullRomCurve3,Vector3} from 'three';
import {staticModel} from './static-model.js';
import {batch} from './primitive-batch.js';
import {Sign} from './yard.jsx';
import WinterCrowd,{person} from './winter-crowd.jsx';
import {slideStations} from './game/winter-guests.js';
import {diverTrail,deckGuest} from './swim-effects.js';
import {laneGuest} from './game/swimming.js';
import {aquaX as X,riverZ,basins,slides,waterAt,slidePoint} from './game/aqua.js';

const navy='#075469',cream='#fff3cb',gold='#ffba32',pink='#ee4667',tau=2*Math.PI;
const pier={z:796};
function channel(m,s){
  // Open trough with a flared rim. Its centreline also drives both riders.
  const vertices=[],indices=[],edges=[[],[]];
  for(let j=0;j<=88;j++){
    const p=slidePoint(s,j/88);
    for(let k=0;k<=12;k++){
      const a=Math.PI*(k/12-.5),dx=.99*Math.sin(a);
      const x=p.x-dx*Math.cos(p.yaw),y=p.y+.95*(1-Math.cos(a)),z=p.z+dx*Math.sin(p.yaw);
      vertices.push(x,y,z);
      if(k===0||k===12)edges[k/12].push(new Vector3(x,y,z));
      const i=j*13+k;
      if(k&&j)indices.push(i-14,i-1,i,i-14,i,i-13);
    }
    if(j%11===0&&j<83){
      if(j>=11){
        const q=slidePoint(s,(j-11)/88);
        const a=new Vector3(q.x,.13,q.z),b=new Vector3(p.x,p.y-.25,p.z);
        m.add(new TubeGeometry(new CatmullRomCurve3([a,b]),1,.084,5),navy,0,0,0,1,1,1);
      }
      m.disk(navy,p.x,p.y/2,p.z,.16,p.y);
      m.disk(cream,p.x,p.y-.17,p.z,.5,.24);
    }
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(vertices,3));
  g.setIndex(indices);g.computeVertexNormals();
  m.add(g,s.color,0,0,0,1,1,1);
  for(const edge of edges)m.add(new TubeGeometry(new CatmullRomCurve3(edge),80,.079,6),cream,0,0,0,1,1,1);
  for(let i=0;i<48;i++){
    const h=.12+s.height*(i+1)/48;
    m.box(i%2?cream:'#d2e4df',s.x,h-.09,s.z+14*(i+.5)/48,2.3,.18,14/48+.01);
    if(i%6===0)for(const side of [-1,1]){
      m.disk(navy,s.x+side,h/2,s.z+14*i/48,.086,h+2);
    }
  }
  for(const side of [-1,1]){
    const pitch=-Math.atan2(s.height,14);
    for(const offset of [1.04,-.16])m.box(offset>0?s.color:navy,s.x+side,offset+.11+s.height/2,798,.12,.16,Math.hypot(14,s.height),pitch);
  }
  m.box(navy,s.x,s.height,805,2.8,.26,1.4);
  for(const side of [-1,1])m.disk(navy,s.x+side*1.26,s.height+1.66,805,.075,3.4);
  m.add(new ConeGeometry(1,1,8),s.color,s.x,s.height+3.85,805,2.6,1.3,2.6);
}
function grounds(){
  const m=staticModel('tagged'),{disk,bush,treeCrown,box,add}=m;
  box('#f1daba',X,.01,745.5,52,.06,211);
  for(let j=0;j<70;j++)box('#d9bea0',X,.043,641+j*3,52,.005,.036);
  for(const s of [-1,1]){
    box('#149584',X+s*25,.048,745.5,1,.02,211);
    for(let i=0;i<14;i++){
      const x=X+s*24.65,z=648+15*i,h=5+.8*Math.sin(i*12);
      disk('#996338',x,h/2,z,.23,h);
      for(let j=0;j<7;j++){
        const a=tau*j/7;
        const leaf=new ConeGeometry(1,1,6);
        leaf.scale(1,4.6,.34).rotateX(1.83).rotateY(a);
        m.foliage(leaf,j%2?'#13845b':'#4aac59',x+1.38*Math.sin(a),h,z+1.38*Math.cos(a),1,1,1);
      }
      bush('#1c7957',x,.35,z,1.15,.68);
      for(let j=-1;j<=1;j++)bush(j?pink:gold,x+j*.54,.89,z,.29);
    }
    for(const z of [655,665,681,690,699,714,760,845]){
      const x=X+s*21.6;
      disk(navy,x,1.37,z,.052,2.7);
      for(let i=0;i<12;i++)add(new ConeGeometry(1,1,2,1,true,i*tau/12,tau/12),i%2?cream:z%2?pink:gold,x,2.74,z,2.1,.89,2.1);
      for(const d of [-1,1]){
        box(cream,x,.36,z+d,2.2,.41,.82);
        box('#07a9b7',x+s*.83,.76,z+d,.18,1.17,.83,0,-s*.49);
      }
    }
    disk(navy,X+s*5,3.1,645,.42,6.2);
    for(let j=0;j<6;j++)disk(cream,X+s*5,1+j*.8,645,.46,.28);
    add(new TorusGeometry(1.25,.32,8,24),pink,X+s*5,5.98,645,1,1,1);
  }
  box(navy,X,5.9,645,10,1.86,.6);
  for(const {z,w,d} of basins){
    box(cream,X,.056,z,w+.99,.015,d+.99);
    box('#00a6b6',X,.069,z,w+.32,.008,d+.32);
    for(const s of [-1,1])for(let i=-1;i<=1;i++){
      const x=X+i*10;
      for(const side of [-1,1])add(new TorusGeometry(.49,.054,6,16,Math.PI).rotateY(Math.PI/2),cream,x+side*.4,.16,z+s*d/2,1,1,1);
    }
  }
  for(let j=-2;j<=2;j++)for(let i=0;i<38;i++)disk(i%5<2?pink:cream,X-18.5+i,.36,660+j*3.4,.126,.78,0,Math.PI/2);
  for(const s of [-1,1]){
    const path=Array.from({length:90},(_,i)=>new Vector3(X+17*(1+.22*s)*Math.sin(tau*i/90),.19,riverZ+25*(1+.22*s)*Math.cos(tau*i/90)));
    add(new TubeGeometry(new CatmullRomCurve3(path,true),100,.15,7,true),cream,0,0,0,1,1,1);
  }
  for(let i=0;i<12;i++){
    const a=tau*i/12,x=X+9*Math.sin(a),z=riverZ+14*Math.cos(a);
    bush('#188052',x,.42,z,2,1.13);
    bush(i%2?gold:pink,x,1.32,z,.85,.65);
  }
  disk('#1c9876',X,.11,riverZ,7,.1);
  for(const s of [-1,1])for(const d of [-1,1])disk(navy,X+s*3,2.36,riverZ+d*3,.16,4.72);
  add(new ConeGeometry(1,1,8),gold,X,5.7,riverZ,6.4,2.9,6.4);
  // A planted island, a shaded southern bank and a splash garden.
  for(let i=0;i<22;i++){
    const x=X-24+i*2.26;
    bush('#17734e',x,1,849.5,1.74,1.41);
    bush(i%3?gold:pink,x,1.86,848.6,.68,.52);
    if(i%2===0){
      const h=4+Math.cos(i)*1.6;
      disk('#714731',x,h/2,850,.19,h);
      treeCrown('#237759',x,h,850,2.23,2.14);
      treeCrown('#4ea05d',x+1,h+1,850,1.86,1.68);
    }
  }
  for(const s of [-1,1]){
    for(let i=0;i<7;i++){
      const x=X+s*(6+i*1.84);
      bush('#25835c',x,.66,703.9,1.44,1.08);
      bush(i%2?pink:gold,x,1.42,703.6,.59,.49);
    }
    for(const z of [725,736,747]){
      const x=X+s*5;
      disk('#805638',x,1.84,z,.17,3.68);
      treeCrown('#087055',x,3.8,z,1.88,1.42);
      treeCrown('#68aa51',x+.6,4.63,z,1.28,1.42);
    }
    for(let i=0;i<5;i++){
      const z=809+i*4.5;
      bush('#157454',X+s*23,.8,z,1.85,1.56);
      bush('#4ca852',X+s*23.5,1.64,z,1.41,1.75);
    }
  }
  for(const lane of slides){
    channel(m,lane);
    // Keep the aisles between flumes clear for the return walk.
    box('#49aba2',lane.x,.059,817,8,.027,28);
    for(let i=0;i<6;i++){
      const z=807+i*4.1;
      for(const side of [-1,1]){
        bush('#188055',lane.x+side*3.4,.54,z,1.15,.71);
        bush(i%2?gold:pink,lane.x+side*3.4,1.05,z,.49,.35);
      }
    }
  }
  return m.finish();
}

// The same phases as waterAt keep the crest beneath each swimmer.
const vertexShader=`
uniform float time;
varying vec3 v;
void main(){
  v=position;
  float h=.30+position.y*(.025*sin(position.x*2.+position.z+time*3.));
  if(abs(position.z-689.)<13.1)h+=.19*position.y*sin((position.z-689.)*.79+time*2.3);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x,h,position.z,1.);
}`;
const fragmentShader=`
uniform float time;
uniform vec2 swimmer;
varying vec3 v;
void main(){
  vec2 p=v.xz;
  float crest=abs(p.y-689.)<13.1?sin((p.y-689.)*.79+time*2.3):0.;
  vec2 uv=p+vec2(sin(.83*p.y+time),cos(p.x+time*.7))*.27;
  if(abs(p.y-737.)<31.){
    vec2 local=(p-vec2(-555.,737.))/vec2(17.,25.);
    uv-=vec2(-local.y,local.x)*sin(time*.6)*.36;
    uv.y+=.22*sin(atan(local.y,local.x)*32.-time*2.);
  }
  float ripple=sin(uv.x*4.7+sin(uv.y*4.+time)+time)+sin(uv.y*6.1+sin(uv.x*3.-time*.74));
  float lines=sin(uv.y*7.5+sin(uv.x*7.2+time*1.36)*1.5)+sin(uv.x*5.1-time);
  float foam=smoothstep(1.38,1.91,ripple+max(0.,crest-.65));
  vec3 water=mix(vec3(.12,.8,.7),vec3(.005,.34,.53),v.y);
  water+=.021*ripple+.067*crest+.062*(1.-smoothstep(.0,.28,abs(lines)));
  water+=vec3(.22)*foam+vec3(.24)*smoothstep(.91,1.,crest+.08*lines);
  if(abs(p.y-660.)<10.1 && abs(mod(p.y-660.,3.4)-1.7)<.095)water*=.53;
  float gap=length(p-swimmer);
  water+=vec3(.12)*exp(-gap*.82)*sin(gap*15.-time*6.);
  gl_FragColor=vec4(water,1.);
  #include <colorspace_fragment>
}`;
function surface(pool){
  const river=!pool,cols=river?144:64,rows=river?16:52;
  const g=new PlaneGeometry(1,1,cols,rows),pos=g.attributes.position;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const a=i/cols,b=j/rows,r=.78+.44*b;
    const x=X+(river?17*r*Math.cos(a*tau):pool.w*(a-.5));
    const z=river?riverZ+25*r*Math.sin(a*tau):pool.z+pool.d*(b-.5);
    pos.setXYZ(j*(cols+1)+i,x,waterAt(x,z,0)?.depth??0,z);
  }
  return g;
}
function Bathers({session,reducedMotion}){
  const crowd=useMemo(()=>batch(true,[120,880,620],true),[]);
  useEffect(()=>()=>crowd.dispose(),[crowd]);
  const last=useRef(-1);
  useFrame(()=>{
    const car=session.current,p=car.onFoot??car,t=car.datClock;
    if(Math.abs(p.x-X)>124||p.z<557||p.z>934){
      if(last.current!==-1)crowd.update(()=>{});
      last.current=-1;
      return;
    }
    if(Math.abs(t-last.current)<.04)return;
    last.current=t;
    crowd.update(api=>{
      function swim(x,z,yaw,i,tube=false,guest){
        const water=waterAt(x,z,t);
        if(!water||Math.hypot(p.x-x,p.z-z)>82)return;
        const skin=['#f0b087','#ac694d','#ffcf9d'][i%3],color=[pink,navy,gold,'#703bc0'][i%4];
        const a=reducedMotion?0:t*4+i;
        if(guest?.dive)diverTrail(api,x,z,yaw,water.surface,guest.dive,t);
        if(guest?.splash<.8&&!reducedMotion){
          api.origin(x,water.surface,z,yaw);
          const u=guest.splash;
          for(let n=0;n<12;n++)api.ball(cream,(u+.27)*Math.sin(n*2.4),4*u*(.8-u),(u+.27)*Math.cos(n*2.4),.063);
        }
        api.origin(x,water.surface-(guest?.dive??0)*.85+(guest?.breath??0)*.14,z,yaw);
        api.ball(skin,0,.29,0,.16,.19,.17);
        api.ball(color,0,.41,.02,.178,.12,.18);
        api.box(navy,0,.31,-.15,.26,.058,.06);
        api.ball(color,0,.038,.14,.238,.18,.28);
        for(const s of [-1,1]){
          const k=a+(s>0?Math.PI:0);
          api.rod(skin,.18*s,.09,.07,.45*s,.12+.19*Math.cos(k),.15+.33*Math.sin(k),.067);
          api.rod(skin,.45*s,.12+.19*Math.cos(k),.15+.33*Math.sin(k),.56*s,.08,-.06+.42*Math.sin(k),.06);
          api.ball(cream,s*.37,.028,.63+.16*Math.sin(k),.13,.024,.28);
        }
        if(tube)for(let n=0;n<12;n++){
          const b=n*tau/12;
          api.ball(n%3?color:cream,.54*Math.sin(b),.057,.54*Math.cos(b),.174);
        }
      }
      for(let i=0;i<6;i++){
        const a=t*.108+i*1.2;
        swim(X+16*Math.sin(a),660+(i-2.5)*3.4,Math.cos(a)>0?-Math.PI/2:Math.PI/2,i);
      }
      if(Math.abs(p.z-660)<70)for(let i=0;i<4;i++){
        const g=laneGuest(i,t);
        if(g.pose)deckGuest(api,g,t,i);
        else if(g.y!=null)person(api,g,i,t,true);
        else swim(g.x,g.z,g.yaw,i,false,g);
      }
      // Walk across the beach, wade in and swim back towards the shallow end.
      for(let i=0;i<4;i++){
        const a=t*.18+i*1.57,x=X-9+i*6,z=678-5.35*Math.cos(a);
        const w=waterAt(x,z,t),yaw=Math.sin(a)>0?Math.PI:0;
        if(Math.abs(p.z-z)>76)continue;
        if(w?.depth>.94)swim(x,z,yaw,i+2);
        else person(api,{x,z,y:w?w.surface-1.28*w.depth:.12,walking:true,yaw,swim:w?.depth},i+2,t,true);
      }
      for(let i=0;i<15;i++){
        const a=t*.35+i;
        swim(X+(i%5-2)*6+1.8*Math.cos(a),681+Math.floor(i/5)*8+2.6*Math.sin(a),-a,i);
      }
      for(let i=0;i<16;i++){
        const a=t*.06+i*tau/16,r=1+.086*Math.sin(i*7);
        swim(X+17*r*Math.cos(a),riverZ+25*r*Math.sin(a),Math.atan2(17*Math.sin(a),-25*Math.cos(a)),i,true);
      }
      for(const [x,z] of [[-575,675],[-535,700],[-575,830],[-535,849]]){
        if(Math.abs(p.z-z)<70)person(api,{x,y:.16,z,yaw:x<X?-1.57:1.57},1,t,true,'guard');
      }
      if(p.water&&!p.bank){
        if(p.dive)diverTrail(api,p.x,p.z,p.facing,p.water.surface,p.dive.depth,t);
        api.origin(p.x,p.water.surface,p.z,p.facing);
        if(p.water.id==='river'&&p.water.depth>.8&&!p.moving&&!p.dive){
          for(let n=0;n<16;n++){
            const a=tau*n/16;
            api.ball(n%4?gold:cream,.56*Math.sin(a),.07,.56*Math.cos(a),.146);
          }
        }
        if(p.dive?.depth>.56)return;
        const age=t-(p.splash??-100);
        for(let j=0;j<16;j++){
          const a=j*tau/16,r=.47+.13*Math.sin(a*3+t*4);
          api.ball(cream,r*Math.sin(a),.03,r*Math.cos(a),.084,.023,.06);
          if(age<.85&&age>=0&&!reducedMotion)api.ball(cream,(.3+age)*Math.sin(a),4*age*(.85-age),(.3+age)*Math.cos(a),.068);
        }
      }
    });
  });
  return <>{crowd.meshes.map(mesh=><primitive key={mesh.uuid} object={mesh}/>)}</>;
}
export default function AquaPark({session,reducedMotion}){
  const ref=useRef();
  const model=useMemo(grounds,[]),water=useMemo(()=>[...basins.map(surface),surface()],[]);
  const uniforms=useMemo(()=>({time:{value:0},swimmer:{value:[0,0]}}),[]);
  useEffect(()=>()=>{model.dispose();water.forEach(g=>g.dispose())},[model,water]);
  useFrame(()=>{
    const c=session.current,p=c.onFoot??c;
    uniforms.time.value=c.datClock;
    const wake=uniforms.swimmer.value;
    wake[0]=p.water&&!reducedMotion?p.x:0;wake[1]=p.z;
    ref.current.visible=Math.abs(p.x-X)<(p.ride?.id==='cable'?250:175)&&p.z>395&&p.z<1090;
  });
  return <group ref={ref}>
    <mesh geometry={model} receiveShadow><meshStandardMaterial vertexColors onBeforeCompile={plantWind} side={DoubleSide} emissive="#19191f"/></mesh>
    {water.map(g=><mesh key={g.uuid} geometry={g}><shaderMaterial uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} side={DoubleSide}/></mesh>)}
    <Sign text="23–26  •  ĐƯỜNG TRƯỢT   ↑" position={[X,4.52,644.64]} rotation={Math.PI} width={7} height={.9} post={false} ink={cream} color={navy}/>
    <Sign text="HỒ SEN  •  CÔNG VIÊN NƯỚC" position={[X,5.9,644.64]} rotation={Math.PI} width={8.8} height={1.53} post={false} ink={cream} color={navy}/>
    {[[649,'HỒ BƠI'],[675,'HỒ TẠO SÓNG'],[705,'SÔNG LƯỜI'],[774,'ĐƯỜNG TRƯỢT']].map(([z,text])=><Sign key={z} text={text} position={[X-15,1.5,z]} width={4.7} height={.88} rotation={Math.PI} ink={cream} color={navy}/>)}
    {slides.map(s=><Sign key={s.id} text={s.name} position={[s.x-5,3.19,785.5]} rotation={Math.PI} width={4.8} height={.74} post={false} color={s.color} ink={navy}/>)}
    <group position={[-582,0,320]}><WinterCrowd stations={slideStations} zone={pier} session={session} reducedMotion={reducedMotion}/></group>
    <Bathers session={session} reducedMotion={reducedMotion}/>
  </group>;
}
