function vehicle(spec) {
  const { wheelbase, halfWidth, front, rear, tireOffset } = spec;
  const tires = [-wheelbase, 0, ...(spec.extraAxles ?? [])]
    .flatMap(z => [-tireOffset, tireOffset].map(x => ({ x, z, front: z === -wheelbase })));
  return {
    ...spec, body: { halfWidth, front, rear }, tires, rightTires: tires.filter(tire => tire.x > 0),
    steerLimit: spec.steerDegrees * Math.PI / 180,
  };
}

const BMW = vehicle({
  id: 'bmw-330i', label: 'BMW 330i M Sport', design: 'bmw', paint: '#e5e8eb', roof: '#dfe4e8', acceleration: 2.95,
  wheelbase: 2.85, halfWidth: .913, front: -3.67, rear: 1.04, tireOffset: .79, wheelRadius: .337, steerDegrees: 37,
  eye: [-.39, 1.38, -1.33], mirror: { height: 1.13, z: -1.98, rearHeight: 1.49, rearZ: .51 },
  cabinView: { eye: [-.22, 1.50, -.75], target: [-.10, 1.00, -2.42] },
});
const MERCEDES = vehicle({
  id: 'mercedes-glc', label: 'Mercedes-Benz GLC 300 4MATIC', design: 'glc', paint: '#a4b2bd', roof: '#495864', acceleration: 2.85,
  wheelbase: 2.89, halfWidth: .945, front: -3.72, rear: 1.00, tireOffset: .818, wheelRadius: .37, steerDegrees: 37,
  eye: [-.40, 1.55, -1.36], mirror: { height: 1.29, z: -2.04, rearHeight: 1.65, rearZ: .54 },
  cabinView: { eye: [-.20, 1.64, -.73], target: [-.06, 1.12, -2.47] },
});
const ISUZU = vehicle({
  id: 'isuzu-nqr', label: 'Isuzu NQR 550', design: 'isuzu', paint: '#e2e6e7', commercial: true,
  acceleration:1.62, steerDegrees:38, eye:[-.49,2.38,-4.14],
  wheelbase: 4.475, halfWidth: 1.075, front: -5.57, rear: 2.32, tireOffset: .92, wheelRadius: .405,
  mirror: { height: 2.19, z: -5.04 },
  cabinView: { eye: [-.17, 2.60, -3.79], target: [-.08, 1.94, -5.11] },
});
const VOLVO = vehicle({
  id: 'volvo-fh-container', label: 'Volvo FH 460 · Container 40 ft', design: 'volvo', paint: '#a7422f', commercial: true,
  acceleration: 1.25, steerDegrees: 32, eye: [-.52, 3.12, -3.75],
  wheelbase: 3.80, halfWidth: 1.275, front: -5.13, rear: 11.40, tireOffset: 1.06, wheelRadius: .51,
  extraAxles: [1.37, 7.62, 8.92, 10.22], mirror: { height: 2.86, z: -4.43 },
  cabinView: { eye: [-.20, 3.29, -2.62], target: [-.07, 2.51, -4.48] },
});

const VF5 = vehicle({
  id: 'vf5', label: 'VinFast VF 5 · Xanh SM', design: 'vf5', paint: '#29aeb4', roof: '#202e36', acceleration: 3.05, motor: 'electric',
  wheelbase: 2.513, halfWidth: .860, front: -3.24, rear: .726, tireOffset: .74, wheelRadius: .315, steerDegrees: 39,
  eye: [-.36, 1.46, -1.25], mirror: { height: 1.14, z: -1.71, rearHeight: 1.57, rearZ: .42 },
  cabinView: { eye: [-.17, 1.57, -.72], target: [.08, .99, -2.14] },
});

