import {useEffect,useMemo} from 'react';
import {useFrame} from '@react-three/fiber';
import {CubeCamera,WebGLCubeRenderTarget,Vector3,Vector4,Matrix4} from 'three';
import {entryGeometry} from './game/vehicle-pose.js';

// Clip the actual skin, window and trim in vehicle space, independently of camera.
export function XforceMotion({root,session,motion,vehicle,lite,boarding}){
  const state=useMemo(()=>({opening:{value:new Vector4()},probe:null,entry:entryGeometry(vehicle),
    last:new Vector3(Infinity,0,0),next:0,face:0,materials:[]}),[vehicle]);
  useEffect(()=>{
    const group=root.current;
    if(!session&&!motion)return;
    group.updateWorldMatrix(true,true);
    const inv=group.matrixWorld.clone().invert(),restore=[];
    group.traverse(node=>{
      if(!node.isMesh)return;
      const local=new Matrix4().multiplyMatrices(inv,node.matrixWorld);
      for(const mat of [node.material].flat()){
        if(!mat.isMeshPhysicalMaterial)continue;
        const prev=mat.onBeforeCompile,key=mat.customProgramCacheKey,oldKey=key.call(mat),env=mat.envMap;
        state.materials.push(mat);
        mat.customProgramCacheKey=()=>oldKey+'-opening';
        mat.onBeforeCompile=(shader,gl)=>{
          prev.call(mat,shader,gl);
          shader.uniforms.cut=state.opening;
          shader.uniforms.toCar={value:local};
          shader.vertexShader='varying vec3 carPos; uniform mat4 toCar;\n'+shader.vertexShader.replace('#include <begin_vertex>',
            '#include <begin_vertex>\ncarPos=(toCar*vec4(position,1.)).xyz;');
          shader.fragmentShader='varying vec3 carPos; uniform vec4 cut;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
            #include <clipping_planes_fragment>
            if(carPos.x*cut.x>.59 && carPos.y>.39 && carPos.y<1.43 && carPos.z>cut.y && carPos.z<cut.z)discard;
            if(cut.w>.01 && carPos.z>.43 && carPos.y>.56 && carPos.y<1.49 && abs(carPos.x)<.59)discard;
          `);
        };
        mat.needsUpdate=true;
        restore.push(()=>{mat.onBeforeCompile=prev;mat.customProgramCacheKey=key;mat.envMap=env;mat.needsUpdate=true});
      }
    });
    return ()=>{
      restore.forEach(f=>f());state.materials=[];
      state.probe?.renderTarget.dispose();state.probe=null;state.face=0;state.last.setScalar(Infinity);
    };
  },[root,state,session,motion]);
  useFrame(({gl,scene,camera,clock})=>{
    if(!session&&!motion)return;
    const cut=state.opening.value,car=session?.current,step=car?.doorStep,g=state.entry;
    cut.set(0,0,0,0);
    if(motion){
      const m=motion.current;
      cut.set(m.door>.01?1:0,-1.295,-.235,m.hatch??0);
    }else if(boarding&&step&&performance.now()-step.at<520){
      const side=Math.sign((step.edge.x-car.x)*Math.cos(car.yaw)-(step.edge.z-car.z)*Math.sin(car.yaw))||-1;
      cut.set(side,g.hinge,g.hinge+g.length,0);
    }
    const now=clock.elapsedTime;
    if(lite||now<state.next||gl.xr.isPresenting)return;
    const group=root.current;
    for(let n=group;n;n=n.parent)if(!n.visible)return;
    const p=group.localToWorld(new Vector3(0,1.4,-1.3));
    if(camera.position.distanceToSquared(p)>625)return;
    if(!state.face&&p.distanceToSquared(state.last)<64)return;
    const probe=state.probe??=new CubeCamera(2.8,110,new WebGLCubeRenderTarget(64));
    if(probe.coordinateSystem!==gl.coordinateSystem){probe.coordinateSystem=gl.coordinateSystem;probe.updateCoordinateSystem()}
    if(!state.face){probe.position.copy(p);probe.updateMatrixWorld();state.last.copy(p)}
    const target=gl.getRenderTarget(),shadows=gl.shadowMap.autoUpdate;
    try{
      group.visible=false;gl.shadowMap.autoUpdate=false;
      gl.setRenderTarget(probe.renderTarget,state.face);
      gl.render(scene,probe.children[state.face]);
    }finally{
      gl.setRenderTarget(target);gl.shadowMap.autoUpdate=shadows;group.visible=true;
    }
    state.next=now+.24;
    state.face=(state.face+1)%6;
    if(!state.face){
      probe.renderTarget.texture.needsPMREMUpdate=true;
      for(const mat of state.materials)if(mat.envMap!==probe.renderTarget.texture){
        mat.envMap=probe.renderTarget.texture;mat.needsUpdate=true;
      }
    }
  });
  return null;
}
