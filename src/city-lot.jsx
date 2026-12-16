import React from 'react';
import * as T from 'three';
import {Sign} from './yard.jsx';
import {staticModel} from './static-model.js';
import {citySites,stalls,carts,tables,poles} from './game/city-lots.js';

const ivory='#fff1cf',blue='#215364',wood='#94512e',red='#da4933',gold='#ffba3e',green='#307354';
const cache=new Map();
function model(type){
  if(cache.has(type))return cache.get(type);
  const {box,disk,bush,add,finish}=staticModel(),glow=staticModel();
  const accent=citySites[type][2];
  const walk=type==='walk',market=type==='market',cafe=type==='cafe';
  const school=type==='school',hospital=type==='hospital',flats=type==='flats';
  box(walk?'#c57d5c':'#d6bf9f',0,-.12,0,20,.32,14);
  for(const x of [-2,2])box(ivory,x,.05,0,.16,.02,14);
  function planter(x,z){
    box('#a56340',x,.34,z,3,.6,1.6);
    box(ivory,x,.65,z,3.08,.12,1.66);
    for(let i=-2;i<=2;i++){
      bush(green,x+i*.53,.89,z,.66,.47);
      bush(i%2?gold:'#f4899a',x+i*.53,1.27,z+.1,.17);
    }
    disk(wood,x,1.85,z,.135,2.5);
    bush('#348158',x,3.2,z,1.46,1.37);
    bush('#74ad4e',x+.31,3.95,z,1.18,1.23);
  }
  function canopy(x,y,z,width,depth,tint){
    for(let i=-4;i<=4;i++)box(i%2?ivory:tint,x+i*width/9,y,z,width/9+.005,.17,depth,.105);
    for(let i=-4;i<=4;i++)box(i%2?ivory:tint,x+i*width/9,y-depth*.055-.16,z+depth/2,width/9,.32,.08);
  }
  function fruit(x,z,k){
    box(wood,x,1.04,z,1.03,.21,.78);
    for(let i=-1;i<=1;i++)for(const j of [-1,1])
      bush([gold,'#bbdf4a',red][k],x+i*.31,1.23,z+j*.17,.17);
  }
  if(walk){
    for(let z=-6;z<=6;z+=2)box('#edb580',0,.05,z,19,.024,.15);
    for(const [x,z] of poles)disk(blue,x,2.7,z,.115,5.4);
    for(const z of [-5,5]){
      for(let i=-7;i<=7;i++){
        const y=4.7+.011*i*i;
        box(blue,i,y,z,1.04,.043,.043,0,.022*i);
        glow.bush(i%2?'#f34932':'#ffb630',i,y-.35,z,.29,.39);
        box(gold,i,y-.86,z,.045,.27,.045);
      }
    }
    for(const x of [-2.5,2.5])box(blue,x,4.44,5.12,.04,1.08,.36);
    for(const [x,z] of carts){
      for(const side of [-1,1]){
        add(new T.TorusGeometry(.35,.064,6,18),blue,x+side*.8,.47,z+.62,1,1,1);
        box(wood,x+side*1.1,1.49,z-.42,.08,2.06,.08);
      }
      box('#2c9d88',x,.82,z,2.56,.62,1.15);
      box(ivory,x,1.14,z,2.64,.08,1.3);
      canopy(x,2.48,z,2.95,1.76,x>0?red:gold);
      for(let i=-3;i<=3;i++)bush(i%2?gold:'#edbe7a',x+i*.275,1.32,z,.15,.27);
    }
    planter(-6,-3);planter(6,3);
  }else if(market){
    for(const [i,[x,z]] of stalls.entries()){
      const tint=[red,green,gold,blue][i];
      box(wood,x,.53,z,4.48,.98,2.58);
      for(const side of [-1,1])box(wood,x+side*2,1.63,z-.7,.13,3.18,.13);
      canopy(x,3.09,z,5.1,3.34,tint);
      for(let j=-1;j<=1;j++)fruit(x+j*1.18,z+.57,(i+j+3)%3);
    }
    for(const x of [-4,4])box('#a24632',x,2.4,5.5,.41,4.8,.41);
    box(red,0,4.91,5.5,10,.24,1.42);
    box(gold,0,5.1,5.5,9.1,.16,1.1);
  }else{
    const width=cafe?12:17;
    const floors=flats?8:hospital?4:school?2:type==='library'?1:0;
    const top=4.4+floors*3.15;
    box(school?'#f5c96a':cafe?'#ab623e':ivory,0,top/2,-2,width,top,8);
    box(accent,0,top,-2,width+.67,.45,8.6);
    box(accent,0,3.84,2.13,8.9,1.22,.26);
    for(const side of [-1,1]){
      box(accent,side*(width/2-.33),top/2,2,.64,top,.27);
      for(let row=0;row<floors;row++)for(const z of [-4,-1])
        box(blue,side*width/2,5.96+row*3.15,z,.07,1.62,1.77);
    }
    for(let row=0;row<floors;row++){
      const y=5.98+row*3.15;
      box('#eee3cc',0,y-1.49,-2,width+.24,.17,8.38);
      for(let col=-2;col<=2;col++){
        const x=col*3;
        for(const side of [-1,1]){
          const z=-2+side*4.04;
          box(blue,x,y,z,2.25,1.8,.1);
          if((row*3+col+side)%3===0)glow.box('#ffd697',x,y,z+side*.06,2.06,1.6,.05);
          box(ivory,x,y,z+side*.1,.08,1.85,.08);
        }
        if(flats){
          box('#be7953',x,y-1.18,2.48,2.78,.21,1.13);
          box('#497688',x,y-.79,2.99,2.75,.65,.11);
          if((row+col)%2){
            box(wood,x+.67,y-.48,3.02,.98,.18,.22);
            for(let j=-1;j<=1;j++){
              bush(green,x+.67+j*.31,y-.36,3.03,.21);
              bush(j?gold:'#fa87a8',x+.67+j*.31,y-.18,3.05,.105);
            }
          }else{
            box('#e4e8de',x-.7,y-1,-6.31,1.02,.62,.43);
            for(let j=0;j<5;j++)box(blue,x-.7,y-1.18+j*.086,-6.54,.76,.025,.022);
          }
        }
      }
    }
    for(let i=-2;i<=2;i++){
      const spacing=cafe?2:3;
      box(blue,i*spacing,1.67,2.05,spacing-.13,3.16,.12);
      box('#619aa4',i*spacing,1.76,2.13,spacing-.36,2.58,.05);
    }
    box(ivory,0,1.6,2.18,.1,3.2,.12);
    if(cafe){
      canopy(0,3.07,2.98,12,2.3,green);
      for(const [x,z] of tables){
        disk(wood,x,.87,z,.65,.12);disk(blue,x,.43,z,.085,.82);
        for(const dx of [-1,1])disk('#bc5c34',x+dx,.29,z,.32,.56);
        disk(ivory,x+.24,1.06,z,.12,.26);
        disk(wood,x-.22,2,z,.056,3.95);
        add(new T.ConeGeometry(1.75,.7,10),gold,x-.22,4.25,z,1,1,1);
      }
    }else{
      planter(-7,4.5);planter(7,4.5);
      box(accent,0,3.08,3,10,.22,2.64);
      if(type==='library'){
        // Open book above the entrance and two banks of coloured book spines.
        for(const side of [-1,1]){
          box(wood,side*.95,top+.68,1.5,2,.24,1,0,side*.28);
          box(ivory,side*.95,top+.88,1.5,1.94,.26,.91,0,side*.28);
          for(let i=0;i<9;i++){
            const h=1.5+(i*7%5)*.22;
            box([red,green,gold,blue][i%4],side*(4+i*.39),.32+h/2,2.18,.35,h,.34);
          }
        }
      }
      if(hospital){
        box('#e7f3eb',0,top+.95,0,3.2,2.6,.36);
        glow.box('#17ae81',0,top+1, .24,.54,2,.16);
        glow.box('#17ae81',0,top+1, .24,2,.54,.16);
      }
      if(school){
        for(const side of [-1,1])box('#b7452b',0,top+.77,-2+side*2.17,18,.28,4.7,side*.32);
        disk(blue,0,top+2.9,-2,.055,3.15);
        box(red,.93,top+3.84,-2,1.87,1.2,.06);
        const star=new T.Shape();
        for(let i=0;i<10;i++){
          const a=i*Math.PI/5,r=i%2?.145:.37;
          star[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r);
        }
        add(new T.ShapeGeometry(star),gold,.93,top+3.84,-1.96,1,1,1);
      }
      if(type==='mart')canopy(0,2.9,2.8,17,1.97,green);
    }
  }
  if(flats||school){
    // Rear service lane, with a garden wall on the building side.
    box('#afa998',0,.048,-6.55,20,.022,.86);
    for(const side of [-1,1]){
      box('#c69a70',side*9.24,.047,-2,1.33,.02,9.7);
      box(wood,side*8.55,.54,-2,.1,.13,7.7);
      for(let i=-5;i<=5;i++)box(ivory,side*8.55,.39,-2+i*.76,.12,.77,.16);
    }
  }
  const design={base:finish(),lit:walk||flats||school||hospital?glow.finish():null};
  cache.set(type,design);
  return design;
}

