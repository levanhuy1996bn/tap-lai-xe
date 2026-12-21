import React,{useEffect,useMemo} from 'react';
import {batch} from './primitive-batch.js';
import {goods,shops} from './game/gift-shop.js';

function display({ball,box,rod},items){
  const wood='#603626',gold='#eab75a',cream='#fff1d6';
  const cols=Math.min(10,items.length),rows=Math.ceil(items.length/cols);
  const width=cols*.18+.08;
  box(wood,0,0,-.073,width,rows*.32,.036);
  box('#253b42',0,0,-.05,width-.05,rows*.32-.04,.015);
  for(let i=0;i<=rows;i++){
    const y=(i-rows/2)*.32;
    box(wood,0,y,.02,width+.05,.032,.21);
    box(gold,0,y,.13,width+.05,.009,.006);
  }
  items.forEach(([site,type],i)=>{
    const x=(i%cols-(cols-1)/2)*.18,y=(Math.floor(i/cols)-rows/2)*.32+.017;
    const [,,,tint]=shops[site];
    box(tint,x,y+.012,.04,.15,.024,.12);
    if(type==='candle'){
      rod(cream,x,y+.024,.04,x,y+.194,.04,.052);
      rod(gold,x,y+.06,.04,x,y+.078,.04,.054);
      rod(wood,x,y+.194,.04,x,y+.214,.04,.004);
    }else if(type==='cross'){
      box('#ca8750',x,y+.136,.04,.026,.23,.025);
      box('#ca8750',x,y+.18,.04,.142,.027,.025);
      ball(gold,x,y+.18,.056,.013);
    }else if(type==='rosary'){
      for(let j=0;j<22;j++){
        const a=j*Math.PI/11;
        ball(j%5?tint:gold,x+.059*Math.sin(a),y+.18+.085*Math.cos(a),.04,.011);
      }
      box(gold,x,y+.066,.04,.012,.06,.014);
      box(gold,x,y+.073,.04,.047,.012,.014);
    }else{
      box(gold,x,y+.136,.04,.16,.226,.025);
      box(shops[site][2],x,y+.136,.055,.14,.204,.008);
      ball(tint,x+.033,y+.196,.062,.021,.021,.005);
      box(cream,x,y+.085,.064,.11,.075,.007);
      box(cream,x-.023,y+.136,.064,.034,.095,.008);
      box(wood,x,y+.068,.072,.027,.042,.008);
      box(gold,x-.023,y+.202,.065,.008,.048,.008);
      box(gold,x-.023,y+.21,.065,.032,.008,.008);
    }
  });
}
export default function ParishShelf({gifts,...props}){
  const shelf=useMemo(()=>{
    const items=Object.keys(shops).flatMap(id=>goods.filter(g=>gifts?.[id+':'+g.id]).map(g=>[id,g.id]));
    if(!items.length)return null;
    const group=batch(false,[300,250,40]);
    group.update(api=>display(api,items));
    return group;
  },[gifts]);
  useEffect(()=>()=>shelf?.dispose(),[shelf]);
  return shelf&&<group {...props}>{shelf.meshes.map(m=><primitive key={m.uuid} object={m}/>)}</group>;
}
