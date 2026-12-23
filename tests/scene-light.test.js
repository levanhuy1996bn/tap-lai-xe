import {updateInfrastructure} from '../src/game/infrastructure.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ACESFilmicToneMapping,SRGBColorSpace} from 'three';
import {adaptLight,configureRoadRenderer} from '../src/game/scene-light.js';
import {west,east,tunnelZ,tunnelLight} from '../src/game/hai-van.js';

test('Đổi chế độ trả lại cấu hình màu và phơi sáng của canvas',()=>{
  const gl={toneMapping:0,outputColorSpace:'srgb-linear',toneMappingExposure:.85};
  const before={...gl},restore=configureRoadRenderer(gl);
  assert.equal(gl.outputColorSpace,SRGBColorSpace);
  assert.equal(gl.toneMapping,ACESFilmicToneMapping);
  gl.toneMappingExposure=1.12;
  restore();
  assert.deepEqual(gl,before);
});

test('Từ nắng vào hầm rồi ra ngoài ở 30, 60, 120 FPS',()=>{
  for(const rate of [30,60,120]){
    const state=adaptLight({},0,0,0,0);
    for(let frame=0;frame<rate*4;frame++){
      const shade=frame<rate*2?1:0;
      const {tunnel,exposure}=state;
      adaptLight(state,shade,0,0,1/rate);
      assert.ok(Math.abs(state.exposure-exposure)<.031);
      assert.ok(shade?state.tunnel>=tunnel:state.tunnel<=tunnel);
      if(frame===rate*2-1)assert.ok(Math.abs(state.exposure-1.14)<.002);
    }
    assert.ok(Math.abs(state.exposure-.96)<.001);
  }
});

test('Cả hai chiều Hải Vân, ban ngày và đêm mưa',()=>{
  for(const [hourDark,mist] of [[0,0],[1,.95]])for(const direction of [-1,1]){
    const state={};
    let peak=0;
    for(let d=-30;d<east-west+60;d+=.5){
      const x=direction===1?west+d:east-d;
      const previous=state.exposure;
      adaptLight(state,tunnelLight(x,tunnelZ),hourDark,mist,1/60);
      if(previous!=null)assert.ok(Math.abs(previous-state.exposure)<.007);
      peak=Math.max(peak,state.exposure);
    }
    assert.ok(peak>1.13&&state.exposure<1.09);
    assert.equal(adaptLight(state,1,hourDark,mist,0,true).exposure,1.14);
  }
});

test('Mắt người đi bộ điều khiển ánh sáng cửa hầm dù xe đỗ ngoài hầm',()=>{
  const car={x:0,z:0,datStartedAt:0,datClock:0,onFoot:{z:tunnelZ+2}};
  const route={infrastructure:[],haiVan:{walls:[]}};
  const state={};
  for(let i=0;i<210;i++){
    car.onFoot.x=east-30+Math.min(i/3,55);
    updateInfrastructure({route,car},1/60);
    const previous=state.exposure;
    adaptLight(state,car.roads.shade,0,0,1/60);
    if(i===0)assert.equal(state.exposure,1.14);
    else assert.ok(previous>=state.exposure&&previous-state.exposure<.01);
  }
  assert.ok(state.exposure<.961);
});

test('Dãy phơi sáng Chrome tại cửa đông giảm đều về mức trời quang',async()=>{
  const {readFileSync}=await import('node:fs');
  const {verifyTunnel}=await import('./integration/tunnel-exposure.mjs');
  const frames=JSON.parse(readFileSync(new URL('../docs/phase-83/streets/tunnel.json',import.meta.url)));
  const report=verifyTunnel(frames);
  assert.equal(report.portal[0],east);
  const jump=frames.map(row=>row.slice());
  jump[90][1]+=.1;
  assert.throws(()=>verifyTunnel(jump));
});
