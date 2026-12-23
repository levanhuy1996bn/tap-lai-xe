import test from 'node:test';
import assert from 'node:assert/strict';
import {ShaderLib} from 'three';
import {covers,pave,paintWear,pavementGeometry,walks} from '../src/sen-pavement.js';
import {frontages} from '../src/sen-facades.js';
import {facades} from '../src/lake-district.js';
import {benchSite} from '../src/game/sen-bench.js';
import {roadFinish} from '../src/road-finish.js';

test('Nắp cống nằm trong mặt đường, tránh vòng xuyến và mép bó vỉa',()=>{
  assert.equal(covers.length,6);
  for(const [x,z] of covers){
    assert.ok(Math.abs(z-250)+.35<4.8);
    assert.ok(Math.hypot(x+415,z-250)>23);
  }
  assert.ok(walks.some(p=>benchSite.x>p.left&&benchSite.x<p.right&&p.side===1));
  const mesh=pavementGeometry();
  mesh.computeBoundingBox();
  assert.ok(Math.abs(mesh.boundingBox.max.y-.142)<.0001);
  assert.ok(mesh.attributes.position.count/3<6000);
  mesh.dispose();
});

test('Ba nhóm mặt tiền có kích thước hợp lệ, không chặn cửa trượt khi mở',()=>{
  const {solid,panes,lit}=frontages();
  assert.ok(solid.length<2500&&panes.length>0&&lit.length>0);
  for(const b of [...solid,...panes,...lit]){
    assert.ok([b.x,b.y,b.z,b.tilt].every(Number.isFinite));
    assert.ok([b.w,b.h,b.d].every(v=>v>0));
    for(const [x,,,,name] of facades){
      if(!name||Math.abs(b.z-261.1)>1.6||b.y-b.h/2>2.65||b.y+b.h/2<.16)continue;
      assert.ok(Math.abs(b.x-x)-b.w/2>1.05,name);
    }
  }
  for(const [x,z,w] of facades){
    assert.ok(panes.some(p=>Math.abs(p.x-x)<w/2&&Math.abs(p.z-z)<7));
  }
});

test('Mặt đường, mạch gạch và vạch sơn bám tọa độ của cảnh, giảm chi tiết khi nhìn xiên',()=>{
  for(const [type,compile,match] of [['standard',pave,'senPoint'],['basic',paintWear,'linePosition'],['standard',roadFinish().compile,'repairMask']]){
    const shader={...ShaderLib[type],uniforms:{}};
    compile(shader);
    assert.ok(shader.fragmentShader.includes(match));
    assert.ok(shader.fragmentShader.includes('fwidth('));
    assert.ok(shader.fragmentShader.includes('#include <colorspace_fragment>'));
  }
});
