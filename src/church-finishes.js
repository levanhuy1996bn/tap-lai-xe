import {ShaderChunk,CanvasTexture,RepeatWrapping,SRGBColorSpace,Vector3,Vector4} from 'three';
import {sanctuaries} from './game/sanctuary.js';
import {naveWindows} from './game/church-daylight.js';

function canvas(n){
  const el=document.createElement('canvas');
  el.width=el.height=n;
  return el.getContext('2d');
}

// Three greyscale reliefs packed in RGB. One texture lookup for every surface.
export function finishes(){
  const n=256,c=canvas(n),image=c.createImageData(n,n);
  let seed=17;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const tones=Array.from({length:128},()=>random());
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const row=y>>5,u=(x+32*(row%2))%n;
    const grain=random()-.5;
    const edge=Math.min(u%64,63-u%64,y%32,31-y%32)+grain*.85;
    const vein=Math.sin(x*.14+y*.29+Math.sin(y*.32)*3);
    const stone=edge<.7?124:edge<1.5?182:209+tones[row*4+(u>>6)]*38+grain*22+vein*6;
    const roll=(x%32)/32,lip=(y+Math.round(2*Math.cos(roll*Math.PI*2)))&31;
    const tile=175+40*Math.cos(roll*Math.PI*2)+tones[row*8+(x>>5)]*31+grain*12;
    const knot=Math.sin(x*Math.PI/128),wave=y+.65*Math.sin(x*Math.PI/32)+knot*5*Math.cos(y*Math.PI/32);
    const timber=213+18*Math.sin(wave*Math.PI/8)+12*Math.sin(wave*Math.PI/2)+grain*24+7*Math.cos(wave*Math.PI);
    image.data.set([stone,lip<2?tile*.48:lip<4?tile*.79:lip>29?tile*1.22:tile,timber,255],4*(y*n+x));
  }
  c.putImageData(image,0,0);
  const t=new CanvasTexture(c.canvas);
  t.wrapS=t.wrapT=RepeatWrapping;
  t.anisotropy=4;
  return t;
}

export function stainedGlass(id){
  const c=canvas(512),[cloth,,,jewel,flower]=sanctuaries[id];
  const petals=4+Object.keys(sanctuaries).indexOf(id)%5;
  c.fillStyle='#193252';c.fillRect(0,0,512,512);
  c.lineWidth=5;c.strokeStyle='#1d2431';
  const fill=color=>{c.fillStyle=color;c.fill();c.stroke()};
  for(let j=-1;j<10;j++)for(let i=-1;i<6;i++){
    const x=i*128+(j%2)*64,y=j*64;
    c.beginPath();c.moveTo(x,y-64);c.lineTo(x+64,y);c.lineTo(x,y+64);c.lineTo(x-64,y);
    c.closePath();fill([jewel,'#5384c5',cloth,'#64babc','#28458e'][Math.abs(i*3+j)%5]);
  }
  for(const x of [15,497]){
    c.fillStyle='#efb84d';c.fillRect(x-6,0,12,512);
    for(let i=0;i<16;i++){c.beginPath();c.arc(x,i*32,9,0,Math.PI*2);fill(i%2?flower:'#e45343')}
  }
  c.save();c.translate(256,271);c.scale(1,.69);
  for(const [radius,tint] of [[194,'#ffd77c'],[178,cloth],[155,'#19335a']]){
    c.beginPath();c.arc(0,0,radius,0,Math.PI*2);fill(tint);
  }
  for(let i=0;i<petals;i++){
    c.rotate(Math.PI*2/petals);
    c.beginPath();c.ellipse(0,-83,35,65,0,0,Math.PI*2);fill(i%2?jewel:flower);
    c.beginPath();c.ellipse(0,-90,12,33,0,0,Math.PI*2);fill('#ffda75');
  }
  c.beginPath();c.arc(0,0,34,0,Math.PI*2);fill('#fff2b5');
  c.restore();
  const t=new CanvasTexture(c.canvas);t.colorSpace=SRGBColorSpace;t.anisotropy=4;
  return t;
}

export function churchFinish(site){
  const {sill,height,first,spacing}=naveWindows(site);
  const map=finishes(),glass=stainedGlass(site.id),sun=new Vector3();
  const pane=new Vector4(sill,height,first,spacing);
  function shade(shader){
    Object.assign(shader.uniforms,{sunRay:{value:sun},pane:{value:pane},windowGlass:{value:glass},wallX:{value:site.width-.39}});
    shader.vertexShader='attribute float finish; varying float channel; varying vec3 localPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      channel=finish;localPoint=position;
    `);
    shader.fragmentShader='varying float channel; varying vec3 localPoint; uniform vec3 sunRay; uniform vec4 pane; uniform float wallX; uniform sampler2D windowGlass;\n'+shader.fragmentShader.replace('#include <bumpmap_pars_fragment>',
      ShaderChunk.bumpmap_pars_fragment.replaceAll(/texture2D\( bumpMap, ([^)]+)\)\.x/g,'dot(texture2D(bumpMap,$1).rgb,vec3(channel==1.,channel==2.,channel==3.))')
    ).replace('#include <map_fragment>',`
      vec3 relief=texture2D(map,vMapUv).rgb;
      float tone=channel>4.5?mix(.99,relief.r,.09):channel<.5?1.0:channel<1.5?relief.r:channel<2.5?relief.g:relief.b;
      diffuseColor.rgb*=tone;
    `);
  }
  function inside(shader){
    shade(shader);
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      if(sunRay.z>.001 && localPoint.y<2.94){
        float travel=(wallX-sign(sunRay.x)*localPoint.x)/max(.001,abs(sunRay.x));
        float h=(localPoint.y+sunRay.y*travel-pane.x)/pane.y;
        float z=pane.z-localPoint.z+.27*travel;
        float dz=mod(z+pane.w*.5,pane.w)-pane.w*.5;
        float u=(abs(dz)-.359)/.602+.5;
        float v=(h-.08)/.64;
        float cap=1.-.29*pow(abs(u*2.-1.),2.);
        if(z>-.8&&z<4.*pane.w+.8&&u>0.&&u<1.&&v>0.&&v<cap){
          float fade=smoothstep(0.,.11,min(min(u,1.-u),min(v,cap-v)));
          vec3 light=texture2D(windowGlass,vec2(u,v),2.).rgb;
          outgoingLight+=sunRay.z*fade*(.26+diffuseColor.rgb)*(.17+light)*1.38;
        }
      }
      #include <opaque_fragment>
    `);
  }
  function panes(shader){
    shader.vertexShader='attribute float finish; varying float channel;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nchannel=finish;');
    shader.fragmentShader='varying float channel;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      if(channel>3.5)diffuseColor*=texture2D(map,vMapUv);
    `);
  }
  return {map,glass,sun,shade,inside,panes,dispose(){map.dispose();glass.dispose()}};
}
