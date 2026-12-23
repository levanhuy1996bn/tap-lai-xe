import React,{useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {RingGeometry,Float32BufferAttribute,Color,CylinderGeometry,ConeGeometry,SphereGeometry,TorusGeometry} from 'three';
import {staticModel} from './static-model.js';
import {batch} from './primitive-batch.js';
import WinterCrowd,{person} from './winter-crowd.jsx';
import {Sign} from './yard.jsx';
import {diverTrail} from './swim-effects.js';
import {islands,ports,crossing,yachtPose} from './game/islands.js';
import {snowPark} from './game/winter.js';

const ivory='#fff4dc',teak='#b47747',navy='#173654';
function reef(){
  const mesh=new RingGeometry(29,55,168,30);
  mesh.rotateX(-Math.PI/2);
  const pos=mesh.attributes.position,colors=[];
  const shallow=new Color('#abf0d5'),deep=new Color('#105e91');
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),d=Math.hypot(x,z)-29;
    const ripple=Math.sin(x*1.8+Math.cos(z))*Math.cos(z*1.7)+Math.sin(z*.83);
    const c=new Color('#18b8c4').lerp(shallow,Math.max(0,1-d/10)).lerp(deep,Math.max(0,(d-8)/18));
    c.multiplyScalar(1+.075*ripple);
    colors.push(c.r,c.g,c.b);
    pos.setY(i,-.18+.018*ripple-.34*(d/26)**5);
  }
  mesh.setAttribute('color',new Float32BufferAttribute(colors,3));
  mesh.computeVertexNormals();
  return mesh;
}
function beach({color},index){
  const m=staticModel(),{box,disk,bush,add}=m;

  add(new CylinderGeometry(30,32,1,64),'#ffe1aa',0,-.38,0,1,1,1);
  // A timber promenade runs across the island to a wide boarding pier.
  for(let j=0;j<95;j++)box(j%3?'#dca66d':'#edbc82',-40.1+j*.64,.066,0,.625,.16,j<28?16:3.2);
  for(const s of [-1,1]){
    for(let j=0;j<6;j++){
      disk(teak,-40+j*3,.12,s*7.88,.17,2);
      disk(ivory,-40+j*3,1.1,s*7.88,.19,.16);
    }
    box(ivory,-32.5,.92,s*7.88,15,.12,.14);
    for(const x of [-7,-2])box(teak,x,1.78,3*s,.24,3.34,.24);
    box(color,-4.5,3.97,1.7*s,6.2,.25,3.65,.3*s);
    box(ivory,-4.5,3.41,s*3,6,.22,.25);
  }
  box('#f5c983',-3.47,.55,0,3.16,.16,2.2,0,.28);
  for(let i=0;i<19;i++){
    const a=(i+1)*Math.PI/20;
    disk(i%2?ivory:'#ff6947',45.7*Math.sin(a),-.07,45.7*Math.cos(a),.26,.34);
  }
  for(const s of [-1,1])for(let j=0;j<4;j++){
    const x=23-j*3,z=s*(5+j*4);
    disk(teak,x,1.32,z,.055,2.46);
    for(let k=0;k<10;k++)add(new CylinderGeometry(.05,1,1,2,1,false,k*Math.PI/5,Math.PI/5),
      k%2?color:ivory,x,2.52,z,1.82,.74,1.82);
    for(const side of [-1,1]){
      box(teak,x+.6,.35,z+side*.76,2,.21,.71);
      box(ivory,x+.6,.49,z+side*.76,2,.12,.7);
      box(color,x-.34,.81,z+side*.76,.84,.14,.7,0,-.85);
    }
  }
  for(let i=0;i<24;i++){
    const a=i*2.4,r=13+13*(i%5)/5,x=r*Math.cos(a),z=r*Math.sin(a);
    if(Math.abs(z)<5||x>12)continue;
    const h=4+2*Math.cos(i*1.45);
    add(new CylinderGeometry(.13,.31,1,8),teak,x,h/2,z,1,h,1,0,.12);
    for(let j=0;j<8;j++){
      const b=j*Math.PI/4+i;
      const leaf=new SphereGeometry(1,7,4);
      leaf.scale(1.8,.17,.55).rotateZ(-.29).rotateY(-b);
      add(leaf,j%2?'#279869':'#75ba52',x-h*.06+1.35*Math.cos(b),h-.28,z+1.35*Math.sin(b),1,1,1);
    }
    for(let j=0;j<4;j++)bush(j===3?color:'#57ae56',x+Math.cos(j),.36,z+Math.sin(j),.7,.57);
  }
  // Three silhouettes visible from the cable: a coral arch, a sail, a pearl shell.
  for(const s of [-1,1]){
    for(let j=0;j<9;j++)bush(j%2?'#627678':'#919687',-13+3*Math.sin(j),.26,s*18+2*Math.cos(j),1.6,1+Math.sin(j)**2);
    if(index===0)for(let j=0;j<3;j++)add(new TorusGeometry(1,.12,6,23,Math.PI),j===1?ivory:color,-13,1,s*18+j*.44,4,6,4);
    if(index===1){
      disk(ivory,-13,5,s*18,.1,10);
      add(new ConeGeometry(1,1,3),color,-11.55,5,s*18,3.5,9,.69,0,.32);
      add(new ConeGeometry(1,1,3),ivory,-14.45,4,s*18,2.8,6,.65,0,-.31);
    }
    if(index===2){
      for(let j=-4;j<=4;j++)add(new SphereGeometry(1,10,6),j%2?color:'#e9b9db',-13+Math.sin(j*.34)*2,2+2*Math.cos(j*.34),s*18,.81,3,.46,0,-j*.34);
      add(new SphereGeometry(1,20,14),ivory,-13,3,s*16.4,1.8,1.8,1.8);
    }
  }
  return m.finish();
}
function vessel(){
  const {add,box,disk,finish}=staticModel();
  add(new CylinderGeometry(1,.73,1,16),ivory,0,-.65,0,2.63,1.25,6.8);
  add(new CylinderGeometry(1,1,1,16),teak,0,-.04,0,2.57,.09,6.73);
  add(new CylinderGeometry(1,.99,1,16),navy,0,-.33,0,2.54,.16,6.56);
  box(ivory,0,1,3.3,3.86,2,2.56);
  box('#275670',0,1.62,3.27,3.91,.73,2.66);
  box(ivory,0,2.2,2,4.48,.22,5.68);
  box(navy,0,2.06,2,4.52,.1,5.7);
  disk(navy,0,2.89,3,.07,1.4);
  box(ivory,0,3.5,3,1.34,.19,.22);
  for(const s of [-1,1]){
    disk(ivory,1.98*s,1,-.6,.055,2.1);
    for(let j=-3;j<=3;j++)disk(ivory,s*2.25,.42,j,.036,.84);
    box(ivory,s*2.25,.84,-2,.058,.066,2);
    box(ivory,s*2.25,.84,2,.058,.066,2);
    for(let j=0;j<5;j++){
      const u=j*Math.PI/10,v=(j+1)*Math.PI/10;
      const x=s*2.25*Math.cos(u),z=-3-3.1*Math.sin(u);
      const dx=s*2.25*Math.cos(v)-x,dz=-3-3.1*Math.sin(v)-z;
      disk(ivory,x,.42,z,.033,.84);
      const rail=new CylinderGeometry(.039,.039,Math.hypot(dx,dz),6);
      rail.rotateX(Math.PI/2).rotateY(Math.atan2(dx,dz));
      add(rail,ivory,x+dx/2,.84,z+dz/2,1,1,1);
    }
    box(navy,s*1.15,.26,.46,.95,.52,1.16);
    box(ivory,s*1.15,.69,.97,.96,.81,.18);
    add(new TorusGeometry(.39,.11,6,18),'#ef5638',s*1.23,1,4.62,1,1,1);
  }
  return finish();
}
function Beach({a,i,session}){
  const lagoon=useMemo(reef,[]);
  const time=useMemo(()=>({value:0}),[]);
  useFrame(()=>{time.value=session.current.datClock});
  const surf=useMemo(()=>shader=>{
    shader.uniforms.surfClock=time;
    const inputs='uniform float surfClock; varying vec2 beach;\n';
    shader.vertexShader=inputs+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      beach=position.xz;
      float r=length(beach)-30.;
      transformed.y=mix(-.18+.045*sin(2.*surfClock+position.z+modelMatrix[3].z),position.y,smoothstep(16.,24.,r));
    `);
    shader.fragmentShader=inputs+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float reach=length(beach)-30.-1.2-.54*sin(surfClock*2.+beach.y*.28);
      float foam=exp(-abs(reach)*4.)*(.72+.23*sin(beach.x*16.+surfClock*4.));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.89,.99,.96),foam);
    `);
  },[time]);
  const land=useMemo(()=>beach(a,i),[a,i]);
  const stations=useMemo(()=>[ports[i]], [i]);
  useEffect(()=>()=>{land.dispose();lagoon.dispose()},[land,lagoon]);
  return <>
    <group position={[a.x,0,a.z]}>
      <mesh geometry={lagoon}><meshStandardMaterial vertexColors onBeforeCompile={surf}/></mesh>
      <mesh rotation-x={-Math.PI/2} position-y={.122}>
        <ringGeometry args={[29.35,30,96]}/><meshStandardMaterial color="#bf9465" roughness={.27}/>
      </mesh>
      <mesh geometry={land}><meshStandardMaterial vertexColors/></mesh>
      {[1,-1].map(s=><Sign key={s} text={a.name.toUpperCase()} color={navy} ink={ivory} width={5} height={.75} post={false} position={[-4.5,3.21,s*3.21]} rotation={s<0?Math.PI:0}/>)}
      <Sign text="BẾN DU THUYỀN" position={[-7.13,2.72,0]} rotation={Math.PI/2} width={3} height={.6} post={false} color={navy} ink={ivory}/>
      <Sign text="GA CÁP TREO" position={[-7.2,2.72,0]} rotation={-Math.PI/2} width={3} height={.6} post={false} color={navy} ink={ivory}/>
      <Sign text="CÁP TREO   •   24 m" position={[-27,1.62,2]} rotation={-Math.PI/2} width={3.6} height={.59} color={navy} ink={ivory}/>
      <Sign text="BẾN TÀU   •   35 m" position={[-9,1.62,2]} rotation={Math.PI/2} width={3.2} height={.59} color={navy} ink={ivory}/>
      <Sign text="BÃI TẮM   •   30 m" position={[-2,1.62,-2.4]} rotation={-Math.PI/2} width={3.2} height={.59} color={a.color} ink={ivory}/>
    </group>
    <group position={[snowPark.x,0,snowPark.z]}><WinterCrowd session={session} stations={stations} zone={a}/></group>
  </>;
}
export default function IslandTour({session}){
  const boats=useRef([]),root=useRef();
  const hull=useMemo(vessel,[]);
  const guests=useMemo(()=>batch(true,[160,500,300],true),[]);
  useEffect(()=>()=>{guests.dispose();hull.dispose()},[guests,hull]);
  useFrame(()=>{
    const car=session.current,p=car.onFoot??car;
    const shared=p.ride?.park?.kind==='yacht'&&p.ride.age!=null;
    const t=shared?p.ride.age:car.datClock;
    root.current.visible=p.x< -680;
    if(!root.current.visible)return;
    guests.update(api=>islands.forEach((a,i)=>{
      const age=t%crossing,b=yachtPose(i,age),node=boats.current[i];
      node.position.set(b.x,b.y,b.z);node.rotation.y=b.yaw;
      if(Math.hypot(p.x-b.x,p.z-b.z)<82){
        for(const s of [-1,1]){
          const u=Math.min(1,Math.max(0,(Math.min(age,crossing-age)-(s+1)*.63)/4));
          if(!shared||i!==0)person(api,{x:b.x+4*(1-u)+s*1.15*u*Math.cos(b.yaw),z:b.z-s*1.15*u*Math.sin(b.yaw)+s*(1-u)+(age>54?1-u:0)*2,
            y:.15+(b.y-.15)*u,yaw:u===1?b.yaw:age<6?Math.PI/2:-Math.PI/2,phase:u===1?'ride':'walk',walking:u<1},s<0?6:7,t,true);
          if(b.f>0&&b.f<1){
            api.origin(b.x,b.y,b.z,b.yaw);
            for(let j=0;j<9;j++)api.ball('#d5ffff',s*(2+j*.23),-1,2+j+.5*Math.sin(t*5+j),.48,.12,.91);
          }
        }
      }
      if(Math.hypot(p.x-a.x,p.z-a.z)>86)return;
      // Arriving guests clear the gangway along the north side of the pier.
      if(age<15)for(const s of [-1,1]){
        const u=Math.min(1,age/3);
        person(api,{x:a.x-40+Math.max(0,age-3)*1.48,z:a.z+s+2+u*3.4,y:.15,
          yaw:age<3?Math.PI:-Math.PI/2,walking:true},s<0?6:7,t,true);
      }
      api.origin(a.x,0,a.z);
      for(let j=0;j<68;j++){
        const angle=(j-34)*.045,r=31.7+.48*Math.sin(1.7*t+angle*7);
        api.ball('#e3fff8',r*Math.cos(angle),-.139,r*Math.sin(angle),.18+.2*Math.cos(j+t)**2,.023,.13+.41*Math.sin(j+t)**2);
      }
      if(p.water&&p.dive)diverTrail(api,p.x,p.z,p.facing,p.water.surface,p.dive.depth,t);
      for(let j=0;j<10;j++){
        const angle=(j-4.5)*.24+.09*Math.sin(t*.36+j),radius=36+3*Math.sin(j*3+t*.52);
        const x=a.x+radius*Math.cos(angle),z=a.z+radius*Math.sin(angle),yaw=-angle-1.57;
        const age=(t+j*3)%16,depth=Math.max(0,Math.min(1,age-2,7-age));
        if(depth)diverTrail(api,x,z,yaw,-.15,depth,t);
        const breath=age>7&&age<8?Math.sin((age-7)*Math.PI):0;
        person(api,{x,z,yaw,y:-1.47+.09*Math.sin(t*3+j)-depth+.15*breath,swim:true,walking:true},j,t,true);
      }
      for(let j=0;j<6;j++){
        const u=t*.12+j*1.047;
        person(api,{x:a.x-15+10*Math.sin(u),z:a.z+3*Math.cos(u),yaw:Math.atan2(-10*Math.cos(u),3*Math.sin(u)),y:.15,walking:true},j,t,true);
      }
    }));
  });
  return <group ref={root}>
    {guests.meshes.map(m=><primitive key={m.uuid} object={m}/>)}
    {islands.map((a,i)=><React.Fragment key={a.name}>
      <Beach a={a} i={i} session={session}/>
      <mesh ref={m=>{boats.current[i]=m}} geometry={hull}><meshStandardMaterial vertexColors/></mesh>
    </React.Fragment>)}
  </group>;
}
