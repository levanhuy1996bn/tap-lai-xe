import {namDinh} from './nam-dinh.js';
import {sanctuaries} from './sanctuary.js';
import {architecture,facade} from './church-architecture.js';
import {furnishChurch} from './church-interior.js';
import {BoxGeometry,BufferGeometry,Color,CylinderGeometry,DodecahedronGeometry,
  Float32BufferAttribute,Matrix4,Shape,ShapeGeometry,TorusGeometry,Vector3} from 'three';

// Bake the masonry and glass separately. Repeated ornaments cost no extra draw calls.
export function churchModel(site,interior=false,decorate=null,compact=false){
  const gothic=(site.style??site.id)==='anh-sao',hill=(site.style??site.id)==='thien-an';
  const [stone,ivory,trim,slate]=(architecture[site.id]??architecture['an-binh']).colors;
  const gold='#efb453',iron='#263540',light='#ffdc87';
  const sides=[-1,1],tau=2*Math.PI;
  const cube=new BoxGeometry(),rock=new DodecahedronGeometry(1);
  const batches=[0,1].map(()=>({position:[],color:[],index:[],uv:[],finish:[]}));
  const timber=new Set([sanctuaries[site.id]?.[1],'#a45c32','#aa7042','#ce8443','#997056','#ad8060','#60422e']);
  const v=new Vector3(),tint=new Color();
  function add(g,c,x,y,z,w=1,h=1,d=1,roll=0,yaw=0,lit=false){
    const b=batches[+lit],start=b.position.length/3;
    const m=new Matrix4().makeRotationY(yaw).multiply(new Matrix4().makeRotationZ(roll))
      .scale(v.set(w,h,d)).setPosition(x,y,z);
    tint.set(c);
    const points=g.attributes.position;
    const surface=decorate?0:lit?(g===lancet?4:0):interior?
      (timber.has(c)?3:c==='#685f5a'||c==='#c69869'||c==='#fff1ce'?1:0):
      (c===slate?2:c===stone||c===ivory?(site.id==='nam-dinh'?5:1):0);
    const scale=site.id==='an-binh'||site.id==='anh-sao'?.61:.34;
    for(let i=0;i<points.count;i++){
      v.fromBufferAttribute(points,i).applyMatrix4(m);
      if(!decorate){
        b.finish.push(surface);
        const normal=g.attributes.normal;
        const side=Math.abs(normal.getX(i))>.7,top=Math.abs(normal.getY(i))>.7;
        if(surface===4)b.uv.push(points.getX(i)+.5,points.getY(i));
        else if(surface===3){
          const across=side?v.z:v.x;
          if(h>Math.max(w,d))b.uv.push(v.y*.68,across*1.64);
          else b.uv.push(across*.59,(top?v.z:v.y)*1.55);
        }else if(surface===2)b.uv.push(v.z*.45,(v.x*Math.cos(roll)+v.y*Math.sin(roll))*.36);
        else b.uv.push((side?v.z:v.x)*scale,(top?v.z:v.y)*scale);
      }
      b.position.push(v.x,v.y,v.z);
      b.color.push(tint.r,tint.g,tint.b);
    }
    for(let i=0;i<(g.index?.count??points.count);i++)b.index.push(start+(g.index?g.index.getX(i):i));
  }
  const box=(...args)=>add(cube,...args);
  const radiusSegments=(a,b)=>Math.max(a,b)<.16?6:12;
  const round=(c,x,y,z,top,bottom,h,n=8,lit=false)=>add(new CylinderGeometry(top,bottom,h,compact?Math.min(n,radiusSegments(top,bottom)):n),c,x,y,z,1,1,1,0,Math.PI/n,lit);
  const ring=(x,y,z,r,t,c,lit=false)=>add(new TorusGeometry(r,t,compact?4:5,compact?(r<.5?16:28):48),c,x,y,z,1,1,1,0,0,lit);
  function cross(x,y,z,k){
    box(gold,x,y,z,.13*k,1.8*k,.14*k);
    box(gold,x,y+.32*k,z,1.08*k,.13*k,.14*k);
    add(rock,light,x,y+.32*k,z,.14*k,.14*k,.14*k,0,0,true);
  }
  const arch=new Shape();
  arch.moveTo(-.5,0);arch.lineTo(-.5,.68);
  const circular=['duc-ba','man-coi','thanh-phero','fatima','an-binh'].includes(site.id);
  if(circular)arch.absellipse(0,.68,.5,.32,Math.PI,0,true);
  else if(site.id==='thien-an'||site.id==='la-vang')arch.lineTo(-.5,1).lineTo(.5,1);
  else arch.quadraticCurveTo(-.5,.87,0,1).quadraticCurveTo(.5,.87,.5,.68);
  arch.lineTo(.5,0);arch.closePath();
  const lancet=new ShapeGeometry(arch,10);
  function windowAt(x,y,z,w,h,angle=0){
    function layer(c,depth,width,height,bottom,lit=false){
      add(lancet,c,x+Math.sin(angle)*depth,y+bottom,z+Math.cos(angle)*depth,width,height,1,0,angle,lit);
    }
    // Projecting sill and a recessed reveal.
    box(ivory,x+.13*Math.sin(angle),y-(interior?.064:.105),z+.13*Math.cos(angle),w+.42,interior?.106:.14,.36,0,angle);
    if(!interior)box(trim,x+.08*Math.sin(angle),y-.227,z+.08*Math.cos(angle),w+.22,.104,.21,0,angle);
    layer(trim,.015,w+.26,h+.26,-.13);
    layer(ivory,.035,w,h,0);
    layer(iron,.055,w*.81,h*.92,.035*h);

    for(const s of sides){
      const dx=s*w*.185;
      add(lancet,'#ffffff',x+dx*Math.cos(angle)+.08*Math.sin(angle),y+.08*h,
        z-dx*Math.sin(angle)+.08*Math.cos(angle),.31*w,.64*h,1,0,angle,true);
    }
    for(const i of [0,2])box(gold,x+.1*Math.sin(angle),y+h*(.18+i*.21),z+.1*Math.cos(angle),w*.74,.045,.03,0,angle);
    box(light,x+.11*Math.sin(angle),y+.77*h,z+.11*Math.cos(angle),w*.21,w*.21,.04,Math.PI/4,angle,true);
  }
  function rose(y,r){
    const z=.51;
    for(const [size,t,c] of [[1.14,.08,trim],[1.05,.065,ivory],[.96,.035,gold],[.38,.04,ivory],[.22,.018,gold]])
      ring(0,y,z,r*size,r*t,c);
    add(rock,'#152944',0,y,z-.2,r*1.12,r*1.12,.08);
    for(let i=0;i<16;i++){
      const a=tau*i/16,dx=Math.sin(a),dy=Math.cos(a);
      const c=['#e16753','#4894c9','#71d6cf','#5068bd'][i%4];
      add(rock,c,dx*.68*r,y+dy*.68*r,z-.04,.124*r,.29*r,.085,-a,0,true);
      box(ivory,dx*.68*r,y+dy*.68*r,z+.03,.035,.53*r,.085,-a+Math.PI/16);
      add(rock,light,dx*.83*r,y+dy*.83*r,z+.055,.04*r,.04*r,.04*r,0,0,true);
    }
    for(let i=0;i<8;i++){
      const a=i*tau/8;
      box(light,0,y,z+.04,.09*r,.66*r,.04,a,0,true);
    }
  }
  const w=site.width,eaves=gothic?12:hill?6:7,rise=gothic?6:hill?8:4;
  if(decorate){
    decorate({add,box,round,ring,rock});
    return bake(batches);
  }
  if(interior){
    furnishChurch(site,{add,box,round,ring,cross,windowAt,lancet,rock});
    return bake(batches);
  }
  if(site.id==='nam-dinh'){
    namDinh(site,{box,round,ring,add,rock,windowAt,lancet,compact});
    courtyard();
    return bake(batches);
  }
  const roofW=gothic?5.6:w+.55;
  const angle=Math.atan2(rise,roofW),span=Math.hypot(roofW,rise);
  const triangle=new Shape();
  triangle.moveTo(-roofW,0);triangle.lineTo(roofW,0);triangle.lineTo(0,rise);triangle.closePath();
  for(const z of [0,-22])add(new ShapeGeometry(triangle),stone,0,eaves,z+.22);
  const cap=new CylinderGeometry(.202,.229,.56,compact?6:10).rotateX(Math.PI/2);
  for(let j=0;j<46;j++)add(cap,slate,0,eaves+rise+.21,.53-j*.51);
  cap.dispose();
  if(gothic){
    for(const s of sides)box(stone,s*5.23,12.42,-11,.29,1.19,22);
  }
  box(stone,0,eaves/2,-22,w*2,eaves,.44);
  box(stone,0,(eaves+4)/2,0,w*2,eaves-4,.45);
  for(const s of sides){
    box(stone,s*(w+1.6)/2,2,0,w-1.6,4,.45);
    box(stone,s*w,eaves/2,-11,.43,eaves,22);
    box(slate,s*roofW/2,eaves+rise/2,-11,span+.24,.36,23.6,-s*angle);
    box(ivory,s*roofW/2,eaves+rise/2,.85,span+.29,.32,.32,-s*angle);
    box(trim,s*roofW/2,eaves+rise/2-.36,.42,span,.16,.24,-s*angle);
    for(let j=0;j<15;j++){
      const z=.55-1.63*j;
      box(slate,s*(roofW/2+.19*Math.sin(angle)),eaves+rise/2+.19*Math.cos(angle),z,span,.09,.076,-s*angle);
      box(trim,s*roofW,eaves-.18,z,.28,.41,.19);
    }
    box(trim,s*roofW,eaves-.1,-11,.29,.16,23.64);
    box(ivory,s*roofW,eaves-.29,-11,.19,.06,23.62);
    if(gothic){
      box(slate,7.42*s,12,-12.7,4.8,.4,19.8);
    }
    for(let i=0;i<5;i++){
      const z=-4.8-i*3.7;
      windowAt(s*(w+.22),1.6,z,1.96,eaves*.61,s*Math.PI/2);
      box(ivory,s*(w+.25),eaves*.44,z-1.65,.74,eaves*.88,.45);
      box(trim,s*(w+.25),eaves*.88,z-1.65,.94,.27,.7);
    }
    box(ivory,s*w,.45,-11,.78,.9,22);
    box(ivory,s*(w+1.6)/2,.41,.22,w-1.6,.82,.36);
    if(!gothic)windowAt(s*4,1.38,.24,1.55,4.19);
  }
  facade(site,{box,round,cross,ring,windowAt,add,rock,eaves,rise});
  cross(0,eaves+rise+1,.23,1.18);
  if(!['la-vang','thien-an','man-coi'].includes(site.id))rose(site.id==='kito-vua'?12.13:site.id==='thanh-phero'?9.23:gothic?10.1:hill?8.4:7.89,
    site.id==='thanh-phero'?.64:gothic?2.42:1.23);
  if(site.id==='anh-sao'){
    for(const s of sides){
      for(let i=0;i<4;i++){
        const x=s*(.48+i*.87);
        windowAt(x,13.27,.26,.77,3.29-i*.83);
      }
      for(const y of [1.04,5.82,12.97])
        box(ivory,s*4.11,y,.37,1.82,.15,.31);
      box(trim,s*3.88,3.04,.29,1.43,2.95,.1);
      windowAt(s*3.88,1.73,.41,1.16,2.58);
    }
    for(let i=0;i<16;i++){
      const a=i*tau/16;
      ring(Math.sin(a)*1.5,10.1+Math.cos(a)*1.5,.62,.28,.028,ivory);
    }
    box(ivory,0,13,.38,9.7,.14,.26);
    box(trim,0,6.99,.36,9.7,.29,.23);
    for(let i=-9;i<=9;i++)box(ivory,i*.48,6.87,.44,.29,.19,.2);
  }
  // The animated leaves sweep a clear 3.2 x 4 m opening under the lintel.
  if(site.id==='thien-an'){
    box(iron,0,8.17,.27,3.28,8.26,.08);
    for(let j=-4;j<=4;j++){
      const h=8.24-Math.abs(j)*.36;
      box(j%2?'#5684ad':'#9fd6e0',j*.35,4.04+h/2,.36,.31,h,.075,0,0,true);
    }
    box(light,0,8.61,.55,.27,6.6,.23,0,0,true);
    box(light,0,9.92,.55,2.66,.27,.23,0,0,true);
    for(const s of sides)box(ivory,s*2,2,.42,.72,4,.49);
  }else if(site.id==='la-vang'){
    for(const s of sides)for(const x of [1.96,2.81]){
      round(trim,s*x,2.5,.59,.22,.28,5,16);
      for(const y of [.26,4.32,4.58])round(gold,s*x,y,.59,.32,.34,.14,16);
    }
    box(trim,0,4.54,.65,6,.99,.27);
    box('#344234',0,4.54,.82,3.5,.84,.12);
    for(let j=-3;j<=3;j++)box(gold,j*.46,4.54,.93,.26,.26,.03,Math.PI/4);
    ring(0,8.01,.57,1.18,.08,gold);
    cross(0,7.94,.65,1.02);
  }else{
    for(const [width,top,z,c] of [[5.7,6.6,.29,trim],[5.3,6.39,.32,ivory],[4.83,6.09,.35,trim],[4.5,5.9,.39,ivory],[4.08,5.57,.42,iron]]){
      const shape=new Shape();
      shape.moveTo(-width/2,4);
      if(circular)shape.absellipse(0,4,width/2,top-4,Math.PI,0,true);
      else{
        shape.quadraticCurveTo(-width/2,top-.96,0,top);
        shape.quadraticCurveTo(width/2,top-.96,width/2,4);
      }
      shape.closePath();
      add(new ShapeGeometry(shape),c,0,0,z);
    }
    for(const s of sides)for(let i=0;i<3;i++){
      const x=s*(1.8+i*.39);
      round(i===1?trim:ivory,x,2,.39,.18,.22,4,12);
      for(const y of [.26,3.89])box(ivory,x,y,.37,.48,.28,.63);
    }
    for(let j=-6;j<=6;j++){
      const a=j*Math.PI/14;
      add(rock,j%2?'#5c9dc4':light,1.47*Math.sin(a),4.05+1.13*Math.cos(a),.47,
        .092,.24,.042,-a,0,true);
    }
    cross(0,4.61,.56,.55);
  }
  courtyard();
  return bake(batches);

  function courtyard(){
    box('#bb9674',0,.012,-11,w*2,.06,22);

    // Courtyard, parking pockets and inlaid paving.
    box('#967e69',0,-.23,-1.5,42,.5,47);
    box('#c7b298',0,.028,11,42,.03,22);

    // Stone compass set into the paving, clear of the entrance.
    round(trim,0,.066,12,1.91,1.91,.016,40);
    round(ivory,0,.078,12,1.74,1.74,.012,40);
    for(let i=0;i<8;i++){
      const a=i*tau/8;
      const shape=new Shape();
      shape.moveTo(-.29,0);shape.lineTo(0,i%2?1.18:1.65);shape.lineTo(.29,0);
      const star=new ShapeGeometry(shape);
      star.rotateX(-Math.PI/2);
      add(star,i%2?gold:slate,0,.09+i*.001,12,1,1,1,0,a);
    }
    round(gold,0,.105,12,.32,.32,.02,16);
    for(let i=0;i<22;i++)box('#a48e79',0,.053,i,41,.008,.024);
    for(let i=-19;i<=19;i++)box('#a48e79',i,.058,11,.026,.01,22);
    for(const s of sides){
      // Lawn and clipped shrubs behind each parking row.
      const edge=gothic?10:hill?7:11.5;
      box(hill?'#455f46':'#608450',s*(edge+17.5)/2,.055,-11.4,17.5-edge,.052,22.5);
      for(let i=0;i<9;i++){
        add(rock,i%2?'#356444':'#305c3e',s*16.7,.64,-20+i*2.2,1.1,.93,1.27);
      }
      box('#e4d2af',s*2.16,.06,11,.31,.018,22);
      box('#5b6268',s*13,.067,6,9.42,.04,6.2);
      for(let j=0;j<=3;j++)box('#ffefce',s*(8.45+j*3.04),.093,6,.086,.012,6);
      box(trim,s*7,.21,7,3,.4,8);
      box('#386345',s*7,.54,7,2.78,.46,7.8);
      for(let j=0;j<20;j++)add(rock,j%3?'#ecce86':'#c94954',s*(7+Math.sin(j*5)),.8,3.5+j*.36,.19,.14,.18);
      for(const z of [3.6,10.4]){
        const x=s*7;
        box(iron,x,1.47,z,.14,2.94,.14);
        for(const y of [.28,2.91,3.68])box(iron,x,y,z,.53,.15,.53);
        round(light,x,3.31,z,.35,.28,.68,6,true);
        round(slate,x,3.89,z,.03,.49,.43,4);
      }
    }
  }
}

function bake(batches){
  return batches.map(({position,color,index,uv,finish})=>{
    const geometry=new BufferGeometry();
    geometry.setAttribute('position',new Float32BufferAttribute(position,3));
    geometry.setAttribute('color',new Float32BufferAttribute(color,3));
    if(finish.length)geometry.setAttribute('finish',new Float32BufferAttribute(finish,1));
    if(uv.length)geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    return geometry;
  });
}
