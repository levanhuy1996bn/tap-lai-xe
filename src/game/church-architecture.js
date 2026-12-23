// The nave follows the existing pew plan. Tower footprints are shared by
// the facade, walking collisions, the moving bells and the December lights.
const twin=(height,cap,rise)=>[-1,1].map(s=>[7.3*s,-1,4.8,height,cap,rise]);
const right=(height,cap,rise)=>[[9,-2,4,height,cap,rise]];
export const architecture={
  // wall, dressed stone, cornice, roof, bell towers [x,z,width,height,cap,rise]
  'anh-sao':{colors:['#bd7655','#ffe5c2','#965336','#254656'],towers:twin(20,'needle',9)},
  'an-binh':{colors:['#b4573b','#ffe2b7','#833f30','#913529'],towers:right(14,'mansard',5)},
  'thien-an':{colors:['#e5e6df','#fffaf1','#677980','#354f60'],towers:[[-8.4,-2,3,19,'blade',4]]},
  'duc-ba':{colors:['#d7a678','#fff2d6','#994735','#aa4835'],towers:twin(18,'pyramid',4)},
  'thanh-giuse':{colors:['#817a73','#d9d0bf','#514c50','#283943'],towers:right(19,'needle',10)},
  fatima:{colors:['#fff3db','#fffcf4','#be9860','#75948b'],towers:[[-8,-2,3.5,13,'cupola',3],[8,-2,3.5,13,'cupola',3]]},
  'la-vang':{colors:['#e6be80','#ffdc94','#783522','#ae4226'],towers:right(12,'pagoda',6)},
  'man-coi':{colors:['#e6c5aa','#fff3db','#964035','#315f86'],towers:[[-8,-2,3.6,11,'cupola',4],[8,-2,3.6,11,'cupola',4]]},
  'thanh-phero':{colors:['#e6d2ae','#fff4dd','#a77850','#57887d'],towers:right(13,'lantern',5)},
  'kito-vua':{colors:['#eddbbd','#fff6e6','#91704e','#386b66'],towers:twin(19,'crown',6)},
  'nam-dinh':{colors:['#e2dcc6','#faf0d7','#98897a','#733b30'],towers:[[0,-2.15,5.4,26,'parapet',3.4]]}
};
const tau=2*Math.PI;
const gold='#dca748',bronze='#70512d',shadow='#242839',sides=[-1,1];
export function facade(site,{box,round,cross,ring,windowAt,add,rock,eaves,rise}){
  const {id,width:w}=site;
  const {colors:[wall,pale,trim,roof],towers}=architecture[id];
  const peak=eaves+rise;
  // An inclined spar in a vertical plane, rotated around the tower axis.
  function spar(c,x,y,z,r1,r2,h,a,d){
    const r=(r1+r2)/2;
    box(c,x+r*Math.sin(a),y+h/2,z+r*Math.cos(a),d,Math.hypot(h,r2-r1),d,
      Math.atan2(r1-r2,h),a-Math.PI/2);
  }
  function dome(x,y,z,r,h,color,flutes=16){
    for(let i=0;i<10;i++){
      const a=i*Math.PI/20,b=a+Math.PI/20;
      const low=r*Math.cos(a),high=r*Math.cos(b);
      const base=y+h*Math.sin(a),dh=h*(Math.sin(b)-Math.sin(a));
      round(color,x,base+dh/2,z,high,low,dh,32);
      for(let j=0;j<flutes;j++)spar(gold,x,base,z,low,high,dh,j*tau/flutes,.034*r);
    }
    round(gold,x,y+h,z,.11*r,.2*r,.32,16);
  }
  function column(x,y,z,h,r){
    round(pale,x,y+h/2,z,r*.83,r,h,16);
    for(const [dy,k] of [[.15,1.42],[.38,1.18],[h-.44,1.06],[h-.23,1.39]])
      round(dy===h-.44?gold:pale,x,y+dy,z,r*k,r*k,.16,16);
    box(pale,x,y+h-.08,z,3*r,.18,3*r);
  }
  function arcade(x,y,z,r,c){
    for(let i=0;i<18;i++){
      const a=(i+.5)*Math.PI/18;
      box(i===8||i===9?gold:c,x+r*Math.cos(a),y+r*Math.sin(a),z,r*.21,r*.174,.24,a);
    }
  }
  function swept(x,y,z,r,depth){
    for(const s of sides)for(let i=0;i<12;i++){
      const t=i/12,u=(i+1)/12;
      const lift=v=>r*(.36*(1-v)**2+.13*v**8);
      const dy=lift(u)-lift(t),len=Math.hypot(r/12,dy);
      const px=x+s*r*(t+u)/2,py=y+(lift(t)+lift(u))/2,angle=s*Math.atan2(dy,r/12);
      box(roof,px,py,z,len+.045,.19,depth,angle);
      box(gold,px,py-.07,z+depth/2,len+.03,.095,.12,angle);
      box(trim,px,py-.23,z,len+.03,.18,depth-.14,angle);
      if(i===11)add(rock,gold,px,py+.23,z+depth/2,.11,.4,.11,-s*.5);
    }
  }
  function belfry([x,z,d,h,cap,rise]){
    const front=z+d/2;
    const modern=cap==='blade',asian=cap==='pagoda';
    box(wall,x,(h-4)/2,z,d,h-4,d);
    // Open belfry with four corner piers and a visible timber headstock.
    for(const s of sides)for(const k of sides){
      const px=x+s*(d/2-.22),pz=z+k*(d/2-.22);
      box(asian?trim:pale,px,h/2,pz,.55,h,.55);
      if(cap==='needle'){
        round(pale,px,h+.65,pz,.33,.38,1.5,8);
        round(roof,px,h+2.34,pz,0,.55,2,4);
        round(gold,px,h+3.34,pz,.08,.12,.24);
      }
    }
    for(const y of [.54,h-7,h-4,h]){
      box(trim,x,y-.14,z,d+.38,.25,d+.38);
      box(pale,x,y+.06,z,d+.58,.19,d+.58);
      box(gold,x,y+.18,z,d+.24,.06,d+.24);
    }
    box(bronze,x,h-.62,z,d-.4,.26,.27);
    // Dial and dressed stone surround.
    round(trim,x,h-.58,z,.16,.16,.45);
    const cy=h-5.5;
    ring(x,cy,front+.12,1.06,.14,pale);
    ring(x,cy,front+.19,.94,.042,gold);
    add(rock,shadow,x,cy,front+.09,1.14,1.14,.08);
    for(let j=0;j<60;j++){
      const a=j*tau/60;
      box(j%5?pale:gold,x+.8*Math.sin(a),cy+.8*Math.cos(a),front+.21,
        j%5?.022:.065,j%5?.064:.18,.036,-a,0,true);
    }
    if(modern){
      for(let j=-2;j<=2;j++)box(j===0?gold:roof,x+.42*j,(h-7)/2,front+.08,.14,h-7,.24);
      for(const s of sides)box(pale,x+s*1.24,h+rise/2,z,.34,rise,d);
      box(pale,x,h+rise,z,d,.27,d);
    }else{
      const rows=h>16?2:1;
      for(let j=0;j<rows;j++){
        const dy=(h-8)/rows;
        for(const s of sides){
          windowAt(x+s*d*.17,1+j*dy,front,.24*d,dy-.46);
          windowAt(x+s*d/2,1+j*dy,z,.39*d,dy-.46,s*Math.PI/2);
        }
      }
      if(!asian)arcade(x,h-1.86,front+.06,(d-1)*.47,pale);
      if(cap==='needle'||cap==='pyramid'){
        const n=cap==='needle'?8:4,r=d*(n===4?.79:.57);
        round(roof,x,h+rise/2,z,.05,r,rise,n);
        for(let i=0;i<n;i++)spar(gold,x,h,z,r,.05,rise,(i+.5)*tau/n,.075);
        if(n===8)for(const t of [.15,.56,.91])round(gold,x,h+rise*t,z,r*(1-t)+.08,r*(1-t)+.13,.13);
      }else if(asian){
        for(let i=0;i<3;i++){
          box(trim,x,h+2*i+.75,z,2.6-i,1.5,2.6-i);
          swept(x,h+2*i+1.3,z,3.45-i*.75,5-i);
        }
      }else if(cap==='mansard'){
        round(roof,x,h+1.45,z,1.54,3.36,2.9,4);
        box(pale,x,h+3,z,2.45,.32,2.45);
        round(trim,x,h+3.55,z,.82,.91,1.02);
        dome(x,h+4,z,1.02,1,roof,8);
      }else{
        const drum=cap==='cupola'?.45:rise*.52;
        round(cap==='crown'?roof:pale,x,h+drum/2,z,d*.43,d*.45,drum,16);
        if(drum>1)for(let i=0;i<12;i++){
          const a=i*tau/12;
          column(x+d*.44*Math.sin(a),h,z+d*.44*Math.cos(a),drum,.115);
        }
        dome(x,h+drum,z,d*.51,rise-drum,cap==='crown'||id==='man-coi'?gold:roof,12);
      }
    }
    cross(x,h+rise+1,z,1.1);
  }
  towers.forEach(belfry);
  function basilica(r,base,h,color){
    const z=-11;
    round(wall,0,(base+eaves)/2,z,r*.93,r*.93,base-eaves,32);
    for(const y of [base-3.2,base-.14])round(pale,0,y,z,r,r,.3,32);
    for(let j=0;j<20;j++){
      const a=tau*j/20,dx=Math.sin(a),dz=Math.cos(a);
      box(shadow,dx*r*.93,base-1.65,z+dz*r*.93,.76,2.4,.1,0,a);
      box('#94cbd6',dx*r*.95,base-1.65,z+dz*r*.95,.48,2.1,.08,0,a,true);
      column(Math.sin(a+.157)*r*.94,base-3.1,z+Math.cos(a+.157)*r*.94,3,.15);
    }
    dome(0,base,z,r,h,color,20);
    round(pale,0,base+h+.68,z,.57,.64,1.4);
    dome(0,base+h+1.36,z,.76,.8,gold,8);
    cross(0,base+h+2.9,z,.94);
  }
  if(id==='man-coi')basilica(5.86,16,6.7,'#be8430');
  if(id==='thanh-phero')basilica(6.24,14,7.5,'#528d83');
  if(id==='kito-vua')basilica(7.38,21,7.6,roof);
  if(id==='fatima')basilica(4.56,15.4,4.45,'#e6d8b4');
  if(id==='la-vang'){
    for(const y of [5.1,8.2])swept(0,y,.94,y===5.1?7.4:5.3,2.5);
    swept(0,10.66,-11,3.5,24);
    for(const s of sides){
      for(let j=0;j<6;j++){
        const x=s*(3.1+j*.63);
        box(trim,x,2.6,.51,.085,4.95,.12);
        for(let k=0;k<5;k++)box(gold,x,1+k*.67,.59,.35,.35,.08,.785);
      }
      for(const y of [.8,4.67,7.72])box(trim,s*4.72,y,.45,4.5,.28,.5);
    }
  }
  if(id==='thien-an'){
    for(const s of sides)for(let i=0;i<10;i++){
      const x=2.95+i*.32,h=peak-1.23*x-.42;
      box(i%3?roof:'#73aebd',s*x,h/2,.38,.3,h,.12,0,0,true);
      box(pale,s*(x+.12),h/2,.55,.095,h,.44);
    }
    for(const s of sides)for(let j=1;j<=3;j++){
      const a=Math.atan2(8,6.55);
      box(pale,s*3.27,10-j*.44,.9+j*.12,10.3,.18,.22,-s*a);
    }
    box(roof,0,4.15,1.43,6.1,.22,2.7);
  }
  if(id==='duc-ba'||id==='fatima'||id==='thanh-phero'||id==='kito-vua'){
    const grand=id==='kito-vua',italian=id==='thanh-phero';
    const y=grand?7.15:italian?6.25:5.89;
    for(const s of sides){
      for(const x of [3.12,4.56])column(x*s,0,.79,y,.31);
      if(italian||grand)for(const x of [3.56,4.12])column(x*s,0,.76,y,.18);
    }
    box(trim,0,y,.8,10.42,.33,1.36);
    box(pale,0,y+.28,.8,10.72,.26,1.5);
    for(let j=-14;j<=14;j++)box(gold,j*.35,y-.19,1.41,.18,.21,.24);
    if(italian||grand){
      for(const s of sides){
        box(pale,s*2.64,y+1.29,1.38,5.68,.29,.44,-s*.35);
        box(gold,s*2.64,y+1.1,1.53,5.6,.08,.22,-s*.35);
      }
      box(wall,0,y+.77,1,6.4,.83,.5);
      ring(0,y+1.14,1.38,.51,.095,gold);
      cross(0,y+1.04,1.49,.52);
    }
    if(id==='duc-ba'){
      for(let j=-4;j<=4;j++){
        const x=1.06*j;
        windowAt(x,12.12,.29,.68,1.14);
        arcade(x,13.03,.56,.48,pale);
      }
      arcade(0,9.78,.69,2.98,pale);
    }
  }
  if(id==='anh-sao'||id==='thanh-giuse'){
    for(const s of sides)for(let i=0;i<3;i++){
      const x=s*(3.05+.68*i),h=(id==='anh-sao'?13.2:8.7)-i*.45;
      box(pale,x,h/2,.63,.32,h,.4);
      round(trim,x,h+.86,.63,0,.38,1.98,6);
      for(let j=1;j<=6;j++)box(trim,x,j*h/7,.63,.44,.14,.49);
    }
    if(id==='thanh-giuse')for(const s of sides){
      box(wall,s*6.27,6,.05,1.16,12,1.35);
      round(roof,s*6.27,14,.05,0,1.1,4,4);
      cross(s*6.27,16.48,.05,.64);
    }
  }
  if(id==='man-coi'){
    for(const s of sides){
      arcade(s*4.18,5.34,.58,1.54,pale);
      for(let i=0;i<7;i++)box(i%2?trim:pale,s*4.32,1+i*.66,.39,3.38,.12,.21);
      dome(s*4.34,8.3,-2.4,2.53,2.88,roof,10);
    }
    for(let j=-1;j<=1;j++){
      const x=j*1.34,h=j===0?4.01:3.03;
      windowAt(x,6.7,.4,1.17,h);
      arcade(x,6.7+h-.43,.58,.64,pale);
    }
    for(const r of [2.43,2.95,3.47])arcade(0,8.47,.67,r,r===2.95?trim:gold);
    for(let i=0;i<11;i++)box(i%2?trim:pale,0,11.93+i*.16,.45,3.5-i*.29,.12,.13);
  }
}
