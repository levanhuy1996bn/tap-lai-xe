import {BufferGeometry,Float32BufferAttribute,CatmullRomCurve3,TubeGeometry,Vector3} from 'three';

const gauss=(x,y)=>Math.exp(-x*x-y*y);
const cache=new Map();
// Shape the brow, eyelids, cheekbones, nose and lips on one continuous surface.
export function portrait(role,compact=false){
  const key=role+(compact?1:0);
  if(cache.has(key))return cache.get(key);
  const child=role==='child',woman=role==='mary',adult=!child&&!woman;
  const width=child?.119:woman?.099:.106;
  const height=child?.126:.139;
  function surface(x,y){
    const a=Math.abs(x),eye=a-.041;
    return (child?.116:.107)*Math.sqrt(Math.max(0,1-(x/radius(y))**2-(y/height)**2))
      +.033*gauss(x/.07,(y+.108)/.039)
      +.009*gauss(eye/.038,(y-.015)/.012)
      -.007*gauss(eye/.026,(y+.002)/.016)
      +.012*gauss((a-.052)/.027,(y+.033)/.022)
      +.009*gauss(eye/.021,(y+.009)/.008)
      +(child?.009:.021)*gauss(x/.012,(y+.014)/.038)
      +(child?.016:.026)*gauss(x/.014,(y+.036)/.012)
      +.011*gauss((a-.014)/.008,(y+.04)/.007)
      +.013*gauss(x/.04,(y+.065)/.026)
      +.005*gauss(x/.02,(y+.071)/.005);
  }
  function radius(y){return width*(1-(child?.06:woman?.17:.09)*Math.max(0,-y/.12))}
  const geometry=new BufferGeometry(),vertices=[],indices=[],parts=[];
  const n=compact?36:56,m=compact?34:52;
  for(let j=0;j<=m;j++){
    const t=Math.PI*(j/m-.5),y=height*Math.sin(t);
    for(let i=0;i<n;i++){
      const theta=2*Math.PI*i/n,x=radius(y)*Math.cos(t)*Math.sin(theta);
      vertices.push(x,y,Math.cos(theta)>0?surface(x,y):.112*Math.cos(t)*Math.cos(theta));
      if(j){
        const k=j*n+i,h=j*n+(i+1)%n;
        indices.push(k-n,h-n,k,k,h-n,h);
      }
    }
  }
  geometry.setAttribute('position',new Float32BufferAttribute(vertices,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  function line(color,span,point,r){
    if(compact)span=6;
    const path=Array.from({length:9},(_,i)=>{
      const [x,y,offset=0]=point(i/8);
      return new Vector3(x,y,surface(x,y)+offset);
    });
    const g=new TubeGeometry(new CatmullRomCurve3(path),span,r,6,false);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const u=Math.floor(i/7)/span;
      const center=g.parameters.path.getPointAt(u);
      const v=new Vector3().fromBufferAttribute(p,i).lerp(center,.87*(2*u-1)**4);
      p.setXYZ(i,v.x,v.y,v.z);
    }
    g.computeVertexNormals();
    parts.push([g,color]);
  }
  for(const s of [-1,1]){
    line(adult?'#452b20':child?'#ac7754':'#79503c',12,t=>[s*(.014+.057*t),.016+.007*Math.sin(t*2.9)-.005*t],child?.0016:adult?.004:.0026);
    line('#49312a',12,t=>[s*(.019+.044*t),-.007-.004*Math.sin(t*Math.PI)+.002*t,.0005],.0018);
    line('#bd8465',10,t=>[s*(.021+.04*t),-.002+.003*Math.sin(t*Math.PI)],.0011);
    line('#925840',8,t=>[s*(.006+.011*t),-.042-.0015*Math.sin(t*Math.PI)],.00135);
    line(adult?'#844637':'#b96857',10,t=>[s*(.024*t),-.063+.001*t+.002*Math.sin(t*5)],.0028);
  }
  line(adult?'#9b5a47':'#cf806d',12,t=>[(t-.5)*.044,-.065-.005*Math.sin(t*Math.PI)],.0032);
  line('#783d35',12,t=>[(t-.5)*.048,-.062-.004*Math.sin(t*Math.PI),.002],.00125);
  const result={geometry,parts};
  cache.set(key,result);
  return result;
}
