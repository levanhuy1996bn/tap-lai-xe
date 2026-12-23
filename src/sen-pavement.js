import {staticModel} from './static-model.js';

// Sidewalk limits follow the two separated streets. Keep the roundabout clear.
export const walks=[
  {left:-397,right:-223,side:1},
  {left:-505.5,right:-432.5,side:1},
  {left:-389,right:-281,side:-1}
];
export const covers=[[-491,246.1],[-459,253.9],[-382,253.9],[-344,246.1],[-306,253.9],[-235,246.1]];

export function pavementGeometry(){
  const {box,disk,finish}=staticModel();
  for(const {left,right,side} of walks){
    const x=(left+right)/2,w=right-left,edge=250-side*4.8;
    // Keep the top at the existing 14 cm step, including the GLB seat origin.
    const depth=side===1?5.6:6.6;
    box('#c0b5a4',x,.05,edge-side*(.1+depth/2),w,.18,depth);
    box('#90897c',x,.065,edge,w,.12,.2);
    box('#e0d5bf',x,.128,edge,w,.028,.2);
    box('#565552',x,.026,edge+side*.135,w,.006,.23);
    for(let at=left+6;at<right-.8;at+=16){
      const z=edge+side*.16;
      box('#787974',at,.033,z,.79,.014,.29);
      for(let j=-4;j<=4;j++)box('#292e30',at+j*.078,.042,z,.042,.005,.21);
    }
  }
  for(const [x,z] of covers){
    disk('#272b2a',x,.03,z,.348,.01);
    disk('#696660',x,.037,z,.324,.008);
    disk('#363735',x,.043,z,.296,.006);
    disk('#545553',x,.047,z,.274,.004);
    for(let j=-3;j<=3;j++){
      const width=2*Math.sqrt(.255**2-(j*.067)**2);
      box('#383938',x,.05,z+j*.067,width,.003,.017);
    }
  }
  return finish();
}

// World coordinates keep paver joints stable across meshes and camera changes.
export function pave(shader){
  shader.vertexShader='varying vec3 senPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n senPoint=position;');
  shader.fragmentShader='varying vec3 senPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 pixel=max(fwidth(senPoint.xz*vec2(1.25,2.0)),vec2(.0001));
    if(senPoint.y>.135){
      float curb=step(4.69,abs(senPoint.z-250.))*step(abs(senPoint.z-250.),4.91);
      vec2 p=senPoint.xz*vec2(1.25,2.0);
      p.x+=.5*mod(floor(p.y),2.);
      p.x=mix(p.x,senPoint.x,curb);
      vec2 edge=abs(fract(p+.5)-.5);
      vec2 line=1.-smoothstep(vec2(.005),vec2(.012)+pixel*.6,edge);
      line*=1.-smoothstep(vec2(.04),vec2(.32),pixel);
      float joint=max(line.x,line.y*(1.-curb));
      vec2 tile=floor(p);
      float seed=fract(dot(fract(tile*vec2(.217,.359)),tile.yx+18.4));
      float tint=(seed-.5)*.135*(1.-smoothstep(.1,.7,max(pixel.x,pixel.y)));
      float border=smoothstep(5.1,5.14,abs(senPoint.z-250.))*(1.-smoothstep(5.53,5.56,abs(senPoint.z-250.)));
      diffuseColor.rgb*=vec3(1.+tint-.28*joint)-border*vec3(.14,.24,.27);
    }
  `);
}

// Paint gets a small amount of wear, without cutting holes in the markings.
export function paintWear(shader){
  shader.vertexShader='varying vec3 linePosition;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n linePosition=position;');
  shader.fragmentShader='varying vec3 linePosition;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 cell=linePosition.xz*18.;
    float detail=1.-smoothstep(.4,1.5,length(fwidth(cell)));
    vec2 block=floor(cell);
    float fade=fract(dot(fract(block*.137),block.yx+7.53));
    diffuseColor.rgb*=.96-.28*detail*smoothstep(.65,1.,fade);
  `);
}
