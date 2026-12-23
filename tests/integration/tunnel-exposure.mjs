import assert from 'node:assert/strict';
import {east} from '../../src/game/hai-van.js';

export function verifyTunnel(trace){
  assert.ok(trace.length>=210);
  // The exit ramp begins 22 metres before the portal. Sample the interior
  // and transition separately, after the initial teleport from the city.
  const inside=trace.filter(([x,,shade])=>x<=east-22&&shade>.98);
  const portal=trace.find(([x])=>x>=east);
  const outside=trace.at(-1);
  assert.ok(inside.length>=10&&inside.at(-1)[1]>1.05);
  assert.ok(portal&&portal[1]<inside.at(-1)[1]&&portal[1]>outside[1]);
  assert.ok(outside[2]===0&&Math.abs(outside[1]-.96)<.01);
  const ramp=trace.filter(([x])=>x>=east-22);
  const jumps=ramp.slice(1).map((row,i)=>Math.abs(row[1]-ramp[i][1]));
  assert.ok(Math.max(...jumps)<.04);
  return {inside:inside.at(-1),portal,outside,maxChange:Math.max(...jumps)};
}
