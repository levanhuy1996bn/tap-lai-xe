import {BufferGeometry,Color,Float32BufferAttribute} from 'three';

// The inner lip overlaps the water below its surface. The outer lip sinks
// into grass. All dimensions stay outside the existing 56 × 48 m lake.
export function lakeBank(){
  const vertices=[],colors=[],indices=[];
  const profile=[
    [-.36,.13,'#698982'],[.08,.205,'#93876c'],[.43,.23,'#bfa47a'],
    [1.05,.19,'#ddc596'],[2.6,.13,'#e3ca9e'],[3.35,.105,'#c6b482'],
    [3.92,.09,'#99a464'],[4.55,.073,'#80a858'],[5,.042,'#80a858']
  ];
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
  const n=profile.length,steps=80;
  for(let i=0;i<4;i++){
    const [x,z]=corners[i],[u,v]=corners[(i+1)%4];
    for(let j=0;j<steps;j++){
      const t=j/steps,a=x+(u-x)*t,b=z+(v-z)*t;
      const wave=Math.sin(Math.PI*t)*(.22*Math.sin(21*t+i)+.13*Math.sin(43*t));
      const start=vertices.length/3,end=(start+n)%(4*steps*n);
      for(let k=0;k<n;k++){
        const [d,y,tint]=profile[k],r=d+wave*(k<2?.35:1);
        vertices.push(-480+a*(28+r),y+.008*Math.sin(j*2+i+k)*Math.sin(Math.PI*t),326+b*(24+r));
        colors.push(...new Color(tint).multiplyScalar(1+.05*Math.sin((i*steps+j)*1.74+k)).toArray());
        if(k<n-1)indices.push(start+k,end+k,start+k+1,start+k+1,end+k,end+k+1);
      }
    }
  }
  const mesh=new BufferGeometry();
  mesh.setAttribute('position',new Float32BufferAttribute(vertices,3));
  mesh.setAttribute('color',new Float32BufferAttribute(colors,3));
  mesh.setIndex(indices);
  if(!shore)indexBank(mesh.attributes.position.array,mesh.index.array);
  mesh.computeVertexNormals();
  return mesh;
}

// Bucket only shoreline triangles so feet sample the same ripples as the rendered sand.
let shore;
function indexBank(vertices,indices){
  shore=new Map();
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3;
    const ax=vertices[a],az=vertices[a+2],bx=vertices[b],bz=vertices[b+2],cx=vertices[c],cz=vertices[c+2];
    for(let x=Math.floor(Math.min(ax,bx,cx));x<=Math.max(ax,bx,cx);x++)
      for(let z=Math.floor(Math.min(az,bz,cz));z<=Math.max(az,bz,cz);z++){
        const key=x*1024+z;
        if(!shore.has(key))shore.set(key,[]);
        shore.get(key).push(i);
      }
  }
  shore.vertices=vertices;shore.indices=indices;
}

export function bankHeight(x,z){
  if(Math.abs(x+480)>34||Math.abs(z-326)>30)return;
  if(!shore)lakeBank().dispose();
  const bucket=shore.get(Math.floor(x)*1024+Math.floor(z));
  if(!bucket)return;
  const v=shore.vertices,id=shore.indices;
  for(const i of bucket){
    const a=id[i]*3,b=id[i+1]*3,c=id[i+2]*3;
    const dx=x-v[a],dz=z-v[a+2],u=v[b]-v[a],w=v[b+2]-v[a+2],r=v[c]-v[a],s=v[c+2]-v[a+2];
    const det=u*s-r*w;
    const m=(dx*s-dz*r)/det,n=(dz*u-dx*w)/det;
    if(m>=-1e-6&&n>=-1e-6&&m+n<=1.000001)
      return v[a+1]*(1-m-n)+v[b+1]*m+v[c+1]*n;
  }
}
