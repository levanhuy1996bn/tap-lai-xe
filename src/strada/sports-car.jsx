import React,{useEffect,useMemo} from 'react';
import {useFrame} from '@react-three/fiber';
import {Color,DoubleSide,MeshPhongMaterial,MeshPhysicalMaterial,Vector3} from 'three';
import {reflections} from '../xforce-exterior.jsx';
import {carFile} from './assets.js';
import {useAsset} from './use-asset.js';

function coachFinish(lite,road,beads){
  const lamps={value:0},paint={value:new Color()},lights={value:new Vector3()};
  const rim={value:new Color()},stripe={value:new Color()};
  const base={vertexColors:true,side:DoubleSide};
  const material=lite?new MeshPhongMaterial({...base,shininess:56,specular:0x383838}):
    new MeshPhysicalMaterial({...base,clearcoat:.88,clearcoatRoughness:.105,envMap:road?reflections:null,envMapIntensity:road?.84:1});
  const common='varying float trim; varying vec3 localP; varying vec3 localN;\n';
  material.customProgramCacheKey=()=>'strada53-'+lite+'-'+!!beads;
  material.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{lamps,paint,lightsOn:lights,rimColor:rim,stripeColor:stripe});
    s.vertexShader='attribute float finish; '+common+s.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntrim=finish; localP=position; localN=normal;');
    s.fragmentShader='uniform float lamps; uniform vec3 paint,lightsOn,rimColor,stripeColor; '+common+s.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        bool painted=trim<.5,glass=abs(trim-1.)<.5;
        bool alloy=abs(trim-15.)<.5||abs(trim-4.5)<1.;
        bool lens=trim>7.5&&trim<11.5;
        if(painted)diffuseColor.rgb*=stripeColor.r>0.&&abs(abs(localP.x)-.115)<.078?stripeColor:paint;
        if(abs(trim-15.)<.5&&rimColor.r>0.)diffuseColor.rgb=rimColor;
      `)
      .replace('#include <roughnessmap_fragment>',`
        float roughnessFactor=glass?.095:painted?.225:alloy?.31:lens?.18:.8;
      `)
      .replace('#include <metalnessmap_fragment>',`
        float metalnessFactor=alloy?.77:painted?.34:glass?.18:.025;
      `)
      .replace('#include <lights_physical_fragment>',`
        #include <lights_physical_fragment>
        material.clearcoat=painted?.9:glass?.98:lens?.8:alloy?.22:0.;
        material.clearcoatRoughness=glass?.055:lens?.075:painted?.105:.32;
      `)
      .replace('#include <opaque_fragment>',`
        if(lens){
          float facing=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
          float edge=pow(1.-facing,3.);
          outgoingLight+=vec3(.68,.82,1.)*(.025+.28*edge);
          if(trim>9.5)outgoingLight+=vec3(.82,.925,1.)*lamps*(.34+1.65*pow(facing,6.));
        }
        if(abs(trim-9.)<.5) outgoingLight+=vec3(1.,.016,.002)*(.29+lightsOn.x);
        if(abs(trim-13.)<.5) outgoingLight+=vec3(1.,.36,.01)*(localP.x<0.?lightsOn.y:lightsOn.z);
        #include <opaque_fragment>`);
    if(beads){
      s.uniforms.beads={value:beads};
      s.fragmentShader='uniform sampler2D beads;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        if(glass||painted){
          vec3 axis=abs(localN);
          vec2 st=axis.y>max(axis.x,axis.z)?localP.xz:axis.x>axis.z?localP.zy:localP.xy;
          vec4 drop=texture2D(beads,st*.68);
          float wet=smoothstep(.18,.75,drop.b)*(1.-smoothstep(7.,18.,length(vViewPosition)));
          vec3 tangent=normalize(cross(normal,abs(normal.y)<.8?vec3(0,1,0):vec3(1,0,0)));
          normal=normalize(normal+.63*wet*(tangent*(drop.r-.5)+cross(normal,tangent)*(drop.g-.5)));
          roughnessFactor*=.8-.28*wet;
        }`);
    }
  };
  return {material,paint,lights,rim,stripe,lamps};
}
export default function SportsCar({vehicle,session,lite=false,headlights,wet,signals,frontWheels,spinningWheels,children}){
  const id=vehicle.sports;
  const model=useAsset(carFile(id,lite),carFile(id,!lite));
  const beads=useAsset(wet&&!lite?'beads.png':null)?.map;
  const road=!!session;
  const {material,paint,lights,rim,stripe,lamps}=useMemo(()=>coachFinish(lite,road,beads),[lite,road,beads]);
  useEffect(()=>()=>material.dispose(),[material]);
  lamps.value=+!!headlights;
  paint.value.set(vehicle.paint);
  rim.value.set(vehicle.rim||0);
  stripe.value.set(vehicle.stripe==='gold'?'#ffaa38':vehicle.stripe==='ice'?'#44dfff':0);
  useFrame(()=>{
    const s=signals.current;
    lights.value.set(+!!s.brake?.visible,+!!s.left?.visible,+!!s.right?.visible);
  });
  if(!model)return children;
  return <group dispose={null} name={vehicle.label}>
    <mesh position-z={-model.rear} geometry={model.body} material={material} castShadow receiveShadow/>
    {['brake','left','right'].map(key=><group key={key} visible={false} ref={node=>{signals.current[key]=node}}/>)}
    {vehicle.tires.map(({front,x,z},i)=>{
      const r=front?model.frontRadius:model.radius;
      const side=Math.sign(x),ratio=r/model.radius;
      return <group key={i} position={[x,r,z]} ref={front?node=>{frontWheels.current[i]=node}:undefined}>
        <mesh ref={node=>{spinningWheels.current[i]=node}} geometry={model.wheel}
          material={material} scale={[side,ratio,side*ratio]} castShadow/>
      </group>;
    })}
  </group>;
}
