import {taxiEnds,haiMinh} from './game/airfields.js';
import {staticModel} from './static-model.js';

const white='#f4f4e9',amber='#ffbf41',blue='#125579',glass='#317c97';
export function pavement({box},field){
  const {x,z,length,width,taxi}=field;
  box('#434c56',x,.045,z,length,.08,width);
  box('#677779',x,.025,z+taxi,420,.047,15);
  box(amber,x,.086,z+taxi,404,.02,.34);
  for(const a of taxiEnds){
    box('#677779',x+a,.027,z+taxi/2,16,.048,Math.abs(taxi));
    box(amber,x+a,.098,z+taxi/2,.32,.016,Math.abs(taxi));
    box(amber,x+a,.095,z+taxi*.63,14,.02,.55);
  }
  for(let i=-16;i<=16;i++)box(white,x+i*12,.102,z,6,.02,.48);
  for(const d of [-1,1]){
    box(white,x,.1,z+d*17,length-4,.02,.35);
    for(let i=-19;i<=19;i++){
      box(white,x+i*12,.19,z+d*18,.48,.32,.48);
      box('#309be2',x+i*10,.18,z+taxi+d*7.5,.4,.28,.4);
    }
    for(let i=-5;i<=5;i++)box(white,x+d*223,.105,z+i*2.5,13,.02,1.35);
    for(const side of [-1,1])box(white,x+d*156,.11,z+side*8,18,.02,3);
  }
}
export function islandGeometry(){
  const model=staticModel(),{box,disk,finish}=model;
  box('#77a484',0,-1.5,40,715,3,360);
  pavement(model,haiMinh);
  box('#9daeb1',0,.024,83,318,.045,62);
  for(const x of [-112,-50,12,104]){
    box('#788689',x,.024,51,16,.045,22);
    box(amber,x,.084,64,.4,.02,44);
    for(const d of [-1,1]){
      box(white,x+d*19,.08,84,.35,.02,36);
      box(amber,x,.082,84+d*3,8,.02,.35);
    }
  }
  // Glazed concourse and overlapping roof fins.
  box(glass,-63,7,130,126,14,32);
  box(blue,-63,6,130,132,1,38);
  for(let i=-7;i<=7;i++){
    const x=-63+i*9;
    box(white,x,14.5,130,9.3,.8,41,0,i*.022);
    for(const d of [-1,1])box(white,x,7,130+d*16.3,.65,14,.7);
  }
  for(const x of [-112,-50]){
    box(blue,x,4,107,4,3,15);
    box(white,x,4,99,6,4,4);
    disk('#586e73',x,1,99,.6,3);
  }
  disk(white,25,15,127,4,30);
  for(const [color,y,r,h] of [[blue,29,8,2],[glass,32,7,5],[white,35,9,1],[amber,38,.3,6]])disk(color,25,y,127,r,h);
  box('#c4cacf',108,6,130,78,12,32);
  box(blue,108,12,130,82,1,37);
  for(let i=0;i<5;i++){
    const x=78+15*i;
    for(const d of [-1,1])box('#344857',x,3.6,130+d*16,10,7,.4);
    for(let j=0;j<=i%3;j++)box([amber,blue,'#bf5538'][i%3],x,1.4+2.8*j,105,7,2.74,3);
  }
  box('#566169',0,.03,157,340,.05,14);
  for(let i=-16;i<=16;i++)box(white,i*10,.08,157,5,.02,.22);
  return finish();
}
