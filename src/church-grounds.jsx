import {birdPose,flock} from './game/garden-life.js';
import {batch} from './primitive-batch.js';
import {LightBudget} from './season.js';
import {enclosedNave} from './game/church-view.js';
import React,{useEffect,useMemo} from 'react';
import {useFrame} from '@react-three/fiber';
import {Euler,RingGeometry,BoxGeometry,CylinderGeometry,IcosahedronGeometry,InstancedMesh,MeshStandardMaterial,
  MeshBasicMaterial,Color,Matrix4,Vector3,BufferGeometry,Float32BufferAttribute,Points,PointsMaterial} from 'three';
import {grounds} from './game/church-grounds.js';
import {datHour} from './dat-clock.js';
import {eveningLight} from './game/christmas.js';
import {Sign} from './yard.jsx';

function wildlife(site){
  const birds=flock(site),actors=batch(true,[120,210,90]);
  const {trees,pools}=site.garden;
  const leaves=new InstancedMesh(new BoxGeometry(1,1,1),
    new MeshStandardMaterial({roughness:.88}),96);
  const ripples=new InstancedMesh(new RingGeometry(.9,1,24),
    new MeshBasicMaterial({transparent:true,opacity:.48,color:'#ddffff',depthWrite:false}),24);
  const color=new Color(),m=new Matrix4(),scale=new Vector3();
  leaves.frustumCulled=ripples.frustumCulled=false;
  for(let i=0;i<96;i++)leaves.setColorAt(i,color.set(['#a6ae48','#d7aa4b','#638344','#c67543'][i%4]));
  function update(p,t,day,compact,still){
    actors.update(({origin,ball,box,rod})=>{
      if(!day)return;
      for(const [i,b] of birds.entries()){
        if(compact&&i%2||Math.hypot(b.x-p.x,b.z-p.z)>34)continue;
        const {x,y,z,yaw,wing,peck,step}=birdPose(b,still?{x:200,z:200}:p,t);
        const light=i%4===1,c=light?'#eee6d9':'#8291a3',edge=light?'#c7bfae':'#394861';
        origin(x,y,z,yaw);
        ball(c,0,0,0,.115,.128,.199);
        ball(light?c:'#376665',0,.09-.088*peck,.124,.089,.133,.082);
        ball(light?c:'#465770',0,.207-.21*peck,.162+.072*peck,.087,.088,.093);
        box(edge,0,.016,-.219,.144,.047,.178,0,.16);
        box('#e59a59',0,.195-.22*peck,.26+.066*peck,.046,.036,.089,0,peck*.48);
        for(const s of [-1,1]){
          ball('#1c2230',s*.078,.228-.21*peck,.183+.072*peck,.016);
          if(wing){
            const dx=Math.cos(wing)*s,dy=Math.sin(wing);
            for(let j=0;j<5;j++){
              const w=.36-.024*j;
              box(j<2?edge:c,s*.064+dx*w/2,.071+dy*w/2,.101-.051*j,w,.033,.063,s*wing);
            }
          }else{
            ball(edge,s*.083,.016,-.033,.057,.085,.171);
            ball(c,s*.103,.032,-.015,.044,.063,.112);
            rod('#b86852',s*.041,-.074,0,s*.041,-.17,s*step,.013);
            box('#bd694d',s*.041,-.164,.021+s*step,.039,.017,.074);
          }
        }
      }
    });
    leaves.count=ripples.count=0;
    for(const [i,tree] of trees.entries()){
      if(Math.abs(tree.x-p.x)>27||Math.abs(tree.z-p.z)>27)continue;
      for(let j=0;j<(compact?2:5)&&leaves.count<96;j++){
        const a=i*17+j*7.12,u=(a+t*.134)%1;
        const x=tree.x+1.73*Math.sin(a+u*5)+1.43*u,z=tree.z+1.47*Math.cos(a+u*4);
        leaves.setMatrixAt(leaves.count++,m.makeRotationFromEuler(rotation.set(u*13,a+u*8,u*4))
          .scale(scale.set(.082,.013,.159)).setPosition(x,4.9*(1-u)+.115,z));
      }
    }
    for(const f of pools){
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6,r=f.r-.93,u=(t*.76+.27*i)%1;
        ripples.setMatrixAt(ripples.count++,m.makeRotationX(-Math.PI/2)
          .scale(scale.setScalar(.084+.29*u)).setPosition(f.x+r*Math.sin(a),.654,f.z+r*Math.cos(a)));
      }
    }
    leaves.instanceMatrix.needsUpdate=ripples.instanceMatrix.needsUpdate=true;
  }
  const rotation=new Euler();
  return {update,meshes:[...actors.meshes,leaves,ripples],dispose(){
    actors.dispose();
    for(const mesh of [leaves,ripples]){mesh.geometry.dispose();mesh.material.dispose();mesh.dispose()}
  }};
}

