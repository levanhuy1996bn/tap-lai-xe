// Static trim in metres, +Y up, nose towards -Z, origin at the rear axle.
// One indexed batch per finish. Moving parts stay on the live vehicle.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {writeFile} from 'node:fs/promises';
globalThis.FileReader=class {
  async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}
};
const root=new T.Scene();
const groups=new Map();
function beam(color,a,b,width,depth=width){
  const v=new T.Vector3(...a),w=new T.Vector3(...b);
  const geo=new T.BoxGeometry(width,depth,v.distanceTo(w));
  geo.applyMatrix4(new T.Matrix4().lookAt(v,w,new T.Vector3(0,1,0)));
  geo.translate(...v.lerp(w,.5).toArray());
  if(!groups.has(color))groups.set(color,[]);
  groups.get(color).push(geo);
}
const pillar=0x161d25,satin=0xb0bec6,rubber=0x0e1015;
for(const s of [-1,1]){
  const edge=(color,a,b,width,depth)=>beam(color,[a[0]*s,...a.slice(1)],[b[0]*s,...b.slice(1)],width,depth);
  const roof=[[.711,1.09,-2.22],[.656,1.54,-1.53],[.62,1.62,-1.28],[.622,1.64,-.79],[.64,1.63,-.18],[.645,1.60,.24],[.63,1.54,.53],[.702,1.061,.81]];
  for(let i=1;i<roof.length;i++){
    edge(pillar,roof[i-1],roof[i],.086,.075);
    if(i>2&&i<7)edge(satin,roof[i-1].map((v,j)=>j?v:v+.044),roof[i].map((v,j)=>j?v:v+.044),.009,.014);
  }
  edge(pillar,[.734,1.08,-1],[.627,1.64,-.92],.105,.135);
  edge(pillar,[.755,1.09,-.174],[.638,1.616,-.24],.089,.092);
  edge(pillar,[.751,1.1,.39],[.631,1.55,.23],.127,.24);
  edge(rubber,[.752,1.097,-2.17],[.755,1.11,.5],.061,.058);
  edge(satin,[.787,1.103,-2.17],[.788,1.117,.5],.009,.018);
  edge(satin,[.89,.359,-2.17],[.897,.359,-.46],.026,.031);
  edge(pillar,[.51,1.682,-1.29],[.51,1.678,.38],.071,.04);
  for(const z of [-1.23,.31])edge(rubber,[.51,1.602,z],[.51,1.681,z],.08,.126);
}
beam(pillar,[-.627,1.62,-1.33],[.627,1.62,-1.33],.086,.055);
beam(rubber,[-.72,1.099,-2.191],[.72,1.099,-2.191],.082,.03);
for(let j=0;j<5;j++)beam(j===0?satin:rubber,[-.49,.64+j*.054,-3.54],[.49,.64+j*.054,-3.54],.023,.019);
for(const [color,geos] of groups){
 const trim=new T.Mesh(mergeGeometries(geos),new T.MeshStandardMaterial({color,metalness:color===satin?.76:.19,roughness:color===rubber?.68:.27}));
 trim.name=color===satin?'Satin':color===rubber?'Seal':'Frame';
 root.add(trim);
}
const data=await new GLTFExporter().parseAsync(root,{binary:true});
await writeFile(new URL('../src/xforce-trim.glb',import.meta.url),new Uint8Array(data));
