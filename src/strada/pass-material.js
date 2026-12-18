import {DoubleSide,MeshLambertMaterial} from 'three';
import {sway} from '../tree-wind.js';

// Keep the entire strip in one draw. RG encodes relief, B and A drive
// weathering. Position in world metres keeps the bedding continuous at seams.
export function passMaterial(grain,stone,wood){
  const mat=new MeshLambertMaterial({map:grain,vertexColors:true,side:DoubleSide});
  if(!stone||!wood){mat.onBeforeCompile=sway;return mat}
  mat.customProgramCacheKey=()=>'pass-strada-52';
  mat.onBeforeCompile=s=>{
    sway(s);
    s.uniforms.schist={value:stone};
    s.uniforms.bark={value:wood};
    const shared='varying vec2 layer; varying vec3 terrain;\n';
    s.vertexShader=shared+'attribute vec2 surfaceKind;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      layer=surfaceKind;
      terrain=position;
    `);
    s.fragmentShader=shared+'uniform sampler2D schist,bark;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      float fade=1.-smoothstep(50.,145.,length(vViewPosition));
      if(fade>0.&&layer.x+layer.y>.001){
        vec2 relief=vec2(0.);
        if(layer.x>.001){
          vec2 uvRock=vec2(dot(terrain.xz,vec2(.41,.27)),terrain.y*.79+terrain.z*.082);
          vec4 rock=texture2D(schist,uvRock);
          vec4 strata=texture2D(schist,uvRock*.21);
          float grainShade=.78*(rock.b-.5)+.63*(strata.a-.5);
          diffuseColor.rgb*=mix(vec3(1.),vec3(.86,.92,1.04)*(.91+grainShade),layer.x*fade);
          relief+=(rock.rg+strata.rg-1.)*.46*layer.x;
        }
        if(layer.y>.001){
          vec4 grainWood=texture2D(bark,vec2(terrain.x*.73+terrain.z*.46,terrain.y*.31));
          diffuseColor.rgb*=1.+layer.y*fade*(grainWood.b-.48+.38*(grainWood.a-.5));
          relief+=(grainWood.rg-.5)*layer.y;
        }
        vec3 tangent=normalize(cross(normal,abs(normal.y)<.8?vec3(0,1,0):vec3(1,0,0)));
        normal=normalize(normal+fade*(tangent*relief.x+cross(normal,tangent)*relief.y));
      }
    `);
  };
  return mat;
}
