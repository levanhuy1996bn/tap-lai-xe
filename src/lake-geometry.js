import {lowBridge,channel} from './game/river-piers.js';
import {staticModel} from './static-model.js';
import {facades} from './lake-district.js';

export const steel='#384e59';
const ivory='#ffedcc',glass='#27586a',coral='#da6148',gold='#ffbb48';
export function streets(){
  const {box,disk,bush,finish}=staticModel(true);
  for(const [i,[x,z,w,n,name]] of facades.entries()){
    const side=name?-1:1,front=z+side*6.5,h=n*3.4;
    box([ivory,'#c1ded3','#eab483','#efc7ad'][i%4],x,h/2,z-side*.58,w,h,11.84);
    box('#72675a',x,.07,front-side*.32,w-.01,.38,.64);
    box(n===2?coral:ivory,x,h+.22,z,w+.65,.46,13.7);
    for(let j=0;j<n;j++){
      for(const edge of [-1,1]){
        box(glass,x+edge*w/2,1.7+j*3.4,z,.12,1.7,9);
        box(ivory,x+edge*w/2,2.65+j*3.4,z,.48,.18,9.5);
      }
    }
    if(name==='HỒ SEN PLAZA'){
      for(const s of [-1,1]){
        for(let j=0;j<6;j++)box(j%2?gold:'#18776e',x+s*(9+j*1.25),7.6,front-1,.54,11.8,.6);
        box('#166b68',x+s*3.5,1.55,front-.48,.42,3.1,.6);
      }
      box('#166b68',x,3.3,front-1.55,16,.42,3.7);
      box(gold,x,3.15,front-3.4,16,.15,.09);
    }
    if(n===2&&!name){
      for(const s of [-1,1])box('#af4735',x,h+1.2,z+s*3.5,w+1,.35,7.5,s*.3);

    }
  }
  for(let x=-390;x<=-230;x+=20){
    disk(steel,x,4,242,.17,8);
    box(steel,x,7.6,242,.16,.2,3);
    box(gold,x,6.6,243.5,.7,.22,1.5);
    if(x< -230)for(const s of [-1,1])for(const k of [-1,1])
      box('#292c30',x+10+k*5,7.38,242+s,10.03,.06,.06,0,k*.062);
  }
  disk(ivory,-415,.2,250,10,.5);
  disk('#369baf',-415,.5,250,9.4,.18);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    disk('#b2f6ff',-415+5*Math.cos(a),1.5,250+5*Math.sin(a),.14,2);
  }
  disk(gold,-415,2,250,.58,4);
  bush(coral,-415,4.6,250,1.6);
  box('#80a858',-480,0,318,84,.12,109);
  // Low stone border at the two abutments, clear of the navigable gap.
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      box(['#817e6c','#979281','#a7a18e','#b6ae99'][i],-325+side*(11.65+i*.46),.52+i*.85,390,2.1,.9,15.75);
    }
  }

  for(let i=0;i<10;i++){
    disk('#578e49',-504+i*5,.21,346-i%3,.75,.06);
  }
  for(const s of [-1,1])box(steel,-480+s*4,6,281,.6,15,.6,0,s*.58);
  for(const s of [-1,1]){
    box(ivory,-205+s*5.8,.2,320,.6,7.5,44);
    box(gold,-205+s*5.45,1.6,320,.16,.23,44);
    box(steel,-325,4.45,390+s*8,32,1,.4);
    for(const z of [315,343]){
      const y=z===315?4.2:0;
      box(steel,-281,y+.5,z+s*6.6,45,1,.4);
      for(let i=0;i<12;i++)box(ivory,-300+i*3.5,y+.085,z+s*4,.12,.04,4);
    }
  }
  for(const z of [294.4,363.6])box(steel,-282,z<330?4.7:.5,z,76,1,.4);
  for(const z of [308,350])box(coral,-244,(z===308?4.2:0)+.5,z,.5,1,27);
  for(let x=-300;x<=-260;x+=10)for(const z of [336,350])box(steel,x,2,z,.5,4,.5);
  const b=lowBridge;
  box(steel,-325,b.deckY,b.z,32,b.slab,16);
  const underside=b.deckY-b.slab/2;
  for(const side of [-1,1]){
    const x=-325+side*b.pierSpacing/2;
    box(ivory,x,(underside+channel.bed)/2,b.z,b.pierWidth,underside-channel.bed,16);
    box('#637876',x,b.waterTop,b.z,b.pierWidth+.02,.5,16.03);
  }
  return finish();
}

export function wheel(){
  const {box,finish}=staticModel();
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,c=Math.cos(a),s=Math.sin(a);
    box(ivory,c*4.5,s*4.5,0,9,.19,.18,0,a);
    box(coral,8.7*c,8.7*s,0,.26,4.75,.24,0,a);
    box(i%2?gold:glass,9*c,9*s,0,1.7,1.7,1.8);
  }
  return finish();
}
