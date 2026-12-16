import {drawNavigation} from './game/instruments.js';
const INK = '#f4f9ff';
const MUTED = '#a5bed1';
const BLUE = '#77cbff';
const GREEN = '#7affa9';
const AMBER = '#ffc576';
const RED = '#ff7475';

export const CLUSTER_SIZE = [920, 376];
export const CENTER_SIZE = [960, 442];

function label(context, value, x, y, size, color = INK, weight = 600, align = 'center') {
  context.fillStyle = color;
  context.textAlign = align;
  context.textBaseline = 'middle';
  context.font = `${weight} ${size}px system-ui, sans-serif`;
  context.fillText(value, x, y);
}

function silhouette(context, points, fill, stroke, width = 1) {
  context.beginPath();
  points.forEach(([x, y], index) => index ? context.lineTo(x, y) : context.moveTo(x, y));
  if (fill) {
    context.closePath();
    context.fillStyle = fill;
    context.fill();
  }
  if (stroke) {
    context.strokeStyle = stroke;
    context.lineWidth = width;
    context.lineJoin = 'round';
    context.stroke();
  }
}

function rounded(context, x, y, w, h, radius, fill, border) {
  context.beginPath();
  context.roundRect(x, y, w, h, radius);
  context.fillStyle = fill;
  context.fill();
  if (border) {
    context.strokeStyle = border;
    context.lineWidth = 2;
    context.stroke();
  }
}

function background(context, size, top, bottom) {
  const gradient = context.createLinearGradient(0, 0, 0, size[1]);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  context.fillStyle = gradient;
  context.fillRect(0, 0, ...size);
}

function marksOnScale(context, points, maximum, divisions, value, redline = Infinity) {
  const segments = points.slice(1).map(([x, y], index) => {
    const [startX, startY] = points[index];
    return { startX, startY, dx: x - startX, dy: y - startY, distance: Math.hypot(x - startX, y - startY) };
  });
  const length = segments.reduce((total, segment) => total + segment.distance, 0);
  const ticks = [];
  for (let tick = 0; tick <= divisions * 2; tick++) {
    let remaining = tick / (divisions * 2) * length;
    const segment = segments.find((part, index) => {
      if (remaining <= part.distance || index === segments.length - 1) return true;
      remaining -= part.distance;
      return false;
    });
    const ratio = remaining / segment.distance;
    const x = segment.startX + segment.dx * ratio, y = segment.startY + segment.dy * ratio;
    const nx = -segment.dy / segment.distance, ny = segment.dx / segment.distance;
    const major = tick % 2 === 0;
    const amount = tick * maximum / (divisions * 2);
    const color = amount >= redline ? RED : amount <= value ? BLUE : MUTED;
    const size = major ? 14 : 8;
    silhouette(context, [[x, y], [x + nx * size, y + ny * size]], null, color, major ? 3 : 2);
    if (major) label(context, amount, x + nx * 30, y + ny * 30, 19, color);
    if (amount <= value) ticks.push([x, y]);
  }
  if (ticks.length > 1) silhouette(context, ticks, null, '#62c1ff80', 3);
}

function blinker(context, x, y, direction, active) {
  const points = [[16, 0], [0, -11], [0, -5], [-15, -5], [-15, 5], [0, 5], [0, 11]];
  silhouette(context, points.map(([dx, dy]) => [x + dx * direction, y + dy]), active ? GREEN : '#324c5d');
}

function sideMeter(context, x, amount, title, activeColor) {
  label(context, title, x, 110, 18, MUTED, 750);
  for (let i = 0; i < 9; i++) {
    rounded(context, x - 13, 255 - i * 14, 26, 7, 3, i < Math.round(amount * 9) ? activeColor : '#314c60');
  }
}

function tripText(metres) {
  return (metres / 1000).toFixed(2).replace('.', ',') + ' km';
}

