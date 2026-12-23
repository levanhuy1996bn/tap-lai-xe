import Parish from './parish.jsx';
import React,{useEffect,useMemo,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import {BoxGeometry,Color,CylinderGeometry,InstancedMesh,Matrix4,MeshStandardMaterial,MeshBasicMaterial,Vector3} from 'three';
import {architecture} from './game/church-architecture.js';
import {flight,layout,steps,storey,stairWidth} from './game/parish-houses.js';
import {Sign} from './yard.jsx';

const styles={
  'nam-dinh':'arcade','anh-sao':'spire','an-binh':'mansard','thien-an':'terrace','duc-ba':'arcade',
  'thanh-giuse':'gable',fatima:'bell','la-vang':'tile','man-coi':'onion',
  'thanh-phero':'loggia','kito-vua':'pediment'
};
const sides=[-1,1];

function build(h,id,details){
  const [stone,cream,edge,slate]=architecture[id].colors;
  const w=h.half,style=styles[id],home=h.side===1;
  const colors={wall:home?cream:stone,cream,edge,slate,plaster:'#f6e9ce',wood:'#683927',
    oak:'#b87c49',sage:'#496e60',iron:'#233636',fabric:home?'#627d78':edge,
    wine:'#933441',linen:'#f7eddd',gold:'#dda24e',rail:'#73533c',column:style==='tile'?edge:cream};
  const rows={box:[],round:[],light:[]};
  const box=(c,x,y,z,a,b,d,roll=0)=>rows.box.push([c,x,y,z,a,b,d,roll]);
  const round=(c,x,y,z,r,b)=>rows.round.push([c,x,y,z,r,b,r,0]);
  const light=(c,x,y,z,a,b,d)=>rows.light.push([c,x,y,z,a,b,d,0]);
  function cross(x,y,z){
    box('gold',x,y,z,.13,1.6,.15);
    box('gold',x,y+.26,z,.97,.13,.15);
  }
  // Sun shades, transoms and deep reveals around the windows.
  function window(x,y,z,side=0,normal=1){
    function panel(c,u,v,t,a,b){
      if(side)box(c,x+t*side,y+v,z+u,.055,b,a);
      else box(c,x+u,y+v,z+t*normal,a,b,.055);
    }
    panel('edge',0,0,.146,2.35,2.32);
    panel('cream',0,0,.18,2.19,2.15);
    panel('#456677',0,0,.217,1.95,1.92);
    panel('cream',0,0,.25,.09,2);
    panel('cream',0,.48,.25,2,.09);
    panel('cream',0,-1.15,.26,2.51,.17);
    if(!side&&normal>0&&(style==='gable'||style==='spire')){
      for(const s of sides)box('cream',x+.54*s,y+1.33,z+.21,1.39,.16,.22,-s*.53);
    }
  }
  for(const level of [0,1]){
    const y=level*storey;
    layout(h,level,(x,z,a,d,b,c,base=0)=>{
      if(c==='rail'){
        box('rail',x,y+1.07,z,a,.12,d);
        const n=Math.ceil(Math.max(a,d)/.35);
        for(let j=0;j<n;j++){
          const t=(j+.5)/n-.5;
          box('iron',x+(a>d?t*a:0),y+.52,z+(a<d?t*d:0),.065,1.04,.065);
        }
      }else if(c==='column')round(c,x,y+b/2,z,.32,b);
      else if(details||c==='wall')box(c,x,y+base+b/2,z,a,b,d);
    });
    for(const s of sides){
      for(const x of [w-2.04,w-5]){
        window(s*x,y+1.87,7.5);
        if(details)window(s*x,y+1.87,7.5,0,-1);
      }
      for(const z of [-5.1,-2.14,2.14,5.1]){
        window(s*w,y+1.91,z,s);
        if(details&&level===0)window(s*w,y+1.91,z,-s);
      }
      for(const x of [w-2,w-5,2])window(s*x,y+1.91,-7.5,0,-1);
      box('edge',1.57*s,y+1.39,7.5,.19,2.81,.47);
      box('cream',s*(w-.14),y+2,7.57,.47,4,.36);
      if(details){
        for(const z of [-3.6,3.6]){
          for(const k of sides)box('wood',s*4,y+1.36,z+k*1.01,.37,2.72,.12);
          box('oak',s*4,y+2.68,z,.4,.17,2.17);
          const mid=s*(w+4)/2;
          box('edge',mid,y+3.74,z,2.24,.13,.77);
          light('#fff4cc',mid,y+3.63,z,2.14,.12,.66);
          box('wood',mid,y+.16,z+Math.sign(z)*3.68,w-4,.28,.12);
          for(let j=-3;j<=3;j++)box('linen',mid,y+.044,z+j,w-4,.016,.018);
        }
        for(const z of [-5.9,5.9])light('#ffe9b5',s*2.66,y+3.64,z,.57,.14,.57);
      }
    }
    box('edge',0,y+2.79,7.5,3.48,.23,.46);
    for(const s of sides){
      // Stone quoins, a recessed base and lamps on both sides of the entrance.
      for(let j=0;j<9;j++)box('cream',s*(w-.23),y+.22+j*.43,7.83,j%2?.86:.62,.39,.19);
      box('edge',s*(w+1.62)/2,y+.22,7.67,w-1.62,.44,.19);
      box('gold',s*2.13,y+2.25,7.93,.18,.8,.27);
      light('#ffeabe',s*2.13,y+2.28,8.1,.23,.48,.23);
      for(const x of [w-2.04,w-5]){
        const z=level?9.95:7.96;
        box('wood',s*x,y+.76,z,2.49,.35,.38);
        for(let j=-6;j<=6;j++){
          round('sage',s*x+j*.18,y+.99,z,.15,.24);
          round(j%3?'#d95945':'#ffde81',s*x+j*.18,y+1.13+.07*Math.sin(j*7),z,.09,.14);
        }
      }
      for(const x of [2.55,w-1])for(const dy of [.21,3.51,3.69])
        round('edge',s*x,dy,9.42,.43,.16);
    }
    for(const z of [-7.62,7.62])box('edge',0,y+3.85,z,w*2+.46,.29,.32);
    for(const s of sides)box('edge',s*w,y+3.85,0,.32,.29,15.27);
  }
  box('plaster',0,-.07,0,w*2,.2,15.2);
  box('cream',0,.022,23.5,5,.09,32);
  for(let i=0;i<29;i++)box('edge',0,.071,10+i,4.88,.012,.035);
  // Slab split around the stairwell. The lower stair is solid underneath.
  for(const s of sides)box('cream',s*(w+stairWidth)/2,3.89,0,w-stairWidth,.28,15);
  for(const s of sides)box('cream',0,3.89,s*(7.5+flight)/2,stairWidth*2,.28,7.5-flight);
  box('cream',0,3.89,8.69,2*w,.28,2.42);
  if(details){
    for(const r of h.rooms){
      const y=storey*r.level;
      if(r.type==='class'){
        const x=r.side*(w-.26);
        for(const k of sides){
          box('oak',x,y+1.88,r.z+k*2.25,.15,1.9,.12);
          box('oak',x,y+1.88+.89*k,r.z,.15,.11,4.62);
        }
        box('cream',x,y+1.81,r.z-1.65,.05,1.13,.07);
        box('cream',x,y+2.04,r.z-1.65,.05,.07,.77);
        for(const d of [-1,1])for(let j=0;j<2;j++){
          const px=r.side*(w-2.6-2*j);
          box(j?'wine':'sage',px,y+.865,r.z+d*1.7,.48,.07,.61);
          box('cream',px,y+.91,r.z+d*1.7,.44,.026,.58);
        }
      }
      if(r.type==='lounge'||r.type==='office'||r.type==='bed'){
        const px=r.side*(w-2.8);
        box('fabric',px,y+.064,r.z,4.41,.02,4.81);
        for(const d of sides)box('gold',px+d*2.04,y+.078,r.z,.06,.012,4.56);
      }
    }
    for(const y of [0,4])for(const s of sides){
      box('wood',s*3.86,y+.45,0,.1,.88,5.1);
      box('oak',s*3.79,y+.93,0,.14,.11,5.1);
      box('gold',s*3.86,y+2.21,0,.1,1.72,2.16);
      box('sage',s*3.78,y+2.21,0,.09,1.56,2);
      box('cream',s*3.71,y+2.21,0,.06,1.07,.09);
      box('cream',s*3.71,y+2.45,0,.06,.09,.69);
    }
    const tread=2*flight/steps;
    for(let i=0;i<steps;i++){
      const top=(i+1)*storey/steps,z=flight-(i+.5)*tread;
      box('oak',0,top/2,z,2.84,top,tread);
      box('wood',0,top+.016,z,2.84,.032,tread+.015);
      box('gold',0,top+.034,z+tread*.43,2.82,.01,.028);
      if(i%2===0)for(const s of sides)round('iron',s*1.28,top+.5,z,.039,1);
    }
    for(const s of sides)rows.box.push(['oak',s*1.28,3.12,0,.15,.14,Math.hypot(storey,flight*2),0,Math.atan2(storey,flight*2)]);
    for(const s of sides)box('wood',s*1.42,4.01,0,.17,.13,7.2);
    box('oak',0,1.94,-7.32,3.2,2.33,.1);
    box('sage',0,1.94,-7.24,2.93,2.06,.08);
    cross(0,1.93,-7.14);
    box('edge',0,4.048,5.61,2.54,.02,2.03);
  }
  // Roof silhouettes follow each sanctuary. The rectory has a smaller porch.
  const top=8.25,front=home?8.6:10.04;
  box('cream',0,7.96,0,2*w+.75,.31,15.82);
  function pitch(x,y,span,rise,z,depth,c){
    for(const s of sides){
      const angle=-s*Math.atan2(rise,span);
      box(c,x+s*span/2,y+rise/2,z,Math.hypot(span,rise)+.21,.28,depth,angle);
      box('cream',x+s*span/2,y+rise/2-.18,z+depth/2,Math.hypot(span,rise),.23,.3,angle);
    }
    for(let i=0;i<14;i++)box('wall',x,y+rise*(i+.5)/14,z,span*2*(1-i/14),rise/14+.01,depth-.78);
  }
  function crown(x,y,z,r,c){
    for(let j=0;j<10;j++)round(c,x,y+(j+.5)*r/10,z,r*Math.sqrt(1-(j/10)**2),r/10+.02);
    round('gold',x,y+r+.19,z,.22,.46);
  }
  if(style==='terrace'){
    for(let j=0;j<3;j++)box(j===1?'slate':'cream',0,8.24+j*.22,1,w*2+1.4,.22,18.6);
    for(const s of sides)for(let j=0;j<8;j++)box('slate',s*(4+j*.87),5.88,9.56,.16,4.46,.8);
    cross(0,9.47,9.57);
  }else if(style==='tile'){
    box('wood',0,8.07,.61,2*w,.31,17.1);
    box('wood',0,9.21,.61,2*w-6,.99,15.5);
    for(const s of sides){
      for(const x of [3,w-1.24]){
        round('edge',s*x,6,9.47,.2,4);
        for(let k=0;k<3;k++)box(k===1?'gold':'wood',s*x,7.51+k*.19,9.47,.61+k*.43,.18,.62+k*.26);
      }
      box('gold',s*3.11,9.25,8.41,5.42,.12,.15);
      for(let j=0;j<6;j++)box('edge',s*(1+j*1.31),9.23,8.41,.22,1.58,.3);
    }
    for(let k=0;k<2;k++){
      const r=w+1.1-3*k;
      for(let j=-14;j<=14;j++){
        const t=Math.abs(j/14);
        box('slate',r*j/14,8.32+k*1.62+1.5*(1-t)**2+1.02*t**8,.67,r/14+.05,.52,18.9-2*k);
        box('gold',r*j/14,8.18+k*1.62+1.5*(1-t)**2+1.02*t**8,10.13-k,r/14+.06,.14,.15);
      }
    }
    cross(0,12.03,8.97);
  }else if(style==='mansard'){
    for(let j=0;j<12;j++)box('slate',0,8.21+j*.23,.6,2*w+1-j*.28,.27,18-j*.32);
    for(const x of [-6,0,6]){
      box('wall',x,9.04,9.22,2.33,1.88,1.4);
      box('#365363',x,9.08,9.97,1.58,1.27,.12);
      pitch(x,9.96,1.4,.87,9.51,1.59,'edge');
    }
  }else{
    const tall=style==='spire'||style==='gable';
    pitch(0,top,w+.82,tall?3.8:2.19,.6,front*2-1.2,'slate');
    if(tall||style==='pediment'){
      const r=style==='pediment'?6.5:3.19;
      pitch(0,8.16,r,tall?4.74:2.94,front+.41,1.28,'edge');
      cross(0,9.56,front+1.1);
      if(style==='gable')for(const s of sides)pitch(s*7.3,8.18,2.75,3.09,front+.24,1.4,'edge');
      if(style==='spire')for(const s of sides)for(let i=0;i<8;i++)
        round('slate',s*(w-.57),8.7+i*.61,7.36,1.28-i*.15,.68);
    }else if(style==='onion'||style==='bell'){
      const r=style==='onion'?2.52:1.72;
      round('wall',0,10,6,r,3.59);
      crown(0,11.69,6,r,style==='onion'?'gold':'slate');
      cross(0,12.5+r,6);
    }else cross(0,11.27,front);
  }
  if(['arcade','loggia','bell','pediment'].includes(style)){
    const count=style==='loggia'?7:5,span=(w-.74)*2/count;
    for(let j=0;j<=count;j++)round('cream',(j-count/2)*span,6,9.57,.16,4);
    for(let j=0;j<count;j++)for(let k=0;k<14;k++){
      const a=Math.PI*(k+.5)/14;
      box('edge',(j+.5-count/2+Math.cos(a)/2)*span,6.5+Math.sin(a)*1.36,9.59,.37,.52,.47,a);
    }
  }
  const meshList=[];
  const mat=new MeshStandardMaterial({roughness:.86});
  for(const [key,list] of Object.entries(rows)){
    if(!list.length)continue;
    const geo=key==='round'?new CylinderGeometry(1,1,1,16):new BoxGeometry();
    const mesh=new InstancedMesh(geo,key==='light'?new MeshBasicMaterial():mat,list.length);
    const m=new Matrix4(),v=new Vector3(),tint=new Color();
    list.forEach(([c,x,y,z,a,b,d,r,slope],i)=>{
      mesh.setMatrixAt(i,(slope?m.makeRotationX(slope):m.makeRotationZ(r)).scale(v.set(a,b,d)).setPosition(x,y,z));
      mesh.setColorAt(i,tint.set(colors[c]??c));
    });
    mesh.receiveShadow=true;
    meshList.push(mesh);
  }
  return {meshList,dispose(){
    for(const mesh of meshList){
      mesh.geometry.dispose();
      if(mesh.material!==mat)mesh.material.dispose();
      mesh.dispose();
    }
    mat.dispose();
  }};
}

function House({h,site,session,reducedMotion}){
  const [near,setNear]=useState(false);
  useFrame(()=>{
    const p=session.current.onFoot??session.current;
    const next=Math.hypot(p.x-h.x,p.z-h.z)<(near?38:32);
    if(next!==near)setNear(next);
  });
  const model=useMemo(()=>build(h,site.id,near),[h,site,near]);
  useEffect(()=>()=>model.dispose(),[model]);
  return <group position={[h.x-site.x,0,h.z-site.z]}>
    {model.meshList.map(m=><primitive key={m.uuid} object={m}/>)}
    <Sign text={h.title.toUpperCase()+'  ·  '+site.name.toUpperCase()} position={[0,3.44,9.94]}
      width={6.1} height={.76} post={false} color="#203d39" ink="#ffdfa2"/>
    {near&&<>
      <Parish session={session} site={site} house={h} reducedMotion={reducedMotion}/>
      {h.side<0&&[-1,1].map(s=><Sign key={s} text={s<0?'KHAI TÂM  ·  Yêu thương':'THÊM SỨC  ·  Phục vụ'}
        position={[s*(h.half-.31),6.06,4.01]} rotation={-s*Math.PI/2} width={3.02} height={.57} fontSize={83} post={false} color="#496e60" ink="#fff6d6"/>)}
      {h.rooms.map(r=><Sign key={r.name} text={r.name} position={[r.side*3.84,storey*r.level+3.2,r.z]}
        width={2.26} height={.48} rotation={-r.side*Math.PI/2} post={false} color="#224740" ink="#fff1b8"/>)}
      <Sign text="TẦNG 2   ↑" position={[0,5.85,-7.29]} width={2.7} height={.56} post={false} color="#26463d" ink="#ffe7a9"/>
    </>}
  </group>;
}

export default function ParishHouses({site,session,reducedMotion}){
  return site.houses.map(h=><House key={h.side} h={h} site={site} session={session} reducedMotion={reducedMotion}/>);
}
