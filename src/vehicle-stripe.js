// Paint both sides of the actual shell, including its curved fenders.
export function stripeMaterial(style) {
  if (!style || style==='stock') return {};
  const tint=style==='gold'?'vec3(1.,.49,.055)':'vec3(.10,.82,1.)';
  return {
    customProgramCacheKey:()=>style,
    onBeforeCompile(shader) {
      shader.vertexShader='varying vec3 shellPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nshellPoint = position;');
      shader.fragmentShader='varying vec3 shellPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        float band = shellPoint.y - .68 - shellPoint.z * .06;
        if(abs(shellPoint.x)>.62 && (abs(band)<.048 || abs(band-.085)<.012)) diffuseColor.rgb=${tint};
      `);
    }
  };
}
