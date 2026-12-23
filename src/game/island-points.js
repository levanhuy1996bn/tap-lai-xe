// Approximate game pins. Symbols are enlarged for legibility, never maritime boundaries.
const coastal=[
 ['Đảo Trần',107.77,21.23],['Cô Tô',107.77,20.99],['Đảo Cái Bầu',107.43,21.1],
 ['Quan Lạn',107.52,20.92],['Bạch Long Vĩ',107.72,20.13],['Hòn Mê',105.93,19.37],
 ['Hòn Mắt',105.94,18.8],['Hòn La',106.5,17.93],['Cồn Cỏ',107.34,17.16],
 ['Cù Lao Chàm',108.46,15.95],['Lý Sơn',109.12,15.38],['Cù Lao Xanh',109.35,13.62],
 ['Hòn Tre',109.29,12.21],['Bình Ba',109.24,11.82],['Phú Quý',108.94,10.53],
 ['Hòn Hải',109.09,9.97],['Hòn Khoai',104.83,8.43],['Hòn Chuối',104.51,8.95],
 ['Nam Du',104.36,9.68],['Hòn Sơn (Hòn Rái)',104.64,9.81],
 ['Quần đảo Thổ Chu',103.48,9.31],['Quần đảo Hải Tặc',104.33,10.32],
 ['Quần đảo Bà Lụa',104.61,10.16],['An Thới',104.01,9.94]
];
const north=[
 ['Đảo Hoàng Sa',111.61,16.54],['Đảo Tri Tôn',111.2,15.78],['Đảo Bạch Quy',111.78,16.05],
 ['Đảo Phú Lâm',112.34,16.84],['Đảo Linh Côn',112.73,16.67],['Đảo Cây',112.27,16.98],
 ['Đá Bắc',111.5,17.1],['Đảo Quang Ảnh',111.58,16.45],['Đảo Duy Mộng',111.74,16.46],
 ['Đảo Bom Bay',112.5,16.04],['Đảo Hữu Nhật',111.59,16.51]
];
const south=[
 ['Đảo Song Tử Tây',114.33,11.43],['Đảo Sơn Ca',114.48,10.38],['Đảo Nam Yết',114.37,10.18],
 ['Đảo Sinh Tồn',114.33,9.88],['Đảo Trường Sa',111.92,8.64],['Đảo Trường Sa Đông',112.35,8.93],
 ['Đảo Phan Vinh',113.69,8.96],['Đảo An Bang',112.92,7.89],['Đá Tây',112.21,8.86],
 ['Đá Đông',112.59,8.82],['Đá Lát',111.67,8.67],['Đá Chữ Thập',112.89,9.55],
 ['Đá Gạc Ma',114.29,9.71],['Đá Len Đao',114.36,9.76],['Đá Cô Lin',114.25,9.77]
];
export const islandPoints=[coastal,north,south].flatMap((group,index)=>group.map(([name,lon,lat])=>({
 name,group:['Ven bờ','Hoàng Sa','Trường Sa'][index],x:(lon-101)*32,y:(24-lat)*33
})));
