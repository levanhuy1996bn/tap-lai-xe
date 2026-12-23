// Fixed coordinates on the vdo3 career map. Each spur leaves a north/south
// connector and ends 24 m past the gate so cars have room to turn.
export const parishPlan=[
  ['anh-sao','Ánh Sao',0,120,440,'anh-sao'],
  ['an-binh','An Bình',1,760,-220,'an-binh'],
  ['thien-an','Thiên Ân',1,1160,880,'thien-an'],
  ['duc-ba','Đức Bà',3,2440,-220,'anh-sao'],
  ['thanh-giuse','Thánh Giuse',3,2040,520,'an-binh'],
  ['fatima','Fatima',0,520,1040,'thien-an'],
  ['la-vang','La Vang',2,1800,960,'an-binh'],
  ['man-coi','Mân Côi',4,2680,940,'thien-an'],
  ['thanh-phero','Thánh Phêrô',4,3080,-220,'an-binh'],
  ['kito-vua','Chúa Kitô Vua',5,3320,980,'anh-sao'],
  ['nam-dinh','Lớn Nam Định',0,520,400,'anh-sao']
].map(([id,name,sector,x,roadZ,style])=>({
  id,name,x,roadZ,style,connector:'access/'+sector+'/'+(roadZ<0?-2:4),
  lot:{left:x-85,right:x+85,top:roadZ-137,bottom:roadZ-7}
}));

const styles=new Map(parishPlan.map(p=>[p.id,p.style]));
export const parishStyle=id=>styles.get(id)??id;
