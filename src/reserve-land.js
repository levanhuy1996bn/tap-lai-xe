import {ConeGeometry,DodecahedronGeometry,CylinderGeometry} from 'three';
import {staticModel} from './static-model.js';
import {reserves,reserveWalls,lagoon} from './game/wildlife.js';

const wood='#725034',stone='#706e65',pine='#226447',leaf='#699647';
function landscape(m){
  const {add,bush}=m;
  const mound=(c,x,y,z,w,h,d)=>add(new DodecahedronGeometry(),c,x,y,z,w,h,d);
  const trunk=(x,z,h,tilt=0)=>add(new CylinderGeometry(.14,.29,1,7),wood,x,h/2,z,1,h,1,0,tilt);
  function tree(kind,x,z,h){
    trunk(x,z,h);
    if(kind==='pine'){
      for(let j=0;j<3;j++)m.foliage(new ConeGeometry(1,1,8),[pine,'#32734b','#429255'][j],x,h*(.5+.24*j),z,2.4-j*.47,h*.64,2.4-j*.47);
    }else if(kind==='palm'){
      for(let j=0;j<8;j++)m.foliage(new DodecahedronGeometry().scale(2.4,.19,.46).rotateZ(-.3).rotateY(j*.785),
        j%2?leaf:pine,x+1.61*Math.cos(j*.785),h-.21,z-1.61*Math.sin(j*.785),1,1,1);
    }else{
      for(let j=0;j<4;j++)m.treeCrown(j%2?leaf:pine,x+1.35*Math.cos(j*1.7),h+j*.28,z+1.42*Math.sin(j*1.7),2.31,kind==='acacia'?.77:2.41,2.47);
    }
  }
  return {mound,trunk,tree};
}
export function originalHabitat(m,{x,z,i}){
  const {mound,tree,trunk}=landscape(m),s=Math.sign(x);
  if(i===0){
    mound('#a78152',x,.16,z+5,4,.045,3);
    tree('palm',x+3*s,z-7,5);
  }
  if(i===1||i===2)tree('acacia',x+s*3,z+7,i===1?6:4);
  if(i===3)for(let j=0;j<5;j++)mound('#af7446',x+2*s,.31+j*.48,z+6,3.8-j*.46,.81,3-j*.23);
  if(i===4||i===5){
    trunk(x+2*s,z+6,4,Math.PI/2);
    tree(i===4?'broad':'pine',x+2*s,z-7,5);
  }
  if(i===6)for(let j=0;j<24;j++)mound(leaf,x+2.9*s,.38,z-8+j*.7,.13,.54+j%3*.16,.11);
  if(i===7)for(let j=0;j<8;j++)mound(j%2?'#c3f0ff':'#eefcff',x+3.5*s,.64,z-8+j*2,1.55,1.3+Math.sin(j),1.67);
}
export function reserveGround(){
  const m=staticModel('tagged'),{box,bush,add}=m,{mound,tree,trunk}=landscape(m);
  box('#549260',0,.037,846,34,.08,19);
  box('#81a25e',25,.036,927,89,.08,144);
  box('#edcb93',15.5,.103,822,1.99,.1,27);
  box('#eed4a0',14,.103,844,5,.1,18);
  box('#eed4a0',19.5,.103,854.75,16,.1,4.5);
  box('#eed4a0',25,.103,926.25,7,.1,138.5);
  for(let n=0;n<71;n++)box('#c7a371',25,.159,853+n*2,6.9,.018,.047);
  for(const s of [-1,1]){
    box(wood,14+s*2.1,1.9,838,.31,3.8,.34);
    box(wood,25+s*3.2,2.47,859,.44,5,.48);
    tree('palm',25+s*4.65,856,4.7);
  }
  box('#915535',25,4.86,859,8,.48,1.1);
  box('#365843',25,5.19,859,8.7,.33,1.56);
  for(const [x,z,w,d] of reserveWalls)box('#275347',x,1,z,w,2,d);
  for(let j=0;j<7;j++)tree('palm',-14+3.6*j,843+j%2*6,4+j%3);
  for(const {x,z,i,s,color} of reserves){
    box(color,x,.116,z,39,.09,25);
    const edge=x-s*19.5;
    if(i>=8){
      box(i===8?'#111c48':'#08496c',x,8,z,39,.22,25.1);
      box(color,x+s*19.4,4,z,.3,8,25);
      for(const end of [-1,1])box(color,x,4,z+12.5*end,39,8,.27);
      for(let n=0;n<56;n++){
        const a=edge+s*(2+13*Math.sin(n*4.6)**2),b=z-11+n*.4;
        bush(i===8?'#403974':'#dfaf7f',a,.28,b,1.12,.66);
        if(i===8)mound(n%2?'#6588ec':'#aa83fb',a,.67,b,.18,.35,.18);
        else for(let k=-1;k<=1;k++)add(new ConeGeometry(1,1,6),['#ff7951','#f2b542','#c77aca'][n%3],a+k*.4,.97,b,.37,1.3+.66*Math.sin(n),.38,0,-k*.48);
      }
      for(let n=0;n<12;n++){
        const a=edge+s*(10+3*Math.sin(n*2)),b=z-10.6+n*1.9;
        mound(i===8?'#1b2a4f':'#356576',a,1.1,b,2.88,1.6+1.5*Math.cos(n),2.6);
        if(i===9)for(let k=-1;k<=1;k++)add(new DodecahedronGeometry(),'#249884',a-s*1.8,1.8,b+k*.3,.23,1.9,.2,k*.32,0);
      }
      for(let n=-2;n<=2;n++){
        box('#12304d',edge,4,z+6.2*n,.4,8,.26);
        box('#98f2e3',edge-s*.21,4,z+6.2*n,.03,8,.076);
      }
      continue;
    }
    const wet=i===1||i===6,desert=i===3,forest=i===2||i===5;
    const grass=desert?'#b98439':i===7||i===0?'#d6bb51':forest?'#36824d':'#728f38';
    for(let n=0;n<42;n++){
      const v=11.5*Math.sin(n*2.39+i),u=n<18?1.1+.7*Math.cos(n*3):4+22*Math.sin(n*1.43)**2;
      const a=edge+s*u,b=z+v;
      if(wet&&u>3)continue;
      mound(n%2?grass:forest?'#497139':'#a39b51',a,.155,b,Math.min(u*.82,.68+n%4*.42),.026,Math.min(12.4-Math.abs(v),.72+n%5*.25));
      if(n%3===0)mound(desert?'#b96f41':forest?'#60675a':'#987955',a,.21,b,.36,.33,.68);
      if(u<3||Math.abs(v)>8||u>19){
        for(let j=-1;j<=1;j++)add(new ConeGeometry(1,1,4),j?grass:'#b0bb58',a+.13*j,.41,b,.126,.54+(n%4)*.11,.16,0,-j*.35);
      }
    }
    for(const side of [-1,1])box('#577447',x,1,z+side*12.49,39,2,.34);
    for(const h of [.41,1.17])box(wood,edge,h,z,.18,.12,25);
    for(let n=-5;n<=5;n++)box(wood,edge,.76,z+n*2.48,.2,1.52,.2);
    if(wet){
      const cx=x+s*lagoon.offset;
      add(new CylinderGeometry(.88,1,1,48),'#a39059',cx,.239,z,lagoon.rx+1.55,.27,lagoon.rz+1.55);
      add(new CylinderGeometry(1,1,1,48),i===1?'#459d9a':'#34776a',cx,lagoon.surface-.024,z,lagoon.rx,.048,lagoon.rz);
      for(let n=0;n<13;n++){
        const a=n*2.4;
        mound('#86b94c',cx+8.7*Math.cos(a),.403,z+9.8*Math.sin(a),.48,.034,.37);
      }
      for(let n=0;n<48;n++)mound(n%2?pine:leaf,x-s*(15+Math.cos(n)),.62,z+9*Math.sin(n*4),.114,.48+n%5*.17,.12);
    }else{
      mound('#53adac',x+s*11,.15,z-4,5,.09,4);
    }
    for(let n=0;n<12;n++){
      const a=x+s*(7+n%4*3),b=z+10*Math.sin(n*2.41);
      if(desert)mound(n%2?'#f7cf86':'#d58f47',a,.33,b,4,1.3+n%3,3);
      else mound(forest?stone:'#b19269',a,.42,b,2.5,1+n%3,2.23);
      if(!desert||n<3)tree(desert?'palm':i===5?'pine':forest||wet?'broad':'acacia',a,b,4+n%5);
    }
    for(let n=0;n<28;n++){
      const a=x+s*(-16+n%12*2),b=z+(n%2?1:-1)*(10.4+.62*Math.sin(n));
      bush(desert?'#90854a':forest?pine:i===7?'#e9c769':leaf,a,.41,b,.61,.44+n%4*.18);
    }
    if(i===6||i===2)for(const dir of [-1,1])trunk(x-s*13,z+dir*6,5,dir*1.44);
    if(i===5||i===2)for(let n=0;n<8;n++)mound(stone,x+s*6,.4+3*Math.sin(n*Math.PI/7),z+n-4,2,1.45,1.14);
    if(i===4)for(let n=0;n<4;n++)mound('#b65832',x+4*s,1.3,z-3+n*1.6,3,2+n*.42,3);
  }
  return m.finish();
}
