import {portrait} from './portrait.js';
import {BufferGeometry,Float32BufferAttribute,SphereGeometry,TorusGeometry,BoxGeometry,Color,Vector3,Quaternion,Matrix4} from 'three';

const ivory='#fff5df',gold='#d6a047',blue='#397ecd';
const sides=[-1,1],tau=Math.PI*2;
const unit=new SphereGeometry(1,10,7),small=new SphereGeometry(1,7,4),cube=new BoxGeometry();
const halo=new TorusGeometry(.181,.008,6,48),loop=new TorusGeometry(.045,.009,5,20);

// Vertical sections with a variable opening for the veil and mantle.
function pleats(rows,n,folds,depth,opening=0){
  const points=[],indices=[];
  rows.forEach(([y,w,d,z=0,shift=0,gap=opening],j)=>{
    for(let i=0;i<=n;i++){
      const a=gap+(tau-2*gap)*i/n;
      const f=1+depth*(Math.sin(folds*a+y*.83)+.3*Math.cos(3*a-y));
      points.push(shift+w*f*Math.sin(a),y,z+d*f*Math.cos(a));
      const k=j*(n+1)+i;
      if(j&&i)indices.push(k-n-2,k-n-1,k,k-n-2,k,k-1);
    }
  });
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(points,3));
  g.setIndex(indices);
  return g;
}
const gown=pleats([[0,.311,.226],[.045,.32,.232],[.28,.275,.211,0,.007],[.61,.219,.173,0,.016],
  [.93,.155,.134],[1.05,.16,.144],[1.22,.209,.156],[1.32,.225,.124],[1.4,.087,.09]],48,12,.055);
const veil=pleats([[.06,.36,.245,-.03,0,1.14],[.45,.304,.218,-.034,0,1.07],
  [1,.258,.201,-.032,0,1.04],[1.3,.265,.188,-.018,0,.97],[1.42,.17,.169,-.012,0,.78],
  [1.55,.138,.158,0,0,.68],[1.603,.132,.16,0,0,.51],[1.633,.126,.156,0,0,.12],[1.686,.085,.117,0,0,0],[1.71,.001,.002]],38,10,.046);
const mantle=pleats([[.08,.37,.262,-.032,-.014,1.29],[.49,.32,.222,-.015,-.025,1.21],
  [.86,.274,.197,0,.008,.99],[1.16,.24,.198,0,.004,.75],[1.31,.265,.162,0,0,.59],
  [1.395,.109,.111,0,0,.42]],32,9,.058);
