import {coat} from './snow-cover.js';
import React,{useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {Color,Object3D,IcosahedronGeometry,BufferGeometry,Float32BufferAttribute} from 'three';
import {airAt,bendAt,crown,noise,senTrees,shelterAt} from './game/landscape.js';
import {facades} from './lake-district.js';
import {monthAt} from './map-season.js';
import {bankHeight} from './sen-ground.js';

const foliage=['#397d45','#669a3d','#81ab46','#427648'];
const flower=['#f6c759','#e6776a','#ffe6be','#e198ba'];
const palette=['#dca533','#c46b24','#a64d22','#aa7b38'];
const autumn=palette.map(c=>new Color(c));
const stems=['#72503a','#76863a','#8f7046'];
const samples=Array.from({length:128},(_,i)=>[noise(i),noise(i+151),noise(i+281)]);

// A branch carries a dark core and sunlit sprays. All branches share one buffer.
function clusterGeometry(){
  const pos=[],colors=[];
  function lobe(seed,x,y,z,r,shade){
    const g=new IcosahedronGeometry(1,seed===0?1:0),v=g.attributes.position;
    for(let i=0;i<v.count;i++){
      const dx=v.getX(i),dy=v.getY(i),dz=v.getZ(i);
      const k=r*(1+.15*Math.sin(7*dx+seed)*Math.cos(9*dy-4*dz));
      pos.push(x+dx*k,y+dy*k*.82,z+dz*k);
      const light=shade*(.95+.14*dy);
      colors.push(light,light,light*.94);
    }
    g.dispose();
  }
  lobe(0,0,0,0,.78,.61);
  for(let i=1;i<=23;i++){
    const a=i*2.4,h=2*(i/24)-1,r=.71*Math.sqrt(1-h*h);
    lobe(i,Math.sin(a)*r,h*.61,Math.cos(a)*r,.22+.2*noise(i),.85+.29*h+.24*noise(44+i));
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(pos,3));
  g.setAttribute('color',new Float32BufferAttribute(colors,3));
  g.computeVertexNormals();g.computeBoundingSphere();
  return g;
}

export function SeasonGrove({session,low,reduced=false,preview}){
  const clusters=useMemo(clusterGeometry,[]);
  React.useEffect(()=>()=>clusters.dispose(),[clusters]);
  const wood=useRef(),green=useRef(),blades=useRef(),bits=useRef(),flag=useRef();
  const next=useRef(-1);
  const [o,tint]=useMemo(()=>[new Object3D(),new Color()],[]);
  useFrame(({camera,clock})=>{
    const now=clock.elapsedTime;
    if(now<next.current)return;
    next.current=now+1/(reduced?3:low?15:30);
    const car=session?.current,actor=car?.onFoot??car;
    const t=reduced?0:preview?.time??car?.datClock??now;
    const month=preview?.month??monthAt(car);
    const wet=preview?.rain??car?.roadWet??0;
    let moving=0;
    const groups=[wood.current,green.current,blades.current,bits.current,flag.current];
    for(const mesh of groups)mesh.count=0;
    function put(mesh,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
      const i=mesh.count;
      if(i>=mesh.instanceMatrix.count)return;
      o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');o.scale.set(w,h,d);o.updateMatrix();
      mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,color.isColor?color:tint.set(color));mesh.count++;
    }
    for(const tree of senTrees){
      const {x,z,kind,seed}=tree;
      const range=Math.hypot(camera.position.x-x,camera.position.z-z);
      if(range>190)continue;
      const close=range<(low?27:48);
      const air=airAt(t,x,z,Math.max(wet,car?.climate?.gust??0),0,preview);
      const cover=shelterAt(x,z,air,facades);
      const w=airAt(t,x,z,Math.max(wet,car?.climate?.gust??0),cover,preview);
      if(reduced)w.speed=w.x=w.z=0;
      const leaf=crown(month,seed,kind!==0||seed%4===0);
      const height=3.25+noise(seed)*1.2;
      const bend=bendAt(t,x,z,1,w,kind),tx=x+bend*w.dx,tz=z+bend*w.dz;
      const radius=kind===1?.054:.164;
      const leanAngle=Math.atan2(bend,height);
      put(wood.current,stems[kind],(x+tx)/2,height/2+.06,(z+tz)/2,radius,Math.hypot(height,bend),radius,
        leanAngle,Math.atan2(w.dx,w.dz),0);
      const branches=kind===2?9:7;
      for(let i=0;i<branches;i++){
        const a=i*2.4+seed,s=Math.sin(a),c=Math.cos(a),u=i/branches;
        const r=kind===1?.57:kind===2?1.25:1.16-u*.6;
        const dy=kind===2?.16+.18*Math.sin(t*2+i)*w.speed*.17:.54+u*.81;
        const by=height-(kind===2?0:1.12*(1-u));
        const bx=x+(tx-x)*by/height,bz=z+(tz-z)*by/height;
        const sway=.054*w.speed*Math.sin(t*1.46-.16*x-.08*z-.8+u);
        const ex=bx+r*s+w.dx*sway,ez=bz+r*c+w.dz*sway;
        const len=Math.hypot(ex-bx,ez-bz);
        put(wood.current,stems[kind],(bx+ex)/2,by+dy/2,(bz+ez)/2,.046,Math.hypot(len,dy),.046,
          Math.atan2(len,dy),Math.atan2(ex-bx,ez-bz));
        const hue=palette[(seed+i)%4];
        const leafy=noise(seed*97+i)<leaf.density;
        if(leafy){
          tint.set(foliage[(seed+i)%4]).lerp(autumn[(seed+i)%4],leaf.tint);
          const size=(kind===1?.53:1.08)*(.71+.29*leaf.density);
          put(green.current,tint,ex,by+dy,ez,kind===2?.45:size,kind===2?.2:size*1.12,kind===2?1.6:size,.17,a);
        }
        if(!close)continue;
        for(let k=0;k<(low?3:11);k++){
          if(!leafy||noise(i*71+k+seed)>leaf.density)continue;
          const [j,b,v]=samples[11*i+k],f=Math.sin(t*6.1+v*42)*w.speed*.1;
          const spread=kind===1?.55:1;
          tint.set(foliage[(i+k)%4]).lerp(autumn[(seed+i)%4],leaf.tint);
          put(bits.current,tint,ex+(j-.5)*2*spread,by+dy+(b-.5)*1.72*spread,ez+(v-.5)*2*spread,
            .102,.024,.196,f,a+k,f+.36);
        }
        if(leaf.buds>.2)put(bits.current,'#c2db68',ex,by+dy+.06,ez,.08,.11,.08);
        if(leafy&&!reduced&&leaf.fall>.04&&moving<(low?24:100)&&noise(seed+i)<leaf.fall){
          const p=(t*(.14+.035*u)+noise(i*31+seed))%1;
          const lx=ex+w.x*p*2.6+Math.sin(p*14)*.29,lz=ez+w.z*p*1.8+Math.sin(p*11)*.19;
          const water=Math.abs(lx+480)<28&&Math.abs(lz-326)<24;
          const floor=water?.219+.011*Math.sin(.7*lx+1.3*lz-t*1.6):bankHeight(lx,lz)??(z===241?.151:.08);
          const h=Math.max(0,1-p*1.27);
          if(!facades.some(([a,b,width])=>Math.abs(lx-a)<width/2&&Math.abs(lz-b)<6.5))
            put(bits.current,hue,lx,floor+h*(by+dy-floor),lz,.082,.012,.145,h*31,a+p*6,h*17);
          moving++;
        }
      }
      const ground=z===241?.148:.063;
      if(leaf.tint>.1&&leaf.density<.96){
        for(let j=0;j<(close?20:4);j++){
          const [a,b,c]=samples[(j+seed*3)%128];
          const lx=x+(a-.5)*4,lz=z+(b-.5)*(z===241?1.3:3.5);
          const lift=actor&&!reduced&&wet<.35?Math.max(0,1-Math.hypot(actor.x-lx,actor.z-lz)/4)*Math.min(1,Math.abs(actor.speed??0)/6):0;
          put(bits.current,palette[j%4],lx+w.dx*lift,ground+.02+lift*(.5+c),lz+w.dz*lift,close?.1:.3,.012,close?.18:.33,lift*4,a*7,b*lift);
        }
      }
      if(!close||z===241)continue;
      for(let j=0;j<(low?27:92);j++){
        const [a,b,c]=samples[(j+seed)%128];
        const gx=x+(a-.5)*4,gz=z+(b-.5)*6;
        const bloom=j%8===0,h=bloom?.44:.11+.24*c;
        const angle=.095*w.speed*(.75+.55*Math.sin(t*2.2-gx*.84-gz*.54));
        const yaw=Math.atan2(w.dx,w.dz),lean=Math.sin(angle)*h;
        put(blades.current,foliage[j%4],gx+w.dx*lean*.5,ground+h*Math.cos(angle)*.5,gz+w.dz*lean*.5,.034,h,.027,angle,yaw);
        if(bloom){
          if(leaf.buds>.2&&w.speed>2.4&&j%16===0){
            const fall=(t*.47+a)%1;
            put(bits.current,flower[j/8%4],gx+w.x*.23*fall,ground+.02+h*(1-fall),gz+w.z*.23*fall,.036,.009,.05,fall*7,yaw);
          }
          const size=.038+.06*leaf.buds;
          put(bits.current,flower[j%4+Math.floor(j/8)%4],gx+w.dx*lean,ground+h*Math.cos(angle),gz+w.dz*lean,size,.04,size,angle+.1*Math.sin(t*6+j),yaw);
        }
      }
    }
    const wind=airAt(t,-513,306,Math.max(wet,car?.climate?.gust??0),0,preview);
    if(reduced)wind.speed=0;
    put(wood.current,'#b1b8b2',-513,2.1,306,.044,4.2,.044);
    for(let i=0;i<16;i++){
      const d=.055+i*.107,f=Math.sin(5*t-d*5)*d*wind.speed*.018;
      put(flag.current,i<5?'#f3ba49':'#b52d31',-513+d*wind.dx-f*wind.dz,3.68-d*.14/(1+wind.speed),306+d*wind.dz+f*wind.dx,
        .04,.87,.126,0,Math.atan2(wind.dx,wind.dz));
    }
    for(const mesh of groups)if(mesh.count){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
  });
  return <>
    <instancedMesh ref={wood} args={[null,null,240]} frustumCulled={false}><cylinderGeometry args={[.78,1,1,7]}/><meshStandardMaterial onBeforeCompile={coat}/></instancedMesh>
    <instancedMesh ref={green} args={[clusters,null,210]} frustumCulled={false} castShadow={!low}><meshStandardMaterial onBeforeCompile={coat} vertexColors roughness={.96}/></instancedMesh>
    <instancedMesh ref={blades} args={[null,null,2100]} frustumCulled={false}><coneGeometry args={[1,1,4]}/><meshStandardMaterial/></instancedMesh>
    <instancedMesh ref={bits} args={[null,null,2800]} frustumCulled={false}><octahedronGeometry/><meshStandardMaterial/></instancedMesh>
    <instancedMesh ref={flag} args={[null,null,16]} frustumCulled={false}><boxGeometry/><meshStandardMaterial/></instancedMesh>
  </>;
}
