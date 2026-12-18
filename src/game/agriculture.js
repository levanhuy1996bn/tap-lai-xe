// Positive supply means rice is abundant. Prices lock at acceptance.
export const supplyAfter=(value,kind)=>Math.max(-3,Math.min(3,value+(kind==='rice'?1:-1)));
export const purchasePrice=(value,kind)=>kind==='rice'?460000-value*20000:440000+value*20000;
const stop=(label,x,z,verb)=>({label,x,z,angle:1.5884,verb});
const market=stop('Chợ nông sản',1608,670,'Bán nông sản');
export const crops={
  rice:{title:'Gặt lúa · Đồng Nam',item:'Lúa vàng',level:200,xp:145,sites:[stop('Ruộng lúa',1614,320,'Chạy máy gặt'),market]},
  citrus:{title:'Thu hoạch cam · Đồng Nam',item:'Cam sành',level:150,xp:135,sites:[stop('Vườn cam',1612,450,'Chạy máy kéo'),market]}
};
for(const [kind,job] of Object.entries(crops))Object.assign(job,{crop:true,truck:true,start:2,end:3,metres:2625,reward:purchasePrice(0,kind)});
export const farmStops=[crops.rice.sites[0],crops.citrus.sites[0],market].map(stop=>({
  id:'farm-'+stop.z,label:stop.label,icon:'✿',color:'#49743b',x:stop.x,z:stop.z,stop
}));
