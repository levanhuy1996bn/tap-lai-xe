import {naveWindows} from './church-daylight.js';
import {reredos,sanctuaries} from './sanctuary.js';
// Geometry uses the same local coordinates and batched materials as the facade.
export function furnishChurch(site,{add,box,round,ring,cross,windowAt,lancet,rock}){
  const gothic=(site.style??site.id)==='anh-sao',hill=(site.style??site.id)==='thien-an';
  const w=site.width,sides=[-1,1],tau=2*Math.PI;
  const [cloth,wood,vault,jewel,flower]=sanctuaries[site.id];
  const oak=gothic?'#a45c32':hill?'#aa7042':'#ce8443';
  const gold='#e5ae51',brass='#af7133',marble='#fff1ce',light='#ffdf92';
  const plaster=site.id==='nam-dinh'?'#efbb6b':gothic?'#ead4ab':hill?'#ada698':'#fff0d3';
  const stone=site.id==='nam-dinh'?'#f3e6d0':hill?'#685f5a':'#c69869';
  const span=gothic?5.5:w-.35;
  const {spring,sill,height:glassHeight,first,spacing,width}=naveWindows(site);
  const rise=gothic?5.1:hill?4.5:2.45;
  function candle(x,y,z,h){
    round(brass,x,y+.025,z,.09,.13,.05);
    round(marble,x,y+h/2+.04,z,.058,.064,h);
    add(rock,light,x,y+h+.138,z,.047,.116,.049,0,0,true);
  }
  // Marble aisle, bordered textile runner and parquet below each set of pews.
  box('#d9c3a5',0,.049,-11,2*w-.46,.016,21.5);
  box(cloth,0,.07,-8.8,2.56,.018,17.6);
  for(const s of sides){
    for(const x of [1.07,1.19])box(gold,s*x,.082,-8.8,.028,.006,17.6);
    for(let i=0;i<34;i++)box(gold,s*1.13,.086,-.24-i*.51,.088,.006,.088,0,.785);
    for(let i=0;i<40;i++)box(i%2?'#997056':'#ad8060',s*(w+1.4)/2,.061,-.54-i*.53,w-1.96,.014,.517);
  }
  for(const {dx,dz,length:l} of site.pews){
    box('#60422e',dx,.075,dz+.02,l+.05,.009,.76);
    box(wood,dx,.441,dz,l,.12,.56);
    box(cloth,dx,.524,dz-.025,l-.18,.065,.42);
    box(wood,dx,.758,dz+.24,l,.58,.09);
    box(oak,dx,1.058,dz+.24,l+.055,.085,.14);
    box(brass,dx,.97,dz+.291,l-.08,.014,.012);
    box(wood,dx,.69,dz+.353,l-.22,.049,.15);
    for(const s of sides){
      const x=dx+s*(l/2-.06);
      box(wood,x,.48,dz,.13,.84,.59);
      box(oak,x,.913,dz,.15,.076,.62);
      box(oak,x,.133,dz,.16,.14,.66);
      round(brass,x,1.08,dz+.23,.058,.08,.075);
      const outer=x+s*.07;
      box(gold,outer,.59,dz,.012,.28,.045);
      box(gold,outer,.65,dz,.012,.042,.18);
      box('#482128',dx+s*l*.25,.758,dz+.35,.23,.065,.15);
      box('#f3dfb6',dx+s*l*.25,.758,dz+.428,.215,.035,.01);
    }
  }

  // Pointed arcade between ochre piers. The spring line clears the seats.
  if(site.id==='nam-dinh'){
    for(const s of sides)for(let bay=0;bay<5;bay++){
      const mid=-3.95-bay*3.7;
      for(const k of sides)for(let i=0;i<8;i++){
        const point=t=>[mid+k*1.85*(1-t*t),5.66+2.58*t];
        const [z,y]=point(i/8),[u,v]=point((i+1)/8);
        const roll=Math.atan2(v-y,u-z);
        box('#fff0cb',s*span,(y+v)/2,(z+u)/2,Math.hypot(v-y,u-z)+.026,.19,.67,roll,-Math.PI/2);
        box('#20505c',s*span,(y+v)/2-.16,(z+u)/2,Math.hypot(v-y,u-z)+.02,.13,.54,roll,-Math.PI/2);
      }
    }
  }
  // Barrel vaults with transverse ribs. The mountain chapel has a timber ceiling.
  const segments=hill?6:16;
  const curve=t=>[span*Math.sin(t),spring+rise*Math.cos(t)];
  for(let i=0;i<segments;i++){
    const a=curve(Math.PI*(i/segments-.5)),b=curve(Math.PI*((i+1)/segments-.5));
    const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
    box(hill&&i%2?oak:vault,x,y,-11,length+.025,.15,21.95,angle);
    for(const z of [-2.1,-5.8,-9.5,-13.2,-16.9,-20.6]){
      box(hill?wood:stone,x,y-.14,z,length+.07,.27,.32,angle);
      box(gold,x,y-.295,z,length+.04,.058,.09,angle);
    }
  }
  for(const s of sides){
    box(plaster,s*(w-.255),spring/2,-11,.065,spring,21.48);
    box(wood,s*(w-.315),.72,-11,.13,1.44,21.48);
    for(const y of [.24,1.42,spring-.22])box(gold,s*(w-.38),y,-11,.14,.078,21.48);
    for(let i=0;i<5;i++){
      const z=-5.8-i*3.7;
      // Leave the framed Stations a continuous strip above the wainscot.
      windowAt(s*(w-.31),sill,first-i*spacing,width,glassHeight,-s*Math.PI/2);
      if(gothic){
        for(let j=0;j<4;j++){
          const t=.28+j*.32;
          box(light,s*span*Math.sin(t),spring+rise*Math.cos(t)-.18,z+1.85,.065,.08,.24,t,0,true);
        }
      }
      const x=s*span;
      round(hill?wood:plaster,x,spring/2,z,.29,.35,spring,12);
      for(const y of [.21,.55,spring-.52,spring-.24]){
        round(y<1?stone:gold,x,y,z,.43,.46,.18,12);
      }
      if(gothic){
        box(plaster,s*7.36,7,z,3.97,.23,.32);
        box(plaster,s*7.36,7.26,z,4,.16,3.75);
      }
    }
  }

  // Suspended brass chandeliers with individually lit candle tips.
  for(const z of [-5.3,-12.5]){
    const y=gothic?5.75:hill?5.3:4.93;
    round(brass,0,(y+spring+rise)/2,z,.03,.03,spring+rise-y);
    round(gold,0,y+.42,z,.085,.16,1.04);
    add(rock,light,0,y-.18,z,.17,.28,.17,0,0,true);
    for(let i=0;i<10;i++){
      const a=i*tau/10;
      const x=.88*Math.sin(a),dz=.88*Math.cos(a);
      box(gold,x/2,y,z+dz/2,.043,.06,.91,0,a);
      box(brass,x,y,z+dz,.61,.099,.055,0,a);
      candle(x,y+.04,z+dz,.23);
      add(rock,light,x,y-.18,z+dz,.052,.145,.052,0,0,true);
    }
  }

  for(const s of sides){
    for(const z of [-5.8,-9.5,-13.2,-16.9]){
      const x=s*(span-.43);
      box(brass,x,2.85,z,.38,.067,.18);
      round(brass,x,2.92,z,.17,.17,.07);
      round(light,x,3.12,z,.14,.14,.38,8,true);
      round(brass,x,3.46,z,.015,.21,.27);
    }
  }

  // Sanctuary, reredos and radiating cross.
  const high=gothic?9.65:hill?7.35:5.99;
  box(plaster,0,spring/2,-21.69,w*2-.65,spring,.12);
  for(const [size,c,depth] of [[1,wood,0],[.95,gold,.04],[.92,cloth,.08]]){
    add(lancet,c,0,0,-21.52+depth,5.54*size,high*size,1);
  }
  const cy=gothic?4.66:hill?4.29:3.92;
  reredos(site,{box,add,rock,ring},cy,gothic?1.26:hill?1.13:1);
  for(const s of sides){
    for(const [y,r,h,c] of [[.56,.57,.15,brass],[.89,.465,.56,marble],[1.18,.49,.064,gold],[1.25,.54,.088,marble]])
      round(c,3.74*s,y,-20.77,r,r,h,16);
    windowAt(3.74*s,1.4,-21.59,1.62,high*.68);
    for(const x of [2.48,4.88]){
      const h=x===2.48?high*.74:high*.62;
      round(marble,x*s,h/2,-21.13,.19,.24,h,12);
      for(const y of [.6,h-.27,h])round(gold,x*s,y,-21.13,.28,.3,.14);
    }
  }
  for(let i=0;i<3;i++){
    box(marble,0,.13+i*.14,-19.78-i*.18,2*w-.92-i*.45,.15,4.34-i*.36);
    box(brass,0,.14+i*.14,-17.598-i*.36,2*w-.93-i*.45,.034,.022);
  }
  box(wood,0,.96,-19.35,3.35,.98,1.17);
  box(marble,0,1.49,-19.35,3.86,.16,1.48);
  box(cloth,0,1.02,-18.57,.94,1.13,.045);
  for(const s of sides){
    const pattern=sanctuaries[site.id][5];
    const count=['timber','water','crown'].includes(pattern)?7:pattern==='beads'?5:4;
    for(let i=0;i<count;i++){
      const step=.998/count;
      const x=s*(.54+(i+.5)*step);
      box(oak,x,.954,-18.742,step-.035,.72,.061);
      const y=pattern==='crown'?1.13-.12*(i%2):pattern==='water'?.96+.12*Math.sin(i):.96;
      if(pattern==='beads'||pattern==='olive'||pattern==='rose'){
        add(rock,gold,x,y,-18.69,.081,.085,.024);
        add(rock,jewel,x,y,-18.67,.054,.056,.016);
      }else{
        box(gold,x,y,-18.7,.101,.101,.014,Math.PI/4);
        box(jewel,x,y,-18.689,.071,.071,.013,Math.PI/4);
      }
    }
    box(gold,.425*s,1.02,-18.54,.032,1.13,.02);
    for(let i=0;i<3;i++)candle(s*(1.12+i*.28),1.58,-19.41,.34+i*.11);
    const x=s*2.94;
    round(brass,x,.79,-20.97,.22,.31,.64,12);
    for(let i=0;i<15;i++){
      const a=i*2.4,r=.47*Math.sqrt(i/15);
      add(rock,i%3?'#2e714b':'#649245',x+r*Math.sin(a),1.25,-20.97+r*Math.cos(a),.105,.41,.119,Math.sin(a));
      add(rock,i%3?'#fff0d2':flower,x+r*Math.sin(a),1.71-r*.82,-20.97+r*Math.cos(a),.14,.14,.15);
    }
  }
  cross(0,.99,-18.5,.41);
  box(wood,2.78,.78,-17.45,.78,1.42,.72);
  box(oak,2.78,1.51,-17.45,1,.14,.81);
  box(marble,2.78,1.62,-17.45,.55,.075,.37);
  box(gold,2.78,1.665,-17.45,.025,.012,.4);
  cross(2.78,.89,-17.06,.36);
}
