import {BufferGeometry,Color,Float32BufferAttribute,IcosahedronGeometry,Vector3} from 'three';
import {shrines} from './shrine.js';

const tau=2*Math.PI;
function geometry(points,colors,uv){
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(points,3));
  if(colors)g.setAttribute('color',new Float32BufferAttribute(colors,3));
  if(uv)g.setAttribute('uv',new Float32BufferAttribute(uv,2));
  return g;
}

// Stable per parish, including when the adaptive quality switches mid-visit.
export function grottoLandscape(id,compact){
  const index=Object.keys(shrines).indexOf(id);
  let seed=1717+index*4583;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const side=index%2?-1:1,fallX=side*(2.29+.15*Math.sin(index)),height=2.68+.32*Math.cos(index*3);
  const washes=[],xyz=[],colors=[],uv=[],leaves=[],greens=[],lights=[],tints=[];
  const shape=new IcosahedronGeometry(1,compact?1:2);
  const v=new Vector3(),color=new Color(),moss=new Color('#597438');
  function rock(x,y,z,w,h,d){
    const phase=random()*tau,lean=random()*.55-.275;
    const tint=['#827461','#a5967c','#776959','#615e54','#928672'][Math.floor(random()*5)];
    for(let i=0;i<shape.attributes.position.count;i++){
      v.fromBufferAttribute(shape.attributes.position,i);
      const r=1+.18*Math.sin(v.x*8+phase)*Math.cos(v.y*5+v.z*6)+.07*Math.cos(v.z*10+phase);
      const a=x+w*r*v.x+h*v.y*lean,b=y+h*r*v.y,c=z+d*r*v.z;
      xyz.push(a,b,c);
      uv.push(.64*a+.25*c,.77*b-.15*a+.22*c);
      const patch=Math.sin(5*a+3*b)+.6*Math.cos(13*b+4*c);
      color.set(tint).lerp(moss,Math.max(0,Math.min(.94,v.y*.87+patch*.57-.08)))
        .multiplyScalar(.63+.22*v.y+.2*v.z+.13*Math.sin(22*b-5*a));
      colors.push(color.r,color.g,color.b);
      const green=Math.exp(-.86*(a*a+(b-1.78)**2));
      const amber=Math.exp(-.68*((Math.abs(a)-2.46)**2+(b-3.32)**2));
      washes.push(.11*green+.41*amber,.55*green+.22*amber,.08*green+.055*amber);
    }
  }
  const peak=side*(.35+random()*.72);
  for(let j=-6;j<=6;j++){
    const x=j*.56,h=8.35-Math.abs(x+peak)*1.26+random()*.85;
    for(let y=.18;y<h;y+=.86)rock(x,y,-1.31,.81,.92+random()*.55,.76);
    for(let y=.24;y<h-.72;y+=.75){
      if(Math.abs(x)<1.5&&y<3||Math.abs(x)<1.1&&y>4&&y<6.85)continue;
      const wet=Math.abs(x-fallX)<.72&&y<height+.25;
      rock(x,y,wet?-.42:-.11+random()*.22,.67+random()*.24,.69+random()*.29,.75);
    }
  }
  for(const s of [-1,1]){
    for(let i=0;i<7;i++)rock(s*(3.32+random()*.46),.27+i*.42,.02,.57,.86,.62);
    for(let i=0;i<24;i++){
      const x=s*(1.73+random()*1.74),y=.54+random()*3.65;
      if(Math.abs(x-fallX)>.57)rock(x,y,.41,.26,.31+random()*.4,.37);
    }
  }
  rock(0,.21,.35,1.8,.34,.88);
  rock(0,3.6,.34,1.26,.52,.77);
  rock(fallX,height-.16,.47,.51,.21,.52);
  for(let i=0;i<24;i++){
    const a=tau*i/24;
    rock(fallX+.68*Math.sin(a),.24,.94+.43*Math.cos(a),.2,.14+random()*.08,.15);
  }
  shape.dispose();
  // Folded leaf blades share a single colour buffer.
  function leaf(x,y,z,angle,length,width,shade){
    const dx=Math.sin(angle)*length,dy=Math.cos(angle)*length;
    const u=Math.cos(angle)*width,w=-Math.sin(angle)*width;
    const base=[x,y,z],tip=[x+dx,y+dy,z+.065],mid=[x+.43*dx,y+.43*dy,z+.075];
    for(const s of [-1,1]){
      const edge=[mid[0]+s*u,mid[1]+s*w,z+.018];
      leaves.push(...base,...edge,...mid,...mid,...edge,...tip);
      color.set(shade).multiplyScalar(s<0?.7:1.14);
      for(let k=0;k<6;k++)greens.push(color.r,color.g,color.b);
    }
  }
  function vine(x,y,z,u,v,w){
    const a=[x-.011,y,z],b=[x+.011,y,z],c=[u-.011,v,w],d=[u+.011,v,w];
    leaves.push(...a,...b,...c,...b,...d,...c);
    for(let i=0;i<6;i++)greens.push(.068,.103,.021);
  }
  function bulb(x,y,z,tint){
    lights.push(x,y,z);
    color.set(tint);tints.push(color.r,color.g,color.b);
  }
  for(const s of [-1,1]){
    for(let j=0;j<15;j++){
      const x=s*(1.29+random()*2.15),top=7.43-Math.abs(x+peak)*1.06-random()*2;
      const count=7+Math.floor(random()*14);
      for(let k=0;k<count;k++){
        const a=x+.11*Math.sin(j+k*.42),b=top-k*.085;
        if(Math.abs(a-fallX)<.44&&b<height+.3||b<.45)break;
        if(k===0)vine(a,b+.23,-.39,a,b,.76);
        else vine(x+.11*Math.sin(j+(k-1)*.42),b+.085,.76,a,b,.76);
        leaf(a,b,.76,Math.PI+(k%2?1:-1)*(.48+random()*.91),.17+random()*.13,.066,k%3?'#42622d':'#86a342');
        if(k%4===0)bulb(a,b,.94,j%3?'#ffd489':'#bcf3ff');
      }
    }
    for(let i=0;i<42;i++){
      const x=s*(1.54+random()*3.5),y=.44+random()*.72;
      if(Math.abs(x-fallX)<.66)continue;
      for(let j=-3;j<=3;j++)leaf(x,y,1.06,j*.39,.26+random()*.48,.058,j%2?'#46672a':'#75943b');
    }
    for(let j=0;j<22;j++){
      const x=s*(2.53+j*.157),y=7.31+.6*Math.sin(x*3);
      const n=6+Math.floor(random()*13);
      for(let i=0;i<n;i++)bulb(x+.043*Math.sin(i*.7+j),y-.15*i,1.55+.23*Math.cos(j),j%4?'#fff1bc':'#adceff');
    }
    for(let i=0;i<180;i++){
      const a=i*.43;
      bulb(s*4.37+.219*Math.sin(a),.35+i*.031,.219*Math.cos(a),'#ffdf94');
    }
    for(let i=0;i<920;i++){
      const j=i%9,a=random()*tau,r=Math.sqrt(random());
      const x=s*4.37+1.2*Math.cos(j*2.4)+r*1.23*Math.sin(a),y=6+j*.24+r*1.05*Math.cos(a);
      const z=Math.sin(j*2.4)+1.18*Math.sqrt(1-r*r);
      const angle=random()*tau,length=.14+random()*.24;
      if(!compact||i<540)leaf(x,y,z,angle,length,.09,i%3?'#35562c':'#638744');
    }
  }
  const water=[],flow=[];
  // The lip projects over the rock. Drop grows quadratically with flight time.
  function point(i,j){
    const t=i/24,u=j/10;
    water.push(fallX+(u-.5)*(.49-.12*t+.31*t*t)+.046*Math.sin(12*u+4*t),
      height-(height-.34)*t*t,.88+.37*t+.033*Math.sin(17*u));
    flow.push(u,t);
  }
  for(let i=0;i<24;i++)for(let j=0;j<10;j++){
    point(i,j);point(i+1,j);point(i,j+1);
    point(i,j+1);point(i+1,j);point(i+1,j+1);
  }
  const cliff=geometry(xyz,colors,uv),ivy=geometry(leaves,greens);
  cliff.setAttribute('wash',new Float32BufferAttribute(washes,3));
  cliff.computeVertexNormals();ivy.computeVertexNormals();
  return {cliff,ivy,bulbs:geometry(lights,tints),cascade:geometry(water,null,flow),fallX};
}
