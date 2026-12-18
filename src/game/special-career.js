// Price in millions of game đồng, XP gate, empty mass (kg), centre height
// (m), engine family and eligible contracts. Mirrored in migration 063.
const rows=[
  ['ambulance',88,1800,3150,1.06,'van','ambulance'],
  ['fire',186,3100,10100,1.48,'heavy','fire'],
  ['ladder',238,3600,14300,1.82,'heavy','fire lighting'],
  ['tow',96,2000,4200,1.08,'truck','assist mechanic'],
  ['flatbed',124,2500,5100,1.02,'truck','assist mechanic material'],
  ['tractor',48,1300,3650,1.16,'farm','rice citrus farm'],
  ['harvest',152,2800,7200,1.44,'farm','rice'],
  ['farm',27,1000,1740,.87,'farm','farm citrus sand gravel'],
  ['digger',195,3200,12100,1.38,'plant','tipper'],
  ['roller',119,2300,8900,.95,'plant','tipper'],
  ['mixer',178,3000,10900,1.62,'heavy','mixer'],
  ['refuse',144,2600,9250,1.44,'heavy','refuse waste'],
  ['sweeper',73,1700,3450,1.02,'plant','sweep'],
  ['spray',111,2200,5610,1.32,'truck','sweep fire'],
  ['reefer',134,2500,4640,1.39,'truck','food farm aircargo parcel'],
  ['tanker',166,2900,8700,1.54,'heavy','sweep'],
  ['prime',212,3400,8050,1.28,'heavy','container'],
  ['citybus',148,2700,9500,1.31,'bus','bus shuttle transfer school airbus'],
  ['limo',155,2800,2960,.97,'van','vip tour intercity charter airpickup transfer'],
  ['taxi',42,1400,1250,.55,'electric','taxi school tour airpickup'],
  ['baggage',52,1500,2450,.86,'plant','baggage'],
  ['stairs',125,2400,5300,1.61,'truck','airbus'],
  ['van',57,1600,2240,.87,'van','food tea parcel express farm aircargo'],
  ['courier',8,800,198,.66,'bike','paper bread food tea parcel express'],
];
export const specialistCatalog=new Map(rows.map(([key,price,xp,mass,cg,sound,work])=>[
  'pro-'+key,{price:price*1e6,xp,mass,cg,sound,jobs:work.split(' ')}
]));
export const specialistFor=id=>specialistCatalog.get(id);
export const isCareerBike=id=>id.startsWith('dat-')||id==='pro-courier';
export const isElectric=id=>['vf3','dat-ebike','pro-taxi'].includes(id);

export function extendMarket(shop,models){
  for(const model of models){
    const spec=specialistFor(model.id);
    shop.prices[model.id]=spec.price;
    shop.unlockXP[model.id]=spec.xp;
    shop.fleet.push(model);
  }
}

// Limit the handling penalty on lightweight equipment carrying bulk goods.
export function payloadRatio(car){
  const spec=specialistFor(car.vehicle?.id);
  if(!spec||!car.freight||car.semi&&!car.semi.attached)return 0;
  return Math.min(.85,car.freight.kg/spec.mass);
}
