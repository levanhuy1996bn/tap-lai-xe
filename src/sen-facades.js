import {Color,Matrix4} from 'three';
import {facades} from './lake-district.js';

// Coordinates below are measured outwards from the original frontage. Keep
// entrances at the same world coordinates on either side of the street.
const styles=[
  ['#f0d9ab','#92503d','#643c32','#385961'],
  ['#b9d5cc','#24665f','#285153','#4a7378'],
  ['#e1a77d','#9d4635','#623832','#3c5968'],
  ['#e7ded0','#354d61','#39505a','#537282'],
  ['#dcc4a5','#6d7143','#634835','#385053']
];
export function frontages(){
  const solid=[],panes=[],lit=[];
  for(const [i,[x,z,w,n,name]] of facades.entries()){
    const side=name?-1:1,front=z+side*6.5;
    const [plaster,accent,frame,glass]=styles[i%styles.length];
    const stone='#ebdeca',iron='#34434a';
    const put=(list,color,u,y,v,a,b,c,tilt=0)=>list.push({color,x:x+u,y,z:front+side*v,w:a,h:b,d:c,tilt:tilt*side});
    const box=(...args)=>put(solid,...args);
    const window=(...args)=>put(panes,...args);
    const lamp=(...args)=>put(lit,...args);
    const bays=Math.max(2,Math.round(w/3.8)),pitch=(w-.5)/bays;
    for(const edge of [-1,1]){
      box(plaster,edge*(w/2-.14),n*1.7,-.49,.28,n*3.4,1.34);
      box(frame,edge*(w/2-.15),.45,.04,.32,.9,.22);
    }
    // Shop interiors have a real gap behind the glazing, with one sheltered door.
    if(name){
      const panel=(w-.56-2.4)/2;
      for(const sign of [-1,1]){
        box('#514238',sign*(1.2+panel/2),1.51,-1.11,panel,2.8,.05);
        box(frame,sign*1.23,1.44,-.46,.14,2.69,1.19);
      }
    }else box('#514238',0,1.51,-1.11,w-.56,2.8,.05);
    box('#9e8f7d',0,.075,-.47,w-.5,.15,1.37);
    box(frame,0,2.84,-.42,w,.24,1.55);
    const entry=name?Math.floor(bays/2):i%bays;
    for(let k=0;k<bays;k++){
      const u=(k-(bays-1)/2)*pitch;
      const door=k===entry;
      const depth=door?-.52:-.04;
      const width=pitch-.12;
      // Existing sliding doors and their travel space stay clear.
      if(name&&Math.abs(u)<pitch*.5+1.1)continue;
      for(const edge of [-1,1])box(frame,u+edge*width/2,1.44,-.43,.095,2.69,1.12);
      if(door){
        box('#223c43',u,1.4,-.65,width,2.55,.09);
        box(accent,u,1.41,-.59,.095,2.55,.07);
        for(const edge of [-1,1])box('#e6b669',u+edge*.15,1.25,-.49,.035,.52,.06);
      }else{
        box('#795338',u,.48,-.58,width-.12,.7,.48);
        box(stone,u,.86,-.58,width-.07,.09,.56);
        for(let j=0;j<4;j++){
          const height=.2+.09*((i+j+k)%4);
          box([accent,'#af895c','#75918d',stone][j],u+(j-1.5)*.43,.91+height/2,-.6,.32,height,.29);
        }
        box(iron,u,1.45,0,.055,2.55,.07);
        lamp('#ffda93',u,2.52,-.71,width*.66,.065,.16);
      }
      window(glass,u,1.42,depth,width-.06,2.52,.018);
      box(frame,u,2.23,depth+.05,width,.065,.08);
    }
    if(!name){
      const reach=1.03+(i%3)*.18;
      box(accent,0,2.85,reach*.46,w-.05,.1,reach,.18);
      box(accent,0,2.66,reach*.94,w-.05,.21,.08);
      if(i%3===0)for(let k=0;k<Math.floor(w/.78);k++){
        const u=-w*.5+.38+k*.78;
        box('#f0dcb4',u,2.91,reach*.46,.31,.016,reach,.18);
        box('#f0dcb4',u,2.66,reach*.94+.044,.31,.21,.018);
      }
    }else box(accent,0,3,.75,w,.21,1.92,.12);
    for(let j=1;j<n;j++){
      const base=j*3.4;
      const balcony=!name&&n<7&&(i+j)%3!==0;
      // One recessed window per bay behind a projecting lintel.
      box(plaster,0,base+1.41,-.31,w-.44,3.39,.53);
      box(stone,0,base-.15,.09,w,.21,balcony?1.86:.66);
      for(let k=0;k<bays;k++){
        const u=(k-(bays-1)*.5)*pitch;
        const span=pitch*(name ? .86 : .69);
        box(frame,u,base+1.45,.02,span+.21,2.06,.14);
        const glow=(k*7+j*3+i)%5<2;
        put(glow?lit:solid,glow?'#ffd392':glass,u,base+1.45,.102,span,1.86,.036);
        box(frame,u,base+1.45,.15,.07,1.93,.07);
        box(stone,u,base+.42,.17,span+.32,.105,.34);
        if(!name&&i%2===1)box(accent,u-span*.5-.17,base+1.46,.145,.24,2.04,.18);
      }
      if(balcony){
        for(const y of [.29,.86])box(iron,0,base+y,.96,w-.36,.06,.055);
        for(let k=0;k<=bays*3;k++)box(iron,(k/(bays*3)-.5)*(w-.42),base+.41,.96,.045,.94,.05);
        for(const s of [-1,1])box(iron,s*(w/2-.21),base+.86,.47,.055,.06,.98);
        const pot=(j%2?1:-1)*(w/2-1.2);
        box('#a65d40',pot,base+.15,.58,1.28,.36,.42);
        box('#52734b',pot,base+.42,.58,1.35,.27,.48);
      }
    }
  }
  return {solid,panes,lit};
}

export function populateBatch(mesh,parts){
  const matrix=new Matrix4(),color=new Color();
  parts.forEach(({x,y,z,w,h,d,tilt,color:tint},index)=>{
    matrix.makeRotationX(tilt).scale({x:w,y:h,z:d}).setPosition(x,y,z);
    mesh.setMatrixAt(index,matrix);
    mesh.setColorAt(index,color.set(tint));
  });
  mesh.instanceMatrix.needsUpdate=true;
  mesh.instanceColor.needsUpdate=true;
  mesh.computeBoundingSphere();
}
