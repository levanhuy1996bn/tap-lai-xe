import {fatimaCourt} from './church-grounds.js';
import {CircleGeometry,Shape,ShapeGeometry} from 'three';
import {architecture} from './church-architecture.js';

// Ratios from the frontal view. The nave fits the existing walkable parish plan.
export function namDinh(site,{box,round,ring,add,rock,windowAt,lancet,compact}){
  const {colors:[wall,cream,edge,tile],towers:[[cx,cz,size,h]]}=architecture[site.id];
  const stone='#aca697',base='#8f857a',dark='#312c30',oak='#492922',gold='#d3a35e';
  const sides=[-1,1],front=cz+size/2,pi=Math.PI;
  const disc=new CircleGeometry(1,compact?32:64);
  const tri=new ShapeGeometry(new Shape().moveTo(0,0).lineTo(1,0).lineTo(0,1).closePath());
  function beam(c,x,y,u,v,z,t,d){
    box(c,(x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y),t,d,Math.atan2(v-y,u-x));
  }
  function pinnacle(x,y,k){
    box(cream,x,y+.34*k,.33,.64*k,.7*k,.7*k);
    for(const a of [0,.67])box(edge,x,y+a*k,.33,.79*k,.12*k,.82*k);
    round(base,x,y+1.44*k,.33,.01,.48*k,1.48*k,4);
    round(gold,x,y+2.19*k,.33,.08,.08,.15,8);
  }
  // Four nested archivolts, with a real opening below the central fanlight.
  function portal(x,w,spring,apex,door){
    const shape=new Shape().moveTo(-.5,0).quadraticCurveTo(-.47,.55,0,1)
      .quadraticCurveTo(.47,.55,.5,0).closePath();
    const arch=new ShapeGeometry(shape,12);
    const z=x===0?.59:.36;
    for(let i=0;i<5;i++){
      const c=[base,cream,edge,stone,door?dark:wall][i];
      const width=w+.21*(4-i),depth=z+.035*i;
      add(arch,c,x,spring,depth,width,apex-spring+.15*(4-i),1);
      if(i<4)for(const s of sides){
        const dx=x+s*(width/2-.05);
        box(c,dx,spring/2,depth,.115,spring,.12);
        box(cream,dx,spring,depth,.16,.18,.23);
      }
    }
    if(x&&door){
      box(oak,x,spring/2,z+.1,w,spring,.14);
      for(let i=-3;i<=3;i++)box('#60392b',x+i*w/7,spring/2,z+.19,w/8,spring-.22,.045);
    }
    if(door)for(let i=-2;i<=2;i++)
      box('#987449',x+i*w*.12,spring+.38,z+.168,.042,.69,.05);
    arch.dispose();
  }
  // Lower aisles, raised clerestory and red tiled ridges.
  box(wall,0,4.2,-22,19,8.4,.44);
  for(const z of [0,-22]){
    box(wall,0,11.5,z,10.7,6.2,.44);
    for(const s of sides){
      add(tri,wall,0,14.6,z+.225,5.35*s,4,1);
      add(tri,wall,5.35*s,8.4,z+.225,4.15*s,3.2,1);
    }
  }
  for(const s of sides){
    box(wall,5.33*s,11.46,-11,.34,6.48,22);
    box(wall,s*9.5,4.2,-11,.43,8.4,22);
    box(stone,s*5.55,2,0,7.9,4,.45);
    box(wall,s*4.75,6.2,0,9.5,4.4,.45);
    for(const [x,y,u,v] of [[0,18.6,5.56,14.52],[5.18,11.74,9.78,8.31]]){
      beam(tile,s*x,y,s*u,v,-11,.3,22.6);
      beam(cream,s*x,y+.12,s*u,v+.12,.36,.36,.43);
      beam(edge,s*x,y-.17,s*u,v-.17,.41,.12,.26);
      if(!compact)for(let j=0;j<32;j++)beam('#94503c',s*x,y+.16,s*u,v+.16,-.3-j*.69,.062,.07);
      for(let j=0;j<11;j++){
        const t=(j+.5)/11;
        box(base,s*(x+(u-x)*t),y+(v-y)*t-.43,.31,.145,.29,.14);
      }
    }
    for(let j=0;j<6;j++){
      const z=-1.84-3.66*j;
      windowAt(s*9.72,1.56,z,1.59,4.88,s*pi/2);
      windowAt(s*5.51,11.28,z,1.38,2.81,s*pi/2);
      for(const [x,y] of [[9.78,8.16],[5.59,14.3]]){
        box(cream,s*x,y/2,z-1.69,.36,y,.39);
        box(edge,s*x,y-.16,z-1.69,.51,.22,.58);
      }
    }
    box(stone,s*9.74,.51,-11,.23,1.02,22);
    for(const [x,y] of [[9.4,9],[5.34,14.9],[2.59,15]]){
      box(cream,s*x,y/2,.35,.52,y,.64);
      box(stone,s*x,3,.55,.55,6,.37);
      for(const a of [.45,5.86,8.42,y-.34])box(base,s*x,a,.44,.75,.14,.83);
      if(x!==2.59)pinnacle(s*x,y,x>6?.94:1.14);
    }
    for(const y of [5.89,8.27,8.52])box(edge,s*6.11,y,.33,6.89,.15,.3);
    portal(s*7.05,2.28,3.2,4.87,true);
    portal(s*3.94,1.48,3.06,4.79,false);
    windowAt(s*3.94,9.23,.23,1.09,3.42);
    // Ochre relief panels, figures with gilded halos under the gables.
    for(const x of [3.94,6.08,7.37,8.64]){
      box(base,s*x,7.05,.32,1.23,1.96,.13);
      box('#d69c68',s*x,7.05,.4,1.09,1.76,.07);
      add(disc,'#f6d37d',x*s,7.45,.458,.31,.31,1);
      add(rock,'#9c5837',x*s,7.42,.52,.155,.19,.096);
      add(rock,x>7?'#a94b35':'#9b6743',x*s,6.88,.51,.33,.52,.115,s*.19);
      beam(cream,s*x-.32,6.61,s*x+.18,7.18,.64,.067,.04);
    }
  }
  // Clock tower. The belfry is open between the four corner posts.
  box(wall,cx,13.32,cz,size,18.64,size);
  for(const s of sides)for(const t of sides)
    box(cream,s*2.43,16.52,cz+t*2.43,.62,23.6,.62);
  for(const y of [14.66,15.02,22.5,22.84,28.02,28.34,29.48]){
    const d=y>27?6:5.76;
    box(y===28.02||y===22.5?base:cream,0,y,cz,d,.19,d);
  }
  box(wall,0,28.91,cz,5.49,1.19,5.49);
  for(let i=0;i<4;i++){
    const angle=i*pi/2,a=Math.cos(angle),b=Math.sin(angle);
    function face(c,x,y,z,w,height,depth){
      box(c,x*a+z*b,y,cz+z*a-x*b,w,height,depth,0,angle);
    }
    for(let j=-6;j<=6;j++){
      face(edge,j*.39,27.79,2.76,.17,.31,.21);
      face(stone,j*.39,28.91,2.755,.27,.48,.055);
    }
    for(let j=-2;j<=2;j++)face(cream,j*.84,18.79,2.74,.16,6.84,.19);
    for(const s of sides){
      // Traceried belfry openings, seen from all four streets.
      for(let k=0;k<2;k++){
        const x=.62*s,dx=k?.54:-.54;
        for(let j=0;j<5;j++){
          const t=j/5,u=t+.2;
          const lo=25.18+1.4*t,hi=25.18+1.4*u;
          const l=dx*(1-t*t),r=dx*(1-u*u);
          const mid=x+(l+r)/2;
          box(edge,mid*a+2.73*b,(lo+hi)/2,cz+2.73*a-mid*b,.13,Math.hypot(r-l,hi-lo)+.035,.15,Math.atan2(l-r,hi-lo),angle);
        }
      }
      face(wall,s*1.87,25.35,2.48,1.24,5,.31);
      face(cream,s*1.23,25.23,2.66,.17,4.82,.22);
      for(let j=0;j<10;j++)face('#524a40',s*.62,23.08+j*.265,2.23,1.04,.122,.17);
      add(lancet,dark,s*.61*a+2.4*b,25.42,cz+2.4*a-s*.61*b,1.03,1.44,1,0,angle);
    }
    face(cream,0,24.97,2.68,.17,4.28,.25);
    face(wall,0,27.41,2.48,2.76,.99,.29);
    add(disc,'#f6edda',2.84*b,20.5,cz+2.84*a,.89,.89,1,0,angle,true);
  }
  for(let j=1;j<4;j++){
    const a=j*pi/2;
    for(let i=0;i<12;i++){
      const u=pi*i/6,x=.74*Math.sin(u);
      box(dark,x*Math.cos(a)+2.88*Math.sin(a),20.5+.74*Math.cos(u),cz+2.88*Math.cos(a)-x*Math.sin(a),.07,.16,.04,-u,a);
    }
  }
  ring(0,20.5,.72,.9,.069,base);
  for(let i=0;i<12;i++){
    const a=pi*i/6;
    box(dark,.73*Math.sin(a),20.5+.73*Math.cos(a),.747,.066,.18,.029,-a);
  }
  // Tracery of the wheel window and the pointed porch below.
  add(disc,'#22343d',0,11.48,.607,1.94,1.94,1);
  for(const [r,c] of [[2.1,cream],[1.97,base],[1.81,stone],[.45,cream]])ring(0,11.48,.69,r,.073,c);
  for(let i=0;i<16;i++){
    const a=i*pi/8;
    add(rock,i%2?'#98b7b8':'#5e8498',1.16*Math.sin(a),11.48+1.16*Math.cos(a),.67,.156,.63,.037,-a,0,true);
    const u=a+pi/16;
    box(cream,1.14*Math.sin(u),11.48+1.14*Math.cos(u),.71,.06,1.37,.085,-u);
  }
  add(disc,gold,0,11.48,.71,.32,.32,1,0,0,true);
  portal(0,3.2,4,6.76,true);
  for(const s of sides){
    for(const [y,c] of [[0,base],[.24,cream],[.45,stone]])beam(c,0,8.87+y,2.94*s,4.98+y,.85,.22,.4);
    for(let j=0;j<9;j++)box(cream,s*(.23+j*.31),8.99-j*.41,1.06,.15,.22,.13,.47*s);
  }
  box('#645a4d',0,30.18,cz,.094,1.42,.12);
  box('#645a4d',0,30.42,cz,.79,.1,.12);
  // Our Lady of Fatima, in the centre of the public square.
  const {z,radius,base:plinth}=fatimaCourt;
  const iron='#324439',red='#b56052';
  round('#cbc4b3',0,.17,z,radius,radius,.17,48);
  round('#456b3e',0,.29,z,radius-.13,radius-.13,.14,48);
  for(const [y,w,height,c] of [[.51,2,.32,base],[.8,1.78,.28,red],[1,1.59,.16,red],
    [2.07,1.37,2.02,red],[3.12,1.54,.15,red],[3.26,1.74,.14,red],[plinth-.055,1.57,.11,edge]])
    box(c,0,y,z,w,height,w);
  for(const s of sides){
    box('#f4e9ce',0,1.99,z+s*.69,.89,1.52,.027);
    box('#f4e9ce',s*.69,1.99,z,.027,1.52,.89);
    box(base,0,.86,z+s*1.36,1.04,1.04,.44);
    round(red,0,1.49,z+s*1.36,.38,.22,.31,12);
    for(let j=0;j<15;j++){
      const a=2.4*j,r=.107*Math.sqrt(j);
      add(rock,j%3?'#ffcc37':'#f4ede0',r*Math.cos(a),1.94-.019*j,z+s*1.36+r*Math.sin(a),.134,.141,.13);
    }
    const x=s*2.71;
    round(iron,x,2.52,z,.066,.105,4.42);
    round(iron,x,.78,z,.126,.235,.96);
    round(iron,x,4.22,z,.19,.09,.32);
    add(rock,'#fff1d8',x,4.97,z,.255,.255,.255,0,0,true);
    for(let j=0;j<4;j++){
      const a=j*pi/2,dx=Math.cos(a),dz=Math.sin(a);
      box(iron,x+.26*dx,4.14,z+.26*dz,.64,.062,.062,.44,-a);
      round(iron,x+.54*dx,4.34,z+.54*dz,.13,.069,.17);
      add(rock,'#ffebc0',x+.54*dx,4.56,z+.54*dz,.22,.22,.22,0,0,true);
    }
  }
  const count=compact?40:64;
  for(let j=0;j<count;j++){
    const a=j*2*pi/count,x=(radius-.1)*Math.sin(a),v=z+(radius-.1)*Math.cos(a);
    const span=2*pi*(radius-.1)/count;
    box(iron,x,.8,v,.029,1.04,.029);
    for(const y of [.52,1.09])box(iron,x,y,v,span+.015,.034,.034,0,a);
    for(const k of sides)box(iron,x+k*.24*span*Math.cos(a),1.22,v-k*.24*span*Math.sin(a),.026,.32,.026,k*.57,a);
    if(j%2===0)add(rock,'#426530',x*.81,.59,z+(v-z)*.81,.5,.41,.48);
    if(j%8===4)add(rock,'#294d34',x*.74,1.16,z+(v-z)*.74,.47,1.07,.47);
  }
  tri.dispose();disc.dispose();
}
