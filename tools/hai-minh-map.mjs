import {readFileSync,writeFileSync} from 'node:fs';
import {buildRegion,survey} from './hai-minh-survey.mjs';
import {coastX} from '../src/game/sky-loop.js';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const data=JSON.parse(read('../docs/phase-64.1-2/results.json'));
const pilot=read('../src/game/hai-minh-pilot.js').replaceAll('export ','');
const roads=[0,1].map(id=>{
  const {roadGrid}=survey(buildRegion(id));
  return roadGrid.map(line=>'M'+line.map(([x,z])=>Math.round(x)+','+Math.round(z)).join(' ')).join('');
});
const coast=Array.from({length:201},(_,i)=>[Math.round(coastX(i*20-2000)),i*20-2000]);
const html=read('hai-minh-map.html').replace('/*PILOT*/',()=>pilot)
  .replace('/*DATA*/',()=>JSON.stringify({data,roads,coast}).replaceAll('<','\\u003c'));
writeFileSync(new URL('../docs/phase-64.1-2/map.html',import.meta.url),html);
