import {CubeCamera,WebGLCubeRenderTarget,Vector3} from 'three';

// Sample the cubemap directly. Feeding a changing envMap through PMREM would
// convolve all six faces after every individual update.
function bind(material,texture,weight){
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey;
  const cacheKey=key.call(material);
  material.customProgramCacheKey=()=>cacheKey+'-local53';
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    Object.assign(shader.uniforms,{localSky:texture,localGain:weight});
    shader.fragmentShader='uniform samplerCube localSky; uniform float localGain;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      if(localGain>0. && roughnessFactor<.48){
        vec3 eyeDir=normalize(vViewPosition);
        vec3 ray=inverseTransformDirection(reflect(-eyeDir,normal),viewMatrix);
        float edge=pow(1.-clamp(dot(normal,eyeDir),0.,1.),5.);
        float gloss=1.-smoothstep(.08,.48,roughnessFactor);
        vec3 reflected=textureCube(localSky,ray).rgb;
        outgoingLight=mix(outgoingLight,reflected,localGain*gloss*(.145+.53*edge));
      }
      #include <opaque_fragment>`);
  };
  material.needsUpdate=true;
  return ()=>{
    material.onBeforeCompile=compile;
    material.customProgramCacheKey=key;
    material.needsUpdate=true;
  };
}

export function reflectionProbe(quality,road){
  if(quality!=='high'&&quality!=='ultra')return null;
  const ultra=quality==='ultra';
  const target=new WebGLCubeRenderTarget(ultra?128:64,{generateMipmaps:false});
  const cube=new CubeCamera(.35,110,target),origin=new Vector3();
  const gain={value:0},texture={value:target.texture},bindings=new Map();
  // Never sample a texture attached to the active framebuffer.
  function publish(level){
    if(!road)return;
    road.roadCube.value=level>0?target.texture:null;
    road.roadBlend.value=level;
  }
  let face=0,ready=false,elapsed=0,interval=0,average=1/60;
  function sync(root){
    const live=new Set();
    root.traverse(o=>{
      if(!o.material)return;
      for(const m of Array.isArray(o.material)?o.material:[o.material]){
        if(!m?.isMeshPhysicalMaterial||!m.envMap)continue;
        live.add(m);
        if(!bindings.has(m))bindings.set(m,bind(m,texture,gain));
      }
    });
    for(const [m,restore] of bindings)if(!live.has(m)){restore();bindings.delete(m)}
  }
  return {
    update(gl,scene,body,exterior,dt,enabled){
      if(!enabled||!exterior.visible){
        publish(0);gain.value=0;ready=false;face=0;return;
      }
      elapsed+=dt;
      average+=.09*(Math.min(dt,.06)-average);
      if(elapsed<interval||dt>.05)return;
      elapsed=0;
      if(face===0){
        sync(exterior);
        if(!bindings.size){publish(0);gain.value=0;ready=false;interval=.5;return}
        body.localToWorld(origin.set(0,1.15,-1.25));
        cube.position.copy(origin);
        if(cube.coordinateSystem!==gl.coordinateSystem){
          cube.coordinateSystem=gl.coordinateSystem;
          cube.updateCoordinateSystem();
        }
        cube.updateMatrixWorld();
      }
      const start=performance.now(),visible=body.visible,shadow=gl.shadowMap.autoUpdate;
      const previous=gl.getRenderTarget(),side=gl.getActiveCubeFace(),level=gl.getActiveMipmapLevel();
      try{
        publish(0);
        body.visible=false;
        gl.shadowMap.autoUpdate=false;
        gl.setRenderTarget(target,face);
        gl.render(scene,cube.children[face]);
      }finally{
        gl.setRenderTarget(previous,side,level);
        gl.shadowMap.autoUpdate=shadow;
        body.visible=visible;
        publish(gain.value);
      }
      face=(face+1)%6;
      if(!face)ready=true;
      if(ready)gain.value=Math.min(1,gain.value+.2);
      publish(gain.value);
      // CPU submission time plus frame pacing are proxies for GPU pressure.
      const slow=average>.026||performance.now()-start>6;
      interval=slow ? .15 : ultra ? .016 : .032;
    },
    dispose(){
      for(const restore of bindings.values())restore();
      bindings.clear();
      publish(0);
      target.dispose();
    }
  };
}
