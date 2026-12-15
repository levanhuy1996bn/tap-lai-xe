export function firstStep(car,belt,moved,brake){
  if(!belt)return 0;
  if(!car.engineOn)return 1;
  if(car.gear!=='D')return 2;
  if(car.handbrake)return 3;
  if(!moved)return 4;
  return brake&&Math.abs(car.speed)<.05?6:5;
}
export const lessons=[
  ['Thắt dây an toàn','B','Chạm Dây'],
  ['Giữ phanh và nổ máy','Giữ S rồi nhấn I','Giữ Phanh và chạm START'],
  ['Vào số tiến','Giữ S rồi nhấn D','Giữ Phanh, mở cần số và chọn D'],
  ['Hạ phanh tay','Giữ S rồi nhấn F','Giữ Phanh và chạm Hạ'],
  ['Cho xe lăn bánh','Nhả S, nhấn nhẹ W · Lái bằng ← →','Nhả Phanh, chạm nhẹ Ga · Vuốt để lái'],
  ['Dừng xe','Nhả W và giữ S đến khi dừng','Nhả Ga và giữ Phanh đến khi dừng']
];
