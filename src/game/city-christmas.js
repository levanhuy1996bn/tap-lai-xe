import {trees,parkPoint} from './parks.js';
import {facades} from '../lake-district.js';

const tau=2*Math.PI;
const gold='#ffca58',cream='#fff2c6',ruby='#ff3652',ice='#73dcff',mint='#4bf6af';
const palettes=[[gold,cream,ruby,gold],[ice,cream,gold,ice],[ruby,gold,mint,cream]];

// The fountain island already has a physical perimeter. Keep the paths,
// the roundabout and the crossing beneath the canopy clear.
export function plaza({tree,round,box,bulb,bethlehem,present,strand}){
  round('#8d263a',0,.98,0,4.2,4.4,.82,48);
  round(gold,0,1.4,0,4.3,4.3,.12,48);
  tree(0,1.45,0,17);
  bethlehem(0,18.72,0,1.8);
  // Span the fountain with gold guy wires and the avenue with curved steel ribs.
  function cable(x,y,z,u,v,w){
    const horizontal=Math.hypot(x-u,z-w);
    box('#806443',(x+u)/2,(y+v)/2,(z+w)/2,.036,Math.hypot(horizontal,v-y),.036,
      -Math.atan2(horizontal,v-y),Math.atan2(z-w,u-x));
  }
  for(let i=0;i<24;i++){
    const a=i*tau/24,x=Math.cos(a),z=Math.sin(a);
    present(3.72*x,1.48,3.72*z,.55+.24*(i%2),['#cb193b','#087268','#305795'][i%3]);
    const canopy=t=>[8.9*x*t,17.6-14.6*t-2.4*Math.sin(Math.PI*t),8.9*z*t];
    for(let j=0;j<7;j++)cable(...canopy(j/7),...canopy((j+1)/7));
    strand(42,canopy,.62,[gold,cream]);
    round('#b18a40',8.9*x,1.74,8.9*z,.038,.062,2.6);
    bulb(8.9*x,3,8.9*z,cream,1.6);
  }
  for(const radius of [4.27,9.46])strand(160,t=>[radius*Math.sin(t*tau),radius<5?1.32:.58,radius*Math.cos(t*tau)],.83,[gold,cream]);
  for(let i=0;i<8;i++){
    const x=25+i*20;
    // The north end is attached to the existing avenue poles.
    box('#30534e',x,3.88,8,.14,7.76,.14);
    for(const side of [-1,1]){
      strand(38,t=>[x+.13*Math.sin(t*24),.5+6.9*t,side*8+.13*Math.cos(t*24)],.52,[gold]);
      const arch=t=>[x,7.6+2.56*Math.sin(t*Math.PI),side*8*t];
      for(let j=0;j<10;j++)cable(...arch(j/10),...arch((j+1)/10));
      strand(44,arch,.68,palettes[i%3]);
      for(const z of [2,4,6]){
        const top=7.6+2.56*Math.sin(z*Math.PI/8);
        box('#aa875c',x,top-.52,side*z,.025,1.04,.025);
        bulb(x,top-1.04,side*z,cream,1.48);
      }
    }
    // Hang the outline perpendicular to the direction of travel.
    for(let k=0;k<10;k++){
      const angle=k*tau/10,r=k%2?.36:.9;
      const next=(k+1)*tau/10,r2=k%2?.9:.36;
      cable(x,6.8+r*Math.cos(angle),r*Math.sin(angle),x,6.8+r2*Math.cos(next),r2*Math.sin(next));
      strand(7,t=>[x,6.8+(1-t)*r*Math.cos(angle)+t*r2*Math.cos(next),
        (1-t)*r*Math.sin(angle)+t*r2*Math.sin(next)],.49,[cream,gold]);
    }
    if(i<7)for(const side of [-1,1])strand(62,t=>[x+t*20,7.65-1.4*Math.sin(t*Math.PI),8*side],.67,[gold,cream]);
  }
  for(const [x,z,width,floors,name] of facades){
    const front=z-250+(name?-1:1)*8.54;
    for(const h of [3.1,3.4*floors])strand(Math.ceil(width*3),t=>
      [x+415+(t-.5)*width,h-.64*Math.abs(Math.sin(Math.PI*Math.ceil(width/6)*t)),front],.74,[cream,gold]);
  }
}

