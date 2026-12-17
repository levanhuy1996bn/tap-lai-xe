import {CylinderGeometry,SphereGeometry} from 'three';
// Unit shapes shared across all actors. Pose, colour and dimensions remain per instance.
export const oval=new SphereGeometry(1,12,8);
export const limb=new CylinderGeometry(.82,1,1,8);
export const tyre=new CylinderGeometry(1,1,1,24);
export const hub=new CylinderGeometry(.69,.69,1,14);
