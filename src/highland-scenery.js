import {markCrowns,seasonPart} from './map-season.js';
import * as T from 'three';
import {datRandom,datPoint} from './dat-geometry.js';

// Bake all opaque props at one landmark into a single local vertex buffer.
export function scenery(route,id,low){
  const site=route.pass.sites[id],random=datRandom('hamlet-'+id);
  const crowns=[],pos=[],colors=[],tint=new T.Color();
  const {angle}=site,c=Math.cos(angle),s=Math.sin(angle);
  const ground=(x,z)=>route.heightAt(site.x+c*x-s*z,site.z+s*x+c*z);
  const y0=ground(0,0);
  const h=(x,z)=>ground(x,z)-y0;
  function face(a,b,d,e,color){
    tint.set(color);
    for(const p of e?[a,b,d,a,d,e]:[a,b,d]){
      pos.push(...p);colors.push(tint.r,tint.g,tint.b);
    }
  }
  function block(x,y,z,w,height,depth,color,rise=0,top=1){
    const layer=(k,r)=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>
      [x+w*u*r/2,y+height*k+rise*v/2,z+depth*v*r/2]);
    const a=layer(0,1),b=layer(1,top);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      face(a[i],a[j],b[j],b[i],color);
    }
    face(...b,color);
  }
  function crown(x,y,z,r,color,n=7){
    const ring=(i,k)=>[x+r*Math.cos(2*Math.PI*i/n)*k,y+(1-k)*r*1.8,z+r*Math.sin(2*Math.PI*i/n)*k];
    for(let i=0;i<n;i++){
      face(ring(i,1),ring(i,.64),ring(i+1,.64),ring(i+1,1),color);
      face(ring(i,.64),[x,y+r,z],ring(i+1,.64),null,color);
      face(ring(i,1),ring(i+1,1),[x,y-r*.67,z],null,color);
    }
  }
  const wood='#805236',tile='#be5536',jade='#27867b';
  function tree(x,z,fruit=false){
    const y=h(x,z),r=1.25+random()*.86;
    block(x,y-.35,z,.3,2.6,.28,wood);
    const start=pos.length/3;
    crown(x,y+2.45,z,r,random()>.5?'#588439':'#387344',low?5:8);
    crowns.push(seasonPart(start,pos.length/3-start,x,y+2.45,z));
    if(fruit&&Math.abs(z)<48)for(let j=0;j<(low?2:4);j++){
      const a=random()*Math.PI*2;
      crown(x+Math.cos(a)*r*.94,y+2.5+random()*.27,z+Math.sin(a)*r*.94,.145,'#ff9824',4);
    }
  }
  function hut(x,z,i,stall){
    const y=h(x,z),side=Math.sign(z),roof=[tile,jade,'#d18d38','#824335'][i%4];
    block(x,y-.6,z,5.7,3.9,5.2,i%2?'#f5d79d':'#e8bb82');
    for(const k of [-1,1]){
      block(x,y+3.91,z+k*1.59,6.5,.21,3.2,roof,-k*1.5);
      block(x+1.75*k,y+1.13,z-side*2.63,1.2,1.22,.13,'#314b4b');
      block(x+1.75*k,y+1.13,z-side*2.72,.06,1.22,.08,'#f1d79e');
      block(x+2.59*k,y-.2,z-side*4.84,.15,2.8,.15,wood);
    }
    block(x,y+4.65,z,6.7,.18,.24,'#7c4031');
    block(x,y,z-side*2.62,1.36,2.48,.13,'#694032');
    block(x,y+2.71,z-side*3.81,5.99,.16,2.94,roof,side*.7);
    if(stall){
      block(x,y,z-side*4.15,4.6,.86,1.2,wood);
      for(let k=-2;k<=2;k++){
        block(x+k*.86,y+.86,z-side*4.15,.82,.22,.91,'#d59753');
        crown(x+k*.86,y+1.1,z-side*4.15,.37,['#eb6137','#92ae40','#ffbe32'][Math.abs(k)],5);
      }
    }
  }
  if(id===5||id===8||id===6){
    const side=id===5?-1:1;
    for(let i=0;i<(id===6?2:6);i++){
      const x=id===5?-18-i*8:i*8-7;
      hut(x,side*11.5,i,id!==8);
      tree(x-3.6,side*8);
    }
    if(id===6){
      block(0,h(0,-10)-.42,-10,38,.46,14,'#b4a482');
      for(const x of [-8,0,8]){
        block(x,.1,-16,.3,3,.3,wood);
        block(x,3,-16,8.1,.22,3.2,jade,-.5);
        block(x,.53,-15.5,3,.19,.66,wood);
        for(const a of [-1,1])block(x+a,.04,-15.5,.24,.53,.5,'#544036');
      }
      for(let i=-4;i<=4;i++)block(i*3.6,h(i*3.6,-10)+.07,-10,.14,.04,6,'#fff0c4');
    }
  }
  if(id===8||id===10||id===6){
    for(let i=-6;i<=6;i++)for(let j=0;j<6;j++){
      const x=i*9,z=(id===8?-1:1)*(22+j*8);
      const y=h(x,z);
      block(x,y-.68,z,9,.75,8,'#83743b');
      block(x,y+.07,z,8.7,.14,7.65,id===8?['#baca59','#d9b944','#96b144'][(i+6+j)%3]:'#849c46');
      if(id===10){tree(x-2,z,true);if(!low)tree(x+2,z+2,true)}
      else for(let k=-2;k<=2;k++)block(x,y+.19,z+k*1.4,8.5,.24,1.01,id===8?'#dbca56':'#528138',0,.88);
    }
  }
  if([5,6,7,8,10].includes(id)){
    // Windbreaks, fence rails and wildflowers along the edge of the fields.
    const side=id===5||id===10?1:-1;
    const start=id===5?-60:-50,end=id===5?-16:50;
    for(let x=start;x<end;x+=4){
      const z=side*(id===6?20:8),y=h(x,z);
      block(x,y-.15,z,.16,1.12,.16,wood);
      for(const up of [.37,.78])block(x+2,y+up,z,4,.115,.09,'#c89756');
      if(x%3===0)tree(x,z+side*3,id===10);
      for(let k=0;k<(low?2:6);k++){
        const a=x+random()*4,b=z-side*random()*1.5;
        crown(a,h(a,b)+.14,b,.32+random()*.33,'#6e943e',4);
        crown(a,h(a,b)+.49,b,.14,k%2?'#ffbf32':'#f5e7c8',3);
      }
    }
    if(id!==5)for(let x=-70;x<=70;x+=7)tree(x,side*(id===8?70:31+random()*5));
  }
  if(id===6||id===5){
    // Tea tables with parasols and low stools, facing the road.
    for(const x of (id===6?[8,13,18]:[-15,-26,-37,-48])){
      const z=id===6?8:-6,y=h(x,z);
      block(x,y,z,.12,2.55,.12,wood);
      block(x,y+.79,z,1.32,.09,.82,'#edb76d');
      block(x,y+2.38,z,3,.73,3,x%2?'#e25532':'#efa835',0,.06);
      for(const k of [-1,1])block(x+k,y,z,.46,.42,.46,jade);
    }
  }
  if(id===7){
    // A basalt shelf above the outer bank, with ribbons of water and foam.
    const river=route.pass.river;
    let nearest=Infinity,bank=18;
    for(let i=0;i<river.length;i+=2){
      const q=datPoint(river,i),d=Math.hypot(q.x-site.x,q.z-site.z);
      if(d<nearest){nearest=d;bank=(q.z-site.z)*c-(q.x-site.x)*s}
    }
    for(let i=-7;i<=7;i++){
      const x=i*2.7,z=bank+10+random()*3;
      const y=h(x,z),height=16-Math.abs(i)*1.65+random()*2;
      block(x,y-2,z,5,height+2,11,i%2?'#646b56':'#737765',0,.68);
      crown(x,y+height,z,2.3,'#6b893d');
    }
    for(let i=-13;i<=13;i++){
      const x=i*2.4;
      if(Math.abs(i)>2){
        const z=bank+4+random()*2;
        crown(x,h(x,z),z,1.3+random()*2,'#67715f');
        if(i%2)tree(x,z+1);
      }
    }
    for(let i=-5;i<=5;i++){
      const x=i*.78,y=h(x,bank),z=bank+5.1+random()*.42;
      block(x,y-1,z,1,15+random()*1.2,1.45,i%3?'#a1ddda':'#e1f6eb',0,.77);
      for(let j=0;j<3;j++)crown(x+random(),y-.7,bank+4-j,.45+random()*.55,'#e1f7ee',5);
    }
  }
  if(id===0){
    block(0,-.755,0,20,.55,7.5,'#888479');
    for(const side of [-1,1]){
      block(0,.595,side*3.55,20,.23,.22,'#ddd7bd');
      for(let x=-9;x<=9;x+=3)block(x,-.09,side*3.55,.25,.8,.23,'#bdb7a4');
      for(const x of [-11,11]){
        block(x,-1,side*3.94,.64,8,.72,'#ac4834');
        block(x,6.9,0,.64,.54,8.6,'#933d2b');
      }
      const sag=x=>1.88+.041*x*x;
      for(let x=-19;x<19;x++){
        const a=Math.abs(x)>11?7-(Math.abs(x)-11)*.82:sag(x);
        const b=Math.abs(x+1)>11?7-(Math.abs(x+1)-11)*.82:sag(x+1);
        const z=side*3.86;
        face([x,a,z],[x+1,b,z],[x+1,b+.15,z],[x,a+.15,z],'#303b43');
        if(x%2===0)block(x,.42,z,.075,a-.42,.075,'#434f57');
      }
      block(0,-.54,side*3.76,25,.55,.35,'#80432b');
    }
  }
  if(id===2){
    block(0,-1.55,-8.8,13,1.6,3.6,wood);
    for(let i=-6;i<=6;i++)block(i,0,-10.4,.11,1.1,.11,'#542f23');
    block(0,1.06,-10.4,13,.13,.16,'#e3ae62');
    for(const x of [-2,2])for(const z of [-7.7,-10])block(x,0,z,.21,3,.21,wood);
    block(0,2.9,-8.85,6,1.87,4.4,'#c25534',0,.11);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  markCrowns(g,crowns);
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();
  return g;
}

