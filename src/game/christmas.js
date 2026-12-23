import {architecture} from './church-architecture.js';
import {BufferGeometry,Color,Float32BufferAttribute,Shape,ShapeGeometry} from 'three';
import {churchModel} from './church-model.js';

export const christmasColors={
  'anh-sao':['#ffb23c','#ffe9ae','#ff5267','#ffd36c'],
  'an-binh':['#ff475f','#ffc357','#51efa5','#fff3c1'],
  'thien-an':['#72ceff','#eafaff','#99a6ff','#ffd37c']
};
export function eveningLight(hour){
  const t=Math.max(0,Math.min(1,Math.abs(12-hour)-5.35));
  return t*t*(3-2*t);
}

const tau=Math.PI*2,sides=[-1,1];
function makeStar(){
  const path=new Shape();
  for(let i=0;i<16;i++){
    const a=i*tau/16,r=i%2?.22:i%4?.52:1;
    const x=r*Math.sin(a),y=r*Math.cos(a)*(i===8?1.46:1);
    if(i===0)path.moveTo(x,y);else path.lineTo(x,y);
  }
  path.closePath();
  return new ShapeGeometry(path);
}
const star=makeStar();
export function christmasModel(site,inside=false,festive=false,display){
  const namDinh=site.id==='nam-dinh';
  const colors=christmasColors[site.style??site.id]??christmasColors['an-binh'],hill=(site.style??site.id)==='thien-an',city=(site.style??site.id)==='anh-sao';
  const gold='#ffbf43',red=hill?'#2f70a8':'#c51a35',warm='#ffcf68',pine='#145340';
  const points=[],tints=[],sizes=[],tint=new Color();
  function bulb(x,y,z,c=warm,size=.68){
    points.push(x,y,z);
    tint.set(c);
    tints.push(tint.r,tint.g,tint.b);
    sizes.push(size);
  }
  function strand(count,position,size=.62,palette=colors){
    for(let i=0;i<count;i++)bulb(...position(i/(count-1)),palette[i%palette.length],size);
  }
  function ornaments({add,box,round,ring,rock}){
    function gem(x,y,z,r,c){add(rock,c,x,y,z,r,r,r)}
    function bethlehem(x,y,z,r){
      add(star,gold,x,y,z,r,r,1,0,0,true);
      add(star,'#fff7cd',x,y,z+.02,r*.72,r*.72,1,0,0,true);
      bulb(x,y,z+.045,'#fff2a6',r*4.1);
      for(let i=0;i<8;i++){
        const a=i*tau/8;
        bulb(x+Math.sin(a)*r*.7,y+Math.cos(a)*r*.7,z+.03,warm,r*.58);
      }
    }
    function bow(x,y,z,r){
      for(const s of sides){
        add(rock,red,x+s*.46*r,y,z,.57*r,.42*r,.24*r,s*.32);
        box(red,x+s*.29*r,y-.58*r,z,.31*r,1.18*r,.09*r,s*.45);
      }
      gem(x,y,z+r*.18,.28*r,gold);
    }
    function wreath(x,y,z,r){
      ring(x,y,z,r,.16*r,pine);
      for(let i=0;i<28;i++){
        const a=i*tau/28,px=x+r*Math.sin(a),py=y+r*Math.cos(a);
        gem(px,py,z,r*.21,i%2?'#27854f':pine);
        if(i%2)bulb(px,py,z+r*.23,colors[i%4],r*.8);
        else gem(px,py,z+r*.21,r*.105,i%4?red:gold);
      }
      bow(x,y-r*.83,z+r*.34,.49*r);
    }
    function present(x,y,z,r,c){
      box(c,x,y+r*.4,z,r,r*.8,r);
      box(c,x,y+r*.83,z,r*1.07,r*.15,r*1.07);
      box(gold,x,y+r*.46,z,r*.16,r*.93,r*1.08);
      box(gold,x,y+r*.46,z,r*1.08,r*.93,r*.16);
      bow(x,y+r*.99,z,r*.24);
    }
    function tree(x,y,z,h){
      round('#78412e',x,y+.09*h,z,.043*h,.05*h,.18*h);
      for(let k=0;k<7;k++){
        const bottom=.1+k*.115,r=.212-k*.0216,depth=.34-k*.021;
        round(['#10443c','#145d48','#19664b'][k%3],x,y+h*(bottom+depth/2),z,0,r*h,depth*h,16);
        if(hill)round('#b7d9ea',x,y+h*(bottom+.023),z,r*h*.88,r*h*1.007,.043*h,16);
        const count=Math.round(r*h*13)+6;
        for(let j=0;j<count;j++){
          const a=(j+.28*k)*tau/count,offset=.04+.028*Math.cos(4*a+k);
          const reach=h*r*(1-offset/depth+.045);
          const px=x+reach*Math.sin(a),pz=z+reach*Math.cos(a),py=y+h*(bottom+offset);
          bulb(px,py,pz,colors[(k+j)%4],h*.105);
          if(j%3===0)gem(px,py-.036*h,pz,.016*h,j%2?gold:red);
        }
      }
      bethlehem(x,y+1.015*h,z,h*.114);
    }
    function swag(x1,x2,y,z,drop){
      const position=t=>[x1+(x2-x1)*t,y-drop*4*t*(1-t),z];
      const n=Math.ceil(Math.abs(x2-x1)*5);
      for(let i=0;i<=n;i++)gem(...position(i/n),.148,i%2?'#206240':pine);
      strand(n,t=>{const [x,h]=position(t);return [x,h,z+.16]},.5);
      bow(x1,y,z+.18,.29);
    }
    if(display)return display({tree,bethlehem,wreath,present,swag,bulb,strand,round,box});
    if(festive&&(!namDinh||inside)){
      // Suspended stars and scalloped garlands above the nave and forecourt.
      const span=inside?(city?5.5:site.width-.35):5;
      const height=inside?(city?6.45:hill?4.55:4.1):5.65;
      const rows=inside?[-4,-7.56,-11.12,-14.68]:[3,8,13,18];
      for(const z of rows){
        const arch=t=>height+(inside?.68:1.48)*Math.sin(Math.PI*t);
        strand(56,t=>[span*(2*t-1),arch(t),z],.55,[colors[1],warm]);
        for(let i=1;i<10;i++){
          const t=i/10,x=span*(2*t-1),y=arch(t),drop=i%2?.72:.41;
          box('#bd9056',x,y-drop/2,z,.014,drop,.014);
          if(i%2)bethlehem(x,y-drop,z,i===5?.33:.19);
          else bulb(x,y-drop,z,colors[0],.91);
        }
        if(!inside)for(const s of sides){
          round('#746045',span*s,height/2,z,.045,.074,height);
          strand(24,t=>[span*s+.09*Math.cos(t*25),height*t,z+.09*Math.sin(t*25)],.42,[warm]);
        }
      }
      if(inside){
        for(const {dx,dz,length} of site.pews){
          const x=dx-Math.sign(dx)*(length/2-.1);
          round('#a97a39',x,1.09,dz+.23,.089,.055,.13);
          round('#fff5cd',x,1.23,dz+.23,.045,.047,.19);
          add(rock,'#ffea96',x,1.38,dz+.23,.034,.091,.034,0,0,true);
          bulb(x,1.38,dz+.23,'#ffb038',1.14);
        }
      }else{
        for(const s of sides){
          for(let k=0;k<5;k++){
            const x=s*(.9+k*.94);
            strand(64,t=>[x*t,7.13+(city?6:3)*(1-t)-1.8*Math.sin(Math.PI*t)-k*.23*t,1.1+t*16.9],.5,[warm,colors[1],colors[0]]);
          }
          for(let i=0;i<11;i++){
            const z=1.6+1.82*i;
            round('#ab732d',s*2.1,.17,z,.11,.135,.29);
            add(rock,'#fff1ae',s*2.1,.37,z,.092,.155,.092,0,0,true);
            bulb(s*2.1,.39,z,warm,1.45);
          }
        }
      }
    }
    if(inside){
      for(const sign of sides){
        tree((city?5.08:4.93)*sign,.47,-19.55,city?4.45:3.35);
        present(4.58*sign,.47,-18.86,.42,red);
        const side=site.width-.59;
        for(let i=0;i<5;i++){
          const z=-5.8-i*3.7;
          strand(22,t=>[sign*side,(city?6.28:hill?4.32:3.92)-.44*Math.sin(t*Math.PI),z+t*3.7],.39);
        }
        const span=city?5.5:site.width-.35;
        for(const z of [-5.8,-9.5,-13.2,-16.9]){
          strand(36,t=>[sign*span+.39*Math.sin(6*tau*t),.85+t*3.4,z+.39*Math.cos(6*tau*t)],.37);
        }
      }
      for(const {dx,dz,length} of site.pews){
        const x=dx-Math.sign(dx)*(length/2-.12);
        bow(x,1,dz+.34,.118);
        bulb(x,1,dz+.39,warm,.23);
      }
      for(const z of [-5.8,-9.5,-13.2,-16.9]){
        const span=city?5.5:site.width-.35;
        strand(64,t=>[span*Math.sin((t-.5)*Math.PI),(city?6.6:hill?4.6:4.15)-.36+
          (city?5.1:hill?4.5:2.45)*Math.sin(Math.PI*t),z+.18],.43,[colors[0],warm]);
      }
      return;
    }

    if(namDinh){
      // The illuminated green cone occupies the left bed, opposite the grotto.
      const height=13.3;
      round('#097b62',-7,.86+height/2,7,.025,2.32,height,32,true);
      for(let i=0;i<20;i++){
        const a=tau*i/20;
        strand(29,t=>[-7+(2.36-2.31*t)*Math.sin(a),.87+t*height,7+(2.36-2.31*t)*Math.cos(a)],
          i%4?.26:.45,['#58ffd7','#1dd899','#ceeefb']);
      }
      bethlehem(-7,14.57,7,1.03);
    }else tree(-7,.79,7,city?9.35:hill?8:7.6);
    for(let i=0;i<7;i++)present(-7+1.07*Math.cos(i*2.4),.79,7+2.02*Math.sin(i*2.4),.54+.11*(i%3),[red,'#218375','#93549c'][i%3]);

    // Grotto on the right garden bed. The figures are carved, painted miniatures.
    box('#846340',7,.87,7,2.98,.22,3.6);
    box('#382737',7,2.01,6.1,2.85,2.45,.32);
    add(rock,'#453330',7,2.66,6.12,1.46,1.14,.41);
    for(let i=0;i<18;i++){
      const a=i*2.4;
      add(rock,'#e2b966',7+.51*Math.sin(a),1.025,8+.43*Math.cos(a),.35,.026,.047,0,a);
    }
    for(let i=0;i<17;i++){
      const a=Math.PI*i/16,x=7+1.32*Math.cos(a),y=2.42+1.27*Math.sin(a);
      add(rock,i%2?'#8c7864':'#746555',x,y,6.87,.42,.44,.99,a);
      bulb(x,y,7.86,warm,.58);
    }
    for(const s of sides){
      for(let i=0;i<4;i++)add(rock,i%2?'#655645':'#9d8164',7+s*1.33,1.1+i*.42,6.9,.35,.37,.94);
      const x=7+s*.78;
      round(s<0?'#509aca':'#a35439',x,1.54,7.14,.18,.39,1.08,12);
      add(rock,s<0?'#ece1c8':'#734128',x,2.15,7.04,.282,.354,.29);
      gem(x,2.14,7.2,.225,'#edb688');
      ring(x,2.19,7,.35,.033,warm,true);
      for(const k of sides)box('#7a492c',7+s*.38,1.21,7.99,.082,.71,.09,k*.65);
      add(rock,s<0?'#729dc5':'#be6746',x-s*.18,1.68,7.32,.11,.21,.115,s*.44);
      gem(x-s*.23,1.78,7.34,.10,'#edb688');
      if(s>0){
        round('#b78545',x+.29,1.76,7.43,.03,.032,1.54);
        add(rock,'#8a6141',x,2.015,7.315,.175,.125,.115);
      }
      for(const k of sides)gem(x+.082*k,2.16,7.416,.019,'#3b291c');
    }
    box('#92512b',7,1.38,7.99,1.12,.26,.66);
    add(rock,'#eeb858',7,1.54,8,.58,.14,.38);
    add(rock,'#fff5d9',7.08,1.66,8,.32,.14,.16);
    gem(6.77,1.72,8,.137,'#efbb89');
    ring(6.77,1.74,7.92,.205,.022,warm,true);
    box('#8a6638',7,4.04,7.6,.034,.85,.038);
    bethlehem(7,4.42,7.61,.71);
    for(let i=0;i<9;i++)bulb(5.74+i*.31,1.06,8.72,colors[i%4],.43);

    if(namDinh){
      for(const s of sides){
        strand(48,t=>[s*2.64,.65+t*27.66,.94],.43,[warm]);
        strand(39,t=>[s*(2.75+2.62*t),16.91-2.03*t,.71],.41,[warm]);
        strand(41,t=>[s*(5.42+4.11*t),11.65-3.09*t,.67],.38,[warm]);
        strand(42,t=>[s*2.91*t,9.28-3.88*t,1.24],.42,[warm]);
        strand(28,t=>[s*(2.47+7*t),8.58,.64],.27,[warm]);
        for(let i=0;i<4;i++)swag(s*(6+2.5*i),s*(8.5+2.5*i),1.86,60.38,.52);
      }
      strand(65,t=>[2.05*Math.cos(t*tau),11.48+2.05*Math.sin(t*tau),.8],.55,[warm]);
      strand(36,t=>[-2.95+5.9*t,28.39,.92],.4,[warm]);
      return;
    }
    const peak=city?18:hill?14:11,edge=city?5.6:site.width+.55,base=city?12:hill?6:7;
    for(const s of sides){
      strand(36,t=>[s*t*edge,peak+(base-peak)*t+.08,1.08],.86,[warm,colors[1]]);
      strand(32,t=>[s*2.96,1+t*4.94,.79],.54);
      if(!city){
        const end=hill?5.95:6.76;
        strand(29,t=>[end*s,.86+t*(base-.92),.42],.64);
        swag(s*2.97,s*end,base-.14,.55,.48);
      }
      strand(32,t=>[s*(.82+2*t),6.69-1.65*t*t,.76],.46,[warm]);
      for(let i=0;i<4;i++)swag(s*(6+2.5*i),s*(8.5+2.5*i),1.86,60.38,.52);
      strand(55,t=>[s*2.31,.125,.65+t*20.94],.32,[warm,colors[0]]);
      for(const z of [3.6,10.4])strand(25,t=>[s*7+.15*Math.sin(t*19),.84+2.04*t,z+.15*Math.cos(t*19)],.46);
      for(const z of [5,17]){
        if(!city&&!hill){
          for(let i=0;i<2;i++)strand(36,t=>[s*19+(2.32-i*.18)*Math.sin(t*tau),3.64+i*1.25+.35*Math.cos(t*tau*4),z+(2.32-i*.18)*Math.cos(t*tau)],.84);
          continue;
        }
        for(let i=0;i<4;i++){
          const r=hill?2.3:1.4;
          strand(24,t=>[s*19+(r-i*.21)*Math.sin(t*tau),1.19+i*1.26+.25*Math.cos(t*tau*3),z+(r-i*.21)*Math.cos(t*tau)],.77);
        }
      }
    }
    for(const [x,z,w,h,cap,rise] of architecture[site.id].towers){
      const front=z+w/2+.35;
      for(const k of sides){
        strand(48,t=>[x+k*(w/2-.1),1+t*(h-1),front],.66,[warm,colors[1]]);
        if(cap==='needle'||cap==='pyramid')
          strand(30,t=>[x+k*w*.47*(1-t),h+t*rise,z+w*.47*(1-t)],.96,[warm]);
      }
      for(const y of [h-7,h-4,h])swag(x-w/2,x+w/2,y,front+.05,.41);
    }
    if(city)strand(65,t=>[3.03*Math.cos(t*tau),(site.id==='kito-vua'?12.13:10.1)+3.03*Math.sin(t*tau),.79],.71,[warm]);
    wreath(0,city?6.19:5.89,.95,city?.75:.55);
    bethlehem(0,peak+3.55,.6,city?1.56:1.25);
    box('#ad8446',0,peak+2.19,.59,.045,2.91,.045);
    for(const s of sides){
      if(city)strand(28,t=>[s*(.55+t*edge),peak+2.85-3.35*t+1.6*t*t,.67],.5,[warm]);
      else strand(29,t=>[s*(.35+edge*.53*t),peak+2.82-(3.08+.53*(peak-base))*t-.6*Math.sin(Math.PI*t),1.08],.52,[warm]);
    }
  }
  const [solid,bright]=churchModel(site,inside,ornaments);
  const bulbs=new BufferGeometry();
  bulbs.setAttribute('position',new Float32BufferAttribute(points,3));
  bulbs.setAttribute('tint',new Float32BufferAttribute(tints,3));
  bulbs.setAttribute('diameter',new Float32BufferAttribute(sizes,1));
  return {solid,bright,bulbs};
}
