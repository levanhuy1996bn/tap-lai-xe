import {staticModel} from './static-model.js';
import {quays} from './game/harbor.js';

const teal='#0c5264',glass='#133d53',white='#fff8de',sun='#ffbd40',red='#ca4b36',wood='#c7834f';
const colors=[red,teal,sun,'#458eb5','#aae4d9'];
function container(box,x,y,z,i){
  box(colors[i%5],x,y,z,11.8,2.6,2.48);
  for(const s of [-1,1]){
    box('#284656',x+5.94*s,y,z,.09,2.5,2.3);
    for(const d of [-1,1])box(white,x+6*s,y,z+d*.64,.06,2.28,.06);
  }
}
export function yardGeometry(){
  const {box,finish}=staticModel();
  for(const side of [-1,1])for(let i=0;i<2;i++){
    const x=i*13-6.5,z=side*9;
    container(box,x,1.34,z,2+i+side);
    if(i===1)container(box,x,3.99,z,3+side);
  }
  for(const side of [-1,1]){
    box(sun,0,.072,side*3.3,20,.025,.18);
    box(sun,side*10,.072,0,.18,.025,6.6);
  }
  for(let i=-4;i<=4;i++)box(white,i*4,.068,0,1.9,.02,.14);
  return finish();
}

export function harborGeometry(){
  const {box,disk,finish}=staticModel();
  for(const q of quays){
    if(q.kind==='wall'){
      box('#627786',q.x,.25,q.z,q.w,3,q.d);
      for(const side of [-1,1])box('#bbccd1',q.x,1.9,q.z+3*side,q.w,.4,.7);
    }else if(q.kind==='land'||q.kind==='pier')box('#c3b6a0',q.x,-1.05,q.z,q.w,2,q.d);
  }
  box('#364f5e',125,.005,-32,350,.08,10);
  for(let x=-42;x<299;x+=7)box(white,x,.06,-32,3,.02,.15);
  box('#e2d5b9',125,-.025,0,350,.06,5.5);
  box(sun,125,.035,2.6,350,.05,.22);
  box(teal,125,-.58,10,360,1,.36);
  for(let x=-29;x<290;x+=6){
    disk(glass,x,.19,9,.23,.38);
    disk(sun,x,.4,9,.32,.09);
    box('#2f3942',x,-.32,10.31,.75,1.12,.43);
  }
  // Passenger concourse, curved roof ribs and gangway.
  box(glass,0,3,-15,33,6,15);
  for(let i=-8;i<=8;i++){
    box(white,i*2,3,-7.45,.14,6,.18);
    box(i%2?white:'#71bfce',i*2,6.55+.65*Math.cos(i*.32),-14,2.06,.46,20);
  }
  for(const d of [-1,1]){
    box(teal,d*4.7,.7,28,.1,.12,36);
    for(let i=0;i<9;i++)disk(white,d*4.7,.36,11+i*4,.07,.83);
    box(sun,d*2,.01,26,.14,.04,29);
  }
  function launch(x,z,scale,hull){
    box(hull,x,.05,z,3.6*scale,1.18*scale,10*scale);
    box(white,x,.78*scale,z,3.74*scale,.28*scale,10.12*scale);
    box(glass,x,1.52*scale,z-.8*scale,3*scale,1.35*scale,5*scale);
    box(white,x,2.3*scale,z-.8*scale,3.22*scale,.23*scale,5.45*scale);
    disk(white,x,3*scale,z-.8*scale,.05,3*scale);
    box(red,x+.42,4.1*scale,z-.8*scale,.85,.46,.05);
  }
  launch(-10,30,2.1,teal);
  for(const x of [50,200]){
    box(wood,x,-.08,25,2.5,.45,30);
    for(let i=0;i<3;i++){
      box(wood,x,-.06,11.5+i*10,20,.38,1);
      for(const d of [-1,1]){
        const bx=x+d*5,z=16.8+i*10;
        launch(bx,z,.83,x===50?'#e5f7fa':colors[i]);
        if(x===50){
          disk(white,bx,4,z,.065,8);
          box(teal,bx+.71,6,z,1.4,.6,.06);
        }
      }
    }
  }
  for(const x of [50,150,200,250]){
    box(x===50?'#8ecbce':white,x,3.4,-16,34,6.8,17);
    box(x===200?red:teal,x,7,-16,36,.52,19);
    for(let i=-1;i<=1;i++){
      box(glass,x+10*i,2.5,-7.42,7.5,5,.2);
      for(let k=0;k<5;k++)box('#6c9296',x+10*i,k+.6,-7.24,7.5,.07,.2);
    }
  }
  // Ship-to-shore cranes and landside stacks.
  for(const x of [78,122]){
    for(const s of [-1,1]){
      box(sun,x+4*s,10,6,1.35,20,1.45);
      box(glass,x+4*s,.6,6,2,1,3);
    }
    box(sun,x,20,6,10,1.5,2);
    box(sun,x,21,10,2,1.6,39);
    box(glass,x,19,15,2,2.5,3);
    for(const d of [-1,1])box(glass,x+d*.62,16,23,.075,9,.07);
    box(red,x,11.5,23,5,.56,1.4);
  }
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    const x=79+i*13,z=-11-j*3.5;
    container(box,x,1.3,z,i+j);
    if(j!==0)container(box,x,3.95,z,i+j+2);
  }
  for(let i=0;i<3;i++)container(box,137+i*13,1.3,6,i+1);
  for(let i=0;i<6;i++){
    const x=183+i*6;
    box(i%2?teal:red,x,3.1,5,5.9,.3,4);
    box(wood,x,.52,5,5.3,1,2);
    for(const d of [-1,1])disk(white,x+2.4*d,1.55,5,.075,3.1);
    for(let j=-2;j<=2;j++)box(j%2?sun:'#63bdbc',x+j,1.22,5,.91,.36,1.7);
  }
  box('#6e8693',250,-.28,24,16,.6,28);
  for(const d of [-1,1]){
    box('#354955',250+2*d,.15,24,.5,.33,27);
    for(const z of [14,31])box(sun,250+6*d,5,z,1.2,10,1.2);
    box(sun,250+6*d,10,22.5,1.4,1.35,19);
  }
  for(const z of [14,31])box(sun,250,10,z,13,1.4,1.5);
  launch(250,23,1.4,red);
  for(const side of [-1,1]){
    const tint=side===1?'#08b685':red;
    disk(white,100+side*37,5,156,1.9,8);
    disk(tint,100+side*37,9,156,2.25,2);
  }
  return finish();
}
export function freighterGeometry(){
  const {box,disk,finish}=staticModel();
  box('#942d26',-3,-1.1,0,66,3.6,14);
  box('#173e52',-3,1.9,0,66,3.4,14);
  for(let i=0;i<6;i++)box('#173e52',30.5+i,.98,0,1.01,5.3,13-2*i);
  box(white,-3,3.7,0,66,.2,14);
  box(white,-29,7,0,10,7,11);
  box(glass,-29,11,0,11,2,13);
  box(white,-29,12.3,0,11.4,.6,13.4);
  disk(red,-33,14,0,.9,4);
  disk(white,-28,15,0,.12,6);
  for(let i=0;i<4;i++)for(let j=-2;j<=2;j++)for(let k=0;k<2;k++)
    container(box,-16+i*13,5.15+k*2.68,j*2.6,i+j+2+k);
  return finish();
}