export function drawXforceCluster(context, data) {
  background(context, CLUSTER_SIZE, '#152f48', '#07131e');
  const speedOutline = [[131, 266], [131, 142], [171, 105], [253, 76], [664, 76], [746, 103], [788, 145], [788, 266]];
  const speedBand = [...speedOutline, [771, 266], [771, 151], [733, 118], [662, 92], [256, 92],
    [184, 119], [148, 150], [148, 266]];
  silhouette(context, speedBand, '#25557d');
  silhouette(context, speedOutline, null, '#80c0ec', 2);
  marksOnScale(context, speedOutline, 200, 10, data.speed);

  const rpmOutline = [[198, 244], [198, 171], [227, 145], [287, 122], [521, 122]];
  silhouette(context, rpmOutline, null, '#4883a9', 3);
  marksOnScale(context, rpmOutline, 8, 8, data.rpm / 1000, 7);
  label(context, '×1000 v/ph', 560, 123, 14, MUTED, 600, 'left');
  label(context, data.rpm.toLocaleString('vi-VN'), 225, 275, 23, BLUE, 720, 'left');

  blinker(context, 355, 37, -1, data.left);
  blinker(context, 564, 37, 1, data.right);
  label(context, data.engineOn ? 'SẴN SÀNG' : 'MÁY TẮT', 460, 37, 20, data.engineOn ? GREEN : MUTED, 750);
  sideMeter(context, 75, data.throttle, 'GA', BLUE);
  sideMeter(context, 845, data.brake, 'PHANH', AMBER);

  rounded(context, 318, 170, 254, 127, 12, '#10263b', '#466d90');
  label(context, data.speed, 437, 220, 71, INK, 760);
  label(context, 'km/h', 502, 238, 22, BLUE);
  const message = data.danger ? 'Tín hiệu nguy hiểm' : data.hazards ? 'Đèn cảnh báo đang bật'
    : !data.engineOn ? 'Giữ phanh để nổ máy' : data.handbrake ? 'Đang kéo phanh tay' : tripText(data.distance);
  label(context, message, 445, 276, 18, data.danger || data.hazards ? AMBER : MUTED, 700);

  silhouette(context, [[115, 329], [321, 329], [343, 309], [571, 309], [597, 329], [805, 329]], null, '#406b8d', 2);
  label(context, data.handbrake ? 'Ⓟ  PHANH TAY' : 'PHANH TAY ĐÃ HẠ', 224, 349, 18, data.handbrake ? RED : MUTED, 700);
  label(context, data.gear === 'D' && data.autoGear ? `D${data.autoGear}` : data.gear, 460, 341, 43, INK, 780);
  label(context, data.belt ? 'ĐÃ CÀI DÂY' : 'CÀI DÂY AN TOÀN', 695, 349, 18, data.belt ? MUTED : RED, 700);
}

export function drawXforceCenterScreen(context, data) {
  background(context, CENTER_SIZE, '#12395f', '#09192e');
  label(context, 'XFORCE  /  TRƯỜNG LÁI ẢO', 31, 30, 21, BLUE, 780, 'left');
  label(context, data.exam ? 'SA HÌNH' : 'HÀNH TRÌNH', 930, 30, 19, MUTED, 650, 'right');

  const panels = [
    { x: 30, width: 284, title: 'Hành trình' },
    { x: 331, width: 298, title: data.route?'Dẫn đường':'Hướng xe' },
    { x: 646, width: 284, title: 'Thông tin xe' },
  ];
  for (const { x, width, title } of panels) {
    rounded(context, x, 62, width, 313, 16, '#163454', '#305e83');
    label(context, title, x + 20, 92, 23, BLUE, 750, 'left');
    silhouette(context, [[x + 20, 116], [x + width - 20, 116]], null, '#346080', 2);
  }
  label(context, tripText(data.distance), 172, 194, 49, INK, 750);
  label(context, 'QUÃNG ĐƯỜNG', 172, 231, 17, MUTED, 700);
  label(context, `${data.speed} km/h`, 172, 311, 29);

  if(data.route){
    drawNavigation(context,data.car,data.gps,{x:343,y:121,w:274,h:178},BLUE);
    label(context,data.route,480,335,26,INK,750);
  }else{
  const cx = 480, cy = 222;
  for (const [radius, color, width] of [[70, '#5581a0', 2], [53, '#325b7f', 2]]) {
    context.beginPath();
    context.arc(cx, cy, radius, 0, Math.PI * 2);
    context.strokeStyle = color;
    context.lineWidth = width;
    context.stroke();
  }
  label(context, 'B', cx, cy - 85, 16, MUTED);
  context.save();
  context.translate(cx, cy);
  context.rotate(data.heading * Math.PI / 180);
  silhouette(context, [[0, -49], [16, 31], [0, 18], [-16, 31]], BLUE);
  context.restore();
  label(context, `${data.heading}°`, cx, 335, 36, INK, 750);

  }
  label(context, data.engineOn ? 'Động cơ đang chạy' : 'Động cơ đã tắt', 670, 155, 23,
    data.engineOn ? GREEN : MUTED, 750, 'left');
  label(context, data.handbrake ? 'Phanh tay đang kéo' : 'Phanh tay đã hạ', 670, 219, 21,
    data.handbrake ? AMBER : INK, 650, 'left');
  label(context, data.belt ? 'Đã cài dây an toàn' : 'Chưa cài dây an toàn', 670, 276, 21,
    data.belt ? INK : AMBER, 650, 'left');
  if (data.danger || data.hazards) label(context, 'ĐÈN CẢNH BÁO', 670, 328, 19, AMBER, 750, 'left');
  label(context, data.status||'LÁI XE   ·   HÀNH TRÌNH   ·   TRẠNG THÁI', 480, 411, 22, data.warning?AMBER:MUTED, 740);
}
