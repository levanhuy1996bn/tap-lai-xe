import { DEFAULT_VEHICLE } from './vehicles.js';

export const WHEELBASE = DEFAULT_VEHICLE.wheelbase;
export const STEER_LIMIT = DEFAULT_VEHICLE.steerLimit;
export const LINE_WIDTH = 0.12;
export const RIGHT_WHEEL_OFFSET = DEFAULT_VEHICLE.tireOffset;

const east = -Math.PI / 2;
const parkingStart = { x: 0.55, z: -5.1, yaw: east };
const radius = WHEELBASE / Math.tan(STEER_LIMIT);
const verticalZone = { left: 2.5, right: 5.4, top: 0.8, bottom: 7.35 };
const verticalCenter = (verticalZone.left + verticalZone.right) / 2;
const parallelZone = { left: -0.25, right: 6.45, top: -3.35, bottom: -0.75 };
const parallelCenter = (parallelZone.top + parallelZone.bottom) / 2;
const parallelAngle = Math.acos(1 - (parallelCenter - parkingStart.z) / (2 * radius));
const parallelStart = { x: -1.2, z: parkingStart.z, yaw: east };
const parallelStaging = { x: 1.62 + 2 * radius * Math.sin(parallelAngle), z: parallelStart.z };
const parallelTurn = {
  x: parallelStaging.x - radius * Math.sin(parallelAngle),
  z: parallelStart.z + radius * (1 - Math.cos(parallelAngle)),
};
const trackAxis = -5.1;
const trackCenter = trackAxis + RIGHT_WHEEL_OFFSET;
const trackZone = { left: -2, right: 8, top: trackCenter - 0.30, bottom: trackCenter + 0.30 };
const trackFinish = { left: 9.6, right: 14.1, top: -6.45, bottom: -3.75 };

function verticalLine(id, label, x, { top, bottom }) {
  return { id, label, x, z: (top + bottom) / 2, width: LINE_WIDTH, length: bottom - top };
}

function horizontalLine(id, label, z, { left, right }) {
  return { id, label, x: (left + right) / 2, z, width: right - left, length: LINE_WIDTH };
}

function stopCourse(id, title, description, type) {
  const hill = type === 'hill';
  return {
    id, title, summary: description,
    start: { x: -13.5, z: trackAxis, yaw: east },
    zone: { left: -8, right: hill ? HILL_EXIT : 10, top: -7.1, bottom: -3.2 },
    lines: [],
    stop: { x: 0, judgeFrom: -5.5, lateUntil: 1.6, exit: hill ? HILL_EXIT : 10, type },
    focus: { x: 0.4, z: trackAxis },
    map: { x: -1.8, z: trackAxis, scale: 11.2 },
    sign: { x: -0.35, z: -2.0, yaw: east },
    steps: [
      { title: 'Tiến đến vạch dừng', detail: hill ? 'Giữ ga để lên dốc, giảm ga và phanh khi gần vạch trắng.' : 'Vào D, tiếp cận vạch trắng ở tốc độ thấp.' },
      { title: 'Dừng trong khoảng 50 cm', detail: 'Căn theo cản trước. Dừng xe hẳn ở phía trước vạch.' },
      { title: hill ? 'Khởi hành lên dốc' : 'Đi tiếp sau khi dừng', detail: hill
        ? 'Rời phanh và lên ga ngay. Qua vạch trong 30 giây và tránh tụt dốc quá 50 cm.'
        : 'Sau khi xe đã dừng hẳn, đi qua khu vực giao cắt.' },
      { title: 'Qua vạch ra bài', detail: 'Lái thẳng đến khi đuôi xe đã qua vạch ra.' },
    ],
  };
}

// Heights are in meters relative to the flat yard. These points define both the road mesh and vehicle grade.
export const HILL_PROFILE = [[-9, 0], [6, 1.5], [8, 1.5], [23, 0]];
const HILL_EXIT = HILL_PROFILE.at(-1)[0] + 2;
export const HILL_HALF_WIDTH = 3.7;

export function roadHeight(course, x, z) {
  const scale = course.layoutScale ?? 1;
  if (course.stop?.type !== 'hill' || Math.abs(z - course.start.z) > HILL_HALF_WIDTH * scale) return 0;
  const relative = (x - course.stop.x) / scale;
  for (let i = 1; i < HILL_PROFILE.length; i++) {
    const [start, low] = HILL_PROFILE[i - 1];
    const [end, high] = HILL_PROFILE[i];
    if (relative >= start && relative < end) return low + (high - low) * (relative - start) / (end - start);
  }
  return 0;
}

