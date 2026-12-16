import * as T from 'three';

// Depth is sampled from the actual vehicle and scenery, not a screen-space mask.
export function photoFilm(){
  const depth=new T.DepthTexture(1,1,T.UnsignedIntType);
  const target=new T.WebGLRenderTarget(1,1,{depthTexture:depth});
  const quad=new T.PlaneGeometry(2,2);
  const screen=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const material=new T.ShaderMaterial({
    uniforms:{frame:{value:target.texture},depthMap:{value:depth},resolution:{value:new T.Vector2()},
      nearFar:{value:new T.Vector2()},focus:{value:1},blur:{value:1}},
    depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      varying vec2 st;
      uniform sampler2D frame,depthMap;
      uniform vec2 resolution,nearFar;
      uniform float focus,blur;
      float metres(vec2 uv){
        float d=texture2D(depthMap,uv).r;
        return nearFar.x*nearFar.y/(nearFar.y-d*(nearFar.y-nearFar.x));
      }
      void main(){
        float z=metres(st);
        float radius=blur*smoothstep(.035,.85,abs(1.-focus/z));
        vec3 sum=texture2D(frame,st).rgb;
        float weight=1.;
        if(radius>.05){
          for(int i=1;i<=16;i++){
            float a=float(i)*2.39996;
            vec2 uv=st+vec2(cos(a),sin(a))*sqrt(float(i)/16.)*radius/resolution;
            float w=smoothstep(.65,1.,metres(uv)/z);
            sum+=texture2D(frame,uv).rgb*w;
            weight+=w;
          }
        }
        gl_FragColor=vec4(sum/weight,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const mesh=new T.Mesh(quad,material);
  return {
    draw(gl,scene,camera,focus,blur){
      const u=material.uniforms;
      gl.getDrawingBufferSize(u.resolution.value);
      target.setSize(u.resolution.value.x,u.resolution.value.y);
      u.nearFar.value.set(camera.near,camera.far);
      u.focus.value=focus;
      u.blur.value=blur*gl.getPixelRatio();
      gl.setRenderTarget(target);
      try{gl.render(scene,camera)}finally{gl.setRenderTarget(null)}
      gl.render(mesh,screen);
    },
    dispose(){target.dispose();quad.dispose();material.dispose()}
  };
}