const band=pleats([[.914,.177,.156],[.95,.181,.165],[1.006,.177,.161]],36,8,.025);
// One indexed, vertex-coloured mesh per sculpture. No per-frame traversal.
export function sculpture(who,compact=false){
  const crib=who==='mother'||who==='father',mary=who==='mary'||who==='mother',peter=who==='peter';
  const flesh=mary?'#e8b593':'#ba805d',hair=peter?'#cbc2b3':'#503327';
  const cloth=mary?ivory:peter?'#416480':'#d4bb82',cloak=peter?'#b47b35':'#75412c';
  const xyz=[],rgb=[],idx=[],v=new Vector3(),c=new Color(),matrix=new Matrix4(),up=new Vector3(0,1,0);
  function put(g,color,x,y,z,w=1,h=1,d=1,q=new Quaternion()){
    matrix.compose(new Vector3(x,y,z),q,new Vector3(w,h,d));
    const start=xyz.length/3;
    c.set(color);
    for(let i=0;i<g.attributes.position.count;i++){
      v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(matrix);
      xyz.push(v.x,v.y,v.z);rgb.push(c.r,c.g,c.b);
    }
    for(const k of g.index.array)idx.push(start+k);
  }
  function oval(color,x,y,z,w,h=w,d=w,angle=0){
    put(compact||w<.045?small:unit,color,x,y,z,w,h,d,new Quaternion().setFromAxisAngle(new Vector3(0,0,1),angle));
  }
  function stroke(color,a,b,r){
    const delta=new Vector3(...b).sub(new Vector3(...a));
    const length=delta.length();
    put(small,color,...a.map((x,i)=>(x+b[i])/2),r,length*.56,r,new Quaternion().setFromUnitVectors(up,delta.normalize()));
  }
  function finish(){
    const g=new BufferGeometry();
    g.setAttribute('position',new Float32BufferAttribute(xyz,3));
    g.setAttribute('color',new Float32BufferAttribute(rgb,3));
    g.setIndex(idx);g.computeVertexNormals();
    return g;
  }
  if(who==='child'){
    const child=portrait('child',compact);
    put(child.geometry,'#efbf96',0,0,0);
    for(const [shape,tint] of child.parts)put(shape,tint,0,0,0);
    oval('#744226',0,.047,-.044,.123,.092,.094);
    for(let j=-7;j<=7;j++){
      const a=j*.21;
      oval(j%2?'#855231':'#9a6639',.107*Math.sin(a),.116*Math.cos(a),.029,.023,.021,.031,a);
    }
    return finish();
  }
  put(gown,cloth,0,0,0);
  put(mary?veil:mantle,mary?(crib?'#6493c9':'#fffdf3'):cloak,0,0,0);
  put(halo,gold,0,1.554,-.137);
  oval(flesh,0,1.398,0,.069,.114,.073);
  const likeness=portrait(mary?'mary':'joseph',compact);
  put(likeness.geometry,flesh,0,1.539,.02);
  for(const [shape,tint] of likeness.parts)put(shape,tint,0,1.539,.02);
  oval(hair,0,1.615,-.02,.113,.084,.115);
  for(const s of sides){
    for(let j=0;j<4;j++)
      oval(j%2?hair:'#61432c',s*(.047+j*.006),1.636-j*.008,.068-j*.002,.058,.022,.028,-s*(.31+.09*j));
    oval(hair,s*.093,1.577,.05,.019,.069,.034,s*.23);
    if(!mary){
      oval(hair,s*.042,1.435,.079,.055,.047,.034,-s*.58);
      for(let j=0;j<6;j++)oval(hair,s*(.09+.011*Math.sin(j)),1.616-j*.026,.018,.029,.036,.046);
      oval(hair,s*.033,1.469,.129,.03,.007,.009,-s*.42);
      for(let j=0;j<8;j++){
        const f=j/7;
        oval(j%2?hair:peter?'#e6dcc7':'#593a2a',s*(.009+.075*f),1.423+.052*f*f,.1-.043*f*f,
          .016,.049-.009*f,.02,-s*.19);
      }
    }
    const hand=mary?[s*.018,1.22,.28]:[s*.17,1.024,.239];
    stroke(cloth,[s*.198,1.315,0],[s*.24,1.02,.124],.09);
    stroke(cloth,[s*.245,1.01,.117],hand,.076);
    oval(flesh,...hand,.032,.064,.04,-s*.07);
    if(mary){
      for(let j=0;j<4;j++)oval(flesh,s*.01,1.278,.253+j*.014,.009,.048-.004*j,.008,s*.14);
      oval(flesh,s*.026,1.226,.316,.011,.036,.012,-s*.44);
      oval('#db9a22',s*.112,.066,.221,.048,.04,.035);
      for(let j=0;j<6;j++)oval('#ffcf48',s*.112+.029*Math.cos(j),.066+.029*Math.sin(j),.243,.017);
    }
  }
  if(mary&&!crib){
    put(band,blue,0,0,0);
    for(const s of sides){
      oval(blue,.061+s*.04,.59,.197,.044,.39,.023,.05+s*.061);
      oval('#559fe1',.06+s*.048,.93,.184,.065,.044,.031,s*.39);
    }
    // Five decades. The pendant hangs from the centre medal.
    const bead=i=>{
      const a=i*tau/55;
      return [-.121+.058*Math.sin(a)-.024*(1+Math.cos(a)),.93-.261*Math.cos(a),.277+.02*Math.max(0,-Math.cos(a))];
    };
    const thread=(a,b)=>{
      const delta=new Vector3(...b).sub(new Vector3(...a));
      const length=delta.length();
      put(cube,gold,...a.map((x,i)=>(x+b[i])/2),.003,length+.001,.003,new Quaternion().setFromUnitVectors(up,delta.normalize()));
    };
    for(let i=0;i<55;i++){
      const large=i%11===0;
      oval(large?gold:ivory,...bead(i),large?.009:.0065);
      thread(bead(i),bead(i+1));
    }
    thread(bead(0),[-.169,.55,.277]);
    for(let j=0;j<5;j++)oval(j===0||j===4?gold:ivory,-.169,.65-j*.023,.277,.009);
    put(cube,gold,-.169,.5,.277,.016,.111,.015);
    put(cube,gold,-.169,.52,.277,.074,.015,.015);
  }else if(!crib&&peter){
    for(const s of sides){
      const x=.172+s*.042,t=s>0?gold:'#d5d5cb';
      put(loop,t,x,1.007,.304);
      put(cube,t,x,.838,.304,.02,.26,.02);
      for(const y of [.718,.756])put(cube,t,x+s*.027,y,.304,.065,.022,.024);
    }
    put(cube,'#763424',-.17,1.117,.302,.216,.29,.07);
    put(cube,gold,-.17,1.117,.343,.015,.12,.01);
    put(cube,gold,-.17,1.14,.343,.082,.014,.01);
  }else if(!crib){
    stroke('#416042',[-.167,.727,.268],[-.223,1.44,.27],.012);
    for(let i=0;i<3;i++){
      const x=-.224+.076*(i-1),y=1.376+.084*(i%2);
      stroke('#416042',[-.2,1.21,.27],[x,y,.271],.008);
      for(let j=-2;j<=2;j++)oval(ivory,x+j*.018,y,.27+.018*Math.cos(j),.017,.062,.019,-j*.35);
      oval(gold,x,y+.047,.293,.01);
    }
    put(cube,'#a77740',.17,.89,.283,.036,.347,.025);
    put(cube,'#a77740',.266,.731,.283,.204,.035,.025);
  }
  if(!crib){
    for(let i=0;i<xyz.length;i+=3){
      const y=xyz[i+1],z=xyz[i+2],bend=.12*Math.min(1,Math.max(0,(y-1.35)*10));
      xyz[i+1]+=(y-1.4)*(Math.cos(bend)-1)-z*Math.sin(bend);
      xyz[i+2]=z*Math.cos(bend)+(y-1.4)*Math.sin(bend);
    }
  }
  if(crib){
    // Lower the knees, lean toward the cradle and incline the head.
    for(let i=0;i<xyz.length;i+=3){
      const y=xyz[i+1],z=xyz[i+2],bend=Math.min(1,Math.max(0,(y-1.32)*10))*(mary?.31:.24);
      xyz[i+1]=Math.max(0,y-.39*Math.min(1,y/.93))+(y-1.4)*(Math.cos(bend)-1)-z*Math.sin(bend);
      xyz[i+2]=z*Math.cos(bend)+(y-1.4)*Math.sin(bend)+.19*Math.max(0,y-.65);
    }
    if(!mary){
      put(cube,'#764527',-.17,.49,.31,.027,1.12,.028);
      oval(gold,-.17,1.064,.31,.024,.037,.024);
    }
  }
  return finish();
}