// Two immutable low-detail silhouettes shared across the pass traffic pool.
const models=new Map();
export function passVehicle(vehicle){
  if(models.has(vehicle.id))return models.get(vehicle.id);
  const {halfWidth:w,front:f,rear:r}=vehicle.body;
  const pos=[],rgb=[];
  function add(g,x,y,z,color){
    const p=g.translate(x,y,z).attributes.position,t=new T.Color(color);
    for(let i=0;i<g.index.count;i++){
      const j=g.index.getX(i);
      pos.push(p.getX(j),p.getY(j),p.getZ(j));rgb.push(t.r,t.g,t.b);
    }
    g.dispose();
  }
  const box=(x,y,z,a,b,d,color)=>add(new T.BoxGeometry(a,b,d),x,y,z,color);
  const cargo=vehicle.id==='dat-truck'||vehicle.commercial;
  const van=vehicle.id==='dat-van'||cargo,paint=vehicle.paint;
  const height=cargo?2.72:vehicle.wheelbase>4?3.12:van?2.17:1.65;
  const radius=vehicle.wheelRadius??.34;
  box(0,.71,(f+r)/2,w*2,.89,r-f,paint);
  box(0,(1+height)/2,(f+r+.72)/2,w*1.91,height-1,r-f-.76,'#293a40');
  box(0,height,(f+r+.72)/2,w*1.98,.13,r-f-.74,paint);
  if(van){
    const span=(r-f)*.62;
    box(0,(height+1)/2,r-span/2,w*1.96,height-1,span,paint);
  }
  box(0,.68,f,w,.34,.08,'#26343e');
  for(const k of [-1,1]){
    box(k*w*.72,.87,f,.38,.18,.1,'#fff2c1');
    box(k*w*.82,.82,r,.22,.42,.08,'#c34032');
    box(k*w*.95,1.55,f+1.92,.08,height-1,.17,paint);
    for(const z of [0,-vehicle.wheelbase]){
      add(new T.CylinderGeometry(radius,radius,.22,9).rotateZ(Math.PI/2),k*w*.91,radius,z,'#24272b');
      add(new T.CylinderGeometry(.18,.18,.03,8).rotateZ(Math.PI/2),k*(w+.04),radius,z,'#9fa8a9');
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.computeVertexNormals();
  models.set(vehicle.id,g);
  return g;
}
