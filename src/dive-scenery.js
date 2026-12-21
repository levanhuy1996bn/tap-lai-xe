import * as T from 'three';
import {staticModel} from './static-model.js';
import {aquaX,basins,riverZ} from './game/aqua.js';

// Independent underwater shell, so roads and the opaque terrain never cover a diver.
export function poolShell(id){
  const {box,add,finish}=staticModel();
  const tile='#69c8dd';
  if(id==='river'){
    for(const r of [.78,1.22]){
      add(new T.CylinderGeometry(1,1,1,96,1,true),tile,aquaX,-1.65,riverZ,17*r,4.5,25*r);
    }
    box(tile,aquaX,-3.94,riverZ,48,.16,66);
  }else{
    const {w,d,z}=basins.find(b=>b.id===id);
    box(tile,aquaX,-3.94,z,w,.16,d);
    for(const side of [-1,1]){
      box(tile,aquaX+side*(w+.14)/2,-1.7,z,.14,4.6,d);
      box(tile,aquaX,-1.7,z+side*(d+.14)/2,w,4.6,.14);
    }
    if(id==='lap')for(let lane=-2;lane<=2;lane++){
      for(let n=0;n<38;n++)add(new T.CylinderGeometry(.119,.119,.78,6),n%5<2?'#d33661':'#fff5cc',
        aquaX-18.5+n,.32,z+lane*3.4,1,1,1,0,Math.PI/2);
    }
    if(id==='lap')for(let i=0;i<6;i++){
      const line=z+(i-2.5)*3.4;
      box('#133e71',aquaX,-3.846,line,34,.019,.2);
      for(const side of [-1,1])box('#133e71',aquaX+side*17,-3.84,line,.21,.019,1.4);
    }
  }
  return finish();
}
export function seabed(island,low){
  const m=staticModel(),{add,bush}=m;
  const {x,z}=island;
  const sand=new T.PlaneGeometry(176,176,92,92).rotateX(-Math.PI/2);
  const vertices=sand.attributes.position;
  for(let i=0;i<vertices.count;i++){
    const a=vertices.getX(i),b=vertices.getZ(i);
    vertices.setY(i,.23*Math.sin(.43*a+.36*b)+.13*Math.cos(.61*b)+Math.max(0,29-Math.hypot(a,b))*.38);
  }
  sand.computeVertexNormals();
  add(sand,'#e5d4aa',x,-5.6,z,1,1,1);
  const colors=['#ff6249','#ffc744','#ff8297','#ab68de','#4eddb4'];
  function branch(c,a,h,b,u,v,w,r){
    const dir=new T.Vector3(u,v,w);
    const g=new T.CylinderGeometry(r*.7,r,dir.length(),5);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()));
    add(g,c,a+u/2,h+v/2,b+w/2,1,1,1);
  }
  for(let j=0;j<52;j++){
    const theta=(j%26-12.5)*.132+.06*(j%2);
    const r=(j<26?34:45)+2.5*Math.sin(2.41*j);
    const a=x+r*Math.cos(theta),b=z+r*Math.sin(theta);
    const c=colors[j%5];
    bush('#406372',a,-5.42,b,1.43,1.03);
    bush('#637c83',a+.85,-5.2,b-.68,.94,.71);
    for(let k=0;k<(low?4:7);k++){
      const f=k*2.4+j,u=a+Math.cos(f)*.69,v=b+.74*Math.sin(f);
      const h=.63+.48*Math.sin(k*7+j);
      if(j%3===0){
        add(new T.CylinderGeometry(.18,.12,1,8),c,u,-4.65+h*.5,v,1,h,1);
        add(new T.CylinderGeometry(.124,.124,.04,8),'#693061',u,-4.64+h,v,1,1,1);
      }else if(j%3===1){
        add(new T.DodecahedronGeometry(),k%2?c:'#ffab51',u,-4.55+h*.51,v,.57,.124,.49,0,.22*Math.sin(k));
      }else{
        branch(c,u,-4.68,v,.16,h,.1,.105);
        for(const s of [-1,1])branch(c,u+.08,-4.68+h*.46,v+.05,s*.28,h*.51,.17,.065);
      }
      const blade=new T.ConeGeometry(.12,1,4).rotateZ(.32*Math.cos(f));
      add(blade,k%2?'#299378':'#68ac51',a+1.55*Math.cos(f),-5.22,b+1.43*Math.sin(f),1,1.45+h,1);
    }
  }
  return m.finish();
}
