import {snowDepth} from './snow-cover.js';
import * as THREE from 'three';
import {DAT_TRUNK_LANES} from './dat-geometry.js';

// Approximate reflected light pools in world space so they stay anchored to the
// road when the view changes. Shared by all paved meshes in one driving scene.
export function roadFinish(reflection){
  const u={
    roadSnow:snowDepth,roadRain:{value:0},roadSun:{value:new THREE.Vector3()},roadGlow:{value:new THREE.Color()},
    roadHead:{value:0},roadClock:{value:0},roadWet:{value:0},roadNight:{value:0},
    roadPaint:{value:new THREE.Color()},roadSky:{value:new THREE.Color()},vehiclePose:{value:new THREE.Vector4()},
    axle:{value:new THREE.Vector4()},roadLamps:{value:Array.from({length:4},()=>new THREE.Vector3())}
  };
  function compile(shader){
    Object.assign(shader.uniforms,u,reflection);
    shader.vertexShader='attribute vec4 roadProfile; varying vec4 lane; varying vec3 roadWorld;\n'+shader.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\n lane=roadProfile; roadWorld=(modelMatrix*vec4(transformed,1.)).xyz;');
    shader.fragmentShader=`
      ${reflection?'uniform samplerCube roadCube; uniform float roadBlend;':''}
      varying vec4 lane;
      varying vec3 roadWorld;
      uniform float roadSnow,roadRain,roadHead,roadClock,roadWet,roadNight;
      uniform vec3 roadPaint,roadSun,roadGlow,roadSky,roadLamps[4];
      uniform vec4 vehiclePose,axle;
      float grit(vec2 p){
        vec3 v=fract(p.xyx*vec3(.1437,.1691,.1831));
        v+=dot(v,v.yzx+17.37);
        return fract((v.x+v.y)*v.z);
      }
      float asphalt(vec2 p){
        vec2 f=fract(p);f=f*f*(3.-2.*f);
        vec2 i=floor(p);
        return mix(mix(grit(i),grit(i+vec2(1,0)),f.x),mix(grit(i+vec2(0,1)),grit(i+1.),f.x),f.y);
      }
    `+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      vec2 street=roadWorld.xz;
      float rangeFade=1.-smoothstep(9.,40.,distance(cameraPosition,roadWorld));
      // Fade spatial frequencies too fine for the current pixel footprint,
      // especially on wet roads viewed at a grazing angle.
      vec2 footprint=fwidth(street);
      float metresPerPixel=max(footprint.x,footprint.y);
      float fine=1.-smoothstep(.35,1.3,metresPerPixel*32.);
      float fleck=fine>0.?(asphalt(street*32.)-.5)*fine:0.;
      float offsetM=abs(lane.x);
      float roadEdge=lane.y-offsetM;
      float shoulder=1.-smoothstep(.08,.78,roadEdge+.16*fleck);
      float mottling=asphalt(street*.38);
      float aggregate=asphalt(street*3.2)-.5;
      float lineDist=min(abs(offsetM-lane.z),abs(offsetM-lane.w));
      float rut=abs(lineDist-.76+.085*aggregate);
      float blur=min(.35,metresPerPixel*.55);
      float wear=(1.-smoothstep(.055,.32+blur,rut))*rangeFade*(.64+.52*mottling);
      // The outer motorcycle lane has a single narrow polished path.
      float bikeTrack=abs(offsetM-${DAT_TRUNK_LANES.motorcycleCentre});
      float bikeLane=smoothstep(7.9,8.55,lane.y);
      wear=max(wear,.54*bikeLane*rangeFade*(1.-smoothstep(.04,.23+blur,bikeTrack)));
      float polish=wear*(1.-smoothstep(.025,.135+blur,rut));
      float grain=rangeFade*(fleck*.45+aggregate*.16);
      diffuseColor.rgb*=1.08+grain+.185*(mottling-.5)-wear*.14-polish*.07;
      diffuseColor.rgb*=mix(vec3(1.),vec3(1.18,1.105,1.015),shoulder);
      // Joints between resurfaced strips, feathered at grazing angles.
      float seamDistance=abs(roadEdge-.47-.07*aggregate-.18*mottling);
      float seam=(1.-smoothstep(.008,.032+blur,seamDistance))*rangeFade*(1.-smoothstep(.02,.12,metresPerPixel));
      float repairMask=smoothstep(.58,.71,mottling+aggregate*.09)*rangeFade;
      float gutter=1.-smoothstep(.02,.33+blur,roadEdge+.11*aggregate);
      float looseStone=rangeFade*(.07*aggregate+.11*fleck);
      diffuseColor.rgb*=1.+looseStone-seam*.32-repairMask*(.095+.045*roadWet)-gutter*.23;
      diffuseColor.rgb+=vec3(.056,.042,.024)*shoulder*rangeFade*max(0.,fleck);
      roughnessFactor-=.045*repairMask+.055*polish*roadWet;
      float basin=.71*mottling+.29*(aggregate+.5)+.088*wear-.17*shoulder;
      float bandWidth=min(.14,.55*fwidth(basin));
      float pool=0.,lip=0.;
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 pavementNormal=inverseTransformDirection(normal,viewMatrix);
      float slope=length(pavementNormal.xz);
      float drain=smoothstep(.025,.14,slope);
      float water=roadWet*(1.-.76*drain)*(.65+.35*mottling);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.76,.84,.9),roadSnow*(.69+.24*mottling));
      pool=water*smoothstep(.845-.30*water-bandWidth,.938-.275*water+bandWidth,basin);
      lip=4.*pool*(1.-pool)*water*rangeFade;
      diffuseColor.rgb*=1.-pool*.26-lip*.085;
      float matte=clamp(roughnessFactor+.16*grain-.04-.12*wear-.1*polish,.32,1.);
      roughnessFactor=mix(matte,.12+.065*abs(aggregate),pool);
      // Geographic microrelief disappears under standing water.
      vec2 relief=vec2(fleck,aggregate)*rangeFade*(1.-pool);
      vec3 surfaceN=normalize(pavementNormal+vec3(.115*relief.x,0.,.078*relief.y));
      normal=normalize(mat3(viewMatrix)*surfaceN);
    `).replace('#include <opaque_fragment>',`
      if(roadWet>.001){
        vec3 eye=normalize(cameraPosition-roadWorld);
        float sheen=pow(1.-clamp(abs(dot(eye,surfaceN)),0.,1.),3.);
        vec2 cell=street*1.85;
        float phase=fract(grit(floor(cell))+roadClock*1.65);
        vec2 center=.25+.5*vec2(grit(floor(cell)+1.),grit(floor(cell)-1.));
        float radius=length(fract(cell)-center);
        float ring=0.;
        if(roadRain>.001&&pool>.001&&rangeFade>0.&&metresPerPixel<.045){
          float band=max(.039,metresPerPixel*1.85);
          ring=(1.-smoothstep(.0,band,abs(radius-phase*.26)))*(1.-phase)*rangeFade*pool*(1.-smoothstep(.012,.045,metresPerPixel));
        }
        float wet=roadWet*(.24+.76*pool)*(1.+fleck*.6)*(1.-.18*roadNight);
        float glint=smoothstep(.54,.66,sheen+fleck*.12)*pool*rangeFade;
        glint*=1.-.55*roadRain*ring;
        outgoingLight*=1.-.16*wet*(1.-sheen);
        outgoingLight+=roadSky*((.075+.38*sheen)*wet+.15*glint)+vec3(.11,.15,.21)*ring*roadRain+roadSky*lip*.045;
        // Stretched solar reflection along the view direction on wet asphalt.
        vec3 reflected=reflect(-eye,surfaceN);
        ${reflection?`
        float coverage=roadBlend*pool*rangeFade*(.25+.51*sheen);
        if(coverage>.003){
          vec2 ripple=(fract(cell)-center)*ring*roadRain;
          vec3 ray=normalize(reflected+vec3(ripple.x,0.,ripple.y)*.18);
          vec3 surroundings=textureCube(roadCube,ray).rgb;
          outgoingLight=mix(outgoingLight,surroundings*.79,coverage);
        }`:''}
        // Intersect the reflected sightline with a simplified rear plane.
        vec2 delta=street-vehiclePose.xy;
        float behind=-dot(delta,vehiclePose.zw)-axle.y;
        float toward=dot(reflected.xz,vehiclePose.zw);
        if(behind>0. && behind<6. && toward>.1 && axle.z>0.){
          float travel=behind/toward;
          float h=travel*reflected.y+ring*.09*roadRain;
          float w=abs(dot(delta+travel*reflected.xz,vec2(-vehiclePose.w,vehiclePose.z)))/axle.z;
          float bodyMask=smoothstep(.12,.34,h)*(1.-smoothstep(1.38,1.72,h))
            *(1.-smoothstep(1.06,1.44,w+.23*smoothstep(.9,1.6,h)));
          vec3 paint=mix(roadPaint*.42,roadSky*.22,smoothstep(.88,1.08,h));
          float lamp=1.-smoothstep(.09,.34,abs(w-1.)+abs(h-.78));
          outgoingLight=mix(outgoingLight,paint+vec3(2.,.055,.014)*axle.w*lamp,bodyMask*wet*.78);
        }
        float alignment=max(0.,dot(reflected,roadSun));
        outgoingLight+=roadGlow*wet*sheen*(.18*pow(alignment,24.)+.65*pow(alignment,130.));
        vec2 sight=eye.xz/max(.001,length(eye.xz));
        for(int i=0;i<4;i++){
          vec2 d=street-roadLamps[i].xy;
          float along=dot(sight,d);
          float across=dot(d,vec2(-sight.y,sight.x))+fleck*.32;
          float shaft=exp(-abs(across)*2.2-abs(along-3.)*.165)*smoothstep(-2.,2.,along);
          vec3 tint=i<2?vec3(1.65,.86,.32):(i==2?vec3(.15,.7,1.):vec3(1.,.24,.10));
          outgoingLight+=shaft*wet*roadNight*tint*roadLamps[i].z;
        }
      }
      vec2 rel=street-vehiclePose.xy;
      float ahead=dot(rel,vehiclePose.zw);
      float lateral=abs(dot(rel,vec2(-vehiclePose.w,vehiclePose.z)));
      float tail=exp(-abs(lateral-axle.z)*4.-abs(ahead+axle.y+.75)*1.3);
      float head=exp(-abs(lateral-axle.z)*1.9-abs(ahead-axle.x-1.7)*.52);
      outgoingLight+=(tail*vec3(1.9,.042,.014)*axle.w+head*vec3(.69,.71,.62)*roadHead)
        *(.09+roadWet*.47+pool*.51);
      #include <opaque_fragment>
    `);
  }
  return {u,compile,key:reflection?'asphalt-local-83':'asphalt-83'};
}
