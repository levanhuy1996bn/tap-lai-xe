export const stages=['Mặt bằng','Móng','Cột chịu lực','Khung nhà','Hoàn thiện'];
export const digActions=['Xúc đất đá','Quay cần','Trút vào ben'];
export const construction={
  tipper:{title:'Xe ben · San nền',item:'3,6 tấn đất đá',level:250,reward:395000,xp:140},
  mixer:{title:'Xe trộn · Đổ bê tông',item:'3 tấn bê tông',level:300,reward:425000,xp:155}
};
for(const [kind,job] of Object.entries(construction)){
  const dig=kind==='tipper';
  Object.assign(job,{truck:true,start:2,end:3,construction:true,sites:[
    {x:1506.35,z:-19.17,angle:.14,label:dig?'Bãi máy xúc':'Trạm trộn',verb:dig?digActions[2]:'Nạp bê tông'},
    {x:1719.18,z:34.69,angle:0,label:'Công trường Bến Cảng',verb:dig?'Nâng thùng đổ đá':'Xả bê tông'}
  ]});
}
