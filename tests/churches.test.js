import {chapelSun} from "../src/game/church-daylight.js";
import {gardens,grounds} from '../src/game/church-grounds.js';
import {christmasColors,christmasModel,eveningLight} from "../src/game/christmas.js";
import test from 'node:test';
import assert from 'node:assert/strict';
import {careerRun,initialProfile} from '../src/game/career.js';
import {nearbyPew,togglePew,churchSolids,stepChurchDoors} from '../src/game/churches.js';
import {clearForPlayer,walk} from '../src/game/on-foot.js';
import {roadGraph,navigate} from '../src/game/navigation.js';
import {servicePoints} from '../src/game/living-world.js';
import {datRoadWidth} from '../src/dat.js';
import {carFootprint,overlapsFootprint,rectangleFootprint} from '../src/driving.js';
import {churchModel} from '../src/game/church-model.js';

const {route,car}=careerRun({...initialProfile(),vehicle:'xforce',owned:['xforce']});
const graph=roadGraph(route);
for(const site of route.churches){
  test(site.label+' · GPS, lối vào sân, cửa chính và hai bên tường',()=>{
    const {x,z,y,stop}=site;
    assert.ok(navigate(graph,{x:354,z:-104},stop).metres>0);
    const fixed=[...route.objects,...route.branchRails,...site.vehicles].filter(o=>Math.hypot(o.x-x,o.z-z)<80);
    // Approach along either side of the Nam Định central garden.
    const detour=dz=>site.id==='nam-dinh'?6.65*Math.min(1,Math.max(0,(19-Math.abs(dz-42))/12)):0;
    for(const side of site.id==='nam-dinh'?[-1,1]:[1])for(let dz=stop.z-z;dz>=13;dz-=.25){
      const box=carFootprint({x:x+side*detour(dz),z:z+dz,yaw:Math.atan(side*(detour(dz)-detour(dz-1))),vehicle:car.vehicle});
      for(const o of fixed)assert.ok(!o.footprint||!overlapsFootprint(box,o.footprint),o.name+' '+dz);
    }
    for(const dx of [-13,13]){
      const box=carFootprint({x:x+dx,z:z+7.6,yaw:0,vehicle:car.vehicle});
      assert.ok(!fixed.some(o=>o.footprint&&overlapsFootprint(box,o.footprint)));
      assert.equal(route.heightAt(x+dx,z+7.6),y);
    }
    const at={x,z};
    assert.equal(clearForPlayer(route,car,at),false);
    for(let i=0;i<90;i++)stepChurchDoors(route,at,1/120);
    assert.equal(site.open,1);
    assert.equal(clearForPlayer(route,car,at),true);
    assert.ok(churchSolids(route,at).includes(site.gate));
    for(const dx of [-3,3])assert.equal(clearForPlayer(route,car,{x:x+dx,z}),false);
    stepChurchDoors(route,null,1);
    assert.equal(site.open,0);
    assert.equal(clearForPlayer(route,car,at),false);
  });
  test(site.label+' · hình học thân và kính có tọa độ hữu hạn',()=>{
    for(const g of churchModel(site)){
      g.computeBoundingBox();
      assert.ok(g.boundingBox.max.y>8&&g.boundingBox.max.y<35);
      assert.equal(g.attributes.color.count,g.attributes.position.count);
      g.dispose();
    }
  });
}

for(const site of route.churches){
  test(site.label+' · cả 14 băng ghế cùng dùng Enter, giữ lối đi thông thoáng',()=>{
    assert.equal(site.pews.length,14);
    const {x,z}=site;
    assert.ok(!nearbyPew(route,{x,z:z-6}));
    for(const {dx,dz,length} of site.pews){
      const sign=Math.sign(dx);
      const at={x:x+dx,z:z+dz};
      assert.equal(clearForPlayer(route,car,at),false);
      for(const [px,pz] of [[at.x-sign*(length/2+.42),at.z],[at.x,at.z-.8],[at.x,at.z+.76]]){
        const p={x:px,z:pz,yaw:0};
        assert.ok(clearForPlayer(route,car,p));
        assert.equal(togglePew(route,{...p,bike:{}}),false);
        assert.ok(togglePew(route,p));
        assert.equal(p.activity.seat.church,site.id);
        assert.equal(p.activity.seat.z,at.z);
        assert.ok(Math.abs(p.activity.seat.x-at.x)<length/2);
        walk(route,{...car,onFoot:p},{throttle:true},.1);
        assert.equal(p.activity.seat.facing,0);
        assert.ok(togglePew(route,p));
        assert.equal(p.activity,undefined);
        assert.equal(p.x,px);
        assert.equal(p.z,pz);
      }
    }
    for(const g of churchModel(site,true)){
      g.computeBoundingSphere();
      assert.ok(Number.isFinite(g.boundingSphere.radius));
      assert.equal(g.attributes.color.count,g.attributes.position.count);
      g.dispose();
    }
  });
}

