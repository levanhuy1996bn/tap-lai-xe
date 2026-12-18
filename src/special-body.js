import {Uint8BufferAttribute,BoxGeometry,CylinderGeometry,Color,Float32BufferAttribute,Vector3,Quaternion} from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const rubber='#1a222a',glass='#1a3645',silver='#bfccd0',steel='#566675',white='#f4f3e8',
  red='#ce3023',gold='#ffb329',lamp='#e6f8ff',black='#10181f',cyan='#48becb';
const sides=[-1,1],up=new Vector3(0,1,0);

// Build around the actual axles. Each rigid assembly has one colour buffer,
// one material and a local pivot, even when it contains dozens of small parts.
export function specialGeometry(v){
  const {special:k,paint:c,wheelbase:base,wheelRadius:radius}=v;
  const {front:f,rear:r,halfWidth:w}=v.body;
  const groups=[];
  let group;
  function assembly(motion='fixed',pivot=[0,0,0],factor=1){
    group={motion,pivot,factor,parts:[]};groups.push(group);
  }
  function add(shape,tint,x,y,z,tilt=0){
    const [px,py,pz]=group.pivot;
    const g=shape.index?shape.toNonIndexed():shape;
    if(tilt)g.rotateX(tilt);
    g.translate(x-px,y-py,z-pz);
    const rgb=new Float32Array(g.attributes.position.count*3),color=new Color(tint);
    const sky=tint===glass?new Color('#66899b'):null;
    for(let i=0;i<rgb.length;i+=3){
      if(sky)color.set(tint).lerp(sky,Math.max(0,Math.min(1,g.attributes.position.getY(i/3)+py-y+.35)));
      color.toArray(rgb,i);
    }
    g.setAttribute('color',new Float32BufferAttribute(rgb,3));
    // Keep the merged assembly and select the finish per vertex.
    const finish=sky?3:tint===steel||tint===silver?2:tint===c||tint===white?1:0;
    g.setAttribute('finishId',new Uint8BufferAttribute(new Uint8Array(rgb.length/3).fill(finish),1));
    group.parts.push(g);
  }
  function box(x,y,z,a,b,d,tint,round=0,tilt=0){
    add(round?new RoundedBoxGeometry(a,b,d,1,round):new BoxGeometry(a,b,d),tint,x,y,z,tilt);
  }
  function pipe(x,y,z,a,b,d,R,tint,n=12,end=R){
    const dir=new Vector3(a-x,b-y,d-z);
    const g=new CylinderGeometry(end,R,dir.length(),n);
    g.applyQuaternion(new Quaternion().setFromUnitVectors(up,dir.normalize()));
    add(g,tint,(x+a)/2,(y+b)/2,(z+d)/2);
  }
  const axle=(y,z,len,R,tint)=>pipe(-len/2,y,z,len/2,y,z,R,tint,24);
  const warning=(z,y,span)=>{
    for(let i=-3;i<=3;i++)box(i*span/7,y,z,span/7,.12,.025,i%2?gold:rubber);
  };
  assembly();
  const plant=['tractor','harvest','digger','roller'].includes(k);
  const van=['limo','van','ambulance'].includes(k);
  const roof=v.eye[1]+.51;
  const front=plant?({tractor:-1.48,harvest:-2.83,digger:-2.54,roller:-1.95})[k]:f;
  const nose=van ? .78 : 0;
  const cabZ=front+nose,depth=plant?1.45:1.69;
  const cabW=plant?w*.66:w*.97;
  const cx=k==='digger'?-.48:0;
  const floor=Math.max(.81,radius*2+.08);
  const bed=cabZ+depth+.04,mid=(bed+r)/2,len=r-bed;
  const sill=roof-.99;
  const frameFront=plant?front:f;
  box(0,radius+.13,(r+frameFront)/2,w*1.41,.29,r-frameFront-.2,rubber,.07);
  box(0,.74,r-.06,2*w,.28,.18,steel,.04);
  if(!plant)box(0,.78,f+.09,2*w,.31,.19,rubber,.04);
  if(!plant)box(0,.67,f-.012,w*1.8,.055,.032,silver);
  box(cx,(sill+.68)/2,cabZ+depth/2,2*cabW,sill-.57,depth,c,.105);
  box(cx,sill+.49,cabZ+depth/2,cabW*1.95,1,depth-.035,glass,.12);
  box(cx,roof,cabZ+depth/2,cabW*2,.15,depth+.04,van?c:white,.068);
  for(const s of sides){
    const x=cx+s*(cabW-.045);
    for(const z of [cabZ+.095,cabZ+depth-.14])box(x,sill+.5,z,.093,1,.12,c,.026);
    box(x,sill+.46,cabZ+1.13,.065,.94,.042,rubber);
    box(cx+s*cabW,sill-.14,cabZ+1.22,.045,.056,.24,rubber,.018);
    box(cx+s*(cabW+.11),sill+.43,cabZ+.25,.33,.055,.065,rubber);
    box(cx+s*(cabW+.245),sill+.39,cabZ+.24,.155,.38,.16,rubber,.047);
    box(cx+s*(cabW+.245),sill+.39,cabZ+.323,.133,.31,.018,silver);
    box(plant?cx+s*cabW*.71:s*w*.76,plant?sill-.14:.99,front+.021,.36,.17,.105,lamp,.038);
    box(s*w*.8,.89,r+.017,.32,.165,.075,red,.028);
    box(s*w*.8,.94,r+.06,.22,.034,.014,white);
    box(s*w*.84,.79,r+.052,.136,.053,.018,gold);
    box(s*(w-.105),.48,.41,.23,.42,.061,rubber);
    for(const z of [-base,0]){
      if(plant)continue;
      box(s*(w-.125),radius*2+.025,z,.28,.09,radius*2.35,rubber,.04);
    }
    pipe(cx+s*.035,sill+.075,cabZ-.025,cx+s*.69*cabW,sill+.2,cabZ-.025,.019,black,6);
  }
  if(!plant){
    if(van)box(0,1.01,f+.41,w*1.92,.56,.85,c,.13);
    box(0,1.04,f-.038,w*.98,.29,.065,rubber,.03);
    for(let j=0;j<3;j++)box(0,.95+j*.094,f-.074,w*.89,.022,.012,silver);
    box(0,1.07,f-.086,.16,.14,.02,silver,.01);
    for(const s of sides)box(s*(w-.14),.55,bed+.48,.24,.14,.82,steel,.03);
  }
  if(['ambulance','fire','ladder','tow','flatbed','sweeper','refuse','baggage'].includes(k)){
    box(0,roof+.13,cabZ+.49,1.31,.12,.26,black,.045);
    for(const s of sides)box(s*.36,roof+.215,cabZ+.49,.58,.12,.23,
      ['ambulance','fire','ladder'].includes(k)?s>0?'#196ade':red:gold,.045);
  }
  if(van||k==='reefer'){
    const top=k==='reefer'?3.32:k==='ambulance'?2.66:roof+.07;
    const tint=k==='reefer'?white:c;
    if(k==='limo'){
      box(0,(top+floor)/2,mid,w*1.99,top-floor,len,tint,.09);
      box(w+.008,1.54,bed+.59,.022,1.41,1.17,black);
      for(const y of [.95,1.07])box(w+.026,y,bed+.59,.042,.042,1.1,silver);
    }else{
      for(const s of sides)box(s*(w-.05),(top+floor)/2,mid,.098,top-floor,len,tint,.044);
      box(0,top-.053,mid,w*1.98,.106,len,tint,.042);
      box(0,floor,mid,w*1.96,.11,len,steel);
      box(0,(top+floor)/2,bed+.06,w*1.96,top-floor,.12,steel);
      if(k==='ambulance'){
        box(-.35,1.26,mid,.75,.39,2.12,silver,.05);
        box(-.35,1.54,mid,.72,.18,2.17,cyan,.058);
        box(.67,1.53,mid,.45,1.22,len-.22,white);
      }else{
        for(let i=0;i<3;i++){
          const x=i%2?.41:-.41,y=floor+.43+(i===2?.75:0);
          box(x,y,r-.72,.76,.73,1.1,k==='reefer'?'#9cd9e4':'#c7955a',.028);
          box(x,y,r-.72,.105,.745,1.11,k==='reefer'?white:'#e4c282');
        }
      }
    }
    if(van)box(0,roof+.055,(r+cabZ)/2,w*1.96,.16,r-cabZ,tint,.07);
    for(const s of sides){
      const x=s*w;
      box(x,1.14,mid,.035,.112,len-.07,k==='ambulance'?red:k==='limo'?gold:silver);
      if(k==='limo'){
        box(x,1.78,mid,.032,.79,len-.14,glass,.015);
        for(let i=1;i<3;i++)box(x*1.02,1.78,bed+i*len/3,.035,.8,.066,black);
      }else if(k==='ambulance'){
        box(x,1.84,mid,.035,.21,.82,red);box(x,1.84,mid,.038,.82,.21,red);
      }else{
        for(let j=0;j<4;j++)box(x,1.41+j*.19,mid,.025,.034,len-.37,silver);
      }
    }
    if(k==='reefer'){
      box(0,2.97,bed-.32,1.69,.65,.73,white,.1);
      for(let i=0;i<5;i++)box(0,2.8+i*.074,bed-.695,1.28,.042,.02,steel);
    }
    if(k==='limo'){
      box(0,1.73,r,1.71,.71,.04,glass);
      assembly('slide',[0,0,0],1.18);
      box(w+.048,1.5,bed+.59,.055,1.45,1.19,c);
      box(w+.08,1.79,bed+.59,.025,.73,1.09,glass);
      box(w+.09,1.27,bed+.31,.025,.045,.22,silver);
    }else{

      for(const s of sides){
        assembly('yaw',[s*w,0,r],s*1.75);
        box(s*w*.481,(top+floor)/2,r+.032,w*.94,top-floor-.12,.07,tint,.026);
        box(s*.13,1.32,r+.078,.065,.21,.04,rubber);
        if(k==='reefer')box(s*.36,2.06,r+.083,.043,1.99,.033,steel);
        if(k==='ambulance'){
          box(s*.47,1.97,r+.077,.69,.54,.028,glass);
          box(s*.47,1.39,r+.079,.47,.125,.022,red);
          box(s*.47,1.39,r+.08,.125,.47,.022,red);
        }
      }
    }
  }else if(k==='fire'||k==='ladder'){
    box(0,1.75,mid,w*1.96,1.65,len,c,.065);
    for(const s of sides){
      for(let j=0;j<3;j++){
        const z=bed+len*(j+.5)/3;
        box(s*w,1.8,z,.045,1.22,len/3-.12,silver);
        for(let i=0;i<9;i++)box(s*(w+.027),1.32+i*.12,z,.016,.015,len/3-.14,steel);
        box(s*(w+.04),1.29,z,.035,.078,.42,black);
      }
      box(s*w,2.49,mid,.052,.085,len,white);
      for(let i=0;i<4;i++)pipe(s*.67,1.59,r,s*.67,1.59,r+.08,.47-i*.064,i%2?red:white,24);
    }
    if(k==='ladder'){
      pipe(0,2.55,r-1,0,3.03,r-1,.7,steel);
      assembly('pitch',[0,3.06,r-1],.74);
      for(const s of sides)for(const y of [3.07,3.44])
        box(s*.48,y,(f+r)/2,.071,.085,r-f-.34,silver);
      for(let z=f+.22;z<r-.19;z+=.32){
        box(0,3.08,z,.98,.044,.055,silver);
        for(const s of sides)box(s*.48,3.25,z,.045,.41,.044,white,0,.48);
      }
      box(0,3.51,f+.24,1.26,.87,.56,c,.055);
    }else{
      for(let i=0;i<3;i++)box(.65,2.64+i*.065,mid,.58,.059,len-.14,gold);
      pipe(0,2.55,bed+.72,0,2.98,bed+.72,.14,steel);
      assembly('pitch',[0,2.95,bed+.72],.47);
      pipe(0,2.95,bed+.72,0,2.95,bed-.23,.116,red);
      pipe(0,2.95,bed-.23,0,2.95,bed-.5,.13,silver,12,.078);
    }
  }else if(k==='flatbed'||k==='tow'||k==='farm'){
    const farm=k==='farm';
    if(k==='flatbed'||farm)assembly(farm?'pitch':'ramp',[0,floor,r-.62],farm ? .43 : -.15);
    box(0,floor,mid,w*2,.17,len,steel,.04);
    warning(r+.01,floor,1.73*w);
    for(const s of sides){
      box(s*(w-.054),floor+.13,mid,.11,.21,len,c);
      for(let j=0;j<7;j++)box(s*w,floor+.14,bed+(j+.5)*len/7,.018,.069,.2,white);
      if(farm){
        box(s*(w-.039),1.4,mid,.08,.86,len,c);
        for(let j=0;j<5;j++)box(s*w,1.4,bed+(j+.5)*len/5,.04,.82,.064,steel);
      }
    }
    if(farm)box(0,1.4,r,w*1.98,.87,.09,c);
    if(k==='tow'){
      for(const s of sides)pipe(s*.78,floor,bed+.3,s*.19,2.21,bed+1,.11,steel);
      assembly('pitch',[0,2.21,bed+1],.53);
      pipe(0,2.21,bed+1,0,1.5,r-.18,.184,c,8,.12);
      axle(1.49,r-.18,1.54,.105,steel);
      pipe(0,1.5,r-.18,0,1.14,r-.18,.031,black);
    }
  }else if(k==='mixer'||k==='tanker'||k==='spray'){
    box(0,1,mid,w*1.84,.18,len,steel);
    if(k==='mixer'){
      for(const s of sides)pipe(s*.78,1.06,bed+.71,s*.53,1.54,bed+.71,.089,steel);
      for(let j=0;j<6;j++)box(.86,1.24+j*.2,r-.14,.36,.035,.049,silver);
      for(const x of [.69,1.03])box(x,1.74,r-.14,.037,1.23,.04,steel);
      box(0,1.48,r-.34,1.32,.96,.45,silver);
      box(0,1.24,r-.02,.61,.18,.86,c,0,.43);
      assembly('spinZ',[0,2.15,mid]);
      const drum=(a,b,ra,rb,col)=>pipe(0,2.15,bed+a*len,0,2.15,bed+b*len,ra,col,28,rb);
      drum(.02,.23,.5,1,white);drum(.23,.32,1,1,c);drum(.32,.52,1,1,white);
      drum(.52,.84,1,.48,c);drum(.84,.93,.48,.45,steel);
      for(let i=0;i<5;i++){
        const a=i*2*Math.PI/5;
        pipe(.99*Math.sin(a),2.15+.99*Math.cos(a),bed+.26*len,.99*Math.sin(a+.29),2.15+.99*Math.cos(a+.29),bed+.52*len,.057,c);
      }
    }else{
      const R=w*.86,y=1.1+R;
      pipe(0,y,bed,0,y,r-.13,R,silver,32);
      for(const u of [.1,.5,.89])pipe(0,y,bed+u*len,0,y,bed+u*len+.088,R+.022,steel,32);
      for(const s of sides)box(s*R,y,mid,.045,.24,len-.21,c);
      pipe(0,y+R-.06,mid,0,y+R+.11,mid,.43,c);
      for(const x of [.41,.79])box(x,1.97,r,.045,2.08,.05,steel);
      for(let j=0;j<8;j++)box(.6,1.09+j*.255,r,.39,.04,.043,steel);
      if(k==='spray'){
        axle(.53,r,2.18,.072,steel);
        assembly('water');
        for(let i=-9;i<=9;i++)pipe(i*.105,.51,r,i*.18,.03,r+.84,.019,cyan,5,.042);
      }else{
        pipe(0,1.63,r-.2,0,1.63,r+.02,.18,rubber);
        assembly('yaw',[0,1.63,r],1.5);
        box(0,1.63,r+.032,.53,.09,.08,red);
      }
    }
  }else if(k==='prime'){
    box(0,2.02,bed+.35,2*w-.08,2.48,.85,c,.12);
    box(0,2.96,cabZ+1.22,2*w-.14,.57,1.95,c,.18);
    for(const s of sides){
      box(s*.91,.76,bed+1.2,.44,.56,.92,silver,.09);
      pipe(s*.98,.77,bed+.87,s*.98,3.33,bed+.87,.092,steel);
      for(const z of [0,1.1])box(s*.98,1.1,z,.43,.12,1.04,rubber,.053);
    }
    assembly('lift',[0,0,0],.2);
    pipe(0,1,.39,0,1.15,.39,.58,steel,20);
    box(0,1.15,.77,.17,.024,.46,rubber);
  }else if(k==='stairs'){
    for(const s of sides){
      pipe(s*.68,.77,bed+.18,s*.68,3.01,r-.51,.105,steel);
      pipe(s*.68,.77,r-.42,s*.68,2.02,bed+1.58,.095,silver);
      pipe(s*.68,.77,r-.51,s*.68,3.32,r-.51,.104,steel);
    }
    assembly('lift',[0,0,0],.53);
    for(const s of sides)pipe(s*.68,2.34,r-.51,s*.68,3.26,r-.51,.077,silver);
    for(let i=0;i<13;i++){
      const y=1+i*.18,z=bed+.17+i*.35;
      box(0,y,z,1.84,.19,.36,silver);
      for(const s of sides)box(s*.91,y+.46,z,.068,1.06,.36,c);
    }
    for(const s of sides)pipe(s*.91,2.04,bed,s*.91,4.36,r,.051,white);
  }else if(k==='baggage'){
    box(0,.8,mid,1.61,.16,len,steel);
    for(let i=0;i<5;i++){
      const z=bed+.36+i*.73;
      box(0,1.31,z,1.43,.89,.65,[gold,steel,c,red,glass][i],.082);
      box(0,1.31,z,1.45,.91,.091,black);
    }
    for(const s of sides){
      for(const z of [bed+.06,r-.13])box(s*.74,1.32,z,.057,1.02,.064,steel);
      box(.755*s,.97,mid,.06,.18,len,c);
    }
    assembly('pitch',[0,1.87,bed],-.35);
    box(0,1.87,mid,1.63,.085,len,white);
  }else if(k==='refuse'||k==='sweeper'){
    box(0,1.77,mid,w*1.9,1.59,len-.31,c,.18);
    for(const s of sides){
      box(s*w*.96,1.71,mid,.045,.21,len-.35,white);
      box(s*w*.95,2.13,mid,.052,.055,len-.28,silver);
    }
    if(k==='refuse'){
      box(0,1.91,r-.22,1.8,1.18,.48,steel,.07,-.21);
      warning(r+.13,1.14,1.69);
      assembly('pitch',[0,1.72,r],-2.04);
      for(const s of sides)box(s*.68,1.21,r+.12,.118,1.09,.15,gold);
      axle(.72,r+.12,1.52,.083,steel);
    }else{
      for(const s of sides){
        const x=s*.74,z=bed+.37;
        pipe(x,.93,z,x,.23,z,.068,silver);
        assembly('spinY',[x,.19,z],s);
        pipe(x,.09,z,x,.29,z,.48,rubber,20,.32);
        for(let j=0;j<12;j++)pipe(x,.24,z,x+.49*Math.sin(j*.524),.055,z+.49*Math.cos(j*.524),.035,j%3?steel:gold,6);
      }
    }
  }
  if(k==='tractor'){
    box(0,1.21,-2.37,1.13,.76,1.92,c,.117);
    box(0,1.23,f+.04,.92,.54,.068,black,.028);
    for(let i=-3;i<=3;i++)box(i*.111,1.22,f,.035,.51,.038,steel);
    box(0,.74,-2.35,.78,.32,1.82,steel);
    axle(.49,-base,1.63,.105,steel);
    pipe(.52,1.45,-1.89,.52,2.51,-1.89,.067,rubber);
    for(const s of sides)box(s*.845,1.43,-.04,.47,.137,1.64,c,.06);
    assembly('pitch',[0,.72,.36],-.88);
    axle(.49,.9,1.78,.081,steel);
    for(let i=-3;i<=3;i++)box(i*.26,.29,.89,.1,.49,.13,silver,0,-.27);
  }else if(k==='harvest'){
    box(0,1.81,-.04,2.35,1.79,2.95,c,.14);
    box(0,2.63,-.18,2.42,.37,2.98,white,.085);
    for(let j=0;j<8;j++)box(0,1.27+j*.099,1.45,1.52,.049,.08,steel);
    for(const s of sides)box(s*1.2,1.92,-.1,.08,.23,2.66,white);
    pipe(1.25,1.02,.79,1.25,2.94,.79,.13,steel);
    pipe(1.25,2.94,.79,1.25,2.94,-2.23,.127,white);
    box(0,.4,-3.49,2.86,.25,1.55,c,.065,.24);
    for(let i=-9;i<=9;i++)box(i*.15,.157,-4.26,.081,.056,.5,silver);
    assembly('spinX',[0,.81,-3.88]);
    axle(.81,-3.88,2.84,.103,rubber);
    for(let i=0;i<6;i++){
      const y=.81+.54*Math.cos(i*Math.PI/3),z=-3.88+.54*Math.sin(i*Math.PI/3);
      axle(y,z,2.82,.049,gold);
      for(const s of sides)pipe(s*1.32,.81,-3.88,s*1.32,y,z,.041,black);
    }
  }else if(k==='roller'){
    box(0,1.12,.19,2.03,.82,1.72,c,.125);
    for(let i=0;i<5;i++)box(0,.98+i*.093,1.06,1.14,.05,.04,black);
    for(const s of sides)box(s*1.04,.74,-2.18,.13,.37,1.88,c,.04);
    assembly('roll',[0,.78,-base]);
    axle(.78,-base,1.98,.78,steel);
    axle(.78,-base,2.03,.6,silver);
    axle(.78,-base,2.11,.28,c);
  }else if(k==='digger'){
    box(0,1.36,.05,2.33,1.09,2.71,c,.14);
    for(const s of sides)box(s*1.16,1.31,.46,.04,.21,1.43,black);
    for(let i=0;i<7;i++)box(0,1.25+i*.08,1.423,1.61,.036,.03,rubber);
    for(const s of sides){
      box(s*.95,.46,-1.13,.53,.91,3.73,rubber,.26);
      for(let i=0;i<6;i++)pipe(s*.95,.43,.35-i*.57,s*1.24,.43,.35-i*.57,.26,steel);
      for(let i=0;i<17;i++){
        for(const y of [.894,.06])box(s*.95,y,.43-i*.19,.59,.076,.116,black);
      }
      for(const z of [.34,-2.61])pipe(s*.94,.46,z,s*1.26,.46,z,.415,rubber,20);
    }
    assembly('pitch',[.64,1.48,-1.14],.34);
    pipe(.64,1.48,-1.14,.64,3.26,-2.62,.28,c,7,.23);
    pipe(.64,3.26,-2.62,.64,2.91,-3.73,.23,c,7,.21);
    pipe(.64,2.91,-3.73,.64,.74,-4.03,.19,c,7,.121);
    pipe(.64,1.38,-1.86,.64,2.94,-2.69,.082,silver);
    pipe(.64,3.19,-2.6,.64,3.26,-3.83,.078,rubber);
    pipe(.64,3.15,-3.87,.64,1.12,-4.26,.067,silver);
    box(.62,.57,-4.07,1.16,.87,.64,steel,.12,.36);
    box(.62,.23,-3.74,1.16,.11,.87,black);
    for(let i=0;i<5;i++)box(.19+i*.218,.19,-3.26,.105,.098,.31,gold);
  }
  return groups.map(({parts,...data})=>({...data,geometry:mergeGeometries(parts)}));
}
