import React,{useMemo,useEffect,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {DataTexture,RepeatWrapping,LinearMipMapLinearFilter,LinearFilter} from 'three';

// A single tiled noise field supplies multiple scales of detail without downloaded maps.
function grain(){
 const pixels=new Uint8Array(256*256*4);
 let seed=8127;
 for(let i=0;i<pixels.length;i++){
   seed=(Math.imul(1664525,seed)+1013904223)>>>0;
   pixels[i]=seed>>>24;
 }
 const map=new DataTexture(pixels,256,256);
 map.wrapS=map.wrapT=RepeatWrapping;
 map.magFilter=LinearFilter;
 map.minFilter=LinearMipMapLinearFilter;
 map.generateMipmaps=true;
 map.needsUpdate=true;
 return map;
}
export function Surface({stone=false}){
 const texture=useMemo(grain,[]);
 useEffect(()=>()=>texture.dispose(),[texture]);
 function apply(shader){
   shader.uniforms.grainMap={value:texture};
   shader.vertexShader='varying vec3 landP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlandP=position;');
   shader.fragmentShader='varying vec3 landP; uniform sampler2D grainMap;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 p=landP.xz+vec2(.38,.67)*landP.y;
    vec3 coarse=texture2D(grainMap,p*.0027).rgb-.5;
    vec3 fine=texture2D(grainMap,p*.045).rgb-.5;
    vec3 grit=texture2D(grainMap,p*.22).rgb-.5;
    float mottling=.26*coarse.r+.44*fine.g+.55*grit.b;
    #ifdef CLIFFS
      float ridges=texture2D(grainMap,vec2(p.x+p.y*.4,landP.y*.25)*.016).r;
      diffuseColor.rgb*=1.+mottling+.54*(ridges-.5);
    #else
      diffuseColor.rgb*=1.+mottling+.12*sin(landP.z*.17+coarse.b);
    #endif
   `);
 }
 return <meshStandardMaterial vertexColors roughness={.84} defines={stone?{CLIFFS:1}:{}} onBeforeCompile={apply}/>;
}

export function Sky({night,weather}){
 const sky=useRef();
 const uniforms=useMemo(()=>({noiseMap:{value:grain()},night:{value:0},overcast:{value:0}}),[]);
 useEffect(()=>()=>uniforms.noiseMap.value.dispose(),[uniforms]);
 useFrame(({camera})=>{
   sky.current.position.copy(camera.position);
   uniforms.night.value=night?1:0;
   uniforms.overcast.value=weather==='clear'?0:1;
 });
 return <mesh ref={sky} renderOrder={-10}>
  <sphereGeometry args={[235,32,18]}/>
  <shaderMaterial side={1} depthWrite={false} uniforms={uniforms}
    vertexShader={`varying vec3 ray;
     void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
    fragmentShader={`varying vec3 ray;
     uniform sampler2D noiseMap;
     uniform float night,overcast;
     void main(){
       vec3 d=normalize(ray);
       float t=clamp(d.y*2.25,0.,1.);
       vec3 sky=mix(vec3(.74,.87,.97),vec3(.055,.27,.65),sqrt(t));
       vec2 p=d.xz/(max(.0,d.y)+.05)*.006;
       float n=0.,weight=.53;
       for(int i=0;i<5;i++){n+=weight*texture2D(noiseMap,p).r;p=p*2.07+.037;weight*=.5;}
       float cloud=smoothstep(.46,.71,n)*smoothstep(.015,.14,d.y);
       sky=mix(sky,vec3(1.,.965,.91)*(.8+.32*n),cloud);
       sky=mix(sky,vec3(.45,.54,.61)*(.8+.5*n),overcast*.85);
       sky=mix(sky,vec3(.006,.016,.048)+cloud*.017,night);
       gl_FragColor=vec4(sky,1.);
       #include <colorspace_fragment>
     }`}/>
 </mesh>;
}
