import {BoxGeometry,CylinderGeometry,Color,Float32BufferAttribute} from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Coordinates are relative to the rear axle, with the front facing -Z.
export const transitStyles={
  'dat-bus':{height:2.93,sill:1.38,bays:6,belt:'#ffe29c',route:'08   BẾN TRUNG TÂM'},
  'dat-coach':{height:3.36,sill:1.73,bays:7,belt:'#ebac49',route:'ĐƯỜNG DÀI'},
  'dat-minibus':{height:2.46,sill:1.22,bays:4,belt:'#aa3e38',route:'TRUNG CHUYỂN'},
  'dat-tipper':{height:2.72}
};

function tintPart(g,color){
    const tint=new Color(color),rgb=new Float32Array(g.attributes.position.count*3);
    for(let i=0;i<rgb.length;i+=3)tint.toArray(rgb,i);
    g.setAttribute('color',new Float32BufferAttribute(rgb,3));
}

// One draw call per spinning wheel, including inset rim, hub and ventilation holes.
export function transitWheel(){
  const parts=[];
  function disc(radius,depth,x,color,y=0,z=0,n=24){
    const g=new CylinderGeometry(radius,radius,depth,n).toNonIndexed();
    g.rotateZ(Math.PI/2).translate(x,y,z);
    tintPart(g,color);
    parts.push(g);
  }
  disc(1,.46,0,'#202329');
  disc(.79,.48,0,'#131a21');
  disc(.66,.5,0,'#c4cccf');
  disc(.56,.52,0,'#6b757c');
  disc(.31,.55,0,'#c8d1d4');
  disc(.15,.59,0,'#515960');
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    disc(.084,.54,0,'#1c272d',.442*Math.cos(a),.442*Math.sin(a),8);
  }
  return mergeGeometries(parts);
}

