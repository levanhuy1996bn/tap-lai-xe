// Shared with flags. The clock stops when reduced motion is enabled.
export const breeze={value:0},gust={value:1};
export function sway(shader){
  Object.assign(shader.uniforms,{breeze,gust});
  shader.vertexShader=`
    uniform float breeze,gust;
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
      vec2 drift=gust*weight*(vec2(.145,.058)*(.52+sin(phase)+.32*wave+.19*sin(2.3*phase))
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