const VF3 = vehicle({
  id: 'vf3', label: 'VinFast VF 3', design: 'vf3', paint: '#efb630', roof: '#e4e5e1', acceleration: 2.6, motor: 'electric',
  wheelbase: 2.075, halfWidth: .840, front: -2.626, rear: .564, tireOffset: .696, wheelRadius: .310, steerDegrees: 37,
  eye: [-.335, 1.49, -.99], mirror: { height: 1.19, z: -1.55, rearHeight: 1.59, rearZ: .34 },
  cabinView: { eye: [-.10, 1.60, -.53], target: [-.02, 1.06, -1.96] },
});

const INITIAL_VEHICLES = [
  vehicle({
    id: 'xforce', label: 'Mitsubishi Xforce Ultimate', paint: '#171b22', roof: '#12151a', acceleration: 2.65,
    wheelbase: 2.65, halfWidth: 0.905, front: -3.49, rear: 0.9, tireOffset: 0.78, wheelRadius: 0.34, steerDegrees: 38,
    eye: [-0.40, 1.515, -1.18], mirror: { height: 1.25, z: -1.83, rearHeight: 1.65, rearZ: 0.50 },
    cabinView: { eye: [-.17, 1.61, -.72], target: [-.06, 1.058, -1.77] },
  }),
  vehicle({
    id: 'sedan', retired: true, label: 'Sedan bạc', paint: '#a9bbb9', roof: '#a9bbb9', acceleration: 2.65,
    wheelbase: 2.65, halfWidth: 0.9, front: -3.48, rear: 1.05, tireOffset: 0.78, wheelRadius: 0.31, steerDegrees: 38,
    eye: [-0.37, 1.345, -1.29], mirror: { height: 1.04, z: -1.83, rearHeight: 1.48, rearZ: 0.55 },
  }),
  vehicle({
    id: 'hatchback', retired: true, label: 'Hatchback đỏ', paint: '#a84037', roof: '#96372f', acceleration: 2.85,
    wheelbase: 2.5, halfWidth: 0.87, front: -3.28, rear: 0.76, tireOffset: 0.755, wheelRadius: 0.30, steerDegrees: 39,
    eye: [-0.35, 1.43, -1.27], mirror: { height: 1.12, z: -1.74, rearHeight: 1.54, rearZ: 0.39 },
  }),
  VF5,
  vehicle({
    id: 'manual', label: 'Sedan xanh đậm', transmission: 'manual', paint: '#465d83', roof: '#465d83', acceleration: 2.7,
    wheelbase: 2.65, halfWidth: 0.9, front: -3.48, rear: 1.05, tireOffset: 0.78, wheelRadius: 0.31, steerDegrees: 38,
    eye: [-0.37, 1.345, -1.29], mirror: { height: 1.04, z: -1.83, rearHeight: 1.48, rearZ: 0.55 },
    cabinView: { eye: [-.14, 1.50, -.63], target: [.06, .93, -2.10] },
  }),
  vehicle({
    id: 'truck-c1', label: 'Xe tải C1', licence: 'C1', transmission: 'manual', paint: '#ddd8c7', roof: '#d8d5c7', acceleration: 1.96,
    wheelbase: 3.35, halfWidth: 1.025, front: -4.35, rear: 1.57, tireOffset: 0.875, wheelRadius: 0.42, steerDegrees: 41,
    eye: [-0.43, 2.29, -3.12], mirror: { height: 1.96, z: -3.75, rearHeight: 2.75, rearZ: 1.53 },
    cabinView: { eye: [-.14, 2.44, -2.64], target: [.02, 1.71, -3.79] },
  }),
];

export const VEHICLES = [...INITIAL_VEHICLES, BMW, MERCEDES, VF3];
export const SELECTABLE_VEHICLES = VEHICLES.filter(vehicle => !vehicle.retired);
// Existing DAT rows use the server's electric identifier.
export const DAT_REGISTERED_VEHICLES = VEHICLES.filter(vehicle => vehicle.licence !== 'C1')
  .map(vehicle => vehicle === VF5 ? { ...vehicle, id: 'electric' } : vehicle);
