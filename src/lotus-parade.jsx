import React,{useMemo,useEffect} from 'react';
import {useFrame} from '@react-three/fiber';
import {batch} from './primitive-batch.js';
import {avenueX} from './game/lotus-park.js';
import {paradeAt} from './game/parade.js';
import {person} from './winter-crowd.jsx';

const cream='#fff0d2',gold='#ffbc36',ink='#292041';
const coats=['#f294b6','#bd6531','#36bbb3'];
function mascot({origin,ball,rod},i,a,t,pose){
  const fur=coats[i],accent=['#b92064','#188778','#604ea3'][i];
  const step=a.moving&&!pose?Math.sin(6*t+i):0;
  const hop=pose?0:.055*Math.abs(Math.sin(3*t+i));
  const x=(i-1)*1.64;
  origin(x,.1,a.z,pose?0:a.turn*(a.direction>0?Math.PI:0));
  ball(fur,0,.88+hop,0,.4,.51,.34);
  ball(cream,0,.84+hop,-.22,.29,.34,.155);
  const h=1.72+hop;
  ball(fur,0,h,0,.568,.521,.496);
  for(const s of [-1,1]){
    if(i!==2){
      const long=i===0;
      ball(fur,s*(long?.23:.404),h+.45,0,long?.135:.205,long?.486:.206,.124);
      ball(long?'#cf4778':cream,s*(long?.23:.404),h+.46,-.069,.09,long?.357:.129,.062);
    }
    ball(cream,s*.145,h-.127,-.395,.224,.172,.132);
    ball(ink,s*.19,h+.064,-.468,.049,.071,.036);
    ball('#ffffff',s*.19-.012,h+.085,-.5,.016);
    ball('#f38284',s*.331,h-.06,-.394,.071,.043,.021);
    ball(accent,s*.127,1.293+hop,-.34,.121,.085,.069);
    const foot=step*s*.21;
    rod(fur,s*.17,.64,0,s*.185,.165,foot,.127);
    ball(accent,s*.185,.134+Math.max(0,foot*.42),foot-.066,.195,.135,.246);
    const wave=(s===1||pose)?1.48+.115*Math.sin(6*t+i):.75+.18*step;
    rod(fur,s*.29,1.093+hop,0,s*.553,wave,-.22,.118);
    ball(cream,s*.57,wave,-.244,.14,.163,.127);
  }
  ball(i===2?gold:ink,0,h-.067,-.522,i===2?.152:.065,.052,i===2?.122:.046);
  ball(ink,0,h-.195,-.522,.06,.029,.012);
  ball(gold,0,1.3+hop,-.393,.059);
  for(let k=-2;k<=2;k++)ball(k%2?gold:accent,k*.069,h+.55-.026*k*k,-.127,.061,.122,.063);
}

export default function LotusParade({session,reducedMotion}){
  const troupe=useMemo(()=>batch(true,[64,220,130],true),[]);
  useEffect(()=>()=>troupe.dispose(),[troupe]);
  useFrame(()=>{
    const car=session.current,p=car.onFoot??car,a=paradeAt(car.datClock);
    const visible=Math.hypot(p.x-avenueX,p.z-a.z)<85;
    if(!visible){for(const mesh of troupe.meshes)mesh.visible=false;return}
    const t=reducedMotion?0:car.datClock;
    const pose=car.photo||(!a.moving&&a.show==='Chụp cùng linh vật');
    troupe.update(api=>{
      for(let i=0;i<3;i++)mascot(api,i,a,t,pose);
      for(const s of [-1,1]){
        const x=s*2.93,yaw=a.turn*(a.direction>0?Math.PI:0);
        const z=a.z-1.25*a.direction*a.turn;
        person(api,{x,z,y:.1,yaw,walking:a.moving,cue:a.moving?0:.23+.11*Math.sin(t*6)},s+4,t,true);
        if(a.moving){
          api.rod(gold,.26,.64,-.1,.26,2.8,-.1,.023);
          api.box(s>0?'#d12c5b':'#147e90',.26,2.36,-.1,.61,.78,.04);
          api.ball(gold,.26,2.39,-.1,.19,.19,.06);
        }else{
          for(let j=0;j<3;j++){
            const u=(t*.96+j/3)%1;
            api.ball(coats[j],.48*Math.cos(Math.PI*2*u),1.45+1.12*Math.abs(Math.sin(Math.PI*2*u)),-.49,.106);
          }
        }
      }
    });
  });
  return <group position={[avenueX,0,0]}>{troupe.meshes.map(m=><primitive key={m.uuid} object={m}/>)}</group>;
}
