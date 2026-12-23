import {path} from '../exam-layout.js';
import {datPoint} from '../dat-geometry.js';
import {rectangleFootprint} from '../driving.js';
import {projection} from './cloud-pass.js';
import {datBranchRails,datPavementIndex} from '../dat-streets.js';

export const tunnelZ=-800,west=120,east=840;
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
export const haiVanZone=p=>p.z< -610&&p.z> -1420&&p.x> -90&&p.x<990;
const road=(name,vertices)=>({...path('world-road',null,vertices,{radius:54}),scenic:name,width:4.65});
const marker=(id,label,x,z,icon)=>({id:'hv-'+id,label:'Hải Vân · '+label,x,z,icon,color:'#14675e',stop:{x,z}});
export const refugeX=[330,630];
export function tunnelWalls(){
  const walls=[];
  function add(x,z,w,d){
    walls.push({x,z,name:'Vách hầm Hải Vân',footprint:rectangleFootprint(x,z,0,w,d),w,d});
  }
  for(const side of [-1,1]){
    let start=west;
    for(const x of refugeX){
      const end=x-15;
      add((start+end)/2,tunnelZ+side*5.5,end-start,.5);
      add(x,tunnelZ+side*9.5,30,.5);
      for(const dx of [-15,15])add(x+dx,tunnelZ+side*7.5,.45,4.5);
      start=x+15;
    }
    add((start+east)/2,tunnelZ+side*5.5,east-start,.5);
  }
  return walls;
}
export function tunnelLight(x,z){
  return Math.abs(z-tunnelZ)<10?smooth(Math.min(x-west,east-x)/22):0;
}

export function installHaiVan(world,widthAt){
  const a=[0,tunnelZ],b=[960,tunnelZ];
  const pass=road('hai-van',[a,[0,-916],[115,-988],[63,-1090],[186,-1180],
    [302,-1075],[365,-1160],[595,-1160],[680,-1058],[775,-1190],[903,-1094],
    [842,-987],[960,-912],b]);
  const tunnel=road('hai-van-tunnel',[a,[west,tunnelZ],[480,tunnelZ],[east,tunnelZ],b]);
  tunnel.maxWidth=9.25;
  tunnel.widthAt=at=>refugeX.some(x=>Math.abs(at-x)<15)?tunnel.maxWidth:tunnel.width;
  const roads=[road('hv-west',[[0,-640],a]),road('hv-east',[b,[960,-640]]),pass,tunnel];
  const near=projection(pass);
  const sites=[marker('west','Chân đèo phía tây',0,tunnelZ,'T'),
    marker('summit','Đài ngắm biển',480,-1160,'★'),marker('east','Chân đèo phía đông',960,tunnelZ,'Đ'),
    marker('tunnel','Hầm xuyên núi',480,tunnelZ,'H')];
  world.haiVan={pass,tunnel,sites,walls:tunnelWalls()};
  world.sideRoads.push(...roads);
  world.bounds.top=Math.min(world.bounds.top,-1410);
  world.pavement=datPavementIndex(world,widthAt);
  const base=world.heightAt,terrain=world.terrainAt;
  function height(x,z,ground){
    const h=(ground?terrain:base)(x,z);
    if(z<=-1410||z>=-660||x< -100||x>1040)return h;
    const weight=smooth((z+1410)/90)*smooth((-660-z)/86)*smooth((x+100)/80)*smooth((1040-x)/65);
    const p=near(x,z);
    const sea=-7;
    const ridge=55+9*Math.sin(x/29)+5*Math.sin(x/16+z/25);
    let y=ridge*smooth((-z-810)/70)*smooth((x-56)/95)*smooth((907-x)/90);
    if(z<-1000)y+=(sea-y)*smooth((-z-1000)/130);
    if(p){
      const grade=48*smooth(Math.min(p.at,pass.length-p.at)/(pass.length*.43));
      const edge=x>452&&x<508&&z< -1160?18:8;
      y=grade+(y-grade)*smooth((p.distance-edge)/(65-edge));
    }
    if(Math.abs(z-tunnelZ)<10)y=0;
    // Fade out the pass before the western runway threshold and its lights.
    const shoulder=smooth((x-965)/28)*smooth((90-Math.abs(z+867))/40);
    return h+(y-h)*weight*(1-shoulder);
  }
  world.heightAt=(x,z)=>height(x,z,false);
  world.terrainAt=(x,z)=>height(x,z,true);
  const entrance=o=>Math.min(Math.abs(o.x),Math.abs(o.x-960))<7&&Math.abs(o.z+640)<17;
  world.objects=world.objects.filter(o=>!entrance(o)&&!(o.z< -650&&o.x>-45&&o.x<983));
  const rails=datBranchRails({sideRoads:roads},widthAt,world.pavement);
  world.branchRails=world.branchRails.filter(o=>!entrance(o)).concat(rails.filter(o=>
    !(Math.abs(o.z-tunnelZ)<8&&o.x>west-6&&o.x<east+6)&&
    !(o.x>456&&o.x<504&&o.z< -1160)));
  // Level coastal lay-by. Keep the opening to the road unobstructed.
  for(const [x,z,w,d] of [[480,-1175,48,.3],[456,-1170,.3,10],[504,-1170,.3,10]]){
    world.haiVan.walls.push({x,z,w,d,deck:true,name:'Lan can đài ngắm biển',footprint:rectangleFootprint(x,z,0,w,d)});
  }
}