export default function CityLot({lot,route,evening}){
  const {type,x,z,angle,label,color}=lot;
  const design=model(type);
  const sign=type==='walk'?[0,3.55,5.3]:type==='market'?[0,4.18,5.76]:[0,3.84,2.28];
  return <group position={[x,route.heightAt(x,z),z]} rotation-y={-angle}>
    {lot.depth>8&&<mesh position={[lot.entrance,-.065,(lot.depth+6)/2]} receiveShadow>
      <boxGeometry args={[1.55,.18,lot.depth-8]}/><meshStandardMaterial color="#dfc7a6"/>
    </mesh>}
    <mesh geometry={design.base} receiveShadow><meshStandardMaterial vertexColors/></mesh>
    {design.lit&&<mesh geometry={design.lit}>{evening?<meshBasicMaterial vertexColors/>:<meshStandardMaterial vertexColors/>}</mesh>}
    {type==='mart'&&<Sign text="RAU SẠCH  •  MỖI NGÀY" position={[0,5.28,2.25]} post={false} width={7.4} height={1.24} fontSize={86} color="#f1b73f" ink="#183e37"/>}
    <Sign text={label.toUpperCase()} position={sign} post={false} width={type==='walk'?5.8:8.7} height={1.09}
      fontSize={101} color={color} ink="#fff6d9"/>
  </group>;
}
