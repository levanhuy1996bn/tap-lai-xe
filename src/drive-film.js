import {tuning} from './game/scene-tuning.js';
import * as THREE from 'three';

// Only the main camera goes through these targets. Mirror feeds and the UI stay sharp.
export const filmLevels={
  low:{layers:0,rain:360,shadow:512},
  normal:{layers:1,rain:760,shadow:1024},
  high:{layers:2,rain:1300,shadow:1536},
  ultra:{layers:3,rain:1900,shadow:2048}
};
export function cameraResponse(speed,steer){
  const v=Math.abs(speed);
  const mix=THREE.MathUtils.smoothstep(v,3,33);
  return {zoom:mix*7,pull:mix*.78,roll:THREE.MathUtils.clamp(steer*v*.065,-.026,.026)*mix};
}

// Probe once per quality change. MAX_SAMPLES alone does not guarantee RGBA16F MSAA.
export function filmProfile(gl,level){
  const direct={layers:0,samples:0,edge:false,limit:0};
  if(!filmLevels[level]?.layers||!gl.extensions.has('EXT_color_buffer_float'))return direct;
  const ctx=gl.getContext();
  const limit=Math.min(ctx.getParameter(ctx.MAX_TEXTURE_SIZE),ctx.getParameter(ctx.MAX_RENDERBUFFER_SIZE),
    {normal:1800,high:2400,ultra:3200}[level]);
  if(limit<512)return direct;
  let samples=0;
  if(level==='ultra'){
    const supported=fmt=>Array.from(ctx.getInternalformatParameter(ctx.RENDERBUFFER,fmt,ctx.SAMPLES)??[]);
    const depth=supported(ctx.DEPTH_COMPONENT24);
    samples=Math.max(0,...supported(ctx.RGBA16F).filter(n=>n<=4&&n>1&&depth.includes(n)));
  }
  return {layers:Math.min(filmLevels[level].layers,limit<1400?1:3),samples,edge:!samples,limit};
}