test('Đèn Noel sáng dần lúc chạng vạng và dịu xuống lúc bình minh',()=>{
  assert.equal(eveningLight(0),1);
  assert.equal(eveningLight(20),1);
  assert.equal(eveningLight(10),0);
  assert.equal(eveningLight(17),0);
  assert.equal(eveningLight(6),eveningLight(18));
  assert.ok(eveningLight(18)>0&&eveningLight(18)<1);
});
test('Ba bảng màu, sân và gian chính đều có dây đèn gộp theo cụm',()=>{
  assert.equal(new Set(route.churches.map(c=>christmasColors[c.style][0])).size,3);
  for(const site of route.churches)for(const indoor of [false,true]){
    const {bulbs,solid,bright}=christmasModel(site,indoor);
    const {position,tint,diameter}=bulbs.attributes;
    assert.ok(position.count>0);
    assert.equal(position.count,tint.count);
    assert.equal(position.count,diameter.count);
    assert.ok(diameter.array.every(d=>Number.isFinite(d)&&d>0));
    assert.ok(tint.array.every(Number.isFinite));
    for(const mesh of [bulbs,solid,bright]){
      mesh.computeBoundingSphere();
      assert.ok(Number.isFinite(mesh.boundingSphere.radius));
      mesh.dispose();
    }
  }
});

test('11 giáo xứ · ranh đất, công trình, đường nối và GPS đến đúng cổng',()=>{
  const sites=route.churches;
  assert.equal(new Set(sites.map(s=>s.id)).size,11);
  const fixed=[...route.objects,...route.branchRails,...route.places,...servicePoints(route,datRoadWidth),...route.parks,
    ...route.cityLots,...route.homeSites,...route.district,...route.farms,...route.infrastructure];
  for(const site of sites){
    const {lot:{left,right,top,bottom},stop,junction:j,id}=site;
    assert.equal((right-left)*(bottom-top),22100);
    for(const other of sites)if(other!==site){
      const b=other.lot;
      assert.ok(right<b.left||left>b.right||top>b.bottom||bottom<b.top);
    }
    // Test full road segments as oriented rectangles, including the shoulders.
    const lot=rectangleFootprint((left+right)/2,(top+bottom)/2,0,right-left,bottom-top);
    for(const road of [route.main,...route.sideRoads]){
      const pad=road===route.main?14:road.maxWidth??road.width;
      for(let i=1;i<road.points.length;i++){
        const a=road.points[i-1],b=road.points[i];
        const dx=b.x-a.x,dz=b.z-a.z;
        const strip=rectangleFootprint((a.x+b.x)/2,(a.z+b.z)/2,Math.atan2(dz,dx),
          Math.hypot(dx,dz)+2*pad,2*pad);
        assert.ok(!overlapsFootprint(strip,lot),id);
      }
    }
    const last=navigate(graph,{x:354,z:-104},stop).points.at(-1);
    assert.ok(Math.hypot(last.x-stop.x,last.z-stop.z)<.01,id);
    for(let x=left;x<=right;x+=2)for(let z=top;z<=bottom;z+=2){
      assert.ok(!route.pavement({x,z},{margin:1.5})&&!route.inBay({x,z}),id+' '+x+','+z);
      assert.ok(Math.abs(route.terrainAt(x,z)-site.y)<.01,id);
    }
    const road=route.sideRoads.find(r=>r.parishId===id);
    const end=road.points.at(-1).x;
    for(const o of fixed){
      const f=o.footprint;
      const pad=f?Math.hypot(f.halfLength,f.halfWidth):3;
      const x=f?.x??o.x,z=f?.z??o.z;
      const msg=id+' '+(o.name??o.id)+' '+x+','+z;
      assert.ok(x<left-pad||x>right+pad||z<top-pad||z>bottom+pad,msg);
      if((x-j.x)*j.dir>0&&(x-end)*j.dir<pad)
        assert.ok(Math.abs(z-j.z)>road.width+pad,msg);
    }
  }
});