export const COURSES = {
  'ghep-doc': {
    id: 'ghep-doc',
    title: 'Ghép xe dọc',
    summary: 'Tập lùi vào ô từ ghế lái, quan sát gương và tránh cán vạch.',
    start: parkingStart,
    zone: verticalZone,
    lines: [
      verticalLine('left', 'Vạch trái', verticalZone.left, verticalZone),
      verticalLine('right', 'Vạch phải', verticalZone.right, verticalZone),
      horizontalLine('back', 'Vạch cuối ô', verticalZone.bottom, {
        left: verticalZone.left - LINE_WIDTH / 2,
        right: verticalZone.right + LINE_WIDTH / 2,
      }),
    ],
    staging: { x: verticalCenter + radius, z: parkingStart.z },
    parkYaw: 0,
    focus: { x: verticalCenter, z: 1.15 },
    map: { x: 3.55, z: 0.15, scale: 14.8 },
    sign: { x: verticalCenter, z: 8.2, yaw: Math.PI },
    steps: [
      { title: 'Tiến đến điểm căn', detail: 'Vào D và đi thẳng. Dừng khi trục bánh sau ngang mốc vàng trên sơ đồ.' },
      { title: 'Lùi và đánh lái phải', detail: 'Giữ phanh, về R và đánh hết lái phải. Thả phanh để lùi chậm.' },
      { title: 'Trả lái, lùi thẳng', detail: 'Khi xe song song với hai vạch, thả phím đánh lái. Nhìn gương khi lùi vào ô.' },
      { title: 'Dừng xe và về P', detail: 'Khi cả xe đã vào trong ô, giữ phanh rồi về P để hoàn thành.' },
    ],
  },
  'ghep-ngang': {
    id: 'ghep-ngang',
    title: 'Ghép xe ngang',
    summary: 'Lùi vào ô bên phải và đỗ song song với hướng đường.',
    start: parallelStart,
    zone: parallelZone,
    lines: [
      verticalLine('rear', 'Vạch sau ô', parallelZone.left, parallelZone),
      verticalLine('front', 'Vạch đầu ô', parallelZone.right, parallelZone),
      horizontalLine('curb', 'Vạch sát lề', parallelZone.bottom, parallelZone),
    ],
    staging: parallelStaging,
    turn: parallelTurn,
    turnYaw: east + parallelAngle,
    parkYaw: east,
    focus: { x: 4.2, z: -3.5 },
    map: { x: 4.5, z: -3.1, scale: 14.4 },
    sign: { x: 7.85, z: -0.05, yaw: -Math.PI / 2 },
    steps: [
      { title: 'Tiến đến mốc vàng', detail: 'Vào D, đi thẳng rồi phanh khi trục bánh sau ngang mốc bắt đầu lùi.' },
      { title: 'Lùi hết lái phải', detail: 'Giữ phanh, vào R và hết lái phải. Thả phanh để xe tự bò đến mốc đổi lái trên sơ đồ.' },
      { title: 'Đổi lái sang trái', detail: 'Phanh ở mốc đổi lái, giữ hết lái trái rồi thả phanh. Dừng khi xe song song với vạch sát lề.' },
      { title: 'Dừng trong ô và về P', detail: 'Kiểm tra đầu và đuôi xe nằm trong ô. Giữ phanh rồi về P.' },
    ],
  },
  'vet-banh': {
    id: 'vet-banh',
    title: 'Qua vệt bánh',
    summary: 'Căn bánh bên phải vào vệt, giữ thẳng lái rồi dừng sau vạch đích.',
    start: { x: -12, z: trackAxis - 0.48, yaw: east },
    zone: trackZone,
    lines: [
      horizontalLine('inner', 'Vạch trong vệt bánh', trackZone.top, trackZone),
      horizontalLine('outer', 'Vạch ngoài vệt bánh', trackZone.bottom, trackZone),
    ],
    axis: trackAxis,
    entry: { x: trackZone.left, z: trackAxis },
    finish: trackFinish,
    focus: { x: 1.5, z: -4.7 },
    map: { x: 1.2, z: -4.8, scale: 10.7 },
    sign: { x: 1.0, z: -2.0, yaw: -Math.PI / 2 },
    steps: [
      { title: 'Căn bánh phải trước vệt', detail: 'Vào D và bò chậm. Dịch nhẹ sang phải, sau đó trả lái để giữa xe trùng đường chấm vàng.' },
      { title: 'Giữ thẳng qua vệt', detail: 'Giữ cả hai bánh phải đi giữa hai vạch. Có thể chọn góc Từ trên để kiểm tra.' },
      { title: 'Tiến qua hết vệt', detail: 'Chờ bánh phải phía sau ra khỏi vệt, rồi tiến qua vạch đích.' },
      { title: 'Dừng sau vạch đích', detail: 'Giữ phanh, dừng xe trong vùng đích rồi về P.' },
    ],
  },
  'nhuong-nguoi-di-bo': stopCourse('nhuong-nguoi-di-bo', 'Nhường người đi bộ',
    'Dừng trước vạch qua đường rồi tiếp tục khi đã nhường đường.', 'pedestrian'),
  'ngang-doc': stopCourse('ngang-doc', 'Dừng và khởi hành ngang dốc',
    'Căn vạch dừng trên dốc và khởi hành lại mà không tụt xe.', 'hill'),
  'duong-sat': stopCourse('duong-sat', 'Dừng trước đường sắt',
    'Dừng trước vạch tại đường ngang rồi lái qua đường ray.', 'rail'),
};

export const DEFAULT_COURSE = COURSES['ghep-doc'];

export function courseForVehicle(course, vehicle) {
  if (vehicle === DEFAULT_VEHICLE) return course;
  if (course.finish) return { ...course, axis: (course.zone.top + course.zone.bottom) / 2 - vehicle.tireOffset };
  if (!course.staging) return course;

  const turningRadius = vehicle.wheelbase / Math.tan(vehicle.steerLimit);
  if (!course.turn) return { ...course, staging: { ...course.staging, x: course.focus.x + turningRadius } };

  const center = (course.zone.top + course.zone.bottom) / 2;
  const angle = Math.acos(1 - (center - course.staging.z) / (2 * turningRadius));
  const parkedX = course.staging.x - 2 * radius * Math.sin(course.turnYaw - east);
  const offset = turningRadius * Math.sin(angle);
  return {
    ...course, staging: { ...course.staging, x: parkedX + 2 * offset },
    turn: { x: parkedX + offset, z: course.staging.z + turningRadius * (1 - Math.cos(angle)) },
    turnYaw: east + angle,
  };
}
