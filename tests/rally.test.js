import assert from 'node:assert/strict';
import test from 'node:test';
import {rally,rallyDistance} from '../src/game/rally.js';

const driver=(id,x=0)=>({id,x,z:0,ready:true,account:true});
const room=()=>({host:'a',rewards:true,members:[driver('a'),driver('b',120)]});
test('a convoy requires its host and two available drivers within 120 metres',()=>{
  const team=room();
  assert.equal(rally(team).hint,'');
  team.members[1].x=120.01;
  assert.match(rally(team).hint,/120/);
  team.members[1].away=true;
  assert.match(rally(team).hint,/kết nối/);
  team.members[1].ready=false;
  assert.match(rally(team).hint,/thêm/);
  team.members[0].ready=false;
  assert.match(rally(team).hint,/trưởng đoàn/);
});

test('group freight estimates follow migration 023 and exclude passengers and unready users',()=>{
  const team=room();
  assert.equal(rally(team).share,277200);
  team.members.push(driver('c'));
  assert.equal(rally(team).share,240000);
  team.members.push(driver('d'));
  assert.equal(rally(team).share,220000);
  team.members[3].account=false;
  assert.equal(rally(team).share,0);
  team.members[3].riding='a';
  assert.equal(rally(team).share,240000);
  team.members[2].ready=false;
  assert.equal(rally(team).share,277200);
  team.rewards=false;
  assert.equal(rally(team).share,0);
});

test('arrival uses room confirmation and only counts connected participants',()=>{
  const team=room(),m=team.members[1];
  assert.equal(rallyDistance(m,team),'Cách trưởng đoàn 120 m');
  team.goal={x:108,z:0};
  assert.equal(rallyDistance(m,team),'Cách đích 12 m');
  m.x=119;
  assert.equal(rallyDistance(m,team),'Dừng xe trong vòng');
  team.trip={ids:['a','b']};
  team.members.push({...driver('c'),arrived:true});
  assert.equal(rally(team).arrived,0);
  m.arrived=true;
  assert.equal(rally(team).arrived,1);
  m.away=true;
  assert.equal(rally(team).arrived,0);
});
