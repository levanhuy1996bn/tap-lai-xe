// The driving scene shares a weather clock with tree wind. Only upward faces catch snow.
export const snowDepth={value:0};
export function coat(shader){
  shader.uniforms.snowDepth=snowDepth;
  shader.vertexShader='varying float snowTop;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    vec3 snowN=normal;
    #ifdef USE_INSTANCING
      snowN=mat3(instanceMatrix)*snowN;
    #endif
    snowTop=smoothstep(.12,.88,normalize(mat3(modelMatrix)*snowN).y);
  `);
  shader.fragmentShader='varying float snowTop;uniform float snowDepth;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.88,.96),snowTop*snowDepth*.94);
  `);
}
