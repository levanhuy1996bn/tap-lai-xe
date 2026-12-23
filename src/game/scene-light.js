import {MathUtils,SRGBColorSpace,ACESFilmicToneMapping} from 'three';

// Canvas state is shared with the other driving modes.
export function configureRoadRenderer(gl){
  const {outputColorSpace,toneMapping,toneMappingExposure}=gl;
  gl.outputColorSpace=SRGBColorSpace;
  gl.toneMapping=ACESFilmicToneMapping;
  return ()=>Object.assign(gl,{outputColorSpace,toneMapping,toneMappingExposure});
}

// Filter abrupt changes at portals independently of the vehicle simulation.
// The exposure follows the eye more slowly on entry than on exit.
export function adaptLight(state,shade,darkness,mist,delta,snap=false){
  const target=MathUtils.clamp(shade,0,1);
  const dt=MathUtils.clamp(delta,0,.1);
  const reset=snap||state.tunnel==null;
  state.tunnel=reset?target:MathUtils.damp(state.tunnel,target,10,dt);
  const outdoor=.96+.085*darkness+.035*mist;
  const exposure=MathUtils.lerp(outdoor,1.14,target);
  state.exposure=reset?exposure:MathUtils.damp(state.exposure,exposure,
    exposure>state.exposure?2.6:5.4,dt);
  return state;
}
