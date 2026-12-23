import {accessJunction,path,locationOnPath} from '../exam-layout.js';
import {rectangleFootprint} from '../driving.js';
import {datPavementIndex} from '../dat-streets.js';

// The existing logistics contract still uses its surveyed seal checkpoint on the main road.
export function installContainerYard(world,widthAt){
  const port=world.places.find(p=>p.id==='vdo3:3:1'&&p.kind==='port');
  if(!port||Math.hypot(port.stop.x-2224,port.stop.z+15)>3||world.containerYard)return;
  const points=[accessJunction(world,2201,-17),[2201,-4]];
  for(let i=0;i<=16;i++){
    const a=i*Math.PI/32;
    points.push([2215-14*Math.cos(a),3+14*Math.sin(a)]);
  }
  points.push([2222,17],accessJunction(world,2245,17));
  const road={...path('dat-branch',null,points),kind:'connector',width:5.4,district:true};
  const yard=world.containerYard={id:'port-yard',icon:'CT',label:'Bãi container · Bến Cảng',color:'#195b6a',
    x:2222,z:17,stop:{x:2222,z:17},road};
  world.sideRoads.push(road);
  world.pavement=datPavementIndex(world,widthAt);
  world.branchRails=world.branchRails.filter(o=>locationOnPath(road,o).distance>7);
  world.district?.push(yard);
  for(const x of [2215.5,2228.5])for(const z of [8,26]){
    world.objects.push({kind:'district',name:'Container',x,z,angle:0,footprint:rectangleFootprint(x,z,0,12,2.5)});
  }
}
