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
      vec2 drift=vec2(.095,.036)*gust*weight*(.48+sin(phase)+.28*sin(2.3*phase));
      #ifdef USE_INSTANCING
        transformed+=vec3(drift.x,0.,drift.y)*mat3(instanceMatrix);
      #else
        transformed.xz+=drift;
      #endif
    }
  `);
}
