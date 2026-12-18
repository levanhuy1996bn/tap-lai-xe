import test from 'node:test';
import assert from 'node:assert/strict';
import {regionalLight,visibilityDensity} from '../src/game/regional-light.js';
import {localWeather} from '../src/game/street-life.js';

test('morning haze, cloud cover and fog stay bounded across terrain',()=>{
  for(const biome of ['city','coast','plains','steppe','highlands','desert','industry']){
    const noon=regionalLight(biome,12,12,-1200,100);
    assert.ok(regionalLight(biome,6.25,12,-1200,100).haze>noon.haze);
    for(let i=0;i<60;i++){
      const {haze,cloud}=regionalLight(biome,i*.4,i*83,-i*36,i*3);
      assert.ok(haze>0&&haze<.65&&Math.abs(cloud)<.25);
      for(const mist of [0,.43,.62,.95]){
        const density=visibilityDensity(mist,.045,haze);
        assert.ok(74-65*density>=10&&180-132*density>=50);
      }
    }
  }
  assert.ok(regionalLight('highlands',12,0,0,110).haze>regionalLight('highlands',12,0,0,0).haze);
});
test('regional fronts are repeatable and distinguish coast, grassland and city',()=>{
  const series=biome=>Array.from({length:80},(_,i)=>localWeather('may',biome,90+i*180));
  assert.deepEqual(series('coast'),series('coast'));
  assert.notDeepEqual(series('coast'),series('city'));
  assert.ok(series('steppe').includes('clear'));
  assert.ok(!series('coast').includes('snow'));
});
