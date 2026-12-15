export const lobbyKey = (id, field) => 'vdo:lobby:'+(id || 'guest')+':'+field;
export function readLobby(id,field) {
  try { return localStorage.getItem(lobbyKey(id,field)); } catch { return null; }
}
export function saveLobby(id,field,value) {
  try { localStorage.setItem(lobbyKey(id,field),value); return true; } catch { return false; }
}
export const dayInVietnam = time => Math.floor((time+7*3600000)/86400000);
export function checkIn(previous,day) {
  if (previous.day>=day) return previous;
  const streak=previous.day===day-1 ? previous.streak+1 : 1;
  return {day,streak,best:Math.max(previous.best??0,streak),total:previous.total+1};
}
export function continuation(profile,saved,last,guest) {
  if (!profile) return ['nghe-nghiep','Mở hồ sơ'];
  if (profile.active) return ['nghe-nghiep/tiep-tuc','Tiếp tục nhiệm vụ'];
  if (saved && last!=='career') return ['kham-pha/tiep-tuc','Tiếp tục khám phá'];
  if (last==='career' || profile.xp || profile.revision) return ['nghe-nghiep/tiep-tuc','Vào thế giới'];
  return ['nghe-nghiep/tiep-tuc',guest?'Chơi ngay với khách':'Bắt đầu hành trình'];
}
export function badges(p,stamp) {
  return [
    ['Lăn bánh', 'Hoàn thành chuyến đầu tiên', !!p?.history?.length || p?.xp>0],
    ['Nhà sưu tập','Sở hữu ít nhất hai xe',p?.owned?.length>=2],
    ['An cư','Mua căn nhà đầu tiên',!!p?.homes?.some(key=>key!=='room')],
    ['Tay lái kỳ cựu','Đạt cấp 5',p?.xp>=400],
    ['Chăm chỉ','Điểm danh 3 ngày liên tiếp',Math.max(stamp.best??0,stamp.streak??0)>=3],
  ];
}
