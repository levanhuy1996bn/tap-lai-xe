export const YARD_GUIDE = {
  'xuat-phat': {
    steps: 'Thắt dây an toàn, giữ phanh chân và nổ máy. Với xe số sàn, đạp hết côn trước khi nổ máy. Bật xi nhan trái để nhận lệnh xuất phát. Vào số tiến, hạ phanh tay rồi nhả phanh chân để đi qua vạch. Tắt xi nhan sau khi qua vạch.',
    faults: 'Trừ 5 điểm nếu thiếu dây an toàn, dùng sai xi nhan hoặc xuất phát chậm quá 20 giây. Xuất phát khi chưa có lệnh hoặc chậm quá 30 giây sẽ bị đình chỉ.',
  },
  'nhuong-nguoi-di-bo': {
    steps: 'Nhả ga sớm. Dừng cản trước trong phạm vi 50 cm trước vạch trắng và chờ tiếng nhận bài rồi đi tiếp.',
    faults: 'Dừng quá xa, dừng quá vạch hoặc bỏ qua vạch dừng đều bị trừ 5 điểm.',
  },
  'ngang-doc': {
    steps: 'Tiến từ từ lên dốc và dừng cản trước cách vạch tối đa 50 cm. Giữ xe đứng yên bằng phanh. Sau tiếng nhận bài, khởi hành và vượt dốc trong 30 giây.',
    faults: 'Dừng non quá 50 cm bị trừ 5 điểm. Bỏ vạch dừng, dừng quá vạch, tụt quá 50 cm hoặc quá thời gian sẽ bị đình chỉ.',
  },
  'vet-banh': {
    steps: 'Căn cả bánh trước và bánh sau bên phải đi đúng vệt. Chạy chậm qua hai góc vuông chữ Z và quan sát bánh sau trong gương khi ôm cua.',
    faults: 'Cán vạch hoặc quá thời gian bị trừ điểm. Bỏ vệt bánh phải sẽ bị đình chỉ.',
  },
  'nga-tu': {
    steps: 'Quan sát đèn trước khi đến vạch trắng. Khi đèn đỏ, dừng sát trước vạch. Qua ngã tư khi đèn cho phép, bật xi nhan ở những lượt rẽ.',
    faults: 'Dừng sai vị trí, sai xi nhan khi rẽ hoặc qua chậm bị trừ điểm.',
  },
  'chu-s': {
    steps: 'Giảm tốc từ đầu làn chữ S. Nhìn về đoạn đường kế tiếp, chỉnh lái đều và quan sát bánh sau ở mỗi điểm đổi hướng.',
    faults: 'Cán vạch hoặc quá thời gian bị trừ điểm. Đi vào sai nhánh có thể bị ghi nhận sai trình tự.',
  },
  'ghep-doc': {
    steps: 'Rẽ vào sân căn của ô được giao. Lùi thẳng xe vào ô và dừng hẳn để nhận bài. Tiến ra bằng chính lối đã vào.',
    faults: 'Cán vạch, ghép lệch hoặc rời bài khi chưa ghép đúng bị ghi lỗi.',
  },
  'duong-sat': {
    steps: 'Giảm tốc trước đường sắt. Dừng cản trước trong phạm vi 50 cm trước vạch trắng, nghe tiếng nhận bài rồi đi qua ray.',
    faults: 'Dừng quá xa, dừng quá vạch hoặc bỏ qua vạch dừng đều bị trừ 5 điểm.',
  },
  'tang-toc': {
    steps: 'Tăng tốc vượt 20 km/h và lên số trong 25 m đầu. Ở nửa sau, giảm xuống dưới 20 km/h và về số thấp.',
    faults: 'Chưa tăng rồi giảm tốc đúng đoạn bị trừ 5 điểm.',
  },
  'ghep-ngang': {
    steps: 'Chạy song song với ô được giao, sau đó lùi vào ô. Căn xe song song với mép đường, cho cả thân xe vào ô và dừng để nhận bài.',
    faults: 'Cán vạch, ghép lệch hoặc rời ô khi chưa ghép đúng bị ghi lỗi.',
  },
  'ket-thuc': {
    steps: 'Bật xi nhan phải trước vạch kết thúc. Cho cả xe qua vạch trắng rồi dừng hẳn và chờ thông báo kết quả.',
    faults: 'Thiếu xi nhan phải bị trừ 5 điểm. Đi hết vùng đích mà chưa dừng sẽ bị đình chỉ.',
  },
};

export function yardGuideSteps(course, profile) {
  const steps = YARD_GUIDE[course.id].steps;
  if (course.id !== 'tang-toc') return steps;
  return steps + (profile.id === 'C1' ? ' Hạng C một dùng số hai và số ba.' : ' Xe số tự động hiển thị D hai rồi D một. Xe số sàn dùng số một và số hai.');
}

export function yardGuideFaults(course, profile) {
  const faults = YARD_GUIDE[course.id].faults;
  if (course.id !== 'nga-tu') return faults;
  return faults + (profile.redLightPenalty ? ' Vượt đèn đỏ bị trừ ' + profile.redLightPenalty + ' điểm.' : ' Vượt đèn đỏ sẽ bị đình chỉ.');
}
