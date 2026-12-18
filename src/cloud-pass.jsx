import {passMaterial} from './strada/pass-material.js';
import {useAsset} from './strada/use-asset.js';
import {scenery} from './highland-scenery.js';
import React,{memo,useMemo,useEffect,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import {Sign} from './yard.jsx';
import * as T from 'three';
import {datRandom,datSurfacePoint} from './dat-geometry.js';

// Static scenery is baked into one vertex-coloured mesh per short road section.
// No individual React nodes, shadow maps or frame callbacks per post/tree.
function section(route,start,end,low){
  const {summit,width}=route.pass;
  const random=datRandom('may/'+start), pos=[],rgb=[],indices=[],uv=[],flex=[],surface=[];
  const color=new T.Color();
  let rock=0,wood=0;
  function vertex(x,y,z,tint,k=1){
    pos.push(x,y,z);flex.push(0);if(!low)surface.push(rock,wood);
    uv.push((x+.37*y)/5,(z+.62*y)/5);
    color.set(tint).multiplyScalar(k);
    rgb.push(color.r,color.g,color.b);
    return pos.length/3-1;
  }
  function quad(a,b,c,d){indices.push(a,b,c,a,c,d)}
  function solid(p,h,r,top,tint,n=5,depth=r){
    const base=pos.length/3;
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n+Math.PI/4,x=Math.cos(a)*r,z=Math.sin(a)*depth;
      vertex(p.x+x,p.y,p.z+z,tint,.65);
      vertex(p.x+x*top,p.y+h,p.z+z*top,tint);
      const j=base+i*2,k=base+(i+1)%n*2;
      // A tapered tip has one vertex per face. Skip the zero-area triangle.
      if(top)quad(j,j+1,k+1,k);
      else indices.push(j,j+1,k);
      if(top&&i>1)indices.push(base+1,j+1,j-1);
    }
  }
  // Keep the original strip and its random stream identical at every distance.
  const verge=datRandom('co-may/'+start),roots=[];
  const count=Math.ceil((end-start)/(low?3.35:1.6));
  let prev,rail,terrace;
  for(let i=0;i<=count;i++){
    const at=start+(end-start)*i/count,w=width(at);
    const point=d=>{const p=datSurfacePoint(summit,at,d);p.y=route.heightAt(p.x,p.z);return p};
    const center=point(0),fade=Math.min(1,at/260,(summit.length-at)/260);
    const crag=fade*(10+3*Math.sin(at*.084)+2*Math.cos(at*.17));
    const row=[];
    for(const [d,h,c] of [
      [-w-15,-23*fade,'#576452'],[-w-7,-8*fade,'#798448'],[-w-2,-1.4*fade,'#939849'],
      [-w-.5,-.06,'#a9a063'],[-w,0,'#b69e7c'],[-w+.32,0,'#ddc89f'],
      [-1.08,0,'#e7d2ad'],[-.65,0,'#dac399'],[0,0,'#c8b388'],
      [.65,0,'#dac399'],[1.08,0,'#e7d2ad'],[w-.3,0,'#ddc89f'],[w,0,'#b39872'],
      [w+.55,.08,'#888a45'],[w+1.8,1.25*fade,'#788337'],
      [w+3.3,crag*.48,'#746c58'],[w+6,crag,'#736f62'],[w+10,crag*1.17,'#859243'],[w+17,0,'#677638']
    ]){
      const p=point(d),outer=Math.abs(d)>w+.6;
      const y=d===-w-15?p.y-5:outer?center.y+h+fade*Math.sin(at*2.57+d)*Math.abs(h)*.12:p.y+h;
      const j=row.length;
      rock=j===15||j===16||j===0?1:0;
      row.push(vertex(p.x,y+.042,p.z,c,outer?.72+random()*.35:.93+random()*.12));
      if(prev&&j)quad(prev[j-1],prev[j],row[j],row[j-1]);
    }
    rock=0;
    if(!low&&fade>.05){
      for(const j of [3,12,13]){
        const a=row[j]*3,b=row[j+1]*3;
        const f=j===3?.15:verge()*.67+.12;
        const coord=k=>pos[a+k]+(pos[b+k]-pos[a+k])*f;
        roots.push({x:coord(0),y:coord(1),z:coord(2),cliff:j===13});
      }
    }
    prev=row;
    // Follow the contours below the cliff. Vertical risers and narrow earthen
    // rims share section boundaries and the road material.
    if((at>=1100&&at<=1800)||(at>=2400&&at<=2700)){
      const steps=[];
      const wave=Math.sin(at*.077)*.7;
      for(let j=0;j<(low?4:6);j++){
        const d=w+4+j*4.6+wave,y=center.y-2.8-j*4.9;
        for(const [out,up,col] of [[0,0,'#82993f'],[3.9,0,j%3===0?'#ddc656':'#aebd47'],[4,.18,'#cebc63'],[4.48,.18,'#788840'],[4.6,-4.9,'#79623c']]){
          if(low&&out===4.48)continue;
          const q=datSurfacePoint(summit,at,-d-out);
          const k=steps.length;
          // Tie the lowest riser into the actual hillside below it.
          const bottom=out===4.6&&j===(low?3:5);
          steps.push(vertex(q.x,bottom?Math.min(y+up,route.terrainAt(q.x,q.z)-6):y+up,q.z,col));
          if(terrace&&k)quad(terrace[k-1],steps[k-1],steps[k],terrace[k]);
        }
      }
      terrace=steps;
    }
    if(at>1468&&at<1476){
      for(let j=0;j<6;j++){
        const p=point(2.12+j*.27);
        solid({...p,y:p.y-.06},.32+j*.21,.21+j*.087,.52,j%2?'#8b6749':'#645443',5);
      }
    }
    // Two exposed bends, with a gap for the viewing bay.
    if((at>960&&at<1130)||(at>2080&&at<2270)){
      const p=point(-w-.16);
      const a=vertex(p.x,p.y+.51,p.z,'#84908b');
      const b=vertex(p.x,p.y+.77,p.z,'#d4d7cb');
      if(rail)quad(rail.a,rail.b,b,a);
      rail={a,b};
      if(i%2===0)solid({...p,y:p.y-.1},.75,.088,1,'#818880',4);
    }
    if(i===count||at<16||at>summit.length-16)continue;
    for(const side of [-1,1]){
      const p=point(side*(w+.29));
      if(i%Math.max(1,Math.round(count/((at>960&&at<1130)||(at>2080&&at<2270)?16:8)))===0){
        solid({...p,y:p.y-.13},.91,.14,.86,'#fff6db',4);
        solid({...p,y:p.y+.78},.21,.123,1,'#d82c1d',4);
      }
      if(i%3===1){
        const r=.13+random()*.38;
        rock=1;
        solid({...p,y:p.y-.17},r*1.2,r,.43,'#635e50');
        rock=0;
      }
      if(!low){
        for(let k=0;k<4;k++){
          const q=point(side*(w-random()*.48));
          solid({...q,y:q.y+.035},.025+random()*.04,.025+random()*.055,0,'#a49373',3);
        }
      }
    }
    if(i%7===2&&fade===1){
      const p=point(w+6);
      p.y=center.y+crag-1.8;
      const h=3+random()*6;
      const first=flex.length;
      wood=1;
      solid(p,h,.28,.48,'#604936');
      wood=0;
      for(let j=0;j<3;j++)solid({...p,y:p.y+h*(.34+.22*j)},h*.58,h*(.34-.06*j),0,['#294f3b','#356145','#4c7446'][j],7);
      for(let k=first;k<flex.length;k++)flex[k]=Math.round(255*((pos[k*3+1]-p.y)/(1.36*h))**2);
    }
  }
  const baseCount=indices.length;
  for(const root of roots){
    const {x,y,z,cliff}=root;
    if(cliff&&verge()>.45){
      rock=1;
      const r=.25+verge()*.58;
      solid({x,y:y-r*.78,z},r*1.23,r,.43,'#787362',5,r*.72);
      solid({x:x+r*.36,y:y-r*.53,z:z+r*.49},r*.84,r*.73,.39,'#938570',5,r*.68);
      rock=0;
    }
    const tone=verge()<.32?'#c5ae61':cliff?'#789344':'#94a653';
    for(let n=0;n<12;n++){
      const angle=n*2.4,c=Math.cos(angle),s=Math.sin(angle);
      const span=verge()*.23,h=(.21+verge()*.43)*(cliff?1.32:1);
      const px=x+span*c,pz=z+span*s;
      const a=vertex(px-.056*s,y-.09,pz+.056*c,tone,.43);
      vertex(px+.056*s,y-.09,pz-.056*c,tone,.68);
      vertex(px+c*.25,y+h,pz+s*.25,tone,1.18);
      flex[a+2]=97;
      indices.push(a,a+1,a+2);
    }
  }
  const g=new T.BufferGeometry();
  g.userData.baseCount=baseCount;
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  if(!low)g.setAttribute('surfaceKind',new T.Uint8BufferAttribute(surface,2));
  g.setAttribute('canopy',new T.Uint8BufferAttribute(flex,1,true));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

const Landmark=memo(function Landmark({route,id,low}){
  const g=useMemo(()=>scenery(route,id,low),[route.pass,id,low]);
  useEffect(()=>()=>g.dispose(),[g]);
  const {x,z,angle}=route.pass.sites[id];
  return <mesh geometry={g} position={[x,route.heightAt(x,z),z]} rotation-y={-angle} receiveShadow>
    <meshLambertMaterial vertexColors side={T.DoubleSide}/>
  </mesh>;
});

function Stream({route}){
  const geometry=useMemo(()=>{
    const {river}=route.pass,positions=[],colors=[],indices=[];
    const n=Math.ceil(river.length/3);
    for(let i=0;i<=n;i++){
      const at=river.length*i/n;
      for(const [offset,tint] of [[-11,0x6b823f],[-8,0x938862],[-5,0xb6d4bd],[-4,0x579b9c],[0,0x357885],[4,0x579b9c],[5,0xb6d4bd],[8,0x938862],[11,0x6b823f]]){
        const {x,z}=datSurfacePoint(river,at,offset);
        const index=positions.length/3;
        positions.push(x,route.heightAt(x,z)-(Math.abs(offset)===11?.32:Math.abs(offset)===8?.05:.81),z);
        colors.push(...new T.Color(tint).toArray());
        if(i&&offset!==-11)indices.push(index-10,index-1,index,index-10,index,index-9);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  },[route.pass]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <mesh geometry={geometry}><meshLambertMaterial vertexColors side={T.DoubleSide}/></mesh>;
}

const Strip=memo(function Strip({route,start,low,material,near}){
  const geometry=useMemo(()=>section(route,start,Math.min(start+100,route.pass.summit.length),low),[route.pass,start,low]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  React.useLayoutEffect(()=>{
    geometry.setDrawRange(0,near?geometry.index.count:geometry.userData.baseCount);
  },[geometry,near]);
  return <mesh geometry={geometry} material={material} receiveShadow/>;
});

export default memo(function CloudPass({route,low,session}){
  const {warning}=route.pass;
  const focus=()=>session.current.onFoot??session.current;
  const [center,setCenter]=useState(()=>({x:focus().x,z:focus().z}));
  useFrame(()=>{
    const {x,z}=focus();
    if(Math.abs(x-center.x)>45||Math.abs(z-center.z)>45)setCenter({x,z});
  });
  const grain=useMemo(()=>{
    const rng=datRandom('gravel'),data=new Uint8Array(128*128*4);
    for(let i=0;i<data.length;i+=4){
      const v=255-52*rng()-(rng()<.06?56:0);
      data.set([v,v,v,255],i);
    }
    const tex=new T.DataTexture(data,128,128);
    tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.generateMipmaps=true;
    tex.minFilter=T.LinearMipmapLinearFilter;
    tex.magFilter=T.LinearFilter;
    tex.needsUpdate=true;
    return tex;
  },[]);
  useEffect(()=>()=>grain.dispose(),[grain]);
  // 190 m far plane + half a chunk + diagonal travel before refreshing.
  const chunks=useMemo(()=>{
    const result=[],road=route.pass.summit;
    for(let start=0;start<road.length;start+=100){
      const p=datSurfacePoint(road,Math.min(start+50,road.length),0);
      const distance=Math.hypot(p.x-center.x,p.z-center.z);
      if(distance<345)result.push({start,near:distance<151});
    }
    return result;
  },[route.pass,center]);
  const detailed=chunks.length>0&&!low;
  const stone=useAsset(detailed?'schist.png':null)?.map;
  const wood=useAsset(detailed?'bark.png':null)?.map;
  const material=useMemo(()=>passMaterial(grain,stone,wood),[grain,stone,wood]);
  useEffect(()=>()=>material.dispose(),[material]);
  return <group>
    {center.z>-1690&&center.z<-700&&<Stream route={route}/>}
    {chunks.map(({start,near})=><Strip key={start} near={near} start={start} route={route} material={material} low={low}/>)}
    {Math.hypot(center.x-warning.x,center.z-warning.z)<260&&<Sign text="ĐÁ RƠI · ĐI CHẬM" color="#ffcd4f" ink="#422b18" width={2.34} height={.56}
      position={[warning.x,route.heightAt(warning.x,warning.z)+1.48,warning.z]} rotation={-warning.angle-Math.PI/2}/>}
    {route.pass.sites.map((site,i)=>{
      if(Math.hypot(site.x-center.x,site.z-center.z)>260)return null;
      const offset=i===2?-7:i>=9&&i!==10?-3.85:6;
      const x=site.x-Math.sin(site.angle)*offset,z=site.z+Math.cos(site.angle)*offset;
      return <React.Fragment key={site.id}>
        {[0,2,5,6,7,8,10].includes(i)&&<Landmark route={route} id={i} low={low}/>}
        <Sign text={site.label.toUpperCase()} color="#1c594b" ink="#fff7d8"
        position={[x,route.heightAt(x,z)+1.48,z]} rotation={-site.angle-Math.PI/2} width={3.1} height={.82}/></React.Fragment>;
    })}
  </group>;
});
