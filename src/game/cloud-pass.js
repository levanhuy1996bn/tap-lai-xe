import {rectangleFootprint} from '../driving.js';
import {path} from '../exam-layout.js';
import {datPoint} from '../dat-geometry.js';

export const passSeed='deo-may';
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const road=(id,width,points,radius=65)=>({
  ...path(id==='summit'?'trail':'world-road',null,points,{radius}),
  width, scenic:id,
});

// Only index segments in the mountain belt. Both the terrain sampler and the
// vehicle query this index, including when crossing a tile boundary backwards.
export function projection(road){
  const bins=new Map();
  const cell=x=>Math.floor(x/32);
  for(let i=1;i<road.points.length;i++){
    const a=road.points[i-1],b=road.points[i],dx=b.x-a.x,dz=b.z-a.z;
    const segment={a,dx,dz,len:b.at-a.at};
    for(let x=cell(Math.min(a.x,b.x)-65);x<=cell(Math.max(a.x,b.x)+65);x++)
      for(let z=cell(Math.min(a.z,b.z)-65);z<=cell(Math.max(a.z,b.z)+65);z++){
        const key=x*65536+z;
        if(!bins.has(key))bins.set(key,[]);
        bins.get(key).push(segment);
      }
  }
  return (x,z)=>{
    const list=bins.get(cell(x)*65536+cell(z));
    if(!list)return null;
    let best=65**2,at,side;
    for(const {a,dx,dz,len} of list){
      const u=x-a.x,v=z-a.z,t=Math.max(0,Math.min(1,(u*dx+v*dz)/(len*len)));
      const d=(u-t*dx)**2+(v-t*dz)**2;
      if(d<best){best=d;at=a.at+t*len;side=Math.sign(dx*v-dz*u)}
    }
    return at===undefined?null:{at,distance:Math.sqrt(best),side};
  };
}

