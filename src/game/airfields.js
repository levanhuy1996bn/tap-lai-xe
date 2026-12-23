// Metres in the game. The island field has its own origin.
export const bacThanh={x:1245,z:-867,length:480,width:36,taxi:-42};
export const haiMinh={x:0,z:0,length:480,width:36,taxi:42};
export const taxiEnds=[-202,202];
export const airportViews=[
  ['Toàn cảnh',[60,260,310],[0,0,43]],
  ['Nhà ga',[-80,24,186],[-42,6,130]],
  ['Tháp điều khiển',[62,42,145],[12,19,125]],
  ['Kho hàng',[165,30,166],[108,6,123]],
  ['Sân đỗ',[40,37,103],[-45,1,78]],
  ['Đường lăn',[-230,25,69],[6,0,39]],
  ['Đầu tây',[-268,11,0],[0,0,0]],
  ['Đầu đông',[268,11,0],[0,0,0]]
];
// At 340 m of ground roll the aircraft lifts off. Reverse time for landing.
export function trialPose(field,distance,dir,landing){
  const offset=(landing?1:-1)*(field.length/2-20-distance);
  return {x:field.x+dir*offset,z:field.z,y:Math.max(0,distance-340)*.32,
    heading:dir===1?0:Math.PI};
}