test('Mười một mặt tiền riêng, UV đủ và cửa tháp khớp với va chạm',async()=>{
  const {architecture}=await import('../src/game/church-architecture.js');
  const silhouettes=new Set();
  for(const site of route.churches){
    const {towers}=architecture[site.id];
    silhouettes.add(JSON.stringify(towers));
    for(const [dx,dz] of towers){
      if(site.id==='nam-dinh'){
        assert.equal(dx,0);
        assert.ok(clearForPlayer(route,car,{x:site.x,z:site.z+dz}));
        for(const side of [-1,1])assert.equal(clearForPlayer(route,car,{x:site.x+side*2.23,z:site.z+.49}),false);
        continue;
      }
      assert.equal(clearForPlayer(route,car,{x:site.x+dx,z:site.z+dz}),false);
    }
    const [body,lights]=churchModel(site);
    assert.equal(body.attributes.position.count,body.attributes.uv.count);
    assert.ok(body.attributes.uv.array.every(Number.isFinite));
    assert.ok((body.index.count+lights.index.count)/3<60000,site.label);
    body.dispose();
    lights.dispose();
  }
  assert.equal(silhouettes.size,11);
});

test('Mười sân riêng · ranh giới, ba cổng, đường dạo và lối qua hồ sen',()=>{
  assert.equal(new Set(route.churches.map(s=>gardens[s.id][0])).size,10);
  for(const site of route.churches){
    const canWalk=(x,z)=>clearForPlayer(route,car,{x:site.x+x,z:site.z+z});
    for(const s of [-1,1]){
      assert.equal(canWalk(s*70,60),false);
      assert.equal(canWalk(s*84,-42),false);
      for(let z=64;z>=49;z-=.5)assert.ok(canWalk(s*18,z),site.id+' gate '+z);
      for(let z=-52;z<=49;z+=.5)assert.ok(canWalk(s*45,z),site.id+' walk '+z);
      if(site.id==='nam-dinh'){
        assert.equal(canWalk(0,42),false);
        for(let z=48;z>=35;z-=.25)assert.ok(canWalk(s*5,z));
      }
      if(site.id==='la-vang'){
        for(let x=19;x<=39;x+=.25)assert.ok(canWalk(s*x,32));
        assert.equal(canWalk(s*29,36),false);
      }
    }
    for(let x=-45;x<=45;x+=.5){
      assert.ok(canWalk(x,-52),site.id+' back '+x);
      assert.ok(canWalk(x,49),site.id+' front '+x);
    }
    let jets=0;
    grounds(site,()=>{},(kind,color,...args)=>{
      assert.ok(args.every(Number.isFinite));
      if(kind==='jet')jets++;
      const [x,,z]=args;
      if(kind!=='jet')assert.ok(Math.abs(x)<85&&z>=-69&&z<=62);
    });
    assert.equal(jets,24);
  }
});

for(const site of route.churches)test(site.label+' · giảm tam giác khi dùng đồ họa thấp',()=>{
  for(const inside of [false,true]){
    const normal=churchModel(site,inside),low=churchModel(site,inside,null,true);
    for(const [body,glass] of [normal,low]){
      assert.equal(body.attributes.finish.count,body.attributes.position.count);
      assert.ok(body.attributes.finish.array.includes(inside?3:2));
      assert.ok(glass.attributes.finish.array.includes(4));
    }
    const size=models=>models.reduce((sum,g)=>sum+g.index.count,0);
    assert.ok(size(low)<size(normal));
    for(const g of low){
      assert.ok(g.index.count>0);
      g.computeBoundingSphere();
      assert.ok(Number.isFinite(g.boundingSphere.radius));
    }
    for(const g of [...normal,...low])g.dispose();
  }
});

test('Nắng đổi bên sau trưa, giảm khi mưa và tắt ban đêm',()=>{
  assert.ok(chapelSun(8)[0]>0 && chapelSun(16)[0]<0);
  assert.ok(chapelSun(8)[2]>chapelSun(8,.12)[2]);
  assert.equal(chapelSun(21)[2],0);
  assert.ok(chapelSun(12)[2]<1e-6);
});