export const DAT_TRAINING_VEHICLES = DAT_REGISTERED_VEHICLES.filter(vehicle => !vehicle.retired);
export const DAT_EXPLORATION_VEHICLES = [...DAT_TRAINING_VEHICLES, INITIAL_VEHICLES.find(model => model.licence === 'C1'), VOLVO];
export const DEFAULT_VEHICLE = VEHICLES[0];
export const FLEET_GALLERY = [DEFAULT_VEHICLE, BMW, MERCEDES, VF5, VF3, ISUZU, VOLVO];
export const SEDAN_VEHICLE = VEHICLES.find(model => model.id === 'sedan');

// Same body and axle envelope as the corresponding traffic vehicle.
function workVehicle(id,label,width,nose,rear,wheelbase,wheelRadius,paint,acceleration,eyeHeight){
  const dz=4.35-nose,dy=eyeHeight-2.29;
  return vehicle({id,label,commercial:true,transitId:'dat-'+id,transmission:'automatic',
    paint,roof:'#faf3de',acceleration,front:-nose,rear,halfWidth:width/2,
    wheelbase,wheelRadius,tireOffset:width/2-.135*wheelRadius,steerDegrees:id==='coach'?45:41,
    eye:[-.43,eyeHeight,dz-3.12],mirror:{height:1.96+dy,z:dz-3.75,rearHeight:eyeHeight+.35,rearZ:rear-.05},
    cabinView:{eye:[-.14,2.44+dy,dz-2.64],target:[.02,1.71+dy,dz-3.79]}});
}
export const WORK_VEHICLES=[
  workVehicle('minibus','Xe trung chuyển',1.98,4.57,1.38,3.53,.36,'#e9e6d9',2.18,1.92),
  workVehicle('tipper','Xe ben',2.26,4.86,1.52,3.62,.48,'#db6625',1.72,2.17),
  workVehicle('coach','Xe khách đường dài',2.42,7.12,2.46,5.24,.49,'#234c82',1.62,2.39)
];

