import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {datRandom} from './dat-geometry.js';
import {sway} from './tree-wind.js';

// All colours multiply the instance tint. A single draw per plant family.
function tint(g,base,top){
  const a=new T.Color(base),b=new T.Color(top),c=new T.Color();
  const p=g.attributes.position,colors=new Float32Array(p.count*3);
  g.computeBoundingBox();
  const {min,max}=g.boundingBox;
  for(let i=0;i<p.count;i++){
    const f=(p.getY(i)-min.y)/(max.y-min.y||1);
    c.copy(a).lerp(b,f).toArray(colors,i*3);
  }
  g.setAttribute('color',new T.BufferAttribute(colors,3));
  return g;
}
function crown(small){
  const pieces=[];
  for(let j=0;j<4;j++){
    const a=j*2.4,r=j===3?0:.65;
    const leaf=tint(new T.IcosahedronGeometry(1,0),'#97a787',j===3?'#fffacd':'#dff2b5');
    pieces.push(leaf.scale(1.07,j===3?1.14:.91,.94).rotateY(a)
      .translate(r*Math.cos(a),3.16+j*.41,r*Math.sin(a)));
  }
  const g=mergeGeometries(pieces);
  return small?g.translate(0,-2.14,0).scale(.61,.37,.59):g;
}
function pine(){
  const pieces=[];
  for(let i=0;i<5;i++){
    const g=new T.ConeGeometry(1.27-.175*i,1.87-i*.099,10,1,true);
    const p=g.attributes.position;
    for(let k=0;k<p.count;k++){
      if(p.getY(k)>0)continue;
      const notch=k%2?.73:1;
      p.setXYZ(k,p.getX(k)*notch,p.getY(k)+(k%2)*.29,p.getZ(k)*notch);
    }
    pieces.push(tint(g,'#89a094',i<3?'#c5f3da':'#fcffbc').rotateY(i*.91).translate(0,1.93+i*.69,0));
  }
  return mergeGeometries(pieces);
}
function leaves(tall){
  const rng=datRandom('tre-la'),points=[],colors=[];
  function blade(x,y,z,a,len,width,lift){
    const dx=Math.cos(a),dz=Math.sin(a);
    points.push(x-dz*width,y,z+dx*width,x+dz*width,y,z-dx*width,x+dx*len,y+lift,z+dz*len);
    colors.push(.22,.34,.18,.44,.62,.28,1,.98,.61);
  }
  for(let i=0;i<(tall?7:22);i++){
    const a=i*2.4,x=Math.cos(a)*rng()*.45,z=Math.sin(a)*rng()*.45;
    if(!tall){blade(x,0,z,a,.13+rng()*.24,.038+rng()*.05,.29+rng()*.49);continue}
    const h=2.1+rng()*2.6;
    for(let k=0;k<3;k++){
      const u=k*Math.PI/3,dx=.027*Math.cos(u),dz=.027*Math.sin(u);
      points.push(x-dx,0,z-dz,x+dx,0,z+dz,x*1.75,h,z*1.75);
      colors.push(.31,.29,.09,.37,.35,.12,.78,.94,.51);
    }
    for(let j=0;j<23;j++){
      const f=.4+.6*rng();
      blade(x*(1+.75*f),h*f,z*(1+.75*f),j*2.4+i,.31+rng()*.59,.07+rng()*.08,.46*f-rng()*.53);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();
  return g;
}
export function forestShapes(){
  const canopy=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide});
  canopy.onBeforeCompile=sway;
  const blades=canopy.clone();
  blades.customProgramCacheKey=()=>'forest-grass';
  blades.onBeforeCompile=shader=>{
    sway(shader);
    shader.vertexShader=shader.vertexShader.replace('smoothstep(1.,6.,position.y)','smoothstep(.05,.85,position.y)*.39');
  };
  // The trunk and crown stay in one far batch so crowns never float in fog.
  const farBroad=mergeGeometries([
    new T.IcosahedronGeometry(1).scale(1.53,1.65,1.43).translate(0,3.61,0),
    new T.CylinderGeometry(.11,.17,3.4,3,1,true).translate(0,1.7,0).toNonIndexed()
  ]);
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
  depth.onBeforeCompile=sway;
  return {depth,canopy,blades,layered:pine(),broad:crown(false),bush:crown(true),grass:leaves(false),bamboo:leaves(true),
    farBroad};
}
