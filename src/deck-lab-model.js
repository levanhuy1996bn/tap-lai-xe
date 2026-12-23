import * as T from 'three';
import {staticModel} from './static-model.js';
import {bridge,platform,travel} from './game/deck-lab.js';

const white='#e6ece6',yellow='#fbc356',grey='#708997',dark='#263e4b',deck='#455967',glass='#163d51';
export function shipGeometry(){
  const {add,box,disk,finish}=staticModel();
  const outline=new T.Shape();
  outline.moveTo(-94,-18);
  for(const [x,z] of [[-69,-22],[62,-22],[82,-17],[99,0],[82,17],[62,22],[-69,22],[-94,18]])outline.lineTo(x,z);
  outline.closePath();
  const hull=new T.ExtrudeGeometry(outline,{depth:7,bevelEnabled:false});
  box('#9b4437',-6,-12.2,0,172,2,34);
  add(hull,dark,0,-15.25,0,1,1,1,-Math.PI/2);
  // Leave the well clear on both levels, including the painted markings.
  const left=platform.x-platform.w/2,right=left+platform.w;
  box('#8c9da3',0,-travel-.12,-9,178,.24,26);
  box('#8c9da3',(-89+left)/2,-travel-.12,13,89+left,.24,18);
  box('#8c9da3',(89+right)/2,-travel-.12,13,89-right,.24,18);
  box(grey,0,-4,-21.8,176,8,.4);
  for(const d of [-1,1]){
    box(grey,d*88,-4,0,7,8,41);
    box('#a5b2b4',d*68,-4,22,34,8,.4);
    for(let i=0;i<8;i++)box(dark,d*68+i*3-10,-4,22.3,1.3,.75,.25);
    for(let i=-23;i<=23;i++){
      const x=i*4;
      if(d>0&&x>=-46&&x<=-18)continue;
      box(i%5?white:yellow,x,.12,d*23.85,.32,.24,.32);
    }
  }
  box(deck,0,-.4,-10,196,.8,28);
  box(deck,(-98+left)/2,-.4,14,98+left,.8,20);
  box(deck,(98+right)/2,-.4,14,98-right,.8,20);
  for(const d of [-1,1]){
    box(yellow,platform.x+d*14.3,.025,14,.32,.04,20);
    box(yellow,platform.x+d*14.3,-7.98,13,.28,.03,18);
    box(white,0,.03,-1+d*4.6,190,.04,.22);
  }
  box(yellow,-32,.03,3.55,28,.04,.35);
  for(let i=-11;i<=11;i++){
    box(white,i*8,.04,-1,4,.04,.28);
    if(i<-6||i>-2){
      box('#b8c8c9',i*8,-1.1,0,.42,.6,44);
      box('#fff5bc',i*8,-1.45,9,.33,.12,5);
    }
    box('#f9cb60',i*7,-7.97,0,4,.04,.25);
  }
  for(let i=-4;i<=4;i++){
    box('#9dacae',i*20,.04,-14,15,.03,.17);
    box('#9dacae',i*20,.04,-16,.15,.03,10);
    box(white,88,.05,-1+i,6,.04,.45);
    box(white,-88,.05,-1+i,6,.04,.45);
  }
  const {x,z,w,d}=bridge;
  box(grey,x,4,z,w,8,d);
  for(let i=0;i<3;i++){
    box(i===1?grey:glass,x+i*1.5,9+i*2,z,24-3*i,2,10);
    box(white,x+i*1.5,10+i*2,z,25-3*i,.24,11);
  }
  for(let i=-5;i<=5;i++)box(grey,x+i*2,9,z+5,.14,2,.2);
  for(const a of [-7,6]){
    disk(dark,x+a,19,z,.46,11);
    box(grey,x+a,21,z,6,.35,.6);
    box('#d45e3e',x+a,24.6,z,.4,.55,.4);
  }
  add(new T.SphereGeometry(1,16,12),white,x,16,z,2.1,2.1,2.1);
  for(let i=-4;i<=4;i++)box('#b8c9cb',x+i*2.6,5,z+5,.18,6,.22);
  return finish();
}
export function liftGeometry(){
  const {box,finish}=staticModel();
  box('#657d85',0,-.32,0,27.96,.64,19.96);
  for(const d of [-1,1]){
    box(yellow,d*13.55,.02,0,.32,.04,19.5);
    box(yellow,0,.02,d*9.55,27,.04,.32);
    for(let i=-8;i<=8;i++)box(dark,i*1.5,.045,d*9.55,.74,.03,.32);
    box(white,d*7.4,.02,0,.15,.03,15);
  }
  return finish();
}
export function deckPlaneGeometry(){
  const {box,add,finish}=staticModel();
  const paint='#f1eddd',trim='#ea6939';
  add(new T.CylinderGeometry(.86,.38,10,14),paint,-.8,1.65,0,1,1,1,0,-Math.PI/2);
  add(new T.SphereGeometry(1,16,12),paint,4.15,1.65,0,1.65,.86,.86);
  add(new T.SphereGeometry(1,12,8),glass,2.3,2.28,0,1.65,.62,.7);
  box(trim,-5.1,2.6,0,1.36,2.34,.2,0,.38);
  box(paint,-4.8,1.85,0,1.5,.14,5);
  for(const side of [-1,1]){
    const g=new T.BoxGeometry(2.82,.2,7);
    const pos=g.attributes.position;
    for(let i=0;i<pos.count;i++){
      const t=.5+side*pos.getZ(i)/7;
      pos.setX(i,pos.getX(i)*(1-t*.55)-1.9*t);
    }
    g.computeVertexNormals();
    add(g,paint,1,1.58,side*3.5,1,1,1);
    box(trim,-.85,1.65,side*7,1.33,.25,.4);
    box(grey,-1.2,.83,side*1.58,.16,1.42,.18);
    for(const x of [-1.2,3.6])add(new T.CylinderGeometry(.37,.37,.24,12),dark,x,.37,side*(x<0?1.58:.16),1,1,1,Math.PI/2);
    box(trim,1.2,1.65,side*2.75,2.86,.86,.95);
    box(dark,2.69,1.65,side*2.75,.13,2.5,.14);
    box(dark,2.69,1.65,side*2.75,.13,.14,2.5);
  }
  box(grey,3.6,.8,0,.16,1,.2);
  return finish();
}