// Special vehicles are loaned in Exploration and sold in Career. Keep licence and
// traffic catalogues independent: their IDs also exist in server-side saves.
const machineSpeeds={tractor:36,harvest:24,roller:14,digger:12,baggage:35,stairs:32,sweeper:45,farm:48};
const mobileTools=new Set(['mixer','spray','sweeper','roller','harvest']);
function specialist(kind,label,paint,width,nose,rear,base,radius,eye,acceleration,action,extraAxles=[]){
  const spec=workVehicle('pro-'+kind,label,width,nose,rear,base,radius,paint,acceleration,eye);
  return vehicle({...spec,transitId:undefined,special:kind,action,mobileTool:mobileTools.has(kind),topSpeed:machineSpeeds[kind],extraAxles,tireOffset:width/2-.24*radius});
}
export const SPECIAL_VEHICLES=[
  specialist('ambulance','Xe cứu thương','#f8faf2',2,4.03,1.36,3.18,.36,1.76,2.48,'Cửa hậu'),
  specialist('fire','Xe chữa cháy','#d32829',2.32,5.02,1.73,3.88,.48,2.25,1.76,'Vòi phun'),
  specialist('ladder','Xe thang cứu hỏa','#e13a31',2.42,5.54,2.1,4.32,.5,2.36,1.55,'Nâng thang',[1.1]),
  specialist('tow','Xe kéo cứu hộ','#ffaa21',2.16,4.56,1.75,3.52,.44,2.06,1.95,'Cần kéo'),
  specialist('flatbed','Cứu hộ sàn trượt','#f58c22',2.34,5.48,2.25,4.32,.46,2.22,1.72,'Hạ sàn'),
  specialist('tractor','Máy kéo','#408749',2.08,3.42,1.03,2.42,.67,2.21,1.38,'Nâng cày'),
  specialist('harvest','Máy gặt','#d94a2f',2.94,4.59,1.53,2.69,.61,2.48,1.18,'Guồng gặt'),
  specialist('farm','Xe công nông','#288681',1.86,3.86,1.16,2.87,.42,1.78,1.54,'Nâng thùng'),
  specialist('digger','Máy xúc','#efaa17',2.5,4.67,1.54,2.46,.49,2.04,1.12,'Nâng gầu'),
  specialist('roller','Xe lu','#ffb71c',2.25,3.6,1.13,2.62,.61,2.14,1.02,'Rung lu'),
  specialist('mixer','Xe trộn bê tông','#eb8e24',2.4,5.39,1.96,4.19,.5,2.34,1.55,'Trộn',[1.08]),
  specialist('refuse','Xe ép rác','#268964',2.34,5.08,2.14,3.96,.47,2.22,1.73,'Càng nâng'),
  specialist('sweeper','Xe quét đường','#259a8b',1.91,3.64,1.23,2.74,.38,1.86,1.55,'Chổi quét'),
  specialist('spray','Xe tưới nước','#1886b0',2.2,4.81,1.65,3.75,.44,2.14,1.8,'Tưới nước'),
  specialist('reefer','Xe tải đông lạnh','#3574ae',2.24,5.12,1.94,4.03,.46,2.22,1.83,'Cửa kho'),
  specialist('tanker','Xe bồn','#e45b2b',2.45,5.76,2.02,4.51,.51,2.42,1.55,'Van xả',[1.1]),
  specialist('prime','Đầu kéo','#ac353a',2.45,4.88,1.79,3.67,.51,2.52,1.95,'Mâm kéo',[1.1]),
  {...specialist('citybus','Xe buýt thành phố','#12917b',2.24,5.85,2.1,4.5,.46,2.06,1.88,'Cửa khách'),transitId:'dat-bus'},
  specialist('limo','Limousine','#242c44',2,4.78,1.47,3.77,.38,1.83,2.35,'Cửa trượt'),
  {...VF5,id:'pro-taxi',special:'taxi',action:'Đèn đón khách',mobileTool:true,label:'Taxi điện · VF 5',paint:'#15b6ae'},
  specialist('baggage','Xe kéo hành lý','#edaa21',1.83,3.21,2.88,2.35,.34,1.71,1.63,'Nắp khoang',[2.26]),
  specialist('stairs','Xe thang máy bay','#237eb2',2.23,4.76,1.94,3.68,.43,2.05,1.61,'Nâng thang'),
  specialist('van','Van giao hàng','#517ba1',1.95,4.08,1.32,3.15,.355,1.74,2.32,'Cửa hậu'),
];
// Strada axles are relative to the model centre. Our rear axle is z=0.
export const SPORTS_CARS=[
  ['corsa-6s','Corsa 6S','#308abb',2.54,1.338,2.24,2.274,.842,.352,7850,4.6],
  ['falco-r','Falco R','#e43b20',2.77,1.453,2.305,2.36,.885,.364,8850,5.1],
  ['strale-82','Strale 82','#f4ae23',2.49,1.313,2.215,2.208,.823,.334,7440,4.1]
].map(([id,label,paint,wheelbase,axle,nose,tail,tireOffset,wheelRadius,redline,acceleration],sports)=>
  vehicle({...BMW,id,label,paint,roof:paint,sports,redline,acceleration,wheelbase,
    eye:[-.375,1.19,-axle+.15],
    cabinView:{eye:[-.19,1.355,-axle+.79],target:[-.09,.895,-axle-.95]},
    mirror:{height:.95,z:-axle-.58,rearHeight:1.16,rearZ:tail-axle+.08},
    front:-nose-axle,rear:tail-axle,tireOffset,wheelRadius,halfWidth:tireOffset+.145,steerDegrees:34}));
export const EXPLORATION_MODELS=[...DAT_EXPLORATION_VEHICLES,...SPORTS_CARS,...SPECIAL_VEHICLES];