function landscape(site,compact){
  const shapes={
    box:new BoxGeometry(),disc:new CylinderGeometry(1,1,1,compact?16:32),
    cone:new CylinderGeometry(0,1,1,9),bush:new IcosahedronGeometry(1,0),
    glow:new IcosahedronGeometry(1,compact?0:1)
  };
  const groups={box:[],disc:[],cone:[],bush:[],glow:[],jet:[]};
  grounds(site,()=>{},(kind,...item)=>groups[kind].push(item));
  const surface=new MeshStandardMaterial({roughness:.87});
  const breeze={value:0};
  const foliage=surface.clone();
  foliage.onBeforeCompile=shader=>{
    shader.uniforms.gardenTime=breeze;
    shader.vertexShader='uniform float gardenTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 center = instanceMatrix[3].xyz;
      float wind = sin(gardenTime*1.37+center.x*.38+center.z*.19)
        + .36*sin(gardenTime*2.43+center.z);
      transformed.x += wind * smoothstep(2.,7.,center.y) * (.041+.017*position.y);
    `);
  };
  const bulbs=new MeshBasicMaterial({toneMapped:false});
  const matrix=new Matrix4(),size=new Vector3(),color=new Color();
  const meshes=Object.entries(shapes).map(([kind,geometry])=>{
    const rows=groups[kind];
    const mesh=new InstancedMesh(geometry,kind==='glow'?bulbs:kind==='cone'||kind==='bush'?foliage:surface,rows.length);
    rows.forEach(([c,x,y,z,w,h,d,a=0],i)=>{
      mesh.setMatrixAt(i,matrix.makeRotationY(a).scale(size.set(w,h,d)).setPosition(x,y,z));
      mesh.setColorAt(i,color.set(c));
    });
    mesh.receiveShadow=true;
    return mesh;
  });
  const drops=compact?22:44;
  const streams=site.garden.pools.flatMap(f=>Array.from({length:f.tiers*12},(_,i)=>{
    const a=i*Math.PI/6,j=Math.floor(i/12);
    return {x:f.x,z:f.z,dx:Math.sin(a),dz:Math.cos(a),r:1.64-j*.39,h:1.86+j*1.14};
  }));
  const geometry=new BufferGeometry();
  const pos=new Float32BufferAttribute(new Float32Array((groups.jet.length*drops+streams.length*13)*3),3);
  geometry.setAttribute('position',pos);
  const spray=new Points(geometry,new PointsMaterial({color:'#d2ffff',size:.135,transparent:true,opacity:.87,depthWrite:false}));
  spray.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      diffuseColor.a *= 1. - smoothstep(.13,.5,length(gl_PointCoord - vec2(.5)));
    `);
  };
  function flow(time){
    breeze.value=time;
    groups.jet.forEach(([,x,z,a,r,n],i)=>{
      for(let j=0;j<drops;j++){
        const t=1-((j+time*32*drops/44+i*.27)%drops)/drops;
        pos.setXYZ(i*drops+j,x+r*(1-t)*Math.sin(a),.66+6.4*t*(1-t)+t*(.12+n*1.14),z+r*(1-t)*Math.cos(a));
      }
    });
    let index=groups.jet.length*drops;
    for(const stream of streams){
      const {x,z,dx,dz,r,h}=stream;
      for(let i=0;i<13;i++){
        const f=(i+(time*19+r*7)%1)/13;
        const reach=r+.33*f;
        pos.setXYZ(index++,x+dx*reach,h-1.23*f*f,z+dz*reach);
      }
    }
    pos.needsUpdate=true;
  }
  flow(0);
  function dispose(){
    for(const mesh of meshes){mesh.geometry.dispose();mesh.dispose()}
    surface.dispose();foliage.dispose();bulbs.dispose();geometry.dispose();spray.material.dispose();
  }
  return {meshes,bulbs,spray,flow,dispose};
}

export default function Grounds({site,session,reducedMotion}){
  const life=useMemo(()=>wildlife(site),[site]);
  const compact=React.useContext(LightBudget)!=='normal';
  const last=React.useRef(-1);
  useEffect(()=>()=>life.dispose(),[life]);
  const lamps=React.useRef([]);
  const model=useMemo(()=>landscape(site,compact),[site,compact]);
  useEffect(()=>()=>model.dispose(),[model]);
  useFrame(({clock,camera})=>{
    if(enclosedNave(session.current,camera.position))return;
    const dusk=eveningLight(datHour(session.current));
    model.bulbs.color.setScalar(.86+dusk*1.9);
    for(const [i,light] of lamps.current.entries()){
      if(!light)continue;
      const f=site.garden.pools[i];
      const d=Math.hypot(camera.position.x-site.x-f.x,camera.position.z-site.z-f.z);
      light.intensity=compact?0:dusk*34*Math.max(0,Math.min(1,(32-d)/10));
      light.visible=light.intensity>.02;
    }
    const far=Math.abs(camera.position.z-site.z-32)>47||Math.abs(camera.position.x-site.x)>60;
    if(clock.elapsedTime-last.current<(far?1/10:compact?1/20:1/40))return;
    last.current=clock.elapsedTime;
    const car=session.current,p=car.onFoot?.activity?.seat??car.onFoot??car;
    const hour=datHour(car),time=reducedMotion?0:clock.elapsedTime;
    life.update({x:p.x-site.x,z:p.z-site.z},time,hour>=5.5&&hour<18.5,compact,reducedMotion);
    model.flow(time);
  });
  return <group>
    {!compact&&site.garden.pools.map((f,i)=><pointLight key={i} ref={lamp=>{lamps.current[i]=lamp}}
      color="#8bdfff" position={[f.x,2.78,f.z]} distance={f.r+3} intensity={0}/>)}
    {life.meshes.map(mesh=><primitive key={mesh.uuid} object={mesh}/>)}
    {model.meshes.map(mesh=><primitive key={mesh.uuid} object={mesh}/>)}
    <primitive object={model.spray}/>
    <Sign text="NHÀ VỆ SINH    ·    NAM     NỮ" position={[-59,3.08,-36.3]} width={7} height={.65} post={false}/>
    <Sign text="THỨ HAI – THỨ BẢY · 18:00" position={[10,2.24,53.18]} width={3.88} height={.76} post={false} color="#24473d" ink="#ffe4a6"/>
    <Sign text="CHÚA NHẬT · 16h · 18h · 20h" position={[10,1.4,53.18]} width={3.88} height={.8} post={false}/>
  </group>;
}
