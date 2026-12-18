import * as THREE from 'three';

// Approximate reflected light pools in world space so they stay anchored to the
// road when the view changes. Shared by all paved meshes in one driving scene.
export function roadFinish(){
  const u={
    roadRain:{value:0},roadSun:{value:new THREE.Vector3()},roadGlow:{value:new THREE.Color()},
    roadHead:{value:0},roadClock:{value:0},roadWet:{value:0},roadNight:{value:0},
    roadSky:{value:new THREE.Color()},vehiclePose:{value:new THREE.Vector4()},
    axle:{value:new THREE.Vector4()},roadLamps:{value:Array.from({length:4},()=>new THREE.Vector3())}
  };
  function compile(shader){
    Object.assign(shader.uniforms,u);
    shader.vertexShader='attribute float edgeDistance; varying float roadEdge; varying vec3 roadWorld;\n'+shader.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\n roadEdge=edgeDistance; roadWorld=(modelMatrix*vec4(transformed,1.)).xyz;');
    shader.fragmentShader=`
      varying float roadEdge;
      varying vec3 roadWorld;
      uniform float roadRain,roadHead,roadClock,roadWet,roadNight;
      uniform vec3 roadSun,roadGlow,roadSky,roadLamps[4];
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
      float fleck=(asphalt(street*32.)-.5)*(1.-smoothstep(.35,1.3,metresPerPixel*32.));
      float basin=asphalt(street*.47)*.74+.26*asphalt(street*2.6);
      float bandWidth=min(.12,.55*fwidth(basin));
      float pool=roadWet*smoothstep(.68-.24*roadWet-bandWidth,.75-.16*roadWet+bandWidth,basin);
      float lip=4.*pool*(1.-pool)*roadWet*rangeFade;
      // The shoulder follows curves and widening junctions in road coordinates.
      float shoulder=1.-smoothstep(.08,.85,roadEdge+fleck*.19*rangeFade);
      float tracks=abs(roadEdge-1.65);
      float wear=(1.-smoothstep(.08,.33,abs(tracks-.75)))*rangeFade;
      diffuseColor.rgb*=1.+fleck*.19*rangeFade-pool*.24-lip*.08-wear*.085;
      diffuseColor.rgb*=mix(vec3(1.),vec3(1.18,1.105,1.015),shoulder);
      roughnessFactor=mix(roughnessFactor,.19,pool);
    `).replace('#include <opaque_fragment>',`
      if(roadWet>.001){
        vec3 eye=normalize(cameraPosition-roadWorld);
        float sheen=pow(1.-abs(eye.y),3.);
        vec2 cell=street*1.85;
        float phase=fract(grit(floor(cell))+roadClock*1.65);
        vec2 center=.25+.5*vec2(grit(floor(cell)+1.),grit(floor(cell)-1.));
        float radius=length(fract(cell)-center);
        float ring=(1.-smoothstep(.0,.039,abs(radius-phase*.26)))*(1.-phase)*rangeFade*pool*(1.-smoothstep(.012,.045,metresPerPixel));
        float wet=roadWet*(.24+.76*pool)*(1.+fleck*.6);
        float glint=smoothstep(.54,.66,sheen+fleck*.12)*pool*rangeFade;
        glint*=1.-.55*roadRain*ring;
        outgoingLight*=1.-.16*wet*(1.-sheen);
        outgoingLight+=roadSky*((.09+.48*sheen)*wet+.20*glint)+vec3(.11,.15,.21)*ring*roadRain+roadSky*lip*.045;
        // Stretched solar reflection along the view direction on wet asphalt.
        vec3 reflected=reflect(-eye,normalize(vec3(fleck*.038,1.,fleck*.021)));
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
  return {u,compile};
}
