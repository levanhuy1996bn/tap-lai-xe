import {onSenWalk} from './sen-walks.js';
import {homeLift} from './walk-home.js';
import {bankHeight} from '../sen-ground.js';
import {nearbyHouse,houseHeight} from './parish-houses.js';
import {onPavement,pavementLift} from './road-joins.js';

// Keep a short local list for both soles and their toe/heel probes.
export function soleGround(route){
  const point={},near=[];
  let lastX=-Infinity,lastZ=0;
  return (x,z,person)=>{
    if(Math.abs(x-lastX)>1||Math.abs(z-lastZ)>1){
      near.length=0;
      for(const k of route.kerbs)if(Math.abs(k.x-x)<5&&Math.abs(k.z-z)<5)near.push(k);
      lastX=x;lastZ=z;
    }
    point.x=x;point.z=z;point.upperHouse=person?.upperHouse;
    const house=nearbyHouse(route,point);
    let lift=route.district&&onSenWalk(x,z) ? .14 : .026;
    for(const k of near)if(onPavement(k,point)){lift=pavementLift(k,point)-.009;break}
    if(person?.lotLift)return route.heightAt(x,z)+.026+person.lotLift;
    if(person?.climbHome||person?.homeFloor)return route.heightAt(x,z)+.08+homeLift(person);
    const y=route.heightAt(x,z)+(house?houseHeight(house,point):0)+lift;
    return route.district?Math.max(y,bankHeight(x,z)??-Infinity):y;
  };
}

export function fitSole(foot,facing,ground,person,y,stature){
  const s=.09*Math.sin(facing),c=.09*Math.cos(facing);
  const toe=ground(foot.x-s,foot.z-c,person),heel=ground(foot.x+s,foot.z+c,person);
  const step=Math.abs(toe-heel)>.065;
  const support=step?Math.max(toe,heel):(toe+heel)*.5;
  foot.pitch=step?0:Math.atan2(toe-heel,.18);
  foot.height=Math.max(-.21,Math.min(.21,(support-y)/stature));
}