export function showroom({tree,present,wreath,swag,strand,bulb,bethlehem}){
  tree(3.21,.08,-.56,2.63);
  present(2.74,.08,-.16,.43,'#bf1a3b');
  present(3.51,.08,-.09,.35,'#247871');
  for(const s of [-1,1]){
    swag(2.22*s,4.19*s,3.44,1.21,.35);
    wreath(3.13*s,2.84,1.36,.29);
    strand(28,t=>[s*3.75+.09*Math.sin(24*t),.12+2.42*t,.39+.09*Math.cos(24*t)],.36,[gold,ruby]);
    for(let i=0;i<8;i++)bulb(s*(.18+i*.45),2.55-(i%3)*.06,1.13,cream,.49);
  }
  strand(66,t=>[-4.29+8.58*t,3.47,1.15],.42,[cream,gold]);
  bethlehem(0,4.14,1.12,.59);
}

export function residence({wreath,swag,strand,bulb,bethlehem}){
  swag(-1.89,1.89,3.35,2.99,.43);
  wreath(1.27,2.12,2.94,.32);
  bethlehem(-1.26,2.44,2.96,.32);
  strand(48,t=>[1.99,3.34-.21*Math.abs(Math.sin(t*3*Math.PI)),2.91-5.82*t],.41,[gold,cream]);
  for(const z of [-2.66,2.66])for(let i=0;i<14;i++)bulb(1.93,.45+i*.2,z,gold,.35);
}

// Coordinates are local to each building. A whole scenery cell shares one
// point buffer, regardless of the number of roofs and windows.
export function roofLights(objects,route,width,depth,put){
  for(const o of objects){
    if(o.kind!=='building')continue;
    const a=o.angle??0,c=Math.cos(a),s=Math.sin(a);
    const y=route.heightAt(o.x,o.z)-.14;
    const w=o.villageHouse?o.width:width,d=o.villageHouse?o.depth:depth;
    const colors=palettes[(o.index??0)%3];
    function dot(x,h,z,i){
      put(o.x+x*c-z*s,y+h,o.z+x*s+z*c,colors[i%4],.52);
    }
    for(const side of [-1,1]){
      for(let i=0;i<=24;i++){
        const t=i/24,h=o.height-.41*Math.abs(Math.sin(t*2*Math.PI));
        dot((t-.5)*w,h,side*(d/2+.32),i);
        dot(side*(w/2+.32),h,(t-.5)*d,i);
        if(o.height>6)dot((t-.5)*w,3.08-.32*Math.sin(t*Math.PI),side*(d/2+.43),i);
      }
    }
  }
}

export function lampLights(lamp,ground,put){
  const {x,z}=lamp.base??lamp;
  const c=-Math.sin(lamp.angle??0),s=Math.cos(lamp.angle??0);
  const accent=palettes[Math.abs(Math.round(x+z))%3];
  for(let i=0;i<30;i++){
    const a=i*.66;
    put(x+.125*Math.sin(a),ground+1.35+.09*i,z+.125*Math.cos(a),accent[i%4],.43);
  }
  for(let i=0;i<32;i++){
    const a=i*tau/32,r=.44+.23*Math.cos(5*a);
    const u=r*Math.sin(a);
    put(x+u*c,ground+4.7+r*Math.cos(a),z+u*s,i%2?cream:gold,.52);
  }
}


export function parkLights(park,put){
  for(const [index,[x,z]] of trees.entries()){
    const base=parkPoint(park,x,z),palette=palettes[index%3];
    for(let i=0;i<36;i++){
      const a=i*tau/12,r=.24;
      put(base.x+r*Math.cos(a),park.ground+.64+i*.055,base.z+r*Math.sin(a),palette[i%4],.49);
    }
    for(let i=0;i<40;i++){
      const a=i*tau/40;
      put(base.x+2.16*Math.cos(a),park.ground+3.7+index%3*.7+.32*Math.cos(4*a),
        base.z+2.16*Math.sin(a),palette[i%4],.61);
    }
  }
}
