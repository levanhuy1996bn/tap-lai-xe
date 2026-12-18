export const origin='https://tap-lai-xe.vercel.app';
export const name='Thế Giới Tài Xế';
export const showSchool=false;
export const isListed=key=>showSchool||!['truong-lai','ly-thuyet','lai-tu-do'].includes(key);
export const pages={
  '':[name,'Trò chơi lái xe 3D trên trình duyệt. Khám phá đường phố, nhận việc, mua xe và đi cùng bạn bè trên máy tính hoặc điện thoại.'],
  'nghe-nghiep':['Nghề nghiệp','Mở Hành trình của tôi, giao hàng, chở khách, nhận ca cứu thương, cứu hỏa hoặc sửa xe lưu động.'],
  'kham-pha':['Khám phá','Chọn Chơi một mình, Thế giới trực tuyến hoặc Chơi cùng bạn bè. Khám phá công viên, thử sức ba môn thể thao và đua tính giờ.'],
  'doan-xe':['Chơi cùng bạn bè','Trong Khám phá, tạo phòng hoặc dán lời mời để lập đoàn tối đa bốn tài xế, phượt và giao hàng nhóm.'],
  'truong-lai':['Trường lái','Bắt đầu với lý thuyết hạng B và thực hành trên sân sa hình.'],
  'ly-thuyet':['Ôn lý thuyết hạng B','Ôn từng câu hỏi, làm đề thi thử hạng B và xem lại các câu trả lời sau khi nộp bài.'],
  'lai-tu-do':['Sân tập sa hình','Chọn xe để tập đánh lái, lùi xe và làm quen với sân sa hình B và C1 trong môi trường 3D.'],
  gara:['Gara','Quản lý bộ sưu tập xe, chọn xe để lái, bảo dưỡng và mua xe bằng tiền trong game.'],
  'xem-xe':['Showroom','Xem các mẫu xe 3D và chọn xe để lái thử trước khi quay về gara.'],
  'cong-dong':['Cộng đồng','Theo dõi bảng xếp hạng và cùng bạn bè hoàn thành mục tiêu quãng đường khi đi cùng đoàn.'],
  'huong-dan':['Hướng dẫn','Tìm hiểu cách khởi động xe, điều khiển bằng bàn phím hoặc cảm ứng và bắt đầu chuyến đi đầu tiên.']
};
export function metadata(slug){
  const [label,description]=pages[slug];
  return {title:slug?label+' · '+name:name+' · Game lái xe 3D đường phố Việt Nam',description,url:origin+'/'+slug,
    image:origin+'/og/'+(slug||'sanh')+'.jpg','image:alt':label+' trong game lái xe 3D Việt Nam'};
}
const aliases={sanh:'','sa-hinh':'lai-tu-do','khao-sat-san':'lai-tu-do','duong-truong':'kham-pha','chay-dat':'kham-pha'};
export function resolveRoute({pathname,hash,search}){
  const [key,...args]=hash.slice(1).split('/');
  const legacy=key&&(Object.hasOwn(aliases,key)||Object.hasOwn(pages,key));
  const slug=Object.hasOwn(aliases,key)?aliases[key]:key;
  let route=legacy?[slug,...args].join('/'):pathname.slice(1).replace(/\/$/,'').replace(/\.html$/,'');
  if(!Object.hasOwn(pages,route.split('/')[0]))return {route:''};
  if(route==='kham-pha/ky-nang')return {route:'truong-lai',url:'/truong-lai'+search};
  if(route==='doan-xe'&&hash.startsWith('#room/'))route+='/' + hash.slice(6);
  // Keep invitation credentials in the fragment, outside HTTP logs.
  const room=route.startsWith('doan-xe/')&&!route.startsWith('doan-xe/the-gioi/');
  if(room)return {route,url:'/doan-xe'+search+'#room/'+route.slice(8)};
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