export function transitGeometry(vehicle){
  const {id,paint,wheelbase,wheelRadius}=vehicle;
  const {front:f,rear:r,halfWidth:w}=vehicle.body;
  const {height:h,sill,bays,belt}=transitStyles[id];
  const mini=id==='dat-minibus',coach=id==='dat-coach',tipper=id==='dat-tipper';
  const mid=(f+r)/2,len=r-f,width=2*w;
  const dark='#192832',glass='#264353',silver='#bac7c9',ivory='#faf3de';
  const parts=[];
  function part(color,x,y,z,sx,sy,sz,radius=0,pitch=0){
    const g=radius?new RoundedBoxGeometry(sx,sy,sz,1,radius):new BoxGeometry(sx,sy,sz).toNonIndexed();
    g.rotateX(pitch);
    if(color===glass){
      const attr=g.attributes.position;
      const tint=new Color(glass),sky=new Color('#628294'),rgb=[];
      for(let i=0;i<attr.count;i++){
        const t=attr.getY(i)/sy+.5;
        const shade=tint.clone().lerp(sky,t*t*.85);
        rgb.push(shade.r,shade.g,shade.b);
      }
      g.setAttribute('color',new Float32BufferAttribute(rgb,3));
    }else tintPart(g,color);
    g.translate(x,y,z);
    parts.push(g);
  }
  part(dark,0,.44,mid,width-.32,.34,len-.2,.06);
  if(!tipper){
    // A single solid shell spans the sill. The glass and colours sit on its surface.
    part(paint,0,(h+.32)/2,mid,width,h-.32,len,.16);
    part(ivory,0,h-.04,mid,width-.12,.13,len-.18,.06);
    part(silver,0,h+.10,mid+.4,width*.68,.2,mini?1.1:2.25,.09);
    for(let i=-2;i<=2;i++)part(dark,0,h+.203,mid+.4+i*.14,width*.44,.014,.06);
    const top=h-.26,wy=(sill+top)/2;
    part(dark,0,(h+1)/2,f,width-.18,h-1.22,.055,.025);
    part(glass,0,(h+.79)/2,f-.03,width-.28,h-1.64,.04,.018);
    part(dark,0,wy,r,width-.24,top-sill,.05,.02);
    part(glass,0,wy,r+.024,width-.36,top-sill-.12,.025);
    part(dark,0,1.1,r+.012,width*.59,.24,.04);
    for(let i=-1;i<=1;i++)part(silver,0,1.10+i*.064,r+.04,width*.54,.015,.016);
    for(const s of [-1,1]){
      const span=(len-.34)/bays;
      part(dark,s*w,wy,mid,.024,top-sill,len-.28);
      part(belt,s*(w+.006),sill-.12,mid,.024,.12,len-.24);
      part(dark,s*w,.41,mid,.028,.084,len-.3);
      for(let i=0;i<bays;i++){
        const z=f+.17+(i+.5)*span;
        const door=s===1&&(mini?i===1:i===0||(!coach&&i===3));
        if(door){
          const doorWidth=i===0?Math.min(span-.06,-wheelbase-f-wheelRadius-.2):span-.06;
          const center=i===0?f+.15+doorWidth/2:z;
          part(dark,s*(w+.02),(top+.35)/2,center,.04,top-.35,doorWidth);
          if(vehicle.special==='citybus'){
            for(let step=0;step<3;step++)part(silver,w+.043,.43+step*.12,center,.026,.043,doorWidth-.07);
            continue;
          }
          for(const j of [-1,1])part(glass,s*(w+.044),(top+.66)/2,center+j*doorWidth*.235,.018,top-.86,doorWidth*.42);
          part(belt,s*(w+.043),.46,center,.018,.055,doorWidth-.05);
          part(silver,s*(w+.06),1.25,center+.084,.035,.36,.03);
        }else{
          part(glass,s*(w+.015),wy,z,.022,top-sill-.11,span-.08);
          part('#496573',s*(w+.028),top-.15,z,.008,.085,span-.11);
          if(!coach)part(dark,s*(w+.03),top-.32,z,.01,.038,span-.08);
        }
      }
      if(coach){
        for(let j=0;j<3;j++)part(silver,s*(w+.005),.91,-wheelbase+.88+j*1.28,.02,.92,.022);
        for(let j=0;j<2;j++)part(j?ivory:belt,s*(w+.024),1.06-j*.18,-wheelbase*.46,.022,.12,3.6,0,-.17);
      }
      if(mini)part(belt,s*(w+.014),.83,mid,.02,.055,len-.38);
    }
  }else{
    const cab=1.94,split=f+cab,depth=r-split-.1,bed=split+.1+depth/2;
    part(paint,0,1.55,f+cab/2,width-.06,2.28,cab,.14);
    part(glass,0,1.97,f,width-.29,.94,.055,.026);
    for(const s of [-1,1]){
      part(glass,s*(w-.03),1.98,f+.84,.06,.91,1.29);
      part(dark,s*w,1.33,f+1.34,.04,.06,.26);
    }
    if(!vehicle.movingBed){
      part('#38444b',0,1.15,bed,width,.18,depth);
      for(const end of [-1,1]){
        part('#586b73',0,1.81,bed+end*(depth/2-.05),width,1.36,.1);
        part(silver,0,2.5,bed+end*(depth/2-.05),width,.12,.14);
      }
      for(let i=-2;i<=2;i++)part(silver,i*.42,1.78,r,.055,1.25,.1);
      for(const s of [-1,1]){
        part('#566870',s*(w-.055),1.81,bed,.11,1.36,depth);
        part(silver,s*(w-.055),2.5,bed,.17,.12,depth+.06);
        for(let i=0;i<6;i++)part('#839398',s*w,1.76,split+.22+i*(depth-.24)/5,.09,1.32,.105);
        part('#ffd05a',s*w,1.14,bed,.08,.064,depth);
      }
    }
  }
  for(const s of [-1,1]){
    const bladeY=tipper?1.58:1.29;
    part(dark,s*w*.47,bladeY,f-.064,w*.71,.028,.025);
    part(dark,s*w*.31,bladeY-.065,f-.063,.037,.15,.025);
    part('#fba441',s*(w-.24),h-.13,f-.007,.14,.05,.024);
    part(dark,s*(w+.09),h-.69,f+.22,.34,.06,.09);
    part(dark,s*(w+.23),h-.87,f+.22,.13,.42,.21,.055);
    part(silver,s*(w+.23),h-.87,f+.33,.10,.34,.025);
    part(dark,s*(w-.3),.75,f-.012,.45,.25,.04);
    part('#fff2c8',s*(w-.3),.76,f-.04,.34,.12,.024);
    part('#fea134',s*(w-.3),.64,f-.04,.34,.035,.024);
    part('#ae202d',s*(w-.2),.84,r+.015,.17,.54,.05);
    part('#ffad42',s*(w-.2),.95,r+.044,.17,.09,.015);
    for(const z of [-wheelbase,0]){
      part(dark,s*w,wheelRadius,z,.027,wheelRadius*1.2,wheelRadius*2.25,.012);
      part(silver,s*w,wheelRadius*2.12,z,.04,.047,wheelRadius*2.12);
    }
  }
  part(dark,0,.76,f-.015,width*.45,.32,.06,.025);
  for(let i=-1;i<=1;i++)part(silver,0,.76+i*.09,f-.05,width*.41,.022,.018);
  for(const z of [f-.025,r+.025]){
    part(dark,0,.455,z,width-.19,.17,.08,.035);
    part('#f7c550',0,.5,z+(z<0?-.05:.05),.4,.13,.028);
  }
  const merged=mergeGeometries(parts);
  parts.forEach(g=>g.dispose());
  return merged;
}
