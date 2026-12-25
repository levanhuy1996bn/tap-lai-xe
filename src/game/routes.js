export const origin='https://tap-lai-xe.vercel.app';
export const name='Việt Nam Life';
export const pages={
  '':[name,'Trò chơi lái xe 3D trên trình duyệt. Khám phá đường phố, nhận việc, mua xe trên máy tính hoặc điện thoại.'],
  'nghe-nghiep':['Nghề nghiệp','Mở Hành trình của tôi, giao hàng, chở khách, nhận ca cứu thương, cứu hỏa hoặc sửa xe lưu động.'],
  'kham-pha':['Khám phá','Tự chọn xe, vùng và thời tiết. Khám phá công viên, thử sức ba môn thể thao và đua tính giờ.'],
  gara:['Gara','Quản lý bộ sưu tập xe, chọn xe để lái, bảo dưỡng và mua xe bằng tiền trong game.'],
  'xem-xe':['Showroom','Xem các mẫu xe 3D và chọn xe để lái thử trước khi quay về gara.'],
  'huong-dan':['Hướng dẫn','Tìm hiểu cách khởi động xe, điều khiển bằng bàn phím hoặc cảm ứng và bắt đầu chuyến đi đầu tiên.']
};
export function metadata(slug){
  const [label,description]=pages[slug];
  return {title:slug?label+' · '+name:name+' · Game lái xe 3D đường phố Việt Nam',description,url:origin+'/'+slug,
    image:origin+'/og/'+(slug||'sanh')+'.jpg','image:alt':label+' trong game lái xe 3D Việt Nam'};
}
const aliases={sanh:'','chay-dat':'kham-pha'};
const retired=new Set(['truong-lai','ly-thuyet','lai-tu-do','sa-hinh','khao-sat-san','duong-truong','ky-sat-hach','sat-hach','doan-xe','cong-dong']);
export function retiredRoute(path){
  const slug=path.replace(/^[#\/]/,'').split('/')[0].replace(/\.html$/,'');
  return retired.has(slug)||/^[#\/]kham-pha\/ky-nang(?:\/|$)/.test(path);
}
export function resolveRoute({pathname,hash,search}){
  if(retiredRoute(hash)||retiredRoute(pathname)){
    return {route:'',url:'/'+search+(retiredRoute(hash)?'':hash)};
  }
  const [key,...args]=hash.slice(1).split('/');
  const legacy=key&&(Object.hasOwn(aliases,key)||Object.hasOwn(pages,key));
  const slug=Object.hasOwn(aliases,key)?aliases[key]:key;
  let route=legacy?[slug,...args].join('/'):pathname.slice(1).replace(/\/$/,'').replace(/\.html$/,'');
  if(!Object.hasOwn(pages,route.split('/')[0]))return {route:''};
  if(legacy&&(!slug||args.some(part=>!/^[-\w]+$/.test(part))))route=slug;
  return {route,url:legacy?'/'+route+search:null};
}
export function currentRoute(){
  const {route,url}=resolveRoute(location);
  if(url&&url!==location.pathname+location.search+location.hash)history.replaceState(history.state,'',url);
  return route;
}
export function navigateToPage(slug){
  history.pushState(null,'','/'+slug);
  window.dispatchEvent(new Event('vdo-navigation'));
}
export function follow(event){
  const a=event.target.closest?.('a[href^="/"]');
  if(!a||event.defaultPrevented||event.button||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey||
    a.target||a.hasAttribute('download')||a.origin!==location.origin||a.hash||a.search)return;
  const route=a.pathname.slice(1);
  if(!Object.hasOwn(pages,route.split('/')[0]))return;
  event.preventDefault();
  navigateToPage(route);
}