export function installPass(world){
  const fork=[640,-1050],foot=[200,-1550],hill=[1700,-1550],market=[1900,-1050];
  const summit=road('summit',2.25,[foot,[200,-1650],[310,-1750],[250,-1870],
    [355,-1950],[590,-1930],[640,-2010],[555,-2090],[440,-2120],
    [445,-2220],[660,-2290],[850,-2210],[970,-2310],[1170,-2200],
    [1440,-2230],[1500,-2120],[1270,-2050],[1230,-1950],[1430,-1870],
    [1590,-1900],[1710,-1770],hill],90);
  const roads=[
    road('north',3.5,[[640,-640],fork]),
    road('west',3.5,[fork,[320,-1140],[120,-1370],foot]),
    road('pine',3.5,[foot,[460,-1480],[760,-1520],[990,-1430],[1330,-1510],hill]),
    road('east',3.5,[hill,[1990,-1380],market]),
    road('south',3.5,[market,[1580,-934],[1050,-940],[640,-970]]),
    road('brook',2.75,[fork,[780,-1170],[970,-1140],[1160,-1290],[1420,-1190],[1690,-1250],market]),summit,
  ];
  const brook=roads[5];
  const river=road('water',5,[[510,-1002],[640,-1002],[696,-1010],
    ...Array.from({length:65},(_,i)=>{
      const p=datPoint(brook,105+i*(brook.length-180)/64,18+3*Math.sin(i*.44));
      return [p.x,p.z];
    })],18);
  const water=projection(river);
  const near=projection(summit);
  const bay=(at,f)=>smooth((24-Math.abs(at-f*summit.length))/9);
  const width=at=>2.25+1.25*Math.max(bay(at,.19),bay(at,.39),bay(at,.76))
    +5*smooth((32-Math.abs(at-summit.length/2))/12);
  summit.widthAt=width;
  summit.maxWidth=width(summit.length/2);
  const base=world.heightAt,ground=world.terrainAt;
  const height=(x,z,terrain)=>{
    if(z>=-900||x<0||x>2200)return (terrain?ground:base)(x,z);
    const p=near(x,z);
    const low=base(x,z);
    if(!p){
      const stream=terrain && z>-1400 && water(x,z);
      return stream?low-1.65*smooth((9-stream.distance)/4):low;
    }
    const {at,distance,side}=p;
    const rise=112*Math.sin(Math.PI*at/summit.length)**2;
    const edge=distance-width(at);
    const wall=smooth(rise/12);
    const slope=side>0?wall*Math.min(23,Math.max(0,edge-4)*1.35):-Math.max(0,edge-1)*1.7*wall;
    const y=low+Math.max(0,rise+slope)*smooth((65-distance)/43);
    return terrain?y-wall*Math.max(0,4-distance*.27):y;
  };
  world.heightAt=(x,z)=>height(x,z,false);
  world.terrainAt=(x,z)=>height(x,z,true);
  world.sideRoads.push(...roads);
  world.bounds.top=-2600;
  const sites=[
    ['Cầu Suối',roads[0],362],['Chân đèo',summit,0],
    ['Đỉnh Mây',summit,summit.length/2],['Đồi Thông',summit,summit.length],
    ['Bến Đá',roads[5],roads[5].length/2],['Chợ ven suối',roads[5],roads[5].length],
    ['Trạm nghỉ Đồi Chè',roads[2],800],['Thác Bạc',roads[5],340],
    ['Làng Lúa',roads[2],320],['Bãi tránh Tây',summit,summit.length*.39],
    ['Vườn cam',roads[2],1240],['Bãi tránh Đông',summit,summit.length*.76],
    ['Bãi tránh Chân đèo',summit,summit.length*.19],
  ].map(([label,road,at],i)=>{
    const stop=datPoint(road,at);
    return {...stop,stop,id:'cloud-'+i,label,icon:i===2?'▲':'◆',color:'#287369'};
  });
  world.title='Ngoại thành · Đèo Mây';
  world.detail='Đường đèo, vòng chân đồi và đường ven suối · Mở bản đồ để chọn điểm đến.';
  const obstacles=[];
  function barrier(id,along,offset,length,depth,name){
    const p=sites[id],a=p.angle;
    const x=p.x+along*Math.cos(a)-offset*Math.sin(a),z=p.z+along*Math.sin(a)+offset*Math.cos(a);
    obstacles.push({x,z,name,footprint:rectangleFootprint(x,z,a,length,depth)});
  }
  for(const side of [-1,1])barrier(0,0,side*3.68,21,.28,'lan can cầu');
  for(const id of [5,6,8])for(let i=0;i<(id===6?2:6);i++){
    barrier(id,id===5?-18-i*8:i*8-7,id===5?-10.6:10.6,5.7,7,'nhà ven đường');
  }
  barrier(2,0,-7.65,6,.38,'chòi ngắm cảnh');
  const warning=datPoint(summit,1452,2.6);
  // Flat, paved exits on both sides of the ridge plus the northern approach.
  const stations=[
    [roads[1],roads[1].length-90,'Chân đèo'],
    [roads[3],95,'Đồi Thông'],
    [roads[0],235,'Cầu Suối']
  ].map(([branch,at,name],i)=>({
    ...datPoint(branch,at,branch.width+1.65),width:branch.width,direction:1,
    id:'cloud-fuel-'+i,kind:'energy',label:'Xăng & sạc · '+name,icon:'⚡',color:'#087457',
    stop:datPoint(branch,at)
  }));
  world.pass={summit,roads,near,width,sites,river,water,obstacles,warning,stations};
  world.branchRails=world.branchRails.filter(p=>Math.hypot(p.x-640,p.z+640)>6);
}

export function passStart({summit,roads},vehicle){
  if(vehicle.commercial||vehicle.licence==='C1'){
    const {x,z,angle}=datPoint(roads[0],310,1.5);
    return {x,z,yaw:-angle-Math.PI/2};
  }
  const {x,z,angle}=datPoint(summit,1440);
  return {x,z,yaw:-angle-Math.PI/2};
}

export function passEdge(pass,car){
  const p=pass.near(car.x,car.z);
  if(p&&p.side>0&&Math.abs(p.at-1472)<4&&p.distance>1.9&&p.distance<3)return true;
  return p&&p.at>45&&p.at<pass.summit.length-45&&p.distance>pass.width(p.at)-.4&&p.distance<pass.width(p.at)+1;
}
