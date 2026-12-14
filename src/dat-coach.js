import { worldPoint } from './driving.js';

export const DAT_COACH_EXERCISES = {
  braking: 'Phanh trên đường ướt',
  slope: 'Đề-pa ngang dốc',
  following: 'Giữ khoảng cách sau xe chậm',
};

export function advanceDatCoach(coach, car, input, dt, surface, blocked) {
  if (coach.result) return;
  if (blocked || (coach.mode === 'braking' && (surface !== 'paved' || input.weather !== 'rain'))) {
    coach.attempt = null;
    return;
  }
  if (coach.mode === 'braking') {
    if (!coach.attempt && input.brake && car.speed >= 25 / 3.6) {
      coach.attempt = { travel: car.travel, speed: car.speed };
    }
    if (!coach.attempt) return;
    if (!input.brake && Math.abs(car.speed) > .08) {
      coach.attempt = null;
    } else if (Math.abs(car.speed) <= .08) {
      const length = Math.abs(car.travel - coach.attempt.travel);
      coach.result = `Phanh từ ${Math.round(coach.attempt.speed * 3.6)} km/h · Quãng dừng ${length.toFixed(1)} m.`;
    }
    return;
  }

  if (coach.mode === 'slope') {
    const front = worldPoint(car, 0, -car.vehicle.wheelbase);
    const heightAt = car.course.heightAt;
    const grade = (heightAt(front.x, front.z) - heightAt(car.x, car.z)) / car.vehicle.wheelbase;
    if (!coach.attempt && grade >= .035 && Math.abs(car.speed) <= .08 && (input.brake || car.handbrake)) {
      coach.attempt = { travel: car.travel, rollback: 0 };
    }
    if (!coach.attempt) return;
    const { travel, rollback } = coach.attempt;
    coach.attempt.rollback = Math.max(rollback, travel - car.travel);
    if (car.travel >= travel + 5) coach.result = `Đã tiến 5 m · Xe trôi lùi tối đa ${coach.attempt.rollback.toFixed(2)} m.`;
    return;
  }

  const forwardX = -Math.sin(car.yaw), forwardZ = -Math.cos(car.yaw);
  let gap = Infinity;
  for (const bot of car.datTraffic) {
    if (!bot.visible || !bot.active || bot.crash || bot.speed > 11 || Math.cos(bot.yaw - car.yaw) < .85) continue;
    const dx = bot.x - car.x, dz = bot.z - car.z;
    const ahead = dx * forwardX + dz * forwardZ;
    const side = dx * forwardZ - dz * forwardX;
    if (ahead > 0 && Math.abs(side) < 1.3) gap = Math.min(gap, ahead + car.vehicle.body.front - bot.vehicle.body.rear);
  }
  if (car.speed < 3 || gap > 45) {
    coach.attempt = null;
    return;
  }
  coach.attempt ??= { time: 0, shortest: Infinity };
  coach.attempt.time += dt;
  coach.attempt.shortest = Math.min(coach.attempt.shortest, Math.max(0, gap / car.speed));
  if (coach.attempt.time >= 8) coach.result = `Theo xe trong 8 giây · Khoảng cách ngắn nhất tính theo tốc độ ${coach.attempt.shortest.toFixed(1)} giây.`;
}

export function datCoachMessage(coach) {
  if (coach.result) return coach.result;
  if (coach.mode === 'braking') return coach.attempt ? 'Giữ phanh cho đến khi xe dừng.'
    : 'Chọn đoạn đường thoáng, phanh từ 25 km/h trở lên.';
  if (coach.mode === 'slope') return coach.attempt ? 'Đề-pa và tiến 5 m để đo độ trôi lùi.'
    : 'Dừng hẳn trên một đoạn dốc lên.';
  return coach.attempt ? `Đang đo khoảng cách · ${Math.floor(coach.attempt.time)}/8 giây.`
    : 'Lái sau một xe cùng làn đang đi chậm trong 8 giây.';
}
