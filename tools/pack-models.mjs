// Shrink a generated GLB without changing how it looks. Run after
// tools/atlas-scenery.py, for example:
//   npm i --no-save @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer
//   node tools/pack-models.mjs src/valley.glb
// Positions keep 0.25 mm. Normals and vertex colours use 8 bits per channel.
import {NodeIO,PropertyType} from '@gltf-transform/core';
import {EXTMeshoptCompression,KHRMeshQuantization} from '@gltf-transform/extensions';
import {dedup,quantize,reorder,weld} from '@gltf-transform/functions';
import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';
import {readFileSync,writeFileSync} from 'node:fs';

await Promise.all([MeshoptDecoder.ready,MeshoptEncoder.ready]);
const io=new NodeIO().registerExtensions([EXTMeshoptCompression,KHRMeshQuantization])
  .registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
for(const path of process.argv.slice(2)){
  const before=readFileSync(path);
  const doc=await io.readBinary(new Uint8Array(before));
  for(const mesh of doc.getRoot().listMeshes())for(const part of mesh.listPrimitives()){
    const points=part.getAttribute('POSITION'),data=points.getArray();
    points.setArray(Float32Array.from(data,v=>Math.round(v*4096)/4096));
  }
  await doc.transform(dedup({propertyTypes:[PropertyType.ACCESSOR,PropertyType.MATERIAL,PropertyType.TEXTURE]}),weld(),
    // The game instances the raw geometry, so positions must not depend on a node transform.
    quantize({pattern:/^(NORMAL|COLOR)/,quantizeNormal:8,quantizeColor:8}),
    reorder({encoder:MeshoptEncoder,target:'size'}));
  doc.createExtension(EXTMeshoptCompression).setRequired(true)
    .setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});
  const after=await io.writeBinary(doc);
  writeFileSync(path,after);
  console.log(path,before.length,'→',after.length);
}
