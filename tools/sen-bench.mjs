// Original Hồ Sen bench. Coordinates are metres, Y up, seat facing +Z.
import {writeFileSync} from 'node:fs';
import {Group,Mesh,MeshStandardMaterial} from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';

const wood=[],steel=[];
function rail(list,w,h,d,x,y,z,angle=0){
  list.push(new RoundedBoxGeometry(w,h,d,1,.008).rotateX(angle).translate(x,y,z));
}
for(let i=-2;i<=2;i++)rail(wood,1.8,.05,.087,0,.425,.1*i);
for(let i=0;i<3;i++)rail(wood,1.8,.104,.04,0,.55+.125*i,-.225-.015*i,-.12);
for(const x of [-.68,.68]){
  for(const z of [-.17,.17])rail(steel,.055,.35,.055,x,.195,z);
  rail(steel,.09,.02,.48,x,.01,0);
  rail(steel,.06,.05,.48,x,.375,0);
  rail(steel,.045,.5,.045,x,.615,-.267,-.12);
}
rail(steel,1.36,.04,.035,0,.25,-.17);
const root=new Group();
root.name='SenBench';
root.userData={source:'Viet Nam Life / tools/sen-bench.mjs',front:'+Z'};
for(const [parts,name,color,metalness,roughness] of [[wood,'Teak','#a56339',0,.63],[steel,'Frame','#384e59',.45,.42]]){
  const material=new MeshStandardMaterial({color,metalness,roughness});
  material.name=name;
  const combined=mergeGeometries(parts);
  combined.deleteAttribute('uv');
  const mesh=new Mesh(mergeVertices(combined),material);
  mesh.name=name;
  root.add(mesh);
}
// GLTFExporter uses the browser FileReader API even for binary-only output.
globalThis.FileReader??=class {
  async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}
};
const binary=await new GLTFExporter().parseAsync(root,{binary:true});
writeFileSync('public/models/sen-bench.glb',new Uint8Array(binary));
