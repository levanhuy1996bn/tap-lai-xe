export function release(root){
  const materials=new Set(),skeletons=new Set();
  root.traverse(node=>{
    if(!node.isMesh)return;
    if(node.skeleton)skeletons.add(node.skeleton);
    node.geometry.dispose();
    for(const mat of [node.material].flat()){
      if(materials.has(mat))continue;
      materials.add(mat);
      for(const value of Object.values(mat))if(value?.isTexture)value.dispose();
      mat.dispose();
    }
  });
  for(const skeleton of skeletons)skeleton.dispose();
}
