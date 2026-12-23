import {Bone,BufferAttribute,Matrix4,Skeleton,SkinnedMesh,Vector3,MathUtils} from 'three';

// Bind in model metres, before the game rotates the imported +Z facing to -Z.
// A single palette drives all LODs. Each actor owns its own palette.
export function bindLan(root,pivots){
  const bones=[],joints={};
  function joint(name,parent,x,y,z=0){
    const b=new Bone();
    b.name=name;
    b.position.set(x,y,z);
    parent.add(b);
    joints[name]=b;
    bones.push(b);
    return b;
  }
  const hips=joint('Hips',root,0,.902);
  const spine=joint('Spine',hips,0,.19);
  const head=joint('Neck',spine,0,.317);
  for(const [side,s] of [['L',1],['R',-1]]){
    const arm=joint('UpperArm'+side,spine,s*.159,.224);
    const elbow=joint('Forearm'+side,arm,s*.048,-.241);
    joint('Hand'+side,elbow,s*.022,-.243,.066);
    const thigh=joint('Thigh'+side,hips,s*.084,0);
    const shin=joint('Shin'+side,thigh,s*.013,-.43);
    joint('Foot'+side,shin,s*.008,-.408);
    joint('Eye'+side,head,s*.029,.109,.08);
  }
  const rotation=root.rotation.y;
  root.rotation.y=0;
  root.updateMatrixWorld(true);
  const skeleton=new Skeleton(bones);
  const pt=new Vector3();
  for(const pivot of pivots){
    const side=pivot.name.slice(-1);
    for(const mesh of [...pivot.children]){
      const g=mesh.geometry,pos=g.attributes.position;
      const ids=new Uint16Array(pos.count*4),weights=new Float32Array(pos.count*4);
      for(let i=0;i<pos.count;i++){
        pt.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld);
        const {x,y,z}=pt;
        let a,b,w;
        if(pivot.name==='Head'){
          a='Neck'; b='Eye'+(x>0?'L':'R');
          w=z>.068 && Math.abs(Math.abs(x)-.029)<.014 && Math.abs(y-1.518)<.008 ? 1 : 0;
        }else if(pivot.name==='Tunic'){
          if(y>.9){
            a='Hips';b='Spine';w=MathUtils.smoothstep(y,.9,1.23);
          }else{
            // Let each panel follow the advancing knee without opening the centre seam.
            a='Hips';b='Thigh'+(x>0?'L':'R');
            w=(1-MathUtils.smoothstep(y,.34,.9))*.75*MathUtils.smoothstep(Math.abs(x),0,.12);
          }
        }else if(pivot.name.startsWith('Sleeve')){
          if(y<.94){a='Hand'+side;b='Forearm'+side;w=MathUtils.smoothstep(y,.8,.88)}
          else {a='Forearm'+side;b='UpperArm'+side;w=MathUtils.smoothstep(y,.99,1.16)}
        }else if(y<.23){
          a='Foot'+side;b='Shin'+side;w=MathUtils.smoothstep(y,.068,.16);
        }else{
          a='Shin'+side;b='Thigh'+side;w=MathUtils.smoothstep(y,.35,.57);
        }
        ids[i*4]=bones.indexOf(joints[a]);
        ids[i*4+1]=bones.indexOf(joints[b]);
        weights[i*4]=1-w;weights[i*4+1]=w;
      }
      g.setAttribute('skinIndex',new BufferAttribute(ids,4));
      g.setAttribute('skinWeight',new BufferAttribute(weights,4));
      const body=new SkinnedMesh(g,mesh.material);
      body.name=mesh.name;
      body.matrix.copy(mesh.matrix);
      body.matrix.decompose(body.position,body.quaternion,body.scale);
      body.castShadow=mesh.castShadow;
      body.receiveShadow=mesh.receiveShadow;
      body.visible=mesh.visible;
      body.bind(skeleton,new Matrix4().copy(mesh.matrixWorld));
      body.frustumCulled=false;
      pivot.remove(mesh);
      pivot.add(body);
    }
  }
  root.rotation.y=rotation;
  root.updateMatrixWorld(true);
  return joints;
}