export function createDriveFilm(gl,level){
  const profile=filmProfile(gl,level);
  const {layers,samples,limit}=profile;
  if(!layers)return null;
  const target=(depthBuffer=false)=>new THREE.WebGLRenderTarget(1,1,{
    type:THREE.HalfFloatType,depthBuffer,stencilBuffer:false,
    samples:depthBuffer?samples:0
  });
  const full=target(true);
  const chain=Array.from({length:layers},()=>[target(),target()]);
  const plane=new THREE.PlaneGeometry(2,2);
  const camera=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const vertexShader='varying vec2 vUvFilm; void main(){vUvFilm=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const common={vertexShader,depthTest:false,depthWrite:false,blending:THREE.NoBlending};
  const blur=new THREE.ShaderMaterial({...common,toneMapped:false,uniforms:{
    frame:{value:null},axis:{value:new THREE.Vector2()},extract:{value:false}
  },fragmentShader:`
    varying vec2 vUvFilm;
    uniform sampler2D frame;
    uniform vec2 axis;
    uniform bool extract;
    vec3 sampleLight(float x){
      vec3 rgb=texture2D(frame,vUvFilm+x*axis).rgb;
      float peak=max(rgb.r,max(rgb.g,rgb.b));
      return extract?min(rgb,vec3(4.))*smoothstep(.96,1.85,peak):rgb;
    }
    void main(){
      vec3 col=.227*sampleLight(0.)+.316*(sampleLight(1.385)+sampleLight(-1.385))
        +.0705*(sampleLight(3.23)+sampleLight(-3.23));
      gl_FragColor=vec4(col,1.);
    }`});
  const finish=new THREE.ShaderMaterial({...common,uniforms:{
    pixel:{value:new THREE.Vector2()},sourceImage:{value:full.texture},soft:{value:chain[0][1].texture},
    broad:{value:chain[1]?.[1].texture??chain[0][1].texture},
    halo:{value:chain.at(-1)[1].texture},night:{value:0},effects:{value:new THREE.Vector3(1,1,1)}
  },fragmentShader:`
    varying vec2 vUvFilm;
    uniform sampler2D sourceImage,soft,broad,halo;
    uniform vec2 pixel;
    uniform float night;
    uniform vec3 effects;
    // Estimate edge direction in compressed luminance. Only blend along edges,
    // before bloom and tone mapping, leaving flat surfaces and the DOM untouched.
    float brightness(vec2 uv){
      float l=dot(texture2D(sourceImage,uv).rgb,vec3(.299,.587,.114));
      return sqrt(max(l,0.)/(1.+max(l,0.)));
    }
    vec3 smoothEdge(vec2 uv,vec3 center){
      vec2 d=pixel*.5;
      float nw=brightness(uv-d),ne=brightness(uv+vec2(d.x,-d.y));
      float sw=brightness(uv+vec2(-d.x,d.y)),se=brightness(uv+d);
      float hi=max(max(nw,ne),max(sw,se)),lo=min(min(nw,ne),min(sw,se));
      float blend=smoothstep(.035,.125,hi-lo);
      if(blend<=.001)return center;
      vec2 axis=vec2(sw+se-nw-ne,nw+sw-ne-se);
      float scale=min(abs(axis.x),abs(axis.y))+.03125*(nw+ne+sw+se)+.008;
      vec2 dir=clamp(axis/scale,vec2(-4.),vec2(4.))*pixel*.25;
      vec3 filtered=.5*(texture2D(sourceImage,uv-dir).rgb+texture2D(sourceImage,uv+dir).rgb);
      return mix(center,filtered,blend*.63);
    }
    void main(){
      vec2 uv=vUvFilm;
      vec3 rgb=texture2D(sourceImage,uv).rgb;
      ${!profile.edge?'':'if(effects.y>.5)rgb=smoothEdge(uv,rgb);'}
      vec3 bloom=texture2D(soft,uv).rgb${layers===1?'':layers===2?'*.48+texture2D(broad,uv).rgb*.52':'*.48+texture2D(broad,uv).rgb*.33+texture2D(halo,uv).rgb*.19'};
      rgb+=bloom*effects.x*mix(.052,.15,night);
      float y=dot(rgb,vec3(.2126,.7152,.0722));
      float band=smoothstep(.035,.35,y);
      // Lift deep foliage shadows without bleaching highlights.
      rgb+=vec3(.009,.013,.019)*(1.-night)*(1.-smoothstep(.02,.32,y));
      // A continuous toe keeps shaded faces readable across the day/night transition.
      float shadows=1.-smoothstep(.04,.44,y);
      rgb*=1.+shadows*mix(.09,.27,night);
      rgb=mix(vec3(y),rgb,1.075-.045*night);
      rgb*=mix(vec3(.87,.91,1.025),vec3(1.035,1.02,.985),band);
      rgb*=mix(vec3(1.03,1.,.98),vec3(.97,1.015,1.065),night);
      rgb+=vec3(.004,.006,.011)*night;
      rgb*=1.-.24*effects.z*dot(uv-.5,uv-.5);
      gl_FragColor=vec4(max(rgb,0.),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
      gl_FragColor.rgb+=(grain-.5)/255.;
    }`});
  const screen=new THREE.Mesh(plane,blur);
  screen.frustumCulled=false;
  const size=new THREE.Vector2();
  return {
    profile,
    draw(scene,view,night){
      gl.getDrawingBufferSize(size);
      const scale=Math.min(1,limit/Math.max(size.x,size.y));
      const w=Math.max(1,Math.round(size.x*scale)),h=Math.max(1,Math.round(size.y*scale));
      full.setSize(w,h);
      finish.uniforms.pixel.value.set(1/w,1/h);
      gl.setRenderTarget(full);
      gl.render(scene,view);
      screen.material=blur;
      let image=full.texture;
      const u=blur.uniforms;
      for(let i=0;tuning.bloom&&i<layers;i++){
        const factor=(layers===1?4:2)*2**i;
        const x=Math.max(1,Math.ceil(w/factor)),y=Math.max(1,Math.ceil(h/factor));
        for(let j=0;j<2;j++){
          const out=chain[i][j];
          out.setSize(x,y);
          u.frame.value=image;
          u.axis.value.set(j?0:1/x,j?1/y:0);
          u.extract.value=i===0&&j===0;
          gl.setRenderTarget(out);
          gl.render(screen,camera);
          image=out.texture;
        }
      }
      gl.setRenderTarget(null);
      screen.material=finish;
      finish.uniforms.night.value=night;
      finish.uniforms.effects.value.set(+tuning.bloom,+tuning.edges,+tuning.vignette);
      gl.render(screen,camera);
    },
    dispose(){
      for(const item of [full,...chain.flat(),plane,blur,finish])item.dispose();
    }
  };
}

