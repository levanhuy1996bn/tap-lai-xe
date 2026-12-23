import {communityJobs,communityOrder} from './community-jobs.js';
import {fieldJobs,fieldOrder} from './field-jobs.js';
export const trades=[
  ['Thu ngân','Siêu thị Hoa Nắng','Bán lẻ'],
  ['Bán hàng','Cửa hàng Hoa Nắng','Bán lẻ'],
  ['Nhân viên kho','Kho Hoa Nắng','Kho vận'],
  ['Đầu bếp','Bếp Phố','Ẩm thực'],
  ['Thợ bánh','Lò Bánh Mai','Ẩm thực'],
  ['Chủ quán','Quán Cơm Việt','Quản lý'],
  ...fieldJobs,...communityJobs
];
export const tradeName=v=>trades[v-2]?.[0]??'Pha chế';
export const deliveryPlaces=['Showroom','Khu nhà trọ'];
const cash=n=>n+'.000 ₫';
const scan=(name,code,other)=>['Quét '+name,code,other,'Mã lỗi'];
function retail(v,b,step){
  const product=b?'Sữa':'Trà',code=b?'S12':'T18',price=b?12:18;
  const total=price+15;
  if(v===2)return {
    name:'Giỏ hàng · 2 món',
    detail:product+' '+code+' · '+cash(price)+' + Bánh B15 · 15.000 ₫. Khách đưa 50.000 ₫.',
    tasks:[scan(product,code,'B15'),scan('Bánh','B15',code),
      ['Tổng hóa đơn',cash(total),cash(price),cash(total+5)],
      ['Ghi nhận tiền khách đưa','50.000 ₫','20.000 ₫','100.000 ₫'],
      ['Trả tiền thừa',cash(50-total),cash(total),cash(45-total)],
      ['Hoàn tất giao dịch','In hóa đơn','Quét lại bánh','Hủy giỏ']]
  };
  if(v===3)return {
    name:'Đổi trả · '+product+' '+code,
    detail:b?'Có hóa đơn, hàng lỗi. Khách cần đổi cùng mã.':'Có hóa đơn, còn niêm phong. Khách muốn hoàn 18.000 ₫.',
    tasks:[['Kiểm tra chứng từ','Đối chiếu hóa đơn','Bỏ qua','Từ chối ngay'],
      scan(product,code,'B15'),
      ['Phân loại hàng',b?'Hàng lỗi':'Còn nguyên','Hết hạn',b?'Còn nguyên':'Hàng lỗi'],
      ['Xử lý yêu cầu',b?'Đổi cùng mã':'Hoàn tiền','Bán thêm',b?'Hoàn tiền':'Đổi cùng mã'],
      b?['Giao hàng thay thế','Sữa S12','Bánh B15','Trà T18']:['Hoàn cho khách','18.000 ₫','12.000 ₫','15.000 ₫'],
      ['Cập nhật tồn kho',b?'Cách ly hàng lỗi':'Nhập lại kệ','Bỏ phiếu',b?'Nhập lại kệ':'Cách ly hàng lỗi']]
  };
  const shelf=b?5:3,stock=b?16:14,need=10-shelf;
  return {
    name:'Kệ '+code+' · '+product,
    detail:'Kho có 2 thùng × '+stock/2+' hộp. Kệ cần 10 hộp, hiện có '+(step>=4?10:shelf)+'.',
    tasks:[scan(product,code,'B15'),['Kiểm đếm trong kho',stock,stock/2,stock+2],
      ['Cần thêm bao nhiêu hộp?',need,10,shelf+1],
      ['Chọn kệ để bổ sung','Kệ '+code,'Kệ B15','Kệ X22'],
      ['Tồn kho sau khi xuất '+need+' hộp',stock-need,stock,stock+need],
      ['Chốt phiếu','Ghi nhận xuất kho','Ghi nhận nhập kho','Hủy phiếu']]
  };
}

export const recipes=[
  ['Cơm gà','Gạo','Gà','Nấu cơm','Áp chảo gà'],
  ['Mì bò','Mì','Bò','Trụng mì','Xào bò'],
  ['Bánh mì','Bột mì','Men','Ủ bột','Nướng 200°C'],
  ['Bánh bông lan','Bột mì','Trứng','Đánh bông','Nướng 160°C']
];
function kitchen(s,b){
  const baking=s.venue===6,owner=s.venue===7;
  const [name,base,extra,prep,heat]=recipes[(baking?2:0)+b];
  const qty=b+1,need=qty*2,place=deliveryPlaces[b];
  const table=b?'Bàn 4':'Bàn 2';
  const tasks=owner?[
    ['Ưu tiên đơn sắp đến hạn',place,b?'Showroom':'Khu nhà trọ','Đơn mới'],
    ['Dự trù nguyên liệu',need,need+1,need+2],
    ['Chọn cách chế biến',heat,'Luộc rau','Hấp cá'],
    ['Đóng gói',qty+' suất',qty+1+' suất',qty+2+' suất'],
    ['Chọn địa chỉ',place,'Kho công nghiệp','Cảng biển'],
    ['Đặt đơn giao hàng','Gọi người giao · '+place,'Khách tự lấy','Phục vụ tại bàn']
  ]:[
    ['Chọn nguyên liệu chính',base,'Bột gạo','Khoai'],
    ['Lấy đủ định lượng',need,need+1,need+2],
    ['Chọn nguyên liệu phụ',extra,'Bơ','Cá'],
    ['Chuẩn bị',prep,'Vo viên','Ướp muối'],
    ['Hoàn thiện',heat,'Hấp 10 phút','Chiên ngập dầu'],
    ['Phục vụ đúng bàn',table,'Bàn 1','Bàn 3']
  ];
  // Each order uses two measures per portion from a twelve-measure shift allocation.
  const used=Array.from({length:s.done},(_,i)=>2+2*((s.seed+i)%2)).reduce((a,n)=>a+n,0);
  // Four measures start on the prep counter. Only transfer the shortfall.
  const available=Math.max(0,4-used);
  const shortage=Math.max(0,need-available);
  if(shortage){
    const move=n=>'Lấy '+n+' phần từ kho';
    tasks[0]=['Bổ sung vừa đủ cho đơn',move(shortage),move(shortage+1),move(shortage-1)];
  }
  const counter=available+(s.step>0?shortage:0)-(s.step>=2?need:0);
  const left=12-used-(s.step>=2?need:0);
  return {name:qty+' × '+name+' · '+(owner?place:table),
    detail:base+' + '+extra+' · 2 phần nguyên liệu/suất · '+prep+' → '+heat,
    stock:left,counter,tasks};
}

export function tradeOrder(s){
  const b=(s.seed+s.done)%2;
  const {tasks,...order}=s.venue>=16?communityOrder(s,b):s.venue>=8?fieldOrder(s.venue,b):s.venue<5?retail(s.venue,b,s.step):kitchen(s,b);
  if(s.step===6)return order;
  const [prompt,...choices]=tasks[s.step];
  // Use the same permutation as the locked RPC in 085 and 086.
  const offset=s.venue>=8?s.step*(1+s.venue%2)+Math.floor(s.step/3):Math.floor(s.step/2)+s.step;
  const answer=(s.seed+s.venue+s.done+offset)%3;
  const options=choices.map(String);
  options.splice(answer,0,options.shift());
  return {...order,prompt,options,answer};
}
