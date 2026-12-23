import {Bone,BufferGeometry,Color,Float32BufferAttribute,MeshStandardMaterial,Skeleton,SkinnedMesh,Sphere,Vector3,SphereGeometry,Uint16BufferAttribute} from 'three';

// Metres, Y up, facing -Z. Bind vertices in model space before posing.
export function humanRig(){
  const bones=[],joints={},positions=[],normals=[],indices=[],weights=[],colors=[],faces=[];
  function joint(name,parent,x,y,z=0){
    const b=new Bone();
    b.name=name;
    b.position.set(x,y,z);
    parent?.add(b);
    joints[name]=b;
    bones.push(b);
    b.updateWorldMatrix(true,false);
    return b;
  }
  const pelvis=joint('pelvis',null,0,.94);
  const chest=joint('chest',pelvis,0,.18);
  const head=joint('head',chest,0,.38);
  const sphere=new SphereGeometry(1,16,12),small=new SphereGeometry(1,8,6);
  function form(b,tint,x,y,z,w,h,d,next=null){
    const geo=w<.05?small:sphere,base=positions.length/3,c=new Color(tint);
    const a=bones.indexOf(b),k=next?bones.indexOf(next):a;
    const p=geo.attributes.position,[bx,by,bz]=b.matrixWorld.elements.slice(12);
    for(let i=0;i<p.count;i++){
      const u=p.getX(i),v=p.getY(i),r=p.getZ(i);
      positions.push(bx+x+u*w,by+y+v*h,bz+z+r*d);
      const length=Math.hypot(u/w,v/h,r/d);
      normals.push(u/w/length,v/h/length,r/d/length);
      colors.push(c.r,c.g,c.b);
      const t=next?Math.max(0,Math.min(1,.5+(next.position.y-y-v*h)/.14)):0;
      indices.push(a,k,0,0);
      weights.push(1-t,t,0,0);
    }
    for(const id of geo.index.array)faces.push(base+id);
  }
  const skin='#ce8963',shirt='#187779',pants='#303e56',dark='#271f23';
  form(pelvis,pants,0,.012,0,.175,.139,.125);
  form(chest,shirt,0,.081,0,.182,.262,.126);
  form(chest,shirt,0,.224,0,.221,.138,.135);
  form(chest,skin,0,.373,0,.066,.104,.069);
  form(head,skin,0,.105,-.012,.099,.133,.108);
  form(head,dark,0,.174,.004,.105,.088,.112);
  form(head,dark,0,.13,.065,.094,.092,.06);
  form(head,skin,0,.083,-.116,.016,.026,.018);
  form(head,'#873f39',0,.046,-.105,.031,.004,.006);
  for(const s of [-1,1]){
    form(head,skin,s*.097,.09,0,.016,.03,.018);
    form(head,'#fff4e7',s*.039,.106,-.111,.019,.009,.005);
    form(head,dark,s*.039,.106,-.116,.008,.008,.003);
    form(head,dark,s*.039,.127,-.11,.022,.004,.004);
    const arm=joint('shoulder'+s,chest,s*.215,.235);
    const elbow=joint('elbow'+s,arm,0,-.295);
    const hand=joint('wrist'+s,elbow,0,-.26);
    form(arm,shirt,0,-.052,0,.081,.136,.084);
    form(arm,skin,0,-.203,0,.054,.143,.056,elbow);
    form(elbow,skin,0,-.115,0,.046,.163,.05,hand);
    form(hand,skin,0,-.036,0,.026,.062,.043);
    for(let i=0;i<5;i++){
      const thumb=i===4;
      const finger=joint('digit'+i+':'+s,hand,thumb?-s*.018:0,thumb?-.028:-.073,thumb?-.034:(i-1.5)*.019);
      const h=[.039,.043,.04,.034,.034][i];
      form(finger,skin,0,-h+.005,0,.01,h,.009);
    }
    const hip=joint('hip'+s,pelvis,s*.098,0);
    const knee=joint('knee'+s,hip,0,-.435);
    const ankle=joint('ankle'+s,knee,0,-.425);
    form(hip,pants,0,-.197,0,.092,.296,.105,knee);
    form(knee,pants,0,-.18,0,.069,.255,.08,ankle);
    form(ankle,dark,0,-.018,-.056,.066,.061,.137);
    form(ankle,'#e7e1ce',0,-.059,-.056,.067,.021,.138);
  }
  sphere.dispose();small.dispose();
  const geo=new BufferGeometry();
  for(const [key,array,n] of [['position',positions,3],['normal',normals,3],['color',colors,3],['skinWeight',weights,4]])
    geo.setAttribute(key,new Float32BufferAttribute(array,n));
  geo.setAttribute('skinIndex',new Uint16BufferAttribute(indices,4));
  geo.setIndex(faces);
  const mesh=new SkinnedMesh(geo,new MeshStandardMaterial({vertexColors:true,roughness:.78}));
  mesh.add(pelvis);
  mesh.bind(new Skeleton(bones));
  mesh.castShadow=true;
  mesh.boundingSphere=new Sphere(new Vector3(0,.89,0),1.18);
  function pose({sit=0,lift=0,bend=0,grip=0}={}){
    pelvis.position.y=.94-.435*(1-Math.cos(sit*Math.PI/2));
    pelvis.position.z=.435*Math.sin(sit*Math.PI/2);
    chest.rotation.x=.09*sit;
    for(const s of [-1,1]){
      joints['hip'+s].rotation.x=sit*Math.PI/2;
      joints['knee'+s].rotation.x=-sit*Math.PI/2;
      joints['shoulder'+s].rotation.set(lift*1.25+.43*sit,.05*s,.095*s);
      joints['elbow'+s].rotation.x=.1+1.62*bend+.76*sit;
      joints['wrist'+s].rotation.x=-.12*grip;
      for(let i=0;i<5;i++)joints['digit'+i+':'+s].rotation.set(i===4?.65:0,0,-s*grip*(i===4?.4:1.15));
    }
    mesh.updateMatrixWorld(true);

  }
  pose();
  return {mesh,joints,pose,dispose(){mesh.skeleton.dispose();mesh.material.dispose();geo.dispose()}};
}
