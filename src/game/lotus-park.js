import {inWildlife,wildlifeBlocks} from './wildlife.js';
import {inResort,resortBlocks} from './resort.js';
import {inAqua,slides} from './aqua.js';
// World metres. The arcade runs south from the gap east of the snow chalets.
export const avenueX=-561;
export const districts=[
  ['Vườn cổ tích','#a33d78','#ffadc5','castle'],
  ['Rừng phiêu lưu','#116855','#91ce64','jungle'],
  ['Vịnh san hô','#10689a','#62ddd7','reef'],
  ['Đỉnh sấm sét','#9e3429','#ff9844','volcano'],
  ['Quảng trường ánh sao','#443781','#bdabff','stars']
].map(([name,color,accent,theme],i)=>({
  name,color,accent,theme,z:424+i*48,
  lots:[-17,17].map(dx=>({x:avenueX+dx,z:424+i*48,w:18,d:24}))
}));
export function inArcade(x,z,margin=0){
  return inWildlife(x,z,margin)||inResort(x,z,margin)||inAqua(x,z,margin)||(z>=383-margin&&z<=400+margin&&Math.abs(x+555)<=9+margin)||
    (z>=400-margin&&z<=640+margin&&Math.abs(x-avenueX)<=31+margin);
}
export function parkFixtures(put){
  wildlifeBlocks(put);
  resortBlocks(put);
  for(const lane of slides)put('Cầu thang trượt nước',lane.x,798.6,2.4,13.4);
  put('Vương miện ánh sao',avenueX,637,6,6);
  for(const {z,lots} of districts){
    for(const side of [-1,1]){
      put('Bồn hoa',avenueX+side*17,z-22,20,1.26);
      put('Trụ cổng',avenueX+side*5,z-20,2,2);
      for(const dz of [-14,14])put('Ghế nghỉ',avenueX+side*6,z+dz,1,3);
      for(let j=-18;j<=18;j+=9)put('Cây cảnh',avenueX+side*29,z+j,1,1);
    }
    for(const lot of lots)put('Sàn trò chơi',lot.x,z+4,13,10);
  }
}
