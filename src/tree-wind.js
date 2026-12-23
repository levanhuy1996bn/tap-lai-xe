import {coat} from './snow-cover.js';
// Shared with flags. The clock stops when reduced motion is enabled.
export const direction={value:[1,0]};
export const breeze={value:0},gust={value:1};
export function sway(shader){
  coat(shader);
  Object.assign(shader.uniforms,{breeze,gust,direction});
  shader.vertexShader=`
    uniform float breeze,gust; uniform vec2 direction;
    #ifndef USE_INSTANCING
      attribute float canopy;
    #endif
  `+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    #ifdef USE_INSTANCING
      vec2 base=instanceMatrix[3].xz;
      float weight=smoothstep(1.,6.,position.y);
    #else
      vec2 base=position.xz;
      float weight=canopy;
    #endif
    if(weight>0.){
      float phase=breeze+dot(base,vec2(.16,.08));
      float wave=sin(.32*breeze+dot(base,vec2(.054,.027)));
      float flutter=sin(phase*3.4+position.y*1.6+position.x);
      vec2 drift=gust*weight*(direction*.16*(.77+.42*sin(phase)+.18*wave+.09*sin(2.3*phase))
        +vec2(.017,.026)*flutter);
      transformed.y-=length(drift)*.075;
      #ifdef USE_INSTANCING
        transformed+=vec3(drift.x,0.,drift.y)*mat3(instanceMatrix);
      #else
        transformed.xz+=drift;
      #endif
    }
  `);
}

// Detached fronds in the coastal scenes have their own local orientation.
export const palmTime={value:0};
export function palmWind(shader){
  shader.uniforms.palmTime=palmTime;
  shader.vertexShader='uniform float palmTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float phase=palmTime+dot(modelMatrix[3].xz,vec2(.17,.08));
    transformed.y+=smoothstep(-1.,1.,position.x)*(.54*sin(phase)+.19*sin(phase*2.7));
  `);
}