// Angular studio highlights and a broken skyline, prefiltered by Three for the
// different roughness values of paint and glass. No per-frame cube captures.
export function vehicleFinish(root,rural=false){
  const w=512,h=256,pixels=new Uint8ClampedArray(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const v=y/h;
    const skyline=rural?.49+.018*Math.sin(x*.098)+.023*Math.cos(x*.049):.49+.09*Math.abs(Math.sin(Math.floor(x/16)*3.72));
    const stripe=v>skyline?Math.exp(-((v-.605)**2)*900):0;
    const window=!rural&&v<skyline&&v>.47&&x%12<4&&y%8<4?1:0;
    const sky=v>skyline?1:0;
    const shoulder=Math.exp(-((v-.405)**2)*430);
    const tone=29+sky*(84+35*v)+stripe*87+shoulder*31;
    pixels.set([tone+window*164,tone+sky*17+window*106,tone+sky*36+window*55,255],4*(y*w+x));
  }
  const map=new THREE.DataTexture(new Uint8Array(pixels.buffer),w,h);
  map.mapping=THREE.EquirectangularReflectionMapping;
  map.colorSpace=THREE.SRGBColorSpace;
  map.needsUpdate=true;
  const mud=new THREE.Color('#987758');
  const materials=new Map();
  root.traverse(obj=>{
    for(const mat of [obj.material].flat()){
      if(!mat?.isMeshPhysicalMaterial||materials.has(mat))continue;
      materials.set(mat,{color:mat.color.clone(),roughness:mat.roughness,envMap:mat.envMap,envMapIntensity:mat.envMapIntensity,clearcoat:mat.clearcoat,clearcoatRoughness:mat.clearcoatRoughness});
      mat.envMap=map;
      mat.needsUpdate=true;
      // Preserve the diffuse finish of unpainted rubber and brushed metal.
      const painted=!mat.transparent&&mat.roughness<.65&&mat.metalness<.85;
      if(!painted)continue;
      mat.clearcoat=Math.max(.72,mat.clearcoat);
      mat.clearcoatRoughness=Math.min(.12,mat.clearcoatRoughness);
    }
  });
  return {
    update(night,dirt=0,wet=0){
      const dust=THREE.MathUtils.clamp(dirt/100,0,1);
      wet=THREE.MathUtils.clamp(wet,0,1);
      for(const [m,old] of materials){
        const glass=m.transparent||old.roughness<=.18;
        m.envMapIntensity=((glass?1.29:1.08)+wet*.21-.54*night)*(1-.55*dust);
        if(m.transparent){
          m.roughness=THREE.MathUtils.clamp(old.roughness+.17*dust-.03*wet,.045,.6);
          continue;
        }
        m.color.copy(old.color).lerp(mud,.46*dust);
        const base=old.roughness*(1-(old.roughness>.65?.1:.24)*wet);
        m.roughness=THREE.MathUtils.clamp((base+(.88-base)*dust)*tuning.roughness,.025,1);
      }
    },
    dispose(){for(const [m,old] of materials){Object.assign(m,old);m.needsUpdate=true}map.dispose()}
  };
}
